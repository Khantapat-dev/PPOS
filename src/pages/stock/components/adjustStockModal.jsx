import { useState } from "react";

import Modal from "../../../components/ui/modal";

const AdjustStockModal = ({ product, onClose, onSubmit, isPending, error }) => {
  const [type, setType] = useState("IN");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  const beforeStock = product.stock;

  const amount = Number(quantity);

  const afterStock =
    quantity === ""
      ? beforeStock
      : type === "IN"
        ? beforeStock + amount
        : type === "OUT"
          ? beforeStock - amount
          : amount;

  const stockChange = afterStock - beforeStock;

  const canSubmit =
    quantity !== "" &&
    Number.isInteger(amount) &&
    amount >= 0 &&
    afterStock >= 0 &&
    afterStock !== beforeStock &&
    reason.trim() !== "";

  const inputClass =
    "h-11 w-full min-w-0 rounded-lg border border-border px-3 text-base outline-none focus:border-primary sm:text-sm";

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!canSubmit || isPending) return;

    onSubmit({
      productId: product.id,
      type,
      quantity: amount,
      reason,
    });
  };

  return (
    <Modal open title="ปรับจำนวนสินค้า" onClose={onClose} closable={!isPending}>
      <form onSubmit={handleSubmit} className="min-w-0 space-y-4 sm:space-y-5">
        <div className="flex min-w-0 items-center justify-between gap-3 rounded-lg bg-background p-3 sm:p-4">
          <div className="min-w-0 flex-1">
            <p className="break-words text-sm font-medium sm:text-base">
              {product.name}
            </p>

            <p className="text-xs text-text-secondary sm:text-sm">
              จำนวนคงเหลือปัจจุบัน
            </p>
          </div>

          <p className="shrink-0 text-xl font-semibold tabular-nums text-primary sm:text-2xl">
            {beforeStock}
          </p>
        </div>

        <div className="space-y-2">
          {[
            { value: "IN", label: "รับสินค้าเข้า" },
            { value: "OUT", label: "นำสินค้าออก" },
            {
              value: "ADJUSTMENT",
              label: "ปรับยอดคงเหลือ",
            },
          ].map((item) => (
            <label
              key={item.value}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 ${
                type === item.value
                  ? "border-primary bg-primary-light"
                  : "border-border"
              }`}
            >
              <input
                type="radio"
                name="stock-type"
                value={item.value}
                checked={type === item.value}
                onChange={() => {
                  setType(item.value);
                  setQuantity("");
                }}
                className="accent-primary"
              />

              {item.label}
            </label>
          ))}
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-medium">
            {type === "ADJUSTMENT" ? "ยอดคงเหลือที่ตรวจนับได้" : "จำนวนสินค้า"}
          </span>

          <input
            required
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium">เหตุผล *</span>

          <textarea
            required
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="เช่น รับสินค้าจาก Supplier"
            className="w-full min-w-0 resize-none rounded-lg border border-border p-3 text-base outline-none focus:border-primary sm:text-sm"
          />
        </label>

        <div className="grid grid-cols-3 gap-2 rounded-lg border border-border p-3 text-center sm:p-4">
          {/* Before */}
          <div className="min-w-0">
            <p className="text-xs text-text-secondary">ก่อนปรับ</p>

            <p className="mt-1 break-words text-lg font-semibold tabular-nums sm:text-xl">
              {beforeStock}
            </p>
          </div>

          {/* Change */}
          <div className="min-w-0">
            <p className="text-xs text-text-secondary">เปลี่ยนแปลง</p>

            <p
              className={`mt-1 break-words text-lg font-semibold tabular-nums sm:text-xl ${
                stockChange > 0
                  ? "text-success"
                  : stockChange < 0
                    ? "text-danger"
                    : "text-text-secondary"
              }`}
            >
              {stockChange > 0 ? "+" : ""}
              {stockChange}
            </p>
          </div>

          {/* After */}
          <div className="min-w-0">
            <p className="text-xs text-text-secondary">หลังปรับ</p>

            <p
              className={`mt-1 break-words text-lg font-semibold tabular-nums sm:text-xl ${
                afterStock < 0 ? "text-danger" : "text-primary"
              }`}
            >
              {afterStock}
            </p>
          </div>
        </div>

        {afterStock < 0 && (
          <p className="text-sm text-danger">จำนวนสินค้าในคลังไม่เพียงพอ</p>
        )}

        {error && <p className="text-sm text-danger">{error.message}</p>}

        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="h-11 rounded-lg border border-border text-sm transition-colors hover:bg-background disabled:opacity-50"
          >
            ยกเลิก
          </button>

          <button
            type="submit"
            disabled={!canSubmit || isPending}
            className="h-11 rounded-lg bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
          >
            {isPending ? "กำลังบันทึก..." : "ยืนยัน"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AdjustStockModal;
