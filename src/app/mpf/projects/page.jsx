import MpfProjectsDirectoryClient from '@/components/figma-implementation/components/subpages/MpfProjectsDirectoryClient';
import {
  fetchAllProjects,
  fetchCityData,
} from '@/app/_global_components/masterFunction';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';

export const revalidate = 60;

export const metadata = {
  title: 'Projects in India | Commercial, Residential & New Launch | My Property Fact',
  description:
    'Explore RERA-verified commercial, residential, and new launch real estate projects across India on My Property Fact.',
  alternates: {
    canonical: '/mpf/projects',
  },
};

export default async function MpfAllProjectsPage() {
  const [projectsRaw, cityListRaw] = await Promise.all([
    fetchAllProjects(),
    fetchCityData(),
  ]);

  const projects = slimProjectListForListing(Array.isArray(projectsRaw) ? projectsRaw : []);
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
      paginationLabel="Projects"
      directoryRows={directoryRows}
    />
  );
}
