import { EnquiryProvider } from "@/eldeco-greater-noida/context/EnquiryContext";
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
  name: "Eldeco Greater Noida",
  description:
    "A new address of elevated living by Eldeco Group in Greater Noida — spacious 3 & 4 BR homes in 7 standalone towers across 7.5 acres.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Greater Noida",
    addressRegion: "Uttar Pradesh",
    addressCountry: "IN",
  },
  url: "https://mypropertyfact.in/eldeco-greater-noida",
  image: "https://mypropertyfact.in/eldeco-greater-noida/desktop-eldeco-greater-noida.jpeg",
};

/**
 * Full Eldeco Greater Noida landing page. Every route (home + /1 … /10) renders this;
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
