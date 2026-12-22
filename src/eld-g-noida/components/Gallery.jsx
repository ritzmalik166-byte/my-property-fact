"use client";

import { useState } from "react";
import { noCacheSrc } from "@/eld-g-noida/lib/noCacheSrc";
import { gallery } from "@/eld-g-noida/config/content";
import Lightbox from "@/eld-g-noida/components/ui/Lightbox";
import { Container, Heading2, Section, cx, pill } from "@/eld-g-noida/components/ui/primitives";

function Tile({ image, index, onOpen, className = "", sizes }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      aria-label={`View image: ${image.alt}`}
      className={cx("group block w-full overflow-hidden", className)}
    >
      <span data-reveal-img className="relative block h-full w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={noCacheSrc(image.src)}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out [@media(hover:hover)]:group-hover:scale-[1.04]"
          style={{ objectPosition: image.pos }}
        />
      </span>
    </button>
  );
}

/** 7. GALLERY — asymmetric 1+2 masonry over a 3-up row; any tile opens the lightbox. */
export default function Gallery() {
  const [index, setIndex] = useState(null);
  const imgs = gallery.images;

  return (
    <Section id="gallery" className="bg-[#0b4d36]">
      <Container className="flex flex-col gap-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div data-reveal className="flex flex-col items-start gap-5">
            <Heading2 className="text-white">{gallery.title}</Heading2>
            <button type="button" className={cx(pill.ghostDark, "border-[#fef9f04d] px-6 py-3")} onClick={() => setIndex(0)}>
              View More
            </button>
          </div>
          <p data-reveal className="max-w-[576px] text-[15px] leading-[26px] text-white md:text-[16px] lg:text-[18px] lg:leading-[28px]">
            {gallery.text}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,725fr)_minmax(0,511fr)]">
          <Tile image={imgs[0]} index={0} onOpen={setIndex} className="h-[280px] sm:h-[380px] md:h-[400px] lg:h-[480px]" sizes="(min-width: 768px) 55vw, 100vw" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-1 md:grid-rows-2 md:gap-6">
            <Tile image={imgs[1]} index={1} onOpen={setIndex} className="h-[160px] sm:h-[200px] md:h-full" sizes="(min-width: 768px) 40vw, 50vw" />
            <Tile image={imgs[2]} index={2} onOpen={setIndex} className="h-[160px] sm:h-[200px] md:h-full" sizes="(min-width: 768px) 40vw, 50vw" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {imgs.slice(3).map((img, i) => (
            <Tile
              key={img.src}
              image={img}
              index={i + 3}
              onOpen={setIndex}
              className={cx("h-[160px] sm:h-[200px] lg:h-[256px]", i === 2 && "col-span-2 md:col-span-1")}
              sizes="(min-width: 768px) 30vw, 50vw"
            />
          ))}
        </div>
      </Container>

      <Lightbox images={imgs} index={index} onChange={setIndex} onClose={() => setIndex(null)} />
    </Section>
  );
}
