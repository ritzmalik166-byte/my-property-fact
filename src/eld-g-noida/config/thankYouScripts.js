/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ELDECO GREATER NOIDA — THANK-YOU PAGE ANALYTICS MAP
 * ─────────────────────────────────────────────────────────────────────────────
 *  Keyed exactly like config/campaigns.js ("home", "2" … "10"). Each thank-you
 *  page (/eldeco-greater-noida[/n]/thank-you) loads only the tags for its key:
 *
 *    google: [{ id: "AW-123456789", sendTo: "AW-123456789/AbCdEfGh" }]
 *            id      → gtag config id (Google Ads "AW-…" or GA4 "G-…")
 *            sendTo  → optional conversion action; fires gtag('event','conversion')
 *            value, currency → optional conversion value (e.g. 1.0, "INR")
 *    meta:   [{ pixelId: "1234567890", event: "Lead" }]
 *            pixelId → Meta Pixel id; fires PageView + `event` (default "Lead")
 *    taboola:[{ id: "1234567", event: "lead" }]
 *            id      → Taboola Pixel account id; fires page_view
 *            event   → optional extra Taboola event (e.g. "lead") fired after page_view
 *
 *  Use any combination. Entries with an empty id are ignored, so the
 *  placeholders below load nothing until real ids are filled in.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const thankYouScripts = {
  home: { google: [{ id: "AW-17892647835", sendTo: "AW-17892647835/2I5OCMPd98wdEJvH8NNC" }] },
  // Fill in each channel's conversion ids; empty ids load nothing.
  2: { google: [{ id: "AW-17892647835", sendTo: "AW-17892647835/yjbmCJ-Evs0dEJvH8NNC", value: 1.0, currency: "INR" }] }, // YouTube
  3: { google: [{ id: "AW-17892647835", sendTo: "AW-17892647835/JcvECMnlxM0dEJvH8NNC", value: 1.0, currency: "INR" }] }, // Google Display
  4: { google: [{ id: "AW-17892647835", sendTo: "AW-17892647835/rBKqCMXtvc0dEJvH8NNC" }] }, // Performance Max
  5: { google: [{ id: "", sendTo: "" }] }, // LinkedIn
  6: { taboola: [{ id: "1723008" }] }, // Taboola (page_view only, same pixel as the /6 landing page)
  7: { google: [{ id: "", sendTo: "" }] }, // HT
  8: { google: [{ id: "", sendTo: "" }] }, // TOI
  9: { google: [{ id: "", sendTo: "" }] }, // Zepto
  10: { google: [{ id: "", sendTo: "" }] }, // Moneycontrol
};

export function getThankYouScripts(key = "home") {
  const entry = thankYouScripts[String(key)] ?? {};
  return {
    google: (entry.google ?? []).filter((g) => g?.id),
    meta: (entry.meta ?? []).filter((m) => m?.pixelId),
    taboola: (entry.taboola ?? []).filter((t) => t?.id),
  };
}

/**
 * Tags loaded on the LANDING page itself (not the thank-you page), keyed like
 * config/campaigns.js. Only Taboola is supported here (page_view).
 */
export const landingScripts = {
  6: { taboola: [{ id: "1723008" }] }, // Taboola — /eldeco-greater-noida/6
};

export function getLandingScripts(key = "home") {
  const entry = landingScripts[String(key)] ?? {};
  return { taboola: (entry.taboola ?? []).filter((t) => t?.id) };
}
