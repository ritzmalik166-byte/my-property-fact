/**
 * Eldeco Sigma 3 (green theme) — page content.
 * Every section component reads its copy and image paths from here, so text
 * changes never require touching markup.
 */

const IMG = "/eldeco-sigma-3/images";
const ICON = "/eldeco-sigma-3/icons";

export const assets = {
  logo: `${IMG}/eldeco-logo.png`,
  leaf: `${ICON}/leaf.png`,
  area: `${ICON}/area.svg`,
  plus: `${ICON}/plus.svg`,
  arrowLight: `${ICON}/arrow-right-light.svg`,
  arrowDark: `${ICON}/arrow-right-dark.svg`,
  arrowBrown: `${ICON}/arrow-right-brown.svg`,
};

export const site = {
  name: "Eldeco Sigma 3",
  landingPath: "/eldeco-sigma-3",
  thankYouPath: "/eldeco-sigma-3/thank-you",
};

/** Header links — `href` targets the section ids used below. */
export const navLinks = [
  { label: "Overview", href: "#overview" },
  { label: "Highlights", href: "#highlights" },
  { label: "Price", href: "#price" },
  { label: "Amenities", href: "#amenities" },
  { label: "Floor Plans", href: "#floor-plans" },
  { label: "Gallery", href: "#gallery" },
  { label: "Location", href: "#location" },
];

export const hero = {
  image: `${IMG}/hero-bg.jpg`,
  eyebrow: "At Sector Sigma 3, Greater Noida",
  title: "Eldeco Sigma 3",
  tagline: "Where Luxury Meets Wellness",
  body: "Thoughtfully planned 3 & 4 BHK residences across an 8-acre podium-level sanctuary, uniting contemporary architecture, landscaped greens, and effortless connectivity.",
  strip: ["8-acre podium sanctuary", "7 towers · G+30 storeys", "1,00,000 sq.ft. clubhouse", "4 apartments per core"],
  cards: {
    left: { title: "3 & 4 BHK", text: "1,700 – 2,700 Sq.Ft. Residences" },
    center: { eyebrow: "EOI Offer", title: "₹ 5L · ₹ 7L", text: "3 BHK (₹ 5 Lakh) & 4 BHK (₹ 7 Lakh)" },
    right: { title: "₹ 1.95 Cr*", text: "Starting Price · Sector Sigma 3" },
  },
};

export const highlights = {
  eyebrow: "Highlights",
  title: "Discover the Finest Features and Finishes",
  image: `${IMG}/balcony.jpg`,
  imageAlt: "Sunlit balcony overlooking landscaped podium gardens at Eldeco Sigma 3",
  items: [
    "8-acre residential development",
    "7 towers with G+30 storeys",
    "4 apartments per core",
    "Approx. 1,00,000 Sq.Ft. grand clubhouse",
    "Podium-level living with landscaped open spaces",
    "Spacious residences with natural light and ventilation",
    "Lifestyle amenities for fitness, leisure and recreation",
  ],
};

export const pricing = {
  eyebrow: "Price List",
  title: "Explore Residences & Request Pricing",
  note: "Configurations, areas and availability are subject to confirmation. Contact us for the latest details.",
  cards: [
    {
      label: "Starting Price",
      badge: "EOI · ₹ 5 Lakh",
      type: "3 BHK + 2T",
      price: "₹ 1.95 Cr*",
      featured: true,
      area: "1,700 Sq.Ft.",
      cta: "Enquire Now",
      plan: "3bhk-2t",
      planLabel: "View 3 BHK Floor Plan",
      arrow: "dark",
    },
    {
      label: "Spacious 3 BHK",
      badge: "EOI · ₹ 5 Lakh",
      type: "3 BHK + 3T",
      price: "On Request",
      area: "2,100 Sq.Ft.",
      cta: "Request Price",
      plan: "3bhk-3t",
      planLabel: "View 3 BHK Floor Plan",
      arrow: "brown",
    },
    {
      label: "Signature Residence",
      badge: "EOI · ₹ 7 Lakh",
      type: "4 BHK",
      price: "On Request",
      area: "2,700 Sq.Ft.",
      cta: "Request Price",
      plan: "4bhk",
      planLabel: "View 4 BHK Floor Plan",
      arrow: "brown",
    },
  ],
};

const AMI = `${IMG}/amenity-icons`;
const am = (slug, name) => ({ name, icon: `${AMI}/${slug}.png` });

