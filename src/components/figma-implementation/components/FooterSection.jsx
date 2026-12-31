'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FaInstagram } from 'react-icons/fa';
import { FOOTER_COMPANY_LINKS, FOOTER_RESOURCE_LINKS, asset } from '../data/mpfData';
import { gsap, prefersReducedMotion } from '../animations/mpfGsap';

const FOOTER_GMB_EMBED_SRC =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3506.22059770138!2d77.411435!3d28.50301!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce9cc1ae0ebad%3A0xc60e4de11898150c!2sMy%20Property%20Fact!5e0!3m2!1sen!2sin!4v1796587314656!5m2!1sen!2sin';
const FOOTER_GMB_HREF = 'https://maps.app.goo.gl/KDTyn61YoLTgAqdPA';

function FooterLink({ item }) {
  const isExternalOrProto = item.href.startsWith('#') || item.href.startsWith('tel:') || item.href.startsWith('mailto:');
  return isExternalOrProto ? (
    <a href={item.href}>{item.label}</a>
  ) : (
    <Link href={item.href}>{item.label}</Link>
  );
}

export default function FooterSection() {
  const sectionRef = useRef(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return undefined;

    const nodes = el.querySelectorAll('.mpf-footer-anim');
    if (!nodes.length) return undefined;

    const reveal = () => {
      if (animatedRef.current) return;
      animatedRef.current = true;
      gsap.killTweensOf(nodes);
      gsap.fromTo(
        nodes,
        { y: 18, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: { amount: 0.16, from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity,willChange',
        }
      );
    };

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 100) {
      reveal();
      return undefined;
    }

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            reveal();
            observer.disconnect();
          }
        },
        { rootMargin: '120px 0px', threshold: 0.01 }
      );
      observer.observe(el);
      return () => {
        observer.disconnect();
      };
    }

    reveal();
    return undefined;
  }, []);

  return (
    <footer ref={sectionRef} className="mpf-footer" id="mpf-footer">
      <Image
        src={asset('Footer_img2.png')}
        alt=""
        aria-hidden="true"
        width={1438}
        height={546}
        sizes="100vw"
        quality={75}
        loading="lazy"
        className="mpf-footer-bg"
      />
      <div className="mpf-footer-overlay" aria-hidden="true" />

      <div className="mpf-container mpf-footer-inner">
        <div className="mpf-footer-grid">
          <div className="mpf-footer-col-left">
            <div className="mpf-footer-area-brand mpf-footer-anim">
              <Image
                src={asset('d5856b2503334d00.png')}
                alt="My Property Fact"
                width={109}
                height={86}
                sizes="109px"
                quality={88}
                loading="lazy"
                style={{ objectFit: 'contain' }}
              />
              <p className="mpf-footer-desc">
                My Property Fact is your trusted platform for discovering the perfect real estate opportunities across India. We bring together verified properties, transparent data, smart tools to help you make informed decisions whether you&apos;re buying or investing.
              </p>

              <a
                href="https://www.google.com/preferences/source?q=mypropertyfact.in"
                target="_blank"
                rel="noreferrer"
                className="mpf-google-source-btn"
              >
                <span>Add as a preferred source on Google</span>
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 999,
                    background: 'var(--mpf-white)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <img src={asset('9b3a11817d28f9a1.svg')} alt="" width={15} height={15} />
                </span>
              </a>
            </div>

            <div className="mpf-footer-area-follow mpf-footer-anim">
              <div className="mpf-follow-label">FOLLOW US</div>
              <div className="mpf-social-circles">
                <a
                  href="https://www.facebook.com/mypropertyfact1/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mpf-social-circle"
                  aria-label="My Property Fact on Facebook"
                >
                  <img src={asset('59b5e4563c51ee99.svg')} alt="" width={16} height={16} />
                </a>
                <a
                  href="https://x.com/my_propertyfact"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mpf-social-circle"
                  aria-label="My Property Fact on X"
                >
                  <img src={asset('bf9bbc9a92544774.svg')} alt="" width={16} height={16} />
                </a>
                <a
                  href="https://www.instagram.com/my.property.fact/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mpf-social-circle"
                  aria-label="My Property Fact on Instagram"
                >
                  <FaInstagram size={16} aria-hidden="true" />
                </a>
                <a
                  href="https://www.linkedin.com/company/my-property-fact/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mpf-social-circle"
                  aria-label="My Property Fact on LinkedIn"
                >
                  <img src={asset('ee1046ed9128d2a0.svg')} alt="" width={16} height={16} />
                </a>
                <a
                  href="https://www.youtube.com/@my.propertyfact/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mpf-social-circle"
                  aria-label="My Property Fact on YouTube"
                >
                  <img src={asset('294520d417542ef7.svg')} alt="" width={16} height={16} />
                </a>
              </div>
            </div>
          </div>

          <div className="mpf-footer-col-company">
            <div className="mpf-footer-area-company mpf-footer-anim">
              <h3 className="mpf-footer-col-title">Company</h3>
              <ul className="mpf-footer-links">
                {FOOTER_COMPANY_LINKS.map((item) => (
                  <li key={item.label}>
                    <FooterLink item={item} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="mpf-footer-connect mpf-footer-area-connect mpf-footer-anim">
              <h3 className="mpf-footer-col-title">Connect Us</h3>
              <a href="mailto:social@mypropertyfact.com" className="mpf-connect-row">
                <span className="mpf-connect-icon">
                  <img src={asset('964a82b5cc7a4f36.svg')} alt="" width={16} height={16} />
                </span>
                <span>social@mypropertyfact.com</span>
              </a>
              <a href="tel:+918920024793" className="mpf-connect-row">
                <span className="mpf-connect-icon">
                  <img src={asset('6824b62fc7ca5c6f.svg')} alt="" width={16} height={16} />
                </span>
                <span>+(91)8920024793</span>
              </a>
            </div>
          </div>

          <div className="mpf-footer-area-resources mpf-footer-anim">
            <h3 className="mpf-footer-col-title">Resources</h3>
            <ul className="mpf-footer-links">
              {FOOTER_RESOURCE_LINKS.map((item) => (
                <li key={item.label}>
                  <FooterLink item={item} />
                </li>
              ))}
            </ul>
          </div>

          <div className="mpf-address-card mpf-footer-area-address mpf-footer-anim">
            <div className="mpf-address-head">
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'var(--mpf-green)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <img src={asset('0181ba42253b471c.svg')} alt="" width={18} height={18} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--mpf-black)' }}>Address</div>
                <p className="mpf-address-text">
                  7th Floor, Tower A2, Corporate Park, Sector 142, Noida 201305, Uttar Pradesh, India
                </p>
              </div>
            </div>

            <div className="mpf-map-preview">
              <iframe
                src={FOOTER_GMB_EMBED_SRC}
                title="My Property Fact office location on Google Maps"
                loading="lazy"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
              <a
                href={FOOTER_GMB_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="mpf-map-cta"
                aria-label="Open My Property Fact on Google Maps"
              >
                <span>View on Google Maps</span>
                <img src={asset('0d77309dafa7e720.svg')} alt="" width={12} height={12} />
              </a>
            </div>
          </div>
        </div>

        <div className="mpf-footer-bottom">
          <span>© 2026 - mypropertyfact. All rights reserved.</span>
          <Link href="/" style={{ color: 'var(--mpf-black)', fontWeight: 600 }}>
            Back to Main Website
          </Link>
        </div>
      </div>
    </footer>
  );
}
