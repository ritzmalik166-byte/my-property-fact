import { transformPublicPropertyList } from "@/app/(home)/properties/transformPublicProperties";

const HOME_PUBLIC_PROPERTIES_LIMIT = 10;

function apiRoot() {
  return (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/+$/, "");
}

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

export function resolvePublicPropertyImageUrl(base, imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return null;
  const trimmed = imageUrl.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  let clean = trimmed;
  if (/^[A-Za-z]:[/\\]/.test(clean)) {
    const idx = clean.toLowerCase().indexOf("property-listings");
    if (idx === -1) return null;
    clean = clean.slice(idx);
  }

  clean = clean.replace(/\\/g, "/").replace(/^\/+/, "");
  if (clean.startsWith("uploads/")) {
    clean = clean.slice("uploads/".length);
  }

  const parts = clean.split("/");
  if (parts.length >= 3 && parts[0] === "property-listings") {
    return `${base}/get/images/property-listings/${parts[1]}/${parts.slice(2).join("/")}`;
  }
  if (parts.length === 2) {
    return `${base}/get/images/${parts[0]}/${parts[1]}`;
  }
  return null;
}

export function mapPublicPropertiesForHome(rawProperties, base) {
  const transformed = transformPublicPropertyList(rawProperties);
  const resolvedBase = (base || "").replace(/\/+$/, "");

  const withResolvedImages = transformed.map((item) => {
    const raw = item.raw || {};
    const image =
      resolvePublicPropertyImageUrl(resolvedBase, item.image) ||
      "/static/no_image.png";
    return {
      id: item.id,
      slug: item.slug,
      title: cleanText(raw.projectName || item.title) || "Property",
      location: item.location,
      locality: cleanText(raw.locality),
      cityName: cleanText(raw.city),
      price: item.price,
      bedroom: item.bedroom,
      propertyTypeCategory: item.propertyTypeCategory,
      subType: item.subType,
      listingType: item.listingType,
      constructionStatus: item.constructionStatus,
      builderName: cleanText(raw.builderName) || null,
      image,
      hasRealImage: image !== "/static/no_image.png",
    };
  });

  const sorted = [
    ...withResolvedImages.filter((p) => p.hasRealImage),
    ...withResolvedImages.filter((p) => !p.hasRealImage),
  ];

  return sorted
    .slice(0, HOME_PUBLIC_PROPERTIES_LIMIT)
    .map(({ hasRealImage: _ignored, ...rest }) => rest);
}

/**
 * Fetches active verified listings from GET /public/properties (same source as /properties)
 * and prepares slim cards for the homepage rail, each linking to /properties/[slug].
 */
export async function fetchHomePublicProperties() {
  const base = apiRoot();
  if (!base) return [];
  try {
    const res = await fetch(`${base}/public/properties`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!data?.success || !Array.isArray(data.properties)) return [];
    return mapPublicPropertiesForHome(data.properties, base);
  } catch {
    return [];
  }
}
