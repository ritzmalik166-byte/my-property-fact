/**
 * Eldeco New Launch, Greater Noida (green theme) — page content.
 * Every section component reads its copy and image paths from here, so text
 * changes never require touching markup.
 */

const IMG = "/eld-g-noida/images";
const ICON = "/eld-g-noida/icons";
/**
 * Version for icon URLs. Cloudflare once cached a maintenance page in place of
 * these icons; changing the version makes browsers and Cloudflare fetch fresh copies.
 * Bump it if icons ever show broken on the live site again.
 */
export const ICON_VERSION = "?v=20261216";

export const assets = {
  logo: `${IMG}/eldeco-logo.png`,
  leaf: `${ICON}/leaf.png${ICON_VERSION}`,
  area: `${ICON}/area.svg${ICON_VERSION}`,
  plus: `${ICON}/plus.svg${ICON_VERSION}`,
  arrowLight: `${ICON}/arrow-right-light.svg${ICON_VERSION}`,
  arrowDark: `${ICON}/arrow-right-dark.svg${ICON_VERSION}`,
  arrowBrown: `${ICON}/arrow-right-brown.svg${ICON_VERSION}`,
};

export const site = {
  name: "Eldeco Greater Noida",
  landingPath: "/eldeco-greater-noida",
  thankYouPath: "/eldeco-greater-noida/thank-you",
};

/** Header links — `href` targets the section ids used below. */
export const navLinks = [
  { label: "Overview", href: "#overview" },
  { label: "Price", href: "#price" },
  { label: "Specifications", href: "#specifications" },
  { label: "Amenities", href: "#amenities" },
  { label: "Floor Plans", href: "#floor-plans" },
  { label: "Gallery", href: "#gallery" },
  { label: "Location", href: "#location" },
];

const BANNER = "/eld-g-noida";

export const hero = {
  image: `${IMG}/hero-bg.jpg`,
  /** Campaign creatives — text is baked into the artwork, so they are shown uncropped. */
  banners: {
    alt: "Eldeco — Wellness in its purest essence. 3 & 4 BR life-rich homes starting ₹ 1.89 Cr*. Unveiling soon in Greater Noida.",
    mobile: { src: `${BANNER}/Mobile-Ad-Set2_Joy-01.jpg`, width: 2813, height: 5000 },
    tablet: { src: `${BANNER}/Tab-Ad-Set2_Joy-02.jpg`, width: 5000, height: 5000 },
    desktop: { src: `${BANNER}/Desktop-Ad-Set2_Joy-03.jpg`, width: 5003, height: 2618 },
  },
  eyebrow: "Unveiling Soon in Greater Noida",
  title: "New Launch by Eldeco Group",
  tagline: "Inspired by the 5 Elements. Designed for Life.",
  body: "A new address of elevated living — 3 & 4 BR life-rich homes in 7 standalone towers across 7.5 acres, with 4.42 acres of landscaped greens and just 4 residences per floor.",
  strip: ["7.5 acres project area", "7 standalone towers", "4.42 acres landscaped greens", "4 residences per floor"],
  cards: {
    left: { title: "3 & 4 BR", text: "Life-Rich Homes" },
    center: { eyebrow: "New Launch", title: "All Corner Homes", text: "Uninterrupted green views from every residence", cta: "Register Your Interest" },
    right: { title: "₹ 1.89 Cr*", text: "Starting Price · T&C Apply" },
  },
};

export const highlights = {
  eyebrow: "Highlights",
  title: "Planning That Sets Us Apart",
  image: `/g-noida-updates/Sunlit Balcony Bliss with Tea.png`,
  imageAlt: "Sunlit balcony overlooking landscaped greens — concept visual",
  items: [
    "4-side open plot with wide access road",
    "7 standalone towers across 7.5 acres with green views",
    "All corner residences",
    "Just 4 residences per floor",
    "4.42 acres of landscaped greens",
    "Uninterrupted green views from all residences",
  ],
};

export const specifications = {
  eyebrow: "The Residences",
  title: "Premium Specifications",
  image: `${IMG}/gallery/dining.jpg`,
  imageAlt: "Sunlit living and dining space with stone flooring — concept visual",
  items: [
    "11 ft. clear floor-to-ceiling height",
    "All-weather split AC in living and bedrooms",
    "Imported stone flooring in living, dining & kitchen",
    "Laminated wooden flooring in bedrooms",
    "Well-planned kitchen with spacious utility",
    "Column-free spacious bedrooms",
    "Grand double-height tower lobbies",
  ],
};

