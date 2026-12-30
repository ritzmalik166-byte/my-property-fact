"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Open_Sans } from "next/font/google";
import axios from "axios";
import { formatAgeOfConstruction } from "@/lib/utils";
import {
  buildDetailFacts,
  buildRelatedSlug,
  buildRelatedTitle,
  formatAreaValue,
  formatPricePerSqft,
  formatPropertyPrice,
  getCatalogIconUrl,
  getListingImageUrl,
  groupAmenitiesByCategory,
  groupNearbyStopsForTimeline,
  resolveListerType,
  bathroomCountLabel,
} from "@/app/(home)/properties/[slug]/pdpHelpers";
import { PdpEnquiryModal, PdpGalleryModal } from "@/app/(home)/properties/[slug]/PdpOverlays";
import "@/app/(home)/properties/[slug]/property-pdp-v2.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--pdp-open-sans",
});

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

export default function MpfRentPropertyDetailClient({
  slug: slugProp,
  initialProperty,
  initialRelatedProperties = [],
  initialAllAmenities = [],
  initialAllFeatures = [],
  initialAllNearbyBenefits = [],
  initialProjectDetails = null,
}) {
  const params = useParams();
  const router = useRouter();
  const slug = slugProp ?? params?.slug;

  const [property, setProperty] = useState(initialProperty);
  const [relatedProperties, setRelatedProperties] = useState(
    initialRelatedProperties,
  );
  const [allAmenities, setAllAmenities] = useState(initialAllAmenities);
  const [allFeatures, setAllFeatures] = useState(initialAllFeatures);
  const [allNearbyBenefits, setAllNearbyBenefits] = useState(
    initialAllNearbyBenefits,
  );
  const [projectDetails, setProjectDetails] = useState(initialProjectDetails);

  const [activeTab, setActiveTab] = useState("Overview");
  const [tabsPinned, setTabsPinned] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryMediaTab, setGalleryMediaTab] = useState("photos");
  const [selectedAmenityCategory, setSelectedAmenityCategory] = useState("all");
  const [isMobileAmenities, setIsMobileAmenities] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  const [showContactModal, setShowContactModal] = useState(false);
  const [contactModalMode, setContactModalMode] = useState("contact");
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const tabsSlotRef = useRef(null);
  const tabsBarRef = useRef(null);
  const spyLockUntilRef = useRef(0);

  useEffect(() => {
    setProperty(initialProperty);
    setRelatedProperties(initialRelatedProperties);
    setAllAmenities(initialAllAmenities);
    setAllFeatures(initialAllFeatures);
    setAllNearbyBenefits(initialAllNearbyBenefits);
    setProjectDetails(initialProjectDetails);
    setGalleryIndex(0);
    setSelectedAmenityCategory("all");
  }, [
    initialProperty,
    initialRelatedProperties,
    initialAllAmenities,
    initialAllFeatures,
    initialAllNearbyBenefits,
    initialProjectDetails,
  ]);

  const propertyId = useMemo(() => {
    if (!slug) return null;
    const str = String(slug);
    const last = str.split("-").pop();
    if (last && !Number.isNaN(Number(last))) return parseInt(last, 10);
    return !Number.isNaN(Number(str)) ? parseInt(str, 10) : null;
  }, [slug]);

  useEffect(() => {
    document.body.classList.add("mpf-pdp-listing");
    return () => document.body.classList.remove("mpf-pdp-listing");
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767.98px)");
    const sync = () => {
      setIsMobileAmenities(mq.matches);
      setSelectedAmenityCategory((prev) => {
        if (mq.matches && prev === "all") return "highlights";
        if (!mq.matches && prev === "highlights") return "all";
        return prev;
      });
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [propertyId]);

  useLayoutEffect(() => {
    const slot = tabsSlotRef.current;
    const bar = tabsBarRef.current;
    if (!slot || !bar) return undefined;
    const header = document.querySelector(".header") || document.querySelector(".mpf-navbar-wrap");

    const syncTabsPin = () => {
      let headerHeight = Math.max(0, Math.round(header?.offsetHeight || 0));
      let headerHidden = false;
      if (header?.classList.contains("mpf-navbar-wrap")) {
        const isScrolled = header.classList.contains("mpf-navbar-wrap--scrolled");
        const isHidden = header.classList.contains("mpf-navbar-wrap--hidden");
        headerHidden = !isScrolled || isHidden;
        if (!isScrolled) headerHeight = 0;
      } else {
        const headerTransform = header ? getComputedStyle(header).transform : "none";
        headerHidden = Boolean(header?.classList.contains("header-hidden") && headerTransform !== "none");
      }
      const pinTop = headerHidden ? 0 : headerHeight || 76;
      document.documentElement.style.setProperty("--pdp-pin-top", `${pinTop}px`);
      slot.style.setProperty("--pdp-tab-h", `${bar.offsetHeight}px`);
      setTabsPinned(slot.getBoundingClientRect().top <= pinTop + 1);
    };

    syncTabsPin();

    let headerObserver = null;
    if (header && typeof MutationObserver !== "undefined") {
      headerObserver = new MutationObserver(syncTabsPin);
      headerObserver.observe(header, {
        attributes: true,
        attributeFilter: ["class"],
      });
    }

    window.addEventListener("scroll", syncTabsPin, { passive: true });
    window.addEventListener("resize", syncTabsPin);
    header?.addEventListener("transitionend", syncTabsPin);
    return () => {
      headerObserver?.disconnect();
      window.removeEventListener("scroll", syncTabsPin);
      window.removeEventListener("resize", syncTabsPin);
      header?.removeEventListener("transitionend", syncTabsPin);
    };
  }, [property]);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (!element) return;
    const pinTop =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--pdp-pin-top"),
      ) || 76;
    const offset = pinTop + (tabsBarRef.current?.offsetHeight || 67) + 12;
    const top = element.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  };

  const handleTabClick = (tab, sectionId) => {
    spyLockUntilRef.current = Date.now() + 900;
    setActiveTab(tab);
    scrollToSection(sectionId);
  };

  useEffect(() => {
    const sections = [
      { id: "overview-section", tab: "Overview" },
      { id: "dealer-section", tab: "Dealer Details" },
      { id: "price-trends-section", tab: "Price Trends" },
      { id: "locality-section", tab: "Explore Locality" },
    ];

    const onScroll = () => {
      if (Date.now() < spyLockUntilRef.current) return;
      const pinTop =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue("--pdp-pin-top"),
        ) || 76;
      const threshold =
        window.scrollY + pinTop + (tabsBarRef.current?.offsetHeight || 67) + 24;

      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(sections[i].id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (threshold >= top) {
            setActiveTab(sections[i].tab);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [property]);

  const openEnquiry = (mode = "contact") => {
    setContactModalMode(mode);
    setSubmitError(null);
    setSubmitSuccess(false);
    setShowContactModal(true);
  };

  const handleContactFormChange = (e) => {
    const { name, value } = e.target;
    setContactForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const response = await axios.post(
        `${API_BASE_URL}public/properties/lead`,
        {
          name: contactForm.name,
          email: contactForm.email,
          phone: contactForm.phone,
          message: contactForm.message,
          propertyId,
        },
      );

      if (response.data?.success) {
        if (typeof window !== "undefined" && typeof window.gtag === "function") {
          window.gtag("event", "generate_lead", {
            page_location: window.location.href,
          });
        }
        setSubmitSuccess(true);
        setContactForm({ name: "", email: "", phone: "", message: "" });
        window.setTimeout(() => {
          setShowContactModal(false);
          setSubmitSuccess(false);
        }, 2000);
      } else {
        setSubmitError(
          response.data?.message || "Failed to submit inquiry. Please try again.",
        );
      }
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          "Failed to submit inquiry. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!property) {
    return (
      <div className={`pdpv2 ${openSans.variable}`}>
        <div className="pdpv2-container" style={{ paddingBlock: "80px" }}>
          <h1>Property Not Found</h1>
          <p>The property you are looking for is currently unavailable.</p>
          <button
            type="button"
            className="pdpv2-btn pdpv2-btn--forest"
            onClick={() => router.push("/mpf/rent/properties")}
          >
            Back to Properties
          </button>
        </div>
      </div>
    );
  }

  const allImageUrls = Array.isArray(property.imageUrls)
    ? property.imageUrls.map((img) => getListingImageUrl(img)).filter(Boolean)
    : [];
  const activeHeroImage = allImageUrls[galleryIndex] || allImageUrls[0] || null;

  const isBroker = resolveListerType(property) === "BROKER";
  const posterName =
    property.contactName ||
    property.userName ||
    (isBroker ? "Property Broker" : "Property Owner");
  const posterInitial = posterName
    .split(" ")
    .filter(Boolean)
    .slice(0, 1)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  const projectNameLabel = String(property.projectName || "")
    .replace(/\s+/g, " ")
    .trim();

  const fullAddress = (() => {
    const clean = (v) => String(v || "").replace(/\s+/g, " ").trim();
    const parts = [];
    [property.address, property.locality, property.city, property.pincode]
      .map(clean)
      .filter(Boolean)
      .forEach((part) => {
        if (!parts.join(", ").toLowerCase().includes(part.toLowerCase())) {
          parts.push(part);
        }
      });
    return parts.join(", ");
  })();

  const localityDisplay = [property.locality, property.city, property.pincode]
    .filter(Boolean)
    .join(", ");

  const primaryArea =
    property.superBuiltUpArea ||
    property.builtUpArea ||
    property.carpetArea ||
    property.plotArea;

  const primaryAreaLabel = property.superBuiltUpArea
    ? "Super Built-up Area"
    : property.builtUpArea
      ? "Built-up Area"
      : property.carpetArea
        ? "Carpet Area"
        : "Plot Area";

  const areaLines = [
    property.carpetArea ? `Carpet ${formatAreaValue(property.carpetArea)}` : null,
    property.superBuiltUpArea
      ? `Super Built-up ${formatAreaValue(property.superBuiltUpArea)}`
      : property.builtUpArea
        ? `Built-up ${formatAreaValue(property.builtUpArea)}`
        : null,
  ].filter(Boolean);

  const isCommercial = /commercial/i.test(String(property.listingType || ""));
  // Commercial: show what the space is (sub-type + fit-out), not bed/bath counts.
  const configLabel = (
    isCommercial
      ? [
          property.subType || "Commercial",
          property.furnished || property.fitOutStatus || null,
        ]
      : [
          property.bedrooms != null ? `${property.bedrooms} Beds` : null,
          property.bathrooms != null ? bathroomCountLabel(property) : null,
          property.balconies ? `${property.balconies} Balcony` : null,
        ]
  )
    .filter(Boolean)
    .join(" · ");

  const floorLabel =
    property.floorNumber || property.totalFloors
      ? `${property.floorNumber || "—"} of ${property.totalFloors || "—"}`
      : null;

  const propertyAgeLabel =
    property.ageOfConstruction != null
      ? formatAgeOfConstruction(property.ageOfConstruction)
      : property.status || "—";

  const highlightsLabel =
    [
      property.status,
      property.transaction ? `For ${property.transaction}` : null,
      property.listingType,
      property.subType,
    ]
      .filter(Boolean)
      .slice(0, 3)
      .join(", ") || "—";

  const rawAmenities = (() => {
    if (allAmenities.length > 0) {
      if (property.amenityIds?.length) {
        const matched = allAmenities.filter((a) =>
          property.amenityIds.includes(a.id),
        );
        if (matched.length) return matched;
      }
      if (property.amenityNames?.length) {
        const matched = allAmenities.filter((a) =>
          property.amenityNames.some(
            (n) => n?.toLowerCase() === a.title?.toLowerCase(),
          ),
        );
        if (matched.length) return matched;
      }
    }
    return Array.isArray(property.amenityNames) ? property.amenityNames : [];
  })();

  const groupedAmenities = groupAmenitiesByCategory(rawAmenities);
  const totalAmenityCount = groupedAmenities.reduce(
    (sum, g) => sum + g.items.length,
    0,
  );
  const highlightAmenities = (() => {
    const picks = [];
    const maxLen = Math.max(0, ...groupedAmenities.map((g) => g.items.length));
    for (let i = 0; i < maxLen && picks.length < 6; i += 1) {
      for (const group of groupedAmenities) {
        if (group.items[i] && picks.length < 6) {
          picks.push(group.items[i]);
        }
      }
    }
    return picks;
  })();

  const effectiveAmenityCategory =
    selectedAmenityCategory === "highlights" && !isMobileAmenities
      ? "all"
      : selectedAmenityCategory;

  const visibleAmenityGroups =
    effectiveAmenityCategory === "all" || effectiveAmenityCategory === "highlights"
      ? groupedAmenities
      : groupedAmenities.filter((g) => g.key === effectiveAmenityCategory);

  const rawFeatures = (() => {
    if (allFeatures.length > 0) {
      if (property.featureIds?.length) {
        const matched = allFeatures.filter((f) =>
          property.featureIds.includes(f.id),
        );
        if (matched.length) return matched;
      }
      if (property.featureNames?.length) {
        const matched = allFeatures.filter((f) =>
          property.featureNames.some(
            (n) => n?.toLowerCase() === f.title?.toLowerCase(),
          ),
        );
        if (matched.length) return matched;
      }
    }
    return Array.isArray(property.featureNames) ? property.featureNames : [];
  })();

  const detailFacts = buildDetailFacts(property);
  const nearbyStops = groupNearbyStopsForTimeline(
    property.nearbyBenefits || [],
    allNearbyBenefits,
  );

  const pricePerSqftFormatted = formatPricePerSqft(property.pricePerSqft);
  const totalPriceFormatted = formatPropertyPrice(property.totalPrice);
  const primaryAreaFormatted = formatAreaValue(primaryArea);

  const descText = property.description || "No description available.";
  const showReadMore = descText.length > 420;
  const videoCount = property.virtualTour ? 1 : 0;

  const openGalleryModal = (tab = "photos", index = galleryIndex) => {
    setGalleryMediaTab(tab);
    setGalleryIndex(index);
    setGalleryOpen(true);
  };

  return (
    <div className={`pdpv2 ${openSans.variable}`}>
      {/* HERO SPLIT BAND */}
      <section className="pdpv2-hero" aria-label="Property overview">
        <div className="pdpv2-hero__panel">
          <nav className="pdpv2-crumb" aria-label="Breadcrumb">
            <Link href="/mpf">Home</Link>
            <span aria-hidden="true">›</span>
            <Link href="/mpf/rent/properties">Properties</Link>
            {property.city ? (
              <>
                <span aria-hidden="true">›</span>
                <span>{property.city}</span>
              </>
            ) : null}
            <span aria-hidden="true">›</span>
            <span className="pdpv2-crumb__current">
              {property.title || "Listing"}
            </span>
          </nav>

          <div className="pdpv2-hero__title-block">
            <div className="pdpv2-badges">
              <span className="pdpv2-badge-pill">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/pdp-icons/briefcase-light.svg" alt="" width={16} height={16} />
                {isBroker ? "Broker listing" : "Owner listing"}
              </span>
              {property.userVerified ? (
                <span className="pdpv2-badge-pill">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/pdp-icons/shield-check-light.svg"
                    alt=""
                    width={16}
                    height={16}
                  />
                  Verified
                </span>
              ) : null}
            </div>

            <h1 className="pdpv2-hero__h1">
              {property.title || "Property for sale"}
            </h1>

            {(projectNameLabel || fullAddress) && (
              <div className="pdpv2-hero__place">
                {projectNameLabel ? (
                  <p className="pdpv2-hero__project">{projectNameLabel}</p>
                ) : null}
                {fullAddress ? (
                  <button
                    type="button"
                    className="pdpv2-hero__address-btn"
                    onClick={() => scrollToSection("locality-section")}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/pdp-icons/map-pin-light.svg"
                      alt=""
                      width={20}
                      height={20}
                    />
                    <span>{fullAddress}</span>
                  </button>
                ) : null}
              </div>
            )}
          </div>

          <div className="pdpv2-hero__price-block">
            <div className="pdpv2-hero__price-row">
              <p className="pdpv2-hero__price">{totalPriceFormatted}</p>
              {pricePerSqftFormatted ? (
                <p className="pdpv2-hero__rate">@ {pricePerSqftFormatted}</p>
              ) : null}
            </div>

            <div className="pdpv2-hero__actions">
              <button
                type="button"
                className="pdpv2-btn pdpv2-btn--gold"
                onClick={() => openEnquiry("contact")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/pdp-icons/phone-dark.svg" alt="" width={18} height={18} />
                {isBroker ? "Contact Broker" : "Contact Owner"}
              </button>
              <button
                type="button"
                className="pdpv2-btn pdpv2-btn--outline-light"
                onClick={() => openEnquiry("phone")}
              >
                View Number
              </button>
            </div>
          </div>
        </div>

        <div className="pdpv2-hero__media">
          {activeHeroImage ? (
            <>
              <button
                type="button"
                className="pdpv2-hero__img-trigger"
                aria-label="Open property image gallery"
                onClick={() => openGalleryModal("photos", galleryIndex)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeHeroImage}
                  alt={property.title || "Property photo"}
                  title={property.title || "Property photo"}
                  className="pdpv2-hero__img"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </button>
              <div className="pdpv2-hero__media-scrim" aria-hidden="true" />
              {allImageUrls.length > 1 && (
                <>
                  <button
                    type="button"
                    className="pdpv2-hero__nav-arrow pdpv2-hero__nav-arrow--prev"
                    aria-label="Previous property image"
                    onClick={() =>
                      setGalleryIndex(
                        (i) => (i - 1 + allImageUrls.length) % allImageUrls.length,
                      )
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/pdp-icons/chevron-left-dark.svg"
                      alt=""
                      width={18}
                      height={18}
                    />
                  </button>
                  <button
                    type="button"
                    className="pdpv2-hero__nav-arrow pdpv2-hero__nav-arrow--next"
                    aria-label="Next property image"
                    onClick={() =>
                      setGalleryIndex((i) => (i + 1) % allImageUrls.length)
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/pdp-icons/chevron-right-dark.svg"
                      alt=""
                      width={18}
                      height={18}
                    />
                  </button>
                </>
              )}
            </>
          ) : (
            <p className="pdpv2-hero__empty-media">No photos available</p>
          )}

          <div className="pdpv2-hero__controls-wrap">
            {allImageUrls.length > 1 && (
              <div
                className="pdpv2-hero__thumbs"
                role="list"
                aria-label="Select property image"
              >
                {allImageUrls.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    className={`pdpv2-hero__thumb${idx === galleryIndex ? " is-active" : ""}`}
                    aria-label={`View photo ${idx + 1}`}
                    aria-current={idx === galleryIndex ? "true" : undefined}
                    onClick={() => setGalleryIndex(idx)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`${property.title || "Property"} thumbnail ${idx + 1}`}
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="pdpv2-hero__controls">
              <div className="pdpv2-media-tabs">
                <button
                  type="button"
                  className="pdpv2-media-tab is-active"
                  onClick={() => openGalleryModal("photos", galleryIndex)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/pdp-icons/images-white.svg" alt="" width={18} height={18} />
                  <span>Photos ({allImageUrls.length})</span>
                </button>
                <button
                  type="button"
                  className="pdpv2-media-tab"
                  onClick={() => openGalleryModal("videos", 0)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/pdp-icons/video-slate.svg" alt="" width={18} height={18} />
                  <span>Videos ({videoCount})</span>
                </button>
              </div>

              {allImageUrls.length > 0 && (
                <button
                  type="button"
                  className="pdpv2-view-photos-btn"
                  onClick={() => openGalleryModal("photos", galleryIndex)}
                >
                  View all photos
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* KEY FACTS 5-COLUMN BAND */}
      <section className="pdpv2-facts-band" aria-label="Key property facts">
        <div className="pdpv2-facts-grid">
          <div className="pdpv2-fact-item">
            <p className="pdpv2-fact-item__label">Area</p>
            <p className="pdpv2-fact-item__value">{primaryAreaFormatted || "—"}</p>
            {areaLines.length > 0 ? (
              <p className="pdpv2-fact-item__note">{areaLines.join(" · ")}</p>
            ) : null}
          </div>

          <div className="pdpv2-fact-item">
            <p className="pdpv2-fact-item__label">Configuration</p>
            <p className="pdpv2-fact-item__value">{configLabel || "—"}</p>
          </div>

          <div className="pdpv2-fact-item">
            <p className="pdpv2-fact-item__label">Floor Number</p>
            <p className="pdpv2-fact-item__value">{floorLabel || "—"}</p>
          </div>

          <div className="pdpv2-fact-item">
            <p className="pdpv2-fact-item__label">Property Age</p>
            <p className="pdpv2-fact-item__value">{propertyAgeLabel}</p>
          </div>

          <div className="pdpv2-fact-item">
            <p className="pdpv2-fact-item__label">Highlights</p>
            <p className="pdpv2-fact-item__value">{highlightsLabel}</p>
          </div>
        </div>
      </section>

      {/* STICKY SECTION TABS */}
      <div ref={tabsSlotRef} className="pdpv2-tabs-slot">
        <nav
          ref={tabsBarRef}
          className={`pdpv2-tabs-bar${tabsPinned ? " is-stuck" : ""}`}
          aria-label="Property sections"
        >
          <div className="pdpv2-tabs-bar__inner">
            <button
              type="button"
              className={`pdpv2-tab${activeTab === "Overview" ? " is-active" : ""}`}
              onClick={() => handleTabClick("Overview", "overview-section")}
            >
              Overview
            </button>
            <button
              type="button"
              className={`pdpv2-tab${activeTab === "Dealer Details" ? " is-active" : ""}`}
              onClick={() => handleTabClick("Dealer Details", "dealer-section")}
            >
              Dealer Details
            </button>
            <button
              type="button"
              className={`pdpv2-tab${activeTab === "Price Trends" ? " is-active" : ""}`}
              onClick={() => handleTabClick("Price Trends", "price-trends-section")}
            >
              Price Trends
            </button>
            <button
              type="button"
              className={`pdpv2-tab${activeTab === "Explore Locality" ? " is-active" : ""}`}
              onClick={() => handleTabClick("Explore Locality", "locality-section")}
            >
              Explore Locality
            </button>
            <Link href="/mpf/blog" className="pdpv2-tab">
              Articles
            </Link>
          </div>
        </nav>
      </div>

      {/* MAIN TWO-COLUMN BODY */}
      <div className="pdpv2-main">
        <div className="pdpv2-details-col">
          <section id="overview-section" className="pdpv2-overview">
            <h2 className="pdpv2-h2">Overview</h2>
            <p
              className={`pdpv2-overview__text${showReadMore && !descExpanded ? " is-clamped" : ""}`}
            >
              {descText}
            </p>
            {(showReadMore || property.virtualTour) && (
              <div className="pdpv2-overview__links">
                {showReadMore && (
                  <button
                    type="button"
                    className="pdpv2-text-link"
                    onClick={() => setDescExpanded((v) => !v)}
                  >
                    {descExpanded ? "Read less" : "Read more"}
                  </button>
                )}
                {property.virtualTour && (
                  <a
                    href={property.virtualTour}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pdpv2-text-link"
                  >
                    View Virtual Tour
                  </a>
                )}
              </div>
            )}
          </section>

          {detailFacts.length > 0 && (
            <section id="details-section" className="pdpv2-more-details">
              <h2 className="pdpv2-h2">More Details</h2>
              <dl className="pdpv2-facts-pairs">
                {detailFacts.map((fact) => (
                  <div key={fact.label} className="pdpv2-fact-pair">
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {rawFeatures.length > 0 && (
            <section id="furnishings-section" className="pdpv2-furnishings">
              <h2 className="pdpv2-h2">Furnishings</h2>
              <div className="pdpv2-furnishings__grid">
                {rawFeatures.map((feature, index) => {
                  const title = feature?.title || String(feature || "");
                  const iconUrl = feature?.iconImageUrl
                    ? getCatalogIconUrl(
                        feature.iconImageUrl,
                        "feature",
                        "fetch-image/feature",
                      )
                    : null;
                  return (
                    <div key={feature?.id ?? index} className="pdpv2-furnishing-pill">
                      <span className="pdpv2-furnishing-pill__ico">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={iconUrl || "/pdp-icons/amenity-solar.svg"}
                          alt=""
                          width={22}
                          height={22}
                        />
                      </span>
                      <span>{title}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {property.projectName && (
            <section id="society-section" className="pdpv2-society">
              <h2 className="pdpv2-h2">Property Details</h2>
              <div className="pdpv2-society__row">
                <div className="pdpv2-society__icon-box">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/pdp-icons/building-gold.svg"
                    alt=""
                    width={26}
                    height={26}
                  />
                </div>
                <div>
                  <p className="pdpv2-society__name">{property.projectName}</p>
                  {(projectDetails?.builderName || property.builderName) && (
                    <p className="pdpv2-society__builder">
                      Developed / built by{" "}
                      {projectDetails?.builderName || property.builderName}
                    </p>
                  )}
                </div>
              </div>
              {(projectDetails?.projectDescription ||
                projectDetails?.projectType ||
                projectDetails?.totalUnits) && (
                <div className="pdpv2-society__extra">
                  {projectDetails.projectDescription && (
                    <p>{projectDetails.projectDescription}</p>
                  )}
                  {(projectDetails.projectType || projectDetails.totalUnits) && (
                    <p>
                      {[
                        projectDetails.projectType
                          ? `Project Type: ${projectDetails.projectType}`
                          : null,
                        projectDetails.totalUnits
                          ? `Total Units: ${projectDetails.totalUnits}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                </div>
              )}
            </section>
          )}
        </div>

        <aside id="dealer-section" className="pdpv2-broker-card">
          <h2 className="pdpv2-broker-card__heading">
            {isBroker ? "Broker / Dealer" : "Direct Owner"}
          </h2>

          <div className="pdpv2-broker-card__profile">
            <div className="pdpv2-broker-card__avatar">
              {property.userAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={property.userAvatar}
                  alt={posterName}
                  width={56}
                  height={56}
                />
              ) : (
                posterInitial || (isBroker ? "B" : "O")
              )}
            </div>
            <div>
              <p className="pdpv2-broker-card__name">{posterName}</p>
              <span className="pdpv2-broker-card__role">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/pdp-icons/briefcase-gold.svg"
                  alt=""
                  width={16}
                  height={16}
                />
                {isBroker ? "Broker" : "Owner"}
              </span>
            </div>
          </div>

          <p className="pdpv2-broker-card__note">
            {isBroker
              ? "This property is listed by a broker. Request a callback for inventory, pricing, and site visits."
              : "Listed directly by the owner. Confirm availability and the final quoted price with the owner."}
          </p>

          <div className="pdpv2-broker-card__actions">
            <button
              type="button"
              className="pdpv2-btn pdpv2-btn--forest pdpv2-btn--full"
              onClick={() => openEnquiry("contact")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/pdp-icons/phone-light.svg" alt="" width={18} height={18} />
              {isBroker ? "Contact Broker" : "Contact Owner"}
            </button>
            <button
              type="button"
              className="pdpv2-btn pdpv2-btn--outline-dark pdpv2-btn--full"
              onClick={() => openEnquiry("phone")}
            >
              View Number
            </button>
          </div>
        </aside>
      </div>

      {/* AMENITIES BAND */}
      {groupedAmenities.length > 0 && (
        <section id="amenities-section" className="pdpv2-amenities">
          <div className="pdpv2-container">
            <div className="pdpv2-amenities__head">
              <h2 className="pdpv2-h2">Amenities</h2>
              <p className="pdpv2-amenities__sub">
                {totalAmenityCount} {totalAmenityCount === 1 ? "amenity" : "amenities"} in{" "}
                {groupedAmenities.length}{" "}
                {groupedAmenities.length === 1 ? "category" : "categories"}. Choose a category to filter.
              </p>
            </div>

            <div className="pdpv2-amenity-chips" role="tablist" aria-label="Filter amenities by category">
              {isMobileAmenities && highlightAmenities.length > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={effectiveAmenityCategory === "highlights"}
                  className={`pdpv2-amenity-chip${effectiveAmenityCategory === "highlights" ? " is-selected" : ""}`}
                  onClick={() => setSelectedAmenityCategory("highlights")}
                >
                  <span>Highlights</span>
                  <span className="pdpv2-amenity-chip__count">
                    {highlightAmenities.length}
                  </span>
                </button>
              )}
              <button
                type="button"
                role="tab"
                aria-selected={effectiveAmenityCategory === "all"}
                className={`pdpv2-amenity-chip${effectiveAmenityCategory === "all" ? " is-selected" : ""}`}
                onClick={() => setSelectedAmenityCategory("all")}
              >
                <span>All</span>
                <span className="pdpv2-amenity-chip__count">{totalAmenityCount}</span>
              </button>
              {groupedAmenities.map((group) => (
                <button
                  key={group.key}
                  type="button"
                  role="tab"
                  aria-selected={effectiveAmenityCategory === group.key}
                  className={`pdpv2-amenity-chip${effectiveAmenityCategory === group.key ? " is-selected" : ""}`}
                  onClick={() => setSelectedAmenityCategory(group.key)}
                >
                  <span>{group.chipLabel}</span>
                  <span className="pdpv2-amenity-chip__count">{group.items.length}</span>
                </button>
              ))}
            </div>

            <div className="pdpv2-amenity-groups">
              {effectiveAmenityCategory === "highlights" ? (
                <>
                  <div className="pdpv2-amenity-tiles">
                    {highlightAmenities.map((item) => (
                      <div key={item.id} className="pdpv2-amenity-tile">
                        <span className="pdpv2-amenity-tile__ico">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.icon} alt="" width={26} height={26} loading="lazy" />
                        </span>
                        <span className="pdpv2-amenity-tile__name">
                          {item.title}
                        </span>
                      </div>
                    ))}
                  </div>
                  {totalAmenityCount > highlightAmenities.length && (
                    <button
                      type="button"
                      className="pdpv2-btn pdpv2-btn--outline-dark pdpv2-btn--full"
                      onClick={() => setSelectedAmenityCategory("all")}
                    >
                      View all {totalAmenityCount} amenities
                    </button>
                  )}
                </>
              ) : effectiveAmenityCategory === "all" ? (
                <>
                  {visibleAmenityGroups.slice(0, 3).length > 0 && (
                    <div
                      className={`pdpv2-amenity-row pdpv2-amenity-row--${visibleAmenityGroups.slice(0, 3).length}`}
                    >
                      {visibleAmenityGroups.slice(0, 3).map((group) => (
                        <div key={group.key} className="pdpv2-amenity-card">
                          <div className="pdpv2-amenity-card__head">
                            <h3 className="pdpv2-amenity-card__title">{group.label}</h3>
                            <span className="pdpv2-amenity-card__count">
                              {group.items.length}
                            </span>
                          </div>
                          <div className="pdpv2-amenity-card__list">
                            {group.items.map((item) => (
                              <div key={item.id} className="pdpv2-amenity-item">
                                <span className="pdpv2-amenity-item__ico">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img src={item.icon} alt="" width={22} height={22} />
                                </span>
                                <span className="pdpv2-amenity-item__name">
                                  {item.title}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {visibleAmenityGroups.slice(3).length > 0 && (
                    <div
                      className={`pdpv2-amenity-row pdpv2-amenity-row--${Math.min(2, visibleAmenityGroups.slice(3).length)}`}
                    >
                      {visibleAmenityGroups.slice(3).map((group) => (
                        <div key={group.key} className="pdpv2-amenity-card">
                          <div className="pdpv2-amenity-card__head">
                            <h3 className="pdpv2-amenity-card__title">{group.label}</h3>
                            <span className="pdpv2-amenity-card__count">
                              {group.items.length}
                            </span>
                          </div>
                          <div
                            className={`pdpv2-amenity-card__list${group.items.length > 3 ? " pdpv2-amenity-card__list--2col" : ""}`}
                          >
                            {group.items.map((item) => (
                              <div key={item.id} className="pdpv2-amenity-item">
                                <span className="pdpv2-amenity-item__ico">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img src={item.icon} alt="" width={22} height={22} />
                                </span>
                                <span className="pdpv2-amenity-item__name">
                                  {item.title}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="pdpv2-amenity-row pdpv2-amenity-row--1">
                  {visibleAmenityGroups.map((group) => (
                    <div key={group.key} className="pdpv2-amenity-card">
                      <div className="pdpv2-amenity-card__head">
                        <h3 className="pdpv2-amenity-card__title">{group.label}</h3>
                        <span className="pdpv2-amenity-card__count">
                          {group.items.length}
                        </span>
                      </div>
                      <div className="pdpv2-amenity-card__list pdpv2-amenity-card__list--2col">
                        {group.items.map((item) => (
                          <div key={item.id} className="pdpv2-amenity-item">
                            <span className="pdpv2-amenity-item__ico">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={item.icon} alt="" width={22} height={22} />
                            </span>
                            <span className="pdpv2-amenity-item__name">
                              {item.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* PRICE TRENDS EQUATION BAND */}
      <section id="price-trends-section" className="pdpv2-price-trends">
        <div className="pdpv2-price-trends__intro">
          <h2 className="pdpv2-h2">Price Trends</h2>
          <p className="pdpv2-price-trends__note">
            Indicative pricing for this listing. Confirm current rates with the{" "}
            {isBroker ? "broker" : "owner"} before making a decision.
          </p>
        </div>

        <div className="pdpv2-equation">
          {primaryAreaFormatted && pricePerSqftFormatted ? (
            <>
              <div className="pdpv2-eq-card">
                <p className="pdpv2-eq-card__value">{primaryAreaFormatted}</p>
                <p className="pdpv2-eq-card__label">{primaryAreaLabel}</p>
              </div>
              <span className="pdpv2-eq-op" aria-hidden="true">
                ×
              </span>
              <div className="pdpv2-eq-card pdpv2-eq-card--rate">
                <p className="pdpv2-eq-card__value">{pricePerSqftFormatted}</p>
                <p className="pdpv2-eq-card__label">Price per sq.ft</p>
              </div>
              <span className="pdpv2-eq-op" aria-hidden="true">
                =
              </span>
            </>
          ) : null}

          <div className="pdpv2-eq-card pdpv2-eq-card--total">
            <p className="pdpv2-eq-card__value">{totalPriceFormatted}</p>
            <p className="pdpv2-eq-card__label">Current Price</p>
          </div>
        </div>
      </section>

      {/* EXPLORE LOCALITY DARK TIMELINE BAND */}
      <section id="locality-section" className="pdpv2-locality">
        <div className="pdpv2-container">
          <div className="pdpv2-locality__head">
            <h2 className="pdpv2-h2">Explore Locality</h2>
            <div className="pdpv2-locality__subrow">
              {localityDisplay && (
                <div className="pdpv2-locality__loc">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/pdp-icons/map-pin-muted.svg"
                    alt=""
                    width={20}
                    height={20}
                  />
                  <span>Location: {localityDisplay}</span>
                </div>
              )}
              {property.latitude && property.longitude && (
                <a
                  href={`https://www.google.com/maps?q=${property.latitude},${property.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pdpv2-locality__map-link"
                >
                  View on Google Maps ↗
                </a>
              )}
            </div>
          </div>

          {nearbyStops.length > 0 && (
            <div className="pdpv2-timeline">
              <div className="pdpv2-timeline__rail">
                <div className="pdpv2-timeline__line" aria-hidden="true" />
                <div className="pdpv2-timeline__origin" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/pdp-icons/building-dark.svg"
                    alt=""
                    width={24}
                    height={24}
                  />
                </div>
                <div className="pdpv2-timeline__stops">
                  {nearbyStops.map((stop) => (
                    <div key={stop.key} className="pdpv2-timeline__stop">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/pdp-icons/locality-stop.svg"
                        alt=""
                        width={18}
                        height={18}
                        className="pdpv2-timeline__dot"
                      />
                      <div className="pdpv2-timeline__places">
                        {stop.items.map((place) => (
                          <div key={place.id} className="pdpv2-timeline__place">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={place.icon} alt="" width={24} height={24} />
                            <span>{place.name}</span>
                            {place.distanceLabel ? (
                              <span className="pdpv2-timeline__dist">
                                {place.distanceLabel}
                              </span>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SIMILAR PROPERTIES */}
      {relatedProperties.length > 0 && (
        <section id="recommendation-section" className="pdpv2-similar">
          <div className="pdpv2-similar__head">
            <h2 className="pdpv2-h2">Similar Properties</h2>
            <Link href="/mpf/rent/properties" className="pdpv2-similar__viewall">
              View All
            </Link>
          </div>

          <div className="pdpv2-similar__grid">
            {relatedProperties.slice(0, 4).map((related) => {
              const imgUrl =
                related.imageUrls?.length > 0
                  ? getListingImageUrl(related.imageUrls[0])
                  : null;
              const relTitle = buildRelatedTitle(related);
              const relLoc = [related.locality, related.city]
                .map((p) => String(p || "").replace(/\s+/g, " ").trim())
                .filter(Boolean)
                .join(", ");

              return (
                <Link
                  key={related.id}
                  href={`/mpf/properties/${buildRelatedSlug(related)}`}
                  className="pdpv2-similar-card"
                >
                  <div className="pdpv2-similar-card__media">
                    {imgUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={imgUrl} alt={relTitle} loading="lazy" />
                    ) : null}
                  </div>
                  <p className="pdpv2-similar-card__price">
                    {formatPropertyPrice(related.totalPrice)}
                  </p>
                  <p className="pdpv2-similar-card__title" title={relTitle}>
                    {relTitle}
                  </p>
                  {relLoc ? (
                    <p className="pdpv2-similar-card__loc" title={relLoc}>
                      {relLoc}
                    </p>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* BOTTOM ENQUIRY PANEL */}
      <section className="pdpv2-enquiry-band" aria-label="Property enquiry">
        <div className="pdpv2-enquiry-panel">
          <div>
            <h2 className="pdpv2-enquiry-panel__title">
              Interested in this property?
            </h2>
            <p className="pdpv2-enquiry-panel__sub">
              {isBroker
                ? "Get price details, inventory and a site visit from the broker."
                : "Connect directly with the owner for pricing and a site visit."}
            </p>
          </div>

          <button
            type="button"
            className="pdpv2-btn pdpv2-btn--forest"
            onClick={() => openEnquiry("contact")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/pdp-icons/phone-light.svg" alt="" width={18} height={18} />
            {isBroker ? "Contact Broker" : "Contact Owner"}
          </button>
        </div>
      </section>

      {/* MOBILE & FOLD STICKY BOTTOM ACTION BAR (matching Figma 174:792 & 174:1343) */}
      <div className="pdpv2-mobile-bar">
        <p className="pdpv2-mobile-bar__price">{totalPriceFormatted}</p>
        <button
          type="button"
          className="pdpv2-btn pdpv2-btn--forest pdpv2-mobile-bar__cta"
          onClick={() => openEnquiry("contact")}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/pdp-icons/phone-light.svg" alt="" width={18} height={18} />
          {isBroker ? "Contact Broker" : "Contact Owner"}
        </button>
      </div>

      {/* ENQUIRY MODAL */}
      <PdpEnquiryModal
        open={showContactModal}
        onClose={() => {
          setShowContactModal(false);
          setSubmitError(null);
          setSubmitSuccess(false);
        }}
        isBroker={isBroker}
        contactForm={contactForm}
        onFormChange={handleContactFormChange}
        onSubmit={handleContactSubmit}
        submitting={submitting}
        submitSuccess={submitSuccess}
        submitError={submitError}
        onClearError={() => setSubmitError(null)}
        initialMode={contactModalMode}
        contactNumber={property.contactPhone || property.phone || ""}
      />

      {/* PHOTO / VIDEO GALLERY LIGHTBOX */}
      <PdpGalleryModal
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        images={allImageUrls}
        activeIndex={galleryIndex}
        onSelectIndex={setGalleryIndex}
        mediaTab={galleryMediaTab}
        onChangeMediaTab={setGalleryMediaTab}
        propertyTitle={property.title}
        virtualTourUrl={property.virtualTour}
      />
    </div>
  );
}