/**
 * All 34 amenities (icons from the Eldeco Sigma 3 brochure set). The first
 * 14 are shown as cards; the 15th slot is "Show 20 More Amenities".
 */
const allAmenities = [
  am("swimming-pool-with-jacuzzi", "Swimming Pool with Jacuzzi"),
  am("kids-pool", "Kids Pool"),
  am("gymnasium", "Gymnasium"),
  am("yoga-meditation-zone", "Yoga & Meditation Zone"),
  am("lap-pool", "Lap Pool"),
  am("pickleball-courts", "2 Pickleball Courts"),
  am("badminton-courts", "2 Badminton Courts"),
  am("squash-courts", "Squash Courts"),
  am("multipurpose-sports-court", "Multipurpose Sports Court"),
  am("jogging-track", "Jogging Track"),
  am("kids-play-area", "Kids Play Area"),
  am("grand-club-entrance-lobby", "Grand Club Entrance Lobby"),
  am("banquet-hall", "Banquet Hall"),
  am("party-lawn", "Party Lawn"),
  am("mini-theatre", "Mini Theatre"),
  am("games-room", "Games Room"),
  am("dance-studio", "Dance Studio"),
  am("pool-table-tennis", "Pool Table Tennis"),
  am("indoor-kids-play-area", "Indoor Kids Play Area"),
  am("creche", "Creche"),
  am("cricket-pitch", "Cricket Pitch"),
  am("cycling-track", "Cycling Track"),
  am("outdoor-fitness-garden", "Outdoor Fitness Garden"),
  am("elderly-court", "Elderly Court"),
  am("seating-lounge", "Seating Lounge"),
  am("outdoor-sitting-area", "Outdoor Sitting Area"),
  am("outdoor-deck", "Outdoor Deck"),
  am("open-lawn", "Open Lawn"),
  am("leisure-park", "Leisure Park"),
  am("herbs-garden", "Herbs Garden"),
  am("orchard-garden", "Orchard Garden"),
  am("water-feature", "Water Feature"),
  am("grand-entrance", "Grand Entrance"),
  am("cctv-security", "CCTV Security"),
];

export const amenities = {
  eyebrow: "Wellness & Clubhouse",
  title: "Amenities",
  featured: allAmenities.slice(0, 14),
  more: allAmenities.slice(14),
};

Object.assign(assets, {
  download: `${ICON}/download.svg`,
  lock: `${ICON}/lock.svg`,
  hospital: `${ICON}/hospital.svg`,
  metro: `${ICON}/metro.svg`,
  car: `${ICON}/car.svg`,
  map: `${ICON}/map.svg`,
  pin: `${ICON}/pin.svg`,
  check: `${ICON}/check.svg`,
});

export const about = {
  eyebrow: "About Us",
  title: "Eldeco Sigma 3",
  body: "Eldeco Sigma 3 is an upcoming residential development by Eldeco Group in Sector Sigma 3, Greater Noida. Planned around spacious 3 & 4 BHK residences, contemporary architecture and landscaped open spaces, the community brings comfort, privacy and recreation together. Podium-level planning creates dedicated pedestrian spaces, while a grand clubhouse, swimming pool, fitness facilities and gardens support an active lifestyle. With access to Pari Chowk, the Aqua Line Metro and the Noida–Greater Noida Expressway, the address connects everyday convenience with a well-planned residential setting.",
  photos: {
    living: { src: `${IMG}/living-room.jpg`, alt: "Spacious sunlit living room interior at Eldeco Sigma 3" },
    bedroom: { src: `${IMG}/bedroom.jpg`, alt: "Private bedroom with balcony overlooking landscaped podium gardens" },
    lounge: { src: `${IMG}/family-lounge.jpg`, alt: "Family lounge and dining interior at Eldeco Sigma 3" },
  },
  stats: [
    { title: "8 Acres", text: "Integrated podium-level landscaped community" },
    { title: "7 Towers", text: "G+30 storeys with 4 apartments per core" },
  ],
};

