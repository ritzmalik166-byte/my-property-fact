/**
 * Lead routing for the Eldeco Greater Noida landing page.
 *
 *  crms     Which CRMs receive each lead:
 *             "rmw"    → RMW CRM (crm.ritzmediaworld.com)
 *             "eldeco" → Eldeco 4eRealty CRM (via the shared /api/crm-lead handler)
 *  sheet    Optional Google Apps Script web-app. Leave `scriptUrl` empty to skip.
 *
 * A lead counts as submitted when at least one CRM accepts it.
 */
export const leadConfig = {
  project: "Eldeco Greater Noida",
  city: "Greater Noida",
  location: "Greater Noida",
  campaign: "Eldeco Greater Noida LP",
  platform: "google",
  crms: ["rmw", "eldeco"],
  sheet: {
    scriptUrl: process.env.S3G_SHEET_SCRIPT_URL || "",
    sheetName: "Eldeco Greater Noida",
  },
  apiPath: "/eldeco-greater-noida/api/enquiry",
  thankYouPath: "/eldeco-greater-noida/thank-you",
  submittedKey: "eldeco-greater-noida-lead-submitted",
};

export const RMW_CRM = {
  endpoint: "https://crm.ritzmediaworld.com/api/public/leads",
  apiKey: process.env.NEXT_PUBLIC_RMW_CRM_API_KEY || "lc_bSt6g11g4tRXSKds7120ZIIpwzk3VI-n",
};

/** UTM tags / ad click ids remembered from the landing URL and sent with each lead. */
export const TRACK_KEYS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "source", "medium", "campaign",
  "gclid", "gbraid", "wbraid", "dclid", "fbclid", "msclkid", "tblci", "obclid", "dicbo", "ttclid",
  "li_fat_id", "twclid", "ScCid", "epik", "rdt_cid", "qclid",
];

/**
 * Conversion tags fired on the thank-you page. Add ids to switch them on, e.g.
 *   google: [{ id: "AW-XXXX", sendTo: "AW-XXXX/abc" }]
 *   meta:   [{ pixelId: "1234567890", event: "Lead" }]
 */
export const thankYouScripts = {
  google: [],
  meta: [],
};
