"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { FaTimes, FaMapMarkerAlt, FaSearch, FaArrowRight } from "react-icons/fa";
import { useSiteData } from "@/app/_global_components/contexts/SiteDataContext";
import { getHubListingProjects } from "@/lib/listingProjectsViewConfig";
import { isUaeRouteSlug } from "@/lib/uaeRoutes";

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

const UAE_CITY_PRIORITY = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ras Al Khaimah",
  "Ajman",
  "Fujairah",
  "Umm Al Quwain",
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

function isUaeCityName(name) {
  return UAE_CITY_NAMES.has(String(name || "").trim().toLowerCase());
}

function isIndiaCity(city) {
  const country = String(city?.countryName || "").trim().toLowerCase();
  if (country && country !== "india") return false;
  return !isUaeCityName(city?.cityName);
}

function isUaeCity(city) {
  const country = String(city?.countryName || "").trim().toLowerCase();
  if (country && (country === "uae" || country === "united arab emirates")) return true;
  return isUaeCityName(city?.cityName);
}

function isUaeProject(project) {
  if (!project || project.status === false) return false;
  if (
    isUaeCityName(project.cityName) ||
    isUaeCityName(project.stateName) ||
    isUaeCityName(project.countryName)
  ) {
    return true;
  }
  const addr = String(project.projectAddress || "").toLowerCase();
  return /\b(dubai|abu dhabi|sharjah|ras al khaimah|ajman|fujairah|umm al quwain)\b/.test(addr);
}

function generateSlug(prefix) {
  return `/${prefix.replace(/ /g, "-").toLowerCase().trim()}`;
}

function formatCityName(name) {
  return (name || "").trim().replace(/(^|\s)(\S)/g, (_, space, ch) => space + ch.toUpperCase());
}

function sortCitiesByPriority(cities, priorityList) {
  if (!Array.isArray(cities) || cities.length === 0) return cities;
  const prioritySet = new Set(priorityList.map((n) => n.toLowerCase().trim()));
  return [...cities].sort((a, b) => {
    const aName = (a?.cityName || "").trim();
    const bName = (b?.cityName || "").trim();
    const aPriority = prioritySet.has(aName.toLowerCase());
    const bPriority = prioritySet.has(bName.toLowerCase());
    if (aPriority && !bPriority) return -1;
    if (!aPriority && bPriority) return 1;
    if (aPriority && bPriority) {
      const aIdx = priorityList.findIndex((n) => n.toLowerCase() === aName.toLowerCase());
      const bIdx = priorityList.findIndex((n) => n.toLowerCase() === bName.toLowerCase());
      return (aIdx === -1 ? 999 : aIdx) - (bIdx === -1 ? 999 : bIdx);
    }
    return aName.localeCompare(bName);
  });
}

const COLLAPSED_COUNT = 4;

