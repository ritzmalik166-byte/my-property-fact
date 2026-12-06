"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import "./top-developers-showcase.css";

const GRID_COUNT = 7;
const ROTATE_MS = 3200;

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function LogoCard({ item, className = "", tabIndex }) {
  const img = (
    <img src={item.src} alt={item.name} title={item.name} loading="lazy" decoding="async" />
  );
  return item.href ? (
    <Link href={item.href} prefetch={false} className={`tds-card ${className}`} aria-label={`${item.name} projects`} tabIndex={tabIndex}>
      {img}
    </Link>
  ) : (
    <div className={`tds-card ${className}`}>{img}</div>
  );
}

export default function TopDevelopersShowcase({ items = [] }) {
  const logos = useMemo(() => items.filter((i) => i?.src), [items]);
  const [tick, setTick] = useState(0);
  const canRotate = logos.length > GRID_COUNT;

  useEffect(() => {
    if (!canRotate) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setInterval(() => setTick((n) => n + 1), ROTATE_MS);
    return () => clearInterval(t);
  }, [canRotate]);

  // Swap one grid slot per tick with the next logo from the pool.
  const grid = useMemo(() => {
    const base = logos.slice(0, GRID_COUNT);
    if (!canRotate) return base;
    const pool = logos.slice(GRID_COUNT);
    const out = [...base];
    for (let k = 0; k < tick; k++) {
      const slot = (k * 3) % out.length;
      const incoming = pool.shift();
      pool.push(out[slot]);
      out[slot] = incoming;
    }
    return out;
  }, [logos, tick, canRotate]);

  const ghost = logos.length ? [...logos, ...logos] : [];

  return (
    <section className="tds" aria-labelledby="tds-heading">
      <div className="tds__inner">
        <div className="tds__copy">
          <h2 id="tds-heading" className="tds__title">
            <span>Real Estate,</span>
            <span className="tds__title-gold">Simple and Quick!</span>
          </h2>
          <div className="tds__eyebrow">
            Top Developers
          </div>
          <p className="tds__desc">
            Browse projects from Delhi NCR&apos;s leading real estate developers, all in one place.
          </p>
          <Link href="/projects" title="Explore Projects" className="tds__btn">
            Explore Projects <Arrow />
          </Link>
        </div>

        <div className="tds__visual">
          {ghost.length > 0 && (
            <div className="tds__ghost" aria-hidden="true">
              <div className="tds__ghost-track">
                {ghost.map((item, i) => (
                  <div className="tds-card tds-card--ghost" key={`g-${item.id}-${i}`}>
                    <img src={item.src} alt="" loading="lazy" decoding="async" />
                  </div>
                ))}
              </div>
            </div>
          )}
          {logos.length > 0 && (
            <div className="tds__marquee">
              {[0, 1].map((row) => {
                const rowLogos = logos.filter((_, i) => i % 2 === row);
                const loop = [...rowLogos, ...rowLogos, ...rowLogos];
                return (
                  <div className={`tds__marquee-row${row ? " is-reverse" : ""}`} key={row}>
                    <div className="tds__marquee-track">
                      {loop.map((item, i) => (
                        <LogoCard
                          key={`m${row}-${item.id}-${i}`}
                          item={item}
                          className="tds-card--mini"
                          tabIndex={i >= rowLogos.length ? -1 : undefined}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
              <Link href="/projects" className="tds__marquee-cta" title="View all developers">
                View all developers <Arrow />
              </Link>
            </div>
          )}
          <div className="tds__grid">
            {grid.map((item, i) => (
              <LogoCard key={`${i}-${item.id}`} item={item} className="tds-card--in" />
            ))}
            <Link href="/projects" className="tds-card tds-card--cta" title="View all developers">
              View all developers <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
