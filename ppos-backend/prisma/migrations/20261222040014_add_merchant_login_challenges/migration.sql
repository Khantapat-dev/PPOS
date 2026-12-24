-- CreateTable
CREATE TABLE "merchant_login_challenges" (
    "id" UUID NOT NULL,
    "merchant_id" UUID NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "consumed_at" TIMESTAMP(3),
    "revoked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "merchant_login_challenges_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "merchant_login_challenges_merchant_id_idx" ON "merchant_login_challenges"("merchant_id");

-- CreateIndex
CREATE INDEX "merchant_login_challenges_expires_at_idx" ON "merchant_login_challenges"("expires_at");

-- AddForeignKey
ALTER TABLE "merchant_login_challenges" ADD CONSTRAINT "merchant_login_challenges_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
