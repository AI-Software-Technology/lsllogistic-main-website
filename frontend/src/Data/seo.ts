export interface FaqItem {
  question: string;
  answer: string;
  link?: {
    to: string;
    label: string;
  };
}

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface ServiceCatalogEntry {
  slug: string;
  name: string;
  short: string;
  image: string;
}

export const LSL_COMPANY = {
  brandName: "LSL Logistics",
  legalName: "LSL Logistics Network (OPC) Pvt. Ltd.",
  siteName: "LSL Logistics Network",
  description:
    "LSL Logistics Network (OPC) Pvt. Ltd. is an international freight forwarding and integrated supply chain company headquartered in Pitampura, New Delhi, India, providing ocean, air, road, rail freight, cold chain logistics, custom clearance, air charter, warehousing, courier, and door-to-door cargo delivery across India, Delhi NCR, and global trade lanes.",
  email: "info@lsllogistics.com",
  telephone: "+91-11-4000-1234",
  displayPhone: "+91 11 4000 1234",
  logoPath: "/images/lsl-logo.png",
  defaultOgImagePath: "/videos/lsl-hero-poster.jpg",
  defaultOgImageAlt:
    "LSL Logistics Network — international freight forwarding and supply chain operations",
  mapsUrl: "https://www.google.com/maps?q=Pitampura%2C+New+Delhi%2C+India",
  address: {
    streetAddress: "Flat No. 54-C, 2nd Floor, Block-WP, Near Jhule Lal Mandir, Pitampura",
    addressLocality: "New Delhi",
    addressRegion: "Delhi",
    postalCode: "110034",
    addressCountry: "IN",
  },
  openingHours: "Mo-Sa 09:00-18:00",
  areaServed: [
    "Delhi NCR",
    "India",
    "United Arab Emirates",
    "Saudi Arabia",
    "Qatar",
    "Japan",
    "Iraq",
    "Russia",
    "Israel",
  ],
  knowsAbout: [
    "Ocean Freight Forwarding",
    "Air Freight Forwarding",
    "Road Freight",
    "Rail Freight",
    "Value Added Services",
    "Cold Chain Logistics",
    "Custom Clearance",
    "Air Charter Services",
    "Warehousing & Distribution",
    "Courier Services",
    "Door-to-Door Logistics",
    "International Freight Forwarding",
    "Supply Chain Management",
    "Import and Export Customs Compliance",
  ],
} as const;

