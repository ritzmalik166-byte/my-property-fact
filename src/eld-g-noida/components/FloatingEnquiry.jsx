"use client";

import { useEffect, useState } from "react";
import { useEnquiryModal } from "@/eld-g-noida/context/EnquiryModalContext";
import { cx } from "@/eld-g-noida/components/ui/primitives";

/**
 * Floating "Enquire Now" button, fixed bottom-right on every screen size.
 * Opens the popup enquiry form. Sits above the page (z-40) but below the
 * header (z-50), the popup (z-100) and the lightbox (z-110); it hides while the
 * popup is open. Respects the iPhone home-indicator safe area.
 */
export default function FloatingEnquiry() {
  const { open, openEnquiry } = useEnquiryModal();
  const [ready, setReady] = useState(false);

  // Soft fade-in once the page has painted (CSS transition only).
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 600);
    return () => window.clearTimeout(t);
  }, []);

  const visible = ready && !open;

  return (
    <div
      className={cx(
        "fixed z-40 transition-opacity duration-500 motion-reduce:transition-none",
        visible ? "opacity-100" : "pointer-events-none opacity-0",
      )}
      style={{
        right: "max(16px, env(safe-area-inset-right))",
        bottom: "max(16px, env(safe-area-inset-bottom))",
      }}
    >
      <button
        type="button"
        aria-hidden={!visible}
        tabIndex={visible ? 0 : -1}
        onClick={() => openEnquiry("Enquire Now", "Floating Button - Enquire Now")}
        className="inline-flex items-center gap-2 rounded-[8px] border border-[#d6eae24d] bg-[#147b58] px-4 py-3 text-[14px] font-medium leading-[20px] tracking-[0.2px] text-white shadow-[0_10px_30px_-8px_rgba(5,56,26,0.55)] transition-colors duration-300 hover:bg-[#0b4d36] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f9d4a1] md:px-5 md:py-[14px] md:text-[15px]"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4V5.5Z" strokeLinejoin="round" />
          <path d="M8 9h8M8 12h5" strokeLinecap="round" />
        </svg>
        Enquire Now
      </button>
    </div>
  );
}
