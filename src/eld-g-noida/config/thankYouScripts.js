/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ELDECO GREATER NOIDA — THANK-YOU PAGE ANALYTICS MAP
 * ─────────────────────────────────────────────────────────────────────────────
 *  Keyed exactly like config/campaigns.js ("home", "1" … "10"). Each thank-you
 *  page (/eldeco-greater-noida[/n]/thank-you) loads only the tags for its key:
 *
 *    google: [{ id: "AW-123456789", sendTo: "AW-123456789/AbCdEfGh" }]
 *            id      → gtag config id (Google Ads "AW-…" or GA4 "G-…")
 *            sendTo  → optional conversion action; fires gtag('event','conversion')
 *    meta:   [{ pixelId: "1234567890", event: "Lead" }]
 *            pixelId → Meta Pixel id; fires PageView + `event` (default "Lead")
 *    taboola:[{ id: "1234567", event: "lead" }]
 *            id      → Taboola Pixel account id; fires page_view + `event`
 *
 *  Use any combination. Entries with an empty id are ignored, so the
 *  placeholders below load nothing until real ids are filled in.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const thankYouScripts = {
  home: { google: [{ id: "AW-17892647835", sendTo: "AW-17892647835/2I5OCMPd98wdEJvH8NNC" }] },
  1: { meta: [{ pixelId: "", event: "Lead" }] },
  2: { taboola: [{ id: "", event: "lead" }] },
  3: { google: [{ id: "", sendTo: "" }] },
  4: { meta: [{ pixelId: "", event: "Lead" }] },
  5: { google: [{ id: "", sendTo: "" }] },
  6: { google: [{ id: "", sendTo: "" }] },
  7: { google: [{ id: "", sendTo: "" }], meta: [{ pixelId: "", event: "Lead" }] },
  8: { google: [{ id: "", sendTo: "" }] },
  9: { meta: [{ pixelId: "", event: "Lead" }] },
  10: { google: [{ id: "", sendTo: "" }], meta: [{ pixelId: "", event: "Lead" }] },
};

export function getThankYouScripts(key = "home") {
  const entry = thankYouScripts[String(key)] ?? {};
  return {
    google: (entry.google ?? []).filter((g) => g?.id),
    meta: (entry.meta ?? []).filter((m) => m?.pixelId),
    taboola: (entry.taboola ?? []).filter((t) => t?.id),
  };
}
