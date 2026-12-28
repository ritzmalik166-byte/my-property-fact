export const aboutAsset = (filename) => `/figma-implementation/assets/about/${filename}`;

export const ABOUT_HERO_CARDS = [
  {
    id: 'verified-projects',
    label: 'Verified Projects',
    image: aboutAsset('hero-card-verified.png'),
    variant: 'tall',
  },
  {
    id: 'cities-covered',
    label: '35+ Cities Covered',
    image: aboutAsset('hero-card-cities.png'),
    variant: 'compact',
  },
  {
    id: 'on-ground-research',
    label: 'On-Ground Research',
    image: aboutAsset('hero-card-research.png'),
    variant: 'tall',
  },
  {
    id: 'builders-network',
    label: '662+ Builders',
    image: aboutAsset('hero-card-builders.png'),
    variant: 'compact',
  },
];

export const ABOUT_KPI_STATS = [
  {
    id: 'cities',
    badge: 'PAN-INDIA',
    value: '35+',
    title: 'Cities',
    subtitle: 'Cities covered',
    icon: aboutAsset('stat-cities.svg'),
    featured: true,
  },
  {
    id: 'builders',
    badge: 'VERIFIED',
    value: '662+',
    title: 'Builders',
    subtitle: 'Verified builders',
    icon: aboutAsset('stat-builders.svg'),
    featured: false,
  },
  {
    id: 'projects',
    badge: 'RERA CHECKED',
    value: '2,173+',
    title: 'Projects',
    subtitle: 'Listed projects',
    icon: aboutAsset('stat-projects.svg'),
    featured: false,
  },
  {
    id: 'units',
    badge: 'INVENTORY',
    value: '10,030+',
    title: 'Units',
    subtitle: 'Property units',
    icon: aboutAsset('stat-units.svg'),
    featured: false,
  },
];

