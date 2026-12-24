import { useState } from "react";
import { Link, useLocation, Navigate } from "react-router-dom";

import { Store, UserRound, ArrowRight, LoaderCircle } from "lucide-react";

import useAuth from "../../hooks/useAuth";
import { navigationMenus } from "../../config/navigation";
import { hasPermission } from "../../utils/permissionUtils";

const LoginPage = () => {
  const {
    merchant,
    role,
    isMerchantAuthenticated,
    isAuthenticated,
    isLoading,
    isSessionError,
    loginMerchant,
    loginUser,
    logoutMerchant,
    retrySession,
  } = useAuth();

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  const location = useLocation();

  const registeredMerchantCode = location.state?.registeredMerchantCode;

  const runAction = async (action) => {
    if (isPending) return;

    setIsPending(true);
    setError("");

    try {
      await action();
    } catch (error) {
      setError(error.message);
    } finally {
      setIsPending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (isPending) return;

    const form = new FormData(event.currentTarget);

    const body = isMerchantAuthenticated
      ? {
          email: form.get("email").trim().toLowerCase(),
          password: form.get("password"),
        }
      : {
          code: form.get("code").trim().toUpperCase(),
          password: form.get("password"),
        };

    // Clear password only
    event.currentTarget.elements.namedItem("password").value = "";

    runAction(() =>
      isMerchantAuthenticated ? loginUser(body) : loginMerchant(body),
    );
  };

  const inputClass =
    "h-12 w-full rounded-lg border border-border px-4 outline-none focus:border-primary";

  const buttonClass =
    "flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50";

  const Icon = isMerchantAuthenticated ? UserRound : Store;

  if (isAuthenticated) {
    const accessibleRoute = navigationMenus.find((menu) =>
      hasPermission(role, menu.permission),
    );

    return <Navigate to={accessibleRoute?.path ?? "/forbidden"} replace />;
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-background p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="text-5xl font-bold tracking-tight">
            <span className="text-primary">P</span>
            POS
          </div>

          <div className="mx-auto mt-6 flex size-14 items-center justify-center rounded-xl bg-primary-light text-primary">
            <Icon size={28} />
          </div>

          <h1 className="mt-4 text-xl font-semibold">
            {isMerchantAuthenticated
              ? "เข้าสู่ระบบพนักงาน"
              : "เข้าสู่ระบบร้านค้า"}
          </h1>

          <p className="mt-1 text-sm text-text-secondary">
            {isMerchantAuthenticated ? merchant?.name : "Merchant Login"}
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-10">
            <LoaderCircle className="animate-spin text-primary" />
          </div>
        ) : isSessionError ? (
          <div className="space-y-3">
            <p className="text-center text-sm text-danger">
              ไม่สามารถตรวจสอบ Session ได้
            </p>

            <button
              type="button"
              onClick={() => retrySession()}
              className={buttonClass}
            >
              ลองใหม่
            </button>
          </div>
        ) : (
          <form
            key={isMerchantAuthenticated ? "user" : "merchant"}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {!isMerchantAuthenticated && registeredMerchantCode && (
              <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                สมัครร้านค้าสำเร็จ กรุณาเข้าสู่ระบบ
              </p>
            )}
            <fieldset disabled={isPending} className="space-y-4">
              <label className="block space-y-2">
                <span className="text-sm font-medium">
                  {isMerchantAuthenticated ? "อีเมล" : "รหัสร้านค้า"}
                </span>

                <input
                  required
                  type={isMerchantAuthenticated ? "email" : "text"}
                  name={isMerchantAuthenticated ? "email" : "code"}
                  placeholder={
                    isMerchantAuthenticated ? "กรอกอีเมล" : "กรอกรหัสร้านค้า"
                  }
                  autoComplete="username"
                  className={inputClass}
                  defaultValue={
                    isMerchantAuthenticated
                      ? ""
                      : (registeredMerchantCode ?? "")
                  }
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium">รหัสผ่าน</span>

                <input
                  required
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  placeholder="กรอกรหัสผ่าน"
                  className={inputClass}
                />
              </label>

              <button type="submit" className={buttonClass}>
                {isPending ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <>
                    เข้าสู่ระบบ
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </fieldset>

            {!isMerchantAuthenticated && !isLoading && !isSessionError && (
              <p className="mt-6 text-center text-sm text-text-secondary">
                ยังไม่มีร้านค้า?{" "}
                <Link to="/register" className="font-medium text-primary">
                  สมัครร้านค้า
                </Link>
              </p>
            )}

            {isMerchantAuthenticated && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => runAction(logoutMerchant)}
                className="h-11 w-full text-sm text-text-secondary hover:text-primary"
              >
                เปลี่ยนร้านค้า
              </button>
            )}
          </form>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-danger"
          >
            {error}
          </p>
        )}
      </div>

      <p className="text-xs text-text-secondary">PPOS — Point of Sale System</p>
    </main>
  );
};

export default LoginPage;
