import { useMemo } from "react";
import { Link } from "react-router-dom";
import PageHeader from "@/Components/PageHeader";
import ScrollReveal from "@/Components/ScrollReveal";
import { services } from "@/Data/services";
import usePageMeta from "@/Hooks/usePageMeta";
import {
  buildBreadcrumbSchema,
  buildLocalBusinessSchema,
  buildOrganizationSchema,
  buildWebPageSchema,
  getCanonicalUrl,
  LSL_COMPANY,
} from "@/Data/seo";

const SERVICES_TITLE = "Freight Forwarding & Cargo Services in India | LSL Logistics";
const SERVICES_DESCRIPTION =
  "Explore 11 integrated logistics services from LSL Logistics in India & Delhi NCR: ocean, air, road, rail freight, cold chain, customs clearance, warehousing and door-to-door delivery.";

export default function ServicesPage() {
  const structuredData = useMemo(() => {
    if (typeof window === "undefined") return undefined;
    const origin = window.location.origin;
    const baseUrl = origin.replace(/\/+$/, "");
    const servicesUrl = getCanonicalUrl(origin, "/services");
    return [
      buildOrganizationSchema(origin, services),
      buildLocalBusinessSchema(origin),
      buildWebPageSchema(origin, {
        path: "/services",
        name: SERVICES_TITLE,
        description: SERVICES_DESCRIPTION,
        pageType: "CollectionPage",
        includeBreadcrumb: true,
        mainEntityId: `${servicesUrl}#service-list`,
        primaryImage: {
          url: LSL_COMPANY.defaultOgImagePath,
          width: 1920,
          height: 1080,
          caption: LSL_COMPANY.defaultOgImageAlt,
        },
        speakableSelectors: ["h1", "h2"],
      }),
      buildBreadcrumbSchema(origin, "/services", [
        { label: "Home", to: "/" },
        { label: "Services" },
      ]),
      {
        "@type": "ItemList",
        "@id": `${servicesUrl}#service-list`,
        name: "LSL Logistics Freight & Supply Chain Services",
        numberOfItems: services.length,
        itemListElement: services.map((service, idx) => {
          const serviceUrl = getCanonicalUrl(origin, `/services/${service.slug}`);
          return {
            "@type": "ListItem",
            position: idx + 1,
            url: serviceUrl,
            item: {
              "@type": "Service",
              "@id": `${serviceUrl}#service`,
              name: service.name,
              description: service.short,
              url: serviceUrl,
              image: service.image,
              provider: {
                "@id": `${baseUrl}/#organization`,
              },
            },
          };
        }),
      },
    ];
  }, []);

  usePageMeta(SERVICES_TITLE, SERVICES_DESCRIPTION, "/services", {
    ogImage: LSL_COMPANY.defaultOgImagePath,
    ogImageAlt: LSL_COMPANY.defaultOgImageAlt,
    ogImageWidth: 1920,
    ogImageHeight: 1080,
    ogImageType: "image/jpeg",
    structuredData,
  });

  return (
    <>
      <PageHeader
        title="Our Logistics Services"
        subtitle="Comprehensive ocean, air, road, rail, customs, warehousing and door-to-door freight forwarding solutions across India, Delhi NCR and global trade lanes."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Services" }]}
      />

      <section className="bg-background-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <ScrollReveal key={s.slug} delay={(i % 3) * 80}>
                <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-background-200 bg-background-50 transition duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-card">
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={s.image}
                      alt={s.alt}
                      width={1200}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary-950/60 to-transparent" />
                    <span className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-md bg-accent-500">
                      <i className={`${s.icon} text-xl text-foreground-950`} aria-hidden />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-heading text-base font-bold text-foreground-950">{s.name}</h2>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground-600">{s.short}</p>
                    <Link
                      to={`/services/${s.slug}`}
                      className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold leading-snug text-primary-600 transition hover:gap-2 hover:text-primary-700"
                    >
                      <span>Explore {s.name}</span>
                      <i className="ri-arrow-right-line shrink-0" aria-hidden />
                    </Link>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal>
            <div className="mt-14 rounded-lg border border-background-200 bg-background-100 p-5 text-center sm:p-8">
              <h2 className="font-heading text-xl font-bold text-foreground-950 md:text-2xl">
                Need a Tailored Multimodal Shipping Plan?
              </h2>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-foreground-600">
                Share your origin, destination, and cargo details with our New Delhi logistics team
                for customized domestic or international freight pricing.
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-primary-600 px-6 py-3 text-sm font-semibold text-background-50 transition hover:bg-primary-700 sm:w-auto sm:whitespace-nowrap"
                >
                  Request a Freight Quote
                  <i className="ri-arrow-right-line shrink-0" aria-hidden />
                </Link>
                <Link
                  to="/track-order"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-background-300 bg-background-50 px-5 py-3 text-sm font-semibold text-foreground-800 transition hover:border-primary-300 hover:text-primary-700 sm:w-auto sm:whitespace-nowrap"
                >
                  Track an Existing Shipment
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}