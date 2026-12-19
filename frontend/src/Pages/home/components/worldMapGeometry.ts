import { feature } from "topojson-client";
import worldAtlasData from "world-atlas/countries-110m.json";

type Position = [number, number] | number[];

interface PolygonGeometry {
  type: "Polygon";
  coordinates: Position[][];
}

interface MultiPolygonGeometry {
  type: "MultiPolygon";
  coordinates: Position[][][];
}

type LandGeometry = PolygonGeometry | MultiPolygonGeometry;

interface CountryFeature {
  id?: string | number;
  properties?: { name?: string };
  geometry: LandGeometry | null;
}

interface CountryFeatureCollection {
  features: CountryFeature[];
}

export const MAP_WIDTH = 1200;
export const MAP_HEIGHT = 560;

// Focused global corridor view spanning Europe/East Africa through Middle East,
// Russia, India (visual center), Southeast Asia, and Japan.
const LON_MIN = 12;
const LON_MAX = 154;
const LAT_MIN = -6;
const LAT_MAX = 68;

function millerY(latDeg: number): number {
  const rad = (latDeg * Math.PI) / 180;
  return 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * rad));
}

const MILLER_MAX = millerY(LAT_MAX);
const MILLER_MIN = millerY(LAT_MIN);

export function projectPoint(lon: number, lat: number): { x: number; y: number } {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * MAP_WIDTH;
  const clampedLat = Math.max(-80, Math.min(82, lat));
  const y = ((MILLER_MAX - millerY(clampedLat)) / (MILLER_MAX - MILLER_MIN)) * MAP_HEIGHT;
  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
  };
}

export interface TradeHub {
  id: string;
  countryId: string;
  name: string;
  primaryCity: string;
  gateway: string;
  corridorSummary: string;
  lon: number;
  lat: number;
  x: number;
  y: number;
  isOrigin?: boolean;
  labelDx: number;
  labelDy: number;
  labelAnchor: "start" | "middle" | "end";
  controlOffset?: { dx: number; dy: number };
  flightDurationSec?: number;
  flightPhaseOffset?: number;
}

export interface FlightRoute {
  id: string;
  to: TradeHub;
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  pathD: string;
  durationSec: number;
  phaseOffset: number;
}

export interface ProjectedCountry {
  id: string;
  name: string;
  d: string;
  role: "origin" | "destination" | "background";
  hubId?: string;
}

const RAW_HUBS: Array<Omit<TradeHub, "x" | "y">> = [
  {
    id: "india",
    countryId: "356",
    name: "India",
    primaryCity: "Origin Hub · HQ",
    gateway: "New Delhi HQ & Indian Ports",
    corridorSummary:
      "Primary dispatch hub connecting Indian exporters & importers to international markets",
    lon: 77.5,
    lat: 25.2,
    isOrigin: true,
    labelDx: 14,
    labelDy: 24,
    labelAnchor: "start",
  },
  {
    id: "uae",
    countryId: "784",
    name: "UAE",
    primaryCity: "Dubai & Jebel Ali",
    gateway: "Dubai & Jebel Ali",
    corridorSummary: "Express air freight, FCL/LCL sea freight & GCC hub distribution",
    lon: 55.27,
    lat: 24.85,
    labelDx: 12,
    labelDy: 20,
    labelAnchor: "start",
    controlOffset: { dx: 4, dy: 44 },
    flightDurationSec: 5.2,
    flightPhaseOffset: 0.05,
  },
  {
    id: "saudi-arabia",
    countryId: "682",
    name: "Saudi Arabia",
    primaryCity: "Riyadh & Jeddah",
    gateway: "Riyadh, Jeddah & Dammam",
    corridorSummary: "Air cargo, ocean freight & customs-cleared commercial delivery",
    lon: 46.68,
    lat: 24.2,
    labelDx: -12,
    labelDy: 22,
    labelAnchor: "end",
    controlOffset: { dx: -8, dy: 96 },
    flightDurationSec: 6.1,
    flightPhaseOffset: 0.34,
  },
  {
    id: "qatar",
    countryId: "634",
    name: "Qatar",
    primaryCity: "Doha & Hamad",
    gateway: "Doha & Hamad Port",
    corridorSummary: "Scheduled air cargo & direct ocean shipping corridors from India",
    lon: 51.53,
    lat: 25.29,
    labelDx: 10,
    labelDy: -12,
    labelAnchor: "start",
    controlOffset: { dx: 8, dy: -22 },
    flightDurationSec: 5.6,
    flightPhaseOffset: 0.62,
  },
  {
    id: "japan",
    countryId: "392",
    name: "Japan",
    primaryCity: "Tokyo & Osaka",
    gateway: "Tokyo, Yokohama & Osaka",
    corridorSummary: "Direct air freight & trans-Asian ocean corridors connecting India to Japan",
    lon: 139.69,
    lat: 35.68,
    labelDx: -14,
    labelDy: -14,
    labelAnchor: "end",
    controlOffset: { dx: -12, dy: -128 },
    flightDurationSec: 7.4,
    flightPhaseOffset: 0.14,
  },
  {
    id: "iraq",
    countryId: "368",
    name: "Iraq",
    primaryCity: "Baghdad & Basra",
    gateway: "Baghdad & Umm Qasr",
    corridorSummary: "Dedicated air cargo, project freight & port-to-door clearance",
    lon: 44.37,
    lat: 33.31,
    labelDx: 12,
    labelDy: -12,
    labelAnchor: "start",
    controlOffset: { dx: 18, dy: -56 },
    flightDurationSec: 6.0,
    flightPhaseOffset: 0.78,
  },
  {
    id: "russia",
    countryId: "643",
    name: "Russia",
    primaryCity: "Moscow Hub",
    gateway: "Moscow & Eurasian Gateways",
    corridorSummary: "Air cargo, multimodal rail-sea transit & customs coordination",
    lon: 37.62,
    lat: 55.76,
    labelDx: 14,
    labelDy: 4,
    labelAnchor: "start",
    controlOffset: { dx: 76, dy: -58 },
    flightDurationSec: 7.2,
    flightPhaseOffset: 0.48,
  },
  {
    id: "israel",
    countryId: "376",
    name: "Israel",
    primaryCity: "Tel Aviv & Haifa",
    gateway: "Tel Aviv & Haifa",
    corridorSummary: "Time-definite air cargo & containerized ocean shipments from India",
    lon: 34.85,
    lat: 31.95,
    labelDx: -14,
    labelDy: 4,
    labelAnchor: "end",
    controlOffset: { dx: 14, dy: -112 },
    flightDurationSec: 6.8,
    flightPhaseOffset: 0.22,
  },
];

