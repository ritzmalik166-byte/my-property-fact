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

export const revalidate = 60;

export const metadata = {
  title: 'Top Commercial Real Estate Projects in India | My Property Fact',
  description:
    'Discover top commercial real estate projects in India across major cities. Compare office spaces and retail investments with verified data on My Property Fact.',
  alternates: {
    canonical: '/mpf/projects/commercial',
  },
};

export default async function MpfCommercialProjectsPage() {
  const [allProjectsRaw, cityListRaw, listingContent] = await Promise.all([
    fetchAllProjects(),
    fetchCityData(),
    fetchListingPageContentBySlug('projects/commercial'),
  ]);

  const commercialProjects = slimProjectListForListing(
    (Array.isArray(allProjectsRaw) ? allProjectsRaw : []).filter((item) =>
      projectMatchesListingHubCategory(item, 'commercial')
    )
  );
  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, allProjectsRaw || []);

  const subtitle =
    String(listingContent?.intro || '').trim() ||
    'Explore Premium Commercial Properties in India with Prime Locations & High ROI.';

  return (
    <MpfProjectsDirectoryClient
      mode="projects"
      pageKey="commercial"
      heroTitle="Commercial"
      heroSubtitle={subtitle}
      breadcrumbs={[
        { label: 'Home', href: '/mpf' },
        { label: 'Projects', href: '/mpf/projects' },
        { label: 'Commercial' },
      ]}
      initialProjects={commercialProjects}
      searchPlaceholder="Search project, city, or builder (e.g. Gurugram, SCO, ACE)..."
      paginationLabel="Commercial Projects"
      directoryRows={directoryRows}
    />
  );
}
