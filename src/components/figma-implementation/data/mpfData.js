const ASSET_BASE = '/figma-implementation/assets';

export const asset = (filename) => `${ASSET_BASE}/${filename}`;

/**
 * Navigation items keep the exact Figma labels while connecting
 * cleanly to existing Next.js site routes and MPF section anchors.
 */
export const NAV_LINKS = [
  { label: 'Home', href: '/mpf', active: true },
  { label: 'About Us', href: '/mpf/about' },
  { label: 'Builders', href: '#builders', megaMenu: 'builder' },
  { label: 'Cities', href: '#cities', megaMenu: 'city' },
  { label: 'Blog', href: '/mpf/blog' },
  { label: 'Contact', href: '/mpf/contact' },
];

export const HERO_TABS = [
  { id: 'residential', label: 'RESIDENTIAL', filter: 'Residential', category: 'residential' },
  { id: 'commercial', label: 'COMMERCIAL', filter: 'Commercial', category: 'commercial' },
  { id: 'new-launch', label: 'NEW LAUNCH', filter: 'All', category: 'new-launch' },
  { id: 'plots', label: 'PLOTS/LAND', filter: 'All', category: 'residential' },
];

export const HERO_RESIDENTIAL_SUBTYPES = [
  { value: 'flat', label: 'Flat/Apartment', hint: 'BHK homes' },
  { value: 'builder-floor', label: 'Builder Floor', hint: 'Low-rise floors' },
  { value: 'villa', label: 'Independent House/Villa', hint: 'Private homes' },
  { value: 'plots', label: 'Residential Land', hint: 'Plots & land' },
  { value: 'serviced', label: 'Serviced Apartments', hint: 'Fully serviced' },
  { value: '1 rk', label: '1 RK/Studio Apartment', hint: 'Compact living' },
  { value: 'other', label: 'Other', hint: 'Other types' },
  { value: 'farm-house', label: 'Farm House', hint: 'Farm living' },
];

export const HERO_COMMERCIAL_SUBTYPES = [
  { value: 'office', label: 'Office', hint: 'Workspaces' },
  { value: 'shops', label: 'Shops', hint: 'Retail units' },
  { value: 'showroom', label: 'Showroom', hint: 'Display spaces' },
  { value: 'food court', label: 'Food Court', hint: 'Food spaces' },
  { value: 'kiosk', label: 'Kiosk', hint: 'Compact retail' },
  { value: 'restaurant', label: 'Restaurant', hint: 'Dining spaces' },
  { value: 'sco plots', label: 'SCO Plots', hint: 'Shop-cum-office' },
];

export const HERO_LOCATIONS = ['All Locations', 'Noida', 'Greater Noida', 'Gurugram', 'Delhi', 'Faridabad', 'Ghaziabad'];
export const HERO_PROPERTY_TYPES = ['All Types', 'Residential', 'Commercial', 'New Launch', 'Plots'];
export const HERO_BUDGETS = ['All Budgets', 'Under ₹50 L', '₹50L – ₹1 Cr', '₹1 Cr – ₹2.5 Cr', '₹2.5 Cr – ₹5 Cr', '₹5 Cr+'];

export const TOP_PICK = {
  id: 'eldeco-7-peaks-hero',
  badge: 'Featured Prestige Pick',
  location: 'Sector Omicron 1A, Gr. Noida',
  title: 'Eldeco 7 Peaks Residences',
  developer: 'By Eldeco Group',
  priceLabel: 'STARTING AT',
  price: 'On Request',
  possessionLabel: 'POSSESSION',
  possession: 'On Request',
  configurationLabel: 'CONFIGURATION',
  configuration: 'Residential',
  tags: ['RERA Certified', 'Verified Listing'],
  image: asset('b3add1eb755cfefb.png'),
  rera: '',
  area: '',
  description: '',
};

