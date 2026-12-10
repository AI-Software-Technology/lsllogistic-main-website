import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import StatusBadge from "@admin/components/StatusBadge";
import { useAdminAuth } from "@admin/auth/useAdminAuth";
import {
  ALL_SHIPMENT_STATUSES,
  fetchAdminOrder,
  updateAdminOrder,
  type OrderRecord,
  type ShipmentStatus,
} from "@admin/api/adminApi";

function toInputDate(d: string): string {
  if (!d) return "";
  const parsed = new Date(d);
  if (Number.isNaN(parsed.getTime())) return "";
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function fromInputDate(v: string): string {
  if (!v) return "";
  const parsed = new Date(`${v}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

const TIMELINE = [
  "Order Received",
  "Shipment Confirmed",
  "Pickup Completed",
  "In Transit",
  "Arrived at Hub",
  "Customs Clearance",
  "Out for Delivery",
  "Delivered",
];

interface Notice {
  type: "success" | "error";
  text: string;
}

export default function OrderDetail() {
  const { id = "" } = useParams<{ id: string }>();
  const { token, hasRole } = useAdminAuth();
  const canManage = hasRole("super_admin", "operations_manager");

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);

  const [status, setStatus] = useState<ShipmentStatus>("Order Received");
  const [awbNumber, setAwbNumber] = useState("");
  const [currentLocation, setCurrentLocation] = useState("");
  const [estimatedDelivery, setEstimatedDelivery] = useState("");
  const [notes, setNotes] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);

  const showNotice = (type: "success" | "error", text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((curr) => (curr?.text === text ? null : curr));
    }, 3500);
  };

  const syncForm = (data: OrderRecord) => {
    setOrder(data);
    setStatus(data.status);
    setAwbNumber(data.awbNumber);
    setCurrentLocation(data.currentLocation);
    setEstimatedDelivery(toInputDate(data.estimatedDelivery));
    setNotes(data.notes);
  };

  const loadOrder = useCallback(async () => {
    if (!token || !id) return;
    setLoading(true);
    setLoadError("");
    try {
      const data = await fetchAdminOrder(token, id);
      syncForm(data);
    } catch (err) {
      setOrder(null);
      setLoadError(err instanceof Error ? err.message : "Order not found.");
    } finally {
      setLoading(false);
    }
  }, [token, id]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-foreground-500">
        <i className="ri-loader-4-line mr-2 animate-spin text-primary-600" aria-hidden />
        Loading order details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <i className="ri-box-3-line text-4xl text-foreground-300" aria-hidden />
        <p className="mt-3 text-sm text-foreground-500">{loadError || "Order not found."}</p>
        <Link to="/admin/orders" className="mt-4 text-sm font-semibold text-primary-600 hover:text-primary-700">
          Back to Orders
        </Link>
      </div>
    );
  }

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !canManage) return;

    if (!awbNumber.trim()) {
      showNotice("error", "Please enter the AWB number.");
      return;
    }
    if (!currentLocation.trim()) {
      showNotice("error", "Please enter the current location.");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateAdminOrder(token, order.id, {
        status,
        awbNumber: awbNumber.trim(),
        currentLocation: currentLocation.trim(),
        estimatedDelivery: fromInputDate(estimatedDelivery),
        notes: notes.trim(),
      });
      syncForm(updated);
      showNotice("success", "Shipment updated and saved to database.");
    } catch (err) {
      showNotice("error", err instanceof Error ? err.message : "Unable to update order.");
    } finally {
      setSaving(false);
    }
  };

  const shield = (s: string) => s === order.status;

  const infoRows = [
    { label: "Order ID", value: order.id },
    { label: "AWB Number", value: order.awbNumber },
    { label: "Enquiry ID", value: order.enquiryId || "Direct Order" },
    {
      label: "Customer",
      value: `${order.customerName}${order.companyName ? ` • ${order.companyName}` : ""}`,
    },
    { label: "Email", value: order.email || "—" },
    { label: "Phone", value: order.phone || "—" },
    { label: "Service", value: order.serviceName },
    { label: "Shipment Type", value: order.shipmentType },
    { label: "Shipment Date", value: order.shipmentDate },
    { label: "Origin", value: order.origin },
    { label: "Destination", value: order.destination },
    { label: "Cargo Type", value: order.cargoType },
    { label: "Weight", value: order.weight || "—" },
    { label: "Package Details", value: order.packageDetails || "—" },
    { label: "Last Updated", value: order.lastUpdated },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 transition hover:text-primary-700"
          >
            <i className="ri-arrow-left-line" aria-hidden />
            Back to Orders
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-xl font-bold text-foreground-950 md:text-2xl">
              Order {order.id}
            </h1>
            {order.isTestData && (
              <span className="rounded bg-secondary-200 px-2 py-0.5 text-xs font-semibold text-secondary-900">
                Test Data
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <StatusBadge status={order.status} />
            {order.enquiryId && (
              <Link
                to={`/admin/enquiries/${order.enquiryId}`}
                className="text-xs font-semibold text-primary-700 hover:underline"
              >
                Enquiry {order.enquiryId}
              </Link>
            )}
            <Link to="/track-order" className="text-xs font-semibold text-accent-700 hover:underline">
              ← View customer tracking page
            </Link>
          </div>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-md border px-4 py-3 text-sm ${
            notice.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-accent-200 bg-accent-50 text-accent-800"
          }`}
        >
          <i
            className={notice.type === "error" ? "ri-error-warning-line" : "ri-checkbox-circle-line"}
            aria-hidden
          />
          {notice.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-background-200 bg-background-50 p-5 lg:col-span-2">
          <h2 className="font-heading text-base font-bold text-foreground-950">Shipment Details</h2>
          <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {infoRows.map((row) => (
              <div key={row.label} className="rounded-md bg-background-100 p-3">
                <dt className="text-xs text-foreground-500">{row.label}</dt>
                <dd className="mt-0.5 break-words text-sm font-medium text-foreground-800">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          {order.notes && (
            <div className="mt-6">
              <h3 className="font-heading text-sm font-bold text-foreground-950">Notes</h3>
              <p className="mt-2 rounded-md bg-background-100 p-3 text-sm text-foreground-700">
                {order.notes}
              </p>
            </div>
          )}

          <h3 className="mt-6 font-heading text-sm font-bold text-foreground-950">Tracking History</h3>
          <ol className="relative mt-4 space-y-1 border-l border-background-200 pl-6">
            {TIMELINE.map((t, i) => {
              const completed =
                order.history.some((h) => h.label === t) || TIMELINE.indexOf(order.status) > i;
              const isCurrent = shield(t);
              return (
                <li key={t} className="relative">
                  <span
                    className={`absolute -left-[30px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                      completed
                        ? "border-accent-500 bg-accent-500"
                        : isCurrent
                        ? "border-accent-500 bg-background-50"
                        : "border-background-300 bg-background-50"
                    }`}
                    aria-hidden
                  >
                    {completed && (
                      <i className="ri-check-line text-[10px] text-background-50" aria-hidden />
                    )}
                    {isCurrent && (
                      <span
                        className="lsl-pulse-dot h-2 w-2 rounded-full bg-accent-500"
                        aria-hidden
                      />
                    )}
                  </span>
                  <span
                    className={`block py-1.5 text-sm ${
                      completed
                        ? "text-foreground-700"
                        : isCurrent
                        ? "font-semibold text-foreground-950"
                        : "text-foreground-400"
                    }`}
                  >
                    {t}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="space-y-4">
          <form
            onSubmit={(e) => void handleUpdate(e)}
            className="rounded-lg border border-background-200 bg-background-50 p-5"
          >
            <h2 className="font-heading text-base font-bold text-foreground-950">
              Update Shipment
            </h2>

            {!canManage && (
              <p className="mt-2 rounded-md border border-background-200 bg-background-100 px-3 py-2 text-xs text-foreground-600">
                Your Viewer role has read-only access to shipment orders.
              </p>
            )}

            <label
              htmlFor="order-status"
              className="mt-4 block text-xs font-semibold text-foreground-700"
            >
              Current Status
            </label>
            <select
              id="order-status"
              value={status}
              disabled={!canManage || saving}
              onChange={(e) => setStatus(e.target.value as ShipmentStatus)}
              className="mt-1.5 w-full rounded-md border border-background-300 bg-background-50 px-3 py-2.5 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200 disabled:bg-background-100 disabled:opacity-70"
            >
              {ALL_SHIPMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <label
              htmlFor="order-awb"
              className="mt-4 block text-xs font-semibold text-foreground-700"
            >
              AWB Number (Air Waybill)
            </label>
            <input
              id="order-awb"
              type="text"
              value={awbNumber}
              disabled={!canManage || saving}
              onChange={(e) => setAwbNumber(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-background-300 bg-background-50 px-4 py-2.5 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200 disabled:bg-background-100 disabled:opacity-70"
            />

            <label
              htmlFor="order-location"
              className="mt-4 block text-xs font-semibold text-foreground-700"
            >
              Current Location
            </label>
            <input
              id="order-location"
              type="text"
              value={currentLocation}
              disabled={!canManage || saving}
              onChange={(e) => setCurrentLocation(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-background-300 bg-background-50 px-4 py-2.5 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200 disabled:bg-background-100 disabled:opacity-70"
            />

            <label
              htmlFor="order-eta"
              className="mt-4 block text-xs font-semibold text-foreground-700"
            >
              Estimated Delivery Date
            </label>
            <input
              id="order-eta"
              type="date"
              value={estimatedDelivery}
              disabled={!canManage || saving}
              onChange={(e) => setEstimatedDelivery(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-background-300 bg-background-50 px-4 py-2.5 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200 disabled:bg-background-100 disabled:opacity-70"
            />

            <label
              htmlFor="order-notes"
              className="mt-4 block text-xs font-semibold text-foreground-700"
            >
              Shipment Notes
            </label>
            <textarea
              id="order-notes"
              rows={4}
              maxLength={500}
              value={notes}
              disabled={!canManage || saving}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1.5 w-full resize-none rounded-md border border-background-300 bg-background-50 px-4 py-2.5 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200 disabled:bg-background-100 disabled:opacity-70"
            />

            {canManage && (
              <button
                type="submit"
                disabled={saving}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary-600 px-6 py-3 text-sm font-semibold text-background-50 transition hover:bg-primary-700 disabled:opacity-60"
              >
                <i
                  className={saving ? "ri-loader-4-line animate-spin" : "ri-refresh-line"}
                  aria-hidden
                />
                {saving ? "Saving..." : "Update Shipment"}
              </button>
            )}
            <p className="mt-3 text-center text-xs text-foreground-500">
              Changing status adds a new entry to Tracking History automatically.
            </p>
          </form>
        </div>
      </div>

      <div className="rounded-lg border border-background-200 bg-background-50 p-5">
        <h2 className="font-heading text-base font-bold text-foreground-950">
          Tracking History Events
        </h2>
        <ul className="mt-4 space-y-3">
          {[...order.history].reverse().map((ev, i) => (
            <li
              key={`${ev.label}-${ev.when}-${i}`}
              className="flex gap-3 rounded-md border border-background-100 bg-background-100 p-3"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-100">
                <i className="ri-check-double-line text-accent-700" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground-900">
                  {ev.label}
                  {i === 0 && (
                    <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-700">
                      Latest
                    </span>
                  )}
                  <span className="text-xs font-normal text-foreground-500">{ev.when}</span>
                </p>
                {ev.location && (
                  <p className="flex items-center gap-1 text-xs text-foreground-500">
                    <i className="ri-map-pin-line" aria-hidden />
                    {ev.location}
                  </p>
                )}
                <p className="text-sm text-foreground-600">{ev.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}