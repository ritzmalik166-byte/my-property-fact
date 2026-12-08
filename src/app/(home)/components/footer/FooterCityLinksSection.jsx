"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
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

const SCROLL_HINT_MIN_CITIES = 4;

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

function CityRow({ title, cities, category, prefix }) {
  const [expanded, setExpanded] = useState(false);
  const scrollRef = useRef(null);
  if (!cities.length) return null;
  const visible = expanded ? cities : cities.slice(0, COLLAPSED_COUNT);
  const hasMore = cities.length > COLLAPSED_COUNT;

  const toggle = () => {
    setExpanded((v) => !v);
    if (scrollRef.current) scrollRef.current.scrollLeft = 0;
  };

  return (
    <div className="mpf-cl__row">
      <div className="mpf-cl__title">{title}</div>
      <div className="mpf-cl__track-wrap">
        <ul
          ref={scrollRef}
          className={`mpf-cl__track${expanded ? " is-expanded" : ""}`}
        >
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
            onClick={toggle}
            aria-expanded={expanded}
          >
            {expanded ? "− Show less" : "+ Show more"}
          </button>
        )}
      </div>
    </div>
  );
}

export default function FooterCityLinksSection({ cityList: cityListProp, className = "" }) {
  const pathname = usePathname() || "";
  const isAbroadPage = pathname.startsWith("/projects-in-") || pathname.startsWith("/projects-in/");
  const { cityList: contextCityList = [], projectList = [] } = useSiteData();
  const [isMounted, setIsMounted] = useState(false);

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

  // India city links don't belong on the international (Dubai etc.) listing pages.
  if (isAbroadPage) return null;
  if (!safeCityList.length) return null;

  return (
    <section className={`mpf-cl ${className}`.trim()} aria-label="Browse properties by city">
      <div className="mpf-cl__inner">
        <CityRow title="Apartments in India" cities={apartmentsCities} category="apartments" prefix="Apartments in " />
        <CityRow title="New Projects in India" cities={newProjectsCities} category="newProjects" prefix="New Projects in " />
        <CityRow title="Commercial Property in India" cities={commercialCities} category="commercial" prefix="Commercial Property in " />
        <CityRow title="Flats in India" cities={flatsCities} category="flats" prefix="Flats in " />
      </div>
    </section>
  );
}
