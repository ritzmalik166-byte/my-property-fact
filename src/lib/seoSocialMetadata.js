import { getCardThumbnailOverride } from "./projectImageUrl";

const FALLBACK_SITE_URL = "https://mypropertyfact.in";
const DEFAULT_SITE_NAME = "MyPropertyFact";
const DEFAULT_LOCALE = "en_IN";
const DEFAULT_TWITTER_HANDLE = "@my_propertyfact";
const DEFAULT_IMAGE_PATH = "/logo.webp";
const DEFAULT_IMAGE_ALT = "My Property Fact";

export function getSiteBaseUrl() {
  const raw = (process.env.NEXT_PUBLIC_UI_URL || FALLBACK_SITE_URL).trim();
  return (raw || FALLBACK_SITE_URL).replace(/\/+$/, "");
}

export function toAbsoluteSiteUrl(value, baseUrl = getSiteBaseUrl()) {
  const str = String(value ?? "").trim();
  if (!str) return "";
  if (/^https?:\/\//i.test(str)) return str;
  const path = str.startsWith("/") ? str : `/${str}`;
  return `${baseUrl}${path}`;
}

function isFallbackLogoUrl(url) {
  return !url || /(?:^|\/)logo\.webp(?:[?#]|$)/i.test(url);
}

/**
 * Builds consistent Open Graph + Twitter metadata from a page's own title,
 * description, canonical path/URL, and optional page-specific image.
 */
export function buildSocialMetadata({
  title,
  description,
  path = "/",
  image,
  imageAlt,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
} = {}) {
  const siteUrl = getSiteBaseUrl();
  const cleanTitle = String(title ?? "").trim() || DEFAULT_IMAGE_ALT;
  const cleanDescription = String(description ?? "").trim();
  const canonicalUrl = toAbsoluteSiteUrl(path || "/", siteUrl) || `${siteUrl}/`;

  const candidateImage = toAbsoluteSiteUrl(image, siteUrl);
  const hasCustomImage =
    Boolean(candidateImage) && !isFallbackLogoUrl(candidateImage);
  const resolvedImage =
    candidateImage || `${siteUrl}${DEFAULT_IMAGE_PATH}`;
  const cleanAlt = String(imageAlt ?? "").trim() || cleanTitle;

  const openGraph = {
    title: cleanTitle,
    ...(cleanDescription ? { description: cleanDescription } : {}),
    url: canonicalUrl,
    siteName: DEFAULT_SITE_NAME,
    locale: DEFAULT_LOCALE,
    type,
    images: [
      {
        url: resolvedImage,
        alt: cleanAlt,
      },
    ],
  };

  if (type === "article") {
    if (publishedTime) openGraph.publishedTime = publishedTime;
    if (modifiedTime) openGraph.modifiedTime = modifiedTime;
    if (Array.isArray(authors) && authors.length) openGraph.authors = authors;
  }

  const twitter = {
    card: hasCustomImage ? "summary_large_image" : "summary",
    site: DEFAULT_TWITTER_HANDLE,
    title: cleanTitle,
    ...(cleanDescription ? { description: cleanDescription } : {}),
    images: [
      {
        url: resolvedImage,
        alt: cleanAlt,
      },
    ],
  };

  return { openGraph, twitter };
}

/** Resolves a blog's featured image to a full public URL when available. */
export function resolveBlogOgImage(blog) {
  const raw = String(blog?.blogImage ?? "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw) || raw.startsWith("/")) return raw;

  const imageBase = String(process.env.NEXT_PUBLIC_IMAGE_URL || "").trim();
  if (imageBase) {
    const normalized = imageBase.endsWith("/") ? imageBase : `${imageBase}/`;
    return `${normalized}blog/${raw}`;
  }

  const apiBase = String(process.env.NEXT_PUBLIC_API_URL || "")
    .trim()
    .replace(/\/?$/, "/");
  if (apiBase) {
    return `${apiBase}get/images/blog/${raw}`;
  }

  return "";
}

/** Resolves a project's banner/featured image to a full public URL when available. */
export function resolveProjectOgImage(project, slug) {
  if (!project || typeof project !== "object") return "";
  const effectiveSlug = String(slug || project.slugURL || project.slugUrl || "").trim();
  const imageFile = String(
    getCardThumbnailOverride(project) ||
      project.desktopImages?.[0]?.desktopImage ||
      project.projectBannerImage ||
      project.projectThumbnailImage ||
      project.projectThumbnail ||
      project.bannerImage ||
      "",
  ).trim();

  if (!imageFile) return "";
  if (/^https?:\/\//i.test(imageFile) || imageFile.startsWith("/")) {
    return imageFile;
  }

  const imageBase = String(process.env.NEXT_PUBLIC_IMAGE_URL || "").trim();
  if (imageBase && effectiveSlug) {
    const normalized = imageBase.endsWith("/") ? imageBase : `${imageBase}/`;
    return `${normalized}properties/${effectiveSlug}/${imageFile}`;
  }

  return "";
}
