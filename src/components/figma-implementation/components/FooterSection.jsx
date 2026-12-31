'use client';

import Link from 'next/link';
import { getSafeOptimizedImageProps } from '@/lib/optimizedImage';
import { FOOTER_COMPANY_LINKS, FOOTER_RESOURCE_LINKS, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards } from '../animations/scrollAnimations';

function FooterLink({ item }) {
  return item.href.startsWith('#') ? (
    <a href={item.href}>{item.label}</a>
  ) : (
    <Link href={item.href}>{item.label}</Link>
  );
}

export default function FooterSection() {
  const sectionRef = useScrollAnimation((el) => {
    animateSectionCards(el, '.mpf-footer-anim', 0.08);
  }, []);

  const footerBgProps = getSafeOptimizedImageProps({
    src: asset('870cd592cceca6e0.png'),
    alt: '',
    width: 1438,
    height: 546,
    sizes: '100vw',
    quality: 70,
  });
  const brandLogoProps = getSafeOptimizedImageProps({
    src: asset('d5856b2503334d00.png'),
    alt: 'My Property Fact',
    width: 218,
    height: 172,
    sizes: '109px',
    quality: 75,
  });
  const mapPreviewProps = getSafeOptimizedImageProps({
    src: asset('0bdb6995b4e28457.png'),
    alt: 'Office location map at Sector 142, Noida',
    width: 360,
    height: 180,
    sizes: '(max-width: 767px) 100vw, 340px',
    quality: 70,
  });

  return (
    <footer ref={sectionRef} className="mpf-footer" id="mpf-footer">
      <img
        {...footerBgProps}
        alt=""
        aria-hidden="true"
        className="mpf-footer-bg"
        loading="lazy"
        decoding="async"
      />
      <div className="mpf-footer-overlay" aria-hidden="true" />

      <div className="mpf-container mpf-footer-inner">
        <div className="mpf-footer-grid">
          <div className="mpf-footer-col-left">
            <div className="mpf-footer-area-brand mpf-footer-anim">
              <img
                {...brandLogoProps}
                width={109}
                height={86}
                style={{ objectFit: 'contain' }}
                loading="lazy"
                decoding="async"
              />
              <p className="mpf-footer-desc">
                My Property Fact is your trusted platform for discovering the perfect real estate opportunities across India. We bring together verified properties, transparent data, smart tools to help you make informed decisions whether you&apos;re buying or investing.
              </p>

              <a
                href="https://www.google.com/search?q=mypropertyfact"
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
                    background: '#ffffff',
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
                  rel="noreferrer"
                  className="mpf-social-circle"
                  aria-label="My Property Fact on Facebook"
                >
                  <img src={asset('59b5e4563c51ee99.svg')} alt="" width={16} height={16} />
                </a>
                <a
                  href="https://x.com/my_propertyfact/"
                  target="_blank"
                  rel="noreferrer"
                  className="mpf-social-circle"
                  aria-label="My Property Fact on X"
                >
                  <img src={asset('bf9bbc9a92544774.svg')} alt="" width={16} height={16} />
                </a>
                <a
                  href="https://www.linkedin.com/company/my-property-fact/"
                  target="_blank"
                  rel="noreferrer"
                  className="mpf-social-circle"
                  aria-label="My Property Fact on LinkedIn"
                >
                  <img src={asset('ee1046ed9128d2a0.svg')} alt="" width={16} height={16} />
                </a>
                <a
                  href="https://www.youtube.com/@my.propertyfact/"
                  target="_blank"
                  rel="noreferrer"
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
                  background: '#12382c',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <img src={asset('0181ba42253b471c.svg')} alt="" width={18} height={18} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>Address</div>
                <p className="mpf-address-text">
                  6th Floor, Tower A1, Corporate Park, Sector 142, Noida, Uttar Pradesh, India
                </p>
              </div>
            </div>

            <div className="mpf-map-preview">
              <img
                {...mapPreviewProps}
                loading="lazy"
                decoding="async"
              />
              <a
                href="https://maps.google.com/?q=Tower+A1+Corporate+Park+Sector+142+Noida"
                target="_blank"
                rel="noreferrer"
                className="mpf-map-cta"
              >
                <span>View on Map</span>
                <img src={asset('0d77309dafa7e720.svg')} alt="" width={12} height={12} />
              </a>
            </div>
          </div>
        </div>

        <div className="mpf-footer-bottom">
          <span>© 2026 - mypropertyfact. All rights reserved.</span>
          <Link href="/" style={{ color: '#12382c', fontWeight: 500 }}>
            Back to Main Website
          </Link>
        </div>
      </div>
    </footer>
  );
}
