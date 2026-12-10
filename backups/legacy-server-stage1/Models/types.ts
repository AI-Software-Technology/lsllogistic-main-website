import type { ObjectId } from "mongodb";

export type AdminRole = "super_admin" | "operations_manager" | "viewer";

export const ADMIN_ROLES: readonly AdminRole[] = [
  "super_admin",
  "operations_manager",
  "viewer",
] as const;

export const ALLOWED_SHIPMENT_STATUSES = [
  "Order Received",
  "Shipment Confirmed",
  "Pickup Completed",
  "In Transit",
  "Arrived at Hub",
  "Customs Clearance",
  "Out for Delivery",
  "Delivered",
  "Delayed",
  "Cancelled",
] as const;

export type ShipmentStatus = (typeof ALLOWED_SHIPMENT_STATUSES)[number];

export interface AdminUserDocument {
  _id?: ObjectId;
  email: string;
  name: string;
  passwordHash: string;
  passwordSalt: string;
  role: AdminRole;
  isActive: boolean;
  isBootstrapAccount: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CounterDocument {
  _id: string;
  seq: number;
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
  jti: string;
  iat: number;
  exp: number;
}

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  jti: string;
  exp: number;
}

export type NotificationEventType =
  | "enquiry_received"
  | "enquiry_accepted"
  | "enquiry_rejected"
  | "order_created"
  | "shipment_status_updated";

export interface DeferredNotificationInput {
  eventType: NotificationEventType;
  recipientEmail?: string;
  recipientName?: string;
  subject: string;
  resourceType: "enquiry" | "order";
  resourceId: string;
  awbNumber?: string;
  payload?: Record<string, unknown>;
  isTestData?: boolean;
}