export const pricing = {
  eyebrow: "Price List",
  title: "3 & 4 BR Life-Rich Homes",
  note: "Prices start at ₹ 1.89 Cr*. Configurations, areas and availability are subject to confirmation. *T&C Apply.",
  cards: [
    {
      label: "Starting Price",
      badge: "New Launch",
      type: "3 BR Residence",
      price: "₹ 1.89 Cr*",
      featured: true,
      area: "On Request",
      cta: "Enquire Now",
      plan: "3bhk",
      planLabel: "View 3 BR Floor Plan",
      arrow: "dark",
    },
    {
      label: "Larger Family Home",
      badge: "New Launch",
      type: "4 BR Residence",
      price: "On Request",
      area: "On Request",
      cta: "Request Price",
      plan: "4bhk",
      planLabel: "View 4 BR Floor Plan",
      arrow: "brown",
    },
  ],
};

const AMI = `${IMG}/amenity-icons`;
const am = (slug, name) => ({ name, icon: `${AMI}/${slug}.png` });

/**
 * Club & recreational amenities from the project sheet. 14 are shown as
 * cards; the 15th slot is the "Show More" card.
 */
const allAmenities = [
  am("swimming-pool-with-jacuzzi", "3 Swimming Pools"),
  am("badminton-courts", "2 Badminton Courts"),
  am("pickleball-courts", "2 Pickleball Courts"),
  am("multipurpose-sports-court", "Multipurpose Sports Court"),
  am("gymnasium", "Fully Equipped Gym"),
  am("squash-courts", "Squash Court"),
  am("mini-theatre", "Mini Theatre"),
  am("dance-studio", "Dance Studio"),
  am("games-room", "Games Room"),
  am("banquet-hall", "Recreational Hall"),
  am("kids-play-area", "Kids' Play Area"),
  am("creche", "Crèche"),
  am("open-lawn", "4.42 Acres of Landscaped Greens"),
  am("grand-club-entrance-lobby", "Double-Height Tower Lobbies"),
];

export const amenities = {
  eyebrow: "Club & Recreation",
  title: "A World of Club and Recreational Amenities",
  featured: allAmenities.slice(0, 14),
  more: allAmenities.slice(14),
};

Object.assign(assets, {
  download: `${ICON}/download.svg${ICON_VERSION}`,
  lock: `${ICON}/lock.svg${ICON_VERSION}`,
  hospital: `${ICON}/hospital.svg${ICON_VERSION}`,
  metro: `${ICON}/metro.svg${ICON_VERSION}`,
  car: `${ICON}/car.svg${ICON_VERSION}`,
  map: `${ICON}/map.svg${ICON_VERSION}`,
  pin: `${ICON}/pin.svg${ICON_VERSION}`,
  check: `${ICON}/check.svg${ICON_VERSION}`,
});

export const about = {
  eyebrow: "Overview",
  title: "A New Address of Elevated Living by Eldeco Group",
  body: "Unveiling soon in Greater Noida, Eldeco Group's new launch is inspired by the 5 elements and designed for life. Seven standalone towers rise across 7.5 acres on a 4-side open plot with a wide access road. Every home is a corner residence, with just 4 residences per floor and uninterrupted views over 4.42 acres of landscaped greens. Inside, 3 & 4 BR homes offer 11 ft. clear ceiling heights, imported stone flooring and column-free bedrooms, with a full club of pools, courts, a gym and a mini theatre close at hand. Prices start at ₹ 1.89 Cr*.",
  photos: {
    living: { src: `/g-noida-updates/Joyful Stroll Through the Garden.png`, alt: "Spacious sunlit living room — concept visual" },
    bedroom: { src: `/g-noida-updates/Joyful Garden Ball Game.png`, alt: "Column-free bedroom with a view of the greens — concept visual" },
    lounge: { src: `/g-noida-updates/Peaceful Garden Yoga Meditation.png`, alt: "Family lounge and dining interior — concept visual" },
  },
  stats: [
    { title: "7.5 Acres", text: "7 standalone towers with green views" },
    { title: "4.42 Acres", text: "Landscaped greens, all corner residences" },
  ],
};

export const floorPlans = {
  eyebrow: "Floor Plans",
  title: "Explore Your Home Layout",
  image: `${IMG}/floor-plan-3bhk.png`,
  tabs: [
    {
      key: "3bhk",
      label: "3 BR",
      plans: ["3bhk"],
      eyebrow: "Residence Layout",
      title: "3 BR Residences",
      text: "Spacious corner residences with 11 ft. clear ceilings, column-free bedrooms and a well-planned kitchen with spacious utility.",
      lockTitle: "3 BR Floor Plan",
      lockText: "Detailed layout and carpet areas available on request",
    },
    {
      key: "4bhk",
      label: "4 BR",
      plans: ["4bhk"],
      eyebrow: "Residence Layout",
      title: "4 BR Residences",
      text: "Larger corner homes with imported stone flooring in living and dining, wooden flooring in bedrooms and uninterrupted green views.",
      lockTitle: "4 BR Floor Plan",
      lockText: "Detailed layout and carpet areas available on request",
    },
  ],
};

