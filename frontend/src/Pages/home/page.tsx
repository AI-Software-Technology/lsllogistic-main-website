import { useMemo } from "react";
import Hero from "./components/Hero";
import TrackingWidget from "@/Components/TrackingWidget";
import AboutSection from "./components/AboutSection";
import ServicesSection from "./components/ServicesSection";
import WhyLslSection from "./components/WhyLslSection";
import StatsSection from "./components/StatsSection";
import GlobalMapSection from "./components/GlobalMapSection";
import ProcessSection from "./components/ProcessSection";
import FaqAccordion from "@/Components/FaqAccordion";
import QuoteSection from "./components/QuoteSection";
import usePageMeta from "@/Hooks/usePageMeta";
import { services } from "@/Data/services";
import {
  buildFaqSchema,
  buildHeroVideoSchema,
  buildLocalBusinessSchema,
  buildLogisticsProcessHowToSchema,
  buildOrganizationSchema,
  buildWebPageSchema,
  buildWebSiteSchema,
  HOME_LOGISTICS_FAQS,
  LSL_COMPANY,
} from "@/Data/seo";

const HOME_TITLE = "LSL Logistics | Freight Forwarding & Logistics Company in India";
const HOME_DESCRIPTION =
  "LSL Logistics Network (OPC) Pvt. Ltd. — trusted freight forwarding & logistics company in India and Delhi NCR for ocean, air, road, rail, cold chain, customs and door-to-door cargo.";

export default function Home() {
  const structuredData = useMemo(() => {
    if (typeof window === "undefined") return undefined;
    const origin = window.location.origin;
    const baseUrl = origin.replace(/\/+$/, "");
    return [
      buildOrganizationSchema(origin, services),
      buildLocalBusinessSchema(origin),
      buildWebSiteSchema(origin),
      buildWebPageSchema(origin, {
        path: "/",
        name: HOME_TITLE,
        description: HOME_DESCRIPTION,
        mainEntityId: `${baseUrl}/#organization`,
        videoId: `${baseUrl}/#hero-video`,
        primaryImage: {
          url: LSL_COMPANY.defaultOgImagePath,
          width: 1920,
          height: 1080,
          caption: LSL_COMPANY.defaultOgImageAlt,
        },
        speakableSelectors: ["h1", "h2"],
      }),
      buildHeroVideoSchema(origin),
      buildLogisticsProcessHowToSchema(origin),
      buildFaqSchema(origin, "/", HOME_LOGISTICS_FAQS),
    ];
  }, []);

  usePageMeta(HOME_TITLE, HOME_DESCRIPTION, "/", {
    ogImage: LSL_COMPANY.defaultOgImagePath,
    ogImageAlt: LSL_COMPANY.defaultOgImageAlt,
    ogImageWidth: 1920,
    ogImageHeight: 1080,
    ogImageType: "image/jpeg",
    structuredData,
  });

  return (
    <>
      <Hero />
      <TrackingWidget />
      <AboutSection />
      <ServicesSection />
      <WhyLslSection />
      <StatsSection />
      <GlobalMapSection />
      <ProcessSection />
      <FaqAccordion
        sectionId="logistics-faqs"
        eyebrow="Logistics Knowledge & FAQs"
        title="Frequently Asked Questions About Freight Forwarding"
        subtitle="Clear, practical answers to common international shipping, customs clearance, cold chain, and shipment tracking questions."
        faqs={HOME_LOGISTICS_FAQS}
        background="light"
      />
      <QuoteSection />
    </>
  );
}