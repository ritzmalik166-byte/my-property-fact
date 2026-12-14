/**
 * CRM endpoints used by the campaign map (config/campaigns.js → `crms`).
 * The RMW key is a public "lead capture" key (the vendor snippet ships it in the
 * browser), so it is safe client-side; override it with the env var if rotated.
 */
export const RMW_CRM = {
  endpoint: "https://crm.ritzmediaworld.com/api/public/leads",
  apiKey: process.env.NEXT_PUBLIC_RMW_CRM_API_KEY || "lc_bSt6g11g4tRXSKds7120ZIIpwzk3VI-n",
};

/** Click IDs / UTM keys remembered from the landing URL and sent with every lead. */
export const TRACK_KEYS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "source", "medium", "campaign",
  "gclid", "gbraid", "wbraid", "dclid", "fbclid", "msclkid", "tblci", "obclid", "dicbo", "ttclid",
  "li_fat_id", "twclid", "ScCid", "epik", "rdt_cid", "qclid",
];
