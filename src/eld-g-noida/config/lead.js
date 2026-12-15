/**
 * Lead settings shared by every Eldeco Greater Noida page. Per-page routing
 * (campaign label, CRMs, Google Sheet tab, thank-you path) lives in
 * config/campaigns.js; thank-you conversion tags in config/thankYouScripts.js.
 */
export const leadConfig = {
  project: "Eldeco Greater Noida",
  city: "Greater Noida",
  location: "Greater Noida",
  apiPath: "/eldeco-greater-noida/api/enquiry",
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
