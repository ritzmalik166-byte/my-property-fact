import { unstable_cache } from "next/cache";
import {
  fetchAllProjects,
  fetchCityData,
} from "@/app/_global_components/masterFunction";
import {
  buildListingPageSlugOptions,
  getListingPageCategory,
  getListingPageCategoryLabel,
} from "@/lib/listingPageSlugOptions";
import { getPublicApiBase } from "@/lib/publicApiBase";

const CATALOG_REVALIDATE_SECONDS = 120;

/**
 * Every selectable listing page, built once and shared by all category filters.
 * Building it walks every city against every project, so it is the only part
 * that is cached; each category is a cheap filter of this list.
 */
export const getCachedListingPageOptions = unstable_cache(
  async () => {
    const [cityList, projects] = await Promise.all([
      fetchCityData(),
      fetchAllProjects(),
    ]);
    // Both fetchers swallow errors and return []. Throw so a failed backend
    // call is never cached as an empty / unfiltered page list.
    if (!Array.isArray(cityList) || cityList.length === 0) {
      throw new Error("City list unavailable for listing page catalog");
    }
    if (!Array.isArray(projects) || projects.length === 0) {
      throw new Error("Project list unavailable for listing page catalog");
    }
    return buildListingPageSlugOptions(cityList, projects, "all");
  },
  ["admin-listing-page-options-all-v2"],
  { revalidate: CATALOG_REVALIDATE_SECONDS },
);

async function getListingPageOptionsForCategory(category = "all") {
  const cat = category || "all";
  const options = await getCachedListingPageOptions();
  if (cat === "all") return options;
  return options.filter(
    (option) => getListingPageCategory(option.pageSlug) === cat,
  );
}

/**
 * Saved content / FAQ summaries are tiny and change whenever an admin saves,
 * so they are always read fresh: the table reflects a save immediately.
 */
async function fetchSummaries(path) {
  const baseUrl = getPublicApiBase();
  if (!baseUrl) return [];
  const response = await fetch(`${baseUrl}${path}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load ${path} (${response.status})`);
  }
  const summaries = await response.json();
  return Array.isArray(summaries) ? summaries : [];
}

export function fetchContentSummaries() {
  return fetchSummaries("listing-page-contents/summaries");
}

export function fetchFaqSummaries() {
  return fetchSummaries("listing-page-faqs/summaries");
}

function buildContentRows(options, summaries) {
  const savedBySlug = new Map();
  summaries.forEach((row) => {
    if (row?.pageSlug) savedBySlug.set(row.pageSlug, row);
  });

  const rows = (options || []).map((option) => {
    const saved = savedBySlug.get(option.pageSlug);
    return {
      pageSlug: option.pageSlug,
      pageTitle: saved?.pageTitle || option.pageTitle,
      heading: saved?.heading || "",
      metaTitle: saved?.metaTitle || "",
      id: saved?.id || 0,
      recordId: saved?.id || 0,
      hasContent: Boolean(saved?.hasContent),
      category: getListingPageCategory(option.pageSlug),
      categoryLabel: getListingPageCategoryLabel(option.pageSlug),
    };
  });

  const known = new Set(rows.map((row) => row.pageSlug));
  summaries.forEach((saved) => {
    if (!saved?.pageSlug || known.has(saved.pageSlug)) return;
    rows.push({
      pageSlug: saved.pageSlug,
      pageTitle: saved.pageTitle || saved.pageSlug,
      heading: saved.heading || "",
      metaTitle: saved.metaTitle || "",
      id: saved.id || 0,
      recordId: saved.id || 0,
      hasContent: Boolean(saved.hasContent),
      category: getListingPageCategory(saved.pageSlug),
      categoryLabel: getListingPageCategoryLabel(saved.pageSlug),
    });
  });

  return rows;
}

function buildFaqRows(options, summaries) {
  const savedBySlug = new Map();
  summaries.forEach((row) => {
    if (row?.pageSlug) savedBySlug.set(row.pageSlug, row);
  });

  const rows = (options || []).map((option) => {
    const saved = savedBySlug.get(option.pageSlug);
    return {
      pageSlug: option.pageSlug,
      pageTitle: saved?.pageTitle || option.pageTitle,
      noOfFaqs: Number(saved?.noOfFaqs) || 0,
      category: getListingPageCategory(option.pageSlug),
      categoryLabel: getListingPageCategoryLabel(option.pageSlug),
    };
  });

  const known = new Set(rows.map((row) => row.pageSlug));
  summaries.forEach((saved) => {
    if (!saved?.pageSlug || known.has(saved.pageSlug)) return;
    rows.push({
      pageSlug: saved.pageSlug,
      pageTitle: saved.pageTitle || saved.pageSlug,
      noOfFaqs: Number(saved.noOfFaqs) || 0,
      category: getListingPageCategory(saved.pageSlug),
      categoryLabel: getListingPageCategoryLabel(saved.pageSlug),
    });
  });

  return rows;
}

function inCategory(category) {
  const cat = category || "all";
  return (row) => cat === "all" || row.category === cat;
}

export async function getCachedContentCatalogRows(category = "all") {
  const [options, summaries] = await Promise.all([
    getListingPageOptionsForCategory(category),
    fetchContentSummaries(),
  ]);
  return buildContentRows(options, summaries).filter(inCategory(category));
}

export async function getCachedFaqCatalogRows(category = "all") {
  const [options, summaries] = await Promise.all([
    getListingPageOptionsForCategory(category),
    fetchFaqSummaries(),
  ]);
  return buildFaqRows(options, summaries).filter(inCategory(category));
}