export const TRADE_HUBS: TradeHub[] = RAW_HUBS.map((hub) => {
  const { x, y } = projectPoint(hub.lon, hub.lat);
  return { ...hub, x, y };
});

export const ORIGIN_HUB: TradeHub = TRADE_HUBS.find((h) => h.isOrigin)!;
export const DESTINATION_HUBS: TradeHub[] = TRADE_HUBS.filter((h) => !h.isOrigin);

export const FLIGHT_ROUTES: FlightRoute[] = DESTINATION_HUBS.map((dest) => {
  const x0 = ORIGIN_HUB.x;
  const y0 = ORIGIN_HUB.y;
  const x1 = dest.x;
  const y1 = dest.y;
  const offset = dest.controlOffset ?? { dx: 0, dy: -60 };
  const cx = Number(((x0 + x1) / 2 + offset.dx).toFixed(2));
  const cy = Number(((y0 + y1) / 2 + offset.dy).toFixed(2));
  return {
    id: dest.id,
    to: dest,
    x0,
    y0,
    cx,
    cy,
    x1,
    y1,
    pathD: `M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`,
    durationSec: dest.flightDurationSec ?? 6.4,
    phaseOffset: dest.flightPhaseOffset ?? 0,
  };
});

/** Evaluates a quadratic Bezier point and tangent angle (degrees) at parameter t in [0, 1]. */
export function sampleQuadraticBezier(
  route: FlightRoute,
  t: number
): { x: number; y: number; angleDeg: number } {
  const u = 1 - t;
  const x = u * u * route.x0 + 2 * u * t * route.cx + t * t * route.x1;
  const y = u * u * route.y0 + 2 * u * t * route.cy + t * t * route.y1;
  const dx = 2 * u * (route.cx - route.x0) + 2 * t * (route.x1 - route.cx);
  const dy = 2 * u * (route.cy - route.y0) + 2 * t * (route.y1 - route.cy);
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, angleDeg };
}

/**
 * Computes an exact quadratic Bezier sub-curve for parameter range [t0, t1]
 * using De Casteljau subdivision — ideal for the glowing jet contrail behind each plane.
 */
