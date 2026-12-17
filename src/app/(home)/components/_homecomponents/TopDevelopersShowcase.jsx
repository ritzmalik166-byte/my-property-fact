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
  const safeName = String(item?.name || "").trim() || "Real estate developer";
  const logoLabel = `${safeName} — developer logo`;
  const img = (
    <img
      src={item.src}
      alt={logoLabel}
      title={logoLabel}
      width={160}
      height={64}
      loading="lazy"
      decoding="async"
    />
  );
  return item.href ? (
    <Link href={item.href} prefetch={false} className={`tds-card ${className}`} aria-label={`${safeName} projects`} title={safeName} tabIndex={tabIndex}>
      {img}
    </Link>
  ) : (
    <div className={`tds-card ${className}`}>{img}</div>
  );
}

export default function TopDevelopersShowcase({ items = [] }) {
  const logos = useMemo(() => items.filter((i) => i?.src), [items]);

  // Distribute logos across three desktop columns
  const desktopColumns = useMemo(
    () => [0, 1, 2].map((col) => logos.filter((_, i) => i % 3 === col)),
    [logos]
  );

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
            Browse projects from Delhi NCR&apos;s leading real estate developers,
            all in one place.
          </p>

          <Link href="/projects" title="Explore Projects" className="tds__btn">
            Explore Projects <Arrow />
          </Link>
        </div>

        <div className="tds__visual">

          {/* Desktop: Three vertical marquee columns */}
          {logos.length > 0 && (
            <div className="tds__desktop-marquee">
              {desktopColumns.map((column, colIndex) => {
                const loop = [...column, ...column, ...column];

                return (
                  <div
                    className={`tds__desktop-column tds__desktop-column--${colIndex + 1}`}
                    key={colIndex}
                  >
                    <div className="tds__desktop-track">
                      {loop.map((item, i) => (
                        <LogoCard
                          key={`d${colIndex}-${item.id}-${i}`}
                          item={item}
                          className="tds-card--desktop"
                          tabIndex={i >= column.length ? -1 : undefined}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Mobile / Tablet: Existing horizontal marquee */}
          {logos.length > 0 && (
            <div className="tds__marquee">
              {[0, 1].map((row) => {
                const rowLogos = logos.filter((_, i) => i % 2 === row);
                const loop = [...rowLogos, ...rowLogos, ...rowLogos];

                return (
                  <div
                    className={`tds__marquee-row${row ? " is-reverse" : ""}`}
                    key={row}
                  >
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

              <Link
                href="/projects"
                className="tds__marquee-cta"
                title="View all developers"
              >
                View all developers <Arrow />
              </Link>
            </div>
          )}

        </div>
      </div>
    </section>
  );
}
