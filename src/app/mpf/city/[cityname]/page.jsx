import { cache } from 'react';
import { notFound, redirect } from 'next/navigation';
import MpfProjectsDirectoryClient from '@/components/figma-implementation/components/subpages/MpfProjectsDirectoryClient';
import {
  buildCityStateLookup,
  cityNameMatchesFilter,
  LEGACY_CITY_SLUGS_FOR_PAGE_MERGE,
  projectMatchesCitySlug,
  resolveCitySlug,
} from '@/app/_global_components/cityAliasUtils';
import {
  fetchAllProjects,
  fetchCityData,
  fetchCityDetailsBySlug,
  isKnownCitySlug,
} from '@/app/_global_components/masterFunction';
import { resolveCityFaqItemsForSchema } from '@/app/_global_components/jsonLd/buildJsonLd';
import { fetchListingPageFaqsBySlug } from '@/lib/fetchListingPageFaqs';
import {
  fetchListingPageContentBySlug,
  slimListingContentForClient,
} from '@/lib/fetchListingPageContent';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { formatNoidaExtensionText, slimCityForNav } from '@/lib/slimSiteCatalog';
import { getSeoTitleOverride } from '@/lib/seoTitleOverrides';
import { getSeoDescriptionOverride } from '@/lib/seoDescriptionOverrides';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';

export const dynamic = 'force-dynamic';

function resolvePageCitySlug(cityname) {
  return resolveCitySlug(cityname) || String(cityname || '').toLowerCase().trim();
}

const fetchCityDataBySlug = cache(async (slug) => {
  const data = await fetchCityDetailsBySlug(slug);
  return data || null;
});

function mergeCityProjectLists(primary, secondary) {
  const primaryList = Array.isArray(primary?.projectList) ? primary.projectList : [];
  const secondaryList = Array.isArray(secondary?.projectList) ? secondary.projectList : [];
  if (!secondaryList.length) return primary;

  const seen = new Set(
    primaryList.map((p) => p?.id ?? p?.slugURL ?? p?.projectName).filter(Boolean)
  );
  const merged = [...primaryList];
  secondaryList.forEach((project) => {
    const key = project?.id ?? project?.slugURL ?? project?.projectName;
    if (key == null || seen.has(key)) return;
    seen.add(key);
    merged.push(project);
  });

  return { ...primary, projectList: merged };
}

async function fetchCityDataWithAliases(canonicalSlug, allProjects, cityListRaw) {
  const cityData = await fetchCityDataBySlug(canonicalSlug);
  if (!cityData) return null;

  let merged = cityData;
  const legacySlugs = LEGACY_CITY_SLUGS_FOR_PAGE_MERGE[canonicalSlug];
  for (const legacySlug of legacySlugs || []) {
    const legacy = await fetchCityDataBySlug(legacySlug);
    if (legacy) {
      merged = mergeCityProjectLists(merged, legacy);
    }
  }

  const cityLabel = merged.cityName || canonicalSlug;
  const cityStateLookup =
    canonicalSlug === 'delhi' ? buildCityStateLookup(cityListRaw) : null;
  const fromMaster = (Array.isArray(allProjects) ? allProjects : []).filter(
    (project) =>
      cityNameMatchesFilter(cityLabel, project, cityStateLookup) ||
      projectMatchesCitySlug(project, canonicalSlug, cityStateLookup)
  );
  if (fromMaster.length) {
    merged = mergeCityProjectLists(merged, { projectList: fromMaster });
  }

  return merged;
}

function toMetaText(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export async function generateMetadata({ params }) {
  const { cityname } = await params;
  const canonicalSlug = resolvePageCitySlug(cityname);
  if (!canonicalSlug || !(await isKnownCitySlug(canonicalSlug))) {
    notFound();
  }

  const cityData = await fetchCityDataBySlug(canonicalSlug);
  if (!cityData) {
    notFound();
  }

  const titleOverride = getSeoTitleOverride(`city/${canonicalSlug}`);
  const descOverride = getSeoDescriptionOverride(`city/${canonicalSlug}`);
  const title = formatNoidaExtensionText(
    titleOverride || toMetaText(cityData.metaTitle) || `Property in ${cityData.cityName} | My Property Fact`
  );
  const description = formatNoidaExtensionText(
    descOverride ||
      toMetaText(cityData.metaDescription) ||
      `Explore RERA-verified residential and commercial properties in ${cityData.cityName}.`
  );

  return {
    title,
    description,
    alternates: {
      canonical: `/mpf/city/${canonicalSlug}`,
    },
  };
}

export default async function MpfCityDetailPage({ params }) {
  const { cityname } = await params;
  const canonicalSlug = resolveCitySlug(cityname);
  if (canonicalSlug && canonicalSlug !== String(cityname || '').toLowerCase().trim()) {
    redirect(`/mpf/city/${canonicalSlug}`);
  }

  const slugToCheck = resolvePageCitySlug(cityname);
  if (!slugToCheck || !(await isKnownCitySlug(slugToCheck))) {
    notFound();
  }

  const [allProjectsRaw, cityListRaw, listingFaqs, listingContent] = await Promise.all([
    fetchAllProjects().catch(() => []),
    fetchCityData().catch(() => []),
    fetchListingPageFaqsBySlug(slugToCheck),
    fetchListingPageContentBySlug(slugToCheck),
  ]);

  const cityData = await fetchCityDataWithAliases(slugToCheck, allProjectsRaw, cityListRaw);
  if (!cityData) {
    notFound();
  }

  const { projectList: rawCityProjects, ...cityMeta } = cityData;
  const cityNameDisplay = formatNoidaExtensionText(cityMeta.cityName?.trim()) || 'City';
  const hubStateName = String(cityMeta.stateName || '').trim();
  const projectsForCards = (rawCityProjects || []).map((project) => {
    if (!project || typeof project !== 'object') return project;
    const city = String(project.cityName || project.city || '').trim();
    if (city || String(project.stateName || project.state || '').trim() || !hubStateName) {
      return project;
    }
    return { ...project, stateName: hubStateName };
  });

  const initialProjects = slimProjectListForListing(projectsForCards);
  const faqItems = listingFaqs.length ? listingFaqs : resolveCityFaqItemsForSchema(cityMeta);
  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, allProjectsRaw || []);

  return (
    <MpfProjectsDirectoryClient
      mode="city"
      pageKey="city"
      heroTitle={cityNameDisplay}
      heroSubtitle={`Verified Flats, Homes & Commercial Projects in ${cityNameDisplay}`}
      breadcrumbs={[
        { label: 'Home', href: '/mpf' },
        { label: 'Cities', href: '/mpf#cities' },
        { label: cityNameDisplay },
      ]}
      initialProjects={initialProjects}
      searchPlaceholder={`Search ${cityNameDisplay} project or builder (e.g. 2 BHK, Ready to Move)...`}
      paginationLabel={`${cityNameDisplay} Projects`}
      cityData={cityMeta}
      cityFaqs={faqItems}
      listingContent={slimListingContentForClient(listingContent)}
      directoryRows={directoryRows}
    />
  );
}
