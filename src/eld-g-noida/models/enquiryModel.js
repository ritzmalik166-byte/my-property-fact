/**
 * MODEL — Eldeco Greater Noida enquiry.
 * Owns the lead's shape, its validation rules, and delivery to the CRMs.
 * Runs on the server only (called from controllers/enquiryController.js).
 */
import { normalizeIndianPhone, validateLeadFields } from "@/lib/leadValidation";
import { ELDECO_CRM, RMW_CRM, TRACK_KEYS, leadConfig } from "@/eld-g-noida/config/lead";
import { SHEET_SCRIPT_URL, getCampaign, landingPathFor } from "@/eld-g-noida/config/campaigns";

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
    // Unknown page keys fall back to the main (Google) page.
    campaignKey: getCampaign(str(body.campaignKey, 10)).key,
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
  return errors;
}

const remarkOf = (e) => [e.source, e.message].filter(Boolean).join(" | ");

async function sendToRmwCrm(e, campaign) {
  const payload = {
    ...e.tracking,
    name: e.name,
    email: e.email,
    phone: normalizeIndianPhone(e.phone),
    message: remarkOf(e),
    project: leadConfig.crmProject,
    api_key: RMW_CRM.apiKey,
    form_name: `${leadConfig.crmProject} - ${campaign.campaign} (${landingPathFor(campaign.key)})`,
    page_url: e.pageUrl,
    platform: campaign.platform,
  };
  // The page's fixed lead source (e.g. "Google PPC") wins; otherwise the URL's utm_source / platform.
  if (campaign.source) payload.source = campaign.source;
  else if (!payload.source) payload.source = payload.utm_source || campaign.platform;
  if (!payload.campaign) payload.campaign = campaign.campaign;

  const res = await fetch(RMW_CRM.endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || `RMW CRM responded with ${res.status}`);
}

/**
 * Eldeco 4eRealty CRM — same request as the shared /api/crm-lead route.
 * `Channel` is the page's `eldecoChannel` ("RBA" on /2–/10), else "RGA".
 * `Src` is the page's `eldecoSrc` (config/campaigns.js): "Ritz Google" on the main page, "Ritz Branding" on /2–/10.
 * `Remark` is the page's `eldecoRemark`: "PPC" on the main page, the source ("ht", "taboola", …) on /2–/10.
 */
const ELDECO_REMARK = "Branding";

async function sendToEldecoCrm(e, campaign) {
  const mob = normalizeIndianPhone(e.phone).replace(/\D/g, "");
  let url = "";
  try {
    const u = new URL(e.pageUrl);
    url = `${u.host}${u.pathname}`;
  } catch {
    /* keep empty */
  }
  const params = new URLSearchParams({
    UID: ELDECO_CRM.uid,
    PWD: ELDECO_CRM.pwd,
    Channel: campaign.eldecoChannel || ELDECO_CRM.channel,
    Src: campaign.eldecoSrc || ELDECO_CRM.defaultSrc,
    ISD: "91",
    Mob: mob,
    Email: e.email,
    name: e.name,
    City: "",
    Location: "",
    Project: leadConfig.crmProject,
    Remark: campaign.eldecoRemark || ELDECO_REMARK,
    url,
    UniqueId: `${Date.now()}${Math.floor(Math.random() * 9000 + 1000)}`,
    fld1: e.tracking.utm_source ?? "",
    fld2: e.tracking.utm_campaign ?? "",
    fld3: e.tracking.utm_medium ?? "",
    fld4: e.tracking.utm_term ?? e.tracking.utm_keyword ?? "",
  });
  // Payload table in the server terminal (password hidden).
  console.table(Object.fromEntries([...params].map(([k, v]) => [k, k === "PWD" ? "******" : v])));
  const res = await fetch(`${ELDECO_CRM.endpoint}?${params.toString()}`, {
    method: "POST",
    cache: "no-store",
    headers: { Accept: "*/*" },
  });
  const reply = (await res.text().catch(() => "")).trim().slice(0, 300);
  console.info(`[eldeco-greater-noida] Eldeco CRM ${res.status} (Src="${params.get("Src")}", source="${campaign.source}"):`, reply || "(empty reply)");
  if (!res.ok) throw new Error(`Eldeco CRM responded with ${res.status}`);
}

/** Google Sheet copy (same Apps Script as /eldeco-sigma3-backup) — never decides success. */
async function sendToSheet(e, campaign) {
  const scriptUrl = campaign.sheet?.scriptUrl || SHEET_SCRIPT_URL;
  if (!campaign.sheet || !scriptUrl) return;
  const t = e.tracking;
  const now = new Date();
  const body = new URLSearchParams({
    sheetName: campaign.sheet.sheetName || "Sheet1",
    Name: e.name,
    Email: e.email,
    Phone: normalizeIndianPhone(e.phone),
    Message: e.message,
    Form: e.source,
    Project: leadConfig.crmProject,
    Source: campaign.source || campaign.platform,
    Campaign: campaign.campaign,
    Page: landingPathFor(campaign.key),
    utm_source: e.tracking.utm_source ?? "",
    utm_medium: e.tracking.utm_medium ?? "",
    utm_campaign: e.tracking.utm_campaign ?? "",
    utm_term: e.tracking.utm_term ?? "",
    utm_content: e.tracking.utm_content ?? "",
    "Click ID": t.gclid || t.fbclid || t.tblci || t.obclid || t.msclkid || t.ttclid || t.li_fat_id || "",
    "Page URL": e.pageUrl,
    Time: now.toLocaleTimeString("en-IN", { hour12: true, timeZone: "Asia/Kolkata" }),
    Date: now.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
  });
  await fetch(scriptUrl, { method: "POST", body }).catch(() => {});
}

const SENDERS = { rmw: sendToRmwCrm, eldeco: sendToEldecoCrm };

/**
 * Delivers the lead to the sheet + every CRM mapped for its page (config/campaigns.js).
 * Resolves when at least one CRM accepts it; otherwise throws.
 */
export async function saveEnquiry(enquiry) {
  const campaign = getCampaign(enquiry.campaignKey);
  const names = (campaign.crms ?? []).filter((c) => SENDERS[c]);
  const [, ...results] = await Promise.allSettled([
    sendToSheet(enquiry, campaign),
    ...names.map((c) => SENDERS[c](enquiry, campaign)),
  ]);

  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[eldeco-greater-noida] CRM "${names[i]}" failed:`, r.reason);
  });
  if (results.length && results.every((r) => r.status === "rejected")) {
    throw new Error("Could not submit your enquiry. Please try again.");
  }
}