export function getCanonicalUrl(origin: string, path: string): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  if (!path || path === "/") {
    return `${cleanOrigin}/`;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${cleanOrigin}${normalized.replace(/\/+$/, "")}`;
}

export function buildServiceCatalogSchema(
  origin: string,
  catalogServices: readonly ServiceCatalogEntry[]
): Record<string, unknown> {
  const baseUrl = origin.replace(/\/+$/, "");
  return {
    "@type": "OfferCatalog",
    "@id": `${baseUrl}/services#offer-catalog`,
    name: "LSL Logistics Freight & Supply Chain Services",
    itemListElement: catalogServices.map((service) => {
      const serviceUrl = getCanonicalUrl(baseUrl, `/services/${service.slug}`);
      return {
        "@type": "Offer",
        itemOffered: {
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
  };
}

export function buildOrganizationSchema(
  origin: string,
  catalogServices?: readonly ServiceCatalogEntry[]
): Record<string, unknown> {
  const baseUrl = origin.replace(/\/+$/, "");
  return {
    "@type": "Organization",
    "@id": `${baseUrl}/#organization`,
    name: LSL_COMPANY.brandName,
    legalName: LSL_COMPANY.legalName,
    alternateName: LSL_COMPANY.siteName,
    description: LSL_COMPANY.description,
    url: `${baseUrl}/`,
    logo: {
      "@type": "ImageObject",
      url: `${baseUrl}${LSL_COMPANY.logoPath}`,
      width: 720,
      height: 250,
    },
    image: `${baseUrl}${LSL_COMPANY.defaultOgImagePath}`,
    email: LSL_COMPANY.email,
    telephone: LSL_COMPANY.telephone,
    knowsAbout: [...LSL_COMPANY.knowsAbout],
    areaServed: LSL_COMPANY.areaServed.map((name) => ({
      "@type": "Place",
      name,
    })),
    address: {
      "@type": "PostalAddress",
      ...LSL_COMPANY.address,
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: LSL_COMPANY.telephone,
      email: LSL_COMPANY.email,
      contactType: "customer service",
      areaServed: ["IN", "AE", "SA", "QA", "JP", "IQ", "RU", "IL"],
      availableLanguage: ["English", "Hindi"],
    },
    ...(catalogServices && catalogServices.length > 0
      ? { hasOfferCatalog: buildServiceCatalogSchema(baseUrl, catalogServices) }
      : {}),
  };
}

export function buildLocalBusinessSchema(origin: string): Record<string, unknown> {
  const baseUrl = origin.replace(/\/+$/, "");
  return {
    "@type": "LocalBusiness",
    "@id": `${baseUrl}/#localbusiness`,
    name: LSL_COMPANY.legalName,
    alternateName: LSL_COMPANY.brandName,
    description: LSL_COMPANY.description,
    url: `${baseUrl}/`,
    image: `${baseUrl}${LSL_COMPANY.defaultOgImagePath}`,
    logo: `${baseUrl}${LSL_COMPANY.logoPath}`,
    email: LSL_COMPANY.email,
    telephone: LSL_COMPANY.telephone,
    hasMap: LSL_COMPANY.mapsUrl,
    address: {
      "@type": "PostalAddress",
      ...LSL_COMPANY.address,
    },
    openingHours: LSL_COMPANY.openingHours,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "09:00",
        closes: "18:00",
      },
    ],
    areaServed: LSL_COMPANY.areaServed.map((name) => ({
      "@type": "Place",
      name,
    })),
    parentOrganization: {
      "@id": `${baseUrl}/#organization`,
    },
  };
}

export function buildWebSiteSchema(origin: string): Record<string, unknown> {
  const baseUrl = origin.replace(/\/+$/, "");
  return {
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    name: LSL_COMPANY.siteName,
    alternateName: LSL_COMPANY.brandName,
    description: LSL_COMPANY.description,
    url: `${baseUrl}/`,
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
    inLanguage: "en-IN",
  };
}

export function buildWebPageSchema(
  origin: string,
  options: {
    path: string;
    name: string;
    description: string;
    pageType?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
    includeBreadcrumb?: boolean;
    mainEntityId?: string;
    videoId?: string;
    primaryImage?: {
      url: string;
      width?: number;
      height?: number;
      caption?: string;
    };
    speakableSelectors?: string[];
  }
): Record<string, unknown> {
  const baseUrl = origin.replace(/\/+$/, "");
  const pageUrl = getCanonicalUrl(baseUrl, options.path);
  const resolvedPrimaryImage = options.primaryImage
    ? {
        "@type": "ImageObject",
        url: options.primaryImage.url.startsWith("http")
          ? options.primaryImage.url
          : `${baseUrl}${
              options.primaryImage.url.startsWith("/")
                ? options.primaryImage.url
                : `/${options.primaryImage.url}`
            }`,
        ...(options.primaryImage.width ? { width: options.primaryImage.width } : {}),
        ...(options.primaryImage.height ? { height: options.primaryImage.height } : {}),
        ...(options.primaryImage.caption ? { caption: options.primaryImage.caption } : {}),
      }
    : undefined;

  return {
    "@type": options.pageType ?? "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: options.name,
    description: options.description,
    isPartOf: {
      "@id": `${baseUrl}/#website`,
    },
    about: {
      "@id": `${baseUrl}/#organization`,
    },
    ...(options.mainEntityId ? { mainEntity: { "@id": options.mainEntityId } } : {}),
    ...(options.videoId ? { video: { "@id": options.videoId } } : {}),
    ...(resolvedPrimaryImage ? { primaryImageOfPage: resolvedPrimaryImage } : {}),
    ...(options.includeBreadcrumb
      ? { breadcrumb: { "@id": `${pageUrl}#breadcrumb` } }
      : {}),
    ...(options.speakableSelectors && options.speakableSelectors.length > 0
      ? {
          speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: options.speakableSelectors,
          },
        }
      : {}),
    inLanguage: "en-IN",
  };
}

export function buildBreadcrumbSchema(
  origin: string,
  pagePath: string,
  items: BreadcrumbItem[]
): Record<string, unknown> {
  const baseUrl = origin.replace(/\/+$/, "");
  const pageUrl = getCanonicalUrl(baseUrl, pagePath);
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      item: item.to ? getCanonicalUrl(baseUrl, item.to) : pageUrl,
    })),
  };
}