export const floorPlans = {
  eyebrow: "Floor Plans",
  title: "Explore Your Home Layout",
  image: `${IMG}/floor-plan-3bhk.png`,
  tabs: [
    {
      key: "3bhk",
      label: "3 BHK",
      plans: ["3bhk-2t", "3bhk-3t"],
      eyebrow: "Brochure Master Plan",
      title: "3 BHK Residences",
      text: "Available in 1,700 Sq.Ft. (3 BHK + 2T) and 2,100 Sq.Ft. (3 BHK + 3T) layouts designed for natural light and cross-ventilation.",
      lockTitle: "3 BHK Master Plan",
      lockText: "1,700 & 2,100 Sq.Ft. architectural layout available on request",
    },
    {
      key: "4bhk",
      label: "4 BHK",
      plans: ["4bhk"],
      eyebrow: "Brochure Master Plan",
      title: "4 BHK Residences",
      text: "Signature 2,700 Sq.Ft. 4 BHK residences with generous living areas, private balconies and abundant natural light.",
      lockTitle: "4 BHK Master Plan",
      lockText: "2,700 Sq.Ft. architectural layout available on request",
    },
  ],
};

const G = `${IMG}/gallery`;

/** `pos` = the crop used by the design (object-position). */
export const gallery = {
  title: "Gallery",
  text: "The gallery includes a site photograph, conceptual renders and representative images. Tap any image to view it in full.",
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
  text: "Positioned in Sector Sigma 3, Greater Noida with seamless access to healthcare, Aqua Line Metro stations, and major expressways.",
  places: [
    { name: "Fortis Hospital", sub: "Multi-Specialty Healthcare", distance: "Approx. 2.6 km", icon: "hospital" },
    { name: "Delta 1 Metro Station", sub: "Aqua Line Connectivity", distance: "Approx. 5.8 km", icon: "metro" },
    { name: "Pari Chowk Metro Station", sub: "Major Transit Hub", distance: "Approx. 6.1 km", icon: "metro" },
    { name: "Noida–Greater Noida Expressway", sub: "Direct Delhi-NCR Link", distance: "Approx. 7 km", icon: "car" },
    { name: "Yamuna Expressway", sub: "Jewar Airport Corridor", distance: "Approx. 7 km", icon: "car" },
  ],
  map: {
    title: "Sector Sigma 3, Greater Noida",
    sub: "Uttar Pradesh 201310",
    image: `${IMG}/location-map.png`,
    alt: "Google Maps view of Eldeco Sigma 3 in Sector Sigma 3, Greater Noida",
    href: "https://www.google.com/maps/search/?api=1&query=Eldeco+Sigma+3+Sector+Sigma+3+Greater+Noida",
  },
};

export const contact = {
  eyebrow: "Contact Us",
  title: ["We're Here to Help You", "Find Your Perfect Property"],
  developerTitle: "About Developer",
  developer:
    "Eldeco Group is an established real estate developer with a presence across North India. Founded in 1975, the group has developed residential communities, integrated townships, commercial spaces and industrial properties across markets including Noida, Greater Noida, Lucknow and Kanpur. Its approach combines contemporary architecture, functional home layouts, landscaped surroundings and community amenities. Eldeco Sigma 3 brings this focus on thoughtfully planned living to Sector Sigma 3, Greater Noida.",
  rera: "Coming Soon",
  address: "Sector Sigma 3, Greater Noida, Uttar Pradesh",
  established: "Est. 1975",
  formTitle: "Send A Message!",
  formText: "Schedule a private site visit or request floor plans & pricing details.",
};

export const footer = {
  links: [
    { label: "Home", href: "#top" },
    { label: "Overview", href: "#overview" },
    { label: "Highlights", href: "#highlights" },
    { label: "Price List", href: "#price" },
    { label: "Amenities", href: "#amenities" },
    { label: "Floor Plans", href: "#floor-plans" },
    { label: "Gallery", href: "#gallery" },
    { label: "Location", href: "#location" },
    { label: "Contact Us", href: "#contact" },
  ],
  rera: "Coming Soon",
  address: "Sector Sigma 3, Greater Noida, Uttar Pradesh",
  disclaimerShort:
    "The content provided on this website is for information purposes only and does not constitute an offer to avail any service. The prices mentioned are subject to change without prior notice, and the availability of properties mentioned is not guaranteed.",
  disclaimerFull:
    "The images displayed on the website are for representation purposes only and may not reflect the actual properties accurately. Please note that this is an informational property enquiry website. We may share data with Real Estate Regulatory Authority (RERA) registered brokers/companies for further processing as required. We may also send updates and information to the mobile number or email ID registered with us. All rights reserved. The content, design, and information on this website are protected by copyright and other intellectual property rights. Any unauthorized use or reproduction of the content may violate applicable laws. For accurate and up-to-date information regarding services, pricing, availability, and any other details, it is advisable to contact us directly through the provided contact information on this website.",
  copyright: "© 2026 Eldeco Sigma 3. All rights reserved.",
};
