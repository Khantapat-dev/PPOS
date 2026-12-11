import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navigate, useNavigate } from "react-router-dom";

import {
  ShieldCheck,
  UserRound,
  ArrowRight,
  CircleDot,
  Circle,
  LoaderCircle,
} from "lucide-react";

import { getLoginAccounts } from "../../controllers/authController";
import useAuth from "../../hooks/useAuth";

const LoginPage = () => {
  const navigate = useNavigate();

  const [selectedUsername, setSelectedUsername] =
    useState(null);

  const {
    login,
    isLoggingIn,
    loginError,
    isAuthenticated,
    isLoading,
  } = useAuth();

  const {
    data: accounts = [],
    isPending: isAccountsLoading,
    isError: isAccountsError,
    refetch,
  } = useQuery({
    queryKey: ["auth", "accounts"],
    queryFn: getLoginAccounts,
    staleTime: 0,
  });

  const selectedAccount =
    accounts.find(
      (account) =>
        account.username === selectedUsername,
    ) ?? accounts[0];

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedAccount || isLoggingIn) return;

    try {
      await login(selectedAccount.username);

      navigate("/", { replace: true });
    } catch {
      // Error is handled by loginMutation.
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <LoaderCircle
          size={28}
          className="animate-spin text-primary"
        />
      </div>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-background p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-8">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="select-none text-5xl font-bold tracking-tight">
            <span className="text-primary">P</span>
            POS
          </div>

          <h1 className="mt-5 text-2xl font-semibold">
            เข้าสู่ระบบ
          </h1>

          <p className="mt-1 text-sm text-text-secondary">
            Point of Sale Management System
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <fieldset
            disabled={isLoggingIn}
            className="min-w-0 space-y-3"
          >
            <legend className="mb-3 text-sm font-medium">
              เลือกบัญชีสำหรับทดลองใช้งาน
            </legend>

            {isAccountsLoading ? (
              <div className="flex justify-center py-8">
                <LoaderCircle
                  size={24}
                  className="animate-spin text-primary"
                />
              </div>
            ) : isAccountsError ? (
              <div className="space-y-2 text-center">
                <p className="text-sm text-danger">
                  ไม่สามารถโหลดบัญชีผู้ใช้งานได้
                </p>

                <button
                  type="button"
                  onClick={() => refetch()}
                  className="text-sm text-primary"
                >
                  ลองอีกครั้ง
                </button>
              </div>
            ) : accounts.length === 0 ? (
              <p className="py-5 text-center text-sm text-text-secondary">
                ไม่มีบัญชีที่สามารถใช้งานได้
              </p>
            ) : (
              accounts.map((account) => {
                const isSelected =
                  selectedAccount?.id === account.id;

                const Icon =
                  account.roleCode === "ADMIN"
                    ? ShieldCheck
                    : UserRound;

                return (
                  <label
                    key={account.id}
                    className={`flex min-w-0 cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors sm:p-4 ${
                      isSelected
                        ? "border-primary bg-primary-light/50"
                        : "border-border hover:border-primary"
                    }`}
                  >
                    <input
                      type="radio"
                      name="account"
                      value={account.username}
                      checked={isSelected}
                      onChange={() =>
                        setSelectedUsername(
                          account.username,
                        )
                      }
                      className="peer sr-only"
                    />

                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
                      <Icon size={23} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="break-words font-medium">
                        {account.roleName}
                      </p>

                      <p className="mt-1 break-words text-xs text-text-secondary">
                        {account.name}
                      </p>

                      <p className="mt-1 break-words text-xs text-text-secondary">
                        {account.description}
                      </p>
                    </div>

                    {isSelected ? (
                      <CircleDot
                        size={20}
                        className="shrink-0 text-primary"
                      />
                    ) : (
                      <Circle
                        size={20}
                        className="shrink-0 text-gray-300"
                      />
                    )}
                  </label>
                );
              })
            )}
          </fieldset>

          {loginError && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-danger"
            >
              {loginError.message}
            </div>
          )}

          <button
            type="submit"
            disabled={
              !selectedAccount ||
              isLoggingIn ||
              isAccountsLoading ||
              isAccountsError
            }
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
          >
            {isLoggingIn ? (
              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
                กำลังเข้าสู่ระบบ...
              </>
            ) : (
              <>
                เข้าสู่ระบบ
                <ArrowRight size={18} />
              </>
            )}
          </button>

        </form>
      </div>

      <p className="text-xs text-text-secondary">
        PPOS — Point of Sale System
      </p>
    </main>
  );
};

export default LoginPage;