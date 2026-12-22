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
  {
    id: 'neha-gupta',
    name: 'Neha Gupta',
    project: 'Aastha Greens • Noida',
    quote:
      'Their consultation helped me make informed real estate investments in Noida with strong rental yield potential.',
    avatarColor: '#12382c',
  },
  {
    id: 'iyer-couple',
    name: 'Mr. & Mrs. Iyer',
    project: 'Hiranandani Anchorage • Chennai',
    quote:
      'Guided us to ready-to-move and legally clear properties. Stress-free process for senior buyers seeking safety and peace.',
    avatarColor: '#1e4d3b',
  },
  {
    id: 'deepak-singhania',
    name: 'Deepak Singhania',
    project: 'Ace Aquacasa • Delhi',
    quote:
      'With perfect market analysis and builder verification, they helped me grow my real estate portfolio with high-value investments.',
    avatarColor: '#b47d04',
  },
];

/**
 * Exact real Azure blob social reels from SocialFeedsOfMPF.jsx on /
 * (No mismatched stock images — cards render a live preview frame from the MP4 itself.)
 */
export const REAL_SOCIAL_POSTS = [
  {
    id: 'social-eden',
    platform: 'instagram',
    badge: 'Reel',
    title: 'Eden: India’s next lifestyle landmark. 83% Open Greens & 30,000 Sq. Ft. Clubhouse.',
    handle: '@my.property.fact',
    views: 'Watch Reel',
    duration: '0:45',
    videoUrl: 'https://otherassets.blob.core.windows.net/mpf/social-media/social11.mp4',
  },
  {
    id: 'social-palm-olympia',
    platform: 'instagram',
    badge: 'Reel',
    title: 'Palm Olympia — premium lifestyle residences backed by legacy & long-term value.',
    handle: '@my.property.fact',
    views: 'Watch Reel',
    duration: '0:52',
    videoUrl: 'https://otherassets.blob.core.windows.net/mpf/social-media/V1%2040MB%20.mp4',
  },
  {
    id: 'social-eternia-balanced',
    platform: 'instagram',
    badge: 'Reel',
    title: 'Balanced living at Eternia: Spacious homes, 25+ amenities & 130m wide road access.',
    handle: '@my.property.fact',
    views: 'Watch Reel',
    duration: '0:40',
    videoUrl: 'https://otherassets.blob.core.windows.net/mpf/social-media/social33.mp4',
  },
  {
    id: 'social-eternia-residences',
    platform: 'instagram',
    badge: 'Reel',
    title: 'Eternia Residences — open spaces, peaceful living & premium interiors.',
    handle: '@my.property.fact',
    views: 'Watch Reel',
    duration: '0:38',
    videoUrl: 'https://otherassets.blob.core.windows.net/mpf/social-media/social44.mp4',
  },
];

/**
 * Exact real Vaastu Instagram reels & thumbnails from VaastuStripSection.jsx on /
 */
export const REAL_VAASTU_REELS = [
  {
    id: 'vaastu-reel-daxero5gddt',
    reelId: 'DaXEro5gddT',
    image: '/static/vaastu-strip/website-thumbnail-02.webp',
    alt: 'EAST-FACING GHAR NAHI... TOH?',
    title: 'EAST-FACING GHAR NAHI... TOH?',
    embedUrl: 'https://www.instagram.com/reel/DaXEro5gddT/embed/',
  },
  {
    id: 'vaastu-reel-dzy2ifyk2mp',
    reelId: 'DZy2IFyk2Mp',
    image: '/static/vaastu-strip/website-thumbnail-01.webp',
    alt: 'MULANK 1, 2 AUR 5 DHYAN DE!',
    title: 'MULANK 1, 2 AUR 5 DHYAN DE!',
    embedUrl: 'https://www.instagram.com/reel/DZy2IFyk2Mp/embed/',
  },
  {
    id: 'vaastu-business-growth',
    reelId: 'DZg62TblKL-',
    image: '/static/vaastu-strip/signal-2026-06-17-173831_003.webp',
    alt: 'BUSINESS GROWTH SECRET TIPS',
    title: 'BUSINESS GROWTH SECRET TIPS',
    embedUrl: 'https://www.instagram.com/reel/DZg62TblKL-/embed/',
  },
  {
    id: 'vaastu-simple-solution',
    reelId: 'DY9kSk2THeq',
    image: '/static/vaastu-strip/signal-2026-06-17-173831_002.webp',
    alt: 'AMBANI HOUSE KA SABSE POWERFUL VASTU',
    title: 'AMBANI HOUSE KA SABSE POWERFUL VASTU',
    embedUrl: 'https://www.instagram.com/reel/DY9kSk2THeq/embed/',
  },
  {
    id: 'vaastu-ambani-house',
    reelId: 'DZOyVGPiaPw',
    image: '/static/vaastu-strip/signal-2026-06-17-173831_004.webp',
    alt: 'AAPKI KAI PROBLEMS KA EK SIMPLE SOLUTION!',
    title: 'AAPKI KAI PROBLEMS KA EK SIMPLE SOLUTION!',
    embedUrl: 'https://www.instagram.com/reel/DZOyVGPiaPw/embed/',
  },
];

