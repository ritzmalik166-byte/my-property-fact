import { cache } from 'react';
import { notFound } from 'next/navigation';
import MpfOfficialPropertyShell from '@/components/figma-implementation/components/subpages/MpfOfficialPropertyShell';
import MpfRentPropertyDetailClient from '@/components/figma-implementation/components/subpages/MpfRentPropertyDetailClient';
import {
  getPropertyIdFromSlug,
  projectSlugFromPropertyName,
} from '@/app/(home)/properties/[slug]/propertySlugUtils';
import { buildSocialMetadata } from '@/lib/seoSocialMetadata';
import { fetchCityData, getAllProjects } from '@/app/_global_components/masterFunction';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';

function apiRoot() {
  const u = process.env.NEXT_PUBLIC_API_URL || '';
  if (!u) return '';
  return u.endsWith('/') ? u.slice(0, -1) : u;
}

async function fetchJson(url) {
  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  return res.json();
}

const loadPropertyById = cache(async (propertyId) => {
  const base = apiRoot();
  if (!base || !propertyId) return null;
  return fetchJson(`${base}/public/properties/${propertyId}`);
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const propertyId = getPropertyIdFromSlug(slug);
  if (!propertyId) {
    const title = 'Property Not Found | My Property Fact';
    const description = 'The requested property listing could not be found.';
    return {
      title,
      description,
      alternates: { canonical: `/mpf/properties/${slug}` },
      ...buildSocialMetadata({
        title,
        description,
        path: `/mpf/properties/${slug}`,
      }),
    };
  }

  const propertyRes = await loadPropertyById(propertyId);
  const property = propertyRes?.success ? propertyRes?.property : null;
  if (!property) {
    const title = 'Property Not Found | My Property Fact';
    const description = 'The requested property listing could not be found.';
    return {
      title,
      description,
      alternates: { canonical: `/mpf/properties/${slug}` },
      ...buildSocialMetadata({
        title,
        description,
        path: `/mpf/properties/${slug}`,
      }),
    };
  }

  const bedroomText = property.bedrooms ? `${property.bedrooms} BHK ` : '';
  const rawTitle =
    String(property.title || property.propertyTitle || property.name || '').trim() ||
    `${bedroomText}${property.subType || 'Property'} in ${property.locality || property.city || 'India'}`.trim();
  const title = `${rawTitle} | My Property Fact`;
  const locationParts = [property.locality, property.city].filter(Boolean).join(', ');
  const fallbackDesc = `${rawTitle}${locationParts ? ` in ${locationParts}` : ''}. Explore price, photos, amenities, and property details on My Property Fact.`;
  const description =
    String(property.description || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 160) || fallbackDesc;
  const featuredImage = Array.isArray(property.imageUrls)
    ? property.imageUrls[0]
    : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: `/mpf/properties/${slug}`,
    },
    ...buildSocialMetadata({
      title,
      description,
      path: `/mpf/properties/${slug}`,
      image: featuredImage,
      imageAlt: rawTitle,
    }),
  };
}

function selectAmenitiesForProperty(property, allAmenities) {
  if (!property || !Array.isArray(allAmenities) || !allAmenities.length) {
    return [];
  }
  if (property.amenityIds?.length) {
    const idSet = new Set(property.amenityIds.map((id) => String(id)));
    return allAmenities.filter((a) => a?.id != null && idSet.has(String(a.id)));
  }
  if (property.amenityNames?.length) {
    return allAmenities.filter((amenity) =>
      property.amenityNames.some(
        (name) => name?.toLowerCase() === String(amenity?.title ?? '').toLowerCase()
      )
    );
  }
  return [];
}

function selectFeaturesForProperty(property, allFeatures) {
  if (!property || !Array.isArray(allFeatures) || !allFeatures.length) {
    return [];
  }
  if (property.featureIds?.length) {
    const idSet = new Set(property.featureIds.map((id) => String(id)));
    return allFeatures.filter((f) => f?.id != null && idSet.has(String(f.id)));
  }
  if (property.featureNames?.length) {
    return allFeatures.filter((feature) =>
      property.featureNames.some(
        (name) => name?.toLowerCase() === String(feature?.title ?? '').toLowerCase()
      )
    );
  }
  return [];
}

