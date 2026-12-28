import { redirect, notFound } from "next/navigation";
import Property from "./propertypage-server";
import { resolveCitySlugInCompoundSlug } from "@/app/_global_components/cityAliasUtils";
import {
  isStaticRootSlugTypo,
  mayBeValidRootCatchAllSlug,
} from "@/lib/publicRouteValidation";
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
} from "@/app/_global_components/masterFunction";
import {
  buildCanonicalFloorInCitySlug,
  collectKnownFloorSlugs,
  getCompoundListingProjectsInCity,
  getFloorListingProjectsInCity,
  parseFloorInCitySlug,
} from "@/lib/listingFloorValidation";
import MasterBHKProjectsPage from "@/app/_global_components/bhk-components/master-bhk-server-component";
import ProjectListByFloorType from "@/app/_global_components/floor-type/projectListByFloorType";
import NewFooterDesign from "@/app/(home)/components/footer/NewFooterDesign";
import JsonLdScript from "@/app/_global_components/jsonLd/JsonLdScript";
import {
  buildFaqJsonLd,
  buildProductJsonLd,
  resolveProjectFaqRawList,
} from "@/app/_global_components/jsonLd/buildJsonLd";
import { fetchListingPageFaqsBySlug } from "@/lib/fetchListingPageFaqs";
import { fetchListingPageContentBySlug } from "@/lib/fetchListingPageContent";
import { slimProjectForCard } from "@/lib/slimProjectListing";
import { getProjectsInPriceRange } from "@/app/_global_components/projectFilterUtils";
import { getHubListingProjects } from "@/lib/listingProjectsViewConfig";

/** ISR-friendly cache for valid project/listing pages. */
export const revalidate = 120;

const SIMILAR_PROJECTS_MAX = 5;

/** Only fields used by listing cards / similar-project carousel — avoids serializing full `/projects` rows. */
function slimProjectCardForPayload(p) {
  return slimProjectForCard(p);
}

/**
 * Master nearby-benefit rows that can match location benefit names (same fuzzy rules as `propertypage.js` addNearbyImageIcon).
 */
function selectNearbyCatalogForProject(project, allNearby) {
  if (!Array.isArray(allNearby) || !allNearby.length) return [];
  const raw = project?.locationBenefits;
  if (!Array.isArray(raw) || !raw.length) return [];
  const names = raw
    .map((item) =>
      typeof item?.benefitName === "string" ? item.benefitName.trim() : "",
    )
    .filter(Boolean);
  if (!names.length) return [];
  return allNearby.filter((b) => {
    const bn = String(b.benefitName || "")
      .toLowerCase()
      .trim();
    if (!bn) return false;
    return names.some((n) => {
      const lower = n.toLowerCase();
      return bn === lower || bn.includes(lower) || lower.includes(bn);
    });
  });
}

