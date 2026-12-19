import { useMemo } from "react";
import { Link } from "react-router-dom";
import PageHeader from "@/Components/PageHeader";
import ScrollReveal from "@/Components/ScrollReveal";
import QuoteForm from "@/Components/QuoteForm";
import usePageMeta from "@/Hooks/usePageMeta";
import {
  buildBreadcrumbSchema,
  buildLocalBusinessSchema,
  buildOrganizationSchema,
  buildWebPageSchema,
} from "@/Data/seo";

const contactCards = [
  {
    title: "Registered Office",
    icon: "ri-map-pin-2-line",
    lines: [
      "Flat No. 54-C, 2nd Floor, Block-WP,",
      "Near Jhule Lal Mandir, Pitampura,",
      "New Delhi – 110034, India",
    ],
  },
  {
    title: "Email Us",
    icon: "ri-mail-line",
    lines: ["info@lsllogistics.com", "We respond within 24 hours."],
    href: "mailto:info@lsllogistics.com",
  },
  {
    title: "Call Us",
    icon: "ri-phone-line",
    lines: ["+91 11 4000 1234", "Mon–Sat, 9:00 AM – 6:00 PM IST"],
    href: "tel:+911140001234",
  },
];

const CONTACT_TITLE = "Contact LSL Logistics New Delhi | Get a Freight Quote in India";
const CONTACT_DESCRIPTION =
  "Contact LSL Logistics in Pitampura, New Delhi for freight forwarding quotes across India & Delhi NCR — ocean, air, road, rail, cold chain, customs clearance and warehousing.";

export default function ContactPage() {
  const structuredData = useMemo(() => {
    if (typeof window === "undefined") return undefined;
    const origin = window.location.origin;
    return [
      buildOrganizationSchema(origin),
      buildLocalBusinessSchema(origin),
      buildWebPageSchema(origin, {
        path: "/contact",
        name: CONTACT_TITLE,
        description: CONTACT_DESCRIPTION,
        pageType: "ContactPage",
        includeBreadcrumb: true,
      }),
      buildBreadcrumbSchema(origin, "/contact", [
        { label: "Home", to: "/" },
        { label: "Contact Us" },
      ]),
    ];
  }, []);

  usePageMeta(CONTACT_TITLE, CONTACT_DESCRIPTION, "/contact", {
    structuredData,
  });

  return (
    <>
      <PageHeader
        title="Let's Move Your Business Forward"
        subtitle="Connect with our New Delhi logistics team for a tailored domestic or international freight quote across Delhi NCR, India and global markets."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Contact Us" }]}
      />

      <section className="bg-background-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {contactCards.map((c, i) => (
              <ScrollReveal key={c.title} delay={i * 80}>
                <div className="h-full rounded-lg border border-background-200 bg-background-100 p-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-md bg-primary-600">
                    <i className={`${c.icon} text-2xl text-background-50`} aria-hidden />
                  </span>
                  <h2 className="mt-4 font-heading text-base font-bold text-foreground-950">
                    {c.title}
                  </h2>
                  {c.lines.map((l, j) =>
                    j === 0 && c.href ? (
                      <a
                        key={l}
                        href={c.href}
                        className="mt-2 inline-flex min-h-[40px] items-center break-all text-sm font-medium text-primary-700 transition hover:text-primary-800"
                      >
                        {l}
                      </a>
                    ) : (
                      <p key={l} className="mt-2 text-sm leading-relaxed text-foreground-600">
                        {l}
                      </p>
                    )
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-2">
            <ScrollReveal>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">
                <span className="h-px w-6 bg-primary-600" aria-hidden />
                Request a Quote
              </span>
              <h2 className="mt-3 font-heading text-2xl font-bold leading-tight text-foreground-950 md:text-3xl">
                Get a Tailored Logistics Quote from Delhi NCR
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-foreground-600 md:text-base">
                Share your shipment details and our New Delhi freight specialists will prepare a
                competitive, tailored proposal. Ocean and air forwarding, custom clearance,
                warehousing, and door-to-door coordination — all from a single point of contact.
              </p>
              <div className="mt-7 space-y-3">
                {[
                  "Response within 24 hours",
                  "Tailored multi-modal solutions across India & global routes",
                  "Transparent, competitive pricing",
                  "Dedicated logistics coordinator in New Delhi",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2.5 text-sm text-foreground-700">
                    <i className="ri-check-line text-accent-600" aria-hidden />
                    {item}
                  </div>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-4 text-sm font-semibold text-primary-600">
                <Link to="/services" className="inline-flex items-center gap-1 hover:text-primary-700">
                  Browse All 11 Logistics Services
                  <i className="ri-arrow-right-line" aria-hidden />
                </Link>
                <Link to="/track-order" className="inline-flex items-center gap-1 hover:text-primary-700">
                  Track an AWB Shipment
                  <i className="ri-arrow-right-line" aria-hidden />
                </Link>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={120}>
              <div className="rounded-lg border border-background-200 bg-background-100 p-4 sm:p-6 md:p-8">
                <QuoteForm source="contact_quote" />
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal>
            <div className="mt-14 overflow-hidden rounded-lg md:mt-16">
              <iframe
                title="LSL Logistics Network registered office location on Google Maps"
                src="https://www.google.com/maps?q=Pitampura%2C%20New%20Delhi%2C%20India&output=embed"
                className="h-[280px] w-full border-0 sm:h-[340px] md:h-[380px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}