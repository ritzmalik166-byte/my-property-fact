import { brochure } from "@/eld-g-noida/config/content";

const FLAG = "egn-brochure-requested";

/** Starts the brochure PDF download (same-origin file, so `download` is honoured). */
export function downloadBrochure() {
  if (typeof document === "undefined") return;
  const a = document.createElement("a");
  a.href = brochure.href;
  a.download = brochure.fileName;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Remembers (for this tab) that the lead asked for the brochure, so the thank-you page can offer it again. */
export function markBrochureRequested() {
  try {
    sessionStorage.setItem(FLAG, "1");
  } catch {
    /* private mode */
  }
}

export function wasBrochureRequested() {
  try {
    return sessionStorage.getItem(FLAG) === "1";
  } catch {
    return false;
  }
}
