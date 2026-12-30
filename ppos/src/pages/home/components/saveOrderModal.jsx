import { useState } from "react";

import { UserRound, StickyNote, Save, Info } from "lucide-react";

import Modal from "../../../components/ui/modal";

import useCartStore from "../../../stores/cartStore";

import { formatCurrency } from "../../../utils/formatCurrency";
import DatePicker from "../../../components/ui/datePicker";

const SaveOrderModal = ({ onClose, onSubmit, isPending = false, error }) => {
  const total = useCartStore((state) => state.getTotal());

  const items = useCartStore((state) => state.items);

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    dueDate: "",
    note: "",
  });

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isPending || !items.length) return;

    onSubmit({
      customer: {
        name: form.customerName.trim(),
        phone: form.customerPhone.trim(),
      },

      dueDate: form.dueDate || null,

      note: form.note.trim(),
    });
  };

  const inputClass =
    "h-11 w-full min-w-0 rounded-lg border border-border px-3 text-base outline-none focus:border-primary sm:text-sm";

  return (
    <Modal open title="บันทึกรายการขาย" onClose={onClose} closable={!isPending}>
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        {/* Total */}
        <div className="rounded-xl bg-primary-light p-3 text-center sm:p-5">
          <p className="text-sm text-text-secondary">ยอดที่ต้องชำระ</p>

          <h2 className="mt-1 break-words text-2xl font-bold tabular-nums text-primary sm:text-3xl">
            ฿{formatCurrency(total)}
          </h2>

          <span className="mt-3 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-600">
            รอชำระเงิน
          </span>
        </div>

        <fieldset disabled={isPending} className="space-y-4">
          {/* Customer Information */}
          <div className="flex items-center gap-2">
            <UserRound size={18} className="text-primary" />

            <h3 className="text-sm font-semibold">ข้อมูลลูกค้า</h3>
          </div>

          <label className="block space-y-2">
            <span className="text-sm font-medium">ชื่อลูกค้า / บริษัท</span>

            <input
              value={form.customerName}
              maxLength={150}
              placeholder="ระบุชื่อลูกค้า"
              onChange={(e) => handleChange("customerName", e.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium">เบอร์โทรศัพท์</span>

            <input
              type="tel"
              value={form.customerPhone}
              maxLength={30}
              placeholder="ระบุเบอร์โทรศัพท์"
              onChange={(e) => handleChange("customerPhone", e.target.value)}
              className={inputClass}
              inputMode="tel"
              autoComplete="tel"
            />
          </label>

          {/* Due Date */}
          <div className="space-y-2">
            <label htmlFor="order-due-date" className="text-sm font-medium">
              กำหนดชำระเงิน
            </label>

            <DatePicker
              id="order-due-date"
              value={form.dueDate}
              disabled={isPending}
              clearable
              placeholder="เลือกวันที่ครบกำหนด"
              onChange={(value) => handleChange("dueDate", value)}
            />
          </div>

          <div className="border-t border-border pt-4">
            <label className="block space-y-3">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <StickyNote size={18} className="text-primary" />
                หมายเหตุ
              </span>

              <textarea
                rows={4}
                maxLength={1000}
                value={form.note}
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับรายการขาย"
                onChange={(e) => handleChange("note", e.target.value)}
                className="w-full min-w-0 resize-none rounded-lg border border-border p-3 text-base outline-none focus:border-primary sm:text-sm"
              />

              <p className="text-right text-xs text-text-secondary">
                {form.note.length}/1000
              </p>
            </label>
          </div>
        </fieldset>

        {/* Information */}
        <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
          <Info size={16} className="shrink-0" />

          <p>
            รายการนี้จะยังไม่ถูกบันทึกเป็นยอดขาย และยังไม่ตัดจำนวนสินค้า
            จนกว่าจะชำระเงินสำเร็จ
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-danger">
            {error.message}
          </div>
        )}

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="h-12 min-w-0 px-2 text-sm rounded-lg border border-border font-medium disabled:opacity-50"
          >
            ยกเลิก
          </button>

          <button
            type="submit"
            disabled={isPending || !items.length}
            className="flex h-12 min-w-0 px-2 text-sm items-center justify-center gap-2 rounded-lg bg-primary font-medium text-white hover:bg-primary-hover disabled:opacity-50"
          >
            <Save size={18} />

            {isPending ? "กำลังบันทึก..." : "บันทึกรายการ"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default SaveOrderModal;
