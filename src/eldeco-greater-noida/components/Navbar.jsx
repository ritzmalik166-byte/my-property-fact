"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks, site } from "@/eldeco-greater-noida/config/content";
import { useEnquiry } from "@/eldeco-greater-noida/context/EnquiryContext";
import { lockScroll } from "./SmoothScroll";

export default function Navbar() {
  const { openEnquiry } = useEnquiry();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");
  const progressRef = useRef(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 60);
      setHidden(y > 400 && y > lastY + 4);
      if (y < lastY - 4 || y < 400) setHidden(false);
      lastY = y;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section currently in view.
  useEffect(() => {
    const sections = navLinks
      .map((l) => document.querySelector(l.href))
      .filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    lockScroll(true);
    return () => lockScroll(false);
  }, [menuOpen]);

  const solid = scrolled || menuOpen;

  return (
    <>
      <header
        className={`s3-nav fixed inset-x-0 top-0 z-[900] ${solid ? "s3-nav--solid" : ""} ${
          hidden && !menuOpen ? "s3-nav--hidden" : ""
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
          <a href="#top" aria-label={`${site.name} — back to top`} className="relative z-10 shrink-0">
            <Image
              src={site.logo}
              alt="Eldeco"
              width={390}
              height={78}
              priority
              className="h-6 w-auto brightness-0 invert sm:h-7"
            />
          </a>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={`s3-navlink ${active === link.href ? "is-active" : ""}`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => openEnquiry("Book a Site Visit", "Header Enquire")}
              className="s3-cta s3-cta--gold hidden !py-2.5 sm:inline-flex"
            >
              Enquire Now
            </button>
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className={`s3-burger lg:hidden ${menuOpen ? "is-open" : ""}`}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/5">
          <div ref={progressRef} className="s3-progress h-full bg-gradient-to-r from-[#ac7b47] via-[#f9d4a1] to-[#ac7b47]" />
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            key="menu"
            className="fixed inset-0 z-[850] flex flex-col bg-[#33251f] px-6 pb-8 pt-24 text-[#fcf7ee] lg:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 44px) 36px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 44px) 36px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 44px) 36px)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <ul className="flex flex-1 flex-col justify-center gap-1 overflow-y-auto">
              {navLinks.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-baseline gap-4 py-2.5 text-2xl font-medium leading-none sm:text-3xl"
                  >
                    <span className="s3-body text-xs text-[#f9d4a1]">0{i + 1}</span>
                    {link.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="grid gap-3"
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openEnquiry("Book a Site Visit", "Mobile Menu");
                }}
                className="s3-cta s3-cta--gold justify-center"
              >
                Book a Site Visit
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
