import {
  fetchCityData,
  fetchProjectDetailsBySlug,
  fetchProjectStatus,
  getProjectsInPart,
} from '@/app/_global_components/masterFunction';
import { buildSocialMetadata } from '@/lib/seoSocialMetadata';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';
import {
  COMPARE_CATEGORY_TABS,
  normalizeCompareCandidate,
} from '@/components/figma-implementation/components/subpages/comparePropertiesHelpers';
import MpfComparePropertiesClient from '@/components/figma-implementation/components/subpages/MpfComparePropertiesClient';

export const revalidate = 60;

const compareTitle =
  'Compare Properties Side-by-Side | Pricing, RERA, Floor Area & LOCATE Score | My Property Fact';
const compareDescription =
  'Compare up to three RERA-verified residential, commercial, new launch, or rental properties across pricing, carpet area, possession timeline, amenities, and LOCATE Score.';

export const metadata = {
  title: compareTitle,
  description: compareDescription,
  alternates: {
    canonical: '/mpf/compare-properties',
  },
  ...buildSocialMetadata({
    title: compareTitle,
    description: compareDescription,
    path: '/mpf/compare-properties',
  }),
};

const POPULAR_MATCHUP_SPECS = [
  {
    id: 'ncr-residential',
    tag: 'NCR Residential',
    tone: 'green',
    leftSlug: 'eldeco-7-peaks-residences',
    rightSlug: 'saya-gold-avenue',
  },
  {
    id: 'commercial-hubs',
    tag: 'Commercial Hubs',
    tone: 'green',
    leftSlug: 'exotica-132',
    rightSlug: 'migsun-rohini-central',
  },
  {
    id: 'luxury-noida',
    tag: 'Noida Luxury Segment',
    tone: 'gold',
    leftSlug: '3c-lotus-300',
    rightSlug: '3c-lotus-boulevard-espacia',
  },
];

async function fetchInitialRentSuggestions() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return [];
  const base = apiUrl.endsWith('/') ? apiUrl : `${apiUrl}/`;
  try {
    const res = await fetch(`${base}public/properties?transaction=rent`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data?.properties) ? data.properties : [];
    return list
      .filter((p) => /rent|lease/i.test(String(p?.transaction || '')))
      .slice(0, 6);
  } catch {
    return [];
  }
}

export default async function MpfComparePropertiesPage() {
  const matchupSlugs = [
    ...new Set(
      POPULAR_MATCHUP_SPECS.flatMap((m) => [m.leftSlug, m.rightSlug]).filter(Boolean)
    ),
  ];

  const [cityListRaw, partProjectsRaw, statusListRaw, rentRowsRaw, ...matchupDetails] =
    await Promise.all([
      fetchCityData().catch(() => []),
      getProjectsInPart(0, 24).catch(() => []),
      fetchProjectStatus().catch(() => []),
      fetchInitialRentSuggestions(),
      ...matchupSlugs.map((slug) => fetchProjectDetailsBySlug(slug).catch(() => null)),
    ]);

  const statusMapEntries = (Array.isArray(statusListRaw) ? statusListRaw : [])
    .filter((s) => s?.id != null && s?.statusName)
    .map((s) => [Number(s.id), String(s.statusName).trim()]);
  const statusMap = new Map(statusMapEntries);

  const detailBySlug = new Map();
  matchupSlugs.forEach((slug, idx) => {
    const d = matchupDetails[idx];
    if (d && typeof d === 'object' && d.slugURL) {
      const enriched = {
        ...d,
        cityName: d.city?.cityName || d.cityName || '',
        builderName: d.builder?.builderName || d.builderName || '',
        projectStatusName:
          d.projectStatusName ||
          (d.projectStatusId != null ? statusMap.get(Number(d.projectStatusId)) : '') ||
          '',
      };
      detailBySlug.set(slug, normalizeCompareCandidate(enriched, 'project'));
    }
  });

  const suggestionMap = new Map();
  for (const cand of detailBySlug.values()) {
    if (cand?.key && !suggestionMap.has(cand.key)) {
      suggestionMap.set(cand.key, cand);
    }
  }
  for (const raw of Array.isArray(partProjectsRaw) ? partProjectsRaw : []) {
    if (!raw || raw.status === false) continue;
    const cand = normalizeCompareCandidate(raw, 'project');
    if (cand?.key && !suggestionMap.has(cand.key)) {
      suggestionMap.set(cand.key, cand);
    }
  }
  for (const rentRaw of Array.isArray(rentRowsRaw) ? rentRowsRaw : []) {
    const cand = normalizeCompareCandidate(rentRaw, 'rent');
    if (cand?.key && !suggestionMap.has(cand.key)) {
      suggestionMap.set(cand.key, cand);
    }
  }

  const popularMatchups = POPULAR_MATCHUP_SPECS.map((spec) => {
    const left = detailBySlug.get(spec.leftSlug);
    const right = detailBySlug.get(spec.rightSlug);
    if (!left || !right) return null;
    return {
      id: spec.id,
      tag: spec.tag,
      tone: spec.tone,
      left,
      right,
    };
  }).filter(Boolean);

  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, []);

  return (
    <MpfComparePropertiesClient
      initialSuggestions={Array.from(suggestionMap.values())}
      popularMatchups={popularMatchups}
      statusMapEntries={statusMapEntries}
      categoryTabs={COMPARE_CATEGORY_TABS}
      directoryRows={directoryRows}
    />
  );
}