function selectNearbyCatalogForProperty(property, allNearby) {
  if (!property?.nearbyBenefits?.length || !Array.isArray(allNearby)) {
    return [];
  }
  const idKeys = new Set(
    property.nearbyBenefits
      .map((b) => b?.id)
      .filter((id) => id != null && id !== '')
      .map((id) => String(id))
  );
  if (!idKeys.size) return [];
  return allNearby.filter((b) => b?.id != null && idKeys.has(String(b.id)));
}

function slimRelatedPropertyPayload(p) {
  if (!p || typeof p !== 'object') return p;
  const urls = Array.isArray(p.imageUrls) ? p.imageUrls : [];
  return {
    id: p.id,
    title: p.title || p.propertyTitle || p.name || null,
    projectName: p.projectName || null,
    locality: p.locality,
    city: p.city,
    bedrooms: p.bedrooms,
    subType: p.subType,
    listingType: p.listingType,
    transaction: p.transaction,
    totalPrice: p.totalPrice,
    carpetArea: p.carpetArea,
    builtUpArea: p.builtUpArea,
    status: p.status,
    imageUrls: urls.length ? [urls[0]] : [],
    totalImageCount: urls.length,
  };
}

export default async function MpfPublicPropertyDetailPage({ params }) {
  const { slug } = await params;
  const propertyId = getPropertyIdFromSlug(slug);
  if (!propertyId) notFound();

  const base = apiRoot();
  if (!base) notFound();

  const [propertyRes, relatedRes, amenities, features, nearbyRaw, citiesRaw, projectsRaw] =
    await Promise.all([
      loadPropertyById(propertyId),
      fetchJson(`${base}/public/properties?limit=4`),
      fetchJson(`${base}/amenity/get-all`),
      fetchJson(`${base}/feature/get-all`),
      fetchJson(`${base}/nearby-benefit/get-all`),
      fetchCityData().catch(() => []),
      getAllProjects().catch(() => []),
    ]);

  if (!propertyRes?.success || !propertyRes?.property) {
    notFound();
  }

  const cityList = (Array.isArray(citiesRaw) ? citiesRaw : []).map(slimCityForNav);
  const slimProjects = slimProjectListForListing(Array.isArray(projectsRaw) ? projectsRaw : []);
  const directoryRows = mapDirectoryData(cityList, slimProjects);

  const property = propertyRes.property;
  const relatedList = Array.isArray(relatedRes?.properties)
    ? relatedRes.properties
        .filter((p) => String(p.id) !== String(propertyId))
        .slice(0, 4)
        .map(slimRelatedPropertyPayload)
    : [];

  const allAmenities = Array.isArray(amenities) ? amenities : [];
  const allFeatures = Array.isArray(features) ? features : [];
  const allNearby = Array.isArray(nearbyRaw) ? nearbyRaw : [];

  const amenitiesCatalogForProperty = selectAmenitiesForProperty(property, allAmenities);
  const featuresCatalogForProperty = selectFeaturesForProperty(property, allFeatures);
  const nearbyCatalogForProperty = selectNearbyCatalogForProperty(property, allNearby);

  let projectDetails = null;
  const pSlug = projectSlugFromPropertyName(property.projectName);
  if (pSlug) {
    const proj = await fetchJson(`${base}/projects/get/${pSlug}`);
    if (proj?.projectName) projectDetails = proj;
  }

  return (
    <MpfOfficialPropertyShell stickyNavbar={false} directoryRows={directoryRows}>
      <MpfRentPropertyDetailClient
        slug={slug}
        initialProperty={property}
        initialRelatedProperties={relatedList}
        initialAllAmenities={amenitiesCatalogForProperty}
        initialAllFeatures={featuresCatalogForProperty}
        initialAllNearbyBenefits={nearbyCatalogForProperty}
        initialProjectDetails={projectDetails}
      />
    </MpfOfficialPropertyShell>
  );
}
