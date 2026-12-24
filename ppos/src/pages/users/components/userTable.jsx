import { UsersRound, Pencil, Power } from "lucide-react";

const UserTable = ({
  users = [],
  currentUserId,
  canManage = false,
  onEdit,
  onToggleActive,
  isPending = false,
}) => {
  const columns = [
    "ชื่อ-นามสกุล",
    "อีเมล",
    "Role",
    "สถานะ",
    ...(canManage ? ["จัดการ"] : []),
  ];

  return (
    <div className="w-full min-w-0 overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full min-w-[680px] whitespace-nowrap text-left text-sm">
        <thead className="border-b border-border bg-gray-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-4 py-4 font-medium text-text-secondary"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-text-secondary">
                  <UsersRound
                    size={48}
                    strokeWidth={1.2}
                    className="text-gray-300"
                  />

                  <p>ไม่พบพนักงาน</p>
                </div>
              </td>
            </tr>
          ) : (
            users.map((user) => {
              const isSelf = user.id === currentUserId;

              return (
                <tr
                  key={user.id}
                  className="border-b border-border last:border-b-0 hover:bg-gray-50"
                >
                  <td className="px-4 py-4 font-medium">
                    <div className="flex items-center gap-2">
                      {user.displayName || "-"}

                      {isSelf && (
                        <span className="text-xs font-normal text-primary">
                          (คุณ)
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-4 text-text-secondary">
                    {user.email}
                  </td>

                  <td className="px-4 py-4">
                    <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-medium text-primary">
                      {user.role?.name ?? "-"}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        user.isActive
                          ? "bg-green-50 text-green-600"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {user.isActive ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                    </span>
                  </td>

                  {canManage && (
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isPending}
                          title="แก้ไขพนักงาน"
                          aria-label="แก้ไขพนักงาน"
                          onClick={() => onEdit(user)}
                          className="flex size-9 items-center justify-center rounded-lg border border-border hover:text-primary disabled:opacity-50"
                        >
                          <Pencil size={17} />
                        </button>

                        {!isSelf && (
                          <button
                            type="button"
                            disabled={isPending}
                            title={user.isActive ? "ปิดบัญชี" : "เปิดบัญชี"}
                            aria-label={
                              user.isActive ? "ปิดบัญชี" : "เปิดบัญชี"
                            }
                            onClick={() => onToggleActive(user)}
                            className={`flex size-9 items-center justify-center rounded-lg border border-border disabled:opacity-50 ${
                              user.isActive ? "text-green-600" : "text-gray-400"
                            }`}
                          >
                            <Power size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default UserTable;
