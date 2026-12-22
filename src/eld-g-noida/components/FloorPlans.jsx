"use client";

import { useEffect, useRef, useState } from "react";
import { noCacheSrc } from "@/eld-g-noida/lib/noCacheSrc";
import gsap from "gsap";
import { assets, floorPlans } from "@/eld-g-noida/config/content";
import { useEnquiryModal } from "@/eld-g-noida/context/EnquiryModalContext";
import { Container, Section, SectionHeading, cx, pill } from "@/eld-g-noida/components/ui/primitives";

/** 6. FLOOR PLANS — tabbed previewer; the plan sits blurred behind a "request" card. */
export default function FloorPlans() {
  const { openEnquiry } = useEnquiryModal();
  const [activeKey, setActiveKey] = useState(floorPlans.tabs[0].key);
  const panelRef = useRef(null);
  const tab = floorPlans.tabs.find((t) => t.key === activeKey) ?? floorPlans.tabs[0];

  // Price cards ask for a plan (e.g. "4bhk") through a window event.
  useEffect(() => {
    const onPlan = (e) => {
      const match = floorPlans.tabs.find((t) => t.plans.includes(e.detail) || t.key === e.detail);
      if (match) setActiveKey(match.key);
    };
    window.addEventListener("sg:floorplan", onPlan);
    return () => window.removeEventListener("sg:floorplan", onPlan);
  }, []);

  // Soft cross-fade of the panel content when the tab changes.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!panelRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      panelRef.current.querySelectorAll("[data-fp-fade]"),
      { autoAlpha: 0, y: 12 },
      { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", stagger: 0.06 },
    );
  }, [activeKey]);

  const onTabKey = (e, i) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = floorPlans.tabs.length;
    const next = floorPlans.tabs[(i + (e.key === "ArrowRight" ? 1 : n - 1)) % n];
    setActiveKey(next.key);
    document.getElementById(`sg-fp-tab-${next.key}`)?.focus();
  };

  return (
    <Section id="floor-plans" className="bg-[#f8fffe]">
      <Container className="flex flex-col gap-8">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading eyebrow={floorPlans.eyebrow} title={floorPlans.title} eyebrowClass="text-[#0b4d36]" titleClass="text-black" />
          <div
            data-reveal
            role="tablist"
            aria-label="Floor plan configurations"
            className="flex shrink-0 items-center gap-2 rounded-full border border-[#147b5880] bg-[#d6eae2] p-[6px]"
          >
            {floorPlans.tabs.map((t, i) => {
              const selected = t.key === activeKey;
              return (
                <button
                  key={t.key}
                  id={`sg-fp-tab-${t.key}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="sg-fp-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveKey(t.key)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={cx(
                    "h-9 rounded-full px-6 text-[15px] font-medium leading-[20px] tracking-[0.2px] transition-colors duration-300",
                    selected ? "bg-[#147b58] text-white" : "text-[#54433c] hover:text-[#147b58]",
                  )}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div data-reveal>
          <div
            ref={panelRef}
            id="sg-fp-panel"
            role="tabpanel"
            aria-labelledby={`sg-fp-tab-${tab.key}`}
            className="grid grid-cols-1 items-center gap-6 rounded-[24px] border border-[#d6eae2] bg-white p-4 sm:p-6 lg:grid-cols-[minmax(0,785fr)_minmax(0,377fr)] lg:gap-8 lg:p-8"
          >
            {/* Blurred plan with frosted "request" card */}
            <div className="relative isolate h-[300px] overflow-hidden border border-[#dac2b8] bg-[#fef9f0] sm:h-[360px] lg:h-[386px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={noCacheSrc(floorPlans.image)}
                alt={`${tab.label} brochure master plan layout (preview)`}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full scale-[1.06] object-cover blur-[8px]"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-[#32302b33] p-6 backdrop-blur-[8px]">
                <button
                  type="button"
                  onClick={() => openEnquiry(`Request ${tab.lockTitle}`, `Floor Plans - ${tab.label} - Master Plan Card`)}
                  className="flex w-full max-w-[320px] flex-col items-center gap-2 rounded-[24px] border border-[#ffffffcc] bg-[#ffffffbf] px-7 py-5 text-center shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] backdrop-blur-[24px] transition-colors duration-300 hover:bg-[#ffffffe6]"
                >
                  <span className="grid size-10 place-items-center rounded-full bg-[#147b5826]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={assets.lock} alt="" width={20} height={20} />
                  </span>
                  <span data-fp-fade className="font-['SG_Outfit'] text-[16px] font-medium leading-[24px] text-black">
                    {tab.lockTitle}
                  </span>
                  <span data-fp-fade className="text-[14px] leading-[22px] tracking-[0.1px] text-[#00000099]">
                    {tab.lockText}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex flex-col items-start gap-5 lg:py-6">
              <p data-fp-fade className="text-[12px] font-medium uppercase leading-[18px] tracking-[1.3px] text-[#147b58] md:text-[13px]">
                {tab.eyebrow}
              </p>
              <h3 data-fp-fade className="font-['SG_Outfit'] text-[22px] font-semibold leading-[30px] tracking-[-0.2px] text-black md:text-[24px] md:leading-[32px]">
                {tab.title}
              </h3>
              <p data-fp-fade className="text-[15px] leading-[26px] text-black md:text-[16px] lg:text-[18px] lg:leading-[28px]">
                {tab.text}
              </p>
              <button
                type="button"
                className={pill.solid}
                onClick={() => openEnquiry(`Request ${tab.label} Floor Plan`, `Floor Plans - ${tab.label} - Request Plan`)}
              >
                Request Plan
              </button>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
