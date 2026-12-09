"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { FaTimes, FaMapMarkerAlt, FaSearch, FaArrowRight } from "react-icons/fa";
import { useSiteData } from "@/app/_global_components/contexts/SiteDataContext";
import { getHubListingProjects } from "@/lib/listingProjectsViewConfig";

const DELHI_NCR_CITY_NAMES = [
  "Delhi",
  "Noida",
  "Gurugram",
  "Faridabad",
  "Ghaziabad",
  "Greater Noida",
  "Noida Extension",
  "Sonipat",
];

const COMMERCIAL_HIDDEN_CITY_NAMES = [
  "Agra",
  "Bareilly",
  "Chennai",
  "Dehradun",
  "Kochi",
  "Thiruvananthapuram",
  "Vrindavan",
  "Sonipat",
  "Panipat",
  "Karnal",
  "Meerut",
];

const APARTMENTS_HIDDEN_CITY_NAMES = ["Karnal"];

/** International (UAE) cities have their own /projects-in pages; keep them out of the India footer links. */
const UAE_CITY_NAMES = new Set(
  ["dubai", "abu dhabi", "sharjah", "ajman", "ras al khaimah", "fujairah", "umm al quwain", "uae", "united arab emirates"],
);

function isIndiaCity(city) {
  const country = String(city?.countryName || "").trim().toLowerCase();
  if (country && country !== "india") return false;
  return !UAE_CITY_NAMES.has(String(city?.cityName || "").trim().toLowerCase());
}

function generateSlug(prefix) {
  return `/${prefix.replace(/ /g, "-").toLowerCase().trim()}`;
}

function formatCityName(name) {
  return (name || "").trim().replace(/(^|\s)(\S)/g, (_, space, ch) => space + ch.toUpperCase());
}

function sortCitiesDelhiNCRFirst(cities) {
  if (!Array.isArray(cities) || cities.length === 0) return cities;
  const ncrSet = new Set(DELHI_NCR_CITY_NAMES.map((n) => n.toLowerCase().trim()));
  return [...cities].sort((a, b) => {
    const aName = (a?.cityName || "").trim();
    const bName = (b?.cityName || "").trim();
    const aNCR = ncrSet.has(aName.toLowerCase());
    const bNCR = ncrSet.has(bName.toLowerCase());
    if (aNCR && !bNCR) return -1;
    if (!aNCR && bNCR) return 1;
    if (aNCR && bNCR) {
      const aIdx = DELHI_NCR_CITY_NAMES.findIndex((n) => n.toLowerCase() === aName.toLowerCase());
      const bIdx = DELHI_NCR_CITY_NAMES.findIndex((n) => n.toLowerCase() === bName.toLowerCase());
      return (aIdx === -1 ? 999 : aIdx) - (bIdx === -1 ? 999 : bIdx);
    }
    return aName.localeCompare(bName);
  });
}

const COLLAPSED_COUNT = 4;

