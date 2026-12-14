"use client";

import { useEffect, useRef, useState } from "react";
import { useEnquiry } from "@/eldeco-greater-noida/context/EnquiryContext";
import { ArrowIcon } from "./ui/Icons";

const R = 20;
const C = 2 * Math.PI * R;

export default function FloatingActions() {
  const { openEnquiry } = useEnquiry();
  const [show, setShow] = useState(false);
  const ringRef = useRef(null);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setShow(y > window.innerHeight * 0.6);
      if (ringRef.current) ringRef.current.style.strokeDashoffset = String(C - (max > 0 ? y / max : 0) * C);
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Desktop: back to top with scroll-progress ring */}
      <div className={`s3-float fixed bottom-6 right-6 z-[800] hidden lg:block ${show ? "is-visible" : ""}`}>
        <a href="#top" aria-label="Back to top" className="relative grid size-12 place-items-center rounded-full bg-[#33251f] text-[#fcf7ee] shadow-lg">
          <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
            <circle cx="24" cy="24" r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
            <circle
              ref={ringRef}
              cx="24"
              cy="24"
              r={R}
              fill="none"
              stroke="#f9d4a1"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C}
            />
          </svg>
          <ArrowIcon className="size-4 -rotate-90" />
        </a>
      </div>

      {/* Mobile & tablet: single enquire bar */}
      <div className={`s3-mbar fixed inset-x-0 bottom-0 z-[800] p-3 lg:hidden ${show ? "is-visible" : ""}`} style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <button
          type="button"
          onClick={() => openEnquiry("Book a Site Visit", "Mobile Sticky Bar")}
          className="s3-cta s3-cta--gold w-full justify-center shadow-[0_12px_30px_rgba(28,18,13,0.35)]"
        >
          Enquire Now <ArrowIcon className="size-4" />
        </button>
      </div>
    </>
  );
}
