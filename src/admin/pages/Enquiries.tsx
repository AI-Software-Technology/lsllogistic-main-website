import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "@admin/components/StatusBadge";
import { useAdminAuth } from "@admin/auth/useAdminAuth";
import {
  fetchAdminEnquiries,
  formatEnquirySource,
  type EnquiryCounts,
  type EnquiryRecord,
} from "@admin/api/adminApi";

const FILTERS = ["All", "New", "Under Review", "Accepted", "Rejected"] as const;

const EMPTY_COUNTS: EnquiryCounts = {
  All: 0,
  New: 0,
  "Under Review": 0,
  Accepted: 0,
  Rejected: 0,
  service_page: 0,
  quote: 0,
};

export default function Enquiries() {
  const { token } = useAdminAuth();
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [counts, setCounts] = useState<EnquiryCounts>(EMPTY_COUNTS);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [testFilter, setTestFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);
    setError("");

    fetchAdminEnquiries(token, {
      status: filter,
      source: sourceFilter,
      testFilter,
      q: debouncedQuery,
    })
      .then((res) => {
        if (!active) return;
        setEnquiries(res.enquiries);
        setCounts(res.counts);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load enquiries.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, filter, sourceFilter, testFilter, debouncedQuery]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-bold text-foreground-950 md:text-2xl">
          Enquiries
        </h1>
        <p className="mt-1 text-sm text-foreground-600">
          Unified service requests and quote enquiries submitted across the website.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <i className="ri-error-warning-line" aria-hidden />
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                filter === f
                  ? "bg-primary-600 text-background-50"
                  : "bg-background-200 text-foreground-600 hover:bg-background-300"
              }`}
            >
              {f}
              <span className="ml-1.5 opacity-70">({counts[f] ?? 0})</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-md border border-background-300 bg-background-50 px-3 py-2.5 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200"
          >
            <option value="All">All Sources ({counts.All})</option>
            <option value="service_page">Service Requests ({counts.service_page})</option>
            <option value="quote">Quote Enquiries ({counts.quote})</option>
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

          <div className="relative w-full sm:w-64">
            <i
              className="ri-search-line pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400"
              aria-hidden
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search enquiries..."
              className="w-full rounded-md border border-background-300 bg-background-50 py-2.5 pl-10 pr-4 text-sm text-foreground-900 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-200"
            />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-background-200 bg-background-50">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-background-200 bg-background-100 text-xs uppercase tracking-wide text-foreground-500">
                <th className="px-4 py-3 font-semibold">Enquiry ID</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Service / Source</th>
                <th className="px-4 py-3 font-semibold">Route</th>
                <th className="px-4 py-3 font-semibold">Submitted</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                enquiries.map((e) => (
                  <tr
                    key={e.enquiryId}
                    className="border-b border-background-100 last:border-0 hover:bg-background-100/60"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-primary-700">{e.enquiryId}</span>
                        {e.isTestData && (
                          <span className="rounded bg-secondary-200 px-1.5 py-0.5 text-[10px] font-semibold text-secondary-900">
                            Test
                          </span>
                        )}
                      </div>
                      {e.orderId && (
                        <p className="mt-0.5 text-[11px] font-medium text-accent-700">
                          → {e.orderId}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground-900">{e.customerName}</p>
                      <p className="text-xs text-foreground-500">{e.companyName || e.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-foreground-700">{e.serviceName}</p>
                      <span className="mt-0.5 inline-block rounded bg-background-200 px-1.5 py-0.5 text-[10px] font-medium text-foreground-600">
                        {formatEnquirySource(e.source)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-foreground-700">{e.origin}</p>
                      <p className="text-xs text-foreground-400">→ {e.destination}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-foreground-500">{e.submittedAt}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={e.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/enquiries/${e.enquiryId}`}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 transition hover:bg-primary-100"
                      >
                        Open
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
            Loading enquiries...
          </div>
        )}

        {!loading && enquiries.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <i className="ri-file-search-line text-4xl text-foreground-300" aria-hidden />
            <p className="mt-3 text-sm text-foreground-500">No enquiries match your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}