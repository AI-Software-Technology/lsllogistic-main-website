import type { FaqItem } from "@/Data/seo";

export interface Service {
  slug: string;
  name: string;
  navLabel: string;
  icon: string;
  short: string;
  tagline: string;
  description: string;
  overviewHeading: string;
  detailedContent: string[];
  idealFor: string[];
  seoTitle: string;
  seoDescription: string;
  image: string;
  alt: string;
  features: string[];
  benefits: { label: string; icon: string }[];
  faqs: FaqItem[];
  relatedSlugs: string[];
}

export const services: Service[] = [
  {
    slug: "ocean-freight-forwarding",
    name: "Ocean Freight Forwarding",
    navLabel: "Ocean Freight Forwarding",
    icon: "ri-ship-line",
    short:
      "Reliable sea freight solutions for international cargo movement, including FCL and LCL shipments.",
    tagline: "Global sea freight, delivered with certainty.",
    overviewHeading: "International Ocean Freight Forwarding from India & Delhi NCR",
    description:
      "Our ocean freight forwarding connects Indian importers, exporters, and manufacturers to global markets through dependable FCL (Full Container Load) and LCL (Less than Container Load) services. We manage the entire sea freight lifecycle — booking, export documentation, vessel coordination, transhipment, and destination delivery — across major international trade lanes.",
    detailedContent: [
      "Whether you are exporting containerized industrial goods from Delhi NCR ICDs and Indian seaports or importing commercial inventory from Asia, the Middle East, Europe, or global hubs, LSL Logistics plans cost-effective sea routing aligned to your production and delivery schedules.",
      "We pair vessel allocation with structured Bill of Lading preparation, cargo consolidation, customs coordination, and milestone updates so your supply chain stays predictable from factory floor to destination port.",
    ],
    idealFor: [
      "Exporters shipping full 20ft and 40ft containers (FCL)",
      "Importers consolidating smaller commercial volumes (LCL)",
      "Manufacturers moving heavy machinery and raw materials",
      "Traders managing recurring international sea trade lanes",
    ],
    seoTitle: "Ocean Freight Forwarding in India (FCL & LCL) | LSL Logistics",
    seoDescription:
      "Reliable ocean freight forwarding in India & Delhi NCR by LSL Logistics. Cost-effective FCL and LCL sea cargo shipping, documentation and port-to-port delivery.",
    image:
      "https://readdy.ai/api/search-image?query=Aerial%20view%20of%20a%20massive%20container%20ship%20loaded%20with%20colorful%20shipping%20containers%20navigating%20through%20deep%20blue%20ocean%20water%2C%20large%20container%20terminal%20cranes%20and%20port%20infrastructure%20in%20the%20background%2C%20professional%20corporate%20logistics%20photography%2C%20clear%20sky%2C%20sharp%20detail%2C%20high%20quality&width=1200&height=800&seq=lsl-ocean-1&orientation=landscape",
    alt: "International ocean container ship sailing with FCL and LCL freight containers",
    features: [
      "FCL and LCL sea freight options",
      "Global port-to-port connections",
      "Vessel and schedule coordination",
      "Import and export documentation",
      "Cargo tracking and milestone updates",
      "Competitive international rates",
    ],
    benefits: [
      { label: "Cost-efficient for bulk cargo", icon: "ri-money-dollar-circle-line" },
      { label: "Global carrier network", icon: "ri-global-line" },
      { label: "Flexible FCL / LCL modes", icon: "ri-archive-drawer-line" },
    ],
    faqs: [
      {
        question: "What is the difference between FCL and LCL ocean freight?",
        answer:
          "FCL (Full Container Load) gives your shipment exclusive use of an entire shipping container, making it faster and more economical for large volumes. LCL (Less than Container Load) lets you share container space and pay only for the cubic volume your cargo occupies.",
      },
      {
        question: "Does LSL Logistics handle ocean freight for businesses in Delhi NCR?",
        answer:
          "Yes. From our New Delhi headquarters, we coordinate inland container haulage from Delhi NCR to major Indian gateway ports and inland container depots (ICDs), along with export documentation and vessel bookings.",
      },
      {
        question: "Can ocean freight be combined with customs clearance and final delivery?",
        answer:
          "Yes. You can combine our Ocean Freight Forwarding with LSL Logistics Custom Clearance and Door-to-Door Logistics so one team coordinates port formalities, inland transit, and doorstep delivery.",
        link: { to: "/services/custom-clearance", label: "View Custom Clearance Services" },
      },
    ],
    relatedSlugs: [
      "custom-clearance",
      "door-to-door-logistics",
      "air-freight-forwarding",
      "warehousing-distribution",
    ],
  },
  {
    slug: "air-freight-forwarding",
    name: "Air Freight Forwarding",
    navLabel: "Air Freight Forwarding",
    icon: "ri-flight-takeoff-line",
    short: "Fast and secure air freight solutions for time-sensitive shipments.",
    tagline: "Speed without compromise.",
    overviewHeading: "International Air Freight Forwarding Services from India",
    description:
      "When transit speed and schedule certainty matter most, LSL Logistics delivers dependable air freight forwarding for time-sensitive, high-value, and urgent commercial shipments. We coordinate scheduled and consolidated air cargo services with secure ground handling across major Indian and international airports.",
    detailedContent: [
      "Serving exporters, importers, e-commerce brands, and corporate supply chains from Delhi NCR and pan-India hubs, our air cargo desk manages flight selection, Air Waybill (AWB) preparation, airport customs coordination, and swift destination handover.",
      "From urgent manufacturing spares and electronics to seasonal retail launches, every air shipment is monitored with proactive milestone tracking so your cargo arrives on schedule.",
    ],
    idealFor: [
      "Time-critical industrial spares and production components",
      "High-value electronics, pharmaceuticals, and precision goods",
      "Fast-moving e-commerce and seasonal retail replenishments",
      "International importers and exporters needing rapid transit",
    ],
    seoTitle: "Air Freight Forwarding Services in India | LSL Logistics",
    seoDescription:
      "Fast, secure international air freight forwarding from India & Delhi NCR. Express and consolidated air cargo, AWB tracking and airport customs coordination.",
    image:
      "https://readdy.ai/api/search-image?query=Wide%20cargo%20aircraft%20being%20loaded%20with%20palletized%20freight%20at%20a%20busy%20international%20airport%20apron%2C%20ground%20crew%20and%20loading%20equipment%2C%20dramatic%20clear%20sky%2C%20professional%20aviation%20and%20logistics%20photography%2C%20sharp%20focus%2C%20premium%20corporate%20tone&width=1200&height=800&seq=lsl-air-1&orientation=landscape",
    alt: "International cargo aircraft being loaded with palletized air freight on an airport apron",
    features: [
      "Express and consolidated air cargo",
      "Priority and chartered capacity",
      "International airport coverage",
      "Time-critical shipment handling",
      "Airline and agent coordination",
      "Real-time shipment visibility",
    ],
    benefits: [
      { label: "Fastest transit times", icon: "ri-speed-up-line" },
      { label: "Secure handling", icon: "ri-shield-check-line" },
      { label: "Time-critical reliability", icon: "ri-timer-flash-line" },
    ],
    faqs: [
      {
        question: "When should a business choose air freight over ocean freight?",
        answer:
          "Choose air freight when rapid delivery, tight inventory cycles, high cargo value, or product shelf life outweigh lower ocean freight rates. Air cargo reduces international transit from weeks to days.",
      },
      {
        question: "How is air freight cost calculated?",
        answer:
          "Air freight charges are calculated using chargeable weight — whichever is greater between the shipment's actual gross weight and its volumetric weight based on package dimensions.",
      },
      {
        question: "Can I track my air freight shipment online?",
        answer:
          "Yes. Every confirmed shipment receives a unique AWB number that can be checked anytime on our Shipment Tracking page without creating an account.",
        link: { to: "/track-order", label: "Track your AWB shipment" },
      },
    ],
    relatedSlugs: [
      "air-charter-services",
      "custom-clearance",
      "cold-chain-logistics",
      "door-to-door-logistics",
    ],
  },
  {
    slug: "road-freight",
    name: "Road Freight",
    navLabel: "Road Freight",
    icon: "ri-truck-line",
    short: "Flexible road transportation solutions for domestic and regional cargo movement.",
    tagline: "Flexible door-to-door road capacity.",
    overviewHeading: "Domestic & Regional Road Freight Services Across India & Delhi NCR",
    description:
      "LSL Logistics provides flexible, dependable road freight transportation connecting Delhi NCR, industrial belts, seaports, airports, and commercial hubs across India. Whether you need Full Truckload (FTL) capacity or Less than Truckload (LTL) part-load consolidation, we align vehicle type and dispatch scheduling to your cargo.",
    detailedContent: [
      "Road transport is the backbone of domestic distribution and first-mile/last-mile international port connectivity. Our dispatch team coordinates container trailers, closed-body commercial trucks, and express road runs with structured route planning.",
      "Manufacturers, wholesalers, and e-commerce distributors rely on our road freight operations to keep raw materials flowing into plants and finished goods moving smoothly to warehouses and retail networks.",
    ],
    idealFor: [
      "Manufacturers moving plant-to-warehouse FTL shipments",
      "Traders and distributors booking LTL intercity cargo",
      "Port and airport drayage to and from Delhi NCR",
      "Scheduled B2B commercial replenishment routes across India",
    ],
    seoTitle: "Road Freight Services in India & Delhi NCR | LSL Logistics",
    seoDescription:
      "Dependable FTL and LTL road freight services across India and Delhi NCR. Flexible truck capacity, port drayage, express transit and coordinated dispatch.",
    image:
      "https://readdy.ai/api/search-image?query=Modern%20white%20semi%20truck%20hauling%20freight%20on%20a%20highway%20through%20a%20scenic%20landscape%2C%20professional%20logistics%20photography%2C%20golden%20hour%20lighting%2C%20corporate%20clean%20style%2C%20sharp%20detail&width=1200&height=800&seq=lsl-road-1&orientation=landscape",
    alt: "Heavy-duty freight truck transporting commercial cargo along an Indian highway corridor",
    features: [
      "Full truckload (FTL) and less than truckload (LTL)",
      "Domestic and regional routes",
      "Express and scheduled transport",
      "Professional drivers and fleet",
      "Flexible vehicle types and sizes",
      "Live dispatch coordination",
    ],
    benefits: [
      { label: "Flexible capacity", icon: "ri-truck-line" },
      { label: "Regional coverage", icon: "ri-map-2-line" },
      { label: "Door-to-door options", icon: "ri-road-map-line" },
    ],
    faqs: [
      {
        question: "What is the difference between FTL and LTL road freight?",
        answer:
          "FTL (Full Truckload) dedicates an entire vehicle to a single shipper for faster direct transit and minimal handling. LTL (Less than Truckload) consolidates smaller commercial consignments from multiple shippers to lower transport costs.",
      },
      {
        question: "Do you handle road freight pickups across Delhi NCR?",
        answer:
          "Yes. We coordinate pickups and deliveries across New Delhi, Noida, Gurugram, Faridabad, Ghaziabad, and major commercial corridors throughout India.",
      },
      {
        question: "Can road freight connect directly with ocean or air shipments?",
        answer:
          "Yes. Our road fleet integrates directly with our Ocean Freight, Air Freight, and Warehousing teams for seamless multimodal first-mile pickup and final-mile delivery.",
        link: { to: "/services/warehousing-distribution", label: "Explore Warehousing & Distribution" },
      },
    ],
    relatedSlugs: [
      "rail-freight",
      "warehousing-distribution",
      "door-to-door-logistics",
      "cold-chain-logistics",
    ],
  },
  {
    slug: "rail-freight",
    name: "Rail Freight",
    navLabel: "Rail Freight",
    icon: "ri-train-line",
    short: "Efficient rail freight solutions for dependable large-volume transportation.",
    tagline: "Dependable capacity for large volumes.",
    overviewHeading: "Intermodal & Container Rail Freight Services in India",
    description:
      "Rail freight provides an economical, dependable, and lower-emission transport mode for moving heavy, high-volume, and long-haul commercial cargo across India's major freight corridors. LSL Logistics coordinates intermodal container and bulk rail movements connecting inland hubs with ports and regional markets.",
    detailedContent: [
      "For businesses shipping regular high-tonnage loads between Delhi NCR, western gateway ports, and key industrial states, rail transport delivers predictable scheduled transit while reducing exposure to highway congestion and fluctuating road fuel costs.",
      "We integrate rail haulage with first-mile and last-mile road drayage so your containerized freight transitions smoothly from factory dispatch to railhead and final warehouse delivery.",
    ],
    idealFor: [
      "Bulk industrial materials and heavy manufactured goods",
      "Inland-to-port export and import container movements",
      "Long-haul domestic supply chains seeking lower transport costs",
      "Companies prioritizing lower-emission freight corridors",
    ],
    seoTitle: "Rail Freight & Container Cargo in India | LSL Logistics",
    seoDescription:
      "Cost-effective container and bulk rail freight services across India. Scheduled long-haul rail capacity, intermodal connectivity and lower-emission transit.",
    image:
      "https://readdy.ai/api/search-image?query=Freight%20train%20carrying%20shipping%20containers%20moving%20along%20double%20track%20railway%20through%20open%20countryside%2C%20professional%20logistics%20photography%2C%20clear%20day%20light%2C%20container%20wagons%2C%20corporate%20clean%20aesthetic&width=1200&height=800&seq=lsl-rail-1&orientation=landscape",
    alt: "Intermodal freight train hauling shipping containers along a domestic rail corridor",
    features: [
      "Large-volume rail capacity",
      "Domestic corridor coverage",
      "Container and bulk rail cargo",
      "Cost-efficient long haul",
      "Reliable scheduled departures",
      "Lower-emission transport",
    ],
    benefits: [
      { label: "High-volume capacity", icon: "ri-server-line" },
      { label: "Cost efficient", icon: "ri-line-chart-line" },
      { label: "Lower emissions", icon: "ri-leaf-line" },
    ],
    faqs: [
      {
        question: "What types of cargo are best suited for rail freight in India?",
        answer:
          "Rail freight is ideal for heavy industrial commodities, containerized import/export shipments moving between inland depots and seaports, palletized manufacturing goods, and recurring long-distance bulk loads.",
      },
      {
        question: "How does intermodal rail-road freight work?",
        answer:
          "Your cargo is loaded into a standard container at your facility, transported by truck to the nearest rail terminal, moved long-distance by rail, and delivered by road to the final destination without unloading the goods mid-journey.",
      },
      {
        question: "Why choose rail freight for long-distance domestic corridors?",
        answer:
          "Rail offers stable transit schedules, strong cost efficiency for large volumes, high payload capacity, and a smaller carbon footprint compared to long-haul road trucking.",
        link: { to: "/services/road-freight", label: "Pair with Road Freight Services" },
      },
    ],
    relatedSlugs: [
      "road-freight",
      "ocean-freight-forwarding",
      "warehousing-distribution",
      "door-to-door-logistics",
    ],
  },
  {
    slug: "value-added-services",
    name: "Value Added Services",
    navLabel: "Value Added Services",
    icon: "ri-settings-3-line",
    short: "Additional logistics support designed to improve shipment efficiency and operational convenience.",
    tagline: "Do more with your supply chain.",
    overviewHeading: "Value Added Logistics Services for Smarter Supply Chains",
    description:
      "Beyond core freight transport, LSL Logistics delivers practical value-added services — cargo consolidation, export-grade packaging, labeling, pre-shipment inspection, shipping documentation, and cargo insurance coordination — designed to eliminate bottlenecks and protect shipment quality.",
    detailedContent: [
      "Modern importers, exporters, and e-commerce sellers often lose time juggling multiple vendors for packaging, barcode labeling, multi-supplier consolidation, and paperwork checks. Bringing these tasks under one coordinated logistics partner cuts handling errors and accelerates dispatch readiness.",
      "Our New Delhi operations specialists tailor value-added workflows to each shipment's mode of transport, destination compliance rules, and inventory handling needs.",
    ],
    idealFor: [
      "Exporters requiring export packaging, palletization, and marking",
      "Importers consolidating orders from multiple suppliers",
      "E-commerce and retail brands needing kitting and barcoding",
      "Businesses seeking end-to-end documentation and insurance coordination",
    ],
    seoTitle: "Value Added Logistics Services in India | LSL Logistics",
    seoDescription:
      "Tailored value-added logistics services in India & Delhi NCR — cargo consolidation, export packaging, labeling, quality checks, documentation and planning.",
    image:
      "https://readdy.ai/api/search-image?query=Professionals%20in%20a%20modern%20logistics%20control%20room%20monitoring%20global%20shipments%20on%20large%20screens%20with%20maps%20and%20data%20dashboards%2C%20corporate%20technology%20photography%2C%20clean%20office%2C%20blue%20toned%20screens&width=1200&height=800&seq=lsl-value-1&orientation=landscape",
    alt: "Supply chain specialists coordinating value-added logistics and shipment monitoring",
    features: [
      "Cargo consolidation",
      "Packaging and labelling",
      "Quality checks and inspection",
      "Documentation and paperwork",
      "Insurance coordination",
      "Customized logistics planning",
    ],
    benefits: [
      { label: "Operational convenience", icon: "ri-tools-line" },
      { label: "Improved efficiency", icon: "ri-flashlight-line" },
      { label: "Custom solutions", icon: "ri-settings-4-line" },
    ],
    faqs: [
      {
        question: "What are value-added services in freight and logistics?",
        answer:
          "Value-added logistics services are specialized operational tasks performed alongside transportation or storage — such as cargo consolidation, protective packaging, labeling, quality checks, documentation preparation, and insurance coordination.",
      },
      {
        question: "How does cargo consolidation reduce shipping costs?",
        answer:
          "Consolidation combines smaller shipments from one or more suppliers into a single coordinated freight load, reducing per-unit shipping charges and simplifying customs documentation.",
      },
      {
        question: "Can value-added services be bundled with warehousing and distribution?",
        answer:
          "Yes. Many clients combine packaging, labeling, and inspection directly inside our Warehousing & Distribution workflow before domestic or export dispatch.",
        link: { to: "/services/warehousing-distribution", label: "View Warehousing & Distribution" },
      },
    ],
    relatedSlugs: [
      "warehousing-distribution",
      "custom-clearance",
      "door-to-door-logistics",
      "ocean-freight-forwarding",
    ],
  },
  {
    slug: "cold-chain-logistics",
    name: "Cold Chain Logistics",
    navLabel: "Cold Chain Logistics",
    icon: "ri-snowy-line",
    short: "Temperature-controlled transportation and storage solutions for sensitive products.",
    tagline: "Protecting sensitive cargo at every degree.",
    overviewHeading: "Temperature-Controlled Cold Chain Logistics in India & Delhi NCR",
    description:
      "LSL Logistics safeguards the quality and shelf life of temperature-sensitive cargo — including pharmaceuticals, fresh and frozen food, biologics, and specialty chemicals — through coordinated refrigerated transport, reefer equipment, cold storage, and end-to-end temperature monitoring.",
    detailedContent: [
      "Even a brief temperature excursion during transit or handover can compromise sensitive healthcare or food shipments. Our cold chain coordination focuses on disciplined pre-cooling, insulated equipment matching, and swift customs and hub transfers across domestic and international lanes.",
      "From Delhi NCR distribution hubs to major air and ocean reefer gateways, we help exporters, healthcare suppliers, and perishable traders keep sensitive inventory within required thermal bands from pickup to delivery.",
    ],
    idealFor: [
      "Pharmaceutical and healthcare manufacturers and distributors",
      "Fresh produce, dairy, seafood, and frozen food exporters",
      "Temperature-sensitive specialty chemicals and lab materials",
      "Importers requiring international air or ocean reefer cargo",
    ],
    seoTitle: "Cold Chain Logistics Services in India | LSL Logistics",
    seoDescription:
      "Temperature-controlled cold chain logistics in India & Delhi NCR. Refrigerated transport, reefer coordination, cold storage and monitoring for pharma & food.",
    image:
      "https://readdy.ai/api/search-image?query=Modern%20refrigerated%20warehouse%20interior%20with%20cold%20storage%20racks%20and%20temperature%20controlled%20environment%2C%20clean%20food%20and%20pharmaceutical%20logistics%2C%20professional%20industrial%20photography%2C%20cool%20blue%20lighting%2C%20premium%20corporate&width=1200&height=800&seq=lsl-cold-1&orientation=landscape",
    alt: "Temperature-controlled cold storage facility for pharmaceutical and food cold chain logistics",
    features: [
      "Refrigerated transport",
      "Temperature-controlled storage",
      "Cold chain monitoring",
      "Perishable and pharmaceutical handling",
      "Reefer equipment coordination",
      "Cold chain compliance",
    ],
    benefits: [
      { label: "Temperature integrity", icon: "ri-thermometer-line" },
      { label: "Sensitive product handling", icon: "ri-shield-check-line" },
      { label: "End-to-end monitoring", icon: "ri-eye-line" },
    ],
    faqs: [
      {
        question: "What products require cold chain logistics services?",
        answer:
          "Cold chain logistics is essential for pharmaceuticals, vaccines, diagnostics, fresh agricultural produce, dairy, meat, seafood, frozen foods, and temperature-sensitive industrial chemicals.",
      },
      {
        question: "Does LSL Logistics support both domestic and international cold chain shipping?",
        answer:
          "Yes. We coordinate refrigerated domestic road transport and cold storage as well as international temperature-controlled air cargo and ocean reefer container movements.",
      },
      {
        question: "How do you reduce risks during customs clearance for perishable cargo?",
        answer:
          "Pre-shipment documentation review and proactive customs preparation help minimize holding times at ports and airports so temperature-sensitive cargo moves swiftly to controlled storage or final delivery.",
        link: { to: "/services/air-freight-forwarding", label: "Combine with Air Freight Forwarding" },
      },
    ],
    relatedSlugs: [
      "air-freight-forwarding",
      "ocean-freight-forwarding",
      "warehousing-distribution",
      "custom-clearance",
    ],
  },
  {
    slug: "custom-clearance",
    name: "Custom Clearance",
    navLabel: "Custom Clearance",
    icon: "ri-file-shield-2-line",
    short: "Professional customs documentation and clearance support for smooth cargo movement.",
    tagline: "Smooth clearance, zero delays.",
    overviewHeading: "Import & Export Custom Clearance Services in Delhi NCR & India",
    description:
      "Navigating import and export regulations requires accuracy and proactive preparation. LSL Logistics provides structured custom clearance support in Delhi NCR and major Indian ports and airports — managing documentation verification, HS tariff classification, duty coordination, and regulatory compliance to help prevent costly demurrage and border delays.",
    detailedContent: [
      "Whether clearing urgent air cargo arrivals, commercial ocean containers, or specialized project imports, our team works closely with shippers and consignees before cargo arrives so commercial invoices, packing lists, certificates, and declarations are complete and compliant.",
      "By integrating custom clearance directly with our freight forwarding and inland transport teams, your cargo transitions smoothly from port release to warehouse or doorstep delivery.",
    ],
    idealFor: [
      "Importers clearing commercial sea and air shipments into India",
      "Exporters preparing shipping bills and regulatory documentation",
      "Delhi NCR businesses shipping via air cargo complexes and ICDs",
      "First-time international traders needing structured compliance guidance",
    ],
    seoTitle: "Custom Clearance in Delhi NCR & India | LSL Logistics",
    seoDescription:
      "Reliable import and export custom clearance services in Delhi NCR & India by LSL Logistics. Accurate HS classification, documentation and smooth port release.",
    image:
      "https://readdy.ai/api/search-image?query=Customs%20clearance%20documents%20and%20stamped%20export%20papers%20on%20a%20professional%20desk%20with%20a%20laptop%20and%20world%20clock%2C%20port%20and%20shipping%20paperwork%20concept%2C%20clean%20corporate%20photography%2C%20organized%2C%20sharp%20detail&width=1200&height=800&seq=lsl-customs-1&orientation=landscape",
    alt: "Import and export customs clearance paperwork and shipping documentation organized on a desk",
    features: [
      "Import and export clearance",
      "Documentation management",
      "Tariff classification",
      "Licensing and compliance",
      "Duty and tax coordination",
      "Regulatory advisory",
    ],
    benefits: [
      { label: "Compliance expertise", icon: "ri-verified-badge-line" },
      { label: "Reduced delays", icon: "ri-time-line" },
      { label: "Documentation support", icon: "ri-file-list-3-line" },
    ],
    faqs: [
      {
        question: "What documents are needed for import and export customs clearance in India?",
        answer:
          "Core documents typically include the Commercial Invoice, Packing List, Bill of Lading or Air Waybill, IEC (Importer-Exporter Code) details, HS tariff code classification, Certificate of Origin where applicable, and any product-specific regulatory certificates.",
      },
      {
        question: "How can businesses avoid customs clearance delays and demurrage?",
        answer:
          "Submitting accurate invoices, verifying HS codes before dispatch, confirming licensing requirements in advance, and coordinating pre-arrival filing with your logistics partner significantly reduce port holding delays.",
      },
      {
        question: "Do you handle custom clearance for both air and ocean cargo?",
        answer:
          "Yes. LSL Logistics coordinates import and export clearance for both international air cargo and FCL/LCL ocean shipments, and can pair clearance with inland road delivery.",
        link: { to: "/services/ocean-freight-forwarding", label: "Explore Ocean Freight Forwarding" },
      },
    ],
    relatedSlugs: [
      "ocean-freight-forwarding",
      "air-freight-forwarding",
      "door-to-door-logistics",
      "value-added-services",
    ],
  },
  {
    slug: "air-charter-services",
    name: "Air Charter Services",
    navLabel: "Air Charter Services",
    icon: "ri-plane-line",
    short: "Specialized air charter solutions for urgent, oversized or critical cargo requirements.",
    tagline: "Mission-critical capacity when you need it.",
    overviewHeading: "Dedicated Cargo Air Charter Services from India",
    description:
      "When standard commercial airline schedules or cargo hold dimensions cannot accommodate your shipment, LSL Logistics arranges dedicated air charter solutions — including full aircraft charters and blocked-space capacity — for emergency, oversized, heavy, and mission-critical freight.",
    detailedContent: [
      "Our charter specialists evaluate cargo weight, out-of-gauge dimensions, routing restrictions, and airport handling capabilities to match the right freighter aircraft to your exact operational timeline.",
      "From time-critical industrial shutdown spares and relief cargo to heavy project equipment moving out of Delhi or international airports, we coordinate every ground handling, loading, customs, and routing detail.",
    ],
    idealFor: [
      "Emergency plant-down and aircraft-on-ground (AOG) shipments",
      "Oversized and heavy project machinery exceeding standard holds",
      "High-priority international consignments on strict deadlines",
      "Remote or specialized routing not served by scheduled freighters",
    ],
    seoTitle: "Air Charter Cargo Services in India | LSL Logistics",
    seoDescription:
      "Specialized cargo air charter services in India & Delhi NCR by LSL Logistics. Full aircraft charters and blocked space for urgent, heavy and oversized cargo.",
    image:
      "https://readdy.ai/api/search-image?query=Large%20cargo%20aircraft%20on%20runway%20being%20prepared%20for%20a%20specialized%20charter%20flight%2C%20cargo%20door%20open%2C%20ground%20support%20vehicles%2C%20professional%20aviation%20photography%2C%20clear%20sky%2C%20dramatic%20premium%20tone&width=1200&height=800&seq=lsl-charter-1&orientation=landscape",
    alt: "Dedicated cargo charter aircraft on an airport apron with open freight bay and ground loaders",
    features: [
      "Full charter and blocked space",
      "Oversized and heavy cargo",
      "Urgent and critical shipments",
      "Aircraft selection and advisory",
      "Dedicated ground handling",
      "Flexible routing",
    ],
    benefits: [
      { label: "Priority capacity", icon: "ri-rocket-2-line" },
      { label: "Oversized cargo support", icon: "ri-expand-height-line" },
      { label: "Custom routing", icon: "ri-route-line" },
    ],
    faqs: [
      {
        question: "When should a company book a cargo air charter instead of standard air freight?",
        answer:
          "An air charter is ideal when cargo is too large or heavy for commercial belly or scheduled freighter capacity, when flight departure timing cannot wait for regular schedules, or when direct routing to a specific airport is essential.",
      },
      {
        question: "What is the difference between a full charter and blocked space?",
        answer:
          "A full charter reserves the entire freighter aircraft exclusively for your shipment and route. Blocked space secures a guaranteed portion of capacity on a scheduled or chartered cargo flight for large urgent consignments.",
      },
      {
        question: "Does LSL Logistics arrange ground handling and customs for charter cargo?",
        answer:
          "Yes. We coordinate airport ground equipment, specialized loading supervision, customs clearance, and dedicated origin/destination road transport.",
        link: { to: "/services/custom-clearance", label: "See Custom Clearance Services" },
      },
    ],
    relatedSlugs: [
      "air-freight-forwarding",
      "custom-clearance",
      "road-freight",
      "door-to-door-logistics",
    ],
  },
  {
    slug: "warehousing-distribution",
    name: "Warehousing & Distribution",
    navLabel: "Warehousing & Distribution",
    icon: "ri-archive-line",
    short: "Secure storage, inventory handling and organized distribution solutions.",
    tagline: "Storage, inventory and distribution, resolved.",
    overviewHeading: "Warehousing & Distribution Services in India & Delhi NCR",
    description:
      "LSL Logistics provides organized warehousing, inventory handling, order picking, packing, and regional distribution services that bridge the gap between production, import arrival, and customer delivery across Delhi NCR and India.",
    detailedContent: [
      "Accurate storage and timely fulfillment reduce stockouts, minimize handling damage, and shorten delivery cycles for manufacturers, wholesale traders, and e-commerce businesses. Our facilities support short-term transit staging as well as structured recurring inventory distribution.",
      "Paired seamlessly with our road freight, courier, and value-added packaging teams, your inventory stays visible, organized, and ready to dispatch on demand.",
    ],
    idealFor: [
      "Importers staging cleared commercial inventory near Delhi NCR",
      "Manufacturers managing regional distribution hubs across India",
      "E-commerce sellers needing organized picking, packing, and fulfillment",
      "Exporters consolidating multi-batch cargo prior to port dispatch",
    ],
    seoTitle: "Warehousing & Distribution in India | LSL Logistics",
    seoDescription:
      "Secure commercial warehousing, inventory handling, order picking, packing and organized distribution services in India & Delhi NCR by LSL Logistics.",
    image:
      "https://readdy.ai/api/search-image?query=Modern%20automated%20distribution%20warehouse%20with%20high%20racks%20and%20order%20picking%20area%2C%20workers%20with%20scanners%2C%20bright%20clean%20industrial%20floor%2C%20professional%20logistics%20photography%2C%20sharp%20detail&width=1200&height=800&seq=lsl-warehouse-1&orientation=landscape",
    alt: "Organized commercial distribution warehouse with high-bay pallet racks and inventory handling",
    features: [
      "Secure storage facilities",
      "Inventory management",
      "Picking, packing and labeling",
      "Distribution coordination",
      "Stock reporting",
      "Fulfilment support",
    ],
    benefits: [
      { label: "Secure storage", icon: "ri-lock-2-line" },
      { label: "Inventory control", icon: "ri-scan-line" },
      { label: "Efficient distribution", icon: "ri-box-3-line" },
    ],
    faqs: [
      {
        question: "What services are included in LSL Logistics warehousing and distribution?",
        answer:
          "Our services cover secure commercial storage, inbound receiving, inventory tracking and reporting, order picking, packing, labeling, and coordinated outbound distribution.",
      },
      {
        question: "Can businesses use warehousing for short-term import or export staging?",
        answer:
          "Yes. Importers and exporters frequently use our warehousing support to hold cleared cargo, deconsolidate containers, or assemble multi-supplier export loads prior to dispatch.",
      },
      {
        question: "Do you integrate warehousing with last-mile delivery?",
        answer:
          "Yes. Outbound orders move directly into our Road Freight, Courier Services, or Door-to-Door Logistics network for complete fulfillment.",
        link: { to: "/services/road-freight", label: "Explore Road Freight Services" },
      },
    ],
    relatedSlugs: [
      "value-added-services",
      "road-freight",
      "cold-chain-logistics",
      "door-to-door-logistics",
    ],
  },
  {
    slug: "courier-services",
    name: "Courier Services",
    navLabel: "Courier Services",
    icon: "ri-motorbike-line",
    short: "Reliable courier solutions for documents, parcels and time-sensitive deliveries.",
    tagline: "Documents and parcels, delivered right.",
    overviewHeading: "Business & Express Courier Services in Delhi NCR & India",
    description:
      "LSL Logistics delivers time-sensitive commercial documents, samples, and parcels with dependable scheduled routes, careful last-mile handling, and proof of delivery across Delhi NCR, domestic cities, and international corridors.",
    detailedContent: [
      "From original export bills of lading, customs paperwork, and corporate contracts to urgent product samples and e-commerce parcels, our courier operations prioritize punctual dispatch and reliable recipient handover.",
      "With AWB tracking visibility and responsive coordination from our New Delhi desk, businesses can send small-format consignments with the same accountability they expect for freight shipments.",
    ],
    idealFor: [
      "Corporate offices sending time-critical contracts and trade documents",
      "Exporters dispatching commercial product samples to buyers",
      "E-commerce and retail businesses needing dependable parcel delivery",
      "Local Delhi NCR and pan-India express B2B parcel movement",
    ],
    seoTitle: "Express & Business Courier in India | LSL Logistics",
    seoDescription:
      "Reliable commercial courier services for documents, samples and parcels across Delhi NCR and India. Express routes, AWB tracking and proof of delivery.",
    image:
      "https://readdy.ai/api/search-image?query=Courier%20delivery%20person%20on%20a%20delivery%20scooter%20with%20parcel%20bags%20riding%20through%20a%20city%20street%2C%20professional%20delivery%20service%20photography%2C%20motion%2C%20clean%20urban%20background%2C%20sharp%20detail&width=1200&height=800&seq=lsl-courier-1&orientation=landscape",
    alt: "Express courier delivering commercial parcels and documents across a city route",
    features: [
      "Document and parcel delivery",
      "Time-sensitive shipments",
      "Scheduled and express routes",
      "Last-mile delivery",
      "Proof of delivery",
      "Local and regional coverage",
    ],
    benefits: [
      { label: "Fast last-mile delivery", icon: "ri-timer-line" },
      { label: "Proof of delivery", icon: "ri-file-check-line" },
      { label: "City and regional reach", icon: "ri-map-pin-2-line" },
    ],
    faqs: [
      {
        question: "What items can be sent through LSL Logistics courier services?",
        answer:
          "We handle commercial documents, shipping paperwork, product samples, business parcels, and time-sensitive small packages across local, domestic, and regional networks.",
      },
      {
        question: "Do courier shipments include tracking and proof of delivery?",
        answer:
          "Yes. Shipments are assigned a tracking reference with milestone updates and proof-of-delivery confirmation upon handover.",
        link: { to: "/track-order", label: "Check AWB Shipment Tracking" },
      },
      {
        question: "When should I book Courier Services vs Air Freight Forwarding?",
        answer:
          "Courier services are ideal for documents, samples, and smaller parcels requiring swift door-to-door handover, whereas Air Freight Forwarding is built for heavier palletized or bulk commercial cargo.",
      },
    ],
    relatedSlugs: [
      "door-to-door-logistics",
      "air-freight-forwarding",
      "warehousing-distribution",
      "road-freight",
    ],
  },
  {
    slug: "door-to-door-logistics",
    name: "Door-to-Door Logistics",
    navLabel: "Door-to-Door Logistics",
    icon: "ri-home-3-line",
    short: "Complete logistics management from pickup location to final destination.",
    tagline: "One partner. From pickup to doorstep.",
    overviewHeading: "End-to-End Door-to-Door Logistics Services in India & Globally",
    description:
      "Door-to-door logistics unites every stage of domestic and international shipping under one accountable coordinator. LSL Logistics manages origin pickup, multimodal transportation, customs clearance, documentation, warehousing where needed, and final-mile delivery straight to the consignee's address.",
    detailedContent: [
      "Coordinating separate truckers, freight forwarders, customs agents, and destination carriers often leads to communication gaps and avoidable transit delays. With LSL Logistics acting as your single point of contact from New Delhi, you get streamlined pricing, unified scheduling, and transparent AWB tracking across the full route.",
      "Designed for importers, exporters, manufacturers, and growing e-commerce brands, our door-to-door cargo delivery simplifies complex cross-border and domestic movements.",
    ],
    idealFor: [
      "Businesses wanting one accountable logistics partner end to end",
      "Importers and exporters simplifying cross-border shipping handoffs",
      "Companies without dedicated in-house freight operations teams",
      "Domestic and international B2B cargo requiring seamless final delivery",
    ],
    seoTitle: "Door-to-Door Logistics Services in India | LSL Logistics",
    seoDescription:
      "Complete door-to-door logistics services in India & global markets by LSL Logistics. Single-partner pickup, multimodal transit, customs and final delivery.",
    image:
      "https://readdy.ai/api/search-image?query=End-to-end%20door%20to%20door%20delivery%20concept%20showing%20a%20warehouse%20truck%20and%20courier%20moving%20cargo%20from%20a%20business%20to%20a%20home%20doorstep%2C%20professional%20logistics%20photography%2C%20clean%20city%20setting%2C%20sharp%20detail&width=1200&height=800&seq=lsl-d2d-1&orientation=landscape",
    alt: "Integrated door-to-door cargo logistics moving shipments from warehouse pickup to final destination",
    features: [
      "Single point of contact",
      "Pickup to delivery management",
      "Multi-modal coordination",
      "Customs and documentation",
      "Final mile delivery",
      "End-to-end visibility",
    ],
    benefits: [
      { label: "One accountable partner", icon: "ri-team-line" },
      { label: "Simplified management", icon: "ri-list-check" },
      { label: "Full journey visibility", icon: "ri-eye-2-line" },
    ],
    faqs: [
      {
        question: "What does door-to-door logistics include?",
        answer:
          "Door-to-door logistics covers the entire shipping journey — origin cargo pickup, export/domestic haulage, main ocean/air/road/rail transit, customs clearance and documentation, and final-mile delivery to the recipient's doorstep.",
      },
      {
        question: "Is door-to-door delivery available for both domestic and international shipments?",
        answer:
          "Yes. LSL Logistics coordinates door-to-door freight solutions across Delhi NCR and pan-India routes as well as international import and export trade lanes.",
      },
      {
        question: "How do I get a quote for a door-to-door shipment?",
        answer:
          "Share your pickup city, destination, cargo type, weight, and preferred timeline using the service booking form on this page or our Contact Us page, and our team will prepare a tailored proposal.",
        link: { to: "/contact", label: "Request a tailored logistics quote" },
      },
    ],
    relatedSlugs: [
      "ocean-freight-forwarding",
      "air-freight-forwarding",
      "custom-clearance",
      "courier-services",
    ],
  },
];

export const servicesNav = services.map((s) => ({
  slug: s.slug,
  label: s.navLabel,
}));