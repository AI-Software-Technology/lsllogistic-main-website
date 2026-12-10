import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  fetchAuthStatus,
  loginAdmin,
  logoutAdmin,
  setupInitialAdmin,
  type AdminRole,
  type AdminUser,
  type AuthSystemStatus,
} from "@/Services/authApi";
import { AdminAuthContext } from "@/Hooks/useAdminAuth";

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  // Bearer token is stored strictly in React memory (never localStorage/sessionStorage).
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [status, setStatus] = useState<AuthSystemStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);

  const refreshStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const next = await fetchAuthStatus();
      setStatus(next);
    } catch {
      setStatus({
        databaseConfigured: false,
        databaseConnected: false,
        envAdminConfigured: false,
        needsInitialSetup: false,
      });
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await loginAdmin(email, password);
    setToken(res.token);
    setUser(res.user);
  }, []);

  const completeInitialSetup = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await setupInitialAdmin(name, email, password);
      setToken(res.token);
      setUser(res.user);
      setStatus({
        databaseConfigured: true,
        databaseConnected: true,
        envAdminConfigured: false,
        needsInitialSetup: false,
      });
    },
    []
  );

  const signOut = useCallback(async () => {
    const currentToken = token;
    setToken(null);
    setUser(null);
    if (currentToken) {
      try {
        await logoutAdmin(currentToken);
      } catch {
        // Ignore network errors on logout after clearing local memory session
      }
    }
  }, [token]);

  const hasRole = useCallback(
    (...roles: AdminRole[]) => {
      if (!user) return false;
      return roles.includes(user.role);
    },
    [user]
  );

  return (
    <AdminAuthContext.Provider
      value={{
        token,
        user,
        status,
        statusLoading,
        signIn,
        completeInitialSetup,
        signOut,
        refreshStatus,
        hasRole,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}
