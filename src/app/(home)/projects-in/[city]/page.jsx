import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchAllProjects, fetchBuilderData } from "@/app/_global_components/masterFunction";
import { slimProjectForListing } from "@/lib/slimProjectListing";
import AbroadProjectsClient from "./AbroadProjectsClient";
import PopularBuilders from "./sections/PopularBuilders";
import RecommendedProjects from "./sections/RecommendedProjects";
import SellRentSection from "./sections/SellRentSection";
import WhyInvest from "./sections/WhyInvest";
import { AreaTiles, BuyingSteps, DeveloperMarquee, FeaturedLaunches } from "./sections/DubaiShowcase";
import { formatPrice } from "./ProjectCard";
import { pickPopularBuilders, pickRecommendedProjects } from "./sections/sectionData";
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

  return {
    title: `Projects in ${where} | My Property Fact`,
    description: `Explore ${projects.length}+ new launch, under construction and ready to move projects in ${where}. Compare locations, configurations and starting prices on My Property Fact.`,
    alternates: { canonical: `/projects-in-${slug}` },
  };
}

export default async function AbroadProjectsPage({ params }) {
  const { city } = await params;
  const slug = city.toLowerCase();
  const [{ allProjects, projects, placeName, countryName, countryShort, isCountryPage }, buildersResponse] =
    await Promise.all([resolvePageData(slug), fetchBuilderData()]);

  if (!projects.length && !countryName) notFound();

  const pageSlugs = new Set(projects.map((p) => p.slugURL));
  const recommendedProjects = pickRecommendedProjects(allProjects, pageSlugs);
  const popularBuilders = pickPopularBuilders(buildersResponse, allProjects, projects);
  // Only ship the fields the listing cards and filters read.
  const listingProjects = projects.map((p) => ({ ...slimProjectForListing(p), createdAt: p.createdAt }));

  const cityCount = new Set(projects.map((p) => p.cityName).filter(Boolean)).size;
  const developerCount = new Set(projects.map((p) => String(p.builderName || "").trim()).filter(Boolean)).size;
  const newLaunchCount = projects.filter((p) => /new\s*launch/i.test(p.projectStatusName || "")).length;
  const showCountry = countryShort && !isCountryPage;

  const priceOf = (p) => {
    const n = Number.parseFloat(String(p.projectPrice ?? "").replace(/,/g, ""));
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const prices = projects.map(priceOf).filter((n) => n !== null);
  const startingFrom = prices.length ? formatPrice(String(Math.min(...prices))) : null;

  const developers = [...new Set(projects.map((p) => String(p.builderName || "").trim()).filter(Boolean))];

  const byNewest = [...projects].sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
  );
  const featured = [
    ...byNewest.filter((p) => /new\s*launch/i.test(p.projectStatusName || "")),
    ...byNewest.filter((p) => !/new\s*launch/i.test(p.projectStatusName || "")),
  ].slice(0, 5).map(slimProjectForListing);

  const areaMap = new Map();
  for (const p of projects) {
    const name = String(p.projectLocality || "").trim();
    if (!name) continue;
    const entry = areaMap.get(name) || { name, count: 0, cover: slimProjectForListing(p), min: null };
    entry.count += 1;
    const price = priceOf(p);
    if (price !== null && (entry.min === null || price < entry.min)) entry.min = price;
    areaMap.set(name, entry);
  }
  const areas = [...areaMap.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 8)
    .map(({ min, ...area }) => ({ ...area, from: min !== null ? formatPrice(String(min)) : null }));

  const isUae = countryShort === "UAE";

  return (
    <main className="abroad-page dx-page" id="primary-content">
      <section className="dx-hero">
        <Image
          src="/static/banners/uae-projects-banner.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="dx-hero__bg"
        />
        <div className="dx-hero__veil" aria-hidden="true" />
        <div className="abroad-container dx-hero__inner">
          <nav className="abroad-crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/projects">Projects</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{countryName || placeName}</span>
          </nav>

          <div className="dx-hero__badge">
            <span className="dx-hero__pulse" aria-hidden="true" />
            {newLaunchCount} new launches live now
          </div>

          <h1>
            Own a piece of <span>{placeName}</span>
            {showCountry ? <small> Projects across the {countryShort}</small> : null}
          </h1>

          <p className="dx-hero__description">
            Handpicked off-plan and ready homes from {developerCount} leading developers
            {countryName ? ` across ${countryName}` : ` in ${placeName}`}
            {startingFrom ? `, starting from ${startingFrom}` : ""}. Verified details, payment plans and
            expert guidance in one place.
          </p>

          <div className="dx-hero__ctas">
            <a href="#ap-results" className="abroad-btn abroad-btn--gold">Explore {projects.length} projects</a>
            <Link href="/contact-us" className="abroad-btn abroad-btn--ghost">Talk to a Dubai expert</Link>
          </div>

          <dl className="dx-hero__stats">
            <div>
              <dt>Projects</dt>
              <dd>{projects.length}</dd>
            </div>
            <div>
              <dt>{isUae ? "Emirates" : "Cities"}</dt>
              <dd>{cityCount}</dd>
            </div>
            <div>
              <dt>Developers</dt>
              <dd>{developerCount}</dd>
            </div>
            {startingFrom ? (
              <div>
                <dt>Starting from</dt>
                <dd>{startingFrom}</dd>
              </div>
            ) : null}
          </dl>
        </div>
        <a href="#dx-featured" className="dx-hero__scroll" aria-label="Scroll to featured projects">
          <span />
        </a>
      </section>

      <DeveloperMarquee developers={developers} />

      <div id="dx-featured">
        <FeaturedLaunches projects={featured} placeName={placeName} />
      </div>

      <AreaTiles areas={areas} placeName={placeName} />

      <section className="abroad-listing dx-listing">
        <div className="abroad-container">
          <div className="dx-head">
            <div>
              <div className="abroad-eyebrow">All projects</div>
              <h2>
                Browse every project in <span>{placeName}</span>
              </h2>
            </div>
          </div>
          <AbroadProjectsClient projects={listingProjects} />
        </div>
      </section>

      {isUae ? <WhyInvest placeName={placeName} /> : null}

      {isUae ? <BuyingSteps /> : null}

      <section className="ap-cta-band">
        <div className="abroad-container ap-cta-band__inner">
          <div>
            <div className="abroad-eyebrow">Personal guidance</div>
            <h2>Not sure which {placeName} project fits you?</h2>
            <p>Get a shortlist, payment plans and site-visit help from our international property experts.</p>
          </div>
          <Link href="/contact-us" className="abroad-btn abroad-btn--gold">Get expert advice</Link>
        </div>
      </section>

      <RecommendedProjects projects={recommendedProjects} />
      <PopularBuilders builders={popularBuilders} localLabel={countryShort} />
      <SellRentSection />
    </main>
  );
}
