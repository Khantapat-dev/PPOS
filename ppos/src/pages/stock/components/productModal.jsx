import { useState, useRef, useEffect } from "react";

import { Package, ScanBarcode, ImagePlus, Trash2, Plus } from "lucide-react";

import Modal from "../../../components/ui/modal";
import Select from "../../../components/ui/select";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createCategory } from "../../../controllers/categoryController";

import useAuthStore from "../../../stores/authStore";

const ProductModal = ({
  product,
  categories,
  onClose,
  onSubmit,
  isPending,
  error,
  canToggle = false,
  canCreateCategory = false,
}) => {
  const isEdit = Boolean(product);
  const barcodeRef = useRef(null);
  const imageInputRef = useRef(null);

  const [selectedImage, setSelectedImage] = useState(null);

  const [imageError, setImageError] = useState("");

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
  const objectUrl = selectedImage?.url;

  const previewUrl = objectUrl ?? form.image;

  const queryClient = useQueryClient();

  const sessionId = useAuthStore((state) => state.userSession?.id);

  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false);

  const [categoryName, setCategoryName] = useState("");

  const showCategoryForm = canCreateCategory && isCategoryFormOpen;

  const categoryMutation = useMutation({
    mutationFn: ({ name, sessionId }) => {
      if (!sessionId || useAuthStore.getState().userSession?.id !== sessionId) {
        throw new Error("Session มีการเปลี่ยนแปลง");
      }

      return createCategory({ name });
    },

    onSuccess: async (category, { sessionId }) => {
      if (useAuthStore.getState().userSession?.id !== sessionId) {
        return;
      }

      const queryKey = ["categories", sessionId];

      await queryClient.cancelQueries({
        queryKey,
        exact: true,
      });

      if (useAuthStore.getState().userSession?.id !== sessionId) {
        return;
      }

      queryClient.setQueryData(queryKey, (previous = []) => {
        if (previous.some((item) => item.id === category.id)) {
          return previous;
        }

        return [...previous, category];
      });

      // เลือกหมวดหมู่ที่เพิ่งสร้าง
      setForm((previous) => ({
        ...previous,
        categoryId: category.id,
      }));

      setCategoryName("");
      setIsCategoryFormOpen(false);

      return queryClient.invalidateQueries({
        queryKey,
        exact: true,
      });
    },
  });

  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [objectUrl]);

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSelectImage = (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file || isPending) return;

    setImageError("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (file.type && !allowedTypes.includes(file.type)) {
      setImageError("รองรับเฉพาะไฟล์ JPG, PNG และ WebP");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("ขนาดรูปภาพต้องไม่เกิน 5 MB");
      return;
    }

    if (!file.size) {
      setImageError("ไฟล์รูปภาพไม่ถูกต้อง");
      return;
    }

    setSelectedImage({
      file,
      url: URL.createObjectURL(file),
    });
  };

  const handleRemoveImage = () => {
    if (isPending) return;

    setSelectedImage(null);

    setImageError("");

    handleChange("image", "");

    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isBusy || showCategoryForm || !form.categoryId) {
      return;
    }

    const imageFile = selectedImage?.file ?? null;

    // Create Product
    if (!isEdit) {
      onSubmit(form, imageFile);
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

    if (canToggle && form.isActive !== product.isActive) {
      body.isActive = form.isActive;
    }

    onSubmit(body, imageFile);
  };

  const handleCreateCategory = () => {
    if (
      !canCreateCategory ||
      !sessionId ||
      !categoryName.trim() ||
      isPending ||
      categoryMutation.isPending
    ) {
      return;
    }

    categoryMutation.mutate({
      name: categoryName.trim(),
      sessionId,
    });
  };

  const handleCancelCategory = () => {
    if (categoryMutation.isPending) return;

    setCategoryName("");
    setIsCategoryFormOpen(false);

    categoryMutation.reset();
  };

  const isBusy = isPending || categoryMutation.isPending;

  const inputClass =
    "h-11 w-full min-w-0 rounded-lg border border-border px-3 text-base outline-none focus:border-primary sm:text-sm";

  return (
    <Modal
      open
      title={isEdit ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}
      onClose={onClose}
      closable={!isBusy}
    >
      <form onSubmit={handleSubmit} className="min-w-0 space-y-3 sm:space-y-4">
        <fieldset disabled={isBusy} className="min-w-0 space-y-3 sm:space-y-4">
          {/* Product Image */}
          <div className="space-y-3">
            <span className="text-sm font-medium">รูปสินค้า</span>

            {/* Preview */}
            <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-background sm:h-48">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="รูปตัวอย่างสินค้า"
                  className="size-full object-contain p-3"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-text-secondary">
                  <Package
                    size={44}
                    strokeWidth={1.5}
                    className="text-gray-300"
                  />

                  <p className="text-sm">ยังไม่มีรูปสินค้า</p>
                </div>
              )}

              {previewUrl && (
                <button
                  type="button"
                  disabled={isPending}
                  title="ลบรูปภาพ"
                  aria-label="ลบรูปภาพ"
                  onClick={handleRemoveImage}
                  className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-lg border border-border bg-white text-danger shadow-sm hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 size={17} />
                </button>
              )}
            </div>

            {/* Hidden File Input */}
            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={isPending}
              onChange={handleSelectImage}
              className="hidden"
            />

            {/* Upload Button */}
            <button
              type="button"
              disabled={isPending}
              onClick={() => imageInputRef.current?.click()}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-primary font-medium text-primary hover:bg-primary-light disabled:opacity-50"
            >
              <ImagePlus size={20} />

              {previewUrl ? "เปลี่ยนรูปสินค้า" : "เลือกรูปสินค้า"}
            </button>

            {selectedImage && (
              <p className="truncate text-xs text-text-secondary">
                {selectedImage.file.name}
              </p>
            )}

            <p className="text-xs text-text-secondary">
              รองรับ JPG, PNG และ WebP ขนาดไม่เกิน 5 MB
            </p>

            {imageError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-danger"
              >
                {imageError}
              </p>
            )}
          </div>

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

          {/* Category */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="product-category" className="text-sm font-medium">
                หมวดหมู่ *
              </label>

              {canCreateCategory && !showCategoryForm && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    categoryMutation.reset();
                    setIsCategoryFormOpen(true);
                  }}
                  className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-hover disabled:opacity-50"
                >
                  <Plus size={16} />
                  เพิ่มหมวดหมู่
                </button>
              )}
            </div>

            <Select
              id="product-category"
              required
              searchable
              disabled={isBusy}
              value={form.categoryId}
              placeholder="เลือกหมวดหมู่"
              options={categories.map((category) => ({
                value: category.id,
                label: category.name,
              }))}
              onChange={(value) => handleChange("categoryId", value)}
            />

            {categories.length === 0 && !showCategoryForm && (
              <p className="text-xs text-text-secondary">
                {canCreateCategory
                  ? "ยังไม่มีหมวดหมู่ กรุณาเพิ่มหมวดหมู่ก่อนบันทึกสินค้า"
                  : "ยังไม่มีหมวดหมู่ กรุณาติดต่อผู้ดูแลระบบ"}
              </p>
            )}

            {/* Create Category */}
            {showCategoryForm && (
              <div className="space-y-3 rounded-xl border border-border bg-background p-3">
                <label className="block space-y-2">
                  <span className="text-sm font-medium">ชื่อหมวดหมู่ใหม่</span>

                  <input
                    value={categoryName}
                    disabled={isBusy}
                    placeholder="เช่น เครื่องดื่ม"
                    onChange={(event) => setCategoryName(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();

                        if (!event.nativeEvent.isComposing) {
                          handleCreateCategory();
                        }
                      }
                    }}
                    className={inputClass}
                  />
                </label>

                {categoryMutation.isError && (
                  <p className="text-sm text-danger">
                    {categoryMutation.error.response?.data?.message ??
                      categoryMutation.error.message}
                  </p>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleCancelCategory}
                    className="h-10 rounded-lg border border-border bg-white px-4 text-sm"
                  >
                    ยกเลิก
                  </button>

                  <button
                    type="button"
                    disabled={isBusy || !categoryName.trim()}
                    onClick={handleCreateCategory}
                    className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
                  >
                    {categoryMutation.isPending
                      ? "กำลังบันทึก..."
                      : "บันทึกหมวดหมู่"}
                  </button>
                </div>
              </div>
            )}
          </div>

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
              disabled={isBusy || showCategoryForm || !form.categoryId}
              className="h-11 rounded-lg bg-primary font-medium text-white disabled:opacity-50"
            >
              {isPending ? "กำลังบันทึกสินค้า..." : "บันทึกสินค้า"}
            </button>
          </div>
        </fieldset>
      </form>
    </Modal>
  );
};

export default ProductModal;
