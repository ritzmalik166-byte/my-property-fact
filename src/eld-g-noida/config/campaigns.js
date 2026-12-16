/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ELDECO GREATER NOIDA — CAMPAIGN → LEAD DESTINATION MAP
 * ─────────────────────────────────────────────────────────────────────────────
 *  One entry per landing page. Every page uses the same enquiry API, the same
 *  Google Sheet file and the same CRMs (RMW + Eldeco). The source changes per
 *  page, and each source gets its own sheet tab (tab name = source, e.g.
 *  "youtube"); the Apps Script creates the tab on that page's first lead:
 *    "home" → /eldeco-greater-noida      PPC (Google Search)
 *    /eldeco-greater-noida/1 redirects to /eldeco-greater-noida (it IS page 1)
 *    "2"    → /eldeco-greater-noida/2    YouTube
 *    "3"    → /eldeco-greater-noida/3    Google Display
 *    "4"    → /eldeco-greater-noida/4    Performance Max
 *    "5"    → /eldeco-greater-noida/5    LinkedIn
 *    "6"    → /eldeco-greater-noida/6    Taboola
 *    "7"    → /eldeco-greater-noida/7    HT (Hindustan Times)
 *    "8"    → /eldeco-greater-noida/8    TOI (Times of India)
 *    "9"    → /eldeco-greater-noida/9    Zepto
 *    "10"   → /eldeco-greater-noida/10   Moneycontrol
 *
 *  Per entry:
 *    campaign   Label used in the CRM `form_name` / sheet "Campaign" column.
 *    source     Lead source sent to the RMW CRM (`source`), the sheet (`Source`)
 *               (the Eldeco CRM gets `eldecoSrc` instead).
 *    eldecoChannel  Eldeco CRM `Channel` ("RBA" on /2–/10). Empty → ELDECO_CRM.channel ("RGA").
 *    eldecoSrc  Eldeco CRM `Src` ("Ritz Google" on the main page, "Ritz Branding" on /2–/10).
 *               Empty → ELDECO_CRM.defaultSrc ("Ritz Google").
 *    eldecoRemark  Eldeco CRM `Remark` ("PPC" on the main page, the page's source on /2–/10). Empty → "Branding".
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

/** Every page sends leads to both CRMs. */
const CRMS = ["rmw", "eldeco"];

export const campaigns = {
  home: { campaign: "Google PPC", source: "google-ppc", platform: "google", sheet: { sheetName: "google-ppc" }, eldecoSrc: "Ritz Google", eldecoRemark: "PPC", crms: CRMS },
  2: { campaign: "YouTube", source: "youtube", platform: "youtube", sheet: { sheetName: "youtube" }, eldecoChannel: "RBA", eldecoSrc: "Ritz Branding", eldecoRemark: "youtube", crms: CRMS },
  3: { campaign: "Google Display", source: "google-display", platform: "google", sheet: { sheetName: "google-display" }, eldecoChannel: "RBA", eldecoSrc: "Ritz Branding", eldecoRemark: "google-display", crms: CRMS },
  4: { campaign: "Performance Max", source: "pmax", platform: "google", sheet: { sheetName: "pmax" }, eldecoChannel: "RBA", eldecoSrc: "Ritz Branding", eldecoRemark: "pmax", crms: CRMS },
  5: { campaign: "LinkedIn", source: "linkedin", platform: "linkedin", sheet: { sheetName: "linkedin" }, eldecoChannel: "RBA", eldecoSrc: "Ritz Branding", eldecoRemark: "linkedin", crms: CRMS },
  6: { campaign: "Taboola", source: "taboola", platform: "taboola", sheet: { sheetName: "taboola" }, eldecoChannel: "RBA", eldecoSrc: "Ritz Branding", eldecoRemark: "taboola", crms: CRMS },
  7: { campaign: "HT", source: "ht", platform: "ht", sheet: { sheetName: "ht" }, eldecoChannel: "RBA", eldecoSrc: "Ritz Branding", eldecoRemark: "ht", crms: CRMS },
  8: { campaign: "TOI", source: "toi", platform: "toi", sheet: { sheetName: "toi" }, eldecoChannel: "RBA", eldecoSrc: "Ritz Branding", eldecoRemark: "toi", crms: CRMS },
  9: { campaign: "Zepto", source: "zepto", platform: "zepto", sheet: { sheetName: "zepto" }, eldecoChannel: "RBA", eldecoSrc: "Ritz Branding", eldecoRemark: "zepto", crms: CRMS },
  10: { campaign: "Moneycontrol", source: "moneycontrol", platform: "moneycontrol", sheet: { sheetName: "moneycontrol" }, eldecoChannel: "RBA", eldecoSrc: "Ritz Branding", eldecoRemark: "moneycontrol", crms: CRMS },
};

/** /eldeco-greater-noida/1 is the main page itself: it redirects there. */
export const MAIN_PAGE_ALIAS = "1";

/** Numbered page keys that get a route under /eldeco-greater-noida/[variant] ("2" … "10"). */
export const PAGE_KEYS = Object.keys(campaigns).filter((k) => k !== "home");

/** True for "home" and "2" … "10". */
export const isCampaignKey = (key) => Object.prototype.hasOwnProperty.call(campaigns, String(key));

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

/**
 * Google Tag Manager runs only on the main Google PPC thank-you page (/eldeco-greater-noida/thank-you).
 * True for every other Eldeco Greater Noida page: the main landing page, /2 … /10 and their thank-you pages.
 */
export function isGtmExcludedPath(pathname = "") {
  const path = String(pathname || "").replace(/\/+$/, "");
  if (path === thankYouPathFor("home")) return false;
  return path === BASE_PATH || path.startsWith(`${BASE_PATH}/`);
}
