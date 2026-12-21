// src/components/figma-implementation/data/mpfLiveAdapters.js
import { buildProjectImageUrl, DEFAULT_PROJECT_CARD_IMAGE } from '@/lib/projectImageUrl';
import { buildTopDevelopersMarqueeItems } from '@/app/(home)/components/_homecomponents/topDevelopersMarqueeData';
import {
  TOP_PICK,
  NEW_LAUNCHES,
  POPULAR_PROJECTS,
  EXPLORE_PROJECTS,
  DEVELOPER_HEXES,
  CITIES,
  TESTIMONIALS,
  SOCIAL_FEEDS,
  VAASTU_VIDEOS,
} from './mpfData';

/**
 * Exact real homepage contact constants matching NewFooterDesign.jsx & /contact-us
 */
export const REAL_CONTACT_INFO = {
  phoneDisplay: '+(91) 8920024793',
  phoneHref: 'tel:+918920024793',
  email: 'social@mypropertyfact.com',
  emailHref: 'mailto:social@mypropertyfact.com',
  address: '7th Floor, Tower A2, Corporate Park, Sector 142, Noida, Uttar Pradesh, India',
};

/**
 * Exact real client stories fallback from TestimonialSection.jsx on /
 */
export const REAL_STATIC_TESTIMONIALS = [
  {
    id: 'rahul-sharma',
    name: 'Rahul Sharma',
    project: '3C Lotus 300 • Noida',
    quote:
      'Provided step-by-step guidance from builder verification to RERA checks. Best real estate advisory for first-time buyers.',
    avatarColor: '#12382c',
  },
  {
    id: 'vikram-malhotra',
    name: 'Vikram Malhotra',
    project: 'DLF One Midtown • Gurgaon',
    quote:
      'Their insights and price trend analysis helped me identify high-appreciation properties in Noida and Gurgaon.',
    avatarColor: '#1e4d3b',
  },
  {
    id: 'priya-ankit-verma',
    name: 'Priya & Ankit Verma',
    project: 'Emaar Gurgaon Greens • Gurgaon',
    quote:
      'They helped us find our dream 3BHK home in Gurgaon through project filtering and builder checks.',
    avatarColor: '#b47d04',
  },
  {
    id: 'rajesh-nair',
    name: 'Rajesh Nair',
    project: 'Ace Acreville • Dubai',
    quote:
      'As an NRI, MyPropertyFact made remote property investment easy with RERA verification, project research, and legal documentation.',
    avatarColor: '#12382c',
  },
  {
    id: 'sanjay-mehta',
    name: 'Sanjay Mehta',
    project: 'AJOD One • Mumbai',
    quote:
      'Detailed analysis of commercial projects, rental yields, and builder credibility. Best for out-of-city investors.',
    avatarColor: '#2d791c',
  },
  {
    id: 'sunita-devi',
    name: 'Sunita Devi',
    project: 'ACE Hanei • Faridabad',
    quote:
      'MyPropertyFact showed us RERA-verified affordable housing projects, helping us save with PMAY subsidy. Best for affordable homes.',
    avatarColor: '#9c6e06',
  },
];

/**
 * Exact real Azure blob social reel videos from SocialFeedsOfMPF.jsx on /
 */
export const REAL_SOCIAL_VIDEO_URLS = [
  'https://otherassets.blob.core.windows.net/mpf/social-media/social11.mp4',
  'https://otherassets.blob.core.windows.net/mpf/social-media/V1 40MB .mp4',
  'https://otherassets.blob.core.windows.net/mpf/social-media/social33.mp4',
  'https://otherassets.blob.core.windows.net/mpf/social-media/social44.mp4',
];

/**
 * Exact real Instagram reel IDs from VaastuStripSection.jsx on /
 */
export const REAL_VAASTU_REEL_IDS = [
  'DaXEro5gddT',
  'DZy2IFyk2Mp',
  'DZg62TblKL-',
  'DY9kSk2THeq',
  'DZOyVGPiaPw',
];

