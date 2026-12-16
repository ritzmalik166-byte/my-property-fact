"use client";

import { EnquiryModalProvider } from "@/eld-g-noida/context/EnquiryModalContext";
import SmoothScroll from "@/eld-g-noida/components/SmoothScroll";
import Header from "@/eld-g-noida/components/Header";
import Hero from "@/eld-g-noida/components/Hero";
import About from "@/eld-g-noida/components/About";
import Highlights from "@/eld-g-noida/components/Highlights";
import { specifications } from "@/eld-g-noida/config/content";
import PriceList from "@/eld-g-noida/components/PriceList";
import Amenities from "@/eld-g-noida/components/Amenities";
import FloorPlans from "@/eld-g-noida/components/FloorPlans";
import Gallery from "@/eld-g-noida/components/Gallery";
import Location from "@/eld-g-noida/components/Location";
import Contact from "@/eld-g-noida/components/Contact";
import Footer from "@/eld-g-noida/components/Footer";
import EnquiryModal from "@/eld-g-noida/components/EnquiryModal";
import FloatingEnquiry from "@/eld-g-noida/components/FloatingEnquiry";

/**
 * Eldeco New Launch, Greater Noida — green theme landing page.
 * Section order follows the design.
 */
/** Every route (main + /1 … /10) renders this; only `campaignKey` changes lead routing. */
export default function LandingPage({ campaignKey = "home" }) {
  return (
    <EnquiryModalProvider campaignKey={campaignKey}>
      <SmoothScroll>
        <Header />
        <main>
          <Hero />
          <About />
          <Highlights />
          <PriceList />
          <Highlights id="specifications" data={specifications} tone="light" label="Specifications" reverse locked />
          <Amenities />
          <FloorPlans />
          {/* <Gallery />  */}
          <Location />
          <Contact />
        </main>
        <Footer />
      </SmoothScroll>
      <FloatingEnquiry />
      <EnquiryModal />
    </EnquiryModalProvider>
  );
}
