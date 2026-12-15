/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ELDECO GREATER NOIDA — CAMPAIGN → LEAD DESTINATION MAP
 * ─────────────────────────────────────────────────────────────────────────────
 *  One entry per landing page (same plan as /eldeco-sigma3-backup):
 *    "home" → /eldeco-greater-noida          (Google)
 *    "1"    → /eldeco-greater-noida/1        (Meta)
 *    "2"    → /eldeco-greater-noida/2        (Taboola)   … up to "10"
 *
 *  Per entry:
 *    campaign   Label used in the CRM `form_name` / sheet "Campaign" column.
 *    source     Lead source sent to the RMW CRM, the sheet and the Eldeco CRM (`Src`).
 *    platform   Platform name (sent as `platform` to the RMW CRM).
 *    sheet      Google Sheet target. `sheetName` = tab the Apps Script writes to.
 *               `scriptUrl` (optional) overrides SHEET_SCRIPT_URL for that page.
 *               Set `sheet: null` to skip the sheet for that page.
 *    crms       Which CRMs receive the lead, in any combination:
 *                 "rmw"    → RMW CRM (crm.ritzmediaworld.com)
 *                 "eldeco" → Eldeco 4eRealty CRM (config/lead.js → ELDECO_CRM)
 *
 *  Each page's thank-you page is <page>/thank-you; its conversion tags live in
 *  config/thankYouScripts.js under the same key.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** Same Google Apps Script web app as /eldeco-sigma3-backup. */
export const SHEET_SCRIPT_URL =
  process.env.NEXT_PUBLIC_S3_SHEET_SCRIPT_URL ||
  "https://script.google.com/macros/s/AKfycbwNq_m4r_WuWN3jeE0O2tBokEtzqmZLn8_yJ12sk4CQzsOz9nLOn0uJjCMdgVFfrsdngQ/exec";

export const BASE_PATH = "/eldeco-greater-noida";

/**
 * Campaign pages /1 … /10 are built but not live yet. While this is false they
 * (and their thank-you pages) return 404, and every lead is routed as "home".
 * Flip to true to publish them.
 */
export const VARIANTS_LIVE = false;

export const campaigns = {
  home: { campaign: "Google PPC", source: "google-ppc", platform: "google", sheet: { sheetName: "Google" }, crms: ["rmw", "eldeco"] },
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

/** Numbered page keys that get a route under /eldeco-greater-noida/[variant] (empty while VARIANTS_LIVE is false). */
export const PAGE_KEYS = VARIANTS_LIVE ? Object.keys(campaigns).filter((k) => k !== "home") : [];

/** True for "home" and, once VARIANTS_LIVE is on, "1" … "10". */
export const isCampaignKey = (key) =>
  Object.prototype.hasOwnProperty.call(campaigns, String(key)) && (VARIANTS_LIVE || String(key) === "home");

/** Unknown keys fall back to "home". */
export function getCampaign(key = "home") {
  const k = isCampaignKey(key) ? String(key) : "home";
  return { key: k, ...campaigns[k] };
}

export function landingPathFor(key = "home") {
  return String(key) === "home" || !isCampaignKey(key) ? BASE_PATH : `${BASE_PATH}/${key}`;
}

export function thankYouPathFor(key = "home") {
  return `${landingPathFor(key)}/thank-you`;
}
