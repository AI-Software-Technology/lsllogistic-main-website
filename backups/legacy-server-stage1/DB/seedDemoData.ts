import type { Db } from "mongodb";
import { ensureCounterFloor } from "./counters.ts";

interface SeedEnquiry {
  enquiryId: string;
  source: "service_page" | "contact_quote" | "home_quote";
  customerName: string;
  companyName: string;
  email: string;
  phone: string;
  serviceSlug: string;
  serviceName: string;
  origin: string;
  destination: string;
  cargoType: string;
  details: Record<string, string>;
  message: string;
  submittedAt: string;
  submittedEpoch: number;
  status: "New" | "Under Review" | "Accepted" | "Rejected";
  orderId?: string;
  adminNotes: string;
  rejectionReason: string;
  isTestData: true;
}

interface SeedEvent {
  label: string;
  when: string;
  note: string;
  location?: string;
  eventEpoch: number;
}

interface SeedOrder {
  orderId: string;
  enquiryId: string;
  awbNumber: string;
  awbNumberNormalized: string;
  customerName: string;
  companyName: string;
  email: string;
  phone: string;
  serviceSlug: string;
  serviceName: string;
  status: string;
  shipmentType: string;
  shipmentDate: string;
  origin: string;
  destination: string;
  currentLocation: string;
  estimatedDelivery: string;
  lastUpdated: string;
  lastUpdatedEpoch: number;
  cargoType: string;
  weight: string;
  packageDetails: string;
  notes: string;
  isTestData: true;
  events: SeedEvent[];
}

function formatDateTime(d: Date): string {
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildStage(
  baseTime: Date,
  daysAgo: number,
  hour: number,
  min: number,
  label: string,
  note: string,
  location?: string
): SeedEvent {
  const d = new Date(baseTime.getTime());
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, min, 0, 0);
  return {
    label,
    when: `${formatDateTime(d)}, IST`,
    note,
    location,
    eventEpoch: d.getTime(),
  };
}