export function buildQuadraticSubpath(route: FlightRoute, t0: number, t1: number): string {
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const p0x =
    (1 - t0) * (1 - t0) * route.x0 + 2 * (1 - t0) * t0 * route.cx + t0 * t0 * route.x1;
  const p0y =
    (1 - t0) * (1 - t0) * route.y0 + 2 * (1 - t0) * t0 * route.cy + t0 * t0 * route.y1;
  const p2x =
    (1 - t1) * (1 - t1) * route.x0 + 2 * (1 - t1) * t1 * route.cx + t1 * t1 * route.x1;
  const p2y =
    (1 - t1) * (1 - t1) * route.y0 + 2 * (1 - t1) * t1 * route.cy + t1 * t1 * route.y1;

  const q0x = lerp(route.x0, route.cx, t0);
  const q0y = lerp(route.y0, route.cy, t0);
  const q1x = lerp(route.cx, route.x1, t0);
  const q1y = lerp(route.cy, route.y1, t0);
  const p1x = lerp(q0x, q1x, t1);
  const p1y = lerp(q0y, q1y, t1);

  return `M ${p0x.toFixed(1)} ${p0y.toFixed(1)} Q ${p1x.toFixed(1)} ${p1y.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
}

function ringToSvgPath(ring: Position[]): string {
  if (ring.length < 3) return "";

  // Quick bounding-box rejection for rings completely outside our framed corridor.
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (let i = 0; i < ring.length; i++) {
    const lon = ring[i][0];
    const lat = ring[i][1];
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  if (maxLon < LON_MIN - 24 || minLon > LON_MAX + 24 || maxLat < LAT_MIN - 18 || minLat > LAT_MAX + 18) {
    return "";
  }

  // Guard against antimeridian-crossing rings (e.g. far-eastern Chukotka, Russia).
  let hasAntimeridianJump = false;
  for (let i = 1; i < ring.length; i++) {
    if (Math.abs(ring[i][0] - ring[i - 1][0]) > 180) {
      hasAntimeridianJump = true;
      break;
    }
  }
  if (hasAntimeridianJump) {
    // Unwrap longitudes across the ±180° seam into continuous eastern coordinates
    // (e.g., -175° -> +185°) so closed polygons clip cleanly beyond the SVG viewport edge
    // without diagonal fill artifacts.
    const cmds: string[] = [];
    for (let i = 0; i < ring.length; i++) {
      const rawLon = ring[i][0];
      const lat = ring[i][1];
      const lon = rawLon < 0 ? rawLon + 360 : rawLon;
      const { x, y } = projectPoint(lon, lat);
      cmds.push(`${i === 0 ? "M" : "L"}${x} ${y}`);
    }
    cmds.push("Z");
    return cmds.join(" ");
  }

  const cmds: string[] = [];
  for (let i = 0; i < ring.length; i++) {
    const { x, y } = projectPoint(ring[i][0], ring[i][1]);
    cmds.push(`${i === 0 ? "M" : "L"}${x} ${y}`);
  }
  cmds.push("Z");
  return cmds.join(" ");
}

function geometryToSvgPath(geometry: LandGeometry | null): string {
  if (!geometry) return "";
  if (geometry.type === "Polygon") {
    return geometry.coordinates.map(ringToSvgPath).filter(Boolean).join(" ");
  }
  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates
      .flatMap((poly) => poly.map(ringToSvgPath))
      .filter(Boolean)
      .join(" ");
  }
  return "";
}

const HUB_BY_COUNTRY_ID = new Map<string, TradeHub>(
  TRADE_HUBS.map((hub) => [hub.countryId, hub])
);

function buildProjectedCountries(): ProjectedCountry[] {
  const topology = worldAtlasData as unknown as Parameters<typeof feature>[0] & {
    objects: { countries: Parameters<typeof feature>[1] };
  };
  const fc = feature(topology, topology.objects.countries) as unknown as CountryFeatureCollection;

  const result: ProjectedCountry[] = [];
  for (let idx = 0; idx < fc.features.length; idx++) {
    const feat = fc.features[idx];
    const rawId = feat.id !== undefined && feat.id !== null && String(feat.id) !== ""
      ? String(feat.id)
      : `territory-${idx}`;
    const d = geometryToSvgPath(feat.geometry);
    if (!d) continue;
    const hub = HUB_BY_COUNTRY_ID.get(rawId);
    result.push({
      id: `${rawId}-${idx}`,
      name: feat.properties?.name ?? hub?.name ?? "",
      d,
      role: hub ? (hub.isOrigin ? "origin" : "destination") : "background",
      hubId: hub?.id,
    });
  }
  // Draw background countries first, then destination countries, then India origin hub on top
  // so active borders always render crisp and unobstructed.
  const order = { background: 0, destination: 1, origin: 2 };
  result.sort((a, b) => order[a.role] - order[b.role]);
  return result;
}

export const WORLD_COUNTRY_PATHS: ProjectedCountry[] = buildProjectedCountries();

/** Subtle latitude & longitude graticule lines for atmospheric aviation map depth. */
export const GRATICULE_PATHS: string[] = (() => {
  const lines: string[] = [];
  for (let lat = 0; lat <= 60; lat += 15) {
    const p1 = projectPoint(LON_MIN, lat);
    const p2 = projectPoint(LON_MAX, lat);
    lines.push(`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`);
  }
  for (let lon = 20; lon <= 150; lon += 20) {
    const p1 = projectPoint(lon, LAT_MAX);
    const p2 = projectPoint(lon, LAT_MIN);
    lines.push(`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`);
  }
  return lines;
})();
