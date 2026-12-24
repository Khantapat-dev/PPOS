import "dotenv/config";
import app from "./app.js";
import { prisma } from "./config/prisma.js";

const PORT = Number(process.env.PORT) || 3001;
const secrets = [process.env.JWT_MERCHANT_SECRET, process.env.JWT_USER_SECRET];
if (secrets.some(secret => !secret) || secrets[0] === secrets[1]) throw new Error("Configure two distinct JWT secrets");
if (process.env.NODE_ENV === "production" && secrets.some(secret => Buffer.byteLength(secret) < 32)) throw new Error("JWT secrets must be at least 32 bytes in production");

await prisma.$queryRaw`SELECT 1`;
const server = app.listen(PORT, () => console.log(`PPOS API running on port ${PORT}`));
function shutdown() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
