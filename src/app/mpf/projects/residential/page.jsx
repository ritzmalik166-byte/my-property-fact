import MpfProjectsDirectoryClient from '@/components/figma-implementation/components/subpages/MpfProjectsDirectoryClient';
import {
  fetchAllProjects,
  fetchCityData,
} from '@/app/_global_components/masterFunction';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { fetchListingPageContentBySlug } from '@/lib/fetchListingPageContent';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';
import {
  enrichRichProjectsOnServer,
  fetchNearbyBenefitCatalogServer,
} from '@/components/figma-implementation/data/enrichRichProjectsServer';

export const revalidate = 60;

export const metadata = {
  title: 'Residential Projects in India | Flats, Villas & Homes | My Property Fact',
  description:
    'Browse affordable and luxury residential properties across India. My Property Fact offers verified listings, smart tools, and insights for better home buying.',
  alternates: {
    canonical: '/mpf/projects/residential',
  },
};

export default async function MpfResidentialProjectsPage() {
  const [allProjectsRaw, cityListRaw, listingContent, nearbyCatalog] = await Promise.all([
    fetchAllProjects(),
    fetchCityData(),
    fetchListingPageContentBySlug('projects/residential'),
    fetchNearbyBenefitCatalogServer(),
  ]);

  const residentialProjects = await enrichRichProjectsOnServer(
    slimProjectListForListing(
      (Array.isArray(allProjectsRaw) ? allProjectsRaw : []).filter((item) =>
        String(item?.propertyTypeName || '').trim().toLowerCase() === 'residential'
      )
    ),
    12
  );
  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, allProjectsRaw || []);

  const subtitle =
    String(listingContent?.intro || '').trim() ||
    'Explore Top Residential Properties in India with Luxury Apartments, Villas & Modern Amenities.';

  return (
    <MpfProjectsDirectoryClient
      mode="projects"
      pageKey="residential"
      heroTitle="Residential"
      heroSubtitle={subtitle}
      breadcrumbs={[
        { label: 'Home', href: '/mpf' },
        { label: 'Projects', href: '/mpf/projects' },
        { label: 'Residential' },
      ]}
      initialProjects={residentialProjects}
      initialNearbyCatalog={nearbyCatalog}
      searchPlaceholder="Search residential project, BHK, city, or builder..."
      paginationLabel="Residential Projects"
      directoryRows={directoryRows}
    />
  );
}
