"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, animate, motion } from "framer-motion";
import { pricing } from "@/eldeco-greater-noida/config/content";
import { useEnquiry } from "@/eldeco-greater-noida/context/EnquiryContext";
import { ArrowIcon, ArrowUpRightIcon } from "./ui/Icons";
import { Eyebrow, SplitText } from "./ui/Text";

function AnimatedNumber({ value }) {
  const ref = useRef(null);
  const prev = useRef(value);
  useEffect(() => {
    const controls = animate(prev.current, value, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("en-IN");
      },
    });
    prev.current = value;
    return () => controls.stop();
  }, [value]);
  return <span ref={ref}>{value.toLocaleString("en-IN")}</span>;
}

export default function Pricing() {
  const { openEnquiry } = useEnquiry();
  const [activeId, setActiveId] = useState(pricing.units[0].id);
  const unit = pricing.units.find((u) => u.id === activeId) ?? pricing.units[0];

  const request = (u) =>
    openEnquiry(
      u.priceOnRequest ? `Request Price — ${u.name}` : `Get Price Breakup — ${u.name}`,
      `Price ${u.name}`,
    );

  return (
    <section id="price" className="s3-dark relative overflow-hidden bg-[#542b1b] py-14 text-[#fcf7ee] sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute -right-40 -top-40 hidden size-[520px] lg:block rounded-full bg-[#f9d4a1]/10 blur-[120px]" />
      <div className="relative mx-auto grid max-w-[1440px] gap-8 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-10">
        <div className="flex flex-col">
          <Eyebrow light>{pricing.eyebrow}</Eyebrow>
          <SplitText
            text={pricing.title}
            italicWords={["pricing"]}
            className="mt-4 text-[1.6rem] leading-[1.2] sm:text-[2rem] lg:text-[2.4rem]"
          />

          {/* Unit selector */}
          <div
            role="tablist"
            aria-label="Residence configurations"
            data-reveal-stagger
            className="mt-8 grid grid-cols-3 gap-2 sm:gap-3 lg:mt-10 lg:flex lg:flex-col lg:gap-0"
          >
            {pricing.units.map((u) => {
              const isActive = u.id === activeId;
              return (
                <button
                  key={u.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveId(u.id)}
                  onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setActiveId(u.id)}
                  className={`relative min-w-0 rounded-md border px-2 py-3 text-center sm:px-4 lg:text-left transition-colors duration-300 lg:rounded-none lg:border-0 lg:border-b lg:border-white/10 lg:px-5 lg:py-4 ${
                    isActive ? "border-[#f9d4a1] text-[#33251f] lg:text-[#fcf7ee]" : "border-white/15 text-white/70 hover:text-white"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="s3-price-active"
                      className="absolute inset-0 rounded-md bg-[#f9d4a1] lg:rounded-lg lg:bg-white/[0.06]"
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    />
                  ) : null}
                  <span className="relative flex items-center justify-center gap-6 lg:justify-between">
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-tight sm:text-base lg:whitespace-nowrap lg:text-2xl">{u.name}</span>
                      <span className="mt-2 hidden text-sm text-white/50 lg:block">
                        {u.size.toLocaleString("en-IN")} Sq.Ft. · {u.eoi}
                      </span>
                    </span>
                    <span className="hidden items-center gap-4 lg:flex">
                      <span className={`text-xl font-semibold ${isActive ? "text-[#f9d4a1]" : ""}`}>{u.price}</span>
                      <span
                        className={`grid size-10 place-items-center rounded-full border transition-all duration-500 ${
                          isActive ? "rotate-0 border-[#f9d4a1] bg-[#f9d4a1] text-[#33251f]" : "-rotate-45 border-white/20"
                        }`}
                      >
                        <ArrowIcon className="size-4" />
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <p data-reveal className="mt-8 text-xs leading-relaxed text-white/45">{pricing.note}</p>
        </div>

        {/* Display panel */}
        <div data-reveal className="relative flex flex-col overflow-hidden rounded-lg bg-[#33251f] lg:block lg:min-h-[480px]">
          <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={unit.id}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            >
              <Image src={unit.image} alt={`${unit.name} interiors`} fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-[#33251f]/70 to-transparent lg:from-[#33251f] lg:via-[#33251f]/45 lg:to-[#33251f]/10" />

          <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-4 sm:p-6 lg:p-8">
            <span className="s3-glass rounded-md px-3 py-1.5 text-[0.65rem] font-medium uppercase tracking-[0.15em] sm:px-4 sm:py-2 sm:text-xs">{unit.eoi}</span>
            <span className="s3-glass rounded-md px-3 py-1.5 text-[0.65rem] sm:px-4 sm:py-2 sm:text-xs">{unit.name}</span>
          </div>
          </div>

          <div className="relative p-5 sm:p-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:p-8">
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">Approx. Size</p>
            <p className="mt-1 text-[2rem] font-semibold leading-none tracking-tight sm:text-[2.5rem] lg:text-[2.8rem]">
              <AnimatedNumber value={unit.size} />
              <span className="ml-2 text-base text-[#f9d4a1] sm:text-xl">Sq.Ft.</span>
            </p>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={unit.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="mt-4 flex flex-wrap gap-2"
              >
                {unit.perks.map((p) => (
                  <span key={p} className="rounded-md border border-white/20 px-3 py-1.5 text-[0.7rem] text-white/80 sm:text-xs">
                    {p}
                  </span>
                ))}
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex flex-col gap-4 border-t border-white/15 pt-5 sm:flex-row sm:items-center sm:justify-between lg:mt-7 lg:pt-6">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/60">Price</p>
                <p className="mt-1 text-2xl font-semibold text-[#f9d4a1]">{unit.price}</p>
              </div>
              <button type="button" onClick={() => request(unit)} className="s3-cta s3-cta--gold group w-full justify-center sm:w-auto">
                {unit.priceOnRequest ? "Request Price" : "Get Price Breakup"}
                <ArrowUpRightIcon className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
