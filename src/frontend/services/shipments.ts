import { ApiError, apiRequest } from "@shared/lib/apiClient";

export interface ShipmentEvent {
  label: string;
  when: string;
  note: string;
  location?: string;
}

export interface Shipment {
  id: string;
  awbNumber: string;
  status: string;
  shipmentType: string;
  shipmentDate: string;
  origin: string;
  destination: string;
  currentLocation: string;
  estimatedDelivery: string;
  lastUpdated: string;
  history: ShipmentEvent[];
}

// Canonical timeline statuses used by public shipment tracking.
export const TIMELINE_STATUSES = [
  "Order Received",
  "Shipment Confirmed",
  "Pickup Completed",
  "In Transit",
  "Arrived at Hub",
  "Customs Clearance",
  "Out for Delivery",
  "Delivered",
] as const;

export function sampleAwbNumber(): string {
  return "7745123390";
}

function normalizeAwbInput(awb: string): string {
  return (awb || "").trim().replace(/\s+/g, "").toUpperCase();
}

export async function fetchShipmentByAwbNumber(awb: string): Promise<Shipment | null> {
  const normalized = normalizeAwbInput(awb);
  if (!normalized) return null;

  try {
    const res = await apiRequest<{ shipment: Shipment }>(
      `/api/tracking/${encodeURIComponent(normalized)}`
    );
    return res.shipment ?? null;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return null;
    }
    throw err;
  }
}

export function formatStatusClass(status: string): string {
  const lower = status.toLowerCase();
  if (lower.includes("delivered")) return "text-accent-700 bg-accent-100";
  if (lower.includes("delayed")) return "text-orange-700 bg-orange-100";
  if (lower.includes("cancelled") || lower.includes("canceled")) return "text-red-700 bg-red-100";
  return "text-primary-700 bg-primary-100";
}