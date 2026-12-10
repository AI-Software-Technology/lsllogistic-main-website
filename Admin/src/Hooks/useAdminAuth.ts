import { createContext, useContext } from "react";
import type { AdminRole, AdminUser, AuthSystemStatus } from "@/Services/authApi";

export interface AdminAuthContextValue {
  token: string | null;
  user: AdminUser | null;
  status: AuthSystemStatus | null;
  statusLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  completeInitialSetup: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshStatus: () => Promise<void>;
  hasRole: (...roles: AdminRole[]) => boolean;
}

export const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return ctx;
}
