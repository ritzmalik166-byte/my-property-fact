/**
 * Lead settings shared by every Eldeco Greater Noida page. Per-page routing
 * (campaign label, CRMs, Google Sheet tab, thank-you path) lives in
 * config/campaigns.js; thank-you conversion tags in config/thankYouScripts.js.
 */
export const leadConfig = {
  project: "Eldeco Greater Noida",
  /** Project name sent to the Eldeco CRM, RMW CRM and Google Sheet. */
  crmProject: "Eldeco Sigma 3",
  city: "Greater Noida",
  location: "Greater Noida",
  apiPath: "/eldeco-greater-noida/api/enquiry",
  submittedKey: "eldeco-greater-noida-lead-submitted",
};

/**
 * Eldeco 4eRealty CRM — called directly (server-side) with the same endpoint,
 * login and channel as the shared /api/crm-lead route, so this page can send its
 * own source ("google-ppc") without changing the route other pages use.
 */
export const ELDECO_CRM = {
  endpoint: "https://eldeco.4erealty.com/WebCreate.aspx",
  uid: process.env.CRM_RITZ_UID ?? "fourqt",
  pwd: process.env.CRM_RITZ_PWD ?? "wn9mxO76f34=",
  channel: "RGA",
  /** Source name registered in the Eldeco CRM (same as /api/crm-lead). Used when a page has no `eldecoSrc`. */
  defaultSrc: "Ritz Google",
};

export const RMW_CRM = {
  endpoint: "https://crm.ritzmediaworld.com/api/public/leads",
  apiKey: process.env.NEXT_PUBLIC_RMW_CRM_API_KEY || "lc_bSt6g11g4tRXSKds7120ZIIpwzk3VI-n",
};

/** UTM tags / ad click ids remembered from the landing URL and sent with each lead. */
export const TRACK_KEYS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "source", "medium", "campaign",
  "gclid", "gbraid", "wbraid", "dclid", "fbclid", "msclkid", "tblci", "obclid", "dicbo", "ttclid",
  "li_fat_id", "twclid", "ScCid", "epik", "rdt_cid", "qclid", "utm_keyword",
];
