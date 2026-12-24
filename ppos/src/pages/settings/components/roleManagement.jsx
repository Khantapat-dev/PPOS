import { useState } from "react";

import { ShieldCheck, Plus, Pencil, Lock, LoaderCircle } from "lucide-react";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import useAuth from "../../../hooks/useAuth";
import useAuthStore from "../../../stores/authStore";

import { useRoles } from "../../../hooks/useRoles";

import {
  getPermissions,
  createRole,
  updateRole,
} from "../../../controllers/roleController";

import RoleModal from "./roleModal";

const RoleManagement = () => {
  const queryClient = useQueryClient();

  const { role } = useAuth();

  const sessionId = useAuthStore((state) => state.userSession?.id);

  const currentPermissions = role?.permissions ?? [];

  const canManage = currentPermissions.includes("*");

  const canView = canManage || currentPermissions.includes("ROLE_VIEW");

  const [roleModal, setRoleModal] = useState(null);

  // Queries
  const roleQuery = useRoles({
    enabled: canView,
  });

  const permissionQuery = useQuery({
    queryKey: ["permissions", sessionId],
    queryFn: ({ signal }) => getPermissions({ signal }),
    enabled: Boolean(sessionId) && canManage,
  });

  const roles = roleQuery.data ?? [];

  const permissions = permissionQuery.data ?? [];

  // Create / Update Role
  const mutation = useMutation({
    mutationFn: ({ id, body }) => {
      if (!sessionId || useAuthStore.getState().userSession?.id !== sessionId) {
        throw new Error("Session มีการเปลี่ยนแปลง");
      }

      return id == null ? createRole(body) : updateRole(id, body);
    },

    onSuccess: async () => {
      if (useAuthStore.getState().userSession?.id !== sessionId) {
        return;
      }

      setRoleModal(null);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["roles", sessionId],
        }),

        queryClient.invalidateQueries({
          queryKey: ["users", sessionId],
        }),

        queryClient.invalidateQueries({
          queryKey: ["auth", "user", sessionId],
        }),
      ]);
    },
  });

  const isLoading =
    roleQuery.isLoading || (canManage && permissionQuery.isLoading);

  const isError = roleQuery.isError || (canManage && permissionQuery.isError);

  const handleCreate = () => {
    if (!canManage || mutation.isPending) return;

    mutation.reset();

    setRoleModal({
      role: null,
    });
  };

  const handleEdit = (item) => {
    if (!canManage || mutation.isPending || item.permissions.includes("*")) {
      return;
    }

    mutation.reset();

    setRoleModal({
      role: item,
    });
  };

  if (!canView) return null;

  return (
    <section className="min-w-0 rounded-xl border border-border bg-white p-4 md:p-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 font-semibold">
            <ShieldCheck size={20} className="text-primary" />
            Role & Permission
          </h2>

          <p className="mt-1 text-sm text-text-secondary">
            จัดการบทบาทและสิทธิ์การเข้าถึงระบบ
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            disabled={isLoading || isError || mutation.isPending}
            onClick={handleCreate}
            className="flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
          >
            <Plus size={18} />
            เพิ่ม Role
          </button>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoaderCircle className="animate-spin text-primary" />
        </div>
      ) : isError ? (
        <div className="space-y-3 py-12 text-center">
          <p className="text-sm text-danger">ไม่สามารถโหลดข้อมูล Role ได้</p>

          <button
            type="button"
            onClick={() => {
              roleQuery.refetch();

              if (canManage) {
                permissionQuery.refetch();
              }
            }}
            className="rounded-lg bg-primary px-4 py-2 text-sm text-white"
          >
            ลองใหม่
          </button>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[440px] whitespace-nowrap text-left text-sm">
            <thead className="border-b border-border bg-gray-50">
              <tr>
                <th className="px-4 py-3 font-medium text-text-secondary">
                  Role
                </th>

                <th className="px-4 py-3 font-medium text-text-secondary">
                  จำนวนสิทธิ์
                </th>

                {canManage && (
                  <th className="px-4 py-3 font-medium text-text-secondary">
                    จัดการ
                  </th>
                )}
              </tr>
            </thead>

            <tbody>
              {roles.length === 0 ? (
                <tr>
                  <td
                    colSpan={canManage ? 3 : 2}
                    className="py-10 text-center text-text-secondary"
                  >
                    ไม่พบ Role
                  </td>
                </tr>
              ) : (
                roles.map((item) => {
                  const isAdminRole = item.permissions.includes("*");

                  return (
                    <tr
                      key={item.id}
                      className="border-b border-border last:border-b-0 hover:bg-gray-50"
                    >
                      <td className="px-4 py-4 font-medium">{item.name}</td>

                      <td className="px-4 py-4">
                        {isAdminRole ? (
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-600">
                            ทุกสิทธิ์
                          </span>
                        ) : (
                          <span className="text-text-secondary">
                            {item.permissions.length} สิทธิ์
                          </span>
                        )}
                      </td>

                      {canManage && (
                        <td className="px-4 py-4">
                          {isAdminRole ? (
                            <span
                              title="Role ผู้ดูแลระบบ"
                              className="flex size-9 items-center justify-center text-gray-400"
                            >
                              <Lock size={17} />
                            </span>
                          ) : (
                            <button
                              type="button"
                              title="แก้ไข Role"
                              aria-label={`แก้ไข Role ${item.name}`}
                              disabled={mutation.isPending}
                              onClick={() => handleEdit(item)}
                              className="flex size-9 items-center justify-center rounded-lg border border-border hover:text-primary disabled:opacity-50"
                            >
                              <Pencil size={17} />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Role Modal */}
      {roleModal && canManage && (
        <RoleModal
          role={roleModal.role}
          permissions={permissions}
          isPending={mutation.isPending}
          error={mutation.error}
          onClose={() => {
            if (!mutation.isPending) {
              setRoleModal(null);
            }
          }}
          onSubmit={(body) => {
            if (!canManage || mutation.isPending) {
              return;
            }

            mutation.mutate({
              id: roleModal.role?.id,
              body,
            });
          }}
        />
      )}
    </section>
  );
};

export default RoleManagement;