function buildSeedPayload(): { enquiries: SeedEnquiry[]; orders: SeedOrder[] } {
  const now = new Date();
  const s = (daysAgo: number, h: number, m: number, label: string, note: string, loc?: string) =>
    buildStage(now, daysAgo, h, m, label, note, loc);

  const enquiries: SeedEnquiry[] = [
    {
      enquiryId: "ENQ20260001",
      source: "service_page",
      customerName: "Rohit Sharma",
      companyName: "Sharma Textiles Pvt. Ltd.",
      email: "rohit@sharmatex.com",
      phone: "+91 98200 12001",
      serviceSlug: "ocean-freight-forwarding",
      serviceName: "Ocean Freight Forwarding",
      origin: "Port of Mundra, India",
      destination: "Port of Jebel Ali, UAE",
      cargoType: "Garments & Textiles",
      details: {
        mode: "FCL (Full Container Load)",
        containerType: "40ft High Cube",
        numContainers: "3",
        weight: "12,000 kg",
        dimensions: "5.8m x 2.3m x 2.3m",
        shipmentDate: "02 Sep 2026",
      },
      message: "Need a reliable monthly FCL service to Jebel Ali. Quotation requested for a 12-month contract.",
      submittedAt: s(2, 9, 10, "Order Received", "Submitted").when,
      submittedEpoch: now.getTime() - 2 * 86400000,
      status: "Accepted",
      orderId: "LSL202600123",
      adminNotes: "Vendor verified. Contract rate approved by finance.",
      rejectionReason: "",
      isTestData: true,
    },
    {
      enquiryId: "ENQ20260002",
      source: "service_page",
      customerName: "Ananya Iyer",
      companyName: "Iyer Electronics",
      email: "ananya@iyerelec.in",
      phone: "+91 99870 22441",
      serviceSlug: "air-freight-forwarding",
      serviceName: "Air Freight Forwarding",
      origin: "IGI Airport, Delhi",
      destination: "Narita Airport, Tokyo",
      cargoType: "Electronics & Components",
      details: {
        airportOfOrigin: "IGI Airport, Delhi",
        destAirport: "Narita Airport, Tokyo",
        weight: "850 kg",
        numPackages: "12",
        dimensions: "1.2m x 0.8m x 0.6m",
        shipmentDate: "04 Sep 2026",
      },
      message: "Urgent consignment of circuit boards. Need consolidation with a confirmed uplift this week.",
      submittedAt: s(1, 11, 5, "Order Received", "Submitted").when,
      submittedEpoch: now.getTime() - 1 * 86400000,
      status: "Accepted",
      orderId: "LSL202600108",
      adminNotes: "Space blocked on IGI-DEL-NRT flight.",
      rejectionReason: "",
      isTestData: true,
    },
    {
      enquiryId: "ENQ20260003",
      source: "service_page",
      customerName: "Vikram Mehta",
      companyName: "Mehta Auto Parts",
      email: "vikram@mehtaauto.com",
      phone: "+91 90040 51226",
      serviceSlug: "road-freight",
      serviceName: "Road Freight",
      origin: "Andheri, Mumbai",
      destination: "Bhosari, Pune",
      cargoType: "Automotive Components",
      details: {
        pickup: "Andheri, Mumbai",
        delivery: "Bhosari, Pune",
        vehicleType: "20ft Truck",
        weight: "6,500 kg",
        numPackages: "24",
        shipmentDate: "20 Aug 2026",
      },
      message: "Recurring weekly FTL between Mumbai and Pune plant.",
      submittedAt: s(15, 8, 0, "Order Received", "Submitted").when,
      submittedEpoch: now.getTime() - 15 * 86400000,
      status: "Accepted",
      orderId: "LSL202600111",
      adminNotes: "Regular lane — assigned dedicated fleet.",
      rejectionReason: "",
      isTestData: true,
    },
    {
      enquiryId: "ENQ20260004",
      source: "service_page",
      customerName: "Priya Nair",
      companyName: "Nair Pharma Distribution",
      email: "priya@nairpharma.com",
      phone: "+91 98111 90960",
      serviceSlug: "custom-clearance",
      serviceName: "Custom Clearance",
      origin: "Chennai Port, India",
      destination: "Singapore",
      cargoType: "Pharmaceutical Exports",
      details: {
        direction: "Export",
        port: "Chennai Port, India",
        cargoType: "Pharmaceutical Exports",
        countryOfOrigin: "India",
        destCountry: "Singapore",
        docRequirements: "Certificate of Origin, COPP, Lab test reports.",
      },
      message: "Export clearance for a pharmaceutical batch. Documentation guidance needed.",
      submittedAt: s(6, 9, 0, "Order Received", "Submitted").when,
      submittedEpoch: now.getTime() - 6 * 86400000,
      status: "Accepted",
      orderId: "LSL202600101",
      adminNotes: "Customs inspection ongoing; additional docs requested.",
      rejectionReason: "",
      isTestData: true,
    },
    {
      enquiryId: "ENQ20260005",
      source: "service_page",
      customerName: "Sandeep Rao",
      companyName: "Rao Cold Storage",
      email: "sandeep@raocold.com",
      phone: "+91 99530 18115",
      serviceSlug: "cold-chain-logistics",
      serviceName: "Cold Chain Logistics",
      origin: "Hyderabad, India",
      destination: "Bengaluru, India",
      cargoType: "Pharmaceuticals (Insulin)",
      details: {
        productType: "Pharmaceuticals (Insulin)",
        temperature: "2-8 C",
        storage: "Reefer Vehicle",
        shipmentDate: "",
      },
      message: "Temperature-sensitive insulin transport. Need end-to-end cold chain assurance.",
      submittedAt: s(5, 14, 20, "Order Received", "Submitted").when,
      submittedEpoch: now.getTime() - 5 * 86400000,
      status: "Rejected",
      adminNotes: "",
      rejectionReason: "Route currently outside our certified cold chain network. Please re-submit for a later date or use a partner lane.",
      isTestData: true,
    },
    {
      enquiryId: "ENQ20260006",
      source: "service_page",
      customerName: "Neha Kapoor",
      companyName: "Kapoor Retail",
      email: "neha@kapoorretail.in",
      phone: "+91 92211 30042",
      serviceSlug: "courier-services",
      serviceName: "Courier Services",
      origin: "Sector 44, Gurugram",
      destination: "Bandra, Mumbai",
      cargoType: "Documents",
      details: {
        pickupAddress: "Sector 44, Gurugram",
        deliveryAddress: "Bandra, Mumbai",
        cargoType: "Document",
        weight: "2 kg",
        numPackages: "1",
        shipmentDate: "05 Sep 2026",
      },
      message: "Express document delivery required by tomorrow morning for a tender submission.",
      submittedAt: s(0, 8, 45, "Order Received", "Submitted").when,
      submittedEpoch: now.getTime() - 0.2 * 86400000,
      status: "New",
      adminNotes: "",
      rejectionReason: "",
      isTestData: true,
    },
    {
      enquiryId: "ENQ20260007",
      source: "service_page",
      customerName: "Arjun Malhotra",
      companyName: "Malhotra Aviation Parts",
      email: "arjun@malhotraav.com",
      phone: "+91 99002 73410",
      serviceSlug: "air-charter-services",
      serviceName: "Air Charter Services",
      origin: "Delhi, India",
      destination: "Riyadh, Saudi Arabia",
      cargoType: "Aircraft Spares",
      details: {
        cargoType: "Aircraft Spares",
        weight: "4,800 kg",
        dimensions: "6m x 2.4m x 2.4m",
        shipmentDate: "07 Sep 2026",
        urgency: "AOG (Aircraft on Ground) — parts are critical to a grounded aircraft.",
      },
      message: "Need charter capacity urgently for oversized compressor spares.",
      submittedAt: s(1, 16, 30, "Order Received", "Submitted").when,
      submittedEpoch: now.getTime() - 1.5 * 86400000,
      status: "New",
      adminNotes: "",
      rejectionReason: "",
      isTestData: true,
    },
    {
      enquiryId: "ENQ20260008",
      source: "service_page",
      customerName: "Divya Menon",
      companyName: "Menon FMCG",
      email: "divya@menonfmcg.com",
      phone: "+91 98920 45560",
      serviceSlug: "warehousing-distribution",
      serviceName: "Warehousing & Distribution",
      origin: "Bhiwandi, Maharashtra",
      destination: "Multiple outlets, Mumbai",
      cargoType: "FMCG Products",
      details: {
        storageLocation: "Bhiwandi, Maharashtra",
        productType: "FMCG Products",
        storageCapacity: "5,000 sq ft",
        quantity: "1,200 units",
        duration: "3 months",
        distribution: "Daily dispatch to 40 retail outlets across Mumbai.",
      },
      message: "Seeking bonded and non-bonded warehousing with daily distribution.",
      submittedAt: s(3, 10, 15, "Order Received", "Submitted").when,
      submittedEpoch: now.getTime() - 3 * 86400000,
      status: "Under Review",
      adminNotes: "",
      rejectionReason: "",
      isTestData: true,
    },
    {
      enquiryId: "ENQ20260009",
      source: "service_page",
      customerName: "Kunal Shah",
      companyName: "Shah Interiors",
      email: "kunal@shahinteriors.com",
      phone: "+91 90250 61780",
      serviceSlug: "door-to-door-logistics",
      serviceName: "Door-to-Door Logistics",
      origin: "GIDC, Ahmedabad",
      destination: "Riyadh, Saudi Arabia",
      cargoType: "Home Furniture",
      details: {
        pickupAddress: "GIDC, Ahmedabad",
        deliveryAddress: "Riyadh, Saudi Arabia",
        cargoType: "Home Furniture",
        weight: "9,800 kg",
        packageDetails: "8 pallets + 12 crates",
        shipmentDate: "10 Sep 2026",
      },
      message: "Full door-to-door for a hotel fit-out — pickup to house in Riyadh.",
      submittedAt: s(1, 12, 40, "Order Received", "Submitted").when,
      submittedEpoch: now.getTime() - 1.2 * 86400000,
      status: "New",
      adminNotes: "",
      rejectionReason: "",
      isTestData: true,
    },
    {
      enquiryId: "ENQ20260010",
      source: "service_page",
      customerName: "Rahul Tripathi",
      companyName: "Tripathi Cements",
      email: "rahul@tripathicements.com",
      phone: "+91 97110 28871",
      serviceSlug: "rail-freight",
      serviceName: "Rail Freight",
      origin: "Nagpur, India",
      destination: "New Delhi, India",
      cargoType: "Cement (Bulk)",
      details: {
        cargoType: "Cement (Bulk)",
        weight: "48,000 kg",
        containerReq: "Box Wagon",
        shipmentDate: "",
      },
      message: "Monthly bulk cement movement by rail. Need reliable schedule.",
      submittedAt: s(4, 11, 25, "Order Received", "Submitted").when,
      submittedEpoch: now.getTime() - 4 * 86400000,
      status: "Under Review",
      adminNotes: "",
      rejectionReason: "",
      isTestData: true,
    },
    {
      enquiryId: "ENQ20260011",
      source: "service_page",
      customerName: "Gayatri Deshmukh",
      companyName: "Deshmukh Agro Exports",
      email: "gayatri@deshmukhagro.com",
      phone: "+91 98901 44552",
      serviceSlug: "ocean-freight-forwarding",
      serviceName: "Ocean Freight Forwarding",
      origin: "Port of Nhava Sheva, India",
      destination: "Port of Rotterdam, Netherlands",
      cargoType: "Agricultural Products",
      details: {
        mode: "FCL (Full Container Load)",
        containerType: "20ft Reefer",
        numContainers: "2",
        weight: "24,000 kg",
        dimensions: "5.4m x 2.2m x 2.2m",
        shipmentDate: "12 Sep 2026",
      },
      message: "Reefer FCL for perishable agri-products to Rotterdam. Temperature 4 C.",
      submittedAt: s(2, 13, 5, "Order Received", "Submitted").when,
      submittedEpoch: now.getTime() - 2.5 * 86400000,
      status: "Accepted",
      adminNotes: "",
      rejectionReason: "",
      isTestData: true,
    },
  ];

  const orders: SeedOrder[] = [
    {
      orderId: "LSL202600123",
      enquiryId: "ENQ20260001",
      awbNumber: "7745123390",
      awbNumberNormalized: "7745123390",
      customerName: "Rohit Sharma",
      companyName: "Sharma Textiles Pvt. Ltd.",
      email: "rohit@sharmatex.com",
      phone: "+91 98200 12001",
      serviceSlug: "ocean-freight-forwarding",
      serviceName: "Ocean Freight Forwarding",
      status: "In Transit",
      shipmentType: "Ocean Freight • FCL",
      shipmentDate: "02 Sep 2026",
      origin: "Mundra, India",
      destination: "Jebel Ali, UAE",
      currentLocation: "Arabian Sea",
      estimatedDelivery: "18 Sep 2026",
      lastUpdated: "04 Sep 2026, 10:24 IST",
      lastUpdatedEpoch: now.getTime() - 0.8 * 86400000,
      cargoType: "Garments & Textiles",
      weight: "12,000 kg",
      packageDetails: "3x 40ft High Cube Containers",
      notes: "Monthly FCL contract route.",
      isTestData: true,
      events: [
        s(2, 9, 10, "Order Received", "Shipment request registered with Order ID LSL202600123.", "Mundra, India"),
        s(2, 12, 45, "Shipment Confirmed", "Booking confirmed and documentation initiated.", "Mundra, India"),
        s(1, 8, 30, "Pickup Completed", "Container picked up and moved to Port of Mundra.", "Port of Mundra, India"),
        s(1, 22, 15, "In Transit", "Vessel departed Port of Mundra bound for Jebel Ali.", "Arabian Sea"),
      ],
    },
    {
      orderId: "LSL202600111",
      enquiryId: "ENQ20260003",
      awbNumber: "7745123517",
      awbNumberNormalized: "7745123517",
      customerName: "Vikram Mehta",
      companyName: "Mehta Auto Parts",
      email: "vikram@mehtaauto.com",
      phone: "+91 90040 51226",
      serviceSlug: "road-freight",
      serviceName: "Road Freight",
      status: "Delivered",
      shipmentType: "Road Freight",
      shipmentDate: "20 Aug 2026",
      origin: "Mumbai, India",
      destination: "Pune, India",
      currentLocation: "Pune, India",
      estimatedDelivery: "22 Aug 2026",
      lastUpdated: "22 Aug 2026, 17:42 IST",
      lastUpdatedEpoch: now.getTime() - 13 * 86400000,
      cargoType: "Automotive Components",
      weight: "6,500 kg",
      packageDetails: "20ft Truck",
      notes: "Weekly FTL lane.",
      isTestData: true,
      events: [
        s(15, 8, 0, "Order Received", "Shipment request registered with Order ID LSL202600111.", "Mumbai, India"),
        s(15, 10, 15, "Shipment Confirmed", "Booking confirmed and vehicle assigned.", "Mumbai, India"),
        s(15, 14, 20, "Pickup Completed", "Cargo picked up from shipper.", "Mumbai, India"),
        s(14, 6, 5, "In Transit", "Truck departed Mumbai bound for Pune.", "Mumbai-Pune Expressway"),
        s(14, 20, 10, "Arrived at Hub", "Shipment reached Pune hub.", "Pune, India"),
        s(13, 9, 30, "Out for Delivery", "Shipment loaded on final delivery vehicle.", "Pune, India"),
        s(13, 15, 45, "Delivered", "Delivery completed and POD received.", "Pune, India"),
      ],
    },
    {
      orderId: "LSL202600108",
      enquiryId: "ENQ20260002",
      awbNumber: "7745123683",
      awbNumberNormalized: "7745123683",
      customerName: "Ananya Iyer",
      companyName: "Iyer Electronics",
      email: "ananya@iyerelec.in",
      phone: "+91 99870 22441",
      serviceSlug: "air-freight-forwarding",
      serviceName: "Air Freight Forwarding",
      status: "Order Received",
      shipmentType: "Air Freight",
      shipmentDate: "04 Sep 2026",
      origin: "Delhi, India",
      destination: "Dubai, UAE",
      currentLocation: "Delhi, India",
      estimatedDelivery: "06 Sep 2026",
      lastUpdated: "04 Sep 2026, 11:05 IST",
      lastUpdatedEpoch: now.getTime() - 0.5 * 86400000,
      cargoType: "Electronics & Components",
      weight: "850 kg",
      packageDetails: "12 packages",
      notes: "Consolidated uplift confirmed.",
      isTestData: true,
      events: [
        s(1, 11, 5, "Order Received", "Shipment request registered with Order ID LSL202600108.", "Delhi, India"),
      ],
    },
    {
      orderId: "LSL202600101",
      enquiryId: "ENQ20260004",
      awbNumber: "7745123729",
      awbNumberNormalized: "7745123729",
      customerName: "Priya Nair",
      companyName: "Nair Pharma Distribution",
      email: "priya@nairpharma.com",
      phone: "+91 98111 90960",
      serviceSlug: "custom-clearance",
      serviceName: "Custom Clearance",
      status: "Delayed",
      shipmentType: "Custom Clearance",
      shipmentDate: "29 Aug 2026",
      origin: "Chennai Port, India",
      destination: "Singapore",
      currentLocation: "Chennai Port, India",
      estimatedDelivery: "05 Sep 2026",
      lastUpdated: "03 Sep 2026, 16:20 IST",
      lastUpdatedEpoch: now.getTime() - 1 * 86400000,
      cargoType: "Pharmaceutical Exports",
      weight: "3,200 kg",
      packageDetails: "Palletised",
      notes: "Customs inspection in progress.",
      isTestData: true,
      events: [
        s(6, 9, 0, "Order Received", "Shipment request registered with Order ID LSL202600101.", "Chennai, India"),
        s(6, 13, 35, "Shipment Confirmed", "Booking confirmed and documentation initiated.", "Chennai, India"),
        s(5, 11, 10, "Pickup Completed", "Cargo moved to the port.", "Chennai Port, India"),
        s(2, 9, 40, "Customs Clearance", "Customs inspection in progress. Additional documentation requested.", "Chennai Port, India"),
      ],
    },
  ];

  return { enquiries, orders };
}

