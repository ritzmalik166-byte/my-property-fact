"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { amenities, amenityCategories } from "@/eldeco-greater-noida/config/content";
import EnquireButton from "./ui/EnquireButton";
import { refreshScroll } from "./SmoothScroll";
import { ArrowIcon } from "./ui/Icons";
import { Eyebrow, SplitText } from "./ui/Text";

const INITIAL = 12;

export default function Amenities() {
  const [category, setCategory] = useState("all");
  const [expanded, setExpanded] = useState(false);

  const filtered = useMemo(
    () => (category === "all" ? amenities : amenities.filter((a) => a.category === category)),
    [category],
  );
  const visible = category === "all" && !expanded ? filtered.slice(0, INITIAL) : filtered;

  // Page height changed — let ScrollTrigger re-measure the sections below.
  useEffect(() => {
    const t = window.setTimeout(refreshScroll, 700);
    return () => window.clearTimeout(t);
  }, [category, expanded]);

  return (
    <section id="amenities" className="s3-light relative bg-[#f2e5d3] py-14 text-[#33251f] sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <Eyebrow>{amenities.length}+ Lifestyle Amenities</Eyebrow>
            <SplitText
              text="A world of club and recreational amenities"
              italicWords={["every"]}
              className="mt-4 text-[1.6rem] leading-[1.2] sm:text-[2rem] lg:text-[2.4rem]"
            />
          </div>
          <div
            data-reveal
            role="tablist"
            aria-label="Filter amenities"
            className="s3-noscrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0 lg:max-w-[560px] lg:justify-end"
          >
            {amenityCategories.map((c) => {
              const active = c.id === category;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategory(c.id);
                    setExpanded(false);
                  }}
                  className={`relative shrink-0 rounded-md border px-4 py-2 text-sm transition-colors duration-300 ${
                    active ? "border-[#33251f] text-[#fcf7ee]" : "border-[#33251f]/15 text-[#33251f]/70 hover:border-[#33251f]/40"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="s3-amenity-chip"
                      className="absolute inset-0 rounded-md bg-[#33251f]"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  ) : null}
                  <span className="relative">{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.ul layout className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((a, i) => (
              <motion.li
                layout
                key={a.slug}
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.5, delay: Math.min(i, 12) * 0.025, ease: [0.16, 1, 0.3, 1] }}
                className="group relative flex flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border border-[#33251f]/[0.06] bg-[#f7efe3] px-3 py-5 text-center transition-[border-color,box-shadow] duration-500 hover:border-[#ac7b47]/50 hover:shadow-[0_24px_50px_-20px_rgba(51,37,31,0.35)]"
              >
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-0 bg-gradient-to-t from-[#f9d4a1]/30 to-transparent transition-all duration-500 group-hover:h-full" />
                <Image
                  src={a.icon}
                  alt=""
                  width={112}
                  height={90}
                  className="relative h-10 w-auto transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110 sm:h-11"
                />
                <span className="relative text-[0.8rem] font-medium leading-snug sm:text-sm">{a.label}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        <div data-reveal className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {category === "all" ? (
            <button type="button" onClick={() => setExpanded((v) => !v)} className="s3-cta s3-cta--outline">
              {expanded ? "Show fewer amenities" : `Show all ${amenities.length} amenities`}
            </button>
          ) : null}
          <EnquireButton title="Enquire About Amenities" source="Amenities" className="s3-cta s3-cta--dark group">
            Enquire About Amenities <ArrowIcon className="size-4 transition-transform group-hover:translate-x-1" />
          </EnquireButton>
        </div>
      </div>
    </section>
  );
}
