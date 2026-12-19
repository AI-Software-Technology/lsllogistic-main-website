import fs from "node:fs";
import path from "node:path";
import { Router, type NextFunction, type Request, type Response } from "express";
import { getProjectRootDir } from "../../Config/env.ts";

export interface SitemapEntry {
  path: string;
  changefreq: "weekly" | "monthly";
  priority: string;
}

export const GOOGLE_VERIFICATION_FILENAME = "googlee1a3dd86bbd786ab.html";
export const GOOGLE_VERIFICATION_CONTENT = `google-site-verification: ${GOOGLE_VERIFICATION_FILENAME}`;

export const PUBLIC_SERVICE_SLUGS = [
  "ocean-freight-forwarding",
  "air-freight-forwarding",
  "road-freight",
  "rail-freight",
  "value-added-services",
  "cold-chain-logistics",
  "custom-clearance",
  "air-charter-services",
  "warehousing-distribution",
  "courier-services",
  "door-to-door-logistics",
] as const;

export const SITEMAP_ENTRIES: readonly SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/services", changefreq: "weekly", priority: "0.9" },
  ...PUBLIC_SERVICE_SLUGS.map(
    (slug): SitemapEntry => ({
      path: `/services/${slug}`,
      changefreq: "monthly",
      priority: "0.85",
    })
  ),
  { path: "/about-us", changefreq: "monthly", priority: "0.8" },
  { path: "/track-order", changefreq: "weekly", priority: "0.8" },
  { path: "/contact", changefreq: "monthly", priority: "0.8" },
];

const KNOWN_PUBLIC_PATHS = new Set<string>(SITEMAP_ENTRIES.map((entry) => entry.path));

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getConfiguredSiteUrl(): URL | null {
  const configured = (process.env.SITE_URL ?? "").trim().replace(/^["']|["']$/g, "");
  if (!configured || !/^https?:\/\//i.test(configured)) {
    return null;
  }
  try {
    return new URL(configured);
  } catch {
    return null;
  }
}

function resolveSiteOrigin(req: Request): string {
  const configuredUrl = getConfiguredSiteUrl();
  if (configuredUrl) {
    return configuredUrl.origin.replace(/\/+$/, "");
  }
  const forwardedProto = req.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto = forwardedProto || req.protocol || "https";
  const rawHost =
    req.get("x-forwarded-host")?.split(",")[0]?.trim() || req.get("host") || "localhost:3000";
  // Guard against emitting non-canonical www host for lsllogistics.in even if SITE_URL is unset.
  const host = rawHost.toLowerCase() === "www.lsllogistics.in" ? "lsllogistics.in" : rawHost;
  return `${proto}://${host}`.replace(/\/+$/, "");
}

function resolveActualBuildLastMod(): string | null {
  try {
    const distIndexPath = path.join(getProjectRootDir(), "frontend", "dist", "index.html");
    const stat = fs.statSync(distIndexPath);
    return stat.mtime.toISOString().slice(0, 10);
  } catch {
    return null;
  }
}

export function isKnownPublicRoute(pathname: string): boolean {
  if (pathname === "/") return true;
  const normalized = pathname.replace(/\/+$/, "");
  return KNOWN_PUBLIC_PATHS.has(normalized);
}

/**
 * Performs single-hop 301 canonicalization on public GET/HEAD requests:
 * 1. Redirects `www.` host variants (e.g. www.lsllogistics.in) to the canonical origin.
 * 2. Strips redundant trailing slashes on known public routes (e.g. /about-us/ -> /about-us).
 * Leaves root (/), /admin/*, /api/*, /.well-known/*, and the Google verification file untouched.
 */
export function normalizePublicTrailingSlash(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (req.method !== "GET" && req.method !== "HEAD") {
    next();
    return;
  }

  const { path: reqPath } = req;
  if (
    reqPath.startsWith("/admin") ||
    reqPath.startsWith("/api") ||
    reqPath.startsWith("/.well-known")
  ) {
    next();
    return;
  }

  const queryIndex = req.originalUrl.indexOf("?");
  const querySuffix = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : "";

  const normalizedPath =
    reqPath.length > 1 && reqPath.endsWith("/")
      ? reqPath.replace(/\/+$/, "") || "/"
      : reqPath;
  const needsTrailingSlashRedirect =
    reqPath.length > 1 && reqPath.endsWith("/") && KNOWN_PUBLIC_PATHS.has(normalizedPath);

  const rawHost = (
    req.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    req.get("host") ||
    ""
  ).toLowerCase();
  const hostWithoutPort = rawHost.split(":")[0];

  const configuredUrl = getConfiguredSiteUrl();
  const canonicalHostname = configuredUrl?.hostname.toLowerCase() ?? "lsllogistics.in";
  const isWwwVariant =
    hostWithoutPort === `www.${canonicalHostname}` && !canonicalHostname.startsWith("www.");

  if (isWwwVariant) {
    const targetOrigin = configuredUrl
      ? configuredUrl.origin.replace(/\/+$/, "")
      : `https://${canonicalHostname}`;
    const targetPath = needsTrailingSlashRedirect ? normalizedPath : reqPath;
    res.redirect(301, `${targetOrigin}${targetPath}${querySuffix}`);
    return;
  }

  if (needsTrailingSlashRedirect) {
    res.redirect(301, `${normalizedPath}${querySuffix}`);
    return;
  }

  next();
}

const router = Router();

router.get(`/${GOOGLE_VERIFICATION_FILENAME}`, (_req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.status(200).send(GOOGLE_VERIFICATION_CONTENT);
});

router.get("/robots.txt", (req: Request, res: Response) => {
  const origin = resolveSiteOrigin(req);
  const body = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /admin/",
    "Disallow: /api",
    "Disallow: /api/",
    "",
    `Sitemap: ${origin}/sitemap.xml`,
    "",
  ].join("\n");

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.status(200).send(body);
});

router.get("/sitemap.xml", (req: Request, res: Response) => {
  const origin = resolveSiteOrigin(req);
  const lastModDate = resolveActualBuildLastMod();
  const urlNodes = SITEMAP_ENTRIES.map((entry) => {
    const loc = entry.path === "/" ? `${origin}/` : `${origin}${entry.path}`;
    const lines = ["  <url>", `    <loc>${escapeXml(loc)}</loc>`];
    if (lastModDate) {
      lines.push(`    <lastmod>${lastModDate}</lastmod>`);
    }
    lines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
    lines.push(`    <priority>${entry.priority}</priority>`);
    lines.push("  </url>");
    return lines.join("\n");
  }).join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlNodes,
    "</urlset>",
    "",
  ].join("\n");

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.status(200).send(xml);
});

export default router;