// 9 left + 9 right developer honeycomb hexes (exactly matching steps/296/output.txt layout)
export const DEVELOPER_HEXES = {
  left: [
    // Row 0 (top): Eldeco | Prateek Group | H&S
    { name: 'GyGy', image: asset('gygy.jpg'), col: 0, row: 0 },
    { name: 'Arihant Group', image: asset('dabe929343c75277.png'), col: 0, row: 1, staggered: true },
    { name: 'Rainbow Housing', image: asset('59dbe7676f7ce2a0.png'), col: 0, row: 2 },
    { name: 'Prateek Group', image: asset('3777678d8040b0cc.png'), col: 1, row: 0 },
    { name: 'Eros Group', image: asset('935944e729f21d2a.png'), col: 1, row: 1, staggered: true },
    { name: 'Oberoi Realty', image: asset('f18ac0aaccb37555.png'), col: 1, row: 2 },
    { name: 'H&S', image: asset('777196047a37e551.png'), col: 2, row: 0 },
    { name: 'Fairfox', image: asset('729eff82c9bf7463.png'), col: 2, row: 1, staggered: true },
    { name: 'Experion', image: asset('5259b661f13e97b6.png'), col: 2, row: 2 },
  ],
  center: {
    name: 'My Property Fact',
    logo: asset('d3e523ead9464449.png'),
    hexBg: asset('ba37e63f1b8865aa.svg'),
  },
  right: [
    { name: 'Eldeco', image: asset('c5ed87e221a91f0c.png'), col: 0, row: 0 },
    { name: 'M3M', image: asset('e14d3e95be47a311.png'), col: 0, row: 1, staggered: true },
    { name: 'VVIP', image: asset('74896e7748b05265.png'), col: 0, row: 2 },
    { name: 'Sikka', image: asset('110e764378842d29.png'), col: 1, row: 0 },
    { name: 'Samindia', image: asset('samindia.jpg'), col: 1, row: 1, staggered: true },
    { name: 'Eldeco 7 Peaks', image: asset('943e61837f4a02d5.png'), col: 1, row: 2 },
    { name: 'Gaurs', image: asset('5593a1acb362d744.png'), col: 2, row: 0 },
    { name: 'Exotica', image: asset('2355fe92b0d29414.png'), col: 2, row: 1, staggered: true },
    { name: 'ACE Group', image: asset('a46444cde9ba3ab0.png'), col: 2, row: 2 },
  ],
};

export const NEW_LAUNCHES = [
  {
    id: 'omaxe-state-dwarka',
    title: 'The Omaxe State, Sector 19B Dwarka',
    developer: 'By Omaxe',
    type: 'Commercial',
    badge: 'New Launch',
    spec1: 'Shop',
    spec2: 'Modern Workspace',
    pricePrefix: 'Rs. 66L*',
    priceSuffix: 'onwards',
    rating: '4.9',
    ratingOut: '/5.0',
    image: asset('b3b0a22bcf5e0a04.png'),
    rera: 'DLRERA2024P0003',
    location: 'Sector 19B, Dwarka, New Delhi',
  },
  {
    id: 'migsun-rohini-central',
    title: 'Migsun Rohini Central, Sector 22 Rohini',
    developer: 'By Migsun',
    type: 'Commercial',
    badge: 'New Launch',
    spec1: 'Shop',
    spec2: 'Modern Workspace',
    pricePrefix: 'Rs. 45L*',
    priceSuffix: 'onwards',
    rating: '4.9',
    ratingOut: '/5.0',
    image: asset('b787652a40e6b4c2.png'),
    rera: 'DLRERA2024P0008',
    location: 'Sector 22, Rohini, New Delhi',
  },
  {
    id: 'trehan-iris-broadway',
    title: 'Trehan Iris Broadway Greno West',
    developer: 'By Trehan',
    type: 'Commercial',
    badge: 'New Launch',
    spec1: 'Shop',
    spec2: 'Modern Workspace',
    pricePrefix: 'Rs. 70L*',
    priceSuffix: 'onwards',
    rating: '4.9',
    ratingOut: '/5.0',
    image: asset('dfd9e45927f832b8.png'),
    rera: 'UPRERAPRJ673812',
    location: 'Greater Noida West',
  },
];

export const CATEGORIES = [
  {
    id: 'cat-residential',
    title: 'Residential',
    subtitle: 'Apartments, flats and villas from trusted developers.',
    count: 'Residential Projects',
    image: asset('011bdee130f6664e.png'),
    filterValue: 'Residential',
    href: '/mpf/projects/residential',
  },
  {
    id: 'cat-commercial',
    title: 'Commercial',
    subtitle: 'Offices, retail shops and high-street spaces to invest in.',
    count: 'Commercial Projects',
    image: asset('b787652a40e6b4c2.png'),
    filterValue: 'Commercial',
    href: '/mpf/projects/commercial',
  },
  {
    id: 'cat-plots',
    title: 'New Launches',
    subtitle: 'Discover newly launched projects from leading developers.',
    count: 'New Launch Projects',
    image: asset('ee771cdfd7a65e6e.png'),
    filterValue: 'All',
    href: '/mpf/projects/new-launch',
  },
  {
    id: 'cat-projects',
    title: 'Projects',
    subtitle: 'Browse every verified project, from new launches to ready to move.',
    count: 'All Verified Projects',
    image: asset('aae195e75f069c50.png'),
    filterValue: 'All',
    href: '/mpf/projects',
  },
];

