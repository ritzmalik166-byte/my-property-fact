import MpfProjectsDirectoryClient from '@/components/figma-implementation/components/subpages/MpfProjectsDirectoryClient';
import {
  fetchAllProjects,
  fetchCityData,
} from '@/app/_global_components/masterFunction';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';
import {
  enrichRichProjectsOnServer,
  fetchNearbyBenefitCatalogServer,
} from '@/components/figma-implementation/data/enrichRichProjectsServer';

export const revalidate = 60;

export const metadata = {
  title: 'Projects in India | Commercial, Residential & New Launch | My Property Fact',
  description:
    'Explore RERA-verified commercial, residential, and new launch real estate projects across India on My Property Fact.',
  alternates: {
    canonical: '/mpf/projects',
  },
};

export default async function MpfAllProjectsPage({ searchParams }) {
  const resolvedParams = (await searchParams) || {};
  const initialSearch = typeof resolvedParams.search === 'string' ? resolvedParams.search.trim() : '';
  const initialCategoryRaw = typeof resolvedParams.category === 'string' ? resolvedParams.category.trim().toLowerCase() : '';
  const initialPropertyType = typeof resolvedParams.propertyType === 'string' ? resolvedParams.propertyType.trim() : '';
  const initialCity = typeof resolvedParams.city === 'string' ? resolvedParams.city.trim() : '';
  const initialConfig =
    typeof resolvedParams.config === 'string'
      ? resolvedParams.config.trim()
      : typeof resolvedParams.configuration === 'string'
        ? resolvedParams.configuration.trim()
        : '';
  const initialBudget = typeof resolvedParams.budget === 'string' ? resolvedParams.budget.trim() : '';

  const validCategories = new Set(['all', 'commercial', 'residential', 'new-launch']);
  const initialCategory = validCategories.has(initialCategoryRaw) ? initialCategoryRaw : 'all';

  const [projectsRaw, cityListRaw, nearbyCatalog] = await Promise.all([
    fetchAllProjects(),
    fetchCityData(),
    fetchNearbyBenefitCatalogServer(),
  ]);

  const slimProjects = slimProjectListForListing(Array.isArray(projectsRaw) ? projectsRaw : []);
  const projects = await enrichRichProjectsOnServer(slimProjects, 12);
  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, projects);

  return (
    <MpfProjectsDirectoryClient
      mode="projects"
      pageKey="projects"
      showCategoryTabs
      heroTitle="All Projects"
      heroSubtitle="Browse Commercial, Residential, and New Launch RERA-verified properties across India's prime corridors."
      breadcrumbs={[
        { label: 'Home', href: '/mpf' },
        { label: 'Projects' },
      ]}
      initialProjects={projects}
      initialNearbyCatalog={nearbyCatalog}
      initialSearch={initialSearch}
      initialCategory={initialCategory}
      initialPropertyType={initialPropertyType}
      initialCity={initialCity}
      initialConfig={initialConfig}
      initialBudget={initialBudget}
      paginationLabel="Projects"
      directoryRows={directoryRows}
    />
  );
}
