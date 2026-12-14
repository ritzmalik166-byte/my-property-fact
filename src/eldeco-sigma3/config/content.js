/**
 * Eldeco Sigma 3 landing — all page copy and asset paths in one place.
 * Content sourced from https://eldeco-sigma3.com/ ; assets live in /public/eldeco-sigma3.
 */

const A = "/eldeco-sigma3";

export const site = {
  name: "Eldeco Sigma 3",
  tagline: "Where Luxury Meets Wellness",
  location: "Sector Sigma 3, Greater Noida",
  logo: `${A}/eldeco-logo.png`,
  leaf: `${A}/leaf.png`,
  startingPrice: "₹ 1.95 Cr*",
};

export const leadConfig = {
  /** Optional Google Apps Script endpoint; leave empty to send leads to CRM only. */
  scriptUrl: "https://script.google.com/macros/s/AKfycbwNq_m4r_WuWN3jeE0O2tBokEtzqmZLn8_yJ12sk4CQzsOz9nLOn0uJjCMdgVFfrsdngQ/exec",
  sheetName: "Google",
  landingPath: "/eldeco-sigma3-backup",
  thankYouPath: "/eldeco-sigma3-backup/thank-you",
  sessionSubmittedKey: "eldeco-sigma3-lead-submitted",
  autoPopupDelayMs: 14000,
  crm: {
    project: "Eldeco Sigma 3",
    city: "Greater Noida",
    location: "Sector Sigma 3, Greater Noida",
  },
};

export const navLinks = [
  { label: "Overview", href: "#overview" },
  { label: "Highlights", href: "#highlights" },
  { label: "Price", href: "#price" },
  { label: "Amenities", href: "#amenities" },
  { label: "Plans", href: "#floor-plans" },
  { label: "Gallery", href: "#gallery" },
  { label: "Location", href: "#location" },
];

export const hero = {
  eyebrow: "At Sector Sigma 3, Greater Noida",
  titleTop: "Eldeco",
  titleBottom: "Sigma 3",
  tagline: "Where Luxury Meets Wellness",
  imageDesktop: `${A}/banner-skyline.jpg`,
  imageMobile: `${A}/banner-skyline-mobile.jpg`,
  configs: "3 & 4 BHK Apartments",
  price: "₹ 1.95 Cr*",
  eoi: [
    { label: "3 BHK", value: "₹5 Lakh" },
    { label: "4 BHK", value: "₹7 Lakh" },
  ],
  facts: [
    { value: "7", label: "Towers · G+30 Storeys" },
    { value: "8", unit: "Acres", label: "Residential Development" },
    { value: "1 Lakh", unit: "Sq.Ft.", label: "Approx. Clubhouse" },
  ],
};

export const marqueeItems = [
  "3 & 4 BHK Residences",
  "7 Towers · G+30",
  "8-Acre Community",
  "1,00,000 Sq.Ft. Clubhouse",
  "Podium-Level Living",
  "4 Apartments per Core",
  "Sector Sigma 3, Greater Noida",
];

export const overview = {
  eyebrow: "About the Project",
  title: "A quieter, greener way to live well",
  body:
    "Eldeco Sigma 3 is an upcoming residential development by Eldeco Group in Sector Sigma 3, Greater Noida. Planned around spacious 3 & 4 BHK residences, contemporary architecture and landscaped open spaces, the community brings comfort, privacy and recreation together. Podium-level planning creates dedicated pedestrian spaces, while a grand clubhouse, swimming pool, fitness facilities and gardens support an active lifestyle. With access to Pari Chowk, the Aqua Line Metro and the Noida–Greater Noida Expressway, the address connects everyday convenience with a well-planned residential setting.",
  images: {
    main: `${A}/living-room.jpg`,
    tall: `${A}/architecture-mobile.jpg`,
    small: `${A}/bedroom.jpg`,
  },
};

export const stats = [
  { value: 8, suffix: "", unit: "Acres", label: "Residential development" },
  { value: 7, suffix: "", unit: "Towers", label: "Rising G+30 storeys" },
  { value: 4, suffix: "", unit: "Homes", label: "Per core, for privacy" },
  { value: 100000, suffix: "", unit: "Sq.Ft.", label: "Approx. grand clubhouse", format: "indian" },
];

