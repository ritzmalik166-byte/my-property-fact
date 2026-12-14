import Image from "next/image";
import { overview } from "@/eldeco-greater-noida/config/content";
import EnquireButton from "./ui/EnquireButton";
import { DownloadIcon } from "./ui/Icons";
import { Eyebrow, ScrubText, SplitText } from "./ui/Text";

function ParallaxImage({ src, alt, sizes, speed = -5, className = "" }) {
  return (
    <div data-reveal-img className={`relative overflow-hidden ${className}`}>
      <div className="absolute inset-0">
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      </div>
    </div>
  );
}

export default function Overview() {
  return (
    <section id="overview" className="s3-light relative bg-[#fcf7ee] py-14 text-[#33251f] sm:py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:px-10">
        {/* Collage */}
        <div className="relative order-2 lg:order-1">
          <div className="relative grid grid-cols-6 grid-rows-[repeat(6,minmax(0,1fr))] gap-3 sm:gap-4" style={{ aspectRatio: "1 / 0.82" }}>
            <ParallaxImage
              src={overview.images.main}
              alt="Living room — representative render"
              sizes="(min-width:1024px) 40vw, 90vw"
              className="col-span-6 row-span-4 rounded-lg sm:col-span-5"
            />
            <ParallaxImage
              src={overview.images.tall}
              alt="Contemporary tower architecture"
              sizes="(min-width:1024px) 20vw, 45vw"
              speed={-6}
              className="col-span-3 row-span-2 rounded-lg"
            />
            <ParallaxImage
              src={overview.images.small}
              alt="Bedroom render"
              sizes="(min-width:1024px) 20vw, 45vw"
              speed={-6}
              className="col-span-3 row-span-2 rounded-lg"
            />
          </div>
          <div
            data-reveal
            className="s3-badge absolute -right-1 top-[44%] size-28 rounded-full bg-[#33251f] text-[#fcf7ee] shadow-2xl sm:-right-3 sm:size-32"
          >
            {/* Rotating ring text — textLength makes it wrap the circle exactly once */}
            <svg viewBox="0 0 100 100" className="s3-spin absolute inset-0 size-full" aria-hidden="true">
              <defs>
                <path id="s3-circle" d="M50,50 m-39,0 a39,39 0 1,1 78,0 a39,39 0 1,1 -78,0" />
              </defs>
              <text className="fill-[#f9d4a1] text-[7px] font-semibold uppercase">
                <textPath href="#s3-circle" textLength="243" lengthAdjust="spacing">
                  Luxury · Wellness · Greens · Living ·
                </textPath>
              </text>
            </svg>
            <span className="absolute inset-[24%] flex flex-col items-center justify-center rounded-full border border-[#f9d4a1]/30 text-center">
              <span className="text-lg font-semibold leading-none sm:text-xl">3&amp;4</span>
              <span className="mt-1 text-[0.55rem] font-semibold uppercase tracking-[0.15em] text-white/70">BR</span>
            </span>
          </div>
        </div>

        {/* Copy */}
        <div className="order-1 flex flex-col justify-center lg:order-2">
          <Eyebrow>{overview.eyebrow}</Eyebrow>
          <SplitText
            text={overview.title}
            italicWords={["greener"]}
            className="mt-5 text-[1.6rem] leading-[1.2] sm:text-[2rem] lg:text-[2.4rem]"
          />
          <ScrubText text={overview.body} className="mt-5 text-[0.95rem] leading-[1.8] text-[#33251f]/80 sm:text-base" />
          <div data-reveal className="mt-8 flex flex-wrap gap-3">
            <EnquireButton title="Download Brochure" source="Overview Brochure" className="s3-cta s3-cta--dark group">
              <DownloadIcon /> Download Brochure
            </EnquireButton>
            <a href="#price" className="s3-cta s3-cta--outline">
              View Price List
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
