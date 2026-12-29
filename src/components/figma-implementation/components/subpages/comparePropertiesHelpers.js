// Shared data normalization, API adapters, and matrix builders for /mpf/compare-properties

import { buildProjectImageUrl, DEFAULT_PROJECT_CARD_IMAGE } from '@/lib/projectImageUrl';
import { formatNoidaExtensionText } from '@/lib/slimSiteCatalog';
import { formatCompactPrice, formatCompactConfigLabel } from '../../data/mpfLiveAdapters';

export const COMPARE_CATEGORY_TABS = [
  { id: 'all', label: 'All' },
  { id: 'residential', label: 'Residential' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'new-launches', label: 'New Launches' },
  { id: 'rent', label: 'Rent' },
];

export function resolveLocateScoreApiBase() {
  const raw = String(process.env.NEXT_PUBLIC_LOCATE_SCORE_API_URL || '').trim();
  if (!raw || /-$/.test(raw)) {
    return 'https://location-intelligence1.onrender.com/';
  }
  return raw.endsWith('/') ? raw : `${raw}/`;
}

function getApiBaseUrl() {
  const raw = String(process.env.NEXT_PUBLIC_API_URL || '').trim();
  if (!raw) return 'https://apis.mypropertyfact.in/api/v1/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

function getImageBaseUrl() {
  const raw = String(process.env.NEXT_PUBLIC_IMAGE_URL || '').trim();
  if (!raw) return 'https://apis.mypropertyfact.in/api/v1/get/images/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

export function buildPublicPropertyImageUrl(pathOrUrl) {
  const raw = String(pathOrUrl || '').trim();
  if (!raw) return DEFAULT_PROJECT_CARD_IMAGE;
  if (/^https?:\/\//i.test(raw) || raw.startsWith('/')) return raw;
  const imgBase = getImageBaseUrl();
  if (raw.startsWith('property-listings/')) {
    return `${imgBase}${raw}`;
  }
  return `${imgBase}${raw}`;
}

function parseNumericPriceToCr(rawPrice, isRent = false) {
  if (rawPrice == null || rawPrice === '') return null;
  if (isRent) {
    const n = Number.parseFloat(String(rawPrice).replace(/,/g, ''));
    return Number.isFinite(n) && n > 0 ? n / 10000000 : null;
  }
  const str = String(rawPrice).replace(/,/g, '').trim();
  if (!str || /request/i.test(str)) return null;
  const match = str.match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const num = Number.parseFloat(match[1]);
  if (!Number.isFinite(num) || num <= 0) return null;
  if (/lakh|lac|\bl\b/i.test(str) && !/cr/i.test(str)) {
    return num / 100;
  }
  if (num > 1000) {
    return num / 10000000;
  }
  return num;
}

function formatRentPriceCompact(totalPrice) {
  const num = Number.parseFloat(String(totalPrice || '').replace(/,/g, ''));
  if (!Number.isFinite(num) || num <= 0) return 'On request';
  if (num >= 10000000) {
    return `₹ ${(num / 10000000).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} Cr/mo`;
  }
  if (num >= 100000) {
    return `₹ ${(num / 100000).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} L/mo`;
  }
  return `₹ ${Math.round(num).toLocaleString('en-IN')}/mo`;
}

export function normalizeCompareCandidate(raw, sourceKind = null) {
  if (!raw || typeof raw !== 'object') return null;

  const isRent =
    sourceKind === 'rent' ||
    /rent|lease/i.test(String(raw.transaction || '')) ||
    (raw.listingType && raw.subType && !raw.slugURL && !raw.slugUrl);

  if (isRent) {
    const id = raw.id;
    if (id == null) return null;
    const city = formatNoidaExtensionText(String(raw.city || '').trim());
    const locality = formatNoidaExtensionText(String(raw.locality || '').trim());
    const location = [locality, city].filter(Boolean).join(', ') || String(raw.address || 'India');
    const name = formatNoidaExtensionText(
      String(raw.projectName || raw.title || `${raw.subType || 'Property'} #${id}`).trim()
    );
    const thumb =
      Array.isArray(raw.imageUrls) && raw.imageUrls[0]
        ? buildPublicPropertyImageUrl(raw.imageUrls[0])
        : DEFAULT_PROJECT_CARD_IMAGE;
    const priceDisplay = formatRentPriceCompact(raw.totalPrice);

    return {
      key: `rent-${id}`,
      sourceKind: 'rent',
      id,
      slug: String(id),
      name,
      builderName: String(raw.builderName || raw.listingType || 'Rental Property').trim(),
      locality,
      city,
      location,
      propertyTypeName: 'Rent',
      projectStatusName: String(raw.status || 'Ready To Move').trim(),
      priceDisplay,
      priceSuffix: '',
      rawPriceNum: Number.parseFloat(String(raw.totalPrice || 0)) || null,
      rawPriceCr: parseNumericPriceToCr(raw.totalPrice, true),
      configuration: formatCompactConfigLabel(
        raw.bedrooms ? `${raw.bedrooms} BHK` : raw.subType || raw.listingType || 'Lease',
        raw.listingType || 'Commercial'
      ),
      thumbnail: thumb,
      detailHref: `/properties/${id}`,
    };
  }

  const slug = String(raw.slugURL || raw.slugUrl || raw.slug || '').trim();
  if (!slug) return null;

  const city = formatNoidaExtensionText(
    String(raw.cityName || raw.city?.cityName || raw.city || '').trim()
  );
  const locality = formatNoidaExtensionText(
    String(raw.projectLocality || raw.locality || '').trim()
  );
  const location = [locality, city].filter(Boolean).join(', ') || 'Delhi NCR';
  const name = formatNoidaExtensionText(
    String(raw.projectName || raw.name || slug).trim()
  );
  const propertyTypeName = String(raw.propertyTypeName || '').trim() || 'Residential';
  const projectStatusName = String(
    raw.projectStatusName ||
      (typeof raw.projectStatus === 'string' ? raw.projectStatus : '') ||
      ''
  ).trim();
  const compactPrice = formatCompactPrice(raw.projectPrice ?? raw.price);
  const thumbnail = buildProjectImageUrl(raw, {
    preferThumbnail: true,
    fallback: DEFAULT_PROJECT_CARD_IMAGE,
  });

  return {
    key: `proj-${slug}`,
    sourceKind: 'project',
    id: raw.id ?? slug,
    slug,
    name,
    builderName: String(raw.builderName || raw.builder?.builderName || '').trim(),
    locality,
    city,
    location,
    propertyTypeName,
    projectStatusName,
    priceDisplay: compactPrice.prefix,
    priceSuffix: compactPrice.suffix ? '*' : '',
    rawPriceCr: parseNumericPriceToCr(raw.projectPrice ?? raw.price, false),
    configuration: formatCompactConfigLabel(
      raw.projectConfiguration || raw.bhk || propertyTypeName,
      propertyTypeName
    ),
    thumbnail,
    detailHref: `/mpf/${slug}`,
  };
}

export function matchesCompareCategory(candidate, categoryId) {
  if (!candidate) return false;
  const cat = String(categoryId || 'all').toLowerCase();
  if (!cat || cat === 'all') return true;
  if (cat === 'rent') {
    return candidate.sourceKind === 'rent' || /rent/i.test(candidate.propertyTypeName || '');
  }
  if (cat === 'residential') {
    return (
      candidate.sourceKind === 'project' &&
      /residential/i.test(candidate.propertyTypeName || '')
    );
  }
  if (cat === 'commercial') {
    return (
      candidate.sourceKind === 'project' &&
      /commercial/i.test(candidate.propertyTypeName || '')
    );
  }
  if (cat === 'new-launches' || cat === 'new launches') {
    return (
      /new\s*launch/i.test(candidate.projectStatusName || '') ||
      /new\s*launch/i.test(candidate.propertyTypeName || '')
    );
  }
  return String(candidate.propertyTypeName || '').toLowerCase().includes(cat);
}

const projectDetailMemoryCache = new Map();
let cachedStatusMap = null;
let cachedRentList = null;
let cachedCommercialList = null;

export async function getStatusLookupMap() {
  if (cachedStatusMap) return cachedStatusMap;
  try {
    const res = await fetch(`${getApiBaseUrl()}project-status`);
    if (!res.ok) return new Map();
    const list = await res.json();
    const map = new Map();
    (Array.isArray(list) ? list : []).forEach((item) => {
      if (item?.id != null && item?.statusName) {
        map.set(Number(item.id), String(item.statusName).trim());
      }
    });
    cachedStatusMap = map;
    return map;
  } catch {
    return new Map();
  }
}

export async function fetchCategoryDatasetOnDemand(categoryId) {
  const cat = String(categoryId || 'all').toLowerCase();
  const base = getApiBaseUrl();

  if (cat === 'rent') {
    if (cachedRentList) return cachedRentList;
    const res = await fetch(`${base}public/properties?transaction=rent`);
    if (!res.ok) throw new Error('Unable to load rental listings');
    const data = await res.json();
    const rows = Array.isArray(data?.properties) ? data.properties : [];
    cachedRentList = rows
      .filter((r) => /rent|lease/i.test(String(r?.transaction || '')))
      .map((r) => normalizeCompareCandidate(r, 'rent'))
      .filter(Boolean);
    return cachedRentList;
  }

  if (cat === 'commercial') {
    if (cachedCommercialList) return cachedCommercialList;
    const res = await fetch(`${base}project-types/get/commercial`);
    if (!res.ok) throw new Error('Unable to load commercial projects');
    const data = await res.json();
    const list = Array.isArray(data?.projectList) ? data.projectList : [];
    cachedCommercialList = list
      .filter((p) => p && p.status !== false)
      .map((p) => normalizeCompareCandidate(p, 'project'))
      .filter(Boolean);
    return cachedCommercialList;
  }

  return null;
}

export async function fetchComparePropertyDetail(candidate, initialStatusMap = null) {
  if (!candidate?.key) return null;
  if (projectDetailMemoryCache.has(candidate.key)) {
    return projectDetailMemoryCache.get(candidate.key);
  }

  const base = getApiBaseUrl();

  if (candidate.sourceKind === 'rent') {
    const res = await fetch(`${base}public/properties/${encodeURIComponent(candidate.id)}`);
    if (!res.ok) throw new Error('Failed to load rental property details');
    const json = await res.json();
    const p = json?.property || json;
    const merged = normalizeRentDetail(p, candidate);
    projectDetailMemoryCache.set(candidate.key, merged);
    return merged;
  }

  const [detailRes, statusMap] = await Promise.all([
    fetch(`${base}projects/get/${encodeURIComponent(candidate.slug)}`),
    initialStatusMap && initialStatusMap.size ? Promise.resolve(initialStatusMap) : getStatusLookupMap(),
  ]);

  if (!detailRes.ok) {
    throw new Error('Failed to load project specifications');
  }
  const detail = await detailRes.json();
  const normalized = normalizeProjectDetail(detail, candidate, statusMap);
  projectDetailMemoryCache.set(candidate.key, normalized);
  return normalized;
}

function normalizeProjectDetail(detail, candidate, statusMap) {
  const slug = String(detail?.slugURL || detail?.slugUrl || candidate.slug || '').trim();
  const city = formatNoidaExtensionText(
    String(detail?.city?.cityName || detail?.cityName || candidate.city || '').trim()
  );
  const locality = formatNoidaExtensionText(
    String(detail?.projectLocality || candidate.locality || '').trim()
  );
  const builderName = String(
    detail?.builder?.builderName || detail?.builderName || candidate.builderName || ''
  ).trim();
  const statusFromId =
    detail?.projectStatusId != null ? statusMap?.get(Number(detail.projectStatusId)) : '';
  const projectStatusName =
    String(
      detail?.projectStatusName ||
        statusFromId ||
        candidate.projectStatusName ||
        (detail?.status === true ? 'Active Project' : '')
    ).trim() || '—';
  const propertyTypeName =
    String(detail?.propertyTypeName || candidate.propertyTypeName || 'Residential').trim();

  const rawPrice = detail?.projectPrice ?? candidate.priceDisplay;
  const compactPrice = formatCompactPrice(rawPrice);
  const rawPriceCr = parseNumericPriceToCr(rawPrice, false) ?? candidate.rawPriceCr;

  const thumbnail = buildProjectImageUrl(
    {
      ...detail,
      slugURL: slug,
      projectThumbnailImage:
        detail?.projectThumbnailImage || candidate.thumbnail,
    },
    { preferThumbnail: true, fallback: candidate.thumbnail || DEFAULT_PROJECT_CARD_IMAGE }
  );

  const plans = Array.isArray(detail?.floorPlans) ? detail.floorPlans : [];
  const sqFtVals = plans
    .map((pl) => Number.parseFloat(pl?.areaSqFt ?? pl?.areaSqft ?? pl?.area))
    .filter((n) => Number.isFinite(n) && n > 0);
  const sqMtVals = plans
    .map((pl) => Number.parseFloat(pl?.areaSqMt))
    .filter((n) => Number.isFinite(n) && n > 0);

  const minSqFt = sqFtVals.length ? Math.min(...sqFtVals) : null;
  const maxSqFt = sqFtVals.length ? Math.max(...sqFtVals) : null;
  const areaSqFtLabel = minSqFt
    ? minSqFt === maxSqFt
      ? `${Math.round(minSqFt).toLocaleString('en-IN')} sq.ft`
      : `${Math.round(minSqFt).toLocaleString('en-IN')} – ${Math.round(maxSqFt).toLocaleString('en-IN')} sq.ft`
    : '—';

  const minSqMt = sqMtVals.length ? Math.min(...sqMtVals) : null;
  const maxSqMt = sqMtVals.length ? Math.max(...sqMtVals) : null;
  const areaSqMtLabel = minSqMt
    ? minSqMt === maxSqMt
      ? `${minSqMt.toFixed(1)} sq.mt`
      : `${minSqMt.toFixed(1)} – ${maxSqMt.toFixed(1)} sq.mt`
    : '—';

  let ratePerSqft = 'On Request';
  if (rawPriceCr && minSqFt) {
    const approx = Math.round((rawPriceCr * 10000000) / minSqFt);
    if (Number.isFinite(approx) && approx > 500) {
      ratePerSqft = `~₹ ${approx.toLocaleString('en-IN')} / sq.ft`;
    }
  }

  let estMonthlyEmi = 'On Request';
  if (rawPriceCr && rawPriceCr > 0) {
    // 80% LTV, 8.5% p.a., 20 years
    const principal = rawPriceCr * 10000000 * 0.8;
    const r = 8.5 / 12 / 100;
    const n = 240;
    const emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    if (Number.isFinite(emi) && emi > 0) {
      estMonthlyEmi =
        emi >= 100000
          ? `₹ ${(emi / 100000).toFixed(2)} L / mo`
          : `₹ ${Math.round(emi).toLocaleString('en-IN')} / mo`;
    }
  }

  const planTypes = [
    ...new Set(
      plans
        .map((pl) => String(pl?.planType || '').trim())
        .filter(Boolean)
    ),
  ];

  const amenitiesList = (Array.isArray(detail?.amenities) ? detail.amenities : [])
    .map((a) => String(a?.title || a?.amenityName || a?.name || '').trim())
    .filter(Boolean);

  const locationBenefits = Array.isArray(detail?.locationBenefits) ? detail.locationBenefits : [];

  return {
    ...candidate,
    key: `proj-${slug}`,
    sourceKind: 'project',
    slug,
    name: formatNoidaExtensionText(String(detail?.projectName || candidate.name || '').trim()),
    builderName,
    city,
    locality,
    location: [locality, city].filter(Boolean).join(', ') || candidate.location,
    propertyTypeName,
    projectStatusName,
    priceDisplay: compactPrice.prefix,
    priceSuffix: compactPrice.suffix ? '*' : '',
    rawPriceCr,
    ratePerSqft,
    estMonthlyEmi,
    thumbnail,
    detailHref: `/mpf/${slug}`,
    configuration: formatCompactConfigLabel(
      detail?.projectConfiguration || candidate.configuration || propertyTypeName,
      propertyTypeName
    ),
    rawConfiguration: String(detail?.projectConfiguration || '').trim(),
    areaSqFtLabel,
    areaSqMtLabel,
    plansSummary: plans.length
      ? `${plans.length} ${plans.length === 1 ? 'Plan' : 'Plans'}${planTypes.length ? ` (${planTypes.slice(0, 3).join(', ')})` : ''}`
      : '—',
    facing: String(detail?.facing || '').trim() || '—',
    reraNo: String(detail?.reraNo || detail?.reraNumber || '').trim() || 'Not Disclosed',
    possession:
      String(detail?.projectPossession || detail?.possessionDate || detail?.possession || '').trim() ||
      (/ready/i.test(projectStatusName) ? 'Ready To Move' : 'On Request'),
    maintenanceCharge: '—',
    amenitiesList,
    locationBenefits,
  };
}

function normalizeRentDetail(p, candidate) {
  const id = p?.id ?? candidate.id;
  const city = formatNoidaExtensionText(String(p?.city || candidate.city || '').trim());
  const locality = formatNoidaExtensionText(String(p?.locality || candidate.locality || '').trim());
  const carpet = Number.parseFloat(p?.carpetArea || p?.builtUpArea || p?.superBuiltUpArea || 0);
  const priceDisplay = formatRentPriceCompact(p?.totalPrice);
  const sqFtLabel = carpet > 0 ? `${Math.round(carpet).toLocaleString('en-IN')} sq.ft` : '—';
  const sqMtLabel = carpet > 0 ? `${(carpet * 0.092903).toFixed(1)} sq.mt` : '—';
  const rate = Number.parseFloat(p?.pricePerSqft || 0);

  const amenitiesList = [
    ...(Array.isArray(p?.amenityNames) ? p.amenityNames : []),
    ...(Array.isArray(p?.featureNames) ? p.featureNames : []),
  ]
    .map((v) => String(v || '').trim())
    .filter(Boolean);

  return {
    ...candidate,
    key: `rent-${id}`,
    sourceKind: 'rent',
    id,
    slug: String(id),
    name: formatNoidaExtensionText(String(p?.projectName || p?.title || candidate.name).trim()),
    builderName: String(p?.builderName || p?.listingType || 'Rental Property').trim(),
    city,
    locality,
    location: [locality, city].filter(Boolean).join(', ') || candidate.location,
    propertyTypeName: `${p?.listingType || 'Property'} (Rent)`,
    projectStatusName: String(p?.status || candidate.projectStatusName || 'Ready To Move').trim(),
    priceDisplay,
    priceSuffix: '',
    ratePerSqft: rate > 0 ? `₹ ${Math.round(rate).toLocaleString('en-IN')} / sq.ft/mo` : '—',
    estMonthlyEmi: 'Lease / Rent',
    configuration: String(p?.subType || (p?.bedrooms ? `${p.bedrooms} BHK` : 'Rental Space')),
    areaSqFtLabel: sqFtLabel,
    areaSqMtLabel: sqMtLabel,
    plansSummary: p?.bedrooms ? `${p.bedrooms} Bedroom Layout` : String(p?.subType || '—'),
    facing: String(p?.facing || '').trim() || '—',
    reraNo: String(p?.reraId || '').trim() || 'Not Applicable / Verified Listing',
    possession: String(p?.possession || p?.occupancy || 'Immediate').trim(),
    maintenanceCharge: p?.maintenanceCharges
      ? `₹ ${Number(p.maintenanceCharges).toLocaleString('en-IN')} / mo`
      : '—',
    amenitiesList,
    locationBenefits: Array.isArray(p?.nearbyBenefits) ? p.nearbyBenefits : [],
    detailHref: `/properties/${id}`,
  };
}

function findMatchingBenefitsText(benefits, regex) {
  if (!Array.isArray(benefits) || !benefits.length) return '—';
  const items = [];
  for (const item of benefits) {
    const rawName = String(item?.benefitName || item?.name || '').trim();
    const dist = String(item?.distance || '').trim();
    if (!rawName) continue;
    // Some API entries bundle semicolon-separated places inside one benefitName string
    const parts = rawName.split(';').map((s) => s.trim()).filter(Boolean);
    for (const part of parts) {
      if (regex.test(part)) {
        items.push(part);
      }
    }
    if (parts.length === 1 && regex.test(rawName) && dist && !rawName.includes(dist)) {
      items[items.length - 1] = `${dist} · ${rawName}`;
    }
  }
  const unique = [...new Set(items)];
  if (!unique.length) return '—';
  return unique.slice(0, 2).join(' · ');
}

const TRACKED_AMENITY_CHECKS = [
  { id: 'clubhouse', label: 'Club House', pattern: /club\s*house|clubhouse|banquet|lounge/i },
  { id: 'pool', label: 'Swimming Pool', pattern: /swimming\s*pool|\bpool\b/i },
  { id: 'gym', label: 'Gymnasium & Fitness', pattern: /gym|fitness|yoga|aerobics/i },
  { id: 'power', label: 'Power Backup', pattern: /power\s*backup|generator|\bdg\b/i },
  { id: 'security', label: '24x7 Security & CCTV', pattern: /security|cctv|surveillance|intercom/i },
  { id: 'park', label: 'Landscaped Park & Greens', pattern: /park|garden|green|lawn|pergola|gazebo/i },
  { id: 'jogging', label: 'Jogging & Kids Play Area', pattern: /jogging|track|play\s*area|kids/i },
];

export function buildComparisonMatrixSections(selectedDetails, locateScoresByKey = {}) {
  const pricingRows = [
    {
      id: 'starting-price',
      label: 'Starting Price',
      values: selectedDetails.map((d) =>
        d ? `${d.priceDisplay}${d.priceSuffix || ''}` : null
      ),
    },
    {
      id: 'rate-sqft',
      label: 'Approx. Rate / sq.ft',
      values: selectedDetails.map((d) => (d ? d.ratePerSqft || 'On Request' : null)),
    },
    {
      id: 'est-emi',
      label: 'Est. Monthly EMI (20Y @ 8.5%)',
      values: selectedDetails.map((d) => (d ? d.estMonthlyEmi || 'On Request' : null)),
    },
    {
      id: 'category',
      label: 'Property Category',
      values: selectedDetails.map((d) => (d ? d.propertyTypeName || '—' : null)),
    },
    {
      id: 'developer',
      label: 'Builder / Developer',
      values: selectedDetails.map((d) => (d ? d.builderName || '—' : null)),
    },
  ];

  const configRows = [
    {
      id: 'unit-config',
      label: 'Unit Configurations',
      values: selectedDetails.map((d) => (d ? d.configuration || '—' : null)),
    },
    {
      id: 'floor-area-sqft',
      label: 'Floor Plan Area (sq.ft)',
      values: selectedDetails.map((d) => (d ? d.areaSqFtLabel || '—' : null)),
    },
    {
      id: 'floor-area-sqmt',
      label: 'Floor Plan Area (sq.mt)',
      values: selectedDetails.map((d) => (d ? d.areaSqMtLabel || '—' : null)),
    },
    {
      id: 'plans-summary',
      label: 'Available Layouts',
      values: selectedDetails.map((d) => (d ? d.plansSummary || '—' : null)),
    },
    {
      id: 'facing',
      label: 'Orientation & Facing',
      values: selectedDetails.map((d) => (d ? d.facing || '—' : null)),
    },
  ];

  const statusRows = [
    {
      id: 'possession',
      label: 'Possession / Availability',
      values: selectedDetails.map((d) => (d ? d.possession || '—' : null)),
    },
    {
      id: 'construction-stage',
      label: 'Construction Stage',
      values: selectedDetails.map((d) => (d ? d.projectStatusName || '—' : null)),
    },
    {
      id: 'rera-no',
      label: 'RERA Registration',
      values: selectedDetails.map((d) => (d ? d.reraNo || 'Not Disclosed' : null)),
    },
  ];

  const locationRows = [
    {
      id: 'locate-score',
      label: 'LOCATE Score',
      type: 'locate',
      values: selectedDetails.map((d) => {
        if (!d) return null;
        return locateScoresByKey[d.key] || { status: 'idle' };
      }),
    },
    {
      id: 'city-locality',
      label: 'City & Locality',
      values: selectedDetails.map((d) => (d ? d.location || '—' : null)),
    },
    {
      id: 'transit',
      label: 'Transit & Connectivity',
      values: selectedDetails.map((d) =>
        d ? findMatchingBenefitsText(d.locationBenefits, /metro|railway|station|expressway|highway|road|airport/i) : null
      ),
    },
    {
      id: 'social-infra',
      label: 'Schools, Hospitals & Malls',
      values: selectedDetails.map((d) =>
        d ? findMatchingBenefitsText(d.locationBenefits, /school|college|university|hospital|mall|market|tech\s*park/i) : null
      ),
    },
  ];

  const amenityRows = [
    {
      id: 'amenities-total',
      label: 'Total Amenities Listed',
      type: 'amenity-count',
      values: selectedDetails.map((d) =>
        d ? (Array.isArray(d.amenitiesList) ? d.amenitiesList.length : 0) : null
      ),
    },
    ...TRACKED_AMENITY_CHECKS.map((check) => ({
      id: `amenity-${check.id}`,
      label: check.label,
      type: 'amenity-bool',
      values: selectedDetails.map((d) => {
        if (!d) return null;
        const list = Array.isArray(d.amenitiesList) ? d.amenitiesList : [];
        const matched = list.find((name) => check.pattern.test(name));
        return matched ? { available: true, matchedName: matched } : { available: false };
      }),
    })),
  ];

  const sections = [
    { id: 'pricing', title: 'Pricing & Financial Value', rows: pricingRows },
    { id: 'configuration', title: 'Configuration & Dimensions', rows: configRows },
    { id: 'delivery', title: 'Project & Delivery Status', rows: statusRows },
    { id: 'location', title: 'Location & LOCATE Score', rows: locationRows },
    { id: 'amenities', title: 'Amenities & Features', rows: amenityRows },
  ];

  const totalParameters = sections.reduce((sum, sec) => sum + sec.rows.length, 0);

  return { sections, totalParameters };
}