export function buildServiceSchema(
  origin: string,
  service: {
    slug: string;
    name: string;
    description: string;
    image: string;
    alt?: string;
    features: string[];
    idealFor?: string[];
    relatedSlugs?: string[];
  }
): Record<string, unknown> {
  const baseUrl = origin.replace(/\/+$/, "");
  const serviceUrl = getCanonicalUrl(baseUrl, `/services/${service.slug}`);
  const contactUrl = getCanonicalUrl(baseUrl, "/contact");

  return {
    "@type": "Service",
    "@id": `${serviceUrl}#service`,
    name: service.name,
    serviceType: service.name,
    category: "Freight Forwarding & Supply Chain Logistics",
    description: service.description,
    url: serviceUrl,
    image: {
      "@type": "ImageObject",
      url: service.image,
      width: 1200,
      height: 800,
      ...(service.alt ? { caption: service.alt } : {}),
    },
    provider: {
      "@id": `${baseUrl}/#organization`,
    },
    brand: {
      "@id": `${baseUrl}/#organization`,
    },
    areaServed: [
      { "@type": "AdministrativeArea", name: "Delhi NCR" },
      { "@type": "Country", name: "India" },
      { "@type": "Place", name: "International Trade Lanes" },
    ],
    ...(service.idealFor && service.idealFor.length > 0
      ? {
          audience: {
            "@type": "BusinessAudience",
            audienceType: service.idealFor.join("; "),
          },
        }
      : {}),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${service.name} Capabilities`,
      itemListElement: service.features.map((feature) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: feature,
        },
      })),
    },
    ...(service.relatedSlugs && service.relatedSlugs.length > 0
      ? {
          isRelatedTo: service.relatedSlugs.map((relSlug) => ({
            "@id": `${getCanonicalUrl(baseUrl, `/services/${relSlug}`)}#service`,
          })),
        }
      : {}),
    potentialAction: {
      "@type": "CommunicateAction",
      name: `Request a quote for ${service.name}`,
      target: contactUrl,
    },
  };
}

export function buildFaqSchema(
  origin: string,
  pagePath: string,
  faqs: readonly FaqItem[]
): Record<string, unknown> {
  const baseUrl = origin.replace(/\/+$/, "");
  const pageUrl = getCanonicalUrl(baseUrl, pagePath);
  return {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildHeroVideoSchema(origin: string): Record<string, unknown> {
  const baseUrl = origin.replace(/\/+$/, "");
  return {
    "@type": "VideoObject",
    "@id": `${baseUrl}/#hero-video`,
    name: "LSL Logistics International Freight & Supply Chain Operations",
    description:
      "Overview of LSL Logistics freight forwarding services including ocean freight, air freight, road freight, rail freight, warehousing, cold chain logistics, customs clearance, and door-to-door delivery.",
    thumbnailUrl: `${baseUrl}/videos/lsl-hero-poster.jpg`,
    contentUrl: `${baseUrl}/videos/lsl-hero-logistics.mp4`,
    encodingFormat: "video/mp4",
    uploadDate: "2026-12-18",
    duration: "PT20S",
    inLanguage: "en-IN",
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
  };
}

export function buildLogisticsProcessHowToSchema(origin: string): Record<string, unknown> {
  const baseUrl = origin.replace(/\/+$/, "");
  return {
    "@type": "HowTo",
    "@id": `${baseUrl}/#logistics-process`,
    name: "How LSL Logistics Manages End-to-End Freight Shipments",
    description:
      "Five-step freight forwarding process from shipment request and multimodal route planning to pickup, transit, and final delivery.",
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: "Request",
        text: "Customer submits shipment requirement, origin, destination, and cargo specifications.",
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: "Planning",
        text: "LSL Logistics develops the optimal ocean, air, road, rail, or multimodal logistics solution.",
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: "Pickup",
        text: "Cargo is collected from the shipper and prepared with required commercial and customs documentation.",
      },
      {
        "@type": "HowToStep",
        position: 4,
        name: "Transportation",
        text: "Shipment moves across the selected domestic or international logistics network with AWB milestone visibility.",
      },
      {
        "@type": "HowToStep",
        position: 5,
        name: "Delivery",
        text: "Cargo clears customs where applicable and reaches the final destination safely and efficiently.",
      },
    ],
  };
}

