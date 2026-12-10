import type { Db } from "mongodb";
import { getNextSequence } from "../db/counters.ts";

export function normalizeAwb(awb: string): string {
  return (awb || "").trim().replace(/\s+/g, "").toUpperCase();
}

export function formatIstDate(d: Date): string {
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export function formatIstDateTime(d: Date): string {
  const formatted = d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  });
  return `${formatted}, IST`;
}

export function addDaysIst(base: Date, days: number): string {
  const d = new Date(base.getTime());
  d.setDate(d.getDate() + days);
  return formatIstDate(d);
}

export async function isAwbTaken(
  db: Db,
  awb: string,
  excludeOrderId?: string
): Promise<boolean> {
  const normalized = normalizeAwb(awb);
  if (!normalized) return false;
  const query: Record<string, unknown> = { awbNumberNormalized: normalized };
  if (excludeOrderId) {
    query.orderId = { $ne: excludeOrderId };
  }
  const existing = await db.collection("orders").findOne(query, { projection: { _id: 1 } });
  return existing !== null;
}

export async function generateUniqueAwb(db: Db): Promise<string> {
  const yearTwoDigits = String(new Date().getFullYear()).slice(-2);

  for (let attempt = 0; attempt < 20; attempt++) {
    const seq = await getNextSequence(db, "awb_seq", 100);
    const candidate = `77${yearTwoDigits}${String(seq).padStart(6, "0")}`;
    const taken = await isAwbTaken(db, candidate);
    if (!taken) {
      return candidate;
    }
  }

  throw new Error("Unable to allocate a unique AWB number. Please try again.");
}

export async function generateUniqueEnquiryId(db: Db): Promise<string> {
  const year = new Date().getFullYear();
  const counterKey = `enquiry_${year}`;

  for (let attempt = 0; attempt < 20; attempt++) {
    const seq = await getNextSequence(db, counterKey, 11);
    const candidate = `ENQ${year}${String(seq).padStart(6, "0")}`;
    const exists = await db
      .collection("enquiries")
      .findOne({ enquiryId: candidate }, { projection: { _id: 1 } });
    if (!exists) {
      return candidate;
    }
  }

  throw new Error("Unable to allocate a unique Enquiry ID.");
}

export async function generateUniqueOrderId(db: Db): Promise<string> {
  const year = new Date().getFullYear();
  const counterKey = `order_${year}`;

  for (let attempt = 0; attempt < 20; attempt++) {
    const seq = await getNextSequence(db, counterKey, 123);
    const candidate = `LSL${year}${String(seq).padStart(6, "0")}`;
    const exists = await db
      .collection("orders")
      .findOne({ orderId: candidate }, { projection: { _id: 1 } });
    if (!exists) {
      return candidate;
    }
  }

  throw new Error("Unable to allocate a unique Order ID.");
}
