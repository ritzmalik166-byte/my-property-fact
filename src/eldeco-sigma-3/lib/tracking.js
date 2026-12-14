import { TRACK_KEYS } from "@/eldeco-sigma-3/config/lead";

const PREFIX = "s3g_";

/** Call once on page load: remembers UTM tags, ad click ids, landing URL and referrer. */
export function captureTracking() {
  if (typeof window === "undefined") return;
  const qs = new URLSearchParams(window.location.search);
  try {
    TRACK_KEYS.forEach((k) => {
      const v = qs.get(k);
      if (v) localStorage.setItem(PREFIX + k, v);
    });
    if (!sessionStorage.getItem(`${PREFIX}landing`)) {
      sessionStorage.setItem(`${PREFIX}landing`, window.location.href);
      sessionStorage.setItem(`${PREFIX}referrer`, document.referrer);
    }
  } catch {
    /* storage blocked (private mode) */
  }
}

/** Current URL params win; otherwise falls back to what was remembered earlier. */
export function readTracking() {
  if (typeof window === "undefined") return {};
  const qs = new URLSearchParams(window.location.search);
  const out = {};
  let stored = () => null;
  try {
    stored = (k) => localStorage.getItem(PREFIX + k);
    out.landing_page = sessionStorage.getItem(`${PREFIX}landing`) || "";
    out.referrer = sessionStorage.getItem(`${PREFIX}referrer`) || "";
  } catch {
    /* storage blocked */
  }
  TRACK_KEYS.forEach((k) => {
    const v = qs.get(k) || stored(k);
    if (v) out[k] = v;
  });
  out.landing_page ||= window.location.href;
  out.referrer ||= document.referrer;
  return out;
}
