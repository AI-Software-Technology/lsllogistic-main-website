import { useEffect } from "react";
import { getCanonicalUrl, LSL_COMPANY } from "@/Data/seo";

export interface PageMetaOptions {
  noindex?: boolean;
  ogType?: "website" | "article";
  ogImage?: string;
  ogImageAlt?: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogImageType?: string;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

const MANAGED_LD_ATTR = "data-lsl-seo-jsonld";

function setMetaByName(name: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setMetaByProperty(property: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("property", property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function removeMetaByProperty(property: string): void {
  const el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (el) {
    el.remove();
  }
}

function removeBrokenNamedOgMeta(): void {
  ["og:title", "og:description", "og:type", "og:url", "og:image"].forEach((key) => {
    const legacy = document.querySelector(`meta[name="${key}"]`);
    if (legacy) {
      legacy.remove();
    }
  });
}

export default function usePageMeta(
  title: string,
  description: string,
  canonicalPath: string,
  options?: PageMetaOptions
) {
  const noindex = options?.noindex ?? false;
  const ogType = options?.ogType ?? "website";
  const ogImage = options?.ogImage;
  const ogImageAlt = options?.ogImageAlt ?? LSL_COMPANY.defaultOgImageAlt;
  const ogImageWidth = options?.ogImageWidth ?? (ogImage ? undefined : 1920);
  const ogImageHeight = options?.ogImageHeight ?? (ogImage ? undefined : 1080);
  const ogImageType = options?.ogImageType ?? (ogImage ? undefined : "image/jpeg");
  const serializedSchema = options?.structuredData
    ? JSON.stringify(
        Array.isArray(options.structuredData)
          ? { "@context": "https://schema.org", "@graph": options.structuredData }
          : { "@context": "https://schema.org", ...options.structuredData }
      )
    : "";

  useEffect(() => {
    document.title = title;
    removeBrokenNamedOgMeta();

    const origin = window.location.origin;
    const canonicalUrl = getCanonicalUrl(origin, canonicalPath);
    const resolvedOgImage = ogImage
      ? ogImage.startsWith("http")
        ? ogImage
        : `${origin}${ogImage.startsWith("/") ? ogImage : `/${ogImage}`}`
      : `${origin}${LSL_COMPANY.defaultOgImagePath}`;

    setMetaByName("description", description);
    setMetaByName(
      "robots",
      noindex
        ? "noindex, nofollow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    );

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (noindex) {
      if (canonical) {
        canonical.remove();
      }
    } else {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.appendChild(canonical);
      }
      canonical.setAttribute("href", canonicalUrl);
    }

    // Standard Open Graph (property attribute)
    setMetaByProperty("og:type", ogType);
    setMetaByProperty("og:site_name", LSL_COMPANY.siteName);
    setMetaByProperty("og:locale", "en_IN");
    setMetaByProperty("og:locale:alternate", "en_US");
    setMetaByProperty("og:title", title);
    setMetaByProperty("og:description", description);
    setMetaByProperty("og:url", canonicalUrl);
    setMetaByProperty("og:image", resolvedOgImage);
    setMetaByProperty("og:image:alt", ogImageAlt);

    if (ogImageWidth && ogImageHeight) {
      setMetaByProperty("og:image:width", String(ogImageWidth));
      setMetaByProperty("og:image:height", String(ogImageHeight));
    } else {
      removeMetaByProperty("og:image:width");
      removeMetaByProperty("og:image:height");
    }

    if (ogImageType) {
      setMetaByProperty("og:image:type", ogImageType);
    } else {
      removeMetaByProperty("og:image:type");
    }

    // Twitter / X Card
    setMetaByName("twitter:card", "summary_large_image");
    setMetaByName("twitter:title", title);
    setMetaByName("twitter:description", description);
    setMetaByName("twitter:image", resolvedOgImage);
    setMetaByName("twitter:image:alt", ogImageAlt);

    // Managed JSON-LD Structured Data (single non-conflicting block per page)
    let scriptEl = document.querySelector<HTMLScriptElement>(
      `script[type="application/ld+json"][${MANAGED_LD_ATTR}="true"]`
    );
    if (serializedSchema && !noindex) {
      if (!scriptEl) {
        scriptEl = document.createElement("script");
        scriptEl.setAttribute("type", "application/ld+json");
        scriptEl.setAttribute(MANAGED_LD_ATTR, "true");
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = serializedSchema;
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [
    title,
    description,
    canonicalPath,
    noindex,
    ogType,
    ogImage,
    ogImageAlt,
    ogImageWidth,
    ogImageHeight,
    ogImageType,
    serializedSchema,
  ]);
}