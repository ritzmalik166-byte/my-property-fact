import { EnquiryProvider } from "@/eldeco-sigma3/context/EnquiryContext";
import SmoothScroll from "@/eldeco-sigma3/components/SmoothScroll";
import Navbar from "@/eldeco-sigma3/components/Navbar";
import Hero from "@/eldeco-sigma3/components/Hero";
import Marquee from "@/eldeco-sigma3/components/Marquee";
import Overview from "@/eldeco-sigma3/components/Overview";
import Stats from "@/eldeco-sigma3/components/Stats";
import Highlights from "@/eldeco-sigma3/components/Highlights";
import Pricing from "@/eldeco-sigma3/components/Pricing";
import Amenities from "@/eldeco-sigma3/components/Amenities";
import FloorPlans from "@/eldeco-sigma3/components/FloorPlans";
import Gallery from "@/eldeco-sigma3/components/Gallery";
import Location from "@/eldeco-sigma3/components/Location";
import Contact from "@/eldeco-sigma3/components/Contact";
import Footer from "@/eldeco-sigma3/components/Footer";
import FloatingActions from "@/eldeco-sigma3/components/FloatingActions";
import EnquiryModal from "@/eldeco-sigma3/components/EnquiryModal";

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
  url: "https://mypropertyfact.in/eldeco-sigma3",
  image: "https://mypropertyfact.in/eldeco-sigma3/banner-skyline.jpg",
};

export default function EldecoSigma3Page() {
  return (
    <EnquiryProvider>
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
