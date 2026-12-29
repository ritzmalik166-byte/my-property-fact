import MpfProjectsDirectoryClient from '@/components/figma-implementation/components/subpages/MpfProjectsDirectoryClient';
import {
  fetchAllProjects,
  fetchCityData,
} from '@/app/_global_components/masterFunction';
import { projectMatchesListingHubCategory } from '@/lib/listingFloorValidation';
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
  title: 'Explore New Launch Real Estate Projects in India | My Property Fact',
  description:
    'Find the latest new launch property projects in India with modern amenities and prime locations. Compare and invest smarter with My Property Fact.',
  alternates: {
    canonical: '/mpf/projects/new-launch',
  },
};

export default async function MpfNewLaunchProjectsPage() {
  const [allProjectsRaw, cityListRaw, listingContent, nearbyCatalog] = await Promise.all([
    fetchAllProjects(),
    fetchCityData(),
    fetchListingPageContentBySlug('projects/new-launches'),
    fetchNearbyBenefitCatalogServer(),
  ]);

  const newLaunchProjects = await enrichRichProjectsOnServer(
    slimProjectListForListing(
      (Array.isArray(allProjectsRaw) ? allProjectsRaw : []).filter((item) =>
        projectMatchesListingHubCategory(item, 'new-projects')
      )
    ),
    12
  );
  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, allProjectsRaw || []);

  const subtitle =
    String(listingContent?.intro || '').trim() ||
    'Explore New Launch Real Estate Projects in India, Top Growth Corridors & Early Investment Deals.';

  return (
    <MpfProjectsDirectoryClient
      mode="projects"
      pageKey="new-launch"
      heroTitle="New Launches"
      heroSubtitle={subtitle}
      breadcrumbs={[
        { label: 'Home', href: '/mpf' },
        { label: 'Projects', href: '/mpf/projects' },
        { label: 'New Launches' },
      ]}
      initialProjects={newLaunchProjects}
      initialNearbyCatalog={nearbyCatalog}
      searchPlaceholder="Search new launch project, city, or builder..."
      paginationLabel="New Launch Projects"
      directoryRows={directoryRows}
    />
  );
}
