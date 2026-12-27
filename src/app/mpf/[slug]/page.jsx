import { redirect, notFound } from 'next/navigation';
import MpfPropertyDetailClient from '@/components/figma-implementation/components/subpages/MpfPropertyDetailClient';
import { resolveCitySlugInCompoundSlug } from '@/app/_global_components/cityAliasUtils';
import {
  isStaticRootSlugTypo,
  mayBeValidRootCatchAllSlug,
} from '@/lib/publicRouteValidation';
import {
  fetchAllProjects,
  fetchCityData,
  fetchNearbyBenefitsAll,
  fetchProjectDetailsBySlug,
  isCityTypeUrl,
  isMalformedListingSlug,
  isKnownCitySlug,
  isValidCompoundFloorListing,
  parseCompoundFloorListingSlug,
} from '@/app/_global_components/masterFunction';
import {
  collectKnownFloorSlugs,
  getFloorListingProjectsInCity,
  parseFloorInCitySlug,
} from '@/lib/listingFloorValidation';
import JsonLdScript from '@/app/_global_components/jsonLd/JsonLdScript';
import {
  buildFaqJsonLd,
  buildProductJsonLd,
  resolveProjectFaqRawList,
} from '@/app/_global_components/jsonLd/buildJsonLd';
import { slimProjectForListing } from '@/lib/slimProjectListing';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { getProjectsInPriceRange } from '@/app/_global_components/projectFilterUtils';
import { getProjectHeroSlides } from '@/lib/optimizedImage';
import { getSeoTitleOverride } from '@/lib/seoTitleOverrides';
import { getSeoDescriptionOverride } from '@/lib/seoDescriptionOverrides';
import {
  buildSocialMetadata,
  resolveProjectOgImage,
} from '@/lib/seoSocialMetadata';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';

export const revalidate = 120;

const SIMILAR_PROJECTS_MAX = 8;

function selectNearbyCatalogForProject(project, allNearby) {
  if (!Array.isArray(allNearby) || !allNearby.length) return [];
  const raw = project?.locationBenefits;
  if (!Array.isArray(raw) || !raw.length) return [];
  const names = raw
    .map((item) =>
      typeof item?.benefitName === 'string' ? item.benefitName.trim() : ''
    )
    .filter(Boolean);
  if (!names.length) return [];
  return allNearby.filter((b) => {
    const bn = String(b.benefitName || '')
      .toLowerCase()
      .trim();
    if (!bn) return false;
    return names.some((n) => {
      const lower = n.toLowerCase();
      return bn === lower || bn.includes(lower) || lower.includes(bn);
    });
  });
}

function formatExtensionDisplay(value) {
  return typeof value === 'string'
    ? value.replace(/\bNoida\s+extension\b/gi, 'Noida Extension')
    : value;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (isStaticRootSlugTypo(slug) || !mayBeValidRootCatchAllSlug(slug)) {
    notFound();
  }

  let project = null;
  try {
    project = await fetchProjectDetailsBySlug(slug);
  } catch {
    project = null;
  }

  if (!project || project?.slugURL !== slug) {
    return {
      title: 'Property Details | My Property Fact',
      description: 'Explore verified property details, floor plans, pricing, and amenities on My Property Fact.',
    };
  }

  const titleOverride = getSeoTitleOverride(slug);
  const descriptionOverride = getSeoDescriptionOverride(slug);
  const projectAddress = project?.projectAddress ?? '';
  const titlePrefix = project?.metaTitle ?? project?.projectName ?? 'Project';
  const rawDesc =
    descriptionOverride ??
    project?.metaDescription ??
    'Get project details, floor plan, brochure, location map and pricing.';

  const finalTitle = formatExtensionDisplay(
    (titleOverride || [titlePrefix, projectAddress].filter(Boolean).join(' ')).trim()
  );
  const finalDescription = formatExtensionDisplay(rawDesc);
  const projectImage = resolveProjectOgImage(project, slug);
  const projectImageAlt =
    String(project?.altTag || '').trim() ||
    (project?.projectName ? `${project.projectName} — My Property Fact` : finalTitle);

  return {
    title: finalTitle,
    description: finalDescription,
    alternates: {
      canonical: `/mpf/${slug}`,
    },
    ...buildSocialMetadata({
      title: finalTitle,
      description: finalDescription,
      path: `/mpf/${slug}`,
      image: projectImage,
      imageAlt: projectImageAlt,
    }),
  };
}

