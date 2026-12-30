import jobsData from '@/app/_global_components/job-description.json';
import { fetchCityData, getAllProjects } from '@/app/_global_components/masterFunction';
import { buildSocialMetadata } from '@/lib/seoSocialMetadata';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';
import MpfJoinUsClient from '@/components/figma-implementation/components/subpages/MpfJoinUsClient';

export const revalidate = 60;

const joinUsTitle = 'Careers at MyPropertyFact | Real Estate Jobs';
const joinUsDescription =
  'Explore exciting career opportunities at MyPropertyFact. Join a passionate team shaping the future of real estate data, insights, and technology in India.';

export const metadata = {
  title: joinUsTitle,
  description: joinUsDescription,
  alternates: {
    canonical: '/mpf/join-us',
  },
  ...buildSocialMetadata({
    title: joinUsTitle,
    description: joinUsDescription,
    path: '/mpf/join-us',
  }),
};

export default async function MpfJoinUsPage() {
  const [cityListRaw, allProjectsRaw] = await Promise.all([
    fetchCityData().catch(() => []),
    getAllProjects().catch(() => []),
  ]);

  const rawCities = Array.isArray(cityListRaw) ? cityListRaw : [];
  const allProjects = slimProjectListForListing(
    Array.isArray(allProjectsRaw) ? allProjectsRaw : []
  );
  const navCities = rawCities.map(slimCityForNav);
  const directoryRows = mapDirectoryData(navCities, allProjects);

  return (
    <MpfJoinUsClient
      jobsArr={Array.isArray(jobsData) ? jobsData : []}
      directoryRows={directoryRows}
    />
  );
}
