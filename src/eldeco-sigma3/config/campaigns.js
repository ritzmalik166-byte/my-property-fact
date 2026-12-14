/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ELDECO SIGMA 3 — CAMPAIGN → LEAD DESTINATION MAP
 * ─────────────────────────────────────────────────────────────────────────────
 *  One entry per landing page:
 *    "home" → /eldeco-sigma3-backup            (Google)
 *    "1"    → /eldeco-sigma3-backup/1          (Meta)
 *    "2"    → /eldeco-sigma3-backup/2          (Taboola)   … up to "10"
 *
 *  Per entry:
 *    campaign   Label used in the CRM `form_name` / sheet "Campaign" column.
 *    platform   Fallback `source` sent to the CRM when the URL has no utm_source.
 *    sheet      Google Sheet target. `sheetName` = tab name the Apps Script writes to
 *               (see /google-apps-script/eldeco-sigma3-leads.gs in the repo root).
 *               `scriptUrl` (optional) overrides SHEET_SCRIPT_URL, so a page can
 *               write to a completely different spreadsheet/deployment.
 *               Set `sheet: null` to skip the sheet for that page.
 *    crms       Which CRMs receive the lead, in any combination:
 *                 "rmw"    → RMW CRM (crm.ritzmediaworld.com)
 *                 "eldeco" → Eldeco 4eRealty CRM via /api/crm-lead
 *
 *  These mappings are placeholders — change names/targets to the final plan.
 *  Page numbers are fixed by PAGE_KEYS; add a key here to create a new page.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** Default Google Apps Script web-app URL (Deploy → Web app → /exec URL). */
export const SHEET_SCRIPT_URL = process.env.NEXT_PUBLIC_S3_SHEET_SCRIPT_URL || "";

export const campaigns = {
  home: { campaign: "Google", platform: "google", sheet: { sheetName: "Google" }, crms: ["rmw", "eldeco"] },
  1: { campaign: "Meta", platform: "meta", sheet: { sheetName: "Meta" }, crms: ["rmw"] },
  2: { campaign: "Taboola", platform: "taboola", sheet: { sheetName: "Taboola" }, crms: ["rmw"] },
  3: { campaign: "Outbrain", platform: "outbrain", sheet: { sheetName: "Outbrain" }, crms: ["rmw"] },
  4: { campaign: "LinkedIn", platform: "linkedin", sheet: { sheetName: "LinkedIn" }, crms: ["rmw"] },
  5: { campaign: "YouTube", platform: "youtube", sheet: { sheetName: "YouTube" }, crms: ["rmw"] },
  6: { campaign: "Bing", platform: "bing", sheet: { sheetName: "Bing" }, crms: ["rmw"] },
  7: { campaign: "Programmatic", platform: "programmatic", sheet: { sheetName: "Programmatic" }, crms: ["rmw"] },
  8: { campaign: "Email / SMS", platform: "email", sheet: { sheetName: "Email-SMS" }, crms: ["rmw"] },
  9: { campaign: "Affiliate", platform: "affiliate", sheet: { sheetName: "Affiliate" }, crms: ["rmw"] },
  10: { campaign: "Direct / Other", platform: "direct", sheet: { sheetName: "Direct" }, crms: ["rmw"] },
};

/** Numbered page keys that get a route under /eldeco-sigma3-backup/[variant]. */
export const PAGE_KEYS = Object.keys(campaigns).filter((k) => k !== "home");

export const isCampaignKey = (key) => Object.prototype.hasOwnProperty.call(campaigns, String(key));

export function getCampaign(key = "home") {
  const k = String(key);
  return { key: k, ...(campaigns[k] ?? campaigns.home) };
}

export function landingPathFor(key = "home") {
  return String(key) === "home" ? "/eldeco-sigma3-backup" : `/eldeco-sigma3-backup/${key}`;
}

export function thankYouPathFor(key = "home") {
  return `${landingPathFor(key)}/thank-you`;
}
