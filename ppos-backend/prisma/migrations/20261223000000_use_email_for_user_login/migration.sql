-- Existing account IDs, passwords, roles, sessions and order references are preserved.
-- Run scripts/prepare-user-emails.js before deploying to a populated database.
BEGIN;

LOCK TABLE "users" IN ACCESS EXCLUSIVE MODE;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "users"
    WHERE "username" <> lower(btrim("username"))
       OR "username" !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ) THEN
    RAISE EXCEPTION 'Legacy usernames remain. Run scripts/prepare-user-emails.js before applying this migration.';
  END IF;
END
$$;

ALTER TABLE "users" RENAME COLUMN "username" TO "email";
ALTER TABLE "users" ALTER COLUMN "email" TYPE VARCHAR(254);
ALTER INDEX "users_merchant_id_username_key" RENAME TO "users_merchant_id_email_key";

COMMIT;