export const POPULAR_PROJECTS = [
  {
    id: 'ap-wonder-rohini',
    title: 'AP Wonder, Sector 5, Rohini',
    developer: 'By APP Group',
    type: 'Commercial',
    badge: 'Ready To Move',
    spec1: '4 BHK Apartments',
    spec2: 'Modern Workspace',
    pricePrefix: 'Rs. 3 Cr*',
    priceSuffix: 'onwards',
    rating: '4.9',
    ratingOut: '/5.0',
    image: asset('49515a88c4c1425e.png'),
    rera: 'DLRERA2023P0014',
    location: 'Sector 5, Rohini, New Delhi',
  },
  {
    id: 'godrej-prima-okhla',
    title: 'Godrej Prima, Okhla Phase 1',
    developer: 'By Godrej Properties',
    type: 'Residential',
    badge: 'Ready To Move',
    spec1: '1 & 4 BHK Apartments',
    spec2: 'Premium Residences',
    pricePrefix: 'Rs. 1.93 Cr*',
    priceSuffix: 'onwards',
    rating: '4.9',
    ratingOut: '/5.0',
    image: asset('a5ea1663a3268210.png'),
    rera: 'DLRERA2022P0019',
    location: 'Okhla Phase 1, New Delhi',
  },
  {
    id: 'dlf-one-midtown',
    title: 'DLF One Midtown, Moti Nagar',
    developer: 'By DLF Builder',
    type: 'Residential',
    badge: 'Ready To Move',
    spec1: '2 & 4 BHK Apartments',
    spec2: 'Green Community',
    pricePrefix: 'Rs. 3.21 Cr*',
    priceSuffix: 'onwards',
    rating: '4.9',
    ratingOut: '/5.0',
    image: asset('43005d7a0c64e858.png'),
    rera: 'DLRERA2021P0007',
    location: 'Moti Nagar, New Delhi',
  },
];

export const PLATFORM_TOOLS = [
  {
    id: 'home-loan',
    title: 'Home Loan',
    pinLabel: 'Home Loan',
    href: '/mpf/home-loan-calculator',
    description:
      'Explore loan options, interest rates, and eligibility from top banks in one place so you can choose a plan that fits your budget and timeline.',
    variant: 'mint',
    pinPosition: { top: '44%', left: '25%' },
  },
  {
    id: 'emi-calculator',
    title: 'EMI Calculator',
    pinLabel: 'EMI Calculator',
    href: '/mpf/emi-calculator',
    description:
      'Take the guesswork out of home financing. Our advanced EMI calculator provides a complete amortization schedule, helps you understand the impact of prepayments, and allows you to compare different loan offers side-by-side.',
    variant: 'sand',
    pinPosition: { top: '26%', left: '4%' },
  },
  {
    id: 'locate-score',
    title: 'Locate Score',
    pinLabel: 'Locate Score',
    href: '/mpf/locate-score',
    description:
      'Assess growth potential, connectivity, and livability so you can invest in the right neighbourhood with a clearer picture of commute, amenities, and future value.',
    variant: 'sand',
    pinPosition: { top: '9%', left: '53%' },
  },
  {
    id: 'compare-properties',
    title: 'Compare Properties',
    pinLabel: 'Compare Properties',
    href: '/mpf/compare-properties',
    description:
      'Compare verified RERA specs, price per sq. ft., possession timelines, and builder delivery history cleanly side-by-side before shortlisting.',
    variant: 'mint',
    pinPosition: { top: '29%', right: '14px' },
  },
];

