import "dotenv/config";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "../src/config/prisma.js";
import { emailSchema } from "../src/lib/email.js";

// Run against the OLD database schema, before the migration.
// Dry run by default. Supply a JSON object keyed by existing user ID.
const args = process.argv.slice(2);
const apply = args.includes("--apply");
const mappingFile = args.find((arg) => arg !== "--apply");

try {
  const mapping = mappingFile
    ? z.record(z.uuid(), emailSchema).parse(
        JSON.parse(await readFile(mappingFile, "utf8")),
      )
    : {};

  await prisma.$transaction(async (tx) => {
    if (apply) await tx.$executeRaw`LOCK TABLE "users" IN ACCESS EXCLUSIVE MODE`;

    const hasUsername = await tx.$queryRaw`
      SELECT column_name FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'users'
        AND column_name = 'username'
    `;
    if (!hasUsername.length) {
      throw new Error("The old username column was not found. Do not run preparation after the email migration.");
    }

    const rows = await tx.$queryRaw`
      SELECT u.id, u.merchant_id AS "merchantId",
             m.code AS "merchantCode", u.username, u.display_name AS "displayName"
      FROM users u JOIN merchants m ON m.id = u.merchant_id
      ORDER BY m.code, u.username
    `;

    const known = new Set(rows.map((row) => row.id));
    for (const id of Object.keys(mapping)) {
      if (!known.has(id)) throw new Error("Unknown user ID in mapping: " + id);
    }

    const plan = [];
    const problems = [];
    const seen = new Map();
    for (const row of rows) {
      const candidate = mapping[row.id] ?? row.username;
      const result = emailSchema.safeParse(candidate);

      // The old username column can only hold up to 100 characters.
      const email = result.success && result.data.length <= 100 ? result.data : null;
      if (!email) problems.push("Supply a valid email (max 100 characters) for user " + row.id);
      if (email) {
        const key = JSON.stringify([row.merchantId, email]);
        if (seen.has(key)) problems.push("Duplicate email in " + row.merchantCode + ": " + email);
        seen.set(key, row.id);
      }
      plan.push({ ...row, email });
    }

    console.table(plan.map(({ id, merchantCode, username, displayName, email }) => ({
      id, merchantCode, username, displayName, email: email ?? "MAPPING REQUIRED",
    })));

    if (problems.length) {
      console.error(problems.join("\n"));
      if (apply) throw new Error("Mapping is incomplete or has duplicates. Nothing was updated.");
      console.log("Dry run. Supply mappings and run again; no data changed.");
      process.exitCode = 1;
      return;
    }

    if (!apply) {
      console.log("Mapping validated. Dry run only. Add --apply to persist.");
      return;
    }

    const changes = plan.filter((row) => row.username !== row.email);

    // Stage changes under unique temporary values so swaps/case changes
    // cannot violate the existing unique index halfway through.
    for (const row of changes) {
      const temporary = "migration-" + randomUUID() + "@example.invalid";
      await tx.$executeRaw`UPDATE users SET username = ${temporary} WHERE id = ${row.id}::uuid`;
    }
    for (const row of changes) {
      await tx.$executeRaw`
        UPDATE users SET username = ${row.email}, updated_at = now()
        WHERE id = ${row.id}::uuid
      `;
    }

    console.log("Prepared " + changes.length + " account(s). User IDs, passwords and roles are unchanged.");
  }, { timeout: 60000 });
} catch (error) {
  console.error("Email preparation failed:", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
