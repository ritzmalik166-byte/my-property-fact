import { leadConfig } from "@/eld-g-noida/config/lead";
import { thankYouPathFor } from "@/eld-g-noida/config/campaigns";
import { readTracking } from "@/eld-g-noida/lib/tracking";

export class EnquiryFieldError extends Error {
  constructor(fieldErrors) {
    super(Object.values(fieldErrors)[0] || "Please check the form and try again.");
    this.name = "EnquiryFieldError";
    this.fieldErrors = fieldErrors;
  }
}

/** Reads the enquiry form into the payload the controller expects. */
export function readEnquiryForm(form) {
  const data = new FormData(form);
  const get = (k) => String(data.get(k) ?? "").trim();
  return {
    name: get("name"),
    email: get("email"),
    phone: get("phone"),
    message: get("message"),
    source: get("source"),
    website: get("website"),
    consent: data.get("consent") === "on",
  };
}

/** POSTs the enquiry (with its page key) to the controller. Resolves with the redirect path. */
export async function postEnquiry(values, campaignKey = "home") {
  const res = await fetch(leadConfig.apiPath, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...values, campaignKey, pageUrl: window.location.href, tracking: readTracking() }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 422 && data.fieldErrors) throw new EnquiryFieldError(data.fieldErrors);
  if (!res.ok || !data.ok) throw new Error(data.error || "Could not submit your enquiry. Please try again.");
  return data.redirect || thankYouPathFor(campaignKey);
}
