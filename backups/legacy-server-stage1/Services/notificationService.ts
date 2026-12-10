import type { Db } from "mongodb";
import type { DeferredNotificationInput, NotificationEventType } from "../Models/types.ts";

export type { DeferredNotificationInput, NotificationEventType };

/**
 * Records an outbound email notification event into `notification_logs`
 * with status `"deferred"`. Actual SMTP delivery is intentionally deferred
 * to a later phase; failures are logged cleanly and never interrupt core
 * enquiry or shipment transactions.
 */
export async function logDeferredNotification(
  db: Db,
  input: DeferredNotificationInput
): Promise<void> {
  try {
    const now = new Date();
    await db.collection("notification_logs").insertOne({
      eventType: input.eventType,
      channel: "email",
      status: "deferred",
      provider: "deferred_noop",
      recipientEmail: (input.recipientEmail ?? "").trim().toLowerCase(),
      recipientName: (input.recipientName ?? "").trim(),
      subject: input.subject,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      awbNumber: (input.awbNumber ?? "").trim(),
      payload: input.payload ?? {},
      note: "Email delivery deferred — SMTP not configured in Milestone C.",
      isTestData: Boolean(input.isTestData),
      createdAt: now,
      updatedAt: now,
    });
  } catch (err) {
    console.error(
      "[Notifications] Failed to write deferred notification log:",
      err instanceof Error ? err.message : "unknown"
    );
  }
}
