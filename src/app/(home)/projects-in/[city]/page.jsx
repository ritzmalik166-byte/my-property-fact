import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchAllProjects } from "@/app/_global_components/masterFunction";
import { slimProjectForListing } from "@/lib/slimProjectListing";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";
import AbroadProjectsClient from "./AbroadProjectsClient";
import { formatPrice } from "./ProjectCard";
import "./abroad-projects.css";
import "./sections/sections.css";
import "./dubai-premium.css";

// Public URL is /projects-in-{slug}; next.config.js rewrites it to this route.

const COUNTRY_SHORT_NAMES = {
  "united arab emirates": "UAE",
};

function slugify(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatSlug(slug) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Used only if the live rate service is unreachable (approx. Dec 2026).
const FALLBACK_AED_TO_INR = 25.3;

/** Live 1 AED -> INR rate, refreshed hourly. */
async function fetchAedToInr() {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/AED", { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json();
      const rate = Number(data?.rates?.INR);
      if (Number.isFinite(rate) && rate > 0) return { rate, live: true };
    }
  } catch (error) {
    console.error("Error fetching AED/INR rate:", error);
  }
  return { rate: FALLBACK_AED_TO_INR, live: false };
}

/** City name (lowercase) -> { cityName, stateName, countryName }, built from state/get-all. */
async function fetchGeoIndex() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const index = new Map();
  if (!apiUrl) return index;

  try {
    const res = await fetch(`${apiUrl}state/get-all`, { next: { revalidate: 3600 } });
    if (!res.ok) return index;
    const states = await res.json();
    if (!Array.isArray(states)) return index;

    for (const state of states) {
      for (const city of state.cityList || []) {
        const cityName = String(city.cityName || "").trim();
        if (!cityName) continue;
        index.set(cityName.toLowerCase(), {
          cityName,
          stateName: String(state.stateName || "").trim(),
          countryName: String(state.countryName || "").trim(),
        });
      }
    }
  } catch (error) {
    console.error("Error fetching states:", error);
  }

  return index;
}

/**
 * Resolve the URL slug (a city, emirate/state or country) to its country and
 * return every project in that country.
 */
async function resolvePageData(slug) {
  const [allProjects, geo] = await Promise.all([fetchAllProjects(), fetchGeoIndex()]);

  let match = null;
  for (const entry of geo.values()) {
    if (slugify(entry.cityName) === slug) {
      match = { ...entry, kind: "city" };
      break;
    }
  }
  if (!match) {
    for (const entry of geo.values()) {
      if (slugify(entry.stateName) === slug) {
        match = { ...entry, kind: "state" };
        break;
      }
      if (slugify(entry.countryName) === slug) {
        match = { ...entry, kind: "country" };
        break;
      }
    }
  }

  const geoFor = (project) => geo.get(String(project.cityName || "").trim().toLowerCase());

  // International pages list the whole country (e.g. all UAE emirates);
  // Indian cities have their own hubs, so keep those to the city itself.
  if (match && /^india$/i.test(match.countryName)) match = null;

  let projects;
  if (match?.countryName) {
    projects = allProjects.filter((project) => geoFor(project)?.countryName === match.countryName);
  } else {
    // Geography lookup unavailable — fall back to the city in the URL.
    projects = allProjects.filter((project) => (
      String(project.citySlug || "").toLowerCase() === slug ||
      slugify(project.cityName) === slug
    ));
  }

  const placeName =
    match?.kind === "city" ? match.cityName :
    match?.kind === "state" ? match.stateName :
    match?.kind === "country" ? match.countryName :
    formatSlug(slug);

  const countryName = match?.countryName || "";
  const countryShort = COUNTRY_SHORT_NAMES[countryName.toLowerCase()] || countryName;

  return {
    allProjects,
    projects,
    placeName,
    countryName,
    countryShort,
    isCountryPage: match?.kind === "country",
  };
}

export async function generateMetadata({ params }) {
  const { city } = await params;
  const slug = city.toLowerCase();
  const { placeName, countryShort, isCountryPage, projects } = await resolvePageData(slug);
  const where = isCountryPage || !countryShort ? placeName : `${placeName} & ${countryShort}`;

  const title = `Projects in ${where} | My Property Fact`;
  const description = `Explore ${projects.length}+ new launch, under construction and ready to move projects in ${where}. Compare locations, configurations and starting prices on My Property Fact.`;

  return {
    title,
    description,
    alternates: { canonical: `/projects-in-${slug}` },
    ...buildSocialMetadata({
      title,
      description,
      path: `/projects-in-${slug}`,
      image: "/static/banners/uae-projects-banner.webp",
      imageAlt: `Projects in ${where}`,
    }),
  };
}

export default async function AbroadProjectsPage({ params }) {
  const { city } = await params;
  const slug = city.toLowerCase();
  const [{ projects, placeName, countryName }, fx] = await Promise.all([resolvePageData(slug), fetchAedToInr()]);

  if (!projects.length && !countryName) notFound();

  // Only ship the fields the listing cards and filters read.
  const listingProjects = projects.map((p) => ({ ...slimProjectForListing(p), createdAt: p.createdAt }));

  const developerCount = new Set(projects.map((p) => String(p.builderName || "").trim()).filter(Boolean)).size;
  const prices = projects
    .map((p) => Number.parseFloat(String(p.projectPrice ?? "").replace(/,/g, "")))
    .filter((n) => Number.isFinite(n) && n > 0);
  const startingFrom = prices.length ? formatPrice(String(Math.min(...prices))) : null;

  return (
    <main className="abroad-page dx-page" id="primary-content">
      <section className="dx-banner">
        <Image
          src="/static/banners/uae-projects-banner.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="dx-banner__bg"
        />
        <div className="dx-banner__veil" aria-hidden="true" />
        <div className="abroad-container dx-banner__inner">
          <nav className="abroad-crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{placeName}</span>
          </nav>
          <h1>
            Projects in <span>{placeName}</span>
          </h1>
          <p>
            {projects.length} handpicked projects from {developerCount} leading developers
            {startingFrom ? `, starting from ${startingFrom}` : ""}.
          </p>
        </div>
      </section>

      <section className="abroad-listing dx-listing">
        <div className="abroad-container">
          <AbroadProjectsClient
            projects={listingProjects}
            aedToInr={fx.rate}
            rateIsLive={fx.live}
            defaultCurrency={/united arab emirates|uae/i.test(countryName) ? "AED" : "INR"}
          />
        </div>
      </section>
    </main>
  );
}