export default async function MpfDynamicPropertyPage({ params }) {
  const { slug } = await params;

  if (isStaticRootSlugTypo(slug) || !mayBeValidRootCatchAllSlug(slug)) {
    notFound();
  }

  const aliasResolvedSlug = resolveCitySlugInCompoundSlug(slug);
  if (aliasResolvedSlug && aliasResolvedSlug !== slug) {
    redirect(`/mpf/${aliasResolvedSlug}`);
  }

  const [projectDetail, allProjectsRaw, cityListRaw] = await Promise.all([
    fetchProjectDetailsBySlug(slug).catch(() => null),
    fetchAllProjects().catch(() => []),
    fetchCityData().catch(() => []),
  ]);

  const projectResolved =
    projectDetail &&
    typeof projectDetail === 'object' &&
    !Array.isArray(projectDetail) &&
    typeof projectDetail.slugURL === 'string';
  const isProjectSlug = projectResolved && projectDetail.slugURL === slug;

  // Non-project hub/floor slugs under root are handled by existing root route
  if (!isProjectSlug) {
    if (isMalformedListingSlug(slug)) {
      notFound();
    }
    const maybeCompoundListing = parseCompoundFloorListingSlug(slug);
    if (maybeCompoundListing && (await isValidCompoundFloorListing(maybeCompoundListing))) {
      redirect(`/${slug}`);
    }
    if (await isCityTypeUrl(slug)) {
      redirect(`/${slug}`);
    }
    const knownFloorSlugs = collectKnownFloorSlugs(allProjectsRaw);
    const parsedFloorCity = parseFloorInCitySlug(slug, knownFloorSlugs);
    if (parsedFloorCity && (await isKnownCitySlug(parsedFloorCity.citySlug))) {
      const floorProjects = getFloorListingProjectsInCity(
        allProjectsRaw,
        parsedFloorCity.citySlug,
        parsedFloorCity.floorSlug
      );
      if (floorProjects.length > 0) {
        redirect(`/${slug}`);
      }
    }
    notFound();
  }

  const allProjects = Array.isArray(allProjectsRaw) ? allProjectsRaw : [];
  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, allProjects);

  const similarProjectsSlim = allProjects
    .filter(
      (item) =>
        item.cityName === projectDetail.city &&
        item.propertyTypeName === projectDetail.propertyTypeName &&
        item.id !== projectDetail.id
    )
    .slice(0, SIMILAR_PROJECTS_MAX)
    .map(slimProjectForListing);

  const fallbackSimilar =
    similarProjectsSlim.length > 0
      ? similarProjectsSlim
      : allProjects
          .filter((item) => item.id !== projectDetail.id && item.slugURL)
          .slice(0, 4)
          .map(slimProjectForListing);

  const priceRangeProjectsSlim = getProjectsInPriceRange(allProjects, projectDetail).map(
    slimProjectForListing
  );

  // Real builder portfolio counts from live projects catalog
  const currentBuilderName = String(projectDetail?.builder?.builderName || '')
    .trim()
    .toLowerCase();
  const builderCatalogProjects = currentBuilderName
    ? allProjects.filter(
        (p) =>
          String(p?.builderName || p?.builder?.builderName || '')
            .trim()
            .toLowerCase() === currentBuilderName
      )
    : [];
  const builderCitiesCount = new Set(
    builderCatalogProjects
      .map((p) => String(p?.cityName || p?.city || '').trim())
      .filter(Boolean)
  ).size;
  const builderStats = {
    totalProjects: builderCatalogProjects.length || 0,
    citiesCount: builderCitiesCount || 0,
  };

  const hasLocationBenefits =
    Array.isArray(projectDetail.locationBenefits) &&
    projectDetail.locationBenefits.length > 0;
  const nearbyBenefitsList = hasLocationBenefits
    ? selectNearbyCatalogForProject(
        projectDetail,
        await fetchNearbyBenefitsAll().catch(() => [])
      )
    : [];

  const heroSlides = getProjectHeroSlides(projectDetail);

  const projectAddress =
    projectDetail.projectAddress ||
    [projectDetail.projectLocality, projectDetail.city].filter(Boolean).join(', ');
  const projectForJsonLd = {
    ...projectDetail,
    projectAddress,
  };

  return (
    <>
      <JsonLdScript data={buildProductJsonLd(projectForJsonLd)} />
      <JsonLdScript data={buildFaqJsonLd(resolveProjectFaqRawList(projectDetail))} />
      <MpfPropertyDetailClient
        projectDetail={projectDetail}
        similarProjects={fallbackSimilar}
        priceRangeProjects={priceRangeProjectsSlim}
        nearbyBenefitsList={nearbyBenefitsList}
        heroSlides={heroSlides}
        builderStats={builderStats}
        directoryRows={directoryRows}
      />
    </>
  );
}

