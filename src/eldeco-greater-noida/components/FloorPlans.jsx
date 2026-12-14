"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { floorPlans } from "@/eldeco-greater-noida/config/content";
import { useEnquiry } from "@/eldeco-greater-noida/context/EnquiryContext";
import { LockIcon } from "./ui/Icons";
import { Eyebrow, SplitText } from "./ui/Text";

export default function FloorPlans() {
  const { openEnquiry } = useEnquiry();
  const [activeId, setActiveId] = useState(floorPlans.plans[0].id);
  const plan = floorPlans.plans.find((p) => p.id === activeId) ?? floorPlans.plans[0];
  const frameRef = useRef(null);

  // Cursor spotlight: a small sharp window over the blurred plan (pointer devices only).
  const onMove = (e) => {
    const el = frameRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const request = () => openEnquiry(`Request ${plan.tab} Floor Plan`, `Floor Plan ${plan.tab}`);

  return (
    <section id="floor-plans" className="s3-dark relative overflow-hidden bg-[#33251f] py-14 text-[#fcf7ee] sm:py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16 lg:px-10">
        <div>
          <Eyebrow light>{floorPlans.eyebrow}</Eyebrow>
          <SplitText
            text={floorPlans.title}
            italicWords={["home"]}
            className="mt-4 text-[1.6rem] leading-[1.2] sm:text-[2rem] lg:text-[2.4rem]"
          />
          <p data-reveal className="mt-6 max-w-md text-white/60">
            Thoughtfully planned 3 & 4 BR corner residences with just four homes per floor — designed for light, cross-ventilation and privacy.
          </p>

          <div data-reveal className="mt-8 inline-flex rounded-md border border-white/15 p-1.5" role="tablist" aria-label="Plan type">
            {floorPlans.plans.map((p) => {
              const active = p.id === activeId;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveId(p.id)}
                  className={`relative rounded-md px-7 py-3 text-sm font-medium transition-colors duration-300 ${
                    active ? "text-[#33251f]" : "text-white/70 hover:text-white"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="s3-plan-tab"
                      className="absolute inset-0 rounded-md bg-[#f9d4a1]"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  ) : null}
                  <span className="relative">{p.tab}</span>
                </button>
              );
            })}
          </div>

          <div data-reveal className="mt-8 grid max-w-md grid-cols-2 gap-6 border-t border-white/10 pt-6">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-white/50">Size Range</p>
              <p className="mt-1 text-xl font-semibold">{plan.sizes}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-white/50">Preview</p>
              <p className="mt-1 text-xl font-semibold">{plan.caption}</p>
            </div>
          </div>
        </div>

        <div
          ref={frameRef}
          onMouseMove={onMove}
          data-reveal
          className="s3-plan-frame group relative aspect-[4/3] overflow-hidden rounded-lg bg-[#fcf7ee]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={plan.id}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Image src={plan.image} alt={plan.caption} fill sizes="(min-width:1024px) 55vw, 100vw" className="scale-110 object-cover blur-[10px]" />
              <div className="s3-plan-spot absolute inset-0">
                <Image src={plan.image} alt="" fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-[#33251f]/35" />

          <div className="absolute inset-0 grid place-items-center p-6">
            <div className="s3-glass flex max-w-full flex-col items-center rounded-lg px-6 py-6 text-center sm:px-8 sm:py-7">
              <span className="grid size-11 place-items-center rounded-full bg-[#f9d4a1] text-[#33251f]">
                <LockIcon className="size-5" />
              </span>
              <p className="mt-4 text-xl font-semibold sm:text-2xl">{plan.tab} Floor Plan</p>
              <p className="mt-1 text-sm text-white/70">Detailed layout shared on request</p>
              <button type="button" onClick={request} className="s3-cta s3-cta--gold mt-5">
                Unlock Plan
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