function CityRow({ title, items, category, onShowMore }) {
  if (!items.length) return null;
  const visible = items.slice(0, COLLAPSED_COUNT);
  const hasMore = items.length > COLLAPSED_COUNT;

  return (
    <div className="mpf-cl__row">
      <div className="mpf-cl__title">{title}</div>
      <div className="mpf-cl__track-wrap">
        <ul className="mpf-cl__track">
          {visible.map((item, index) => (
            <li key={`${category}-${item.key || index}`}>
              <Link
                href={item.href}
                prefetch={false}
                className="mpf-cl__link"
                title={item.label}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.label}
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
  const filteredItems = trimmed
    ? current.items.filter((item) =>
      String(item.searchText || item.label || "").toLowerCase().includes(trimmed),
    )
    : current.items;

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
                {current.items.length} {current.items.length === 1 ? current.unitSingular || "Area" : current.unitPlural || "Areas"}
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
          {filteredItems.length > 0 ? (
            <ul className="mpf-cl-modal__grid">
              {filteredItems.map((item, index) => (
                <li key={`${current.category}-modal-${item.key || index}`}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="mpf-cl-modal__item"
                    title={item.label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="mpf-cl-modal__item-icon" aria-hidden="true">
                      <FaMapMarkerAlt />
                    </span>
                    <span className="mpf-cl-modal__item-text">{item.label}</span>
                    <FaArrowRight className="mpf-cl-modal__item-arrow" aria-hidden="true" />
                  </Link>
                </li>
              ))}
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
  const {
    cityList: contextCityList = [],
    projectList = [],
    ensureProjectCatalog,
  } = useSiteData();
  const [isMounted, setIsMounted] = useState(false);
  const [modalCategory, setModalCategory] = useState(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (
      modalCategory &&
      !(Array.isArray(projectList) && projectList.length > 0) &&
      typeof ensureProjectCatalog === "function"
    ) {
      ensureProjectCatalog().catch(() => {});
    }
  }, [modalCategory, projectList, ensureProjectCatalog]);

  const safeCityList = useMemo(() => {
    if (Array.isArray(cityListProp)) return cityListProp;
    if (isMounted && Array.isArray(contextCityList)) return contextCityList;
    return [];
  }, [cityListProp, contextCityList, isMounted]);

  const hasProjects = Array.isArray(projectList) && projectList.length > 0;

  const isCurrentProjectUae = useMemo(() => {
    if (!hasProjects) return false;
    const segments = pathname.toLowerCase().split("/").filter(Boolean);
    if (segments.length === 0) return false;
    const targetSlug = segments[segments.length - 1];
    if (segments[0] === "builder" && targetSlug) {
      const builderProjects = projectList.filter(
        (p) =>
          p &&
          p.status !== false &&
          String(p.builderSlug || "").trim().toLowerCase() === targetSlug,
      );
      return builderProjects.length > 0 && builderProjects.every(isUaeProject);
    }
    const matched = projectList.find(
      (p) => String(p?.slugURL || p?.slugUrl || "").trim().toLowerCase() === targetSlug,
    );
    return matched ? isUaeProject(matched) : false;
  }, [pathname, projectList, hasProjects]);

  const isAbroadPage = isUaeRouteSlug(pathname) || isCurrentProjectUae;

  /** Keep only cities whose hub page has projects (empty hubs 404). Falls back to the static lists until projects load. */
  const citiesForHub = (hubPrefix, fallbackHidden) =>
    sortCitiesByPriority(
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
      DELHI_NCR_CITY_NAMES,
    );

  const toCityItems = (cities, prefix) =>
    cities.map((city, index) => {
      const cityLabel = formatCityName(city.cityName);
      return {
        key: city.id || city.slugURL || index,
        label: `${prefix}${cityLabel}`,
        href: `${generateSlug(prefix)}${city.slugURL}`,
        searchText: `${prefix}${cityLabel}`,
      };
    });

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

  const indiaCategories = useMemo(
    () =>
      [
        {
          category: "apartments",
          shortLabel: "Apartments",
          title: "Apartments in India",
          items: toCityItems(apartmentsCities, "Apartments in "),
        },
        {
          category: "newProjects",
          shortLabel: "New Projects",
          title: "New Projects in India",
          items: toCityItems(newProjectsCities, "New Projects in "),
        },
        {
          category: "commercial",
          shortLabel: "Commercial",
          title: "Commercial Property in India",
          items: toCityItems(commercialCities, "Commercial Property in "),
        },
        {
          category: "flats",
          shortLabel: "Flats",
          title: "Flats in India",
          items: toCityItems(flatsCities, "Flats in "),
        },
      ].filter((c) => c.items.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apartmentsCities, newProjectsCities, commercialCities, flatsCities],
  );

  const uaeCategories = useMemo(() => {
    if (!isAbroadPage || !hasProjects) return [];

    const uaeCities = sortCitiesByPriority(
      safeCityList.filter((item) => item?.cityName && item?.slugURL && isUaeCity(item)),
      UAE_CITY_PRIORITY,
    );
    const uaeProjects = projectList.filter(isUaeProject);

    const hubCitiesFor = (hubPrefix) =>
      uaeCities.filter((city) => {
        const hubProjects = getHubListingProjects({
          slug: `${hubPrefix}${city.slugURL}`,
          projects: uaeProjects,
          cityList: safeCityList,
        });
        return !hubProjects || hubProjects.length > 0;
      });

    const apartmentItems = toCityItems(hubCitiesFor("apartments-in-"), "Apartments in ");
    const newProjectItems = toCityItems(hubCitiesFor("new-projects-in-"), "New Projects in ");
    const commercialItems = toCityItems(
      hubCitiesFor("commercial-property-in-"),
      "Commercial Property in ",
    );
    const flatsItems = toCityItems(hubCitiesFor("flats-in-"), "Flats in ");

    return [
      {
        category: "apartments",
        shortLabel: "Apartments",
        title: "Apartments in UAE",
        items: apartmentItems,
      },
      {
        category: "newProjects",
        shortLabel: "New Projects",
        title: "New Projects in UAE",
        items: newProjectItems,
      },
      {
        category: "commercial",
        shortLabel: "Commercial",
        title: "Commercial Property in UAE",
        items: commercialItems,
      },
      {
        category: "flats",
        shortLabel: "Flats",
        title: "Flats in UAE",
        items: flatsItems,
      },
    ].filter((c) => c.items.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAbroadPage, hasProjects, safeCityList, projectList]);

  const categories = isAbroadPage ? uaeCategories : indiaCategories;

  if (!safeCityList.length || !categories.length) return null;

  return (
    <section
      className={`mpf-cl ${className}`.trim()}
      aria-label={isAbroadPage ? "Browse Dubai and UAE properties" : "Browse properties by city"}
    >
      <div className="mpf-cl__inner">
        {categories.map((cat) => (
          <CityRow
            key={cat.category}
            title={cat.title}
            items={cat.items}
            category={cat.category}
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
