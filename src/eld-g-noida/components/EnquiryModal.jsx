"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useEnquiryModal } from "@/eld-g-noida/context/EnquiryModalContext";
import { lockScroll } from "@/eld-g-noida/components/SmoothScroll";
import EnquiryForm from "@/eld-g-noida/components/EnquiryForm";

/**
 * Popup enquiry form, opened by every CTA on the page via
 * useEnquiryModal().openEnquiry(title, source).
 */
export default function EnquiryModal() {
  const { open, title, source, brochure, closeEnquiry } = useEnquiryModal();
  const [mounted, setMounted] = useState(false);
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const lastFocus = useRef(null);

  // Mount on open; animate out before unmounting on close.
  useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement;
      setMounted(true);
      return undefined;
    }
    if (!mounted) return undefined;
    // Stop a still-running open animation so it can't fight the close.
    gsap.killTweensOf([panelRef.current, overlayRef.current]);
    const tl = gsap.timeline({ onComplete: () => setMounted(false) });
    tl.to(panelRef.current, { autoAlpha: 0, y: 20, scale: 0.98, duration: 0.25, ease: "power2.in" }).to(
      overlayRef.current,
      { autoAlpha: 0, duration: 0.2 },
      "<0.05",
    );
    return () => tl.kill();
  }, [open, mounted]);

  useEffect(() => {
    if (!mounted || !open) return undefined;
    lockScroll(true);
    gsap.killTweensOf([panelRef.current, overlayRef.current]);
    gsap.fromTo(overlayRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power1.out" });
    gsap.fromTo(
      panelRef.current,
      { autoAlpha: 0, y: 28, scale: 0.97 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out", delay: 0.05 },
    );
    const t = setTimeout(() => panelRef.current?.querySelector("input[name='name']")?.focus(), 120);

    const onKey = (e) => {
      if (e.key === "Escape") closeEnquiry();
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll("button, input:not([type='hidden']):not([tabindex='-1']), a[href]");
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      lastFocus.current?.focus?.();
    };
  }, [mounted, open, closeEnquiry]);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6" role="presentation">
      <div ref={overlayRef} className="absolute inset-0 bg-[#05381acc] backdrop-blur-[6px]" onClick={closeEnquiry} aria-hidden="true" />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sg-enquiry-title"
        data-lenis-prevent
        className="relative grid max-h-[92svh] w-full max-w-[480px] overflow-y-auto rounded-t-[24px] bg-white shadow-[0_30px_80px_-20px_rgba(5,56,26,0.55)] sm:rounded-[24px]"
      >
        {/* Form side */}
        <div className="relative px-5 pb-7 pt-8 sm:px-8 md:px-9 md:py-10">
          <button
            type="button"
            onClick={closeEnquiry}
            aria-label="Close enquiry form"
            className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-[#f8fffe] text-[#05381a] transition-colors duration-300 hover:bg-[#d6eae2]"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>

          <p className="text-[12px] font-medium uppercase leading-[18px] tracking-[1.3px] text-[#0b4d36]">Eldeco New Launch · Greater Noida</p>
          <h2
            id="sg-enquiry-title"
            className="mt-2 pr-10 font-['SG_Outfit'] text-[26px] font-semibold leading-[34px] tracking-[-0.5px] text-[#1d1c16] md:text-[30px] md:leading-[38px]"
          >
            {title || "Enquire Now"}
          </h2>
          <p className="mb-6 mt-2 text-[14px] leading-[22px] text-[#1d1c16b3]">
            {brochure
              ? "Share your details and our property expert will call you back with the brochure, prices and offers."
              : "Share your details and our property expert will call you back with prices, floor plans and offers."}
          </p>
          <EnquiryForm
            source={source || title || "Popup"}
            submitLabel={brochure ? "Request Brochure" : "Get a Call Back"}
          />
        </div>
      </div>
    </div>
  );
}
