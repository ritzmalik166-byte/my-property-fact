// src/components/figma-implementation/data/mpfLiveAdapters.js
import { buildProjectImageUrl, DEFAULT_PROJECT_CARD_IMAGE } from '@/lib/projectImageUrl';
import { buildTopDevelopersMarqueeItems } from '@/app/(home)/components/_homecomponents/topDevelopersMarqueeData';
import { getTopPickEditorial } from '@/app/(home)/components/topPicksContent';
import { getHubListingProjects } from '@/lib/listingProjectsViewConfig';
import { formatNoidaExtensionText } from '@/lib/slimSiteCatalog';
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
  CATEGORIES,
  DIRECTORY_ROWS,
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
    avatarColor: 'var(--mpf-green)',
  },
  {
    id: 'vikram-malhotra',
    name: 'Vikram Malhotra',
    project: 'DLF One Midtown • Gurgaon',
    quote:
      'Their insights and price trend analysis helped me identify high-appreciation properties in Noida and Gurgaon.',
    avatarColor: 'var(--mpf-green-mid)',
  },
  {
    id: 'priya-ankit-verma',
    name: 'Priya & Ankit Verma',
    project: 'Emaar Gurgaon Greens • Gurgaon',
    quote:
      'They helped us find our dream 3BHK home in Gurgaon through project filtering and builder checks.',
    avatarColor: 'var(--mpf-gold-dark)',
  },
  {
    id: 'rajesh-nair',
    name: 'Rajesh Nair',
    project: 'Ace Acreville • Dubai',
    quote:
      'As an NRI, MyPropertyFact made remote property investment easy with RERA verification, project research, and legal documentation.',
    avatarColor: 'var(--mpf-green)',
  },
  {
    id: 'sanjay-mehta',
    name: 'Sanjay Mehta',
    project: 'AJOD One • Mumbai',
    quote:
      'Detailed analysis of commercial projects, rental yields, and builder credibility. Best for out-of-city investors.',
    avatarColor: 'var(--mpf-price-green)',
  },
  {
    id: 'sunita-devi',
    name: 'Sunita Devi',
    project: 'ACE Hanei • Faridabad',
    quote:
      'MyPropertyFact showed us RERA-verified affordable housing projects, helping us save with PMAY subsidy. Best for affordable homes.',
    avatarColor: 'var(--mpf-gold-bronze)',
  },
  {
    id: 'neha-gupta',
    name: 'Neha Gupta',
    project: 'Aastha Greens • Noida',
    quote:
      'Their consultation helped me make informed real estate investments in Noida with strong rental yield potential.',
    avatarColor: 'var(--mpf-green)',
  },
  {
    id: 'iyer-couple',
    name: 'Mr. & Mrs. Iyer',
    project: 'Hiranandani Anchorage • Chennai',
    quote:
      'Guided us to ready-to-move and legally clear properties. Stress-free process for senior buyers seeking safety and peace.',
    avatarColor: 'var(--mpf-green-mid)',
  },
  {
    id: 'deepak-singhania',
    name: 'Deepak Singhania',
    project: 'Ace Aquacasa • Delhi',
    quote:
      'With perfect market analysis and builder verification, they helped me grow my real estate portfolio with high-value investments.',
    avatarColor: 'var(--mpf-gold-dark)',
  },
];

/**
 * Normalize media URLs without double-encoding already-escaped sequences like %20 -> %2520.
 */
export function normalizeMediaUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  try {
    return encodeURI(decodeURI(raw));
  } catch {
    return raw.replace(/\s+/g, '%20');
  }
}

/**
 * Exact real Azure blob social reels from SocialFeedsOfMPF.jsx on / + YouTube Shorts
 * (No mismatched stock images — MP4 cards render a live preview frame and Shorts use YT thumbnails.)
 */
