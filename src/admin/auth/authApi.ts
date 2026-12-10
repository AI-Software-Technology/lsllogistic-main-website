import { apiRequest } from "@shared/lib/apiClient";

export type AdminRole = "super_admin" | "operations_manager" | "viewer";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

export interface AdminUserRecord extends AdminUser {
  isActive: boolean;
  isBootstrapAccount: boolean;
  lastLoginAt: string | null;
  createdAt: string | null;
}

export interface AuthSystemStatus {
  databaseConfigured: boolean;
  databaseConnected: boolean;
  connectionHint?: "not_configured" | "atlas_ip_allowlist" | "auth_failed" | "network" | null;
  envAdminConfigured: boolean;
  needsInitialSetup: boolean;
}

export interface LoginResponse {
  token: string;
  user: AdminUser;
}

export interface AdminDashboardResponse {
  stats: {
    totalEnquiries: number;
    newEnquiries: number;
    acceptedEnquiries: number;
    rejectedEnquiries: number;
    activeOrders: number;
    inTransit: number;
    delivered: number;
    delayed: number;
    cancelled: number;
    testDataEnquiries: number;
    testDataOrders: number;
  };
  activity: {
    kind: "enquiry" | "order";
    refId: string;
    title: string;
    subtitle: string;
    status: string;
    when: string;
    epoch: number;
    link: string;
    isTestData?: boolean;
  }[];
}

export function formatAdminRole(role: AdminRole): string {
  if (role === "super_admin") return "Super Admin";
  if (role === "operations_manager") return "Operations Manager";
  return "Viewer";
}

export function fetchAuthStatus(): Promise<AuthSystemStatus> {
  return apiRequest<AuthSystemStatus>("/api/admin/auth/status");
}

export function loginAdmin(email: string, password: string): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/api/admin/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function setupInitialAdmin(
  name: string,
  email: string,
  password: string
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/api/admin/auth/setup", {
    method: "POST",
    body: { name, email, password },
  });
}

export function fetchCurrentAdmin(token: string): Promise<{ user: AdminUser }> {
  return apiRequest<{ user: AdminUser }>("/api/admin/auth/me", { token });
}

export function logoutAdmin(token: string): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>("/api/admin/auth/logout", {
    method: "POST",
    token,
  });
}

export function fetchAdminDashboard(token: string): Promise<AdminDashboardResponse> {
  return apiRequest<AdminDashboardResponse>("/api/admin/dashboard", { token });
}

export function fetchAdminUsers(token: string): Promise<{ users: AdminUserRecord[] }> {
  return apiRequest<{ users: AdminUserRecord[] }>("/api/admin/users", { token });
}

export function createAdminUser(
  token: string,
  payload: { name: string; email: string; password: string; role: AdminRole }
): Promise<{ user: AdminUserRecord }> {
  return apiRequest<{ user: AdminUserRecord }>("/api/admin/users", {
    method: "POST",
    token,
    body: payload,
  });
}

export function updateAdminUser(
  token: string,
  id: string,
  payload: { name?: string; role?: AdminRole; isActive?: boolean; password?: string }
): Promise<{ user: AdminUserRecord }> {
  return apiRequest<{ user: AdminUserRecord }>(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
    body: payload,
  });
}