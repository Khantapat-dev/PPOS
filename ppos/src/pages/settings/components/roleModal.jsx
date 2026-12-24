import { useState } from "react";

import Modal from "../../../components/ui/modal";

import { groupPermissions } from "../../../config/permissionGroups";

const RoleModal = ({
  role,
  permissions,
  onClose,
  onSubmit,
  isPending,
  error,
}) => {
  const isEdit = Boolean(role);

  const [name, setName] = useState(role?.name ?? "");

  const [selectedPermissions, setSelectedPermissions] = useState(
    role?.permissions ?? [],
  );

  const groups = groupPermissions(permissions);

  const togglePermission = (permission) => {
    setSelectedPermissions((prev) =>
      prev.includes(permission)
        ? prev.filter((item) => item !== permission)
        : [...prev, permission],
    );
  };

  const toggleGroup = (items) => {
    const keys = items.map((item) => item.key);

    setSelectedPermissions((prev) => {
      const allSelected = keys.every((key) => prev.includes(key));

      if (allSelected) {
        return prev.filter((key) => !keys.includes(key));
      }

      return [...new Set([...prev, ...keys])];
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!name.trim() || isPending) return;

    onSubmit({
      name: name.trim(),
      permissions: selectedPermissions,
    });
  };

  return (
    <Modal
      open
      title={isEdit ? "แก้ไข Role" : "เพิ่ม Role"}
      onClose={onClose}
      closable={!isPending}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset disabled={isPending} className="space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium">ชื่อ Role *</span>

            <input
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น STOCK_KEEPER"
              className="h-11 w-full rounded-lg border border-border px-3 outline-none focus:border-primary"
            />
          </label>

          <div className="flex items-center justify-between">
            <h3 className="font-medium">Permissions</h3>

            <span className="text-xs text-text-secondary">
              เลือกแล้ว {selectedPermissions.length} สิทธิ์
            </span>
          </div>

          <p className="text-xs text-text-secondary">
            กรุณาเลือกสิทธิ์ดูข้อมูลของเมนูด้วย
            หากต้องการให้พนักงานเข้าถึงเมนูนั้น
          </p>

          {/* Permission Groups */}
          <div className="max-h-[45dvh] space-y-3 overflow-y-auto">
            {groups.map((group) => {
              const allSelected = group.items.every((item) =>
                selectedPermissions.includes(item.key),
              );

              return (
                <div
                  key={group.name}
                  className="rounded-lg border border-border p-3"
                >
                  {/* Group Header */}
                  <label className="flex cursor-pointer items-center gap-3 border-b border-border pb-3">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={() => toggleGroup(group.items)}
                      className="size-4 accent-primary"
                    />

                    <span className="font-medium">{group.name}</span>
                  </label>

                  {/* Permissions */}
                  <div className="grid grid-cols-1 gap-3 pt-3 sm:grid-cols-2">
                    {group.items.map((permission) => (
                      <label
                        key={permission.key}
                        className="flex cursor-pointer items-center gap-2"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPermissions.includes(permission.key)}
                          onChange={() => togglePermission(permission.key)}
                          className="size-4 shrink-0 accent-primary"
                        />

                        <span className="text-sm">{permission.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </fieldset>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-danger">
            {error.response?.data?.message ?? error.message}
          </p>
        )}

        {/* Footer */}
        <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="h-11 rounded-lg border border-border disabled:opacity-50"
          >
            ยกเลิก
          </button>

          <button
            type="submit"
            disabled={isPending || !name.trim()}
            className="h-11 rounded-lg bg-primary font-medium text-white hover:bg-primary-hover disabled:opacity-50"
          >
            {isPending ? "กำลังบันทึก..." : "บันทึก"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default RoleModal;
