"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FiYoutube } from "react-icons/fi";
import { useSiteData } from "@/app/_global_components/contexts/SiteDataContext";
import FooterCityLinksSection from "./FooterCityLinksSection";
import AskAiSummary from "./AskAiSummary";
import { unpackRows } from "@/lib/packRows";
import { useDeferredStylesheet } from "@/lib/useDeferredStylesheet";
import { ENABLE_NAVRATRI_THEME } from "@/config/themeFlags";
import {
  isFooterNavScrollPending,
  markFooterNavScrollTop,
  peekListingReturnState,
  scrollWindowToTop,
} from "@/lib/listingScrollRestore";

const FOOTER_IN_VIEW_CLASS = "mpf-footer-in-view";
const FOOTER_PHONE_HREF = "tel:+918920024793";
const FOOTER_EMAIL_HREF = "mailto:social@mypropertyfact.com";
const FOOTER_MAP_SRC =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3506.22059770138!2d77.411435!3d28.50301!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce9cc1ae0ebad%3A0xc60e4de11898150c!2sMy%20Property%20Fact!5e0!3m2!1sen!2sin!4v1796587314656!5m2!1sen!2sin";
const FOOTER_GMB_HREF = "https://maps.app.goo.gl/KDTyn61YoLTgAqdPA";
const GOOGLE_PREFERRED_SOURCE_HREF =
  "https://www.google.com/preferences/source?q=mypropertyfact.in";

const contentSnapTransition = {
  duration: 0.45,
  times: [0, 0.55, 0.78, 1],
  ease: [0.16, 1.2, 0.3, 1],
  repeat: Infinity,
  repeatDelay: 2.1,
};

