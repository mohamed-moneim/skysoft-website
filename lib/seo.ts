import type { Metadata } from "next";
import { siteUrl, type Locale } from "./i18n";

/** Builds full SEO metadata: title, description, canonical, hreflang, Open Graph and Twitter. */
export function buildMetadata(opts: {
  locale: Locale;
  path: string; // path after the locale, e.g. "/services" or ""
  title: string;
  description: string;
  image?: string | null;
  siteName: string;
  type?: "website" | "article";
  keywords?: string | null;
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  /** false for pages that only exist in one language (blog posts) */
  translated?: boolean;
}): Metadata {
  const base = siteUrl();
  const url = `${base}/${opts.locale}${opts.path}`;
  const image = opts.image ? (opts.image.startsWith("http") ? opts.image : `${base}${opts.image}`) : `${base}/brand/og.png`;
  const translated = opts.translated !== false;
  return {
    title: opts.title,
    description: opts.description,
    keywords: opts.keywords ? opts.keywords.split(",").map((k) => k.trim()).filter(Boolean) : undefined,
    authors: opts.authors?.map((name) => ({ name })),
    alternates: {
      canonical: url,
      languages: translated
        ? { en: `${base}/en${opts.path}`, ar: `${base}/ar${opts.path}`, "x-default": `${base}/en${opts.path}` }
        : { [opts.locale]: url },
    },
    openGraph: {
      type: opts.type ?? "website",
      url,
      title: opts.title,
      description: opts.description,
      siteName: opts.siteName,
      locale: opts.locale === "ar" ? "ar_EG" : "en_US",
      images: [{ url: image }],
      ...(opts.type === "article" ? { publishedTime: opts.publishedTime, modifiedTime: opts.modifiedTime, authors: opts.authors } : {}),
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: [image] },
  };
}
