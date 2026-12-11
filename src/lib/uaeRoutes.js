export const UAE_ROUTE_TOKENS = [
  "dubai",
  "abu-dhabi",
  "sharjah",
  "ras-al-khaimah",
  "ajman",
  "fujairah",
  "umm-al-quwain",
  "uae",
  "united-arab-emirates",
];

/**
 * Returns true when a pathname or root slug targets a Dubai / UAE city or filter page.
 */
export function isUaeRouteSlug(slugOrPath) {
  const normalized = String(slugOrPath || "")
    .trim()
    .toLowerCase()
    .replace(/^\/+/, "");
  if (!normalized) return false;
  if (
    normalized.startsWith("projects-in-") ||
    normalized.startsWith("projects-in/")
  ) {
    return true;
  }
  const segments = normalized.split("/").filter(Boolean);
  return segments.some((seg) =>
    UAE_ROUTE_TOKENS.some(
      (token) =>
        seg === token ||
        seg.endsWith(`-${token}`) ||
        seg.startsWith(`${token}-`) ||
        seg.includes(`-${token}-`),
    ),
  );
}
