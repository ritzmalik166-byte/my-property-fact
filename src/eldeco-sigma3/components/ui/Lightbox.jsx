"use client";

import { useCallback, useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { lockScroll } from "../SmoothScroll";
import { ChevronIcon, CloseIcon } from "./Icons";

/**
 * @param {{ images: {src:string,alt:string}[], index: number|null, onChange: (i:number|null)=>void }} props
 */
export default function Lightbox({ images, index, onChange }) {
  const open = index !== null;
  const count = images.length;
  const go = useCallback((dir) => onChange(((index ?? 0) + dir + count) % count), [index, count, onChange]);

  useEffect(() => {
    if (!open) return undefined;
    lockScroll(true);
    const onKey = (e) => {
      if (e.key === "Escape") onChange(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, go, onChange]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
          className="fixed inset-0 z-[1100] flex flex-col bg-[#1c120d]/95 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
        >
          <div className="flex items-center justify-between px-5 py-4 text-white/80 sm:px-8">
            <span className="text-sm tabular-nums tracking-widest">
              {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label="Close viewer"
              className="grid size-11 place-items-center rounded-full border border-white/20 transition-colors hover:border-[#f9d4a1] hover:text-[#f9d4a1]"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="relative flex-1">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={index}
                className="absolute inset-0 px-3 sm:px-20"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) go(1);
                  else if (info.offset.x > 60) go(-1);
                }}
              >
                <div className="relative size-full">
                  <Image src={images[index].src} alt={images[index].alt} fill sizes="100vw" className="pointer-events-none select-none object-contain" />
                </div>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 sm:grid"
            >
              <ChevronIcon dir="left" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10 sm:grid"
            >
              <ChevronIcon />
            </button>
          </div>

          <p className="px-5 pt-3 text-center text-sm text-white/70">{images[index].alt}</p>
          <div className="s3-noscrollbar flex gap-2 overflow-x-auto px-5 py-4 sm:justify-center">
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                onClick={() => onChange(i)}
                aria-label={`View image ${i + 1}`}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-300 ${
                  i === index ? "border-[#f9d4a1] opacity-100" : "border-transparent opacity-40 hover:opacity-80"
                }`}
              >
                <Image src={img.src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
