-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'PAID', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'QR');

-- CreateEnum
CREATE TYPE "StockMovementType" AS ENUM ('IN', 'OUT', 'ADJUSTMENT', 'SALE');

-- CreateTable
CREATE TABLE "categories" (
    "id" UUID NOT NULL,
    "merchant_id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" UUID NOT NULL,
    "merchant_id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "sku" VARCHAR(100),
    "barcode" VARCHAR(100),
    "image" TEXT NOT NULL DEFAULT '',
    "price_cents" INTEGER NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" UUID NOT NULL,
    "merchant_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "order_no" VARCHAR(50) NOT NULL,
    "cashier" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "subtotal_cents" INTEGER NOT NULL,
    "discount_cents" INTEGER NOT NULL DEFAULT 0,
    "total_cents" INTEGER NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "customer_name" VARCHAR(150),
    "customer_phone" VARCHAR(30),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paid_at" TIMESTAMP(3),
    "cancelled_at" TIMESTAMP(3),
    "request_id" UUID,
    "request_hash" TEXT,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" UUID NOT NULL,
    "merchant_id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "sku" TEXT,
    "barcode" TEXT,
    "price_cents" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "total_cents" INTEGER NOT NULL,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "merchant_id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "method" "PaymentMethod" NOT NULL,
    "amount_cents" INTEGER NOT NULL,
    "received_cents" INTEGER NOT NULL,
    "change_cents" INTEGER NOT NULL,
    "paid_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_movements" (
    "id" UUID NOT NULL,
    "merchant_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "order_id" UUID,
    "type" "StockMovementType" NOT NULL,
    "before_stock" INTEGER NOT NULL,
    "after_stock" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "merchant_settings" (
    "merchant_id" UUID NOT NULL,
    "data" JSONB NOT NULL DEFAULT '{}',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "merchant_settings_pkey" PRIMARY KEY ("merchant_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_merchant_id_id_key" ON "categories"("merchant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "categories_merchant_id_name_key" ON "categories"("merchant_id", "name");

-- CreateIndex
CREATE INDEX "products_merchant_id_category_id_idx" ON "products"("merchant_id", "category_id");

-- CreateIndex
CREATE INDEX "products_merchant_id_is_active_idx" ON "products"("merchant_id", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "products_merchant_id_id_key" ON "products"("merchant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "products_merchant_id_sku_key" ON "products"("merchant_id", "sku");

-- CreateIndex
CREATE UNIQUE INDEX "products_merchant_id_barcode_key" ON "products"("merchant_id", "barcode");

-- CreateIndex
CREATE INDEX "orders_merchant_id_status_paid_at_idx" ON "orders"("merchant_id", "status", "paid_at");

-- CreateIndex
CREATE INDEX "orders_merchant_id_created_at_idx" ON "orders"("merchant_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "orders_merchant_id_request_id_key" ON "orders"("merchant_id", "request_id");

-- CreateIndex
CREATE UNIQUE INDEX "orders_merchant_id_id_key" ON "orders"("merchant_id", "id");

-- CreateIndex
CREATE UNIQUE INDEX "orders_merchant_id_order_no_key" ON "orders"("merchant_id", "order_no");

-- CreateIndex
CREATE INDEX "order_items_merchant_id_product_id_idx" ON "order_items"("merchant_id", "product_id");

-- CreateIndex
CREATE UNIQUE INDEX "order_items_merchant_id_order_id_product_id_key" ON "order_items"("merchant_id", "order_id", "product_id");

-- CreateIndex
CREATE UNIQUE INDEX "payments_merchant_id_order_id_key" ON "payments"("merchant_id", "order_id");

-- CreateIndex
CREATE INDEX "stock_movements_merchant_id_product_id_created_at_idx" ON "stock_movements"("merchant_id", "product_id", "created_at");

-- CreateIndex
CREATE INDEX "stock_movements_merchant_id_user_id_idx" ON "stock_movements"("merchant_id", "user_id");

-- CreateIndex
CREATE INDEX "stock_movements_merchant_id_order_id_idx" ON "stock_movements"("merchant_id", "order_id");

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_merchant_id_category_id_fkey" FOREIGN KEY ("merchant_id", "category_id") REFERENCES "categories"("merchant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_merchant_id_user_id_fkey" FOREIGN KEY ("merchant_id", "user_id") REFERENCES "users"("merchant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_merchant_id_order_id_fkey" FOREIGN KEY ("merchant_id", "order_id") REFERENCES "orders"("merchant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_merchant_id_product_id_fkey" FOREIGN KEY ("merchant_id", "product_id") REFERENCES "products"("merchant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_merchant_id_order_id_fkey" FOREIGN KEY ("merchant_id", "order_id") REFERENCES "orders"("merchant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_merchant_id_product_id_fkey" FOREIGN KEY ("merchant_id", "product_id") REFERENCES "products"("merchant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_merchant_id_user_id_fkey" FOREIGN KEY ("merchant_id", "user_id") REFERENCES "users"("merchant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_merchant_id_order_id_fkey" FOREIGN KEY ("merchant_id", "order_id") REFERENCES "orders"("merchant_id", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "merchant_settings" ADD CONSTRAINT "merchant_settings_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Protect basic invariants even if writing through another client.
ALTER TABLE "products" ADD CONSTRAINT "products_stock_check" CHECK ("stock" BETWEEN 0 AND 1000000);
ALTER TABLE "products" ADD CONSTRAINT "products_price_check" CHECK ("price_cents" BETWEEN 0 AND 2000000000);
ALTER TABLE "orders" ADD CONSTRAINT "orders_amount_check" CHECK ("subtotal_cents" >= 0 AND "discount_cents" >= 0 AND "total_cents" >= 0 AND "total_cents" = "subtotal_cents" - "discount_cents");
ALTER TABLE "orders" ADD CONSTRAINT "orders_status_dates_check" CHECK (("status" = 'PENDING' AND "paid_at" IS NULL AND "cancelled_at" IS NULL) OR ("status" = 'PAID' AND "paid_at" IS NOT NULL AND "cancelled_at" IS NULL) OR ("status" = 'CANCELLED' AND "paid_at" IS NULL AND "cancelled_at" IS NOT NULL));
ALTER TABLE "order_items" ADD CONSTRAINT "items_amount_check" CHECK ("quantity" > 0 AND "price_cents" >= 0 AND "total_cents"::bigint = "price_cents"::bigint * "quantity");
ALTER TABLE "payments" ADD CONSTRAINT "payments_amount_check" CHECK ("amount_cents" >= 0 AND "received_cents" >= "amount_cents" AND "change_cents" = "received_cents" - "amount_cents");
ALTER TABLE "stock_movements" ADD CONSTRAINT "movements_quantity_check" CHECK ("before_stock" >= 0 AND "after_stock" >= 0 AND "quantity" = "after_stock" - "before_stock");
