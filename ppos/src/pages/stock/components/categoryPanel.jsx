import { useState } from "react";
import { Pencil, Plus } from "lucide-react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createCategory,
  updateCategory,
} from "../../../controllers/categoryController";

import usePermission from "../../../hooks/usePermission";
import useAuthStore from "../../../stores/authStore";

import { PERMISSIONS } from "../../../config/permission";

const CategoryPanel = ({ categories, products }) => {
  const { hasAllPermissions } = usePermission();

  const queryClient = useQueryClient();

  const sessionId = useAuthStore((state) => state.userSession?.id);

  // Permissions
  const canView = hasAllPermissions([
    PERMISSIONS.STOCK_VIEW,
    PERMISSIONS.CATEGORIES_VIEW,
  ]);

  const canCreate =
    canView && hasAllPermissions([PERMISSIONS.CATEGORIES_CREATE]);

  const canEdit = canView && hasAllPermissions([PERMISSIONS.CATEGORIES_UPDATE]);

  // State
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);

  const isEdit = editingId != null;

  const canSubmit = isEdit ? canEdit : canCreate;

  const showForm = canCreate || (isEdit && canEdit);

  // Mutation
  const mutation = useMutation({
    mutationFn: ({ id, name }) => {
      if (!sessionId || useAuthStore.getState().userSession?.id !== sessionId) {
        throw new Error("Session มีการเปลี่ยนแปลง");
      }

      return id == null
        ? createCategory({ name })
        : updateCategory(id, { name });
    },

    onSuccess: () => {
      if (useAuthStore.getState().userSession?.id !== sessionId) {
        return;
      }

      setName("");
      setEditingId(null);

      return queryClient.invalidateQueries({
        queryKey: ["categories", sessionId],
      });
    },
  });

  // Handlers
  const handleSubmit = (event) => {
    event.preventDefault();

    if (!canSubmit || mutation.isPending) return;

    if (!name.trim()) return;

    mutation.mutate({
      id: editingId,
      name: name.trim(),
    });
  };

  const handleEdit = (category) => {
    if (!canEdit || mutation.isPending) return;

    mutation.reset();

    setEditingId(category.id);
    setName(category.name);
  };

  const handleCancel = () => {
    setEditingId(null);
    setName("");

    mutation.reset();
  };

  if (!canView) return null;

  return (
    <div className="min-w-0 rounded-xl border border-border bg-white p-3 md:p-5">
      <h2 className="text-base font-semibold md:text-lg">จัดการหมวดหมู่</h2>

      {/* Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3"
        >
          <input
            required
            disabled={mutation.isPending || !canSubmit}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ชื่อหมวดหมู่"
            aria-label="ชื่อหมวดหมู่"
            className="h-11 w-full min-w-0 flex-1 rounded-lg border border-border px-3 text-sm outline-none focus:border-primary sm:min-w-48"
          />

          <button
            type="submit"
            disabled={mutation.isPending || !canSubmit || !name.trim()}
            className="flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm text-white hover:bg-primary-hover disabled:opacity-50 sm:w-auto"
          >
            {isEdit ? <Pencil size={18} /> : <Plus size={18} />}

            {mutation.isPending
              ? "กำลังบันทึก..."
              : isEdit
                ? "บันทึก"
                : "เพิ่มหมวดหมู่"}
          </button>

          {isEdit && (
            <button
              type="button"
              disabled={mutation.isPending}
              onClick={handleCancel}
              className="h-11 w-full rounded-lg border border-border px-4 text-sm sm:w-auto"
            >
              ยกเลิก
            </button>
          )}
        </form>
      )}

      {/* Error */}
      {mutation.isError && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-danger">
          {mutation.error.response?.data?.message ?? mutation.error.message}
        </p>
      )}

      {/* Categories */}
      <div className="mt-5 divide-y divide-border">
        {categories.length === 0 ? (
          <p className="py-10 text-center text-sm text-text-secondary">
            ไม่พบหมวดหมู่
          </p>
        ) : (
          categories.map((category) => {
            const count = products.filter(
              (product) => product.categoryId === category.id,
            ).length;

            return (
              <div
                key={category.id}
                className="flex min-w-0 items-center justify-between gap-3 py-3 md:py-4"
              >
                <div>
                  <p className="font-medium">{category.name}</p>

                  <p className="text-sm text-text-secondary">{count} สินค้า</p>
                </div>

                {canEdit && (
                  <button
                    type="button"
                    disabled={mutation.isPending}
                    onClick={() => handleEdit(category)}
                    aria-label="แก้ไขหมวดหมู่"
                    title="แก้ไขหมวดหมู่"
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border hover:text-primary disabled:opacity-50"
                  >
                    <Pencil size={17} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default CategoryPanel;