/**
 * Exact price formatting logic matching PropertyContainer.jsx on /
 * Converts raw numeric values (in Cr) to "₹ XX L" (< 1) or "₹ X.XX Cr" (>= 1).
 */
export function formatCompactPrice(value) {
  if (value == null || value === '') {
    return { prefix: 'On request', suffix: '', full: 'On request' };
  }
  const strValue = String(value).trim();
  if (!strValue || /request/i.test(strValue)) {
    return { prefix: 'On request', suffix: '', full: 'On request' };
  }
  const cleaned = strValue.replace(/\s*onwards\.?\s*/gi, '').replace(/\*/g, '').trim();
  if (/cr|lakh|lac|\bl\b/i.test(cleaned) && /[a-zA-Z]/.test(cleaned)) {
    const withRupee = cleaned.startsWith('₹') ? cleaned : `₹ ${cleaned}`;
    return { prefix: withRupee, suffix: ' onwards', full: `${withRupee}* Onwards` };
  }
  const numericValue = Number.parseFloat(cleaned.replace(/,/g, ''));
  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return { prefix: 'On request', suffix: '', full: 'On request' };
  }
  if (numericValue < 1) {
    const val = `₹ ${Math.round(numericValue * 100)} L`;
    return { prefix: val, suffix: ' onwards', full: `${val}* Onwards` };
  }
  const pretty = Number.isInteger(numericValue)
    ? String(numericValue)
    : numericValue.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  const val = `₹ ${pretty} Cr`;
  return { prefix: val, suffix: ' onwards', full: `${val}* Onwards` };
}

/**
 * Exact status badge label & tone mapping matching PropertyContainer.jsx on /
 */
export function getBadgeLabel(raw) {
  const value = String(raw || '').trim();
  if (!value) return 'RERA Verified';
  if (/new\s*launch/i.test(value)) return 'New Launch';
  if (/ready/i.test(value)) return 'Ready To Move';
  if (/under\s*construction/i.test(value)) return 'Under Construction';
  return value;
}

export function getBadgeTone(badge) {
  const normalized = String(badge || '').trim().toLowerCase();
  if (/ready|completed/.test(normalized)) return 'ready';
  if (/under\s*construction/.test(normalized)) return 'construction';
  if (/new\s*launch/.test(normalized)) return 'launch';
  if (/ultra\s*luxury|luxury/.test(normalized)) return 'luxury';
  if (/possession\s*soon/.test(normalized)) return 'soon';
  if (/affordable/.test(normalized)) return 'affordable';
  return 'default';
}

function getSlug(project) {
  return String(project?.slugURL || project?.slugUrl || project?.slug || '').trim();
}

export function mapProjectToCard(project, fallback = null, index = 0) {
  if (!project || typeof project !== 'object') return fallback;
  const slug = getSlug(project);
  const rawPrice =
    project.projectPrice ??
    project.price ??
    project.startingPrice ??
    project.projectStartingPrice ??
    '';
  const price = formatCompactPrice(rawPrice);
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

  const rawStatus =
    project.projectStatusName ||
    project.projectStatus ||
    project.status ||
    fallback?.badge ||
    '';
  const badge = getBadgeLabel(rawStatus);
  const badgeTone = getBadgeTone(badge);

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
    badge,
    badgeTone,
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
    first.projectStatusName || first.projectStatus || 'RERA Certified',
    'Verified Listing',
  ].filter(Boolean);

  return {
    ...TOP_PICK,
    ...mapped,
    badge: mapped.badge || 'Featured Prestige Pick',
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
    const slug = String(
      match?.slugURL || match?.slugUrl || match?.slug || fallbackCity.name.toLowerCase().replace(/\s+/g, '-')
    ).trim();

    return {
      ...fallbackCity,
      name: match?.cityName || fallbackCity.name,
      count: realCount > 0 ? `${realCount} Projects` : fallbackCity.count,
      slug,
      href: `/city/${slug}`,
    };
  });
}

export function mapTestimonials() {
  // Match the exact static client stories shown on the actual homepage (TestimonialSection.jsx)
  return REAL_STATIC_TESTIMONIALS.length ? REAL_STATIC_TESTIMONIALS : TESTIMONIALS;
}

export function mapSocialFeeds() {
  return REAL_SOCIAL_POSTS.length ? REAL_SOCIAL_POSTS : SOCIAL_FEEDS;
}

export function mapVaastuVideos() {
  return REAL_VAASTU_REELS.length ? REAL_VAASTU_REELS : VAASTU_VIDEOS;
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
