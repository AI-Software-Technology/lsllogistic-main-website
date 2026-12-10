export interface ServiceOption {
  slug: string;
  name: string;
}

export const SERVICE_OPTIONS: ServiceOption[] = [
  { slug: "ocean-freight-forwarding", name: "Ocean Freight Forwarding" },
  { slug: "air-freight-forwarding", name: "Air Freight Forwarding" },
  { slug: "road-freight", name: "Road Freight" },
  { slug: "rail-freight", name: "Rail Freight" },
  { slug: "value-added-services", name: "Value Added Services" },
  { slug: "cold-chain-logistics", name: "Cold Chain Logistics" },
  { slug: "custom-clearance", name: "Custom Clearance" },
  { slug: "air-charter-services", name: "Air Charter Services" },
  { slug: "warehousing-distribution", name: "Warehousing & Distribution" },
  { slug: "courier-services", name: "Courier Services" },
  { slug: "door-to-door-logistics", name: "Door-to-Door Logistics" },
];