function formatPriceText(project) {
  const raw =
    project?.projectPrice ||
    project?.price ||
    project?.startingPrice ||
    project?.projectStartingPrice ||
    '';
  const cleaned = String(raw || '').trim();
  if (!cleaned) return { prefix: 'Price on Request', suffix: '', full: 'Price on Request' };
  const hasOnwards = /onwards/i.test(cleaned);
  return {
    prefix: cleaned.replace(/\s*onwards/i, '').trim(),
    suffix: hasOnwards ? 'onwards' : 'onwards',
    full: cleaned,
  };
}

function getSlug(project) {
  return String(project?.slugURL || project?.slugUrl || project?.slug || '').trim();
}

export function mapProjectToCard(project, fallback = null, index = 0) {
  if (!project || typeof project !== 'object') return fallback;
  const slug = getSlug(project);
  const price = formatPriceText(project);
  const image = buildProjectImageUrl(project, {
    preferThumbnail: true,
    fallback: fallback?.image || DEFAULT_PROJECT_CARD_IMAGE,
  });
  const city = String(project.cityName || project.city || '').trim();
  const locality = String(project.projectLocality || project.location || '').trim();
  const locationText = [locality, city].filter(Boolean).join(', ') || fallback?.location || 'Delhi NCR';
  const category =
    /commercial/i.test(String(project.propertyTypeName || project.category || ''))
      ? 'Commercial'
      : 'Residential';

  return {
    id: slug || String(project.id ?? `proj-${index}`),
    slugURL: slug,
    href: slug ? `/${slug}` : '/projects',
    title: String(project.projectName || project.title || fallback?.title || 'Featured Project').trim(),
    developer: project.builderName
      ? `By ${String(project.builderName).replace(/^by\s+/i, '').trim()}`
      : fallback?.developer || 'Verified Developer',
    type: category,
    category,
    badge: String(
      project.projectStatus || project.status || fallback?.badge || 'RERA Verified'
    ).trim(),
    spec1: String(project.projectConfiguration || project.bhk || fallback?.spec1 || category).trim(),
    spec2: String(city || fallback?.spec2 || 'Verified Listing').trim(),
    pricePrefix: price.prefix,
    priceSuffix: price.suffix,
    price: price.full,
    rating: String(project.rating || '4.9'),
    ratingOut: '/5.0',
    image,
    rera: String(project.reraNo || project.reraNumber || project.rera || '').trim(),
    location: locationText,
    cityName: city,
    builderName: String(project.builderName || '').trim(),
    possession: String(project.possession || project.possessionDate || fallback?.possession || 'On Request').trim(),
    configuration: String(project.projectConfiguration || project.bhk || fallback?.configuration || 'Multiple Configurations').trim(),
    area: String(project.projectArea || project.area || fallback?.area || 'On Request').trim(),
    description: String(project.projectDescription || fallback?.description || '').trim(),
  };
}

export function mapTopPickToCard(topPicksRaw = []) {
  const first = Array.isArray(topPicksRaw) ? topPicksRaw[0] : null;
  if (!first || typeof first !== 'object') return TOP_PICK;
  const mapped = mapProjectToCard(first, TOP_PICK, 0);
  const tags = [
    first.cityName || 'Prime Location',
    first.propertyTypeName || 'Luxury Residences',
    first.projectStatus || 'RERA Certified',
    'Verified Listing',
  ].filter(Boolean);

  return {
    ...TOP_PICK,
    ...mapped,
    badge: 'Featured Prestige Pick',
    priceLabel: 'STARTING AT',
    possessionLabel: 'POSSESSION',
    configurationLabel: 'CONFIGURATION',
    tags: tags.slice(0, 4),
  };
}

export function mapBuildersToHexes(buildersRes) {
  // Keep previous pixel-fitted hexagon PNG icons so logos never overflow the hexes,
  // while attaching real /builder/[slug] links from the live builders API when matched by name.
  const items = buildTopDevelopersMarqueeItems(buildersRes, []);

  const attachHref = (hex) => {
    const norm = String(hex.name || '').toLowerCase().trim();
    const match = items.find((b) => {
      const bName = String(b.name || '').toLowerCase().trim();
      return bName === norm || bName.includes(norm) || norm.includes(bName);
    });
    return {
      ...hex,
      href: match?.href || '/projects',
    };
  };

  return {
    left: DEVELOPER_HEXES.left.map(attachHref),
    center: DEVELOPER_HEXES.center,
    right: DEVELOPER_HEXES.right.map(attachHref),
  };
}

