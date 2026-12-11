import { normalizeIndianPhone, validateLeadFields } from "@/lib/leadValidation";
import { leadConfig } from "@/eldeco-sigma3/config/content";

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

function getUtm() {
  if (typeof window === "undefined") return {};
  const q = new URLSearchParams(window.location.search);
  return {
    fld1: (q.get("utm_source") ?? "").trim(),
    fld2: (q.get("utm_campaign") ?? "").trim(),
    fld3: (q.get("utm_medium") ?? "").trim(),
    fld4: (q.get("utm_term") ?? q.get("utm_keyword") ?? "").trim(),
  };
}

async function submitToSheet(values) {
  if (!leadConfig.scriptUrl) return;
  const now = new Date();
  const body = new FormData();
  body.append("sheetName", leadConfig.sheetName);
  body.append("Name", values.name);
  body.append("Email", values.email);
  body.append("Phone", normalizeIndianPhone(values.phone));
  body.append("Message", values.message || values.source || "No Message");
  body.append("Time", now.toLocaleTimeString("en-US", { hour12: true }));
  body.append("Date", now.toLocaleDateString("en-US"));
  try {
    await fetch(leadConfig.scriptUrl, { method: "POST", body, mode: "no-cors" });
  } catch {
    /* sheet is a secondary sink — CRM result decides success */
  }
}

async function submitToCrm(values) {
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
      ...getUtm(),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Could not submit your enquiry. Please try again.");
}

export async function submitEnquiry(form) {
  const values = extractEnquiryValues(form);
  const errors = validateEnquiry(values);
  if (Object.keys(errors).length) throw new EnquiryValidationError(errors);
  await Promise.all([submitToCrm(values), submitToSheet(values)]);
}
