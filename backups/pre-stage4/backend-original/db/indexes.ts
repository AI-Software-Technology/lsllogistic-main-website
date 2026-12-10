import type { Db } from "mongodb";

export async function ensureIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection("admin_users").createIndex({ email: 1 }, { unique: true, name: "uniq_admin_email" }),
    db.collection("enquiries").createIndex({ enquiryId: 1 }, { unique: true, name: "uniq_enquiry_id" }),
    db.collection("enquiries").createIndex({ status: 1, submittedEpoch: -1 }, { name: "idx_enquiry_status_time" }),
    db.collection("enquiries").createIndex({ source: 1, submittedEpoch: -1 }, { name: "idx_enquiry_source_time" }),
    db.collection("enquiries").createIndex({ isTestData: 1 }, { name: "idx_enquiry_test_flag" }),
    db.collection("orders").createIndex({ orderId: 1 }, { unique: true, name: "uniq_order_id" }),
    db.collection("orders").createIndex({ awbNumberNormalized: 1 }, { unique: true, name: "uniq_awb_normalized" }),
    db.collection("orders").createIndex({ status: 1, lastUpdatedEpoch: -1 }, { name: "idx_order_status_time" }),
    db.collection("orders").createIndex({ enquiryId: 1 }, { name: "idx_order_enquiry_id" }),
    db.collection("orders").createIndex({ isTestData: 1 }, { name: "idx_order_test_flag" }),
    db.collection("shipment_events").createIndex({ orderId: 1, eventEpoch: 1 }, { name: "idx_event_order_time" }),
    db.collection("shipment_events").createIndex({ awbNumberNormalized: 1 }, { name: "idx_event_awb" }),
    db.collection("audit_logs").createIndex({ createdAt: -1 }, { name: "idx_audit_time" }),
    db.collection("audit_logs").createIndex({ resourceId: 1 }, { name: "idx_audit_resource" }),
    db.collection("notification_logs").createIndex({ status: 1, createdAt: -1 }, { name: "idx_notification_status_time" }),
  ]);
}
