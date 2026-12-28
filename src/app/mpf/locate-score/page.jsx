import {
  fetchAllProjects,
  fetchCityData,
} from '@/app/_global_components/masterFunction';
import { getDisplayCityList } from '@/app/_global_components/cityAliasUtils';
import { buildSocialMetadata } from '@/lib/seoSocialMetadata';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';
import MpfLocateScoreClient from '@/components/figma-implementation/components/subpages/MpfLocateScoreClient';

export const revalidate = 60;

const locateScoreTitle =
  'LOCATE Score Tool: Analyze Real Estate Locations, Trends & Demand | My Property Fact';
const locateScoreDescription =
  'Evaluate any locality across India on My Property Fact’s 1,000-point LOCATE Score framework covering Local Economy, Future Projects, Connectivity, Amenities, Trends, and Supply-Demand.';

export const metadata = {
  title: locateScoreTitle,
  description: locateScoreDescription,
  alternates: {
    canonical: '/mpf/locate-score',
  },
  ...buildSocialMetadata({
    title: locateScoreTitle,
    description: locateScoreDescription,
    path: '/mpf/locate-score',
  }),
};

async function fetchRawCitiesWithLocalities() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return [];
  try {
    const res = await fetch(`${apiUrl}city/all`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default async function MpfLocateScorePage() {
  const [rawCitiesForLocate, cityListRaw, allProjectsRaw] = await Promise.all([
    fetchRawCitiesWithLocalities(),
    fetchCityData().catch(() => []),
    fetchAllProjects().catch(() => []),
  ]);

  const rawCities = Array.isArray(cityListRaw) ? cityListRaw : [];
  const locateSource =
    Array.isArray(rawCitiesForLocate) && rawCitiesForLocate.length > 0
      ? rawCitiesForLocate
      : rawCities;
  const displayCities = getDisplayCityList(locateSource);
  const initialLocateCities = (Array.isArray(displayCities) ? displayCities : [])
    .filter((c) => Array.isArray(c?.localities) && c.localities.length > 0)
    .map((c) => ({
      id: c.id,
      cityName: c.cityName,
      slugURL: c.slugURL || c.slugUrl || c.cityName,
      localities: c.localities.map((loc) => ({
        localityName: loc.localityName,
      })),
    }));

  const allProjects = slimProjectListForListing(
    Array.isArray(allProjectsRaw) ? allProjectsRaw : []
  );
  const navCities = rawCities.map(slimCityForNav);
  const directoryRows = mapDirectoryData(navCities, allProjects);

  return (
    <MpfLocateScoreClient
      initialCities={initialLocateCities}
      directoryRows={directoryRows}
    />
  );
}
