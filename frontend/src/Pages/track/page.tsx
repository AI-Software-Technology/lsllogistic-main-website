import { useMemo } from "react";
import { Link } from "react-router-dom";
import PageHeader from "@/Components/PageHeader";
import TrackingWidget from "@/Components/TrackingWidget";
import ScrollReveal from "@/Components/ScrollReveal";
import FaqAccordion from "@/Components/FaqAccordion";
import usePageMeta from "@/Hooks/usePageMeta";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  buildWebPageSchema,
  TRACKING_FAQS,
} from "@/Data/seo";

const statuses = [
  { label: "Order Received", note: "Shipment request has been registered." },
  { label: "Confirmed", note: "Shipment confirmed and processing started." },
  { label: "Picked Up", note: "Cargo has been collected from the shipper." },
  { label: "In Transit", note: "Shipment is currently moving through the network." },
  { label: "Arrived at Hub", note: "Shipment has reached a logistics hub." },
  { label: "Customs Clearance", note: "Shipment is undergoing customs clearance." },
  { label: "Out for Delivery", note: "Shipment is on the final delivery route." },
  { label: "Delivered", note: "Shipment reached its destination successfully." },
  { label: "Delayed", note: "Shipment has been temporarily delayed." },
  { label: "Cancelled", note: "Shipment has been cancelled." },
];

const TRACK_TITLE = "Track Shipment by AWB Number | LSL Logistics Cargo Tracking";
const TRACK_DESCRIPTION =
  "Track your LSL Logistics domestic or international shipment by AWB (Air Waybill) number. View live status updates, customs milestones and delivery progress — no login required.";

export default function TrackPage() {
  const structuredData = useMemo(() => {
    if (typeof window === "undefined") return undefined;
    const origin = window.location.origin;
    return [
      buildOrganizationSchema(origin),
      buildWebPageSchema(origin, {
        path: "/track-order",
        name: TRACK_TITLE,
        description: TRACK_DESCRIPTION,
        includeBreadcrumb: true,
      }),
      buildBreadcrumbSchema(origin, "/track-order", [
        { label: "Home", to: "/" },
        { label: "Shipment Tracking" },
      ]),
      buildFaqSchema(origin, "/track-order", TRACKING_FAQS),
    ];
  }, []);

  usePageMeta(TRACK_TITLE, TRACK_DESCRIPTION, "/track-order", {
    structuredData,
  });

  return (
    <>
      <PageHeader
        title="Track Your Shipment"
        subtitle="Enter your AWB (Air Waybill) number to check the latest shipment status. No login required."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Shipment Tracking" }]}
      />

      <TrackingWidget />

      <section className="bg-background-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <ScrollReveal>
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">
                <span className="h-px w-6 bg-primary-600" aria-hidden />
                Shipment Status Guide
              </span>
              <h2 className="mt-3 font-heading text-2xl font-bold text-foreground-950 md:text-4xl">
                Understanding Your Shipment Status
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-foreground-600 md:text-base">
                Here&apos;s what each status means as your cargo moves through the LSL Logistics
                network.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {statuses.map((s, i) => (
              <ScrollReveal key={s.label} delay={(i % 3) * 60}>
                <div className="flex h-full items-start gap-3 rounded-lg border border-background-200 bg-background-100 p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-100">
                    <i className="ri-information-line text-accent-700" aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-foreground-950">{s.label}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-foreground-600">{s.note}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal>
            <div className="mt-12 rounded-lg border border-background-200 bg-background-100 p-5 text-center sm:p-8">
              <h3 className="font-heading text-xl font-bold text-foreground-950">
                Need help with your shipment?
              </h3>
              <p className="mt-2 text-sm text-foreground-600">
                Our New Delhi operations desk is ready to assist with tracking updates, customs
                clearance questions, or new freight quotes.
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-primary-600 px-6 py-3 text-sm font-semibold text-background-50 transition hover:bg-primary-700 sm:w-auto sm:whitespace-nowrap"
                >
                  Contact Our Team
                  <i className="ri-arrow-right-line shrink-0" aria-hidden />
                </Link>
                <Link
                  to="/services/door-to-door-logistics"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-background-300 bg-background-50 px-5 py-3 text-sm font-semibold text-foreground-800 transition hover:border-primary-300 hover:text-primary-700 sm:w-auto sm:whitespace-nowrap"
                >
                  Explore Door-to-Door Logistics
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <FaqAccordion
        sectionId="tracking-faqs"
        eyebrow="Tracking Help"
        title="Shipment Tracking FAQs"
        subtitle="Answers to common questions about tracking LSL Logistics consignments by AWB number."
        faqs={TRACKING_FAQS}
        background="muted"
      />
    </>
  );
}