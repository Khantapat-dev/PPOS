import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { Store, UserRound, LoaderCircle, ArrowRight } from "lucide-react";

import useAuth from "../../hooks/useAuth";

import { registerMerchant } from "../../controllers/merchantController";

const inputClass =
  "h-12 w-full rounded-lg border border-border px-4 text-base outline-none focus:border-primary sm:text-sm";

const Field = ({ label, name, type = "text", ...props }) => (
  <label className="block space-y-2">
    <span className="text-sm font-medium">{label}</span>

    <input required name={name} type={type} className={inputClass} {...props} />
  </label>
);

const RegisterPage = () => {
  const navigate = useNavigate();

  const { isAuthenticated, isMerchantAuthenticated, isLoading } = useAuth();

  const [isPending, setIsPending] = useState(false);

  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isPending) return;

    const form = new FormData(event.currentTarget);

    const body = {
      code: form.get("code").trim().toUpperCase(),
      name: form.get("name").trim(),

      merchantPassword: form.get("merchantPassword"),

      email: form.get("email").trim().toLowerCase(),
      displayName: form.get("displayName").trim(),

      adminPassword: form.get("adminPassword"),
    };

    if (body.merchantPassword !== form.get("confirmMerchantPassword")) {
      setError("รหัสผ่านร้านค้าไม่ตรงกัน");
      return;
    }

    if (body.adminPassword !== form.get("confirmAdminPassword")) {
      setError("รหัสผ่านบัญชีผู้ดูแลระบบไม่ตรงกัน");
      return;
    }

    setError("");
    setIsPending(true);

    try {
      const result = await registerMerchant(body);

      navigate("/login", {
        replace: true,
        state: {
          registeredMerchantCode: result.merchant.code,
        },
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setIsPending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <LoaderCircle className="animate-spin text-primary" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (isMerchantAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4">
      <div className="w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="text-5xl font-bold tracking-tight">
            <span className="text-primary">P</span>
            POS
          </div>

          <h1 className="mt-5 text-xl font-semibold">สมัครร้านค้า</h1>

          <p className="mt-1 text-sm text-text-secondary">
            สร้างร้านค้าและบัญชีผู้ดูแลระบบ
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <fieldset disabled={isPending} className="space-y-6">
            {/* Merchant Information */}
            <section className="space-y-4">
              <h2 className="flex items-center gap-2 font-semibold">
                <Store size={20} className="text-primary" />
                ข้อมูลร้านค้า
              </h2>

              <Field
                label="รหัสร้านค้า"
                name="code"
                minLength={2}
                maxLength={50}
                placeholder="MY-COFFEE"
                autoComplete="off"
              />

              <Field
                label="ชื่อร้านค้า"
                name="name"
                maxLength={150}
                placeholder="My Coffee Shop"
              />

              <Field
                label="รหัสผ่านร้านค้า"
                name="merchantPassword"
                type="password"
                minLength={8}
                autoComplete="new-password"
              />

              <Field
                label="ยืนยันรหัสผ่านร้านค้า"
                name="confirmMerchantPassword"
                type="password"
                minLength={8}
                autoComplete="new-password"
              />
            </section>

            {/* Admin Information */}
            <section className="space-y-4 border-t border-border pt-6">
              <h2 className="flex items-center gap-2 font-semibold">
                <UserRound size={20} className="text-primary" />
                บัญชีผู้ดูแลระบบ
              </h2>

              <Field
                label="อีเมล"
                name="email"
                type="email"
                maxLength={254}
                placeholder="admin@example.com"
                autoComplete="email"
              />

              <Field
                label="ชื่อ-นามสกุล"
                name="displayName"
                maxLength={150}
                autoComplete="name"
              />

              <Field
                label="รหัสผ่านผู้ดูแลระบบ"
                name="adminPassword"
                type="password"
                minLength={8}
                autoComplete="new-password"
              />

              <Field
                label="ยืนยันรหัสผ่านผู้ดูแลระบบ"
                name="confirmAdminPassword"
                type="password"
                minLength={8}
                autoComplete="new-password"
              />
            </section>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-danger"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary font-medium text-white hover:bg-primary-hover disabled:opacity-50"
            >
              {isPending ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <>
                  สมัครร้านค้า
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </fieldset>
        </form>

        <p className="mt-6 text-center text-sm text-text-secondary">
          มีร้านค้าอยู่แล้ว?{" "}
          <Link to="/login" className="font-medium text-primary">
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </main>
  );
};

export default RegisterPage;