export const highlights = {
  eyebrow: "Highlights",
  title: "Discover the finest features & finishes",
  items: [
    { title: "8-acre residential development", image: `${A}/site-aerial.jpg` },
    { title: "7 towers with G+30 storeys", image: `${A}/tower-drop-off.jpg` },
    { title: "4 apartments per core", image: `${A}/entrance-lobby.jpg` },
    { title: "Approx. 1,00,000 Sq.Ft. grand clubhouse", image: `${A}/club-entrance.jpg` },
    { title: "Podium-level living with landscaped open spaces", image: `${A}/outdoor-sitting.jpg` },
    { title: "Spacious residences with natural light and ventilation", image: `${A}/balcony.jpg` },
    { title: "Lifestyle amenities for fitness, leisure and recreation", image: `${A}/pickleball-court.jpg` },
  ],
};

export const pricing = {
  eyebrow: "Price List",
  title: "Explore residences & request pricing",
  note: "Configurations, areas and availability are subject to confirmation. Contact us for the latest details.",
  units: [
    {
      id: "3bhk-2t",
      name: "3 BHK + 2T",
      size: 1700,
      price: "₹ 1.95 Cr*",
      priceOnRequest: false,
      eoi: "₹5 Lakh EOI",
      image: `${A}/living-room.jpg`,
      perks: ["Approx. 1,700 Sq.Ft.", "2 Toilets", "Podium-level views"],
    },
    {
      id: "3bhk-3t",
      name: "3 BHK + 3T",
      size: 2100,
      price: "On Request",
      priceOnRequest: true,
      eoi: "₹5 Lakh EOI",
      image: `${A}/bedroom.jpg`,
      perks: ["Approx. 2,100 Sq.Ft.", "3 Toilets", "Generous family layout"],
    },
    {
      id: "4bhk",
      name: "4 BHK",
      size: 2700,
      price: "On Request",
      priceOnRequest: true,
      eoi: "₹7 Lakh EOI",
      image: `${A}/balcony.jpg`,
      perks: ["Approx. 2,700 Sq.Ft.", "Largest residences", "Expansive balconies"],
    },
  ],
};

const am = (slug, label, category) => ({
  slug,
  label,
  category,
  icon: `${A}/amenities/${slug}.png`,
});

export const amenityCategories = [
  { id: "all", label: "All" },
  { id: "sports", label: "Sports" },
  { id: "wellness", label: "Wellness" },
  { id: "family", label: "Kids & Family" },
  { id: "club", label: "Club & Social" },
  { id: "greens", label: "Greens" },
  { id: "essentials", label: "Essentials" },
];

export const amenities = [
  am("swimming-pool-with-jacuzzi", "Swimming Pool with Jacuzzi", "wellness"),
  am("gymnasium", "Gymnasium", "wellness"),
  am("kids-play-area", "Kids Play Area", "family"),
  am("jogging-track", "Jogging Track", "sports"),
  am("pickleball-courts", "2 Pickleball Courts", "sports"),
  am("badminton-courts", "2 Badminton Courts", "sports"),
  am("grand-club-entrance-lobby", "Grand Club Entrance Lobby", "club"),
  am("banquet-hall", "Banquet Hall", "club"),
  am("outdoor-sitting-area", "Outdoor Sitting Area", "greens"),
  am("yoga-meditation-zone", "Yoga & Meditation Zone", "wellness"),
  am("party-lawn", "Party Lawn", "club"),
  am("cctv-security", "CCTV Security", "essentials"),
  am("grand-entrance", "Grand Entrance", "essentials"),
  am("herbs-garden", "Herbs Garden", "greens"),
  am("water-feature", "Water Feature", "greens"),
  am("outdoor-fitness-garden", "Outdoor Fitness Garden", "wellness"),
  am("cricket-pitch", "Cricket Pitch", "sports"),
  am("cycling-track", "Cycling Track", "sports"),
  am("elderly-court", "Elderly Court", "family"),
  am("orchard-garden", "Orchard Garden", "greens"),
  am("open-lawn", "Open Lawn", "greens"),
  am("leisure-park", "Leisure Park", "greens"),
  am("lap-pool", "Lap Pool", "wellness"),
  am("kids-pool", "Kids’ Pool", "family"),
  am("pool-table-tennis", "Pool Table Tennis", "sports"),
  am("multipurpose-sports-court", "Multipurpose Sports Court", "sports"),
  am("squash-courts", "Squash Courts", "sports"),
  am("indoor-kids-play-area", "Indoor Kids Play Area", "family"),
  am("seating-lounge", "Seating Lounge", "club"),
  am("outdoor-deck", "Outdoor Deck", "greens"),
  am("games-room", "Games Room", "club"),
  am("mini-theatre", "Mini Theatre", "club"),
  am("dance-studio", "Dance Studio", "wellness"),
  am("creche", "Creche", "family"),
];