export const EXPLORE_PROJECTS = [
  {
    id: 'explore-eldeco-1',
    title: 'Eldeco 7 Peaks Residences, Sector Omicron 1A, Greater Noida',
    developer: 'By Eldeco Group',
    category: 'Residential',
    badge: 'Ultra Luxury',
    spec1: '2 & 4 BHK Apartments',
    spec2: 'Green Community',
    pricePrefix: 'Rs. 66L*',
    priceSuffix: 'onwards',
    rating: '4.9',
    ratingOut: '/5.0',
    image: asset('e8859a8e5d54bfd6.png'),
    rera: 'UPRERAPRJ708214',
    location: 'Greater Noida',
  },
  {
    id: 'explore-eldeco-2',
    title: 'Godrej Woods, Sector 43, Central Noida',
    developer: 'By Godrej Properties',
    category: 'Residential',
    badge: 'Ultra Luxury',
    spec1: '3 & 4 BHK Apartments',
    spec2: 'Forest Theme',
    pricePrefix: 'Rs. 1.65 Cr*',
    priceSuffix: 'onwards',
    rating: '4.9',
    ratingOut: '/5.0',
    image: asset('7f91caeac3d52837.png'),
    rera: 'UPRERAPRJ704730',
    location: 'Noida',
  },
  {
    id: 'explore-eldeco-3',
    title: 'ACE YXP & Capitol Towers, Yamuna Expressway',
    developer: 'By ACE Group',
    category: 'Commercial',
    badge: 'Ultra Luxury',
    spec1: 'Retail & Suites',
    spec2: 'Expressway Hub',
    pricePrefix: 'Rs. 88L*',
    priceSuffix: 'onwards',
    rating: '4.8',
    ratingOut: '/5.0',
    image: asset('607c948bba6aebf8.png'),
    rera: 'UPRERAPRJ397607',
    location: 'Greater Noida',
  },
  {
    id: 'explore-eldeco-4',
    title: 'DLF Privana South, Sector 77, Gurugram',
    developer: 'By DLF Builder',
    category: 'Residential',
    badge: 'Ultra Luxury',
    spec1: '4 BHK & Penthouses',
    spec2: 'Aravalli Views',
    pricePrefix: 'Rs. 5.8 Cr*',
    priceSuffix: 'onwards',
    rating: '4.9',
    ratingOut: '/5.0',
    image: asset('011bdee130f6664e.png'),
    rera: 'RC/REP/HARERA/GGM/772',
    location: 'Gurugram',
  },
  {
    id: 'explore-commercial-5',
    title: 'Fairfox EON, Sector 140A, Noida Expressway',
    developer: 'By Fairfox',
    category: 'Commercial',
    badge: 'High Yield',
    spec1: 'IT & Lockable Office',
    spec2: 'Metro Connected',
    pricePrefix: 'Rs. 62L*',
    priceSuffix: 'onwards',
    rating: '4.8',
    ratingOut: '/5.0',
    image: asset('b787652a40e6b4c2.png'),
    rera: 'UPRERAPRJ211016',
    location: 'Noida',
  },
];

export const CITIES = [
  { name: 'Bareilly', count: 'Explore Projects', image: asset('bf0f84193fbb3332.png'), href: '/mpf/city/bareilly' },
  { name: 'Chandigarh', count: 'Explore Projects', image: asset('667a7aaff9245e68.png'), href: '/mpf/city/chandigarh' },
  { name: 'Chennai', count: 'Explore Projects', image: asset('2dd330a4ec07481c.png'), href: '/mpf/city/chennai' },
  { name: 'Dehradun', count: 'Explore Projects', image: asset('3f94c70123a69898.png'), href: '/mpf/city/dehradun' },
  { name: 'Faridabad', count: 'Explore Projects', image: asset('8cbf6ae2fb87d3dd.png'), href: '/mpf/city/faridabad' },
  { name: 'Goa', count: 'Explore Projects', image: asset('685fca9ee00a9145.png'), href: '/mpf/city/goa' },
  { name: 'Greater Noida', count: 'Explore Projects', image: asset('c0937d4a184a5def.png'), href: '/mpf/city/greater-noida' },
  { name: 'Gurugram', count: 'Explore Projects', image: asset('e18bf158bd1ea0d3.png'), href: '/mpf/city/gurugram' },
];

export const FAQ_TOPICS = ['All Topics', 'Buying & RERA', 'Home Loans', 'Platform Tools'];

