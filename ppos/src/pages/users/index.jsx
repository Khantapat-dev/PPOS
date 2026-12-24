import { useMemo, useState } from "react";
import { Search, LoaderCircle, Plus } from "lucide-react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import useAuth from "../../hooks/useAuth";
import useAuthStore from "../../stores/authStore";

import { useUsers } from "../../hooks/useUsers";
import { useRoles } from "../../hooks/useRoles";
import { showConfirm } from "../../utils/alertUtils";

import {
  createUser,
  updateUser,
  updateUserStatus,
} from "../../controllers/userController";

import UserTable from "./components/userTable";
import UserModal from "./components/userModal";

const EMPTY_ARRAY = [];

const UsersPage = () => {
  const queryClient = useQueryClient();

  const { user, role } = useAuth();

  const sessionId = useAuthStore((state) => state.userSession?.id);

  // Backend อนุญาตเฉพาะ Wildcard Admin ให้จัดการ User
  const canManage = role?.permissions?.includes("*") ?? false;

  const [search, setSearch] = useState("");
  const [userModal, setUserModal] = useState(null);

  // Queries
  const userQuery = useUsers();

  const roleQuery = useRoles({
    enabled: canManage,
  });

  const users = userQuery.data ?? EMPTY_ARRAY;
  const roles = roleQuery.data ?? EMPTY_ARRAY;

  const assertSession = () => {
    if (!sessionId || useAuthStore.getState().userSession?.id !== sessionId) {
      throw new Error("Session มีการเปลี่ยนแปลง");
    }
  };

  const invalidateUsers = () => {
    return queryClient.invalidateQueries({
      queryKey: ["users", sessionId],
    });
  };

  // Create / Update User
  const userMutation = useMutation({
    mutationFn: ({ id, body }) => {
      assertSession();

      return id == null ? createUser(body) : updateUser(id, body);
    },

    onSuccess: async (_, variables) => {
      if (useAuthStore.getState().userSession?.id !== sessionId) {
        return;
      }

      setUserModal(null);

      await invalidateUsers();

      if (variables.id === user?.id) {
        await queryClient.invalidateQueries({
          queryKey: ["auth", "user", sessionId],
        });
      }
    },
  });

  // Activate / Deactivate
  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }) => {
      assertSession();

      return updateUserStatus(id, isActive);
    },

    onSuccess: invalidateUsers,
  });

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return users.filter((item) =>
      [item.displayName, item.email, item.role?.name].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(keyword),
      ),
    );
  }, [users, search]);

  const isLoading = userQuery.isLoading || (canManage && roleQuery.isLoading);

  const isError = userQuery.isError || (canManage && roleQuery.isError);

  const isPending = userMutation.isPending || statusMutation.isPending;

  // Handlers
  const handleCreate = () => {
    if (!canManage || isPending) return;

    userMutation.reset();

    setUserModal({
      user: null,
    });
  };

  const handleEdit = (item) => {
    if (!canManage || isPending) return;

    userMutation.reset();

    setUserModal({
      user: item,
    });
  };

  const handleToggleActive = async (item) => {
    if (!canManage || isPending || item.id === user?.id) {
      return;
    }

    const confirmed = await showConfirm(
      item.isActive
        ? `ต้องการปิดบัญชี ${item.displayName || item.email} หรือไม่?`
        : `ต้องการเปิดบัญชี ${item.displayName || item.email} หรือไม่?`,
    );

    if (!confirmed) return;

    statusMutation.reset();

    statusMutation.mutate({
      id: item.id,
      isActive: !item.isActive,
    });
  };

  return (
    <div className="h-full min-w-0 overflow-y-auto p-3 md:p-5">
      <div className="mx-auto max-w-[1600px] space-y-4 md:space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold md:text-2xl">จัดการพนักงาน</h1>

            <p className="mt-1 text-sm text-text-secondary">
              จัดการบัญชีและสิทธิ์ของพนักงานภายในร้านค้า
            </p>
          </div>

          {canManage && (
            <button
              onClick={handleCreate}
              disabled={isLoading || isError || isPending}
              className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
            >
              <Plus size={20} />
              เพิ่มพนักงาน
            </button>
          )}
        </div>

        {/* Search */}
        <div className="relative w-full max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อ อีเมล หรือ Role"
            aria-label="ค้นหาพนักงาน"
            className="h-11 w-full rounded-lg border border-border bg-white pl-10 pr-3 text-sm outline-none focus:border-primary"
          />
        </div>

        {statusMutation.isError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-danger">
            {statusMutation.error.response?.data?.message ??
              statusMutation.error.message}
          </p>
        )}

        {/* Content */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <LoaderCircle className="animate-spin text-primary" />
          </div>
        ) : isError ? (
          <div className="space-y-3 py-20 text-center">
            <p className="text-danger">ไม่สามารถโหลดข้อมูลพนักงานได้</p>

            <button
              onClick={() => {
                userQuery.refetch();

                if (canManage) {
                  roleQuery.refetch();
                }
              }}
              className="rounded-lg bg-primary px-5 py-2 text-white"
            >
              ลองใหม่
            </button>
          </div>
        ) : (
          <>
            <p className="text-sm text-text-secondary">
              ทั้งหมด {filteredUsers.length} พนักงาน
            </p>

            <UserTable
              users={filteredUsers}
              currentUserId={user?.id}
              canManage={canManage}
              onEdit={handleEdit}
              onToggleActive={handleToggleActive}
              isPending={isPending}
            />
          </>
        )}
      </div>

      {/* User Modal */}
      {userModal && canManage && (
        <UserModal
          user={userModal.user}
          roles={roles}
          currentUserId={user?.id}
          isPending={userMutation.isPending}
          error={userMutation.error}
          onClose={() => {
            if (!userMutation.isPending) {
              setUserModal(null);
            }
          }}
          onSubmit={(body) => {
            if (!canManage || isPending) return;

            userMutation.mutate({
              id: userModal.user?.id,
              body,
            });
          }}
        />
      )}
    </div>
  );
};

export default UsersPage;
