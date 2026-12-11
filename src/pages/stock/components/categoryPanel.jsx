import { useState } from "react";
import { Pencil, Plus } from "lucide-react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createCategory,
  updateCategory,
} from "../../../controllers/categoryController";
import usePermission from "../../../hooks/usePermission";
import { PERMISSIONS } from "../../../config/permission";

const CategoryPanel = ({ categories, products }) => {
  const { hasAllPermissions } = usePermission();

  const canManageCategories = hasAllPermissions([
    PERMISSIONS.STOCK_VIEW,
    PERMISSIONS.CATEGORIES_MANAGE,
  ]);
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);

  const mutation = useMutation({
    mutationFn: ({ id, name }) =>
      id == null ? createCategory({ name }) : updateCategory(id, { name }),

    onSuccess: () => {
      setName("");
      setEditingId(null);

      queryClient.invalidateQueries({
        queryKey: ["categories"],
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!canManageCategories) return;

    if (!name.trim() || mutation.isPending) return;

    mutation.mutate({
      id: editingId,
      name,
    });
  };

  if (!canManageCategories) return null;

  return (
    <div className="min-w-0 rounded-xl border border-border bg-white p-3 md:p-5">
      <h2 className="text-base font-semibold md:text-lg">จัดการหมวดหมู่</h2>

      <form
        onSubmit={handleSubmit}
        className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3"
      >
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ชื่อหมวดหมู่"
          aria-label="ชื่อหมวดหมู่"
          className="h-11 w-full min-w-0 flex-1 rounded-lg border border-border px-3 text-sm outline-none focus:border-primary sm:min-w-48"
        />

        <button
          disabled={mutation.isPending}
          className="flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm text-white hover:bg-primary-hover sm:w-auto"
        >
          <Plus size={18} />

          {editingId == null ? "เพิ่มหมวดหมู่" : "บันทึก"}
        </button>

        {editingId != null && (
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={() => {
              setEditingId(null);
              setName("");
              mutation.reset();
            }}
            className="h-11 w-full rounded-lg border border-border px-4 text-sm sm:w-auto"
          >
            ยกเลิก
          </button>
        )}
      </form>

      {mutation.isError && (
        <p className="mt-3 text-sm text-danger">{mutation.error.message}</p>
      )}

      <div className="mt-5 divide-y divide-border">
        {categories.map((category) => {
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

              <button
                disabled={mutation.isPending}
                onClick={() => {
                  mutation.reset();
                  setEditingId(category.id);
                  setName(category.name);
                }}
                aria-label="แก้ไขหมวดหมู่"
                className="flex size-9 items-center justify-center rounded-lg border border-border hover:text-primary"
              >
                <Pencil size={17} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryPanel;