export const FAQS = [
  {
    id: 'faq-1',
    topic: 'Buying & RERA',
    question: 'How does My Property Fact verify RERA and developer records?',
    answer:
      'Every new launch and residential project listed on My Property Fact is cross-checked against official state RERA portals, sanctioned floor plans, and builder delivery history. We also surface possession timelines and legal approvals clearly on each project page.',
  },
  {
    id: 'faq-2',
    topic: 'Platform Tools',
    question: 'What is Locate Score and how is it calculated?',
    answer:
      'Locate Score evaluates a project micro-market on a 10-point index combining metro & highway connectivity, social infrastructure, historical price appreciation, green cover, and upcoming civic investments.',
  },
  {
    id: 'faq-3',
    topic: 'Platform Tools',
    question: 'Can I compare multiple properties and floor plans side by side?',
    answer:
      'Yes — click the compare icon on any property card across New Launches, Popular Projects, or Explore Projects to benchmark base pricing, RERA status, configurations, and builder track records side by side.',
  },
  {
    id: 'faq-4',
    topic: 'Home Loans',
    question: 'How can I check my home loan eligibility and compare bank rates?',
    answer:
      'Open the Home Loan & EMI Calculator inside Expert Insights & Resources to adjust loan amount, tenure, and interest rate interactively and preview monthly EMIs alongside total interest payable.',
  },
];

export const ESTIMATE_POPULAR_CHIPS = [
  {
    label: 'The Omaxe State, Dwarka',
    type: 'Commercial',
    range: '₹28,500 – ₹34,200 / sq. ft.',
    avgTicket: '₹66L – ₹2.4 Cr',
    yoy: '+14.6% YoY',
    source: 'Delhi Registry & MPF Q1 Benchmark',
  },
  {
    label: 'DLF Privana, Gurugram',
    type: 'Residential',
    range: '₹19,200 – ₹22,800 / sq. ft.',
    avgTicket: '₹5.8 Cr – ₹7.4 Cr',
    yoy: '+18.2% YoY',
    source: 'Haryana RERA & Registry Index',
  },
  {
    label: 'Godrej Woods, Noida',
    type: 'Residential',
    range: '₹15,400 – ₹17,900 / sq. ft.',
    avgTicket: '₹1.65 Cr – ₹3.1 Cr',
    yoy: '+12.9% YoY',
    source: 'IGRS UP Verified Deeds',
  },
  {
    label: 'Sector 17, Chandigarh',
    type: 'Commercial',
    range: '₹32,000 – ₹41,500 / sq. ft.',
    avgTicket: '₹2.8 Cr – ₹8.5 Cr',
    yoy: '+10.4% YoY',
    source: 'UT Registry Historical Transactions',
  },
];