export default async function PropertyPage({ params }) {
  try {
    const { slug } = await params;

    if (isStaticRootSlugTypo(slug) || !mayBeValidRootCatchAllSlug(slug)) {
      notFound();
    }

    const aliasResolvedSlug = resolveCitySlugInCompoundSlug(slug);
    if (aliasResolvedSlug && aliasResolvedSlug !== slug) {
      redirect(`/${aliasResolvedSlug}`);
    }

    const mayBeHubOrFloorListing = slug.includes("-in-");
    const maybeCompoundListing = mayBeHubOrFloorListing
      ? parseCompoundFloorListingSlug(slug)
      : null;

    let allProjectsForSlug = [];
    let cityList = [];
    let projectDetail = "";
    let prefetchedNearbyAll = null;

    if (!mayBeHubOrFloorListing) {
      // Fast path for direct project detail slugs: resolve project details,
      // similar/price-range pool, and nearby benefit icons in one parallel round-trip
      // without waiting on city/all (1.44 MB).
      [projectDetail, allProjectsForSlug, prefetchedNearbyAll] = await Promise.all([
        fetchProjectDetailsBySlug(slug),
        fetchAllProjects(),
        fetchNearbyBenefitsAll(),
      ]);
    } else {
      // Listing / hub / floor-in-city path: fetch all three sources concurrently.
      [allProjectsForSlug, cityList, projectDetail] = await Promise.all([
        fetchAllProjects(),
        fetchCityData(),
        fetchProjectDetailsBySlug(slug),
      ]);

      const knownFloorSlugs = collectKnownFloorSlugs(allProjectsForSlug);
      const canonicalFloorCity = buildCanonicalFloorInCitySlug(slug);
      if (
        !maybeCompoundListing &&
        canonicalFloorCity &&
        canonicalFloorCity !== slug
      ) {
        const canonicalParsed = parseFloorInCitySlug(
          canonicalFloorCity,
          knownFloorSlugs,
        );
        if (canonicalParsed) {
          const hasCanonicalData =
            getFloorListingProjectsInCity(
              allProjectsForSlug,
              canonicalParsed.citySlug,
              canonicalParsed.floorSlug,
            ).length > 0;
          if (hasCanonicalData) {
            redirect(`/${canonicalFloorCity}`);
          }
        }
      }
    }

    const projectResolved =
      projectDetail &&
      typeof projectDetail === "object" &&
      !Array.isArray(projectDetail) &&
      typeof projectDetail.slugURL === "string";
    const isProjectSlug = projectResolved && projectDetail.slugURL === slug;

    if (!isProjectSlug && isMalformedListingSlug(slug)) {
      notFound();
    }

    if (maybeCompoundListing) {
      const compoundValid = await isValidCompoundFloorListing(
        maybeCompoundListing,
      );
      if (!compoundValid) {
        notFound();
      }
    }

    const isCompoundFloorListing = Boolean(maybeCompoundListing);

    /** Compound `{floor}-{category}-in-{city}` must not be treated as city hub (`*-in-{city}`). */
    const isCitySlug =
      mayBeHubOrFloorListing &&
      !maybeCompoundListing &&
      (await isCityTypeUrl(slug));

    let floorListingProjects = [];
    let isKnownFloorCity = false;
    if (mayBeHubOrFloorListing && !isCompoundFloorListing && !isCitySlug) {
      const knownFloorSlugs = collectKnownFloorSlugs(allProjectsForSlug);
      const parsedFloorCity = parseFloorInCitySlug(slug, knownFloorSlugs);
      if (parsedFloorCity) {
        isKnownFloorCity = await isKnownCitySlug(parsedFloorCity.citySlug);
        if (isKnownFloorCity) {
          floorListingProjects = getFloorListingProjectsInCity(
            allProjectsForSlug,
            parsedFloorCity.citySlug,
            parsedFloorCity.floorSlug,
          );
        }
      }
    }

    const isFloorTypeSlug =
      !isCompoundFloorListing && !isCitySlug && isKnownFloorCity;

    if (isCitySlug) {
      // City hub with no matching projects (e.g. commercial-property-in-south-goa) → 404, not an empty page.
      const hubProjects = getHubListingProjects({ slug, projects: allProjectsForSlug, cityList });
      if (hubProjects && hubProjects.length === 0 && allProjectsForSlug.length > 0) {
        notFound();
      }
      const [listingFaqs, listingContent] = await Promise.all([
        fetchListingPageFaqsBySlug(slug),
        fetchListingPageContentBySlug(slug),
      ]);
      return (
        <>
          <JsonLdScript data={buildFaqJsonLd(listingFaqs)} />
          <MasterBHKProjectsPage
            slug={slug}
            cityList={cityList}
            initialProjects={
              Array.isArray(hubProjects)
                ? hubProjects.map(slimProjectCardForPayload)
                : []
            }
            faqItems={listingFaqs}
            listingContent={listingContent}
          />
        </>
      );
    } else if (isCompoundFloorListing) {
      const compoundKey = `${maybeCompoundListing.floorSlug}-${maybeCompoundListing.categorySlug}`;
      const compoundProjects = getCompoundListingProjectsInCity(
        allProjectsForSlug,
        maybeCompoundListing.citySlug,
        compoundKey,
      );
      if (compoundProjects.length === 0) {
        notFound();
      }
      const [listingFaqs, listingContent] = await Promise.all([
        fetchListingPageFaqsBySlug(slug),
        fetchListingPageContentBySlug(slug),
      ]);
      return (
        <>
          <JsonLdScript data={buildFaqJsonLd(listingFaqs)} />
          <ProjectListByFloorType
            slug={slug}
            cityList={cityList}
            compoundListing={maybeCompoundListing}
            initialProjects={compoundProjects.map(slimProjectCardForPayload)}
            faqItems={listingFaqs}
            listingContent={listingContent}
          />
        </>
      );
    } else if (isFloorTypeSlug) {
      const [listingFaqs, listingContent] = await Promise.all([
        fetchListingPageFaqsBySlug(slug),
        fetchListingPageContentBySlug(slug),
      ]);
      return (
        <>
          <JsonLdScript data={buildFaqJsonLd(listingFaqs)} />
          <ProjectListByFloorType
            slug={slug}
            cityList={cityList}
            initialProjects={floorListingProjects.map(slimProjectCardForPayload)}
            faqItems={listingFaqs}
            listingContent={listingContent}
          />
        </>
      );
    } else if (
      !isProjectSlug &&
      slug.includes("-in-") &&
      !isCitySlug &&
      !maybeCompoundListing
    ) {
      notFound();
    } else if (isProjectSlug) {
      const featuredProjects = allProjectsForSlug.length
        ? allProjectsForSlug
        : await fetchAllProjects();
      const similarProjectsSlim = featuredProjects
        .filter(
          (item) =>
            item.cityName === projectDetail.city &&
            item.propertyTypeName === projectDetail.propertyTypeName &&
            item.id !== projectDetail.id,
        )
        .slice(0, SIMILAR_PROJECTS_MAX)
        .map(slimProjectCardForPayload);

      const priceRangeProjectsSlim = getProjectsInPriceRange(
        featuredProjects,
        projectDetail,
      ).map(slimProjectCardForPayload);

      const hasLocationBenefits =
        Array.isArray(projectDetail.locationBenefits) &&
        projectDetail.locationBenefits.length > 0;
      const nearbyCatalog = hasLocationBenefits
        ? prefetchedNearbyAll ?? (await fetchNearbyBenefitsAll())
        : [];
      const nearbyBenefitsList = hasLocationBenefits
        ? selectNearbyCatalogForProject(projectDetail, nearbyCatalog)
        : [];
      const projectAddress =
        projectDetail.projectAddress ||
        [projectDetail.projectLocality, projectDetail.city]
          .filter(Boolean)
          .join(", ");

      const projectForJsonLd = {
        ...projectDetail,
        projectAddress,
      };

      return (
        <>
          <JsonLdScript data={buildProductJsonLd(projectForJsonLd)} />
          <JsonLdScript
            data={buildFaqJsonLd(resolveProjectFaqRawList(projectDetail))}
          />
          <Property
            projectDetail={projectDetail}
            similarProjects={similarProjectsSlim}
            priceRangeProjects={priceRangeProjectsSlim}
            nearbyBenefitsList={nearbyBenefitsList}
          />
          <NewFooterDesign compactTop={true} />
        </>
      );
    } else {
      notFound();
    }
  } catch (error) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    if (error?.digest === "NEXT_NOT_FOUND") throw error;
    if (error?.digest?.startsWith("NEXT_HTTP_ERROR_FALLBACK")) throw error;
    // Anything else is a real failure: log it, or it is invisible behind the 404.
    console.error("[slug] page failed, showing 404:", error);
    notFound();
  }
}
