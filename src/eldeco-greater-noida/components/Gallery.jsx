"use client";

import { useState } from "react";
import Image from "next/image";
import { gallery } from "@/eldeco-greater-noida/config/content";
import Lightbox from "./ui/Lightbox";
import { ExpandIcon } from "./ui/Icons";
import { Eyebrow, SplitText } from "./ui/Text";

/** Bento spans per tile — mobile (2 cols) / desktop lg+ (4 cols), packed with grid-flow-dense. */
const SPANS = [
  "col-span-2 row-span-2",
  "row-span-2",
  "",
  "row-span-2",
  "",
  "col-span-2",
  "",
  "",
  "col-span-2",
  "",
  "",
  "col-span-2",
];

export default function Gallery() {
  const [index, setIndex] = useState(null);

  return (
    <section id="gallery" className="s3-light relative bg-[#fcf7ee] py-14 text-[#33251f] sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Eyebrow>{gallery.eyebrow}</Eyebrow>
            <SplitText
              text="A glimpse of elevated living"
              italicWords={["glimpse"]}
              className="mt-4 text-[1.6rem] leading-[1.2] sm:text-[2rem] lg:text-[2.4rem]"
            />
          </div>
          <p data-reveal className="max-w-sm text-sm leading-relaxed text-[#33251f]/60">
            {gallery.note}
          </p>
        </div>

        <ul className="mt-8 grid grid-flow-dense auto-rows-[120px] grid-cols-2 gap-3 sm:auto-rows-[170px] sm:gap-4 lg:auto-rows-[190px] lg:grid-cols-4">
          {gallery.images.map((img, i) => (
            <li key={img.src} className={SPANS[i] || ""}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Open image: ${img.alt}`}
                className="group relative block size-full overflow-hidden rounded-lg sm:rounded-lg"
              >
                <span data-reveal-img className="absolute inset-0 block">
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="(min-width:1024px) 25vw, 50vw"
                    className="object-cover transition-[filter] duration-700 group-hover:brightness-75"
                  />
                </span>
                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-gradient-to-t from-[#33251f]/90 to-transparent p-4 text-left text-sm text-white transition-transform duration-500 group-hover:translate-y-0">
                  <span className="line-clamp-1">{img.alt}</span>
                  <ExpandIcon className="size-4 shrink-0" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Lightbox images={gallery.images} index={index} onChange={setIndex} />
    </section>
  );
}