export const REAL_SOCIAL_POSTS = [
  {
    id: 'social-eden',
    platform: 'instagram',
    badge: 'Reel',
    title:
      'Eden: India’s next lifestyle landmark. Watch the video to discover MORE! 83% Open Greens | 30,000 Sq. Ft. Clubhouse | 24×7 Security | Wave Galleria Market | Sector 62 Connectivity.',
    handle: '@my.property.fact',
    views: 'Watch Reel',
    duration: '',
    videoUrl: 'https://otherassets.blob.core.windows.net/mpf/social-media/social11.mp4',
  },
  {
    id: 'social-palm-olympia',
    platform: 'instagram',
    badge: 'Reel',
    title:
      'Some assets lose value with time. The right home only grows stronger. Watch the video to discover Palm Olympia - premium lifestyle residences backed by legacy, connectivity, luxury, and long-term value',
    handle: '@my.property.fact',
    views: 'Watch Reel',
    duration: '',
    videoUrl: 'https://otherassets.blob.core.windows.net/mpf/social-media/V1%2040MB%20.mp4',
  },
  {
    id: 'social-eternia-balanced',
    platform: 'instagram',
    badge: 'Reel',
    title:
      'Experience the beauty of balanced living at Eternia. Watch the video to explore a lifestyle powered by: Spacious Homes | 25+ Lifestyle Amenities | 130m Wide Road Access | Green Surroundings',
    handle: '@my.property.fact',
    views: 'Watch Reel',
    duration: '',
    videoUrl: 'https://otherassets.blob.core.windows.net/mpf/social-media/social33.mp4',
  },
  {
    id: 'social-eternia-residences',
    platform: 'instagram',
    badge: 'Reel',
    title:
      'Watch the video before the best units are gone. Eternia Residences brings you open spaces, peaceful living, premium interiors, and everyday convenience : all in one iconic address.',
    handle: '@my.property.fact',
    views: 'Watch Reel',
    duration: '',
    videoUrl: 'https://otherassets.blob.core.windows.net/mpf/social-media/social44.mp4',
  },
  {
    id: 'yt-short-a1b2ctsk6yw',
    platform: 'youtube',
    badge: 'Short',
    title: '3 Important Property Documents to Check Before Buying | MyPropertyFact',
    handle: '@my.propertyfact',
    views: 'Watch Short',
    duration: '1:05',
    youtubeId: 'a1B2Ctsk6Yw',
    image: 'https://i.ytimg.com/vi/a1B2Ctsk6Yw/hq720.jpg',
    fallbackImage: 'https://i.ytimg.com/vi/a1B2Ctsk6Yw/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/a1B2Ctsk6Yw?autoplay=1&playsinline=1&rel=0',
  },
  {
    id: 'yt-short-gcqtbnpgues',
    platform: 'youtube',
    badge: 'Short',
    title: 'Will You Buy Your Dream Home in 2027? | 5 Zodiac Signs | Tarot Reading & Property Predictions',
    handle: '@my.propertyfact',
    views: 'Watch Short',
    duration: '0:44',
    youtubeId: 'GCQTBnPgues',
    image: 'https://i.ytimg.com/vi/GCQTBnPgues/hq720.jpg',
    fallbackImage: 'https://i.ytimg.com/vi/GCQTBnPgues/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/GCQTBnPgues?autoplay=1&playsinline=1&rel=0',
  },
  {
    id: 'yt-short-geoyjhoqn7o',
    platform: 'youtube',
    badge: 'Short',
    title: 'Will You Own a Home in 2026? 4 Zodiac Signs to Watch!',
    handle: '@my.propertyfact',
    views: 'Watch Short',
    duration: '1:04',
    youtubeId: 'GeOyJHoqN7o',
    image: 'https://i.ytimg.com/vi/GeOyJHoqN7o/hq720.jpg',
    fallbackImage: 'https://i.ytimg.com/vi/GeOyJHoqN7o/hqdefault.jpg',
    embedUrl: 'https://www.youtube.com/embed/GeOyJHoqN7o?autoplay=1&playsinline=1&rel=0',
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
    handle: '@my.property.fact',
    embedUrl: 'https://www.instagram.com/reel/DaXEro5gddT/embed/',
  },
  {
    id: 'vaastu-reel-dzy2ifyk2mp',
    reelId: 'DZy2IFyk2Mp',
    image: '/static/vaastu-strip/website-thumbnail-01.webp',
    alt: 'MULANK 1, 2 AUR 5 DHYAN DE!',
    title: 'MULANK 1, 2 AUR 5 DHYAN DE!',
    handle: '@my.property.fact',
    embedUrl: 'https://www.instagram.com/reel/DZy2IFyk2Mp/embed/',
  },
  {
    id: 'vaastu-business-growth',
    reelId: 'DZg62TblKL-',
    image: '/static/vaastu-strip/signal-2026-06-17-173831_003.webp',
    alt: 'BUSINESS GROWTH SECRET TIPS',
    title: 'BUSINESS GROWTH SECRET TIPS',
    handle: '@my.property.fact',
    embedUrl: 'https://www.instagram.com/reel/DZg62TblKL-/embed/',
  },
  {
    id: 'vaastu-simple-solution',
    reelId: 'DY9kSk2THeq',
    image: '/static/vaastu-strip/signal-2026-06-17-173831_002.webp',
    alt: 'AMBANI HOUSE KA SABSE POWERFUL VASTU',
    title: 'AMBANI HOUSE KA SABSE POWERFUL VASTU',
    handle: '@my.property.fact',
    embedUrl: 'https://www.instagram.com/reel/DY9kSk2THeq/embed/',
  },
  {
    id: 'vaastu-ambani-house',
    reelId: 'DZOyVGPiaPw',
    image: '/static/vaastu-strip/signal-2026-06-17-173831_004.webp',
    alt: 'AAPKI KAI PROBLEMS KA EK SIMPLE SOLUTION!',
    title: 'AAPKI KAI PROBLEMS KA EK SIMPLE SOLUTION!',
    handle: '@my.property.fact',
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

export function formatCompactConfigLabel(config, category = '') {
  const raw = String(config || '').trim();
  const fallback = String(category || '').trim() || 'Residential';
  if (!raw) return fallback;

  const bhkNumbers = [];
  const bhkPhraseRegex =
    /(?:^|[\s,(;/|])((?:\d+(?:\.\d+)?)(?:\s*(?:,|&|\/|-|\bto\b|\band\b)\s*\d+(?:\.\d+)?)*)\s*BHK/gi;
  for (const match of raw.matchAll(bhkPhraseRegex)) {
    const nums = match[1].match(/\d+(?:\.\d+)?/g) || [];
    for (const n of nums) bhkNumbers.push(n);
  }
  const uniqueBhks = [...new Set(bhkNumbers)].sort((a, b) => Number(a) - Number(b));

  if (uniqueBhks.length === 1) {
    return `${uniqueBhks[0]} BHK`;
  }
  if (uniqueBhks.length >= 2) {
    return `${uniqueBhks[0]} & ${uniqueBhks[uniqueBhks.length - 1]} BHK`;
  }

  const cleanedSegments = raw
    .split(/[,|/;]+/)
    .map((part) =>
      part
        .replace(
          /[-–—:\s]*\d[\d,.]*(?:\s*(?:-|–|to)\s*\d[\d,.]*)?\s*(?:sq\.?\s*ft\.?|sqft|sq\.?\s*feet|sq\.?\s*yd\.?|sq\.?\s*m\.?|sqm|acres?)\b/gi,
          ''
        )
        .replace(/[-–—:\s]+$/g, '')
        .trim()
    )
    .filter(Boolean);

  const uniqueLabels = [];
  const seen = new Set();
  for (const label of cleanedSegments) {
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueLabels.push(label);
    }
  }

  return uniqueLabels.length > 0 ? uniqueLabels.slice(0, 2).join(', ') : fallback;
}

function getSlug(project) {
  return String(project?.slugURL || project?.slugUrl || project?.slug || '').trim();
}

export function resolveProjectCategoryLabel(project, fallbackLabel = '') {
  const explicit = [
    project?.projectCategoryName,
    project?.projectCategory,
    project?.propertyCategoryName,
    project?.subCategoryName,
  ]
    .map((v) => String(v || '').trim())
    .find((v) => v && v !== '/' && !/^null$/i.test(v));
  if (explicit) return explicit;

  const type = String(project?.propertyTypeName || project?.category || '').toLowerCase();
  const name = String(project?.projectName || project?.title || '').toLowerCase();
  const status = String(
    project?.projectStatusName || project?.projectStatus || project?.status || ''
  ).toLowerCase();
  const blob = `${type} ${name}`;

  if (/luxury|ultra/.test(`${blob} ${status}`)) return 'Luxury Residences';
  if (/plot|land/.test(blob)) return 'Premium Plots';
  if (/commercial|office|retail|sco/.test(blob)) return 'Modern Workspaces';
  if (/ready|completed/.test(status)) return 'Premium Residences';
  if (/under.?construction|new.?launch/.test(status)) return 'Green Community';

  const fallbackClean = String(
    fallbackLabel || project?.propertyTypeName || project?.category || ''
  ).trim();
  const cityClean = formatNoidaExtensionText(
    String(project?.cityName || project?.city || '').trim()
  ).toLowerCase();
  if (fallbackClean && fallbackClean.toLowerCase() !== cityClean) {
    return fallbackClean;
  }
  return 'Premium Residences';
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
  const bannerImage = buildProjectImageUrl(project, {
    preferThumbnail: false,
    fallback: '',
  });
  const city = formatNoidaExtensionText(String(project.cityName || project.city || '').trim());
  const locality = formatNoidaExtensionText(String(project.projectLocality || project.location || '').trim());
  const locationText = [locality, city].filter(Boolean).join(', ') || fallback?.location || 'Delhi NCR';
  const addressText =
    formatNoidaExtensionText(String(project.projectAddress || project.address || '').trim()) ||
    locationText;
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

  const rawConfig = project.projectConfiguration || project.bhk || fallback?.spec1 || category;
  const compactConfig = formatCompactConfigLabel(rawConfig, category);

  const listerName = String(
    project.builderName || project.ownerName || project.postedBy || ''
  )
    .replace(/^by\s+/i, '')
    .trim();

  return {
    id: slug || String(project.id ?? `proj-${index}`),
    slugURL: slug,
    href: slug ? `/mpf/${slug}` : '/mpf/projects',
    title: formatNoidaExtensionText(
      String(project.projectName || project.title || fallback?.title || 'Featured Project').trim()
    ),
    address: addressText,
    developer: listerName ? `By ${listerName}` : fallback?.developer || '',
    type: category,
    category,
    badge,
    badgeTone,
    spec1: compactConfig,
    spec2: resolveProjectCategoryLabel(project, fallback?.spec2),
    pricePrefix: price.prefix,
    priceSuffix: price.suffix,
    price: price.full,
    rawPrice: Number.parseFloat(String(rawPrice).replace(/,/g, '')) || null,
    image,
    bannerImage: bannerImage && bannerImage !== image ? bannerImage : '',
    rera: String(project.reraNo || project.reraNumber || project.rera || '').trim(),
    location: locationText,
    cityName: city,
    builderName: String(project.builderName || '').trim(),
    possession: String(
      project.projectPossession || project.possession || project.possessionDate || fallback?.possession || ''
    ).trim(),
    configuration: formatCompactConfigLabel(
      project.projectConfiguration || project.bhk || fallback?.configuration || category,
      category
    ),
    area: String(project.projectArea || project.area || '').trim(),
    description: String(project.projectDescription || fallback?.description || '').trim(),
  };
}

export function mapTopPickToCard(topPicksRaw = []) {
  const first = Array.isArray(topPicksRaw) ? topPicksRaw[0] : null;
  if (!first || typeof first !== 'object') return TOP_PICK;
  const mapped = mapProjectToCard(first, TOP_PICK, 0);
  const editorial = getTopPickEditorial(mapped.slugURL);
  const usps = Array.isArray(editorial?.usps)
    ? editorial.usps.map((u) => [u.title, u.note].filter(Boolean).join(' '))
    : [];
  const tags = (
    usps.length > 0
      ? [...usps, 'RERA Certified']
      : [
          first.cityName || 'Prime Location',
          first.propertyTypeName || 'Residences',
          mapped.badge || 'RERA Certified',
        ]
  ).filter(Boolean);

  return {
    ...TOP_PICK,
    ...mapped,
    badge: mapped.badge || 'Featured Prestige Pick',
    priceLabel: 'STARTING AT',
    possessionLabel: editorial?.possession || mapped.possession ? 'POSSESSION' : 'STATUS',
    possession: editorial?.possession || mapped.possession || mapped.badge || 'RERA Verified',
    configurationLabel: 'CONFIGURATION',
    tags: tags.slice(0, 4),
  };
}

const DEVELOPER_HEX_NAME_ALIASES = {
  'rainbow housing': ['rainbow infra', 'rainbow'],
  'samindia': ['sam india', 'samindia'],
  'eldeco 7 peaks': ['eldeco'],
  'h&s': ['h & s', 'hs'],
};

function compactBuilderKey(val) {
  return String(val || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');
}

export function mapBuildersToHexes(buildersRes) {
  // Attach real /mpf/developers/[slug] links from the live builders API
  const rawBuilders = Array.isArray(buildersRes)
    ? buildersRes
    : Array.isArray(buildersRes?.builders)
      ? buildersRes.builders
      : Array.isArray(buildersRes?.data)
        ? buildersRes.data
        : [];
  const itemsFromMarquee = buildTopDevelopersMarqueeItems(buildersRes, []);

  const pool = rawBuilders.length > 0
    ? rawBuilders
        .map((b) => ({
          name: String(b?.builderName || b?.name || '').trim(),
          slug: String(b?.slugUrl || b?.slugURL || b?.slug || '').trim(),
        }))
        .filter((b) => b.name && b.slug)
    : itemsFromMarquee
        .map((b) => ({
          name: String(b?.name || '').trim(),
          slug: String(b?.href || '').replace(/^\/(?:mpf\/)?(?:builder|developers)\//, '').trim(),
        }))
        .filter((b) => b.name && b.slug);

  const attachHref = (hex) => {
    const norm = String(hex.name || '').toLowerCase().trim();
    const compact = compactBuilderKey(hex.name);
    const aliases = DEVELOPER_HEX_NAME_ALIASES[norm] || [];

    const match =
      pool.find((b) => b.name.toLowerCase() === norm || compactBuilderKey(b.name) === compact) ||
      pool.find((b) =>
        aliases.some(
          (alias) =>
            b.name.toLowerCase() === alias ||
            compactBuilderKey(b.name) === compactBuilderKey(alias)
        )
      ) ||
      pool.find((b) => {
        const bName = b.name.toLowerCase();
        return bName.includes(norm) || norm.includes(bName);
      }) ||
      pool.find((b) =>
        aliases.some((alias) => b.name.toLowerCase().includes(alias))
      );

    return {
      ...hex,
      href: match?.slug ? `/mpf/developers/${match.slug}` : '/mpf/projects',
    };
  };

  return {
    left: DEVELOPER_HEXES.left.map(attachHref),
    center: DEVELOPER_HEXES.center,
    right: DEVELOPER_HEXES.right.map(attachHref),
  };
}

export function mapCitiesWithCounts(cityList = [], projects = []) {
  const countsByName = new Map();
  const countsById = new Map();
  for (const p of Array.isArray(projects) ? projects : []) {
    if (!p || p.status === false) continue;
    const city = formatNoidaExtensionText(String(p?.cityName || p?.city || '').trim()).toLowerCase();
    if (city) {
      countsByName.set(city, (countsByName.get(city) || 0) + 1);
    }
    const cid = p?.cityId ?? p?.city?.id;
    if (cid != null) {
      countsById.set(String(cid), (countsById.get(String(cid)) || 0) + 1);
    }
  }

  return CITIES.map((fallbackCity) => {
    const match = (Array.isArray(cityList) ? cityList : []).find((c) => {
      const name = formatNoidaExtensionText(String(c?.cityName || c?.name || '').trim()).toLowerCase();
      return name === fallbackCity.name.toLowerCase() || name.includes(fallbackCity.name.toLowerCase());
    });
    const key = formatNoidaExtensionText(String(match?.cityName || fallbackCity.name).trim()).toLowerCase();
    const byName = countsByName.get(key) || 0;
    const byId = match?.id != null ? countsById.get(String(match.id)) || 0 : 0;
    const realCount = Math.max(byName, byId);
    const slug = String(
      match?.slugURL || match?.slugUrl || match?.slug || fallbackCity.name.toLowerCase().replace(/\s+/g, '-')
    ).trim();

    return {
      ...fallbackCity,
      name: formatNoidaExtensionText(match?.cityName || fallbackCity.name),
      count: realCount > 0 ? `${realCount} ${realCount === 1 ? 'Project' : 'Projects'}` : 'Explore Projects',
      slug,
      href: `/mpf/city/${slug}`,
    };
  });
}

export function mapCategoriesWithCounts(projects = []) {
  const active = (Array.isArray(projects) ? projects : []).filter((p) => p && p.status !== false);
  const residentialCount = active.filter((p) => /residential/i.test(String(p.propertyTypeName || ''))).length;
  const commercialCount = active.filter((p) => /commercial/i.test(String(p.propertyTypeName || ''))).length;
  const newLaunchCount = active.filter((p) =>
    /new\s*launch/i.test(String(p.projectStatusName || p.projectStatus || ''))
  ).length;
  const totalCount = active.length;

  const countById = {
    'cat-residential': residentialCount,
    'cat-commercial': commercialCount,
    'cat-plots': newLaunchCount,
    'cat-projects': totalCount,
  };

  return CATEGORIES.map((cat) => {
    const count = countById[cat.id] || 0;
    return {
      ...cat,
      count: count > 0 ? `${count} Projects` : cat.count,
    };
  });
}

const DELHI_NCR_CITY_NAMES = [
  'Delhi',
  'Noida',
  'Gurugram',
  'Faridabad',
  'Ghaziabad',
  'Greater Noida',
  'Noida Extension',
  'Sonipat',
];
const COMMERCIAL_HIDDEN_CITIES = [
  'Agra', 'Bareilly', 'Chennai', 'Dehradun', 'Kochi',
  'Thiruvananthapuram', 'Vrindavan', 'Sonipat', 'Panipat', 'Karnal', 'Meerut',
];
const APARTMENTS_HIDDEN_CITIES = ['Karnal'];
const UAE_CITIES_SET = new Set([
  'dubai', 'abu dhabi', 'sharjah', 'ajman', 'ras al khaimah', 'fujairah', 'umm al quwain', 'uae', 'united arab emirates',
]);

function isIndiaCityRow(city) {
  const name = String(city?.cityName || '').trim().toLowerCase();
  const country = String(city?.countryName || '').trim().toLowerCase();
  if (country && country !== 'india') return false;
  return !UAE_CITIES_SET.has(name);
}

function directoryCityFilterKey(cityName) {
  const norm = String(cityName || '').trim().toLowerCase();
  if (norm === 'noida' || norm === 'greater noida' || norm === 'noida extension') {
    return 'Noida & Gr. Noida';
  }
  return formatNoidaExtensionText(cityName);
}

export function resolveMpfDirectoryHref(label, href) {
  const rawHref = String(href || '').trim();
  if (rawHref.startsWith('/mpf/')) return rawHref;

  const text = String(label || '').trim();
  const match = text.match(/^(Apartments|New Projects|Commercial Property|Flats)\s+in\s+(.+)$/i);
  if (match) {
    const kind = match[1].toLowerCase();
    const city = formatNoidaExtensionText(match[2].trim());
    const category = kind.includes('commercial')
      ? 'commercial'
      : kind.includes('new')
        ? 'new-launch'
        : 'residential';
    return `/mpf/projects?category=${category}&city=${encodeURIComponent(city)}`;
  }

  return '/mpf/projects';
}

export function mapDirectoryData(cityList = [], projects = []) {
  const safeCities = Array.isArray(cityList) ? cityList : [];
  const safeProjects = Array.isArray(projects) ? projects : [];
  if (!safeCities.length) return DIRECTORY_ROWS;

  const hasProjects = safeProjects.length > 0;
  const sortByNcr = (list) => {
    const priority = new Set(DELHI_NCR_CITY_NAMES.map((n) => n.toLowerCase()));
    return [...list].sort((a, b) => {
      const aN = String(a.cityName || '').trim();
      const bN = String(b.cityName || '').trim();
      const aP = priority.has(aN.toLowerCase());
      const bP = priority.has(bN.toLowerCase());
      if (aP && !bP) return -1;
      if (!aP && bP) return 1;
      return aN.localeCompare(bN);
    });
  };

  const buildRow = (id, title, prefix, hubPrefix, fallbackHidden, mpfCategory) => {
    const cities = sortByNcr(
      safeCities.filter((c) => {
        if (!c?.cityName || !c?.slugURL || !isIndiaCityRow(c)) return false;
        if (!hasProjects) return !fallbackHidden.includes(c.cityName);
        const hubProjects = getHubListingProjects({
          slug: `${hubPrefix}${c.slugURL}`,
          projects: safeProjects,
          cityList: safeCities,
        });
        return !hubProjects || hubProjects.length > 0;
      })
    );
    const links = cities.map((c) => {
      const formattedName = formatNoidaExtensionText(c.cityName);
      return {
        label: `${prefix}${formattedName}`,
        href: `/mpf/projects?category=${mpfCategory}&city=${encodeURIComponent(formattedName)}`,
        city: directoryCityFilterKey(formattedName),
      };
    });
    return {
      id,
      title,
      count: `${links.length} ${links.length === 1 ? 'active market' : 'active markets'}`,
      links,
    };
  };

  return [
    buildRow('apartments', 'Apartments in India', 'Apartments in ', 'apartments-in-', APARTMENTS_HIDDEN_CITIES, 'residential'),
    buildRow('new-projects', 'New Projects in India', 'New Projects in ', 'new-projects-in-', ['Agra'], 'new-launch'),
    buildRow('commercial-property', 'Commercial Property in India', 'Commercial Property in ', 'commercial-property-in-', COMMERCIAL_HIDDEN_CITIES, 'commercial'),
    buildRow('flats', 'Flats in India', 'Flats in ', 'flats-in-', [], 'residential'),
  ].filter((row) => row.links.length > 0);
}

export function mapEstimateChips(cityList = [], projects = []) {
  const active = (Array.isArray(projects) ? projects : []).filter((p) => p && p.status !== false);
  const featuredCities = ['Gurugram', 'Noida', 'Greater Noida', 'Delhi'];

  const parseCr = (raw) => {
    const cleaned = String(raw || '').replace(/,/g, '').trim();
    const num = Number.parseFloat(cleaned);
    return Number.isFinite(num) && num > 0 ? num : null;
  };

  const formatCr = (num) => {
    if (!Number.isFinite(num) || num <= 0) return 'On request';
    if (num < 1) return `₹${Math.round(num * 100)}L`;
    return `₹${num.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} Cr`;
  };

  return featuredCities
    .map((targetCity) => {
      const inCity = active.filter(
        (p) => String(p.cityName || '').trim().toLowerCase() === targetCity.toLowerCase()
      );
      if (!inCity.length) return null;
      const prices = inCity.map((p) => parseCr(p.projectPrice)).filter((n) => n !== null);
      const minCr = prices.length ? Math.min(...prices) : null;
      const maxCr = prices.length ? Math.max(...prices) : null;
      const sqftNums = inCity
        .map((p) => {
          const v = Number.parseFloat(String(p.pricePerSqft || p.pricePerSqFt || '').replace(/[^0-9.]/g, ''));
          return Number.isFinite(v) && v > 0 ? Math.round(v) : null;
        })
        .filter((n) => n !== null);

      const cityObj = (Array.isArray(cityList) ? cityList : []).find(
        (c) => String(c?.cityName || '').trim().toLowerCase() === targetCity.toLowerCase()
      );
      const slug = cityObj?.slugURL || targetCity.toLowerCase().replace(/\s+/g, '-');

      return {
        label: targetCity,
        type: `${inCity.length} ${inCity.length === 1 ? 'Project' : 'Projects'}`,
        range:
          sqftNums.length > 0
            ? `₹${Math.min(...sqftNums).toLocaleString('en-IN')} – ₹${Math.max(...sqftNums).toLocaleString('en-IN')} / sq. ft.`
            : `${inCity.length} RERA-Verified Listings`,
        avgTicket:
          minCr !== null && maxCr !== null
            ? minCr === maxCr
              ? formatCr(minCr)
              : `${formatCr(minCr)} – ${formatCr(maxCr)}`
            : 'Price on Request',
        yoy: `${inCity.filter((p) => /new\s*launch/i.test(String(p.projectStatusName || ''))).length || inCity.length} Active`,
        source: `MyPropertyFact Live Catalog (${targetCity})`,
        href: `/mpf/city/${slug}`,
      };
    })
    .filter(Boolean);
}

export function computeHeroAvailableSubtypes(allProjects = []) {
  const residential = new Set();
  const commercial = new Set();
  const newLaunch = new Set();
  const plots = new Set();

  const list = Array.isArray(allProjects) ? allProjects : [];
  for (const project of list) {
    if (!project || project.status === false) continue;
    const config = String(project?.projectConfiguration || project?.bhk || '');
    if (!config) continue;

    const isComm = /commercial/i.test(String(project?.propertyTypeName || ''));
    const isNewLaunch = /new\s*launch|pre\s*launch/i.test(
      String(project?.projectStatusName || project?.projectStatus || '')
    );

    const matched = [];
    if (!isComm) {
      if (/\d+\s*bhk/i.test(config)) {
        residential.add('flat');
        matched.push('flat');
      }
      if (/\bbuilder\s*floor\b/i.test(config)) {
        residential.add('builder-floor');
        matched.push('builder-floor');
      }
      if (/\bvilla\b|\bindependent\s*house\b/i.test(config)) {
        residential.add('villa');
        matched.push('villa');
      }
      if (/\bserviced\b/i.test(config)) {
        residential.add('serviced');
        matched.push('serviced');
      }
      if (/\brk\b|\bstudio\b/i.test(config)) {
        residential.add('1 rk');
        matched.push('1 rk');
      }
      if (/\bfarm\s*house\b/i.test(config)) {
        residential.add('farm-house');
        matched.push('farm-house');
      }
    }

    if (/\bsco\s*plots?\b/i.test(config)) {
      commercial.add('sco plots');
      plots.add('sco plots');
      matched.push('sco plots');
    } else if (/\bplot(s)?\b|\bland\b/i.test(config)) {
      residential.add('plots');
      plots.add('plots');
      matched.push('plots');
    }

    if (/\boffices?\b/i.test(config)) {
      commercial.add('office');
      matched.push('office');
    }
    if (/\bshops?\b|\bretail\b/i.test(config)) {
      commercial.add('shops');
      matched.push('shops');
    }
    if (/\bshowrooms?\b/i.test(config)) {
      commercial.add('showroom');
      matched.push('showroom');
    }
    if (/\bfood\s*courts?\b/i.test(config)) {
      commercial.add('food court');
      matched.push('food court');
    }
    if (/\bkiosks?\b/i.test(config)) {
      commercial.add('kiosk');
      matched.push('kiosk');
    }
    if (/\brestaurants?\b/i.test(config)) {
      commercial.add('restaurant');
      matched.push('restaurant');
    }

    if (isNewLaunch) {
      matched.forEach((k) => newLaunch.add(k));
    }
  }

  return {
    residential: [...residential],
    commercial: [...commercial],
    newLaunch: [...newLaunch],
    plots: [...plots],
  };
}

export function mapHeroFilters(cityList = [], projectTypes = []) {
  const locations = [
    'All Locations',
    ...(Array.isArray(cityList) ? cityList : [])
      .map((c) => formatNoidaExtensionText(String(c?.cityName || '').trim()))
      .filter(Boolean),
  ];
  const uniqueLocations = [...new Set(locations)];

  const types = [
    'All Types',
    ...(Array.isArray(projectTypes) ? projectTypes : [])
      .map((t) => String(t?.projectTypeName || t?.name || '').trim())
      .filter(Boolean),
  ];
  const uniqueTypes = [...new Set(types)];

  return {
    locations: uniqueLocations,
    propertyTypes: uniqueTypes,
  };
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

export function mapProjectToListingItem(project, index = 0) {
  const card = mapProjectToCard(project, null, index);
  if (!card) return null;
  const item = {
    ...card,
    rawConfig: String(project?.projectConfiguration || project?.bhk || '').trim(),
    rawStatus: String(project?.projectStatusName || project?.projectStatus || '').trim(),
    propertyTypeName: String(project?.propertyTypeName || card.category || '').trim(),
    projectLocality: formatNoidaExtensionText(
      String(project?.projectLocality || project?.location || '').trim()
    ),
    projectAddress: formatNoidaExtensionText(
      String(project?.projectAddress || project?.address || '').trim()
    ),
    stateName: String(project?.stateName || project?.state || '').trim(),
    projectPrice: project?.projectPrice ?? project?.price ?? null,
    createdAt: project?.createdAt || project?.updatedAt || '',
  };
  if (Array.isArray(project?.locationBenefits)) {
    item.locationBenefits = project.locationBenefits;
  }
  if (Array.isArray(project?.galleryImageNames)) {
    item.galleryImageNames = project.galleryImageNames;
  }
  const rera = String(project?.reraNo || project?.reraNumber || card.rera || '').trim();
  if (rera) {
    item.rera = rera;
  }
  return item;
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
  projectTypes = [],
  testimonialsRaw = [],
  homeBlogs = [],
}) {
  const exploreRaw = [...residentialProjects, ...commercialProjects];
  const heroFilters = mapHeroFilters(cityList, projectTypes);
  return {
    topPick: mapTopPickToCard(topPicksRaw),
    developerHexes: mapBuildersToHexes(buildersRes),
    newLaunches: mapProjectList(recommendedProperties, NEW_LAUNCHES),
    popularProjects: mapProjectList(recommendedProjects, POPULAR_PROJECTS),
    exploreProjects: mapProjectList(exploreRaw, EXPLORE_PROJECTS),
    categories: mapCategoriesWithCounts(allProjects),
    cities: mapCitiesWithCounts(cityList, allProjects),
    directoryRows: mapDirectoryData(cityList, allProjects),
    estimateChips: mapEstimateChips(cityList, allProjects),
    heroLocations: heroFilters.locations,
    heroPropertyTypes: heroFilters.propertyTypes,
    heroAvailableSubtypes: computeHeroAvailableSubtypes(allProjects),
    testimonials: mapTestimonials(testimonialsRaw),
    socialFeeds: mapSocialFeeds(),
    vaastuVideos: mapVaastuVideos(),
    blogs: Array.isArray(homeBlogs) ? homeBlogs : [],
  };
}