export const ABOUT_PODCAST_VIDEOS = [
  {
    id: 'yt-podcast-default',
    youtubeId: 'jKLAEVW-PGo',
    title:
      'The insights of Real Estate | Podcast with Ritesh Malik | Featuring Harmit Chawla | BTB | MPF | My Property Fact',
    channel: 'My Property Fact',
    meta: 'Beyond The Blueprints • Featured Podcast',
    duration: 'Podcast',
    thumbnail: '/about/podcasts/default.jpg',
    avatar: aboutAsset('video-channel-avatar.png'),
    watchUrl: 'https://www.youtube.com/watch?v=jKLAEVW-PGo',
    embedUrl:
      'https://www.youtube.com/embed/jKLAEVW-PGo?autoplay=1&playsinline=1&rel=0',
  },
  {
    id: 'yt-podcast-1',
    youtubeId: 'KdiOxsIj8lc',
    title:
      'The Power Of Branding | Podcast with Sonali Bhadauria | Featuring Suneet Singh | BTB | MPF | My Property Fact',
    channel: 'My Property Fact',
    meta: 'Beyond The Blueprints • Episode',
    duration: 'Podcast',
    thumbnail: '/about/podcasts/pd1.jpg',
    avatar: aboutAsset('video-channel-avatar.png'),
    watchUrl: 'https://www.youtube.com/watch?v=KdiOxsIj8lc',
    embedUrl:
      'https://www.youtube.com/embed/KdiOxsIj8lc?autoplay=1&playsinline=1&rel=0',
  },
  {
    id: 'yt-podcast-2',
    youtubeId: '7z2-277kK7w',
    title:
      'Indian Real Estate | Breaking Stereotypes ft. Dr Benu Sehgal | Beyond The Blueprints | My Property Fact',
    channel: 'My Property Fact',
    meta: 'Beyond The Blueprints • Episode',
    duration: 'Podcast',
    thumbnail: '/about/podcasts/pd2.jpg',
    avatar: aboutAsset('video-channel-avatar.png'),
    watchUrl: 'https://www.youtube.com/watch?v=7z2-277kK7w',
    embedUrl:
      'https://www.youtube.com/embed/7z2-277kK7w?autoplay=1&playsinline=1&rel=0',
  },
  {
    id: 'yt-podcast-3',
    youtubeId: 'vAUTVfKpWW4',
    title:
      'Breaking Barriers in Real Estate | Ms. Noorjahan Saund | Beyond the Blueprints: Her Edition | My Property Fact',
    channel: 'My Property Fact',
    meta: 'Beyond The Blueprints • Her Edition',
    duration: 'Podcast',
    thumbnail: '/about/podcasts/pd3.jpg',
    avatar: aboutAsset('video-channel-avatar.png'),
    watchUrl: 'https://www.youtube.com/watch?v=vAUTVfKpWW4',
    embedUrl:
      'https://www.youtube.com/embed/vAUTVfKpWW4?autoplay=1&playsinline=1&rel=0',
  },
  {
    id: 'yt-podcast-4',
    youtubeId: 'VpgMlo7dz1I',
    title:
      'Mastering Sales Strategy in Real Estate: Insider Journey with Mr. Naveen Bagga | Beyond the Blueprints | My Property Fact',
    channel: 'My Property Fact',
    meta: 'Beyond The Blueprints • Episode',
    duration: 'Podcast',
    thumbnail: '/about/podcasts/pd4.jpg',
    avatar: aboutAsset('video-channel-avatar.png'),
    watchUrl: 'https://www.youtube.com/watch?v=VpgMlo7dz1I',
    embedUrl:
      'https://www.youtube.com/embed/VpgMlo7dz1I?autoplay=1&playsinline=1&rel=0',
  },
  {
    id: 'yt-podcast-5',
    youtubeId: 'ToAkzbKIrjU',
    title:
      'Beyond the Blueprint | Real Estate, Regional Rise: Harinder Dhillon on Future of Indian Property | My Property Fact',
    channel: 'My Property Fact',
    meta: 'Beyond The Blueprints • Episode',
    duration: 'Podcast',
    thumbnail: '/about/podcasts/pd5.jpg',
    avatar: aboutAsset('video-channel-avatar.png'),
    watchUrl: 'https://www.youtube.com/watch?v=ToAkzbKIrjU',
    embedUrl:
      'https://www.youtube.com/embed/ToAkzbKIrjU?autoplay=1&playsinline=1&rel=0',
  },
  {
    id: 'yt-podcast-6',
    youtubeId: 'AeAJ_x8ljtU',
    title:
      'Beyond the Blueprints | Mayank Jain on Luxury, Leadership & Brand Loyalty in Indian Real Estate | My Property Fact',
    channel: 'My Property Fact',
    meta: 'Beyond The Blueprints • Episode',
    duration: 'Podcast',
    thumbnail: '/about/podcasts/pd6.jpg',
    avatar: aboutAsset('video-channel-avatar.png'),
    watchUrl: 'https://www.youtube.com/watch?v=AeAJ_x8ljtU',
    embedUrl:
      'https://www.youtube.com/embed/AeAJ_x8ljtU?autoplay=1&playsinline=1&rel=0',
  },
  {
    id: 'yt-podcast-7',
    youtubeId: 'ua7ylOB_eRI',
    title:
      'Beyond the Blueprint | 25 Years, Talent & Real Estate Unlocked ft. Bhupesh Nagarkoti | My Property Fact',
    channel: 'My Property Fact',
    meta: 'Beyond The Blueprints • Episode',
    duration: 'Podcast',
    thumbnail: '/about/podcasts/pd7.jpg',
    avatar: aboutAsset('video-channel-avatar.png'),
    watchUrl: 'https://www.youtube.com/watch?v=ua7ylOB_eRI',
    embedUrl:
      'https://www.youtube.com/embed/ua7ylOB_eRI?autoplay=1&playsinline=1&rel=0',
  },
  {
    id: 'yt-podcast-8',
    youtubeId: '7AkbiH3YPh4',
    title:
      'Beyond the Blueprint | From “Greedy for Experience” to 600% Growth Rakhi Sharma’s Marketing Playbook | My Property Fact',
    channel: 'My Property Fact',
    meta: 'Beyond The Blueprints • Episode',
    duration: 'Podcast',
    thumbnail: '/about/podcasts/pd8.jpg',
    avatar: aboutAsset('video-channel-avatar.png'),
    watchUrl: 'https://www.youtube.com/watch?v=7AkbiH3YPh4',
    embedUrl:
      'https://www.youtube.com/embed/7AkbiH3YPh4?autoplay=1&playsinline=1&rel=0',
  },
  {
    id: 'yt-podcast-9',
    youtubeId: 'GT8UyKTYx3s',
    title:
      'The Beginning of Beyond The Blueprints | Podcast with Sonali Bhadauria | Featuring Ritesh Malik | My Property Fact',
    channel: 'My Property Fact',
    meta: 'Beyond The Blueprints • Episode',
    duration: 'Podcast',
    thumbnail: '/about/podcasts/pd9.jpg',
    avatar: aboutAsset('video-channel-avatar.png'),
    watchUrl: 'https://www.youtube.com/watch?v=GT8UyKTYx3s',
    embedUrl:
      'https://www.youtube.com/embed/GT8UyKTYx3s?autoplay=1&playsinline=1&rel=0',
  },
];

