/**
 * MODEL — Eldeco Greater Noida enquiry.
 * Owns the lead's shape, its validation rules, and delivery to the CRMs.
 * Runs on the server only (called from controllers/enquiryController.js).
 */
import { normalizeIndianPhone, validateLeadFields } from "@/lib/leadValidation";
import { POST as eldecoCrmHandler } from "@/app/api/crm-lead/route";
import { RMW_CRM, TRACK_KEYS, leadConfig } from "@/eld-g-noida/config/lead";

const SAFE_TEXT = /^[\p{L}\p{N}\s.,!?'"&()\-/:@#+;]+$/u;
const MAX_FIELD = 200;

const str = (v, max = MAX_FIELD) => String(v ?? "").trim().slice(0, max);

/** Builds a clean enquiry from an untrusted request body. */
export function createEnquiry(body = {}) {
  const tracking = {};
  const raw = body.tracking && typeof body.tracking === "object" ? body.tracking : {};
  [...TRACK_KEYS, "landing_page", "referrer"].forEach((k) => {
    const v = str(raw[k], 500);
    if (v) tracking[k] = v;
  });

  return {
    name: str(body.name, 80),
    email: str(body.email, 120),
    phone: str(body.phone, 20),
    message: str(body.message, 500),
    source: str(body.source, 80),
    consent: body.consent === true,
    pageUrl: str(body.pageUrl, 500),
    tracking,
  };
}

/** Returns `{ field: message }` for each invalid field (empty when valid). */
export function validateEnquiry(enquiry) {
  const v = validateLeadFields(enquiry);
  const errors = {};
  if (v.name) errors.name = v.name;
  if (v.phone) errors.phone = v.phone;
  if (v.email) errors.email = v.email;
  if (enquiry.message && !SAFE_TEXT.test(enquiry.message)) {
    errors.message = "Please use letters, numbers and basic punctuation only";
  }
  if (enquiry.source && !SAFE_TEXT.test(enquiry.source)) errors.source = "Invalid form source";
  if (!enquiry.consent) errors.consent = "Please accept the consent to continue";
  return errors;
}

const remarkOf = (e) => [e.source, e.message].filter(Boolean).join(" | ");

async function sendToRmwCrm(e) {
  const payload = {
    ...e.tracking,
    name: e.name,
    email: e.email,
    phone: normalizeIndianPhone(e.phone),
    message: remarkOf(e),
    api_key: RMW_CRM.apiKey,
    form_name: `${leadConfig.project} - ${leadConfig.campaign} (/eldeco-greater-noida)`,
    page_url: e.pageUrl,
  };
  if (!payload.source) payload.source = leadConfig.platform;
  if (!payload.campaign) payload.campaign = leadConfig.campaign;

  const res = await fetch(RMW_CRM.endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || `RMW CRM responded with ${res.status}`);
}

/** Reuses the shared Eldeco 4eRealty handler so its credentials live in one place. */
async function sendToEldecoCrm(e) {
  let url = "";
  try {
    const u = new URL(e.pageUrl);
    url = `${u.host}${u.pathname}`;
  } catch {
    /* keep empty */
  }
  const req = new Request("http://internal/api/crm-lead", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mob: normalizeIndianPhone(e.phone),
      email: e.email,
      name: e.name,
      city: leadConfig.city,
      location: leadConfig.location,
      project: leadConfig.project,
      remark: remarkOf(e),
      url,
      uniqueId: `${Date.now()}${Math.floor(Math.random() * 9000 + 1000)}`,
      fld1: e.tracking.utm_source ?? "",
      fld2: e.tracking.utm_campaign ?? "",
      fld3: e.tracking.utm_medium ?? "",
      fld4: e.tracking.utm_term ?? "",
    }),
  });
  const res = await eldecoCrmHandler(req);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Eldeco CRM responded with ${res.status}`);
  }
}

/** Optional Google Sheet copy — never decides success. */
async function sendToSheet(e) {
  const { scriptUrl, sheetName } = leadConfig.sheet ?? {};
  if (!scriptUrl) return;
  const now = new Date();
  const body = new URLSearchParams({
    sheetName,
    Name: e.name,
    Email: e.email,
    Phone: normalizeIndianPhone(e.phone),
    Message: e.message,
    Form: e.source,
    Campaign: leadConfig.campaign,
    Page: "/eldeco-greater-noida",
    utm_source: e.tracking.utm_source ?? "",
    utm_medium: e.tracking.utm_medium ?? "",
    utm_campaign: e.tracking.utm_campaign ?? "",
    utm_term: e.tracking.utm_term ?? "",
    utm_content: e.tracking.utm_content ?? "",
    "Page URL": e.pageUrl,
    Time: now.toLocaleTimeString("en-IN", { hour12: true, timeZone: "Asia/Kolkata" }),
    Date: now.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
  });
  await fetch(scriptUrl, { method: "POST", body }).catch(() => {});
}

const SENDERS = { rmw: sendToRmwCrm, eldeco: sendToEldecoCrm };

/**
 * Delivers the lead to every configured CRM (and the sheet, if set).
 * Resolves when at least one CRM accepts it; otherwise throws.
 */
export async function saveEnquiry(enquiry) {
  const names = leadConfig.crms.filter((c) => SENDERS[c]);
  const [, ...results] = await Promise.allSettled([
    sendToSheet(enquiry),
    ...names.map((c) => SENDERS[c](enquiry)),
  ]);

  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[eldeco-greater-noida] CRM "${names[i]}" failed:`, r.reason);
  });
  if (results.length && results.every((r) => r.status === "rejected")) {
    throw new Error("Could not submit your enquiry. Please try again.");
  }
}
