import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import StatusBadge from "@admin/components/StatusBadge";
import CreateOrderModal from "@admin/components/CreateOrderModal";
import { useAdminAuth } from "@admin/auth/useAdminAuth";
import {
  ALL_SHIPMENT_STATUSES,
  fetchAdminOrders,
  type OrderRecord,
} from "@admin/api/adminApi";

const QUICK_FILTERS = [
  "All",
  "Order Received",
  "In Transit",
  "Delivered",
  "Delayed",
  "Cancelled",
] as const;

export default function Orders() {
  const { token, hasRole } = useAdminAuth();
  const navigate = useNavigate();
  const canManage = hasRole("super_admin", "operations_manager");

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [services, setServices] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [testFilter, setTestFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);
    setError("");

    fetchAdminOrders(token, {
      status: statusFilter,
      service: serviceFilter,
      testFilter,
      q: debouncedQuery,
    })
      .then((res) => {
        if (!active) return;
        setOrders(res.orders);
        setServices(res.services);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, statusFilter, serviceFilter, testFilter, debouncedQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-xl font-bold text-foreground-950 md:text-2xl">
            Orders / Shipments
          </h1>
          <p className="mt-1 text-sm text-foreground-600">
            All confirmed shipment orders created from enquiries or direct bookings.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-md bg-primary-600 px-5 py-2.5 text-sm font-semibold text-background-50 transition hover:bg-primary-700"
          >
            <i className="ri-add-circle-line" aria-hidden />
            New Order
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <i className="ri-error-warning-line" aria-hidden />
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setStatusFilter(f)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                statusFilter === f
                  ? "bg-primary-600 text-background-50"
                  : "bg-background-200 text-foreground-600 hover:bg-background-300"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <select
            aria-label="Filter by shipment status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-background-300 bg-background-50 px-3 py-2.5 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200"
          >
            <option value="All">All Statuses</option>
            {ALL_SHIPMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by service"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="rounded-md border border-background-300 bg-background-50 px-3 py-2.5 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200"
          >
            <option value="All">All Services</option>
            {services.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by record type"
            value={testFilter}
            onChange={(e) => setTestFilter(e.target.value)}
            className="rounded-md border border-background-300 bg-background-50 px-3 py-2.5 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200"
          >
            <option value="all">All Records</option>
            <option value="live">Live Only</option>
            <option value="test">Test Data Only</option>
          </select>

          <div className="relative w-full sm:w-60">
            <i
              className="ri-search-line pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400"
              aria-hidden
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search orders or AWB..."
              className="w-full rounded-md border border-background-300 bg-background-50 py-2.5 pl-10 pr-4 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200"
            />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-background-200 bg-background-50">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead>
              <tr className="border-b border-background-200 bg-background-100 text-xs uppercase tracking-wide text-foreground-500">
                <th className="px-4 py-3 font-semibold">Order ID</th>
                <th className="px-4 py-3 font-semibold">AWB Number</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Service</th>
                <th className="px-4 py-3 font-semibold">Route</th>
                <th className="px-4 py-3 font-semibold">Current Location</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">ETA</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                orders.map((o) => (
                  <tr
                    key={o.id}
                    className="border-b border-background-100 last:border-0 hover:bg-background-100/60"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-primary-700">{o.id}</span>
                        {o.isTestData && (
                          <span className="rounded bg-secondary-200 px-1.5 py-0.5 text-[10px] font-semibold text-secondary-900">
                            Test
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-accent-700">{o.awbNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground-900">{o.customerName}</p>
                      <p className="text-xs text-foreground-500">{o.companyName || o.email}</p>
                    </td>
                    <td className="px-4 py-3 text-foreground-700">{o.serviceName}</td>
                    <td className="px-4 py-3">
                      <p className="text-foreground-700">{o.origin}</p>
                      <p className="text-xs text-foreground-400">→ {o.destination}</p>
                    </td>
                    <td className="px-4 py-3 text-foreground-700">{o.currentLocation}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground-500">
                      {o.estimatedDelivery || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/orders/${o.id}`}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 transition hover:bg-primary-100"
                      >
                        Manage
                        <i className="ri-arrow-right-s-line" aria-hidden />
                      </Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16 text-sm text-foreground-500">
            <i className="ri-loader-4-line mr-2 animate-spin text-primary-600" aria-hidden />
            Loading orders...
          </div>
        )}

        {!loading && orders.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <i className="ri-box-3-line text-4xl text-foreground-300" aria-hidden />
            <p className="mt-3 text-sm text-foreground-500">No orders match your filters.</p>
          </div>
        )}
      </div>

      {createOpen && (
        <CreateOrderModal
          enquiry={null}
          onClose={() => setCreateOpen(false)}
          onCreated={(created) => {
            setCreateOpen(false);
            navigate(`/admin/orders/${created.id}`);
          }}
        />
      )}
    </div>
  );
}