export const ABOUT_FEATURED_VIDEO = ABOUT_PODCAST_VIDEOS[0];

export const ABOUT_UP_NEXT_VIDEOS = ABOUT_PODCAST_VIDEOS.slice(1);

export const ABOUT_PILLARS = [
  {
    id: 'buyer-first',
    title: 'Buyer-First Platform',
    description:
      'Every feature is designed to help buyers make informed decisions - not just browse listings.',
    icon: aboutAsset('why-mpf-buyer-first.svg'),
  },
  {
    id: 'verified-insights',
    title: 'Verified Market Insights',
    description:
      'Access trusted data, on-ground research, and expert analysis to stay ahead of the market.',
    icon: aboutAsset('why-mpf-verified.svg'),
  },
  {
    id: 'right-audience',
    title: 'Reach the Right Audience',
    description:
      'Generate quality enquiries by connecting your projects with genuine buyers and investors.',
    icon: aboutAsset('why-mpf-audience.svg'),
  },
  {
    id: 'smart-tool',
    title: 'Smart Property Tool',
    description:
      'From EMI calculators to stamp duty estimates, our tools simplify planning and help you budget with confidence.',
    icon: aboutAsset('why-mpf-tools.svg'),
  },
  {
    id: 'locate-score',
    title: 'LOCATE Score',
    description:
      'Compare neighbourhoods based on connectivity, amenities, infrastructure, demand, and future growth - all in one score.',
    icon: aboutAsset('why-mpf-locate.svg'),
  },
];

export const ABOUT_JOURNEY_MILESTONES = [
  {
    step: 1,
    year: '2016',
    title: 'Foundation of Buyer-First Advisory',
    description:
      'Started with a clear mission to eliminate misinformation and bring verified project checks to homebuyers across NCR.',
    image: aboutAsset('hero-card-verified.png'),
  },
  {
    step: 2,
    year: '2017',
    title: 'RERA Alignment & Compliance Framework',
    description:
      'Introduced structured RERA registration tracking, approval checklists, and transparent developer credential verification.',
    image: aboutAsset('hero-card-cities.png'),
  },
  {
    step: 3,
    year: '2018',
    title: 'On-Ground Site Research Team',
    description:
      'Built dedicated regional inspection teams to verify construction progress, connectivity claims, and neighbourhood infrastructure.',
    image: aboutAsset('hero-card-research.png'),
  },
  {
    step: 4,
    year: '2019',
    title: 'Interactive Planning & Cost Calculators',
    description:
      'Launched home loan EMI, carpet area efficiency, and stamp duty estimators so buyers could budget total ownership costs clearly.',
    image: aboutAsset('guesswork-street.png'),
  },
  {
    step: 5,
    year: '2020',
    title: 'Digital Walkthroughs & Remote Discovery',
    description:
      'Enabled remote property evaluation through curated walkthroughs, verified floor plans, and advisor-led virtual consultations.',
    image: aboutAsset('hero-card-builders.png'),
  },
  {
    step: 6,
    year: '2021',
    title: 'Multi-City NCR & North India Expansion',
    description:
      'Expanded verified residential and commercial project coverage across Gurugram, Noida, Greater Noida, Faridabad, and Ghaziabad.',
    image: aboutAsset('commitment-building.png'),
  },
  {
    step: 7,
    year: '2022',
    title: 'Builder Trust Index & Past Delivery Audits',
    description:
      'Added historical delivery timelines and track-record audits across 350+ established and emerging real estate developers.',
    image: aboutAsset('hero-card-verified.png'),
  },
  {
    step: 8,
    year: '2023',
    title: 'Launch of Proprietary LOCATE Score',
    description:
      'Introduced our multi-factor neighbourhood intelligence model scoring connectivity, social infrastructure, demand, and growth.',
    image: aboutAsset('hero-card-cities.png'),
  },
  {
    step: 9,
    year: '2024',
    title: '35+ Cities & Investor Education Hub',
    description:
      'Scaled coverage to 35+ cities alongside podcasts, regulatory explainers, and data-backed market reports for families and investors.',
    image: aboutAsset('why-trust-portrait.png'),
  },
  {
    step: 10,
    year: '2025',
    title: 'Intelligent Property Recommendations',
    description:
      'Expanded our network while introducing intelligent property recommendations powered by market insights and customer preferences.',
    image: aboutAsset('journey-2025.png'),
  },
  {
    step: 11,
    year: '2026',
    title: '10,030+ Units & Pan-India Intelligence',
    description:
      'Connecting buyers across 2,173+ listed projects and 662+ verified builders with transparent real estate intelligence end to end.',
    image: aboutAsset('hero-card-research.png'),
  },
];