export async function seedDemoDataIfNeeded(db: Db): Promise<void> {
  const { enquiries, orders } = buildSeedPayload();
  const now = new Date();
  const year = now.getFullYear();

  const enquiriesCol = db.collection("enquiries");
  for (const enq of enquiries) {
    await enquiriesCol.updateOne(
      { enquiryId: enq.enquiryId },
      {
        $setOnInsert: {
          ...enq,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );
  }

  const ordersCol = db.collection("orders");
  const eventsCol = db.collection("shipment_events");

  for (const ord of orders) {
    const { events, ...orderDoc } = ord;
    const upsertResult = await ordersCol.updateOne(
      { orderId: orderDoc.orderId },
      {
        $setOnInsert: {
          ...orderDoc,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );

    if (upsertResult.upsertedCount > 0) {
      const existingEvents = await eventsCol.countDocuments({ orderId: orderDoc.orderId });
      if (existingEvents === 0 && events.length > 0) {
        await eventsCol.insertMany(
          events.map((ev) => ({
            orderId: orderDoc.orderId,
            awbNumber: orderDoc.awbNumber,
            awbNumberNormalized: orderDoc.awbNumberNormalized,
            label: ev.label,
            when: ev.when,
            note: ev.note,
            location: ev.location ?? "",
            updatedBy: "system:seed",
            eventEpoch: ev.eventEpoch,
            isTestData: true,
            createdAt: now,
          }))
        );
      }
    }
  }

  await ensureCounterFloor(db, `enquiry_${year}`, 11);
  await ensureCounterFloor(db, `order_${year}`, 123);
  await ensureCounterFloor(db, "awb_seq", 100);
}
