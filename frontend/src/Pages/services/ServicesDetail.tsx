import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import PageHeader from "@/Components/PageHeader";
import ScrollReveal from "@/Components/ScrollReveal";
import SectionHeading from "@/Components/SectionHeading";
import FaqAccordion from "@/Components/FaqAccordion";
import ServiceRequestForm from "./components/ServiceRequestForm";
import { services } from "@/Data/services";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildLocalBusinessSchema,
  buildOrganizationSchema,
  buildServiceSchema,
  buildWebPageSchema,
  getCanonicalUrl,
  LSL_COMPANY,
} from "@/Data/seo";
import usePageMeta from "@/Hooks/usePageMeta";

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>();
  const service = services.find((s) => s.slug === slug);

  const structuredData = useMemo(() => {
    if (!service || typeof window === "undefined") return undefined;
    const origin = window.location.origin;
    const path = `/services/${service.slug}`;
    const serviceUrl = getCanonicalUrl(origin, path);
    return [
      buildOrganizationSchema(origin),
      buildLocalBusinessSchema(origin),
      buildWebPageSchema(origin, {
        path,
        name: service.seoTitle,
        description: service.seoDescription,
        includeBreadcrumb: true,
        mainEntityId: `${serviceUrl}#service`,
        primaryImage: {
          url: service.image,
          width: 1200,
          height: 800,
          caption: service.alt,
        },
        speakableSelectors: ["h1", "h2"],
      }),
      buildBreadcrumbSchema(origin, path, [
        { label: "Home", to: "/" },
        { label: "Services", to: "/services" },
        { label: service.name },
      ]),
      buildServiceSchema(origin, service),
      buildFaqSchema(origin, path, service.faqs),
    ];
  }, [service]);

  usePageMeta(
    service ? service.seoTitle : "Service Not Found | LSL Logistics Network",
    service
      ? service.seoDescription
      : "The logistics service you are looking for was not found. Browse all freight forwarding and supply chain services from LSL Logistics.",
    service ? `/services/${service.slug}` : `/services/${slug ?? ""}`,
    service
      ? {
          ogImage: LSL_COMPANY.defaultOgImagePath,
          ogImageAlt: `${service.name} — LSL Logistics Network`,
          ogImageWidth: 1920,
          ogImageHeight: 1080,
          ogImageType: "image/jpeg",
          structuredData,
        }
      : { noindex: true }
  );

  if (!service) {
    return (
      <section className="flex min-h-[60vh] items-center bg-background-50 pt-28 pb-16">
        <div className="mx-auto max-w-2xl px-4 py-16 text-center md:px-6">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
            <i className="ri-file-search-line text-2xl text-primary-700" aria-hidden />
          </span>
          <h1 className="mt-6 font-heading text-2xl font-bold text-foreground-950 md:text-3xl">
            Service not found
          </h1>
          <p className="mt-3 text-sm text-foreground-600">
            We couldn&apos;t find the logistics service you were looking for. Please browse our full
            range of services instead.
          </p>
          <Link
            to="/services"
            className="mt-6 inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-primary-600 px-6 py-3 text-sm font-semibold text-background-50 transition hover:bg-primary-700"
          >
            View All Services
            <i className="ri-arrow-right-line" aria-hidden />
          </Link>
        </div>
      </section>
    );
  }

  const related = service.relatedSlugs
    .map((relSlug) => services.find((s) => s.slug === relSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <PageHeader
        title={service.name}
        subtitle={service.tagline}
        image={service.image}
        imageAlt={service.alt}
        breadcrumb={[
          { label: "Home", to: "/" },
          { label: "Services", to: "/services" },
          { label: service.name },
        ]}
      />

      <section className="bg-background-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
            <ScrollReveal>
              <div className="overflow-hidden rounded-lg">
                <img
                  src={service.image}
                  alt={service.alt}
                  width={1200}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover sm:aspect-auto sm:h-[340px] md:h-[440px]"
                />
              </div>
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {service.benefits.map((b) => (
                  <div
                    key={b.label}
                    className="rounded-lg border border-background-200 bg-background-100 p-4"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-100">
                      <i className={`${b.icon} text-lg text-accent-700`} aria-hidden />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-foreground-800">{b.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-lg border border-background-200 bg-background-100 p-6">
                <h3 className="font-heading text-base font-bold text-foreground-950">
                  Ideal for These Shipping Requirements
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {service.idealFor.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-foreground-700">
                      <i className="ri-arrow-right-s-line mt-0.5 text-primary-600" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={120}>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">
                <span className="h-px w-6 bg-primary-600" aria-hidden />
                Service Overview
              </span>
              <h2 className="mt-3 font-heading text-2xl font-bold leading-tight text-foreground-950 md:text-3xl">
                {service.overviewHeading}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-foreground-600 md:text-base">
                {service.description}
              </p>
              {service.detailedContent.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-4 text-sm leading-relaxed text-foreground-600 md:text-base"
                >
                  {paragraph}
                </p>
              ))}
              <div className="mt-7 rounded-lg border border-background-200 bg-background-100 p-6">
                <h3 className="font-heading text-base font-bold text-foreground-950">
                  Why our clients rely on LSL {service.name}
                </h3>
                <ul className="mt-4 space-y-3">
                  {service.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-foreground-700">
                      <i className="ri-checkbox-circle-fill mt-0.5 text-accent-600" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-primary-600 px-5 py-3 text-center text-sm font-semibold leading-snug text-background-50 transition hover:bg-primary-700 sm:w-auto sm:px-6"
                >
                  <span>Get a Quote for {service.name}</span>
                  <i className="ri-arrow-right-line shrink-0" aria-hidden />
                </Link>
                <Link
                  to="/track-order"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md border border-background-300 bg-background-50 px-5 py-3 text-center text-sm font-semibold text-foreground-800 transition hover:border-primary-300 hover:text-primary-700 sm:w-auto"
                >
                  Track an Active Shipment
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="border-t border-background-200 bg-background-100 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <ScrollReveal>
            <SectionHeading
              eyebrow="Core Capabilities"
              title={`What Is Included in LSL ${service.name}`}
            />
          </ScrollReveal>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {service.features.map((f, i) => (
              <ScrollReveal key={f} delay={(i % 3) * 80}>
                <div className="h-full rounded-lg border border-background-200 bg-background-50 p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-50">
                    <i className="ri-check-line text-primary-700" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-heading text-sm font-semibold text-foreground-900">
                    {f}
                  </h3>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-background-50 py-16 md:py-24" aria-labelledby="request-service-heading">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <ScrollReveal>
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">
                <span className="h-px w-6 bg-primary-600" aria-hidden />
                Service Booking
              </span>
              <h2
                id="request-service-heading"
                className="mt-3 font-heading text-2xl font-bold text-foreground-950 md:text-4xl"
              >
                Request {service.name}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-foreground-600 md:text-base">
                Tell us about your shipment requirements and our New Delhi logistics team will get
                back to you with tailored routing and next steps.
              </p>
            </div>
          </ScrollReveal>
          <div className="mx-auto mt-10 max-w-4xl">
            <ScrollReveal delay={100}>
              <ServiceRequestForm serviceSlug={service.slug} serviceName={service.name} />
            </ScrollReveal>
          </div>
        </div>
      </section>

      <FaqAccordion
        sectionId={`${service.slug}-faqs`}
        eyebrow="Service FAQs"
        title={`Frequently Asked Questions About ${service.name}`}
        subtitle={`Key answers for importers, exporters, and businesses planning ${service.name.toLowerCase()} with LSL Logistics.`}
        faqs={service.faqs}
        background="muted"
      />

      <section className="bg-background-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <ScrollReveal>
            <SectionHeading
              eyebrow="Related Logistics Solutions"
              title="Complementary Freight & Supply Chain Services"
              subtitle="Combine connected LSL Logistics capabilities for streamlined end-to-end cargo movement."
            />
          </ScrollReveal>
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {related.map((s, i) => (
              <ScrollReveal key={s.slug} delay={(i % 4) * 80}>
                <Link
                  to={`/services/${s.slug}`}
                  className="group flex h-full items-start gap-3 rounded-lg border border-background-200 bg-background-50 p-5 transition hover:border-primary-200 hover:shadow-card"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-accent-100">
                    <i className={`${s.icon} text-xl text-accent-700`} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-heading text-sm font-bold text-foreground-950">{s.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-foreground-600">{s.short}</p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold leading-snug text-primary-600 transition group-hover:gap-2">
                      <span>Explore {s.name}</span>
                      <i className="ri-arrow-right-line shrink-0" aria-hidden />
                    </span>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 transition hover:gap-2.5 hover:text-primary-700"
            >
              View All 11 LSL Logistics Services
              <i className="ri-arrow-right-line" aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}