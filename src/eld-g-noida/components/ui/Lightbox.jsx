"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { noCacheSrc } from "@/eld-g-noida/lib/noCacheSrc";
import { lockScroll } from "@/eld-g-noida/components/SmoothScroll";

const EASE = "cubic-bezier(0.22, 0.61, 0.36, 1)";
const DURATION = 450;
/** Drag distance (fraction of the stage width) that commits to the next slide. */
const SWIPE_RATIO = 0.18;
/** A fast flick commits even on a short drag (px per ms). */
const FLICK_VELOCITY = 0.45;

function Arrow({ dir }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Full-screen image slider: a single GPU-composited track moved with translate3d.
 * Follows the finger / mouse while dragging, eases to the slide on release.
 * Prev / next buttons, arrow keys and swipe all wrap around.
 */
export default function Lightbox({ images, index, onChange, onClose }) {
  const open = index !== null && index !== undefined;
  const count = images.length;

  const stageRef = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  /** Slides whose image has been requested stay mounted, so revisiting never flashes. */
  const [seen, setSeen] = useState(() => new Set());

  // Keep the latest callbacks in refs so the scroll lock below runs once per open,
  // not on every slide change (that toggling was what made the page jitter).
  const onChangeRef = useRef(onChange);
  const onCloseRef = useRef(onClose);
  const indexRef = useRef(index);
  onChangeRef.current = onChange;
  onCloseRef.current = onClose;
  indexRef.current = index;

  const go = useCallback(
    (dir) => {
      const i = indexRef.current;
      if (i === null || i === undefined) return;
      onChangeRef.current((i + dir + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (!open) return undefined;
    lockScroll(true);
    const onKey = (e) => {
      if (e.key === "Escape") onCloseRef.current();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open, go]);

  // Preload the current slide and its neighbours.
  useEffect(() => {
    if (!open) return;
    setSeen((prev) => {
      const want = [index, (index + 1) % count, (index - 1 + count) % count];
      if (want.every((i) => prev.has(i))) return prev;
      const next = new Set(prev);
      want.forEach((i) => next.add(i));
      return next;
    });
  }, [open, index, count]);

  if (!open) return null;

  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), axis: null };
    moved.current = false;
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      d.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (d.axis === "x") {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setDragging(true);
      }
    }
    if (d.axis !== "x") return;
    moved.current = true;
    setDragX(dx);
  };

  const endDrag = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.axis !== "x") return;
    const dx = e.clientX - d.x;
    const width = stageRef.current?.offsetWidth || window.innerWidth;
    const velocity = Math.abs(dx) / Math.max(1, performance.now() - d.t);
    setDragging(false);
    setDragX(0);
    if (Math.abs(dx) > width * SWIPE_RATIO || (Math.abs(dx) > 30 && velocity > FLICK_VELOCITY)) {
      go(dx < 0 ? 1 : -1);
    }
  };

  const img = images[index];
  const navBtn =
    "grid size-11 shrink-0 place-items-center rounded-full border border-[#fef9f033] bg-[#0b4d36cc] text-white transition-colors duration-300 hover:bg-[#147b58]";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image gallery"
      data-lenis-prevent
      className="fixed inset-0 z-[110] flex h-[100dvh] flex-col overscroll-contain bg-[#05381af2]"
    >
      <div className="flex shrink-0 items-center justify-between px-4 py-3 text-white sm:px-6 sm:py-4">
        <span className="text-[14px] font-medium tabular-nums tracking-[0.4px]">
          {index + 1} / {count}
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

      <div className="relative min-h-0 flex-1">
        {/* Stage: clips the track; touch-action none so the browser hands us the swipe. */}
        <div
          ref={stageRef}
          className="absolute inset-0 cursor-grab select-none overflow-hidden active:cursor-grabbing sm:inset-x-[88px] lg:inset-x-[104px]"
          style={{ touchAction: "pan-y pinch-zoom" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(e) => {
            if (moved.current) {
              e.stopPropagation();
              moved.current = false;
            }
          }}
          onClick={onClose}
        >
          <div
            className="flex h-full"
            style={{
              transform: `translate3d(calc(${-index * 100}% + ${dragX}px), 0, 0)`,
              transition: dragging ? "none" : `transform ${DURATION}ms ${EASE}`,
              willChange: "transform",
            }}
          >
            {images.map((image, i) => (
              <div
                key={image.src}
                className="relative h-full w-full shrink-0 px-3 py-2 sm:px-2 sm:py-4"
                aria-hidden={i !== index}
              >
                <div className="relative h-full w-full" onClick={(e) => e.stopPropagation()}>
                  {seen.has(i) ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={noCacheSrc(image.src)}
                      alt={image.alt}
                      loading={i === index ? "eager" : "lazy"}
                      decoding="async"
                      draggable={false}
                      className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                    />
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side arrows on tablet / desktop, centred on the stage gutters. */}
        <button
          type="button"
          aria-label="Previous image"
          onClick={() => go(-1)}
          className={`${navBtn} absolute left-6 top-1/2 z-10 hidden -translate-y-1/2 sm:grid lg:left-8`}
        >
          <Arrow dir="left" />
        </button>
        <button
          type="button"
          aria-label="Next image"
          onClick={() => go(1)}
          className={`${navBtn} absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 sm:grid lg:right-8`}
        >
          <Arrow />
        </button>
      </div>

      {/* Caption; on phones the arrows sit beside it so they never cover the photo. */}
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 sm:justify-center sm:px-6 sm:pb-5">
        <button type="button" aria-label="Previous image" onClick={() => go(-1)} className={`${navBtn} sm:hidden`}>
          <Arrow dir="left" />
        </button>
        <p className="line-clamp-2 min-w-0 flex-1 text-center text-[13px] leading-[18px] text-[#ffffffb3] sm:max-w-[640px]">
          {img.alt}
        </p>
        <button type="button" aria-label="Next image" onClick={() => go(1)} className={`${navBtn} sm:hidden`}>
          <Arrow />
        </button>
      </div>
    </div>
  );
}
