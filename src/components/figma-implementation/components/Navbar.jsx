'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { getSafeOptimizedImageProps } from '@/lib/optimizedImage';
import { NAV_LINKS, asset } from '../data/mpfData';

function resolveActiveLabel(pathname) {
  if (!pathname) return 'Home';
  if (pathname.startsWith('/mpf/about') || pathname.startsWith('/about-us')) return 'About Us';
  if (pathname.startsWith('/mpf/contact') || pathname.startsWith('/contact')) return 'Contact';
  if (pathname.startsWith('/projects') || pathname.startsWith('/properties')) return 'Projects';
  if (pathname.startsWith('/blog')) return 'Blog';
  if (pathname === '/mpf' || pathname === '/mpf/') return 'Home';
  return 'Home';
}

export default function Navbar({ onPostProperty, onOpenContact, onOpenProfile, savedCount = 0 }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeLabel, setActiveLabel] = useState(() => resolveActiveLabel(pathname));

  useEffect(() => {
    setActiveLabel(resolveActiveLabel(pathname));
  }, [pathname]);

  return (
    <header className="mpf-navbar-wrap">
      <div className="mpf-container">
        <div className="mpf-navbar">
          <Link href="/mpf" className="mpf-brand-logo" aria-label="My Property Fact Home">
            <img
              {...getSafeOptimizedImageProps({
                src: asset('d3e523ead9464449.png'),
                alt: 'My Property Fact Logo',
                width: 176,
                height: 110,
                sizes: '88px',
                quality: 75,
              })}
              width={88}
              height={55}
              loading="eager"
              fetchPriority="high"
            />
          </Link>

          <nav className="mpf-nav-pill" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => {
              const isExternalOrHash = item.href.startsWith('#');
              const isActive = activeLabel === item.label;
              const cls = `mpf-nav-link ${isActive ? 'mpf-nav-link--active' : ''}`;
              return isExternalOrHash ? (
                <a
                  key={item.label}
                  href={item.href}
                  className={cls}
                  onClick={() => setActiveLabel(item.label)}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cls}
                  onClick={() => setActiveLabel(item.label)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mpf-nav-actions">
            <button
              type="button"
              className="mpf-icon-glass-btn"
              aria-label="Call Us"
              onClick={() => onOpenContact('Call Property Advisor')}
            >
              <img src={asset('9076c6684125ce2c.svg')} alt="" width={18} height={18} />
            </button>

            <button type="button" className="mpf-post-prop-btn" onClick={onPostProperty}>
              <span>Post Your Property</span>
              <span className="mpf-post-prop-circle" aria-hidden="true">
                <img src={asset('28ce9e167eb06532.svg')} alt="" width={16} height={16} />
              </span>
            </button>

            <button
              type="button"
              className="mpf-icon-glass-btn"
              aria-label={`Saved Properties and Profile (${savedCount})`}
              onClick={onOpenProfile}
              style={{ position: 'relative' }}
            >
              <img src={asset('058518376980b9c5.svg')} alt="" width={18} height={18} />
              {savedCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    minWidth: 18,
                    height: 18,
                    borderRadius: 999,
                    background: '#ca930b',
                    color: '#fff',
                    fontSize: 10,
                    fontWeight: 700,
                    display: 'grid',
                    placeItems: 'center',
                    paddingInline: 4,
                  }}
                >
                  {savedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              className="mpf-mobile-toggle"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              className="mpf-mobile-drawer"
              aria-label="Mobile Navigation"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {NAV_LINKS.map((item) =>
                item.href.startsWith('#') ? (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                )
              )}
              <button
                type="button"
                className="mpf-post-prop-btn"
                style={{ display: 'inline-flex', justifyContent: 'space-between', marginTop: 6 }}
                onClick={() => {
                  setMobileOpen(false);
                  onPostProperty();
                }}
              >
                <span>Post Your Property</span>
                <span className="mpf-post-prop-circle" aria-hidden="true">
                  <img src={asset('28ce9e167eb06532.svg')} alt="" width={16} height={16} />
                </span>
              </button>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
