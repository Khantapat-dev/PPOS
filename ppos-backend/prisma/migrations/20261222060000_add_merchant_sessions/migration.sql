-- Retain all existing accounts, business data, and historical auth records.
CREATE TABLE "merchant_sessions" (
    "id" UUID NOT NULL,
    "merchant_id" UUID NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "revoked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "merchant_sessions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "merchant_sessions_merchant_id_id_key" ON "merchant_sessions"("merchant_id", "id");
CREATE INDEX "merchant_sessions_merchant_id_expires_at_idx" ON "merchant_sessions"("merchant_id", "expires_at");
CREATE INDEX "merchant_sessions_expires_at_idx" ON "merchant_sessions"("expires_at");

ALTER TABLE "merchant_sessions" ADD CONSTRAINT "merchant_sessions_merchant_id_fkey"
    FOREIGN KEY ("merchant_id") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "sessions" ADD COLUMN "merchant_session_id" UUID;

-- Legacy user sessions have no merchant parent; they cannot be carried over securely.
-- Invalidate them without removing history. The terminal must sign in again once.
UPDATE "sessions" SET "revoked_at" = CURRENT_TIMESTAMP WHERE "revoked_at" IS NULL;
UPDATE "merchant_login_challenges" SET "revoked_at" = CURRENT_TIMESTAMP
    WHERE "consumed_at" IS NULL AND "revoked_at" IS NULL;

CREATE INDEX "sessions_merchant_id_merchant_session_id_idx" ON "sessions"("merchant_id", "merchant_session_id");
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_merchant_id_merchant_session_id_fkey"
    FOREIGN KEY ("merchant_id", "merchant_session_id") REFERENCES "merchant_sessions"("merchant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Only legacy, revoked rows may be missing their merchant session.
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_active_requires_merchant_session_check"
    CHECK ("merchant_session_id" IS NOT NULL OR "revoked_at" IS NOT NULL);

-- At most one unrevoked user on a merchant terminal. Expired rows are revoked on next login.
CREATE UNIQUE INDEX "sessions_one_unrevoked_user_per_terminal"
    ON "sessions"("merchant_session_id") WHERE "revoked_at" IS NULL AND "merchant_session_id" IS NOT NULL;