function CityRow({ title, cities, category, prefix, onShowMore }) {
  if (!cities.length) return null;
  const visible = cities.slice(0, COLLAPSED_COUNT);
  const hasMore = cities.length > COLLAPSED_COUNT;

  return (
    <div className="mpf-cl__row">
      <div className="mpf-cl__title">{title}</div>
      <div className="mpf-cl__track-wrap">
        <ul className="mpf-cl__track">
          {visible.map((city, index) => (
            <li key={`${category}-${city.id || index}`}>
              <Link
                href={`${generateSlug(prefix)}${city.slugURL}`}
                prefetch={false}
                className="mpf-cl__link"
                title={`${prefix}${formatCityName(city.cityName)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {prefix}
                {formatCityName(city.cityName)}
              </Link>
            </li>
          ))}
        </ul>
        {hasMore && (
          <button
            type="button"
            className="mpf-cl__more"
            onClick={() => onShowMore(category)}
            aria-haspopup="dialog"
          >
            + Show more
          </button>
        )}
      </div>
    </div>
  );
}

function CityLinksModal({ categories, activeCategory, onSelectCategory, onClose }) {
  const [query, setQuery] = useState("");
  const current = categories.find((c) => c.category === activeCategory) || categories[0];

  useEffect(() => {
    setQuery("");
  }, [activeCategory]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;
    const scrollbarGap = window.innerWidth - html.clientWidth;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (scrollbarGap > 0) {
      body.style.paddingRight = `${scrollbarGap}px`;
    }

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  if (!current) return null;

  const trimmed = query.trim().toLowerCase();
  const filteredCities = trimmed
    ? current.cities.filter((city) =>
        String(city.cityName || "").toLowerCase().includes(trimmed),
      )
    : current.cities;

  return createPortal(
    <div
      className="mpf-cl-modal__backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="mpf-cl-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mpf-cl-modal-title"
      >
        <div className="mpf-cl-modal__header">
          <div className="mpf-cl-modal__title-wrap">
            <span className="mpf-cl-modal__eyebrow">Explore by Location</span>
            <div className="mpf-cl-modal__title-row">
              <h2 id="mpf-cl-modal-title" className="mpf-cl-modal__title">
                {current.title}
              </h2>
              <span className="mpf-cl-modal__count">
                {current.cities.length} {current.cities.length === 1 ? "Area" : "Areas"}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="mpf-cl-modal__close"
            onClick={onClose}
            aria-label="Close locations modal"
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>

        <div className="mpf-cl-modal__controls">
          <div className="mpf-cl-modal__tabs" role="tablist" aria-label="Property categories">
            {categories.map((cat) => {
              const isActive = cat.category === current.category;
              return (
                <button
                  key={cat.category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`mpf-cl-modal__tab${isActive ? " is-active" : ""}`}
                  onClick={() => onSelectCategory(cat.category)}
                >
                  {cat.shortLabel}
                </button>
              );
            })}
          </div>
          <div className="mpf-cl-modal__search">
            <FaSearch className="mpf-cl-modal__search-icon" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city or area..."
              aria-label="Search city or area"
            />
          </div>
        </div>

        <div className="mpf-cl-modal__body">
          {filteredCities.length > 0 ? (
            <ul className="mpf-cl-modal__grid">
              {filteredCities.map((city, index) => {
                const cityLabel = formatCityName(city.cityName);
                const fullLabel = `${current.prefix}${cityLabel}`;
                return (
                  <li key={`${current.category}-modal-${city.id || index}`}>
                    <Link
                      href={`${generateSlug(current.prefix)}${city.slugURL}`}
                      prefetch={false}
                      className="mpf-cl-modal__item"
                      title={fullLabel}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="mpf-cl-modal__item-icon" aria-hidden="true">
                        <FaMapMarkerAlt />
                      </span>
                      <span className="mpf-cl-modal__item-text">{fullLabel}</span>
                      <FaArrowRight className="mpf-cl-modal__item-arrow" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mpf-cl-modal__empty">
              No areas found matching &ldquo;{query.trim()}&rdquo;.
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function FooterCityLinksSection({ cityList: cityListProp, className = "" }) {
  const pathname = usePathname() || "";
  const isAbroadPage = pathname.startsWith("/projects-in-") || pathname.startsWith("/projects-in/");
  const { cityList: contextCityList = [], projectList = [] } = useSiteData();
  const [isMounted, setIsMounted] = useState(false);
  const [modalCategory, setModalCategory] = useState(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const safeCityList = useMemo(() => {
    if (Array.isArray(cityListProp)) return cityListProp;
    if (isMounted && Array.isArray(contextCityList)) return contextCityList;
    return [];
  }, [cityListProp, contextCityList, isMounted]);

  const hasProjects = Array.isArray(projectList) && projectList.length > 0;

  /** Keep only cities whose hub page has projects (empty hubs 404). Falls back to the static lists until projects load. */
  const citiesForHub = (hubPrefix, fallbackHidden) =>
    sortCitiesDelhiNCRFirst(
      safeCityList.filter((item) => {
        if (!item?.cityName || !item?.slugURL) return false;
        if (!isIndiaCity(item)) return false;
        if (!hasProjects) return !fallbackHidden.includes(item.cityName);
        const hubProjects = getHubListingProjects({
          slug: `${hubPrefix}${item.slugURL}`,
          projects: projectList,
          cityList: safeCityList,
        });
        return !hubProjects || hubProjects.length > 0;
      }),
    );

  const apartmentsCities = useMemo(
    () => citiesForHub("apartments-in-", APARTMENTS_HIDDEN_CITY_NAMES),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [safeCityList, projectList],
  );

  const newProjectsCities = useMemo(
    () => citiesForHub("new-projects-in-", ["Agra"]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [safeCityList, projectList],
  );

  const flatsCities = useMemo(
    () => citiesForHub("flats-in-", []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [safeCityList, projectList],
  );

  const commercialCities = useMemo(
    () => citiesForHub("commercial-property-in-", COMMERCIAL_HIDDEN_CITY_NAMES),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [safeCityList, projectList],
  );

  const categories = useMemo(
    () =>
      [
        {
          category: "apartments",
          shortLabel: "Apartments",
          title: "Apartments in India",
          prefix: "Apartments in ",
          cities: apartmentsCities,
        },
        {
          category: "newProjects",
          shortLabel: "New Projects",
          title: "New Projects in India",
          prefix: "New Projects in ",
          cities: newProjectsCities,
        },
        {
          category: "commercial",
          shortLabel: "Commercial",
          title: "Commercial Property in India",
          prefix: "Commercial Property in ",
          cities: commercialCities,
        },
        {
          category: "flats",
          shortLabel: "Flats",
          title: "Flats in India",
          prefix: "Flats in ",
          cities: flatsCities,
        },
      ].filter((c) => c.cities.length > 0),
    [apartmentsCities, newProjectsCities, commercialCities, flatsCities],
  );

  // India city links don't belong on the international (Dubai etc.) listing pages.
  if (isAbroadPage) return null;
  if (!safeCityList.length) return null;

  return (
    <section className={`mpf-cl ${className}`.trim()} aria-label="Browse properties by city">
      <div className="mpf-cl__inner">
        {categories.map((cat) => (
          <CityRow
            key={cat.category}
            title={cat.title}
            cities={cat.cities}
            category={cat.category}
            prefix={cat.prefix}
            onShowMore={setModalCategory}
          />
        ))}
      </div>

      {isMounted && modalCategory && (
        <CityLinksModal
          categories={categories}
          activeCategory={modalCategory}
          onSelectCategory={setModalCategory}
          onClose={() => setModalCategory(null)}
        />
      )}
    </section>
  );
}
