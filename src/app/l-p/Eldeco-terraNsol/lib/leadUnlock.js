/*
  Remembers that this visitor has submitted an enquiry, so gated content
  (the Location map) unlocks — including after the thank-you page sends them back.
*/
const FLAG_KEY = "ets_lead_submitted";

/** Sections the thank-you page may send the visitor back to (allow-list, no open redirect). */
export const RETURN_SECTIONS = ["location"];

export function markLeadSubmitted() {
  try {
    localStorage.setItem(FLAG_KEY, String(Date.now()));
  } catch {
    /* storage blocked */
  }
  try {
    sessionStorage.setItem(FLAG_KEY, "1");
  } catch {
    /* storage blocked */
  }
}

export function hasSubmittedLead() {
  if (typeof window === "undefined") return false;
  try {
    if (localStorage.getItem(FLAG_KEY)) return true;
  } catch {
    /* storage blocked */
  }
  try {
    return Boolean(sessionStorage.getItem(FLAG_KEY));
  } catch {
    return false;
  }
}