export function mapCitiesWithCounts(cityList = [], projects = []) {
  const counts = new Map();
  for (const p of Array.isArray(projects) ? projects : []) {
    const city = String(p?.cityName || p?.city || '').trim().toLowerCase();
    if (!city) continue;
    counts.set(city, (counts.get(city) || 0) + 1);
  }

  return CITIES.map((fallbackCity) => {
    const match = (Array.isArray(cityList) ? cityList : []).find((c) => {
      const name = String(c?.cityName || c?.name || '').trim().toLowerCase();
      return name === fallbackCity.name.toLowerCase() || name.includes(fallbackCity.name.toLowerCase());
    });
    const key = String(match?.cityName || fallbackCity.name).trim().toLowerCase();
    const realCount = counts.get(key) || 0;
    const slug = String(match?.slugURL || match?.slugUrl || match?.slug || fallbackCity.name.toLowerCase().replace(/\s+/g, '-')).trim();

    return {
      ...fallbackCity,
      name: match?.cityName || fallbackCity.name,
      count: realCount > 0 ? `${realCount} Projects` : fallbackCity.count,
      slug,
      href: `/city/${slug}`,
    };
  });
}

export function mapTestimonials(rawTestimonials = []) {
  const active = Array.isArray(rawTestimonials) ? rawTestimonials : [];
  if (active.length === 0) {
    return REAL_STATIC_TESTIMONIALS.length ? REAL_STATIC_TESTIMONIALS : TESTIMONIALS;
  }

  const palette = ['#12382c', '#1e4d3b', '#b47d04', '#2d791c', '#9c6e06'];
  return active.slice(0, 6).map((item, idx) => ({
    id: item.id ?? `testimonial-${idx}`,
    name: String(item.clientName || item.name || 'Verified Buyer').trim(),
    project: [item.projectName, item.clientLocation].filter(Boolean).join(' • ') || 'My Property Fact Client',
    quote: String(item.testimonialText || item.description || item.quote || '').trim(),
    avatarColor: palette[idx % palette.length],
  }));
}

export function mapSocialFeeds() {
  return SOCIAL_FEEDS.map((item, idx) => ({
    ...item,
    videoUrl: REAL_SOCIAL_VIDEO_URLS[idx % REAL_SOCIAL_VIDEO_URLS.length],
  }));
}

export function mapVaastuVideos() {
  return VAASTU_VIDEOS.map((item, idx) => {
    const reelId = REAL_VAASTU_REEL_IDS[idx % REAL_VAASTU_REEL_IDS.length];
    return {
      ...item,
      reelId,
      embedUrl: reelId ? `https://www.instagram.com/reel/${reelId}/embed/` : undefined,
    };
  });
}

export function mapProjectList(rawList = [], fallbackList = []) {
  if (!Array.isArray(rawList) || rawList.length === 0) return fallbackList;
  return rawList.map((proj, idx) => mapProjectToCard(proj, fallbackList[idx % fallbackList.length], idx));
}

export function buildMpfLiveData({
  topPicksRaw = [],
  buildersRes = null,
  recommendedProperties = [],
  recommendedProjects = [],
  residentialProjects = [],
  commercialProjects = [],
  allProjects = [],
  cityList = [],
  testimonialsRaw = [],
  homeBlogs = [],
}) {
  const exploreRaw = [...residentialProjects, ...commercialProjects];
  return {
    topPick: mapTopPickToCard(topPicksRaw),
    developerHexes: mapBuildersToHexes(buildersRes),
    newLaunches: mapProjectList(recommendedProperties, NEW_LAUNCHES),
    popularProjects: mapProjectList(recommendedProjects, POPULAR_PROJECTS),
    exploreProjects: mapProjectList(exploreRaw, EXPLORE_PROJECTS),
    cities: mapCitiesWithCounts(cityList, allProjects),
    testimonials: mapTestimonials(testimonialsRaw),
    socialFeeds: mapSocialFeeds(),
    vaastuVideos: mapVaastuVideos(),
    blogs: Array.isArray(homeBlogs) ? homeBlogs : [],
  };
}