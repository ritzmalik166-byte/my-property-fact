"use client";

import { EnquiryModalProvider } from "@/eldeco-sigma-3/context/EnquiryModalContext";
import SmoothScroll from "@/eldeco-sigma-3/components/SmoothScroll";
import Header from "@/eldeco-sigma-3/components/Header";
import Hero from "@/eldeco-sigma-3/components/Hero";
import About from "@/eldeco-sigma-3/components/About";
import Highlights from "@/eldeco-sigma-3/components/Highlights";
import PriceList from "@/eldeco-sigma-3/components/PriceList";
import Amenities from "@/eldeco-sigma-3/components/Amenities";
import FloorPlans from "@/eldeco-sigma-3/components/FloorPlans";
import Gallery from "@/eldeco-sigma-3/components/Gallery";
import Location from "@/eldeco-sigma-3/components/Location";
import Contact from "@/eldeco-sigma-3/components/Contact";
import Footer from "@/eldeco-sigma-3/components/Footer";
import EnquiryModal from "@/eldeco-sigma-3/components/EnquiryModal";

/**
 * Eldeco Sigma 3 — green theme landing page (Figma "ELDECO SIGMA 3 Green theme").
 * Section order follows the design.
 */
export default function LandingPage() {
  return (
    <EnquiryModalProvider>
      <SmoothScroll>
        <Header />
        <main>
          <Hero />
          <About />
          <Highlights />
          <PriceList />
          <Amenities />
          <FloorPlans />
          <Gallery />
          <Location />
          <Contact />
        </main>
        <Footer />
      </SmoothScroll>
      <EnquiryModal />
    </EnquiryModalProvider>
  );
}
