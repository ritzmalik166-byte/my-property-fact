"use client";

import { useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEnquiry } from "@/eldeco-greater-noida/context/EnquiryContext";
import { hero, leadConfig, site } from "@/eldeco-greater-noida/config/content";
import EnquiryForm from "./EnquiryForm";
import { lockScroll } from "./SmoothScroll";
import { CloseIcon } from "./ui/Icons";

const AUTO_KEY = "eldeco-greater-noida-auto-popup";

export default function EnquiryModal() {
  const { open, title, source, openEnquiry, closeEnquiry } = useEnquiry();

  // Lock scroll + Esc to close.
  useEffect(() => {
    if (!open) return undefined;
    lockScroll(true);
    const onKey = (e) => e.key === "Escape" && closeEnquiry();
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeEnquiry]);

  // Auto-open once per session, unless the visitor already submitted.
  useEffect(() => {
    let seen = false;
    try {
      seen =
        !!sessionStorage.getItem(AUTO_KEY) ||
        !!sessionStorage.getItem(leadConfig.sessionSubmittedKey);
    } catch {
      seen = true;
    }
    if (seen) return undefined;
    const t = window.setTimeout(() => {
      try {
        sessionStorage.setItem(AUTO_KEY, "1");
      } catch {
        /* ignore */
      }
      openEnquiry("Unlock the EOI Offer", "Auto Popup");
    }, leadConfig.autoPopupDelayMs);
    return () => window.clearTimeout(t);
  }, [openEnquiry]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="s3-modal"
          className="fixed inset-0 z-[1000] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          data-lenis-prevent
        >
          <button
            type="button"
            aria-label="Close enquiry form"
            onClick={closeEnquiry}
            className="absolute inset-0 cursor-default bg-[#1c120d]/70 backdrop-blur-md"
          />
          <motion.div
            initial={{ y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="s3-dark relative grid max-h-[92svh] w-full max-w-[880px] overflow-y-auto rounded-t-xl bg-[#3d2a20] text-[#fcf7ee] shadow-[0_40px_120px_rgba(0,0,0,0.5)] sm:rounded-lg md:grid-cols-[1fr_1.1fr]"
          >
            <div className="relative hidden min-h-[520px] overflow-hidden md:block">
              <Image src={hero.imageMobile} alt="" fill sizes="440px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3d2a20] via-[#3d2a20]/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-8">
                <p className="text-[0.65rem] uppercase tracking-[0.3em] text-[#f9d4a1]">EOI Offer</p>
                <div className="mt-3 flex gap-6">
                  {hero.eoi.map((e) => (
                    <div key={e.label}>
                      <p className="text-2xl font-semibold">{e.value}</p>
                      <p className="text-xs opacity-70">{e.label}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-sm opacity-80">
                  3 & 4 BR from <span className="text-[#f9d4a1]">{site.startingPrice}</span>
                </p>
              </div>
            </div>

            <div className="relative p-6 pb-8 sm:p-10">
              <button
                type="button"
                onClick={closeEnquiry}
                aria-label="Close"
                className="absolute right-4 top-4 grid size-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[#f9d4a1] hover:text-[#f9d4a1]"
              >
                <CloseIcon />
              </button>
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-white/20 sm:hidden" />
              <p className="text-[0.65rem] uppercase tracking-[0.3em] text-[#f9d4a1]">{site.name}</p>
              <h3 className="mt-2 pr-10 text-[1.6rem] font-semibold leading-tight sm:text-[2rem]">{title}</h3>
              <p className="mb-7 mt-2 text-sm text-white/60">
                Share your details and our property expert will get in touch shortly.
              </p>
              <EnquiryForm source={source || title} compact />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
