import { EnquiryProvider } from "@/eldeco-sigma3/context/EnquiryContext";
import SmoothScroll from "./SmoothScroll";
import Navbar from "./Navbar";
import Hero from "./Hero";
import Marquee from "./Marquee";
import Overview from "./Overview";
import Stats from "./Stats";
import Highlights from "./Highlights";
import Pricing from "./Pricing";
import Amenities from "./Amenities";
import FloorPlans from "./FloorPlans";
import Gallery from "./Gallery";
import Location from "./Location";
import Contact from "./Contact";
import Footer from "./Footer";
import FloatingActions from "./FloatingActions";
import EnquiryModal from "./EnquiryModal";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ApartmentComplex",
  name: "Eldeco Sigma 3",
  description:
    "3 & 4 BHK residences by Eldeco Group in Sector Sigma 3, Greater Noida — 7 towers, G+30 storeys, 8-acre development with an approx. 1,00,000 sq.ft. clubhouse.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Greater Noida",
    addressRegion: "Uttar Pradesh",
    addressCountry: "IN",
    streetAddress: "Sector Sigma 3",
  },
  url: "https://mypropertyfact.in/eldeco-sigma3-backup",
  image: "https://mypropertyfact.in/eldeco-sigma3/banner-skyline.jpg",
};

/**
 * Full Eldeco Sigma 3 landing page. Every route (home + /1 … /10) renders this;
 * only `campaignKey` changes, which routes the enquiry forms (config/campaigns.js).
 */
export default function LandingPage({ campaignKey = "home" }) {
  return (
    <EnquiryProvider campaignKey={campaignKey}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SmoothScroll>
        <Navbar />
        <main>
          <Hero />
          <Marquee />
          <Overview />
          <Stats />
          <Highlights />
          <Pricing />
          <Amenities />
          <FloorPlans />
          <Gallery />
          <Location />
          <Contact />
        </main>
        <Footer />
        <FloatingActions />
        <EnquiryModal />
      </SmoothScroll>
    </EnquiryProvider>
  );
}
