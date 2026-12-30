import { useState } from "react";

import Modal from "../../../components/ui/modal";
import Select from "../../../components/ui/select";

const UserModal = ({
  user,
  roles,
  currentUserId,
  onClose,
  onSubmit,
  isPending,
  error,
}) => {
  const isEdit = Boolean(user);

  const isSelf = isEdit && user.id === currentUserId;

  const [form, setForm] = useState({
    displayName: user?.displayName ?? "",
    email: user?.email ?? "",
    roleId: user?.roleId ?? "",
    password: "",
  });

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (isPending || !form.displayName.trim() || (!isSelf && !form.roleId)) {
      return;
    }

    const displayName = form.displayName.trim();

    const email = form.email.trim().toLowerCase();

    const body = {};

    if (!isEdit || displayName !== user.displayName) {
      body.displayName = displayName;
    }

    if (!isSelf) {
      if (!isEdit || email !== user.email) {
        body.email = email;
      }

      if (!isEdit || form.roleId !== user.roleId) {
        body.roleId = form.roleId;
      }

      if (form.password) {
        body.password = form.password;
      }
    }

    if (!Object.keys(body).length) return;

    onSubmit(body);
  };

  const isDirty =
    !isEdit ||
    form.displayName.trim() !== (user.displayName ?? "") ||
    form.email.trim().toLowerCase() !== user.email ||
    form.roleId !== user.roleId ||
    Boolean(form.password);

  const inputClass =
    "h-11 w-full min-w-0 rounded-lg border border-border px-3 text-base outline-none focus:border-primary disabled:bg-gray-100 sm:text-sm";

  return (
    <Modal
      open
      title={isEdit ? "แก้ไขพนักงาน" : "เพิ่มพนักงาน"}
      onClose={onClose}
      closable={!isPending}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset disabled={isPending} className="space-y-4">
          {/* Display Name */}
          <label className="block space-y-1">
            <span className="text-sm font-medium">ชื่อ-นามสกุล *</span>

            <input
              required
              maxLength={150}
              value={form.displayName}
              onChange={(e) => handleChange("displayName", e.target.value)}
              className={inputClass}
            />
          </label>

          {/* Email */}
          <label className="block space-y-1">
            <span className="text-sm font-medium">อีเมล *</span>

            <input
              required
              type="email"
              maxLength={254}
              disabled={isSelf}
              value={form.email}
              autoComplete="off"
              onChange={(e) => handleChange("email", e.target.value)}
              className={inputClass}
            />
          </label>

          {/* Role */}
          <div className="space-y-1">
            <label htmlFor="user-role" className="text-sm font-medium">
              Role *
            </label>

            <Select
              id="user-role"
              required={!isSelf}
              searchable
              disabled={isSelf || isPending}
              value={form.roleId}
              placeholder="เลือก Role"
              options={roles.map((role) => ({
                value: role.id,
                label: role.name,
              }))}
              onChange={(value) => handleChange("roleId", value)}
            />
          </div>

          {/* Password */}
          {!isSelf && (
            <label className="block space-y-1">
              <span className="text-sm font-medium">
                {isEdit ? "รหัสผ่านใหม่" : "รหัสผ่าน *"}
              </span>

              <input
                required={!isEdit}
                type="password"
                minLength={8}
                value={form.password}
                autoComplete="new-password"
                onChange={(e) => handleChange("password", e.target.value)}
                className={inputClass}
              />

              <p className="text-xs text-text-secondary">
                {isEdit
                  ? "เว้นว่างหากไม่ต้องการเปลี่ยนรหัสผ่าน"
                  : "รหัสผ่านอย่างน้อย 8 ตัวอักษร"}
              </p>
            </label>
          )}

          {isSelf && (
            <p className="rounded-lg bg-gray-50 p-3 text-xs text-text-secondary">
              บัญชีที่กำลังใช้งานสามารถแก้ไขชื่อได้เท่านั้น
            </p>
          )}
        </fieldset>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-danger">
            {error.response?.data?.message ?? error.message}
          </p>
        )}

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
            disabled={isPending || !isDirty}
            className="h-11 rounded-lg bg-primary font-medium text-white hover:bg-primary-hover disabled:opacity-50"
          >
            {isPending ? "กำลังบันทึก..." : "บันทึก"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UserModal;
