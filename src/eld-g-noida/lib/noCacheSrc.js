/**
 * Cache-busting URL for Eldeco Greater Noida images, used with plain <img>.
 *
 * The real no-cache rule is the `Cache-Control: no-store` header next.config.js
 * sends for /eld-g-noida/* and /g-noida-updates/*. This version query is added
 * on top so copies a browser or Cloudflare cached before that rule are skipped.
 * NEXT_PUBLIC_ELD_IMG_VERSION is set once per build in next.config.js, so the
 * server and browser render the same URL (no hydration mismatch).
 */
const VERSION = process.env.NEXT_PUBLIC_ELD_IMG_VERSION || "20261222";

export function noCacheSrc(src) {
  if (!src) return src;
  const url = encodeURI(src);
  return `${url}${url.includes("?") ? "&" : "?"}nc=${VERSION}`;
}
