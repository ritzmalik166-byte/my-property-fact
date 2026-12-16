import { normalizeIndianPhone, validateLeadFields } from "@/lib/leadValidation";
import { leadConfig } from "@/eldeco-sigma3/config/content";
import { SHEET_SCRIPT_URL, getCampaign, landingPathFor } from "@/eldeco-sigma3/config/campaigns";
import { RMW_CRM } from "@/eldeco-sigma3/config/crm";
import { readTracking } from "@/eldeco-sigma3/lib/leadTracking";

const SAFE_TEXT_REGEX = /^[a-zA-Z0-9\s.,!?'\-]+$/;

export class EnquiryValidationError extends Error {
  constructor(fieldErrors) {
    super(Object.values(fieldErrors)[0] || "Please check the form and try again.");
    this.name = "EnquiryValidationError";
    this.fieldErrors = fieldErrors;
  }
}

export function extractEnquiryValues(form) {
  const data = new FormData(form);
  return {
    name: String(data.get("name") ?? "").trim(),
    email: String(data.get("email") ?? "").trim(),
    phone: String(data.get("phone") ?? "").trim(),
    message: String(data.get("message") ?? "").trim(),
    source: String(data.get("source") ?? "").trim(),
    consent: data.get("consent") === "on",
  };
}

export function validateEnquiry(values) {
  const v = validateLeadFields(values);
  const errors = {};
  if (v.name) errors.name = v.name;
  if (v.phone) errors.phone = v.phone;
  if (v.email) errors.email = v.email;
  if (values.message) {
    if (values.message.length > 500) errors.message = "Message must be 500 characters or less";
    else if (!SAFE_TEXT_REGEX.test(values.message))
      errors.message = "Please use letters, numbers and basic punctuation only";
  }
  if (!values.consent) errors.consent = "Please accept the consent to continue";
  return errors;
}

function getUtm(campaign) {
  if (typeof window === "undefined") return {};
  const t = readTracking();
  return {
    // Fall back when the URL has no UTMs (e.g. gclid-only auto-tagging), so 4QT never gets an empty source.
    fld1: t.utm_source || t.source || campaign?.platform || "",
    fld2: t.utm_campaign || t.campaign || campaign?.campaign || "",
    fld3: t.utm_medium || t.medium || (t.gclid || t.gbraid || t.wbraid ? "cpc" : ""),
    fld4: t.utm_term ?? new URLSearchParams(window.location.search).get("utm_keyword") ?? "",
  };
}

/** Google Sheet — fire-and-forget, `no-cors` (opaque response, so it can't decide success). */
async function submitToSheet(values, campaign) {
  const scriptUrl = campaign.sheet?.scriptUrl || SHEET_SCRIPT_URL || leadConfig.scriptUrl;
  if (!campaign.sheet || !scriptUrl) return;
  const t = readTracking();
  const now = new Date();
  const body = new FormData();
  body.append("sheetName", campaign.sheet.sheetName || "Sheet1");
  body.append("Name", values.name);
  body.append("Email", values.email);
  body.append("Phone", normalizeIndianPhone(values.phone));
  body.append("Message", values.message || "");
  body.append("Form", values.source || "");
  body.append("Campaign", campaign.campaign);
  body.append("Page", landingPathFor(campaign.key));
  body.append("utm_source", t.utm_source ?? "");
  body.append("utm_medium", t.utm_medium ?? "");
  body.append("utm_campaign", t.utm_campaign ?? "");
  body.append("utm_term", t.utm_term ?? "");
  body.append("utm_content", t.utm_content ?? "");
  body.append("Click ID", t.gclid || t.fbclid || t.tblci || t.obclid || t.msclkid || t.ttclid || t.li_fat_id || "");
  body.append("Page URL", window.location.href);
  body.append("Time", now.toLocaleTimeString("en-IN", { hour12: true, timeZone: "Asia/Kolkata" }));
  body.append("Date", now.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }));
  try {
    await fetch(scriptUrl, { method: "POST", body, mode: "no-cors" });
  } catch {
    /* sheet is a secondary sink — CRM result decides success */
  }
}

/** RMW CRM (crm.ritzmediaworld.com) — same payload as the vendor's landing-page snippet. */
async function submitToRmwCrm(values, campaign) {
  const t = readTracking();
  const data = {
    ...t,
    name: values.name,
    email: values.email,
    phone: normalizeIndianPhone(values.phone),
    message: [values.source, values.message].filter(Boolean).join(" | "),
    api_key: RMW_CRM.apiKey,
    form_name: `${leadConfig.crm.project} - ${campaign.campaign} (${landingPathFor(campaign.key)})`,
    page_url: window.location.href,
  };
  if (!data.source) data.source = campaign.platform;
  if (!data.campaign) data.campaign = campaign.campaign;

  const res = await fetch(RMW_CRM.endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const r = await res.json().catch(() => ({}));
  if (!res.ok || !r.success) throw new Error(r.message || "Could not submit your enquiry. Please try again.");
}

/** Eldeco 4eRealty CRM via the existing server route. */
async function submitToEldecoCrm(values, campaign) {
  const res = await fetch("/api/crm-lead", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mob: normalizeIndianPhone(values.phone),
      email: values.email,
      name: values.name,
      city: leadConfig.crm.city,
      location: leadConfig.crm.location,
      project: leadConfig.crm.project,
      remark: [values.source, values.message].filter(Boolean).join(" | "),
      url: `${window.location.host}${window.location.pathname}`,
      uniqueId: `${Date.now()}${Math.floor(Math.random() * 9000 + 1000)}`,
      ...getUtm(campaign),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Could not submit your enquiry. Please try again.");
}

const CRM_SENDERS = { rmw: submitToRmwCrm, eldeco: submitToEldecoCrm };

/**
 * Validates, then sends the lead to the sheet + every CRM mapped for this page.
 * Succeeds when at least one CRM accepts it (or, with no CRM mapped, once the sheet is sent).
 */
export async function submitEnquiry(form, campaignKey = "home") {
  const values = extractEnquiryValues(form);
  const errors = validateEnquiry(values);
  if (Object.keys(errors).length) throw new EnquiryValidationError(errors);

  const campaign = getCampaign(campaignKey);
  const crmNames = (campaign.crms ?? []).filter((c) => CRM_SENDERS[c]);
  const [, ...results] = await Promise.allSettled([
    submitToSheet(values, campaign),
    ...crmNames.map((c) => CRM_SENDERS[c](values, campaign)),
  ]);

  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[eldeco-sigma3] CRM "${crmNames[i]}" failed:`, r.reason);
  });
  if (results.length && results.every((r) => r.status === "rejected")) {
    throw results[0].reason instanceof Error ? results[0].reason : new Error("Could not submit your enquiry.");
  }
}
