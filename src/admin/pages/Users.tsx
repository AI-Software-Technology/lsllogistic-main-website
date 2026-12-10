import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAdminAuth } from "@admin/auth/useAdminAuth";
import {
  createAdminUser,
  fetchAdminUsers,
  formatAdminRole,
  updateAdminUser,
  type AdminRole,
  type AdminUserRecord,
} from "@admin/auth/authApi";

export default function AdminUsers() {
  const { token, user: currentUser, hasRole } = useAdminAuth();
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("operations_manager");
  const [creating, setCreating] = useState(false);

  const loadUsers = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetchAdminUsers(token);
      setUsers(res.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load admin staff accounts.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (hasRole("super_admin")) {
      void loadUsers();
    } else {
      setLoading(false);
    }
  }, [hasRole, loadUsers]);

  if (!hasRole("super_admin")) {
    return (
      <div className="rounded-lg border border-background-200 bg-background-50 p-8 text-center">
        <i className="ri-shield-keyhole-line text-4xl text-foreground-300" aria-hidden />
        <h1 className="mt-3 font-heading text-lg font-bold text-foreground-950">
          Super Admin Access Required
        </h1>
        <p className="mt-1 text-sm text-foreground-600">
          Only Super Admin accounts can manage staff roles and permissions.
        </p>
      </div>
    );
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError("");
    setToast("");

    if (name.trim().length < 2) {
      setError("Please enter a valid full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setCreating(true);
    try {
      await createAdminUser(token, {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
      setName("");
      setEmail("");
      setPassword("");
      setRole("operations_manager");
      setToast("Staff account created securely.");
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create staff account.");
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (target: AdminUserRecord, nextRole: AdminRole) => {
    if (!token || target.role === nextRole) return;
    setError("");
    setToast("");
    try {
      await updateAdminUser(token, target.id, { role: nextRole });
      setToast(`Updated role for ${target.email} to ${formatAdminRole(nextRole)}.`);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update role.");
    }
  };

  const handleToggleActive = async (target: AdminUserRecord) => {
    if (!token) return;
    setError("");
    setToast("");
    try {
      await updateAdminUser(token, target.id, { isActive: !target.isActive });
      setToast(
        `${target.email} is now ${!target.isActive ? "active" : "deactivated"}.`
      );
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update account status.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-bold text-foreground-950 md:text-2xl">
          Staff &amp; Roles
        </h1>
        <p className="mt-1 text-sm text-foreground-600">
          Manage LSL Admin Console accounts and role-based access permissions.
        </p>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-md border border-accent-200 bg-accent-50 px-4 py-3 text-sm text-accent-800">
          <i className="ri-checkbox-circle-line" aria-hidden />
          {toast}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <i className="ri-error-warning-line" aria-hidden />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-lg border border-background-200 bg-background-50 lg:col-span-2">
          <div className="border-b border-background-200 px-5 py-4">
            <h2 className="font-heading text-base font-bold text-foreground-950">
              Admin Accounts ({users.length})
            </h2>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-14 text-sm text-foreground-500">
              <i className="ri-loader-4-line mr-2 animate-spin text-primary-600" aria-hidden />
              Loading staff accounts...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-background-200 bg-background-100 text-xs uppercase tracking-wide text-foreground-500">
                    <th className="px-4 py-3 font-semibold">Staff Member</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isSelf = currentUser?.id === u.id;
                    return (
                      <tr key={u.id} className="border-b border-background-100 last:border-0">
                        <td className="px-4 py-3">
                          <p className="font-medium text-foreground-900">
                            {u.name}
                            {isSelf && (
                              <span className="ml-2 rounded bg-primary-100 px-1.5 py-0.5 text-[10px] font-semibold text-primary-700">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-foreground-500">{u.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Role for ${u.email}`}
                            disabled={isSelf}
                            value={u.role}
                            onChange={(e) => void handleRoleChange(u, e.target.value as AdminRole)}
                            className="rounded-md border border-background-300 bg-background-50 px-2.5 py-1.5 text-xs font-medium text-foreground-800 outline-none focus:border-primary-400 disabled:opacity-60"
                          >
                            <option value="super_admin">Super Admin</option>
                            <option value="operations_manager">Operations Manager</option>
                            <option value="viewer">Viewer</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                              u.isActive
                                ? "bg-accent-100 text-accent-800"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {u.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => void handleToggleActive(u)}
                            className="rounded-md border border-background-300 px-3 py-1.5 text-xs font-semibold text-foreground-700 transition hover:bg-background-100 disabled:opacity-40"
                          >
                            {u.isActive ? "Deactivate" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <form
          onSubmit={handleCreate}
          className="h-fit rounded-lg border border-background-200 bg-background-50 p-5"
          noValidate
        >
          <h2 className="font-heading text-base font-bold text-foreground-950">Add Staff Account</h2>
          <p className="mt-1 text-xs text-foreground-500">
            Passwords are salted and hashed securely on the server.
          </p>

          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="staff-name" className="mb-1 block text-xs font-semibold text-foreground-700">
                Full Name
              </label>
              <input
                id="staff-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amit Verma"
                className="w-full rounded-md border border-background-300 bg-background-50 px-3.5 py-2.5 text-sm text-foreground-900 outline-none focus:border-primary-400"
              />
            </div>

            <div>
              <label htmlFor="staff-email" className="mb-1 block text-xs font-semibold text-foreground-700">
                Email Address
              </label>
              <input
                id="staff-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ops@lsllogistics.com"
                className="w-full rounded-md border border-background-300 bg-background-50 px-3.5 py-2.5 text-sm text-foreground-900 outline-none focus:border-primary-400"
              />
            </div>

            <div>
              <label htmlFor="staff-password" className="mb-1 block text-xs font-semibold text-foreground-700">
                Temporary Password
              </label>
              <input
                id="staff-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-md border border-background-300 bg-background-50 px-3.5 py-2.5 text-sm text-foreground-900 outline-none focus:border-primary-400"
              />
            </div>

            <div>
              <label htmlFor="staff-role" className="mb-1 block text-xs font-semibold text-foreground-700">
                Role
              </label>
              <select
                id="staff-role"
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                className="w-full rounded-md border border-background-300 bg-background-50 px-3.5 py-2.5 text-sm text-foreground-900 outline-none focus:border-primary-400"
              >
                <option value="operations_manager">Operations Manager</option>
                <option value="viewer">Viewer (Read Only)</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary-600 px-5 py-2.5 text-sm font-semibold text-background-50 transition hover:bg-primary-700 disabled:opacity-60"
          >
            <i className="ri-user-add-line" aria-hidden />
            {creating ? "Creating..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