export default function NewFooterDesign({
  compactTop = false,
  cityList: packedCityList,
}) {
  useDeferredStylesheet(() => import("./newfooter.css"));
  const reduceMotion = useReducedMotion();
  const { cityList: contextCityList = [] } = useSiteData();
  const cityListProp = useMemo(() => unpackRows(packedCityList), [packedCityList]);
  const cityList = cityListProp ?? contextCityList;
  const footerRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!isFooterNavScrollPending()) return undefined;

    const saved = peekListingReturnState();
    if (saved?.pathname === pathname) return undefined;

    scrollWindowToTop();
    const frame = window.requestAnimationFrame(() => {
      scrollWindowToTop();
      window.requestAnimationFrame(scrollWindowToTop);
    });
    const timer = window.setTimeout(scrollWindowToTop, 80);
    const lateTimer = window.setTimeout(scrollWindowToTop, 220);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(lateTimer);
    };
  }, [pathname]);

  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;

    const root = document.documentElement;
    const observer = new IntersectionObserver(
      ([entry]) => {
        root.classList.toggle(
          FOOTER_IN_VIEW_CLASS,
          Boolean(entry?.isIntersecting),
        );
      },
      { threshold: 0.02, rootMargin: "0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.classList.remove(FOOTER_IN_VIEW_CLASS);
    };
  }, []);

  return (
    <div>
      <FooterCityLinksSection cityList={cityList} />
      <footer
        ref={footerRef}
        className={`mpf-fv2${compactTop ? " compact-top" : ""}${ENABLE_NAVRATRI_THEME ? " mpf-fv2--navratri" : ""}`}
      >
        <div className="mpf-fv2__top">
          <div className="mpf-fv2__brand">
            <Link
              href="/"
              className="mpf-fv2__logo"
              title="My Property Fact"
              aria-label="Go to My Property Fact home"
              prefetch
              onClick={markFooterNavScrollTop}
            >
              <img
                src="/mpf-footer-logo-v2.png"
                alt="My Property Fact"
                title="My Property Fact"
                width={114}
                height={87}
              />
            </Link>
            <p className="mpf-fv2__desc">
              My Property Fact is your trusted platform for discovering the
              perfect real estate opportunities across India.
            </p>
            <a
              href={GOOGLE_PREFERRED_SOURCE_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="mpf-fv2__gbtn"
              title="Add My Property Fact as a preferred source on Google"
            >
              <span className="mpf-fv2__gbtn-g" aria-hidden="true">
                <svg viewBox="0 0 48 48" width="18" height="18">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.59 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
              </span>
              <motion.span
                initial={false}
                animate={reduceMotion ? { x: 0 } : { x: [-14, 3, -1, 0] }}
                transition={reduceMotion ? { duration: 0 } : contentSnapTransition}
              >
                Add as a preferred source on Google
              </motion.span>
              <span className="mpf-fv2__gbtn-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </span>
            </a>
            <AskAiSummary
              name="My Property Fact"
              url="https://www.mypropertyfact.com"
              style={{ marginTop: 22, fontWeight: 600, color: "#7a1f2b" }}
            />
          </div>

          <nav className="mpf-fv2__col" aria-label="Company">
            <div className="mpf-fv2__heading">Company</div>
            <ul>
              <li><Link href="/about-us" title="About MPF" onClick={markFooterNavScrollTop}>About MPF</Link></li>
              <li><Link href="/projects/commercial" title="Commercial Projects" target="_blank" rel="noopener noreferrer">Commercial</Link></li>
              <li><Link href="/projects/new-launches" title="New Launch Projects" target="_blank" rel="noopener noreferrer">New Launches</Link></li>
              <li><Link href="/projects/residential" title="Residential Projects" target="_blank" rel="noopener noreferrer">Residential</Link></li>
              <li><Link href="/privacy-policy" title="Privacy Policy" onClick={markFooterNavScrollTop}>Privacy Policy</Link></li>
            </ul>
          </nav>

          <nav className="mpf-fv2__col" aria-label="Resources">
            <div className="mpf-fv2__heading">Resources</div>
            <ul>
              <li><Link href="/join-our-team" title="Join our team — careers at My Property Fact" onClick={markFooterNavScrollTop}>Join Our Team</Link></li>
              <li><Link href="/blog" title="My Property Fact Blog" onClick={markFooterNavScrollTop}>Blog</Link></li>
              <li><Link href="/contact-us" title="Contact My Property Fact" onClick={markFooterNavScrollTop}>Contact Us</Link></li>
              <li><a href={FOOTER_PHONE_HREF} title="Sales Enquiry — +91 8920024793">Sales Enquiry</a></li>
            </ul>
          </nav>

          <div className="mpf-fv2__map">
            <iframe
              src={FOOTER_MAP_SRC}
              title="My Property Fact office location on Google Maps"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <div className="mpf-fv2__address">
              <div className="mpf-fv2__address-label">Address</div>
              <p>7th Floor, Tower A2, Corporate Park, Sector 142, Noida 201305, Uttar Pradesh, India</p>
            </div>
            <a
              href={FOOTER_GMB_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="mpf-fv2__map-link"
              aria-label="Open My Property Fact on Google Maps"
              title="View My Property Fact on Google Maps"
            >
              <span className="mpf-sr-only">
                View My Property Fact Noida office on Google Maps
              </span>
            </a>
          </div>
        </div>

        <div className="mpf-fv2__strip">
          <div className="mpf-fv2__connect">
            <span className="mpf-fv2__strip-label">Connect us</span>
            <a href={FOOTER_EMAIL_HREF} title="social@mypropertyfact.com">social@mypropertyfact.com</a>
            <span className="mpf-fv2__sep" aria-hidden="true" />
            <a href={FOOTER_PHONE_HREF} title="+91 8920024793">+(91) 8920024793</a>
          </div>
          <div className="mpf-fv2__follow">
            <span className="mpf-fv2__strip-label">Follow us</span>
            <div className="mpf-fv2__social">
              <a href="https://www.facebook.com/mypropertyfact1/" target="_blank" rel="noopener noreferrer" aria-label="My Property Fact on Facebook"><FaFacebookF aria-hidden="true" /></a>
              <a href="https://x.com/my_propertyfact" target="_blank" rel="noopener noreferrer" aria-label="My Property Fact on X"><FaXTwitter aria-hidden="true" /></a>
              <a href="https://www.instagram.com/my.property.fact/" target="_blank" rel="noopener noreferrer" aria-label="My Property Fact on Instagram"><FaInstagram aria-hidden="true" /></a>
              <a href="https://www.linkedin.com/company/my-property-fact/" target="_blank" rel="noopener noreferrer" aria-label="My Property Fact on LinkedIn"><FaLinkedinIn aria-hidden="true" /></a>
              <a href="https://www.youtube.com/@my.propertyfact/" target="_blank" rel="noopener noreferrer" aria-label="My Property Fact on YouTube"><FiYoutube aria-hidden="true" /></a>
            </div>
          </div>
        </div>

        <div className="mpf-fv2__skyline" aria-hidden="true">
          <img
            src="/footer-india-skyline.png?v=2"
            alt="Indian cityscape skyline — My Property Fact"
            title="Indian cityscape skyline — My Property Fact"
            width={1440}
            height={296}
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="mpf-fv2__bottom">
          <p className="mpf-fv2__disclaimer">
            The content and data are for informative purposes only and may be
            prone to inaccuracy and inconsistency. We do not take any
            responsibility for data mismatches and strongly advise viewers to do their own detailed research before making any investment or
            purchase-related decisions.
          </p>
          <p className="mpf-fv2__copy">© 2026 My Property Fact. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