export const floorPlans = {
  eyebrow: "Floor Plans",
  title: "Explore your home layout",
  plans: [
    {
      id: "3bhk",
      tab: "3 BHK",
      caption: "Brochure Master Plan",
      image: `${A}/master-plan.jpg`,
      sizes: "1,700 – 2,100 Sq.Ft.",
    },
    {
      id: "4bhk",
      tab: "4 BHK",
      caption: "Aerial Site View",
      image: `${A}/site-aerial.jpg`,
      sizes: "2,700 Sq.Ft.",
    },
  ],
};

export const gallery = {
  eyebrow: "Luxury Experience",
  title: "Gallery",
  note: "The gallery includes a site photograph, conceptual renders and representative images. Tap any image to view it in full.",
  images: [
    { src: `${A}/site-aerial.jpg`, alt: "Aerial site view of Eldeco Sigma 3" },
    { src: `${A}/club-entrance.jpg`, alt: "Grand clubhouse entrance" },
    { src: `${A}/living-room.jpg`, alt: "Living room render" },
    { src: `${A}/jogging-track.jpg`, alt: "Landscaped jogging track" },
    { src: `${A}/tower-drop-off.jpg`, alt: "Tower drop-off" },
    { src: `${A}/entrance-lobby.jpg`, alt: "Entrance lobby" },
    { src: `${A}/balcony.jpg`, alt: "Balcony with skyline view" },
    { src: `${A}/living-dining.jpg`, alt: "Living and dining area" },
    { src: `${A}/outdoor-sitting.jpg`, alt: "Outdoor sitting area" },
    { src: `${A}/pickleball-court.jpg`, alt: "Pickleball court" },
    { src: `${A}/kids-play-area.jpg`, alt: "Kids play area" },
    { src: `${A}/bedroom.jpg`, alt: "Bedroom render" },
  ],
};

export const location = {
  eyebrow: "Location Advantages",
  title: "The perfect place, in the perfect location",
  map: `${A}/location-map-preview.jpg`,
  mapFull: `${A}/location-map.jpg`,
  points: [
    { name: "Fortis Hospital", km: 2.6, type: "Healthcare" },
    { name: "Delta 1 Metro Station", km: 5.8, type: "Metro" },
    { name: "Pari Chowk Metro Station", km: 6.1, type: "Metro" },
    { name: "Noida–Greater Noida Expressway", km: 7, type: "Expressway" },
    { name: "Yamuna Expressway", km: 7, type: "Expressway" },
  ],
};

export const developer = {
  eyebrow: "About Developer",
  title: "Eldeco Group — building since 1975",
  body:
    "Eldeco Group is an established real estate developer with a presence across North India. Founded in 1975, the group has developed residential communities, integrated townships, commercial spaces and industrial properties across markets including Noida, Greater Noida, Lucknow and Kanpur. Its approach combines contemporary architecture, functional home layouts, landscaped surroundings and community amenities. Eldeco Sigma 3 brings this focus on thoughtfully planned living to Sector Sigma 3, Greater Noida.",
  image: `${A}/banner-skyline.jpg`,
};

export const footer = {
  projectRera: "Coming Soon",
  agentRera: "UPRERAAGT10202",
  disclaimerShort:
    "The content provided on this website is for information purposes only and does not constitute an offer to avail any service. The prices mentioned are subject to change without prior notice, and the availability of properties mentioned is not guaranteed.",
  disclaimerFull:
    "The images displayed on the website are for representation purposes only and may not reflect the actual properties accurately. Please note that this is an informational property enquiry website. We may share data with Real Estate Regulatory Authority (RERA) registered brokers/companies for further processing as required. We may also send updates and information to the mobile number or email ID registered with us. All rights reserved. The content, design, and information on this website are protected by copyright and other intellectual property rights. Any unauthorized use or reproduction of the content may violate applicable laws. For accurate and up-to-date information regarding services, pricing, availability, and any other details, it is advisable to contact us directly through the provided contact information on this website.",
  consent:
    "I authorize company representatives to Call, SMS, Email or WhatsApp me about its products and offers. This consent overrides any registration for DNC/NDNC.",
};
