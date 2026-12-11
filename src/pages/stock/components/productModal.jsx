import { useState, useRef } from "react";
import { Package, ScanBarcode } from "lucide-react";

import Modal from "../../../components/ui/modal";

const ProductModal = ({
  product,
  categories,
  onClose,
  onSubmit,
  isPending,
  error,
  canToggle = false,
}) => {
  const isEdit = Boolean(product);
  const barcodeRef = useRef(null);

  const [form, setForm] = useState({
    sku: product?.sku ?? "",
    barcode: product?.barcode ?? "",
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product?.price ?? "",
    categoryId: product?.categoryId ?? "",
    image: product?.image ?? "",
    stock: product?.stock ?? 0,
    isActive: product?.isActive ?? true,
  });

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isPending) return;

    // Create Product
    if (!isEdit) {
      onSubmit(form);
      return;
    }

    // Update Product
    const body = {
      sku: form.sku,
      barcode: form.barcode,
      name: form.name,
      description: form.description,
      price: form.price,
      categoryId: form.categoryId,
      image: form.image,
    };

    if (canToggle) {
      body.isActive = form.isActive;
    }

    onSubmit(body);
  };

  const inputClass =
    "h-11 w-full min-w-0 rounded-lg border border-border px-3 text-base outline-none focus:border-primary sm:text-sm";

  return (
    <Modal
      open
      title={isEdit ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}
      onClose={onClose}
      closable={!isPending}
    >
      <form onSubmit={handleSubmit} className="min-w-0 space-y-3 sm:space-y-4">
        {/* Image Preview */}
        <div className="flex h-24 items-center justify-center overflow-hidden rounded-lg bg-background sm:h-32">
          {form.image ? (
            <img
              src={form.image}
              alt="Product preview"
              className="size-full object-contain p-2"
            />
          ) : (
            <Package size={44} className="text-gray-300" />
          )}
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-medium">Image URL</span>

          <input
            value={form.image}
            onChange={(e) => handleChange("image", e.target.value)}
            placeholder="/images/product.webp"
            className={inputClass}
          />
        </label>

        {/* Barcode */}
        <label className="block space-y-2">
          <span className="text-sm font-medium">บาร์โค้ด (Barcode)</span>

          <div className="flex gap-2">
            <input
              ref={barcodeRef}
              type="text"
              value={form.barcode}
              maxLength={100}
              autoComplete="off"
              placeholder="ยิงบาร์โค้ด หรือกรอกรหัส"
              onChange={(e) => handleChange("barcode", e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                }
              }}
              className="h-11 min-w-0 flex-1 rounded-lg border border-border px-3 text-base outline-none focus:border-primary sm:text-sm"
            />

            <button
              type="button"
              title="เตรียมสแกนบาร์โค้ด"
              aria-label="เตรียมสแกนบาร์โค้ด"
              onClick={() => {
                barcodeRef.current?.focus();
                barcodeRef.current?.select();
              }}
              className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-primary bg-primary-light text-primary"
            >
              <ScanBarcode size={22} />
            </button>
          </div>

          <p className="text-xs text-text-secondary">
            รองรับเครื่องอ่านบาร์โค้ด USB และ Bluetooth แบบ Keyboard Input
          </p>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium">ชื่อสินค้า *</span>

          <input
            required
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium">รายละเอียด</span>

          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => handleChange("description", e.target.value)}
            className="w-full resize-none rounded-lg border border-border p-3 text-sm outline-none focus:border-primary"
          />
        </label>

        <div className="grid min-w-0 grid-cols-2 gap-2 sm:gap-3">
          <label className="block min-w-0 space-y-1">
            <span className="text-sm font-medium">ราคาขาย *</span>

            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => handleChange("price", e.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block min-w-0 space-y-1">
            <span className="text-sm font-medium">
              {isEdit ? "จำนวนคงเหลือ" : "จำนวนเริ่มต้น"}
            </span>

            <input
              required
              type="number"
              min="0"
              step="1"
              disabled={isEdit}
              value={form.stock}
              onChange={(e) => handleChange("stock", e.target.value)}
              className={`${inputClass} disabled:bg-gray-100`}
            />
          </label>
        </div>

        {isEdit && (
          <p className="text-xs text-text-secondary">
            หากต้องการแก้ไขจำนวนสินค้า กรุณาใช้เมนูปรับ Stock
          </p>
        )}

        <label className="block space-y-1">
          <span className="text-sm font-medium">หมวดหมู่ *</span>

          <select
            required
            value={form.categoryId}
            onChange={(e) => handleChange("categoryId", e.target.value)}
            className={inputClass}
          >
            <option value="">เลือกหมวดหมู่</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-h-10 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={form.isActive}
            disabled={isEdit && !canToggle}
            onChange={(e) => handleChange("isActive", e.target.checked)}
            className="size-4 accent-primary disabled:opacity-50"
          />

          <span className="text-sm">เปิดการขาย</span>
        </label>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-danger">
            {error.message}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2 border-t border-border pt-4 sm:gap-3">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="h-11 rounded-lg border border-border"
          >
            ยกเลิก
          </button>

          <button
            type="submit"
            disabled={isPending}
            className="h-11 rounded-lg bg-primary font-medium text-white disabled:opacity-50"
          >
            {isPending ? "กำลังบันทึก..." : "บันทึกสินค้า"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProductModal;
