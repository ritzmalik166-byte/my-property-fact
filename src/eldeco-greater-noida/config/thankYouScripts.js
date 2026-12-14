/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ELDECO GREATER NOIDA — THANK-YOU PAGE ANALYTICS MAP
 * ─────────────────────────────────────────────────────────────────────────────
 *  Keyed exactly like config/campaigns.js ("home", "1" … "10").
 *  Each thank-you page loads only the tags listed for its key:
 *
 *    google: [{ id: "AW-123456789", sendTo: "AW-123456789/AbCdEfGh" }]
 *            id      → gtag config id (Google Ads "AW-…" or GA4 "G-…")
 *            sendTo  → optional conversion action; fires gtag('event','conversion')
 *    meta:   [{ pixelId: "1234567890", event: "Lead" }]
 *            pixelId → Meta Pixel id; fires PageView + `event` (default "Lead")
 *
 *  Use either, both, or neither. Several ids per platform are allowed.
 *  Entries with an empty id are ignored, so the placeholders below load nothing
 *  until real ids are filled in.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const thankYouScripts = {
  home: { google: [{ id: "", sendTo: "" }], meta: [] },
  1: { google: [], meta: [{ pixelId: "", event: "Lead" }] },
  2: { google: [{ id: "", sendTo: "" }], meta: [{ pixelId: "", event: "Lead" }] },
  3: { google: [{ id: "", sendTo: "" }], meta: [] },
  4: { google: [], meta: [{ pixelId: "", event: "Lead" }] },
  5: { google: [{ id: "", sendTo: "" }], meta: [] },
  6: { google: [{ id: "", sendTo: "" }], meta: [] },
  7: { google: [{ id: "", sendTo: "" }], meta: [{ pixelId: "", event: "Lead" }] },
  8: { google: [{ id: "", sendTo: "" }], meta: [] },
  9: { google: [], meta: [{ pixelId: "", event: "Lead" }] },
  10: { google: [{ id: "", sendTo: "" }], meta: [{ pixelId: "", event: "Lead" }] },
};

export function getThankYouScripts(key = "home") {
  const entry = thankYouScripts[String(key)] ?? {};
  return {
    google: (entry.google ?? []).filter((g) => g?.id),
    meta: (entry.meta ?? []).filter((m) => m?.pixelId),
  };
}
