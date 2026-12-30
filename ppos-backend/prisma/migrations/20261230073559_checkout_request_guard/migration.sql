-- CreateTable
CREATE TABLE "checkout_requests" (
    "merchant_id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "abandoned" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "checkout_requests_pkey" PRIMARY KEY ("merchant_id","request_id")
);

-- CreateIndex
CREATE INDEX "checkout_requests_merchant_id_user_id_idx" ON "checkout_requests"("merchant_id", "user_id");

-- AddForeignKey
ALTER TABLE "checkout_requests" ADD CONSTRAINT "checkout_requests_merchant_id_user_id_fkey" FOREIGN KEY ("merchant_id", "user_id") REFERENCES "users"("merchant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;
