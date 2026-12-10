import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAdminAuth } from "@admin/auth/useAdminAuth";

export default function AdminLogin() {
  const { status, statusLoading, signIn, completeInitialSetup, refreshStatus } = useAdminAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const dbReady = Boolean(status?.databaseConfigured && status?.databaseConnected);
  const isInitialSetup = Boolean(dbReady && status?.needsInitialSetup);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (isInitialSetup && name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid admin email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    if (isInitialSetup && password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      if (isInitialSetup) {
        await completeInitialSetup(name.trim(), trimmedEmail, password);
      } else {
        await signIn(trimmedEmail, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background-100 px-4">
      <div className="w-full max-w-sm rounded-lg border border-background-200 bg-background-50 p-8 shadow-card md:p-10">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100">
            <i className="ri-lock-2-line text-2xl text-primary-700" aria-hidden />
          </span>
          <h1 className="mt-5 font-heading text-2xl font-bold text-foreground-950">
            {isInitialSetup ? "Set Up Admin Account" : "Admin Panel"}
          </h1>
          <p className="mt-2 text-sm text-foreground-600">
            {isInitialSetup
              ? "Create the first Super Admin account for LSL Logistics Network."
              : "LSL Logistics Network — secure operations console."}
          </p>
        </div>

        {statusLoading ? (
          <div className="mt-8 flex flex-col items-center justify-center py-8 text-center">
            <i className="ri-loader-4-line animate-spin text-2xl text-primary-600" aria-hidden />
            <p className="mt-3 text-xs text-foreground-500">Checking secure server connection...</p>
          </div>
        ) : !dbReady ? (
          <div className="mt-8 space-y-4">
            <div className="rounded-md border border-orange-200 bg-orange-50 p-4 text-left text-sm text-orange-900">
              <p className="font-semibold">
                {status?.connectionHint === "atlas_ip_allowlist"
                  ? "MongoDB Atlas Network Access Required"
                  : status?.connectionHint === "auth_failed"
                  ? "MongoDB Atlas Authentication Failed"
                  : "Database Configuration Required"}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-orange-800">
                {status?.connectionHint === "atlas_ip_allowlist"
                  ? "MongoDB Atlas blocked the TLS handshake from this cloud server. In MongoDB Atlas, open Security → Network Access → Add IP Address and allow 0.0.0.0/0, then wait ~30 seconds and click Retry Connection."
                  : status?.connectionHint === "auth_failed"
                  ? "The database username or password inside MONGODB_URI was rejected by MongoDB Atlas. Please verify your Database Access credentials and URL-encode any special characters in the password."
                  : status?.databaseConfigured
                  ? "The server could not reach MongoDB Atlas right now. Please verify your connection string and Atlas Network Access allowlist."
                  : "Configure MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD in your server environment settings to enable Admin Login."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refreshStatus()}
              className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary-600 px-6 py-3 text-sm font-semibold text-background-50 transition hover:bg-primary-700"
            >
              <i className="ri-refresh-line" aria-hidden />
              Retry Connection
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            {isInitialSetup && (
              <div>
                <label htmlFor="admin-name" className="mb-1.5 block text-xs font-semibold text-foreground-700">
                  Full Name
                </label>
                <input
                  id="admin-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Operations Admin"
                  className="w-full rounded-md border border-background-300 bg-background-50 px-4 py-3 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200"
                />
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold text-foreground-700">
                Admin Email
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@lsllogistics.com"
                className="w-full rounded-md border border-background-300 bg-background-50 px-4 py-3 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-semibold text-foreground-700">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={show ? "text" : "password"}
                  autoComplete={isInitialSetup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isInitialSetup ? "Minimum 8 characters" : "Enter admin password"}
                  className="w-full rounded-md border border-background-300 bg-background-50 px-4 py-3 pr-12 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-400 transition hover:text-foreground-700"
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  <i className={show ? "ri-eye-off-line text-lg" : "ri-eye-line text-lg"} aria-hidden />
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <i className="ri-error-warning-line mt-0.5" aria-hidden />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary-600 px-6 py-3 text-sm font-semibold text-background-50 transition hover:bg-primary-700 disabled:opacity-60"
            >
              {submitting ? (
                <i className="ri-loader-4-line animate-spin" aria-hidden />
              ) : (
                <i className="ri-login-box-line" aria-hidden />
              )}
              {submitting
                ? isInitialSetup
                  ? "Creating Account..."
                  : "Signing In..."
                : isInitialSetup
                ? "Create Super Admin"
                : "Sign In"}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-background-200 pt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-600 transition hover:text-primary-700"
          >
            <i className="ri-arrow-left-line" aria-hidden />
            Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}