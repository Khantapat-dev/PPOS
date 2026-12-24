import { useState } from "react";
import { Save } from "lucide-react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useSettings } from "../../hooks/useSettings";

import { updateSettings } from "../../controllers/configController";

import useAuthStore from "../../stores/authStore";

import StoreSettings from "./components/storeSettings";
// import CashierSettings from "./components/cashierSettings";
import InventorySettings from "./components/inventorySettings";
import ReceiptSettings from "./components/receiptSettings";
import RoleManagement from "./components/roleManagement";

import usePermission from "../../hooks/usePermission";
import { PERMISSIONS } from "../../config/permission";
const SettingsForm = ({ settings }) => {
  const sessionId = useAuthStore((state) => state.userSession?.id);

  const { hasPermission } = usePermission();

  const canUpdate = hasPermission(PERMISSIONS.SETTINGS_UPDATE);
  const queryClient = useQueryClient();

  const [form, setForm] = useState(() => structuredClone(settings));

  const [savedForm, setSavedForm] = useState(() => structuredClone(settings));

  const isDirty = JSON.stringify(form) !== JSON.stringify(savedForm);

  const mutation = useMutation({
    mutationFn: updateSettings,

    onSuccess: (data) => {
      if (useAuthStore.getState().userSession?.id !== sessionId) {
        return;
      }

      queryClient.setQueryData(["settings", sessionId], data);

      queryClient.invalidateQueries({
        queryKey: ["auth", "merchant"],
      });

      queryClient.invalidateQueries({
        queryKey: ["auth", "user"],
      });

      setForm(structuredClone(data));
      setSavedForm(structuredClone(data));
    },
  });

  const handleChange = (section, value) => {
    if (!canUpdate) return;

    mutation.reset();

    setForm((prev) => ({
      ...prev,
      [section]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!canUpdate) return;

    if (!isDirty || mutation.isPending) return;

    mutation.mutate(form);
  };

  const handleReset = () => {
    setForm(structuredClone(savedForm));

    mutation.reset();
  };

  return (
    <form onSubmit={handleSubmit} className="min-w-0 space-y-3 md:space-y-5">
      <fieldset
        disabled={!canUpdate || mutation.isPending}
        className="min-w-0 space-y-3 md:space-y-5"
      >
        <StoreSettings
          value={form.store}
          onChange={(value) => handleChange("store", value)}
        />

        {/* <CashierSettings
          value={form.cashier}
          onChange={(value) => handleChange("cashier", value)}
        /> */}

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

      {canUpdate && (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          {isDirty && (
            <span className="text-xs text-text-secondary sm:mr-auto sm:text-sm">
              มีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก
            </span>
          )}

          <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-3">
            <button
              type="button"
              onClick={handleReset}
              disabled={!isDirty || mutation.isPending}
              className="h-11 rounded-lg border border-border bg-white px-3 text-sm disabled:opacity-50 md:px-5"
            >
              ยกเลิก
            </button>

            <button
              type="submit"
              disabled={!isDirty || mutation.isPending}
              className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50 md:px-5"
            >
              <Save size={18} className="shrink-0" />

              {mutation.isPending ? "กำลังบันทึก..." : "บันทึกการตั้งค่า"}
            </button>
          </div>
        </div>
      )}
    </form>
  );
};

const SettingsPage = () => {
  const { data: settings, isLoading, isError, refetch } = useSettings();

  return (
    <div className="h-full min-w-0 overflow-y-auto p-3 md:p-5">
      <div className="mx-auto max-w-5xl space-y-3 md:space-y-5">
        <div>
          <h1 className="text-xl font-semibold md:text-2xl">ตั้งค่าระบบ</h1>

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
          <>
            <SettingsForm settings={settings} />

            <RoleManagement />
          </>
        ) : null}
      </div>
    </div>
  );
};

export default SettingsPage;
