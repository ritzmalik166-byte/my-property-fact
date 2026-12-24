import { getDisplayCityList } from "../cityAliasUtils";
import { slimProjectListForListing } from "@/lib/slimProjectListing";
import {
  slimBuilderListForNav,
  slimProjectStatusListForNav,
  slimProjectTypeListForNav,
} from "@/lib/slimSiteCatalog";
import { fetchCityData } from "../masterFunction";
import {
  filterHiddenBuilders,
  filterHiddenProjects,
} from "../hiddenBuilderUtils";

const fetchInit =
  typeof window === "undefined" ? { next: { revalidate: 60 } } : {};

function unwrapProjectList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.projects)) return payload.projects;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

async function parseJsonResponse(res, label) {
  if (!res.ok) {
    throw new Error(`${label} failed (${res.status})`);
  }
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(`${label} returned non-JSON (${contentType || "unknown"})`);
  }
  return res.json();
}

/**
 * Fetch builders list on demand (e.g. when Builders mega-menu opens)
 * instead of serializing ~80KB into every SSR document.
 */
export async function fetchBuildersForNavFromApi() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
  if (!apiBase) {
    throw new Error("NEXT_PUBLIC_API_URL is not defined");
  }
  const res = await fetch(`${apiBase}builder/get-all`, fetchInit);
  const buildersData = await parseJsonResponse(res, "builder/get-all");
  return slimBuilderListForNav(filterHiddenBuilders(buildersData?.builders || []));
}

/**
 * Cities, types, and statuses only by default — keeps root layout HTML small.
 * Builder directory is fetched lazily via fetchBuildersForNavFromApi().
 */
export async function fetchSiteMetaFromApi({ includeBuilders = false } = {}) {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
  if (!apiBase) {
    throw new Error("NEXT_PUBLIC_API_URL is not defined");
  }

  const requests = [
    typeof window === "undefined"
      ? fetchCityData()
      : fetch(`${apiBase}city/all`, fetchInit).then((r) => parseJsonResponse(r, "city/all")),
    fetch(`${apiBase}project-types/get-all`, fetchInit),
    fetch(`${apiBase}project-status`, fetchInit),
    includeBuilders ? fetch(`${apiBase}builder/get-all`, fetchInit) : Promise.resolve(null),
  ];

  const [citiesRawOrSlim, typesRes, statusesRes, buildersRes] = await Promise.all(requests);

  const [typesData, statusesData, buildersData] = await Promise.all([
    parseJsonResponse(typesRes, "project-types/get-all"),
    parseJsonResponse(statusesRes, "project-status"),
    buildersRes ? parseJsonResponse(buildersRes, "builder/get-all") : Promise.resolve(null),
  ]);

  const allCities = Array.isArray(citiesRawOrSlim)
    ? citiesRawOrSlim.map((c) => ({
        id: c.id,
        cityName: c.cityName || c.name || "",
        slugURL: c.slugURL || c.slugUrl || "",
      }))
    : [];
  const result = {
    cityList: typeof window === "undefined" ? allCities : getDisplayCityList(allCities),
    projectTypes: slimProjectTypeListForNav(typesData || []),
    projectStatuses: slimProjectStatusListForNav(statusesData || []),
  };

  if (includeBuilders) {
    result.allCityList = allCities;
    result.builderList = slimBuilderListForNav(
      filterHiddenBuilders(buildersData?.builders || []),
    );
  }

  return result;
}

/**
 * Full site data including slim project catalog.
 * Used client-side by SiteDataContext (not embedded in SSR HTML).
 */
export async function fetchSiteDataFromApi({ existingMeta = null } = {}) {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
  const hasCoreMeta =
    existingMeta &&
    Array.isArray(existingMeta.cityList) &&
    existingMeta.cityList.length > 0 &&
    Array.isArray(existingMeta.projectTypes) &&
    Array.isArray(existingMeta.projectStatuses);

  const [meta, buildersList, projectsRes] = await Promise.all([
    hasCoreMeta ? Promise.resolve(existingMeta) : fetchSiteMetaFromApi({ includeBuilders: false }),
    existingMeta?.builderList?.length
      ? Promise.resolve(existingMeta.builderList)
      : fetchBuildersForNavFromApi(),
    fetch(`${apiBase}projects`, fetchInit),
  ]);

  if (!projectsRes.ok) {
    throw new Error(`Failed to load projects (${projectsRes.status})`);
  }
  const projectsData = await projectsRes.json();

  return {
    ...meta,
    allCityList: meta.allCityList || meta.cityList || [],
    builderList: buildersList,
    projectList: slimProjectListForListing(
      filterHiddenProjects(unwrapProjectList(projectsData)),
    ),
  };
}
