"use client";

import { useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { lockScroll } from "@/eldeco-sigma-3/components/SmoothScroll";

/** Full-screen image viewer with prev / next buttons, arrow keys and swipe. */
export default function Lightbox({ images, index, onChange, onClose }) {
  const open = index !== null && index !== undefined;
  const imgRef = useRef(null);
  const touchX = useRef(null);

  const go = useCallback(
    (dir) => onChange((index + dir + images.length) % images.length),
    [index, images.length, onChange],
  );

  useEffect(() => {
    if (!open) return undefined;
    lockScroll(true);
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open, go, onClose]);

  useEffect(() => {
    if (open && imgRef.current) {
      gsap.fromTo(imgRef.current, { autoAlpha: 0, scale: 0.98 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power2.out" });
    }
  }, [open, index]);

  if (!open) return null;
  const img = images[index];

  const navBtn =
    "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-[#fef9f033] bg-[#0b4d36cc] text-white transition-colors duration-300 hover:bg-[#147b58]";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image gallery"
      className="fixed inset-0 z-[110] flex flex-col bg-[#05381af2] backdrop-blur-[6px]"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between px-5 py-4 text-white">
        <span className="text-[14px] font-medium tracking-[0.4px]">
          {index + 1} / {images.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="grid size-10 place-items-center rounded-full border border-[#fef9f033] transition-colors duration-300 hover:bg-[#fef9f01a]"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="relative flex-1" onClick={onClose}>
        <div ref={imgRef} className="absolute inset-4 sm:inset-x-20 sm:inset-y-6" onClick={(e) => e.stopPropagation()}>
          <Image src={img.src} alt={img.alt} fill sizes="100vw" className="object-contain" />
        </div>
        <button type="button" aria-label="Previous image" onClick={(e) => (e.stopPropagation(), go(-1))} className={`${navBtn} left-3 sm:left-6`}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" aria-label="Next image" onClick={(e) => (e.stopPropagation(), go(1))} className={`${navBtn} right-3 sm:right-6`}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <p className="px-5 pb-5 pt-3 text-center text-[13px] text-[#ffffffb3]">{img.alt}</p>
    </div>
  );
}
