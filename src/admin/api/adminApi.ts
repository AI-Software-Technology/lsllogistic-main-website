import { apiRequest } from "@shared/lib/apiClient";

export type EnquirySource = "service_page" | "contact_quote" | "home_quote";
export type EnquiryStatus = "New" | "Under Review" | "Accepted" | "Rejected";

export const ALL_SHIPMENT_STATUSES = [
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

export type ShipmentStatus = (typeof ALL_SHIPMENT_STATUSES)[number];

export interface EnquiryRecord {
  enquiryId: string;
  source: EnquirySource;
  customerName: string;
  companyName: string;
  email: string;
  phone: string;
  serviceSlug: string;
  serviceName: string;
  origin: string;
  destination: string;
  cargoType: string;
  details: Record<string, string>;
  message: string;
  submittedAt: string;
  submittedEpoch: number;
  status: EnquiryStatus;
  orderId?: string;
  adminNotes: string;
  rejectionReason: string;
  isTestData: boolean;
}

export interface EnquiryCounts {
  All: number;
  New: number;
  "Under Review": number;
  Accepted: number;
  Rejected: number;
  service_page: number;
  quote: number;
}

export interface EnquiriesListResponse {
  enquiries: EnquiryRecord[];
  counts: EnquiryCounts;
}

export interface OrderHistoryEvent {
  label: string;
  when: string;
  note: string;
  location?: string;
}

export interface OrderRecord {
  id: string;
  enquiryId: string;
  awbNumber: string;
  customerName: string;
  companyName: string;
  email: string;
  phone: string;
  serviceSlug: string;
  serviceName: string;
  status: ShipmentStatus;
  shipmentType: string;
  shipmentDate: string;
  origin: string;
  destination: string;
  currentLocation: string;
  estimatedDelivery: string;
  lastUpdated: string;
  lastUpdatedEpoch: number;
  cargoType: string;
  weight: string;
  packageDetails: string;
  notes: string;
  isTestData: boolean;
  history: OrderHistoryEvent[];
}

export interface OrdersListResponse {
  orders: OrderRecord[];
  services: string[];
}

export interface CreateOrderPayload {
  enquiryId?: string;
  awbNumber?: string;
  customerName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  serviceSlug?: string;
  serviceName?: string;
  origin?: string;
  destination?: string;
  shipmentType: string;
  shipmentDate?: string;
  estimatedDelivery?: string;
  currentLocation: string;
  cargoType: string;
  weight?: string;
  packageDetails?: string;
  notes?: string;
}

export interface UpdateOrderPayload {
  status?: ShipmentStatus;
  awbNumber?: string;
  currentLocation?: string;
  estimatedDelivery?: string;
  notes?: string;
}

export function formatEnquirySource(source: EnquirySource): string {
  switch (source) {
    case "home_quote":
      return "Home Quote";
    case "contact_quote":
      return "Contact Quote";
    default:
      return "Service Request";
  }
}

export async function fetchAdminEnquiries(
  token: string,
  params: { status?: string; source?: string; testFilter?: string; q?: string } = {}
): Promise<EnquiriesListResponse> {
  const qs = new URLSearchParams();
  if (params.status && params.status !== "All") qs.set("status", params.status);
  if (params.source && params.source !== "All") qs.set("source", params.source);
  if (params.testFilter && params.testFilter !== "all") qs.set("testFilter", params.testFilter);
  if (params.q?.trim()) qs.set("q", params.q.trim());

  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return apiRequest<EnquiriesListResponse>(`/api/admin/enquiries${suffix}`, { token });
}

export async function fetchAdminEnquiry(
  token: string,
  enquiryId: string
): Promise<EnquiryRecord> {
  const res = await apiRequest<{ enquiry: EnquiryRecord }>(
    `/api/admin/enquiries/${encodeURIComponent(enquiryId)}`,
    { token }
  );
  return res.enquiry;
}

export async function updateAdminEnquiryStatus(
  token: string,
  enquiryId: string,
  payload: { status: EnquiryStatus; rejectionReason?: string }
): Promise<EnquiryRecord> {
  const res = await apiRequest<{ enquiry: EnquiryRecord }>(
    `/api/admin/enquiries/${encodeURIComponent(enquiryId)}/status`,
    {
      method: "PATCH",
      token,
      body: payload,
    }
  );
  return res.enquiry;
}

export async function updateAdminEnquiryNotes(
  token: string,
  enquiryId: string,
  adminNotes: string
): Promise<EnquiryRecord> {
  const res = await apiRequest<{ enquiry: EnquiryRecord }>(
    `/api/admin/enquiries/${encodeURIComponent(enquiryId)}/notes`,
    {
      method: "PATCH",
      token,
      body: { adminNotes },
    }
  );
  return res.enquiry;
}

export async function fetchAdminOrders(
  token: string,
  params: { status?: string; service?: string; testFilter?: string; q?: string } = {}
): Promise<OrdersListResponse> {
  const qs = new URLSearchParams();
  if (params.status && params.status !== "All") qs.set("status", params.status);
  if (params.service && params.service !== "All") qs.set("service", params.service);
  if (params.testFilter && params.testFilter !== "all") qs.set("testFilter", params.testFilter);
  if (params.q?.trim()) qs.set("q", params.q.trim());

  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return apiRequest<OrdersListResponse>(`/api/admin/orders${suffix}`, { token });
}

export async function fetchAdminOrder(
  token: string,
  orderId: string
): Promise<OrderRecord> {
  const res = await apiRequest<{ order: OrderRecord }>(
    `/api/admin/orders/${encodeURIComponent(orderId)}`,
    { token }
  );
  return res.order;
}

export async function createAdminOrder(
  token: string,
  payload: CreateOrderPayload
): Promise<OrderRecord> {
  const res = await apiRequest<{ order: OrderRecord }>("/api/admin/orders", {
    method: "POST",
    token,
    body: payload,
  });
  return res.order;
}

export async function updateAdminOrder(
  token: string,
  orderId: string,
  payload: UpdateOrderPayload
): Promise<OrderRecord> {
  const res = await apiRequest<{ order: OrderRecord }>(
    `/api/admin/orders/${encodeURIComponent(orderId)}`,
    {
      method: "PATCH",
      token,
      body: payload,
    }
  );
  return res.order;
}

export async function generateAdminAwb(token: string): Promise<string> {
  const res = await apiRequest<{ awbNumber: string }>("/api/admin/awb/generate", {
    method: "POST",
    token,
  });
  return res.awbNumber;
}

export async function checkAdminAwb(
  token: string,
  awb: string,
  excludeOrderId?: string
): Promise<{ available: boolean; normalized: string }> {
  const qs = new URLSearchParams({ awb });
  if (excludeOrderId) qs.set("excludeOrderId", excludeOrderId);
  return apiRequest<{ available: boolean; normalized: string }>(
    `/api/admin/awb/check?${qs.toString()}`,
    { token }
  );
}
