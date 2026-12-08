import { useState } from "react";
import { Save } from "lucide-react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useSettings } from "../../hooks/useSettings";

import { updateSettings } from "../../controllers/configController";

import StoreSettings from "./components/storeSettings";
import CashierSettings from "./components/cashierSettings";
import InventorySettings from "./components/inventorySettings";
import ReceiptSettings from "./components/receiptSettings";

import DataManagement from "./components/dataManagement";

const SettingsForm = ({ settings }) => {
  const queryClient = useQueryClient();

  const [form, setForm] = useState(() => structuredClone(settings));

  const [savedForm, setSavedForm] = useState(() => structuredClone(settings));

  const isDirty = JSON.stringify(form) !== JSON.stringify(savedForm);

  const mutation = useMutation({
    mutationFn: updateSettings,

    onSuccess: (data) => {
      queryClient.setQueryData(["settings"], data);

      setForm(structuredClone(data));
      setSavedForm(structuredClone(data));
    },
  });

  const handleChange = (section, value) => {
    mutation.reset();

    setForm((prev) => ({
      ...prev,
      [section]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isDirty || mutation.isPending) return;

    mutation.mutate(form);
  };

  const handleReset = () => {
    setForm(structuredClone(savedForm));

    mutation.reset();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <fieldset disabled={mutation.isPending} className="space-y-5">
        <StoreSettings
          value={form.store}
          onChange={(value) => handleChange("store", value)}
        />

        <CashierSettings
          value={form.cashier}
          onChange={(value) => handleChange("cashier", value)}
        />

        <InventorySettings
          value={form.inventory}
          onChange={(value) => handleChange("inventory", value)}
        />

        <ReceiptSettings
          value={form.receipt}
          onChange={(value) => handleChange("receipt", value)}
        />
      </fieldset>

      {mutation.isError && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-danger">
          {mutation.error.message}
        </div>
      )}

      {mutation.isSuccess && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-600">
          บันทึกการตั้งค่าเรียบร้อยแล้ว
        </div>
      )}

      <div className="flex items-center justify-end gap-3">
        {isDirty && (
          <span className="mr-auto text-sm text-text-secondary">
            มีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก
          </span>
        )}

        <button
          type="button"
          onClick={handleReset}
          disabled={!isDirty || mutation.isPending}
          className="h-11 rounded-lg border border-border bg-white px-5 text-sm disabled:opacity-50"
        >
          ยกเลิก
        </button>

        <button
          type="submit"
          disabled={!isDirty || mutation.isPending}
          className="flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
        >
          <Save size={18} />

          {mutation.isPending ? "กำลังบันทึก..." : "บันทึกการตั้งค่า"}
        </button>
      </div>
    </form>
  );
};

const SettingsPage = () => {
  const { data: settings, isLoading, isError, refetch } = useSettings();

  return (
    <div className="h-full overflow-y-auto p-5">
      <div className="mx-auto max-w-5xl space-y-5">
        <div>
          <h1 className="text-2xl font-semibold">ตั้งค่าระบบ</h1>

          <p className="mt-1 text-sm text-text-secondary">
            จัดการข้อมูลร้านค้าและการตั้งค่าระบบ
          </p>
        </div>

        {isLoading ? (
          <div className="py-20 text-center text-text-secondary">
            กำลังโหลดข้อมูล...
          </div>
        ) : isError ? (
          <div className="space-y-3 py-20 text-center">
            <p className="text-danger">ไม่สามารถโหลดข้อมูลได้</p>

            <button
              onClick={() => refetch()}
              className="rounded-lg bg-primary px-5 py-2 text-white"
            >
              ลองใหม่
            </button>
          </div>
        ) : settings ? (
          <SettingsForm settings={settings} />
        ) : (
          <DataManagement />
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
