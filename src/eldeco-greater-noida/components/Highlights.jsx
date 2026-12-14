"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { highlights } from "@/eldeco-greater-noida/config/content";
import EnquireButton from "./ui/EnquireButton";
import { ArrowIcon, ChevronIcon } from "./ui/Icons";
import { Eyebrow, SplitText } from "./ui/Text";

const total = highlights.items.length;
const pad = (n) => String(n).padStart(2, "0");

function stepOf(track) {
  const card = track?.querySelector("li");
  if (!card) return 0;
  const gap = parseFloat(getComputedStyle(track.firstElementChild).columnGap || "0") || 0;
  return card.getBoundingClientRect().width + gap;
}

function NavButton({ dir, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir < 0 ? "Previous highlight" : "Next highlight"}
      className="grid size-11 place-items-center rounded-full border border-[#ac7b47] text-[#913e25] transition-colors duration-300 hover:bg-[#913e25] hover:text-white disabled:cursor-not-allowed disabled:border-[#ddbf98] disabled:text-[#ddbf98] disabled:hover:bg-transparent sm:size-11"
    >
      <ChevronIcon dir={dir < 0 ? "left" : "right"} />
    </button>
  );
}

/**
 * Card slider driven by prev / next buttons — page scrolling never moves it.
 * Touch devices can still swipe it natively.
 */
export default function Highlights() {
  const trackRef = useRef(null);
  const [state, setState] = useState({ index: 0, atStart: true, atEnd: false, progress: 0 });

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const step = stepOf(el) || 1;
    setState({
      index: Math.min(total - 1, Math.round(el.scrollLeft / step)),
      atStart: el.scrollLeft <= 4,
      atEnd: el.scrollLeft >= max - 4,
      progress: max > 0 ? el.scrollLeft / max : 0,
    });
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const slide = (dir) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * stepOf(el), behavior: "smooth" });
  };

  return (
    <section id="highlights" className="s3-light relative overflow-hidden bg-[#fcf7ee] py-14 text-[#33251f] sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Eyebrow>{highlights.eyebrow}</Eyebrow>
            <SplitText
              text={highlights.title}
              italicWords={["finest"]}
              className="mt-4 text-[1.6rem] leading-[1.2] sm:text-[2rem] lg:text-[2.4rem]"
            />
          </div>
          <div data-reveal className="flex items-center justify-between gap-6 lg:justify-end">
            <div className="flex items-center gap-4">
              <p className="text-lg font-semibold tabular-nums text-[#913e25]">
                {pad(state.index + 1)}
                <span className="font-normal text-[#33251f]/40"> / {pad(total)}</span>
              </p>
              <div className="h-[2px] w-24 bg-[#ddbf98]/60 sm:w-40">
                <div
                  className="h-full origin-left bg-[#913e25] transition-transform duration-300"
                  style={{ transform: `scaleX(${Math.max(0.06, state.progress)})` }}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <NavButton dir={-1} disabled={state.atStart} onClick={() => slide(-1)} />
              <NavButton dir={1} disabled={state.atEnd} onClick={() => slide(1)} />
            </div>
          </div>
        </div>
      </div>

      <div ref={trackRef} className="s3-noscrollbar mt-8 snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth lg:mt-10">
        <ul className="flex w-max gap-4 px-5 pb-2 sm:gap-6 sm:px-8 lg:px-10 2xl:px-[calc((100vw-1440px)/2+2.5rem)]">
          {highlights.items.map((item, i) => (
            <li
              key={item.title}
              className="group relative h-[320px] w-[72vw] shrink-0 snap-start overflow-hidden rounded-lg bg-[#33251f] sm:h-[340px] sm:w-[40vw] lg:h-[360px] lg:w-[290px]"
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(min-width:1024px) 290px, (min-width:640px) 40vw, 72vw"
                className="object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1c120d]/95 via-[#1c120d]/35 to-transparent" />
              <div className="absolute inset-x-0 top-0 flex items-center gap-4 p-6">
                <span className="rounded-md bg-[#fcf7ee] px-3 py-1 text-xs font-bold text-[#913e25]">{pad(i + 1)}</span>
                <span className="h-px flex-1 bg-white/30" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="text-base font-semibold leading-snug text-white sm:text-lg">{item.title}</h3>
              </div>
            </li>
          ))}
          <li className="flex h-[320px] w-[64vw] shrink-0 snap-start flex-col justify-between rounded-lg border border-[#ddbf98] bg-[#f2e5d3] p-6 sm:h-[340px] sm:w-[36vw] lg:h-[360px] lg:w-[260px]">
            <p className="text-xl font-medium leading-snug text-[#542b1b]">
              See every detail <span className="font-semibold text-[#913e25]">in person.</span>
            </p>
            <EnquireButton title="Book a Site Visit" source="Highlights End Card" className="s3-cta s3-cta--gold group self-start">
              Plan a Visit <ArrowIcon className="size-4 transition-transform group-hover:translate-x-1" />
            </EnquireButton>
          </li>
        </ul>
      </div>
    </section>
  );
}
