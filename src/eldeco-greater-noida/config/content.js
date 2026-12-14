/**
 * Eldeco Greater Noida landing — all page copy and asset paths in one place.
 * Assets live in /public/eldeco-greater-noida.
 */

const A = "/eldeco-greater-noida";

export const site = {
  name: "Eldeco Greater Noida",
  tagline: "Inspired by the 5 Elements. Designed for Life.",
  location: "Greater Noida",
  logo: `${A}/eldeco-logo.png`,
  leaf: `${A}/leaf.png`,
  startingPrice: "₹ 1.89 Cr*",
};

export const leadConfig = {
  /** Optional Google Apps Script endpoint; leave empty to send leads to CRM only. */
  scriptUrl: "https://script.google.com/macros/s/AKfycbwNq_m4r_WuWN3jeE0O2tBokEtzqmZLn8_yJ12sk4CQzsOz9nLOn0uJjCMdgVFfrsdngQ/exec",
  sheetName: "Google",
  landingPath: "/eldeco-greater-noida",
  thankYouPath: "/eldeco-greater-noida/thank-you",
  sessionSubmittedKey: "eldeco-greater-noida-lead-submitted",
  autoPopupDelayMs: 14000,
  crm: {
    project: "Eldeco Greater Noida",
    city: "Greater Noida",
    location: "Greater Noida",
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
  eyebrow: "Unveiling Soon in Greater Noida",
  titleTop: "Eldeco Group",
  titleBottom: "A New Address of Elevated Living",
  tagline: "Inspired by the 5 Elements. Designed for Life.",
  /** Campaign banner artwork, one file per screen size (see Hero.jsx). */
  banner: {
    desktop: { src: `${A}/desktop-eldeco-greater-noida.jpeg`, width: 5003, height: 2618 },
    tablet: { src: `${A}/tab-eldeco-greater-noida.jpeg`, width: 5000, height: 5000 },
    mobile: { src: `${A}/mobile-eldeco-greater-noida.jpeg`, width: 2813, height: 5000 },
  },
  bannerAlt: "Eldeco — Wellness in its purest essence. 3 & 4 BR life-rich homes starting ₹ 1.89 Cr*, unveiling soon in Greater Noida",
  /** Still used by the enquiry popup's side panel. */
  imageDesktop: `${A}/banner-skyline.jpg`,
  imageMobile: `${A}/banner-skyline-mobile.jpg`,
  configs: "Spacious 3 & 4 BR Life-Rich Homes",
  price: "₹ 1.89 Cr*",
  eoi: [
    { label: "3 BR", value: "₹5 Lakh" },
    { label: "4 BR", value: "₹7 Lakh" },
  ],
  facts: [
    { value: "7", label: "Standalone Towers" },
    { value: "7.5", unit: "Acres", label: "With Green Views" },
    { value: "4.42", unit: "Acres", label: "Landscaped Greens" },
  ],
};

export const marqueeItems = [
  "3 & 4 BR Life-Rich Homes",
  "4-Side Open Plot",
  "7 Standalone Towers",
  "7.5 Acres",
  "All Corner Residences",
  "Just 4 Residences per Floor",
  "4.42 Acres of Landscaped Greens",
  "Unveiling Soon in Greater Noida",
];

export const overview = {
  eyebrow: "About the Project",
  title: "A new address of elevated living",
  body:
    "A new address of elevated living by Eldeco Group, unveiling soon in Greater Noida. Inspired by the 5 elements and designed for life, the community brings together spacious 3 & 4 BR life-rich homes in 7 standalone towers across 7.5 acres. Set on a 4-side open plot with a wide access road, every residence is a corner home — with just 4 residences per floor, 11 ft. clear floor-to-ceiling heights and uninterrupted green views over 4.42 acres of landscaped greens. A world of club and recreational amenities, from 3 swimming pools to a mini theatre and dance studio, completes everyday living.",
  images: {
    main: `${A}/living-room.jpg`,
    tall: `${A}/architecture-mobile.jpg`,
    small: `${A}/bedroom.jpg`,
  },
};

export const stats = [
  { value: 7, suffix: "", unit: "Towers", label: "Standalone, with green views" },
  { value: 4, suffix: "", unit: "Homes", label: "Per floor — all corner residences" },
  { value: 11, suffix: "", unit: "Ft.", label: "Clear floor-to-ceiling height" },
  { value: 3, suffix: "", unit: "Pools", label: "Swimming pools in the club" },
];

export const highlights = {
  eyebrow: "Highlights",
  title: "Planning that sets us apart & premium specifications",
  items: [
    { title: "4-side open plot with wide access road", image: `${A}/site-aerial.jpg` },
    { title: "7 standalone towers across 7.5 acres with green views", image: `${A}/tower-drop-off.jpg` },
    { title: "All corner residences", image: `${A}/balcony.jpg` },
    { title: "Just 4 residences per floor", image: `${A}/entrance-lobby.jpg` },
    { title: "4.42 acres of landscaped greens", image: `${A}/outdoor-sitting.jpg` },
    { title: "Uninterrupted green views from all residences", image: `${A}/jogging-track.jpg` },
    { title: "11 ft. clear floor-to-ceiling height", image: `${A}/living-room.jpg` },
    { title: "All-weather split AC in living and bedrooms", image: `${A}/bedroom.jpg` },
    { title: "Imported stone flooring in living, dining & kitchen", image: `${A}/living-dining.jpg` },
    { title: "Laminated wooden flooring in bedrooms", image: `${A}/bedroom.jpg` },
    { title: "Well-planned kitchen with spacious utility", image: `${A}/living-dining.jpg` },
    { title: "Column-free spacious bedrooms", image: `${A}/bedroom.jpg` },
    { title: "Grand double-height tower lobbies", image: `${A}/club-entrance.jpg` },
  ],
};

export const pricing = {
  eyebrow: "Price List",
  title: "Explore residences & request pricing",
  note: "Configurations, areas and availability are subject to confirmation. Contact us for the latest details.",
  units: [
    {
      id: "3bhk-2t",
      name: "3 BR + 2T",
      size: 1700,
      price: "₹ 1.89 Cr*",
      priceOnRequest: false,
      eoi: "₹5 Lakh EOI",
      image: `${A}/living-room.jpg`,
      perks: ["Approx. 1,700 Sq.Ft.", "2 Toilets", "All corner residence"],
    },
    {
      id: "3bhk-3t",
      name: "3 BR + 3T",
      size: 2100,
      price: "On Request",
      priceOnRequest: true,
      eoi: "₹5 Lakh EOI",
      image: `${A}/bedroom.jpg`,
      perks: ["Approx. 2,100 Sq.Ft.", "3 Toilets", "Generous family layout"],
    },
    {
      id: "4bhk",
      name: "4 BR",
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
  { id: "club", label: "Club & Recreation" },
];

/** "A World of Club and Recreational Amenities" */
export const amenities = [
  am("swimming-pool-with-jacuzzi", "3 Swimming Pools", "wellness"),
  am("badminton-courts", "2 Badminton Courts", "sports"),
  am("pickleball-courts", "2 Pickleball Courts", "sports"),
  am("multipurpose-sports-court", "Multipurpose Sports Court", "sports"),
  am("gymnasium", "Fully Equipped Gym", "wellness"),
  am("squash-courts", "Squash Court", "sports"),
  am("mini-theatre", "Mini Theatre", "club"),
  am("dance-studio", "Dance Studio", "wellness"),
  am("games-room", "Games Room", "club"),
  am("banquet-hall", "Recreational Hall", "club"),
  am("kids-play-area", "Kids’ Play Area", "family"),
  am("creche", "Creche", "family"),
];

export const floorPlans = {
  eyebrow: "Floor Plans",
  title: "Explore your home layout",
  plans: [
    {
      id: "3bhk",
      tab: "3 BR",
      caption: "Brochure Master Plan",
      image: `${A}/master-plan.jpg`,
      sizes: "1,700 – 2,100 Sq.Ft.",
    },
    {
      id: "4bhk",
      tab: "4 BR",
      caption: "Aerial Site View",
      image: `${A}/site-aerial.jpg`,
      sizes: "2,700 Sq.Ft.",
    },
  ],
};

export const gallery = {
  eyebrow: "Luxury Experience",
  title: "Gallery",
  note: "Conceptual renders and representative images. Tap any image to view it in full.",
  images: [
    { src: `${A}/site-aerial.jpg`, alt: "Aerial view — representative image" },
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
    "Eldeco Group is an established real estate developer with a presence across North India. Founded in 1975, the group has developed residential communities, integrated townships, commercial spaces and industrial properties across markets including Noida, Greater Noida, Lucknow and Kanpur. Its approach combines contemporary architecture, functional home layouts, landscaped surroundings and community amenities. This new address in Greater Noida — inspired by the 5 elements and designed for life — brings that focus on thoughtfully planned living to a new community.",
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