const G = `${IMG}/gallery`;

/** `pos` = the crop used by the design (object-position). */
export const gallery = {
  title: "Gallery",
  text: "Concept visuals for illustration only. Tap any image to view it in full.",
  images: [
    { src: `${IMG}/bedroom.jpg`, alt: "Bedroom conceptual render from the brochure", pos: "50% 0%" },
    { src: `${IMG}/family-lounge.jpg`, alt: "Family lounge conceptual render from the brochure", pos: "50% 69%" },
    { src: `${IMG}/living-room.jpg`, alt: "Living room conceptual render overlooking the landscape", pos: "50% 56%" },
    { src: `${G}/dining.jpg`, alt: "Sunlit living and dining space conceptual render", pos: "50% 83%" },
    { src: `${G}/kitchen.jpg`, alt: "Contemporary living space conceptual render", pos: "50% 100%" },
    { src: `${G}/lounge.jpg`, alt: "Elegant lounge conceptual render", pos: "50% 95%" },
  ],
};

export const location = {
  eyebrow: "Location Advantages",
  title: ["Discover Your Perfect Place", "in the Perfect Location"],
  text: "A new address in Greater Noida with easy access to healthcare, Aqua Line Metro stations and major expressways.",
  places: [
    { name: "Fortis Hospital", sub: "Multi-Specialty Healthcare", distance: "Approx. 2.6 km", icon: "hospital" },
    { name: "Delta 1 Metro Station", sub: "Aqua Line Connectivity", distance: "Approx. 5.8 km", icon: "metro" },
    { name: "Pari Chowk Metro Station", sub: "Major Transit Hub", distance: "Approx. 6.1 km", icon: "metro" },
    { name: "Noida–Greater Noida Expressway", sub: "Direct Delhi-NCR Link", distance: "Approx. 7 km", icon: "car" },
    { name: "Yamuna Expressway", sub: "Jewar Airport Corridor", distance: "Approx. 7 km", icon: "car" },
  ],
  map: {
    title: "Eldeco Greater Noida",
    sub: "Greater Noida, Uttar Pradesh",
    image: `${IMG}/location-map.png`,
    alt: "Google Maps view of the Eldeco new launch in Greater Noida",
  },
};

export const contact = {
  eyebrow: "Contact Us",
  title: ["We're Here to Help You", "Find Your Perfect Property"],
  developerTitle: "About Developer",
  developer:
    "Eldeco Group is an established real estate developer with a presence across North India. Founded in 1975, the group has developed residential communities, integrated townships, commercial spaces and industrial properties across markets including Noida, Greater Noida, Lucknow and Kanpur. Its approach combines contemporary architecture, functional home layouts, landscaped surroundings and community amenities. Its new launch in Greater Noida brings this focus on thoughtfully planned living to 3 & 4 BR homes across 7.5 acres.",
  address: "Greater Noida, Uttar Pradesh",
  established: "Est. 1975",
  formTitle: "Send A Message!",
  formText: "Schedule a private site visit or request floor plans & pricing details.",
};

export const footer = {
  links: [
    { label: "Home", href: "#top" },
    { label: "Overview", href: "#overview" },
    { label: "Specifications", href: "#specifications" },
    { label: "Highlights", href: "#highlights" },
    { label: "Price List", href: "#price" },
    { label: "Amenities", href: "#amenities" },
    { label: "Floor Plans", href: "#floor-plans" },
    { label: "Gallery", href: "#gallery" },
    { label: "Location", href: "#location" },
    { label: "Contact Us", href: "#contact" },
  ],
  address: "Greater Noida, Uttar Pradesh",
  disclaimerShort:
    "The content provided on this website is for information purposes only and does not constitute an offer to avail any service. The prices mentioned are subject to change without prior notice, and the availability of properties mentioned is not guaranteed.",
  disclaimerFull:
    "The images displayed on the website are for representation purposes only and may not reflect the actual properties accurately. Please note that this is an informational property enquiry website. We may share data with Real Estate Regulatory Authority (RERA) registered brokers/companies for further processing as required. We may also send updates and information to the mobile number or email ID registered with us. All rights reserved. The content, design, and information on this website are protected by copyright and other intellectual property rights. Any unauthorized use or reproduction of the content may violate applicable laws. For accurate and up-to-date information regarding services, pricing, availability, and any other details, it is advisable to contact us directly through the provided contact information on this website.",
  copyright: "© 2026 Eldeco Greater Noida. All rights reserved.",
};
