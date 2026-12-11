"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { location } from "@/eldeco-sigma3/config/content";
import Lightbox from "./ui/Lightbox";
import EnquireButton from "./ui/EnquireButton";
import { ExpandIcon, HospitalIcon, MetroIcon, RoadIcon } from "./ui/Icons";
import { Eyebrow, SplitText } from "./ui/Text";

gsap.registerPlugin(ScrollTrigger);

const ICONS = { Healthcare: HospitalIcon, Metro: MetroIcon, Expressway: RoadIcon };
const MAX_KM = 8;
const mapImages = [{ src: location.mapFull, alt: "Eldeco Sigma 3 location map (not to scale)" }];

export default function Location() {
  const listRef = useRef(null);
  const [zoom, setZoom] = useState(null);

  useEffect(() => {
    const list = listRef.current;
    const bars = list.querySelectorAll("[data-bar]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bars.forEach((b) => (b.style.transform = `scaleX(${b.dataset.bar})`));
      return undefined;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        bars,
        { scaleX: 0 },
        {
          scaleX: (i, el) => Number(el.dataset.bar),
          duration: 1.6,
          stagger: 0.12,
          ease: "expo.out",
          scrollTrigger: { trigger: list, start: "top 80%", once: true },
        },
      );
    }, list);
    return () => ctx.revert();
  }, []);

  return (
    <section id="location" className="s3-light relative bg-[#f2e5d3] py-14 text-[#33251f] sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <Eyebrow>{location.eyebrow}</Eyebrow>
          <SplitText
            text={location.title}
            italicWords={["perfect"]}
            className="mt-4 text-[1.6rem] leading-[1.2] sm:text-[2rem] lg:text-[2.4rem]"
          />
        </div>

        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-14">
          <button
            type="button"
            onClick={() => setZoom(0)}
            aria-label="Open full location map"
            data-reveal
            className="group relative aspect-[1015/807] w-full overflow-hidden rounded-lg bg-[#fcf7ee] shadow-[0_24px_50px_-30px_rgba(51,37,31,0.45)]"
          >
            <Image
              src={location.map}
              alt="Location map of Eldeco Sigma 3, Greater Noida"
              fill
              sizes="(min-width:1024px) 55vw, 100vw"
              className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]"
            />
            <span className="absolute bottom-3 right-3 flex items-center gap-2 rounded-md bg-[#33251f] px-3 py-2 text-[0.7rem] sm:bottom-4 sm:right-4 sm:px-4 sm:py-2.5 sm:text-xs font-medium text-[#fcf7ee]">
              <ExpandIcon /> View full map
            </span>
            <span className="absolute left-[63%] top-[56%] hidden sm:block">
              <span className="absolute -inset-6 animate-ping rounded-full bg-[#ac7b47]/30" />
            </span>
          </button>

          <div className="flex flex-col">
            <ul ref={listRef} className="flex flex-col">
              {location.points.map((p) => {
                const Icon = ICONS[p.type] ?? RoadIcon;
                return (
                  <li key={p.name} className="group border-b border-[#33251f]/10 py-4 first:pt-0 sm:py-5">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full sm:size-11 border border-[#33251f]/15 text-[#ac7b47] transition-colors duration-300 group-hover:border-[#33251f] group-hover:bg-[#33251f] group-hover:text-[#f9d4a1]">
                        <Icon />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[0.6rem] uppercase tracking-[0.2em] text-[#33251f]/50 sm:text-[0.65rem]">{p.type}</p>
                        <p className="text-sm font-medium leading-snug sm:text-base lg:text-lg">{p.name}</p>
                      </div>
                      <p className="shrink-0 whitespace-nowrap text-xl font-semibold leading-none text-[#913e25] sm:text-2xl">
                        {p.km}
                        <span className="ml-1 text-sm text-[#ac7b47]">km</span>
                      </p>
                    </div>
                    <div className="ml-12 mt-3 h-[3px] sm:ml-[3.75rem] overflow-hidden rounded-full bg-[#33251f]/[0.07]">
                      <div data-bar={(p.km / MAX_KM).toFixed(3)} className="s3-bar h-full rounded-full bg-gradient-to-r from-[#913e25] to-[#ac7b47]" />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-xs text-[#33251f]/50">All distances are approximate.</p>
            <EnquireButton title="Get Location Details" source="Location" className="s3-cta s3-cta--dark mt-6 w-full justify-center sm:w-auto sm:self-start">
              Get Directions &amp; Site Visit
            </EnquireButton>
          </div>
        </div>
      </div>
      <Lightbox images={mapImages} index={zoom} onChange={setZoom} />
    </section>
  );
}
