import MpfPage from '@/components/figma-implementation/MpfPage';
import {
  fetchCityData,
  fetchProjectTypes,
  getAllProjects,
  fetchBuilderData,
  fetchTopPicksProjects,
  fetchLatestBlogs,
} from '@/app/_global_components/masterFunction';
import {
  buildLatestProjectsForRegion,
  buildNewLaunchProjectsForRegion,
} from '@/app/(home)/components/home/recommendedSpotlight';
import {
  isDelhiNcrProject,
  scopeHomeProjectsToDelhiNcr,
} from '@/app/_global_components/popularRightNowProjects';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { slimCityForNav, slimProjectTypeForNav } from '@/lib/slimSiteCatalog';
import { buildMpfLiveData } from '@/components/figma-implementation/data/mpfLiveAdapters';

/** Match real homepage ISR caching (60s) */
export const revalidate = 60;

const HOME_NCR_LABEL = 'Delhi NCR';
const HOME_CARD_LIMIT = 6;

async function fetchHomeTestimonials() {
  try {
    const base = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/\/?$/, '');
    if (!base) return [];
    const response = await fetch(`${base}/testimonial/get-active`, {
      next: { revalidate: 60 },
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default async function MyPropertyFactRoutePage() {
  const [
    projects,
    buildersRes,
    testimonialsRaw,
    cityListRaw,
    projectTypeListRaw,
    mpfTopPickProjectsRaw,
    homeBlogsRaw,
  ] = await Promise.all([
    getAllProjects(),
    fetchBuilderData(),
    fetchHomeTestimonials(),
    fetchCityData(),
    fetchProjectTypes(),
    fetchTopPicksProjects(),
    fetchLatestBlogs(3),
  ]);

  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const projectTypes = Array.isArray(projectTypeListRaw)
    ? projectTypeListRaw.map(slimProjectTypeForNav)
    : [];

  const residentialSlugs = [
    'eldeco-camelot',
    'saya-gold-avenue',
    'eldeco-7-peaks-residences',
    'ghd-velvet-vista',
    'irish-platinum',
  ];
  const commercialSlugs = ['saya-piazza', 'gulshan-one29', 'exotica-132'];

  const residentialFirst = residentialSlugs
    .map((slug) => projects.find((p) => p.slugURL === slug))
    .filter(Boolean);
  const residentialRest = projects
    .filter(
      (p) =>
        p.propertyTypeName === 'Residential' &&
        p.slugURL &&
        !residentialSlugs.includes(p.slugURL) &&
        isDelhiNcrProject(p)
    )
    .slice(0, HOME_CARD_LIMIT);
  const residentialProjects = [...residentialFirst, ...residentialRest].slice(0, HOME_CARD_LIMIT);

  const commercialFirst = commercialSlugs
    .map((slug) => projects.find((p) => p.slugURL === slug))
    .filter(Boolean);
  const commercialRest = projects
    .filter(
      (p) =>
        p.propertyTypeName === 'Commercial' &&
        p.slugURL &&
        !commercialSlugs.includes(p.slugURL) &&
        isDelhiNcrProject(p)
    )
    .slice(0, HOME_CARD_LIMIT);
  const commercialProjects = [...commercialFirst, ...commercialRest].slice(0, HOME_CARD_LIMIT);

  const ncrHomeScope = scopeHomeProjectsToDelhiNcr({
    projects,
    city: HOME_NCR_LABEL,
  });

  const recommendedProperties = buildNewLaunchProjectsForRegion({
    projects: ncrHomeScope.projects,
    excludeSlugSet: new Set(),
    geoCity: ncrHomeScope.geoCity,
    geoState: ncrHomeScope.geoState,
    geoTokens: ncrHomeScope.geoTokens,
    limit: HOME_CARD_LIMIT,
  });

  const firstSlugs = new Set(recommendedProperties.map((p) => p.slugURL));

  const recommendedProjects = buildLatestProjectsForRegion({
    projects: ncrHomeScope.projects,
    excludeSlugSet: firstSlugs,
    geoCity: ncrHomeScope.geoCity,
    geoState: ncrHomeScope.geoState,
    geoTokens: ncrHomeScope.geoTokens,
    limit: HOME_CARD_LIMIT,
  });

  const liveData = buildMpfLiveData({
    topPicksRaw: mpfTopPickProjectsRaw,
    buildersRes,
    recommendedProperties: slimProjectListForListing(recommendedProperties),
    recommendedProjects: slimProjectListForListing(recommendedProjects),
    residentialProjects: slimProjectListForListing(residentialProjects),
    commercialProjects: slimProjectListForListing(commercialProjects),
    allProjects: projects,
    cityList,
    projectTypes,
    testimonialsRaw,
    homeBlogs: Array.isArray(homeBlogsRaw) ? homeBlogsRaw : [],
  });

  return <MpfPage liveData={liveData} />;
}