export const VAASTU_VIDEOS = [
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

export const SOCIAL_FEEDS = [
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

export const TESTIMONIALS = [
  {
    quote:
      '"Provided step-by-step guidance from builder verification to RERA checks. Best real estate advisory for first-time buyers"',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@gmail.com',
    project: '3C Lotus 300',
    avatarColor: 'var(--mpf-red-crimson)',
    avatarDot: asset('ecd1bc074324bd06.svg'),
  },
  {
    quote:
      '"Their insights and price trend analysis helped me identify high-appreciation properties in Noida and Gurgaon."',
    name: 'Vikram Malhotra',
    email: 'vikram.malhotra@gmail.com',
    project: 'DLF One Midtown',
    avatarColor: 'var(--mpf-price-green-olive)',
    avatarDot: asset('3ba203a423e80991.svg'),
  },
  {
    quote:
      '"They helped us find our dream 3BHK home in Gurgaon through project filtering and builder checks."',
    name: 'Priya & Ankit Verma',
    email: 'priya.verma@gmail.com',
    project: 'Emaar Gurgaon Greens',
    avatarColor: 'var(--mpf-navy)',
    avatarDot: asset('3fb51eec030971c4.svg'),
  },
];

export const DIRECTORY_CITY_TABS = [
  'All Cities',
  'Gurugram',
  'Faridabad',
  'Ghaziabad',
  'Noida & Gr. Noida',
];

export const DIRECTORY_ROWS = [
  {
    id: 'apartments',
    title: 'Apartments in India',
    count: '7 active markets',
    links: [
      { label: 'Apartments in Gurugram', city: 'Gurugram', href: '/mpf/projects?category=residential&city=Gurugram' },
      { label: 'Apartments in Faridabad', city: 'Faridabad', href: '/mpf/projects?category=residential&city=Faridabad' },
      { label: 'Apartments in Ghaziabad', city: 'Ghaziabad', href: '/mpf/projects?category=residential&city=Ghaziabad' },
      { label: 'Apartments in Greater Noida', city: 'Noida & Gr. Noida', href: '/mpf/projects?category=residential&city=Greater%20Noida' },
      { label: 'Apartments in Noida', city: 'Noida & Gr. Noida', href: '/mpf/projects?category=residential&city=Noida' },
      { label: 'Apartments in Chandigarh', city: 'All Cities', href: '/mpf/projects?category=residential&city=Chandigarh' },
      { label: 'Apartments in Chennai', city: 'All Cities', href: '/mpf/projects?category=residential&city=Chennai' },
    ],
  },
  {
    id: 'new-projects',
    title: 'New Projects in India',
    count: '7 active markets',
    links: [
      { label: 'New Projects in Gurugram', city: 'Gurugram', href: '/mpf/projects?category=new-launch&city=Gurugram' },
      { label: 'New Projects in Faridabad', city: 'Faridabad', href: '/mpf/projects?category=new-launch&city=Faridabad' },
      { label: 'New Projects in Ghaziabad', city: 'Ghaziabad', href: '/mpf/projects?category=new-launch&city=Ghaziabad' },
      { label: 'New Projects in Greater Noida', city: 'Noida & Gr. Noida', href: '/mpf/projects?category=new-launch&city=Greater%20Noida' },
      { label: 'New Projects in Noida', city: 'Noida & Gr. Noida', href: '/mpf/projects?category=new-launch&city=Noida' },
      { label: 'New Projects in Dehradun', city: 'All Cities', href: '/mpf/projects?category=new-launch&city=Dehradun' },
      { label: 'New Projects in Goa', city: 'All Cities', href: '/mpf/projects?category=new-launch&city=Goa' },
    ],
  },
  {
    id: 'commercial-property',
    title: 'Commercial Property in India',
    count: '6 active markets',
    links: [
      { label: 'Commercial Property in Gurugram', city: 'Gurugram', href: '/mpf/projects?category=commercial&city=Gurugram' },
      { label: 'Commercial Property in Faridabad', city: 'Faridabad', href: '/mpf/projects?category=commercial&city=Faridabad' },
      { label: 'Commercial Property in Ghaziabad', city: 'Ghaziabad', href: '/mpf/projects?category=commercial&city=Ghaziabad' },
      { label: 'Commercial Property in Noida', city: 'Noida & Gr. Noida', href: '/mpf/projects?category=commercial&city=Noida' },
      { label: 'Commercial Property in Greater Noida', city: 'Noida & Gr. Noida', href: '/mpf/projects?category=commercial&city=Greater%20Noida' },
      { label: 'Commercial Property in Chandigarh', city: 'All Cities', href: '/mpf/projects?category=commercial&city=Chandigarh' },
    ],
  },
  {
    id: 'flats',
    title: 'Flats in India',
    count: '7 active markets',
    links: [
      { label: 'Flats in Gurugram', city: 'Gurugram', href: '/mpf/projects?category=residential&city=Gurugram' },
      { label: 'Flats in Faridabad', city: 'Faridabad', href: '/mpf/projects?category=residential&city=Faridabad' },
      { label: 'Flats in Ghaziabad', city: 'Ghaziabad', href: '/mpf/projects?category=residential&city=Ghaziabad' },
      { label: 'Flats in Greater Noida', city: 'Noida & Gr. Noida', href: '/mpf/projects?category=residential&city=Greater%20Noida' },
      { label: 'Flats in Noida', city: 'Noida & Gr. Noida', href: '/mpf/projects?category=residential&city=Noida' },
      { label: 'Flats in Bareilly', city: 'All Cities', href: '/mpf/projects?category=residential&city=Bareilly' },
      { label: 'Flats in Dehradun', city: 'All Cities', href: '/mpf/projects?category=residential&city=Dehradun' },
    ],
  },
];

export const FOOTER_COMPANY_LINKS = [
  { label: 'About MPF', href: '/mpf/about' },
  { label: 'Commercial', href: '/mpf/projects/commercial' },
  { label: 'New Launches', href: '/mpf/projects/new-launch' },
  { label: 'For Rent', href: '/mpf/rent/properties' },
  { label: 'Residential', href: '/mpf/projects/residential' },
  { label: 'Privacy Policy', href: '/mpf/privacy-policy' },
];

export const FOOTER_RESOURCE_LINKS = [
  { label: 'Join Our Team', href: '/mpf/join-us' },
  { label: 'Blog', href: '/mpf/blog' },
  { label: 'Contact Us', href: '/mpf/contact' },
  { label: 'Sales Enquiry', href: 'tel:+918920024793' },
];
