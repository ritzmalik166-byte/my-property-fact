import { TRACK_KEYS } from "@/eldeco-greater-noida/config/crm";

const PREFIX = "crm_";

/** Call once on page load: remembers UTM tags, ad click IDs, landing URL and referrer. */
export function captureTracking() {
  if (typeof window === "undefined") return;
  const qs = new URLSearchParams(window.location.search);
  TRACK_KEYS.forEach((k) => {
    const v = qs.get(k);
    if (v) {
      try {
        localStorage.setItem(PREFIX + k, v);
      } catch {
        /* storage blocked */
      }
    }
  });
  try {
    if (!sessionStorage.getItem("crm_landing")) {
      sessionStorage.setItem("crm_landing", window.location.href);
      sessionStorage.setItem("crm_referrer", document.referrer);
    }
  } catch {
    /* storage blocked */
  }
}

/** Current URL params win; otherwise falls back to what was remembered earlier. */
export function readTracking() {
  if (typeof window === "undefined") return {};
  const qs = new URLSearchParams(window.location.search);
  const out = {};
  TRACK_KEYS.forEach((k) => {
    let v = qs.get(k);
    if (!v) {
      try {
        v = localStorage.getItem(PREFIX + k);
      } catch {
        v = null;
      }
    }
    if (v) out[k] = v;
  });
  let landing = "";
  let referrer = "";
  try {
    landing = sessionStorage.getItem("crm_landing") || "";
    referrer = sessionStorage.getItem("crm_referrer") || "";
  } catch {
    /* storage blocked */
  }
  out.landing_page = landing || window.location.href;
  out.referrer = referrer || document.referrer;
  return out;
}
