import MpfOfficialPropertyShell from '@/components/figma-implementation/components/subpages/MpfOfficialPropertyShell';
import MpfRentPropertiesClient from '@/components/figma-implementation/components/subpages/MpfRentPropertiesClient';
import { transformPublicPropertyList } from '@/app/(home)/properties/transformPublicProperties';
import { buildSocialMetadata } from '@/lib/seoSocialMetadata';
import { fetchCityData, getAllProjects } from '@/app/_global_components/masterFunction';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';

export const revalidate = 60;

const rentTitle =
  'Properties & Office Space for Rent in India & Delhi NCR | My Property Fact';
const rentDescription =
  'Browse verified offices, co-working spaces, shops and homes for rent and lease across India and Delhi NCR on My Property Fact.';

export const metadata = {
  title: rentTitle,
  description: rentDescription,
  alternates: { canonical: '/mpf/rent/properties' },
  ...buildSocialMetadata({
    title: rentTitle,
    description: rentDescription,
    path: '/mpf/rent/properties',
  }),
};

const isRent = (p) => /rent|lease/i.test(p?.transaction || '');

async function loadRentOfficeProperties() {
  const raw = process.env.NEXT_PUBLIC_API_URL || '';
  const base = raw.endsWith('/') ? raw.slice(0, -1) : raw;
  if (!base) return { list: [], error: 'API URL is not configured' };

  const qs = new URLSearchParams({ transaction: 'rent' });

  try {
    const res = await fetch(`${base}/public/properties?${qs}`, {
      next: { revalidate: 60 },
    });
    const data = await res.json();
    if (data.success && Array.isArray(data.properties)) {
      const rows = data.properties.filter(isRent);
      return { list: transformPublicPropertyList(rows), error: null };
    }
    return { list: [], error: data.message || 'Failed to load properties' };
  } catch (e) {
    return { list: [], error: e?.message || 'Failed to load properties' };
  }
}

export default async function MpfRentPropertiesPage() {
  const [{ list, error }, citiesRaw, projectsRaw] = await Promise.all([
    loadRentOfficeProperties(),
    fetchCityData().catch(() => []),
    getAllProjects().catch(() => []),
  ]);
  const cityList = (Array.isArray(citiesRaw) ? citiesRaw : []).map(slimCityForNav);
  const slimProjects = slimProjectListForListing(Array.isArray(projectsRaw) ? projectsRaw : []);
  const directoryRows = mapDirectoryData(cityList, slimProjects);

  return (
    <MpfOfficialPropertyShell directoryRows={directoryRows}>
      <MpfRentPropertiesClient
        initialProperties={list}
        initialLoadError={error}
        pageLabel="Properties for Rent"
        breadcrumbLabel="Rent"
      />
    </MpfOfficialPropertyShell>
  );
}