export const HOME_LOGISTICS_FAQS: readonly FaqItem[] = [
  {
    question: "What is freight forwarding?",
    answer:
      "Freight forwarding is the professional coordination of domestic and international cargo movement on behalf of importers, exporters, and manufacturers. A freight forwarder like LSL Logistics arranges carrier bookings across ocean, air, road, and rail networks, manages shipping documentation, coordinates customs clearance, and monitors cargo from origin pickup to final delivery.",
    link: { to: "/services", label: "Explore all logistics services" },
  },
  {
    question: "How does ocean freight work?",
    answer:
      "Ocean freight moves commercial cargo across international sea lanes in standardized shipping containers. Businesses can book a Full Container Load (FCL) for exclusive container use or a Less than Container Load (LCL) to share container space for smaller volumes. LSL Logistics manages booking, export documentation, port handling, vessel coordination, and destination delivery.",
    link: { to: "/services/ocean-freight-forwarding", label: "Learn about Ocean Freight Forwarding" },
  },
  {
    question: "What is the difference between air freight and ocean freight?",
    answer:
      "Air freight prioritizes speed and tight transit schedules, making it ideal for urgent, high-value, or perishable shipments that need to arrive in days. Ocean freight offers significantly lower per-unit cost and high volume capacity for bulk, heavy, or non-urgent commercial goods moving across global trade lanes.",
    link: { to: "/services/air-freight-forwarding", label: "Explore Air Freight Forwarding" },
  },
  {
    question: "What documents are required for international shipping?",
    answer:
      "International shipments typically require a Commercial Invoice, Packing List, Bill of Lading (for ocean freight) or Air Waybill (for air freight), Certificate of Origin, and applicable import/export licenses or HS tariff declarations. Depending on the commodity and destination country, inspection certificates or temperature logs may also be needed.",
    link: { to: "/services/custom-clearance", label: "View Custom Clearance support" },
  },
  {
    question: "What is customs clearance?",
    answer:
      "Customs clearance is the formal regulatory process of declaring imported or exported goods to customs authorities, verifying HS tariff classifications, calculating duties and taxes, and securing official release for cargo movement. LSL Logistics coordinates customs documentation and compliance in Delhi NCR and major Indian ports to help avoid avoidable border delays.",
    link: { to: "/services/custom-clearance", label: "See Custom Clearance services" },
  },
  {
    question: "How does cold chain logistics work?",
    answer:
      "Cold chain logistics maintains an unbroken temperature-controlled environment for sensitive goods such as pharmaceuticals, food, and specialty chemicals throughout storage and transit. It combines refrigerated vehicles, reefer containers, insulated storage facilities, and continuous temperature monitoring from pickup to delivery.",
    link: { to: "/services/cold-chain-logistics", label: "Explore Cold Chain Logistics" },
  },
  {
    question: "What is door-to-door cargo delivery?",
    answer:
      "Door-to-door cargo delivery is an end-to-end logistics service where one provider handles every stage of a shipment — origin pickup, domestic transport, international air or ocean transit, customs clearance, warehousing if required, and final-mile delivery straight to the consignee's address.",
    link: { to: "/services/door-to-door-logistics", label: "Discover Door-to-Door Logistics" },
  },
  {
    question: "How can businesses track shipments with LSL Logistics?",
    answer:
      "Businesses can track their shipments anytime without logging in by entering their unique AWB (Air Waybill) number on the LSL Logistics Shipment Tracking page. The tracker displays current shipment status, transit milestones, and delivery progress in real time.",
    link: { to: "/track-order", label: "Track your shipment by AWB number" },
  },
];

export const TRACKING_FAQS: readonly FaqItem[] = [
  {
    question: "Where do I find my LSL Logistics AWB number?",
    answer:
      "Your unique AWB (Air Waybill) tracking number is issued once your shipment booking is confirmed by the LSL Logistics operations team and is included in your shipment confirmation details.",
  },
  {
    question: "Do I need an account or login to track my shipment?",
    answer:
      "No login is required. Simply enter your LSL AWB number in the tracking box on this page or on our homepage to check your current shipment status and transit milestones.",
  },
  {
    question: "How often is shipment tracking status updated?",
    answer:
      "Shipment status updates are recorded as your cargo clears each operational milestone — including pickup, transit, hub arrival, customs clearance, out for delivery, and final delivery.",
  },
  {
    question: "What should I do if my shipment shows Delayed or needs assistance?",
    answer:
      "If your shipment displays a Delayed status or you need urgent clarification on customs or delivery timing, reach out to our New Delhi operations desk via our Contact Us page or call +91 11 4000 1234 with your AWB number.",
    link: { to: "/contact", label: "Contact LSL Logistics support" },
  },
];
