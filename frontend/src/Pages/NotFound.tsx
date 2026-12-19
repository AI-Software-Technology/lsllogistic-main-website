import { Link, useLocation } from "react-router-dom";
import usePageMeta from "@/Hooks/usePageMeta";

export default function NotFound() {
  const location = useLocation();

  usePageMeta(
    "Page Not Found | LSL Logistics Network",
    "The page you requested could not be found on LSL Logistics Network.",
    location.pathname,
    { noindex: true }
  );

  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-background-50 px-4 pb-16 pt-28 sm:py-24">
      <div className="mx-auto w-full max-w-xl text-center">
        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">
          <span className="h-px w-6 bg-primary-600" aria-hidden />
          Error 404
        </span>
        <h1 className="mt-3 font-heading text-3xl font-bold text-foreground-950 md:text-4xl">
          Page Not Found
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-foreground-600 md:text-base">
          We couldn&apos;t find the page you were looking for. It may have been moved or the
          address may have been entered incorrectly.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-center">
          <Link
            to="/"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary-600 px-6 py-3 text-sm font-semibold text-background-50 transition hover:bg-primary-700 sm:w-auto"
          >
            <i className="ri-home-4-line" aria-hidden />
            Back to Home
          </Link>
          <Link
            to="/track-order"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-background-300 bg-background-50 px-5 py-3 text-sm font-semibold text-foreground-800 transition hover:border-primary-300 hover:text-primary-700 sm:w-auto"
          >
            <i className="ri-map-pin-line" aria-hidden />
            Track Shipment
          </Link>
          <Link
            to="/services"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-background-300 bg-background-50 px-5 py-3 text-sm font-semibold text-foreground-800 transition hover:border-primary-300 hover:text-primary-700 sm:w-auto"
          >
            Our Services
          </Link>
          <Link
            to="/contact"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-background-300 bg-background-50 px-5 py-3 text-sm font-semibold text-foreground-800 transition hover:border-primary-300 hover:text-primary-700 sm:w-auto"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}