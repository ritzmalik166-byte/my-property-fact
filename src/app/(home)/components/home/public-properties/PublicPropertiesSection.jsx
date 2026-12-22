"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { buildHomeCardImageProps } from "@/lib/optimizedImage";
import ProjectShortlistButton from "@/app/(home)/components/common/ProjectShortlistButton";
import { mapPublicPropertiesForHome } from "./publicPropertiesData";
import "./PublicPropertiesSection.css";

const DESKTOP_BREAKPOINT = 992;
const STRIP_SCROLL_STEP = 532;

function getBadgeLabel(item) {
  const raw = String(
    item?.constructionStatus || item?.listingType || "",
  ).trim();
  if (!raw) return "";
  if (/new\s*launch/i.test(raw)) return "New Launch";
  if (/ready/i.test(raw)) return "Ready To Move";
  if (/under\s*construction/i.test(raw)) return "Under Construction";
  return raw;
}

function getBadgeTone(badge) {
  if (/ready/i.test(badge)) return "ready";
  if (/under\s*construction/i.test(badge)) return "construction";
  if (/new\s*launch/i.test(badge)) return "launch";
  return "default";
}

function formatPropertyPrice(price) {
  const raw = String(price ?? "").trim();
  if (!raw || /request/i.test(raw)) return "On request";
  return raw.startsWith("₹") ? raw : `₹ ${raw}`;
}

export default function PublicPropertiesSection({
  initialProperties = [],
}) {
  const [items, setItems] = useState(() =>
    Array.isArray(initialProperties) ? initialProperties : [],
  );
  const [loading, setLoading] = useState(
    () => !(Array.isArray(initialProperties) && initialProperties.length > 0),
  );
  const [isDesktop, setIsDesktop] = useState(false);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const stripRef = useRef(null);
  const didDragRef = useRef(false);

  useEffect(() => {
    if (Array.isArray(initialProperties) && initialProperties.length > 0) {
      setItems(initialProperties);
      setLoading(false);
      return undefined;
    }

    const base = (process.env.NEXT_PUBLIC_API_URL || "")
      .trim()
      .replace(/\/+$/, "");
    if (!base) {
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    let active = true;

    fetch(`${base}/public/properties`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.success && Array.isArray(data.properties)) {
          setItems(mapPublicPropertiesForHome(data.properties, base));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [initialProperties]);

  const updateScrollState = useCallback(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const maxScrollLeft = strip.scrollWidth - strip.clientWidth;
    setCanScrollPrev(strip.scrollLeft > 8);
    setCanScrollNext(strip.scrollLeft < maxScrollLeft - 8);
  }, []);

  const scrollStrip = useCallback((direction) => {
    const strip = stripRef.current;
    if (!strip) return;
    const firstSlide = strip.querySelector(".mpf-pp-slide");
    const step = firstSlide
      ? Math.round(firstSlide.getBoundingClientRect().width + 18)
      : STRIP_SCROLL_STEP;
    strip.scrollBy({
      left: direction * step,
      behavior: "smooth",
    });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${DESKTOP_BREAKPOINT}px)`);
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return undefined;

    updateScrollState();
    strip.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    if (!isDesktop) {
      return () => {
        strip.removeEventListener("scroll", updateScrollState);
        window.removeEventListener("resize", updateScrollState);
      };
    }

    const onWheel = (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      strip.scrollBy({ left: event.deltaY, behavior: "auto" });
    };

    let isDragging = false;
    let dragStartX = 0;
    let dragScrollLeft = 0;

    const onMouseDown = (event) => {
      if (event.button !== 0) return;
      isDragging = true;
      didDragRef.current = false;
      dragStartX = event.pageX;
      dragScrollLeft = strip.scrollLeft;
    };

    const onMouseMove = (event) => {
      if (!isDragging) return;
      const dx = event.pageX - dragStartX;
      if (Math.abs(dx) > 6) {
        didDragRef.current = true;
        strip.classList.add("is-dragging");
      }
      if (didDragRef.current) {
        event.preventDefault();
        strip.scrollLeft = dragScrollLeft - dx;
      }
    };

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      strip.classList.remove("is-dragging");
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 60);
    };

    strip.addEventListener("wheel", onWheel, { passive: false });
    strip.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", endDrag);

    return () => {
      strip.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      strip.removeEventListener("wheel", onWheel);
      strip.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", endDrag);
    };
  }, [isDesktop, items.length, updateScrollState]);

  if (!loading && !items.length) return null;

  return (
    <section
      id="verified-public-properties"
      className="mpf-pp-section"
      aria-labelledby="mpf-pp-heading"
    >
      <div className="container">
        <div className="mpf-pp-carousel">
          {isDesktop && (
            <div className="mpf-pp-controls">
              <div className="mpf-pp-nav" aria-label="Browse verified properties">
                <button
                  type="button"
                  className="mpf-pp-nav-btn"
                  aria-label="Previous properties"
                  disabled={!canScrollPrev}
                  onClick={() => scrollStrip(-1)}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M14 6L8 12L14 18"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  className="mpf-pp-nav-btn"
                  aria-label="Next properties"
                  disabled={!canScrollNext}
                  onClick={() => scrollStrip(1)}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M10 6L16 12L10 18"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          )}

          <div className="mpf-pp-layout">
            {/* Static left card div */}
            <div className="mpf-pp-static-col">
              <div className="mpf-pp-explore-card">
                <h2 id="mpf-pp-heading" className="mpf-pp-explore__title">
                  Verified Properties for Your Search
                </h2>
                <p className="mpf-pp-explore__sub">
                  Verified residential &amp; commercial resale and rental listings across India.
                </p>
                <Link href="/properties" className="mpf-pp-explore__cta">
                  View all properties
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M5 12h14M13 6l6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </div>

            {/* Independent horizontally scrolling cards div */}
            <div className="mpf-pp-scroll-col">
              <div
                ref={stripRef}
                className="mpf-pp-strip"
                role="list"
                aria-label="Verified properties"
              >
                {loading
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <div key={`pp-skel-${i}`} className="mpf-pp-slide">
                        <article className="hpc-row" aria-hidden="true">
                          <div className="hpc-row__media" />
                          <div className="hpc-row__body">
                            <div className="hpc-row__title">Loading...</div>
                          </div>
                        </article>
                      </div>
                    ))
                  : items.map((item, idx) => {
                      const href = item.slug
                        ? `/properties/${item.slug}`
                        : "/properties";
                      const badge = getBadgeLabel(item);
                      const badgeTone = getBadgeTone(badge);
                      const priceText = formatPropertyPrice(item.price);
                      const place =
                        [item.locality, item.cityName]
                          .filter(Boolean)
                          .join(", ") || item.location;
                      const configLine = [
                        item.bedroom,
                        item.propertyTypeCategory || item.subType,
                      ]
                        .filter(Boolean)
                        .join(" · ");

                      return (
                        <div
                          key={item.id ?? item.slug ?? idx}
                          className="mpf-pp-slide"
                          role="listitem"
                        >
                          <article className="hpc-row">
                            <Link
                              href={href}
                              className="hpc-row__hit"
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`View ${item.title} on My Property Fact`}
                              title={item.title}
                              onClick={(e) => {
                                if (didDragRef.current) e.preventDefault();
                              }}
                            />
                            <div className="hpc-row__media">
                              <img
                                {...buildHomeCardImageProps({
                                  src: item.image || "/static/no_image.png",
                                  width: 190,
                                  height: 220,
                                  alt: `${item.title} — verified property listing on My Property Fact`,
                                  priority: false,
                                })}
                                className="hpc-row__image"
                                width={190}
                                height={220}
                              />
                              {badge ? (
                                <span
                                  className={`hpc-row__chip hpc-row__chip--${badgeTone}`}
                                >
                                  {badge}
                                </span>
                              ) : null}
                              <ProjectShortlistButton
                                project={{
                                  id: item.id,
                                  slugURL: item.slug,
                                  projectName: item.title,
                                }}
                                className="hpc-row__save"
                              />
                            </div>

                            <div className="hpc-row__body">
                              <div className="hpc-row__top">
                                <h3 className="hpc-row__title" title={item.title}>
                                  {item.title}
                                </h3>
                                {item.builderName ? (
                                  <span
                                    className="hpc-row__by"
                                    title={`By ${item.builderName}`}
                                  >
                                    By {item.builderName}
                                  </span>
                                ) : null}
                              </div>
                              <p className="hpc-row__loc" title={place}>
                                {place}
                              </p>
                              {configLine ? (
                                <p className="hpc-row__meta">{configLine}</p>
                              ) : null}
                              {item.listingType ? (
                                <p className="hpc-row__meta">
                                  For {item.listingType}
                                </p>
                              ) : null}
                              <div className="hpc-row__foot">
                                <p className="hpc-row__price">
                                  <strong>
                                    {priceText}
                                    {priceText !== "On request" ? (
                                      <sup className="mpf-price-asterisk">*</sup>
                                    ) : null}
                                  </strong>
                                </p>
                                <span className="hpc-row__view">
                                  View details
                                  <svg
                                    width="12"
                                    height="12"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                  >
                                    <path
                                      d="M5 12h14M13 6l6 6-6 6"
                                      stroke="currentColor"
                                      strokeWidth="2.2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                </span>
                              </div>
                            </div>
                          </article>
                        </div>
                      );
                    })}

                {!loading && items.length > 0 ? (
                  <div className="mpf-pp-slide mpf-pp-explore-more-slide">
                    <Link
                      href="/properties"
                      className="hpc-explore"
                      title="Explore all verified properties"
                    >
                      <span className="hpc-explore__kicker">
                        Verified Listings
                      </span>
                      <span className="hpc-explore__title">Explore more</span>
                      <span className="hpc-explore__go" aria-hidden="true">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <path
                            d="M5 12h14M13 6l6 6-6 6"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </Link>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
