'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Menu, Phone, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSiteData } from '@/app/_global_components/contexts/SiteDataContext';
import { filterHiddenBuilders } from '@/app/_global_components/hiddenBuilderUtils';
import { slimBuilderListForNav } from '@/lib/slimSiteCatalog';
import { NAV_LINKS, asset } from '../data/mpfData';
import MpfAccountMenu from './MpfAccountMenu';
import MpfOtpModal from './MpfOtpModal';

let mpfNavBuildersCache = null;
let mpfNavBuildersInflight = null;

async function fetchBuildersDirectFallback() {
  if (Array.isArray(mpfNavBuildersCache) && mpfNavBuildersCache.length > 0) {
    return mpfNavBuildersCache;
  }
  if (mpfNavBuildersInflight) {
    return mpfNavBuildersInflight;
  }

  const apiBase = String(process.env.NEXT_PUBLIC_API_URL || '').trim();

  mpfNavBuildersInflight = (async () => {
    const normalize = (data) => {
      const raw = Array.isArray(data?.builders)
        ? data.builders
        : Array.isArray(data)
          ? data
          : [];
      return slimBuilderListForNav(filterHiddenBuilders(raw)).filter(
        (b) => b?.builderName && b?.slugUrl
      );
    };

    try {
      const localRes = await fetch('/mpf/api/builders');
      if (localRes.ok) {
        const localData = await localRes.json();
        const cleaned = normalize(localData);
        if (cleaned.length > 0) {
          mpfNavBuildersCache = cleaned;
          return cleaned;
        }
      }
    } catch {
      // Fall back to direct backend API below
    }

    if (!apiBase) return [];

    try {
      const res = await fetch(`${apiBase}builder/get-all`);
      if (!res.ok) return [];
      const data = await res.json();
      const cleaned = normalize(data);
      if (cleaned.length > 0) {
        mpfNavBuildersCache = cleaned;
      }
      return cleaned;
    } catch {
      return [];
    } finally {
      mpfNavBuildersInflight = null;
    }
  })();

  return mpfNavBuildersInflight;
}

const CONTACT_PHONE_DISPLAY = '+91 8920024793';
const CONTACT_PHONE_HREF = 'tel:+918920024793';
const CONTACT_EMAIL = 'social@mypropertyfact.com';
const CONTACT_EMAIL_HREF = 'mailto:social@mypropertyfact.com';

function resolveActiveLabel(pathname) {
  if (!pathname) return 'Home';
  if (pathname.startsWith('/mpf/about') || pathname.startsWith('/about-us')) return 'About Us';
  if (pathname.startsWith('/mpf/contact') || pathname.startsWith('/contact')) return 'Contact';
  if (
    pathname.startsWith('/mpf/projects') ||
    pathname.startsWith('/mpf/builder') ||
    pathname.startsWith('/builder')
  ) {
    return 'Builders';
  }
  if (pathname.startsWith('/mpf/city') || pathname.startsWith('/city')) return 'Cities';
  if (pathname.startsWith('/mpf/blog') || pathname.startsWith('/blog')) return 'Blog';
  if (pathname === '/mpf' || pathname === '/mpf/') return 'Home';
  return 'Home';
}

function MegaNewBadge() {
  return (
    <span className="mpf-mega-new-badge" aria-hidden="true">
      {['N', 'e', 'w'].map((char, idx) => (
        <span
          key={char}
          className="mpf-mega-new-char"
          style={{ '--mpf-char-delay': `${(idx * 0.15).toFixed(2)}s` }}
        >
          {char}
        </span>
      ))}
    </span>
  );
}

export default function Navbar({
  onPostProperty,
  onOpenContact,
  onOpenProfile,
  savedCount = 0,
  disableStickyOnScroll = false,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    cityList = [],
    builderList = [],
    buildersLoading = false,
    ensureBuilderList,
  } = useSiteData();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState(null);
  const [activeLabel, setActiveLabel] = useState(() => resolveActiveLabel(pathname));
  const [activeMega, setActiveMega] = useState(null);
  const [builderSearchQuery, setBuilderSearchQuery] = useState('');
  const [localBuilders, setLocalBuilders] = useState(() => mpfNavBuildersCache || []);
  const [localBuildersLoading, setLocalBuildersLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authFlow, setAuthFlow] = useState('login');
  const [isScrolled, setIsScrolled] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const [spacerHeight, setSpacerHeight] = useState(79);

  const headerRef = useRef(null);
  const lastScrollYRef = useRef(0);
  const isScrolledRef = useRef(false);
  const builderSearchInputRef = useRef(null);
  const mobileBuilderSearchInputRef = useRef(null);

  useEffect(() => {
    if (disableStickyOnScroll) {
      isScrolledRef.current = false;
      setIsScrolled(false);
      setNavVisible(true);
      return undefined;
    }

    lastScrollYRef.current = typeof window !== 'undefined' ? window.scrollY : 0;

    const onScroll = () => {
      const currentY = window.scrollY;
      const lastY = lastScrollYRef.current;

      if (currentY <= 4) {
        if (isScrolledRef.current) {
          isScrolledRef.current = false;
          setIsScrolled(false);
        }
        setNavVisible(true);
        lastScrollYRef.current = currentY;
        return;
      }

      if (currentY > 120) {
        if (!isScrolledRef.current) {
          if (headerRef.current) {
            setSpacerHeight(Math.round(headerRef.current.getBoundingClientRect().height) || 87);
          }
          isScrolledRef.current = true;
          setIsScrolled(true);
          // Stay hidden when crossing threshold while scrolling down
          setNavVisible(currentY < lastY);
          lastScrollYRef.current = currentY;
          return;
        }

        if (currentY > lastY + 25) {
          setNavVisible(false);
          setActiveMega(null);
          lastScrollYRef.current = currentY;
        } else if (currentY < lastY - 15) {
          setNavVisible(true);
          lastScrollYRef.current = currentY;
        }
      } else if (!isScrolledRef.current) {
        lastScrollYRef.current = currentY;
      }
    };

    const onResize = () => {
      if (headerRef.current && window.scrollY <= 4) {
        setSpacerHeight(Math.round(headerRef.current.getBoundingClientRect().height) || 87);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [disableStickyOnScroll]);

  useEffect(() => {
    setActiveLabel(resolveActiveLabel(pathname));
    setActiveMega(null);
    setMobileOpen(false);
    setMobileAccordion(null);
    setBuilderSearchQuery('');
  }, [pathname]);

  useEffect(() => {
    if (!activeMega) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveMega(null);
        setBuilderSearchQuery('');
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeMega]);

  const resolvedBuilderList = useMemo(() => {
    if (Array.isArray(builderList) && builderList.length > 0) return builderList;
    return Array.isArray(localBuilders) ? localBuilders : [];
  }, [builderList, localBuilders]);

  const isBuildersLoading = Boolean(buildersLoading || localBuildersLoading);

  const loadBuildersResilient = useCallback(async () => {
    if (resolvedBuilderList.length > 0) return resolvedBuilderList;
    setLocalBuildersLoading(true);
    try {
      const directList = await fetchBuildersDirectFallback();
      if (directList.length > 0) {
        setLocalBuilders(directList);
        return directList;
      }
      if (typeof ensureBuilderList === 'function') {
        const ctxList = await ensureBuilderList().catch(() => []);
        if (Array.isArray(ctxList) && ctxList.length > 0) {
          mpfNavBuildersCache = ctxList;
          setLocalBuilders(ctxList);
          return ctxList;
        }
      }
      return [];
    } finally {
      setLocalBuildersLoading(false);
    }
  }, [resolvedBuilderList, ensureBuilderList]);

  useEffect(() => {
    if (resolvedBuilderList.length > 0) return undefined;
    const timer = setTimeout(() => {
      loadBuildersResilient();
    }, 250);
    return () => clearTimeout(timer);
  }, [resolvedBuilderList.length, loadBuildersResilient]);

  const openMegaMenu = useCallback(
    (menuKey) => {
      if (menuKey === 'builder') {
        loadBuildersResilient();
      }
      setActiveMega((prev) => {
        if (prev !== menuKey && menuKey !== 'builder') {
          setBuilderSearchQuery('');
        }
        return menuKey;
      });
    },
    [loadBuildersResilient]
  );

  useEffect(() => {
    if (
      (activeMega === 'builder' || mobileAccordion === 'builder') &&
      resolvedBuilderList.length === 0
    ) {
      loadBuildersResilient();
    }
  }, [activeMega, mobileAccordion, resolvedBuilderList.length, loadBuildersResilient]);

  const closeMegaImmediate = useCallback(() => {
    setActiveMega(null);
    setBuilderSearchQuery('');
  }, [disableStickyOnScroll]);

  const normalizedBuilderSearch = builderSearchQuery.trim().toLowerCase();
  const filteredBuilderList = useMemo(() => {
    if (!normalizedBuilderSearch) return resolvedBuilderList;
    return resolvedBuilderList.filter((builder) => {
      const name = String(builder?.builderName || '').toLowerCase();
      const slug = String(builder?.slugUrl || '').toLowerCase();
      return (
        name.includes(normalizedBuilderSearch) ||
        slug.includes(normalizedBuilderSearch)
      );
    });
  }, [resolvedBuilderList, normalizedBuilderSearch]);

  const handleBuilderSearchSubmit = (e) => {
    e.preventDefault();
    if (filteredBuilderList.length === 1 && normalizedBuilderSearch) {
      const target = filteredBuilderList[0];
      closeMegaImmediate();
      router.push(`/mpf/builder/${target.slugUrl}`);
      return;
    }
    builderSearchInputRef.current?.focus();
  };

  const handleMobileBuilderSearchSubmit = (e) => {
    e.preventDefault();
    if (filteredBuilderList.length === 1 && normalizedBuilderSearch) {
      const target = filteredBuilderList[0];
      setBuilderSearchQuery('');
      setMobileOpen(false);
      setMobileAccordion(null);
      router.push(`/mpf/builder/${target.slugUrl}`);
      return;
    }
    mobileBuilderSearchInputRef.current?.focus();
  };

  const handleRequestAuth = (flow) => {
    setAuthFlow(flow || 'login');
    setAuthModalOpen(true);
  };

  return (
    <>
      {isScrolled ? (
        <div
          className="mpf-navbar-spacer"
          style={{ height: spacerHeight }}
          aria-hidden="true"
        />
      ) : null}
      <header
        ref={headerRef}
        className={`mpf-navbar-wrap${isScrolled ? ' mpf-navbar-wrap--scrolled' : ''}${isScrolled && !navVisible && !mobileOpen ? ' mpf-navbar-wrap--hidden' : ''
          }`}
      >
        <div className="mpf-container">
          <div className="mpf-navbar">
            <Link href="/mpf" className="mpf-brand-logo" aria-label="My Property Fact Home">
              <Image
                src={asset('d3e523ead9464449.png')}
                alt="My Property Fact Logo"
                width={120}
                height={75}
                sizes="(max-width: 767px) 84px, (max-width: 1200px) 100px, 116px"
                priority
                quality={88}
              />
            </Link>

            <div
              className="mpf-nav-center"
              onMouseLeave={closeMegaImmediate}
            >
              <nav className="mpf-nav-pill" aria-label="Primary Navigation">
                {NAV_LINKS.map((item) => {
                  const isActive = activeLabel === item.label;
                  const isMenuOpen = Boolean(item.megaMenu && activeMega === item.megaMenu);
                  const cls = `mpf-nav-link ${isActive || isMenuOpen ? 'mpf-nav-link--active' : ''
                    }`;

                  if (item.megaMenu === 'builder') {
                    return (
                      <button
                        key={item.label}
                        type="button"
                        className={cls}
                        aria-haspopup="true"
                        aria-expanded={isMenuOpen}
                        onMouseEnter={() => openMegaMenu('builder')}
                        onFocus={() => openMegaMenu('builder')}
                        onClick={() => {
                          loadBuildersResilient();
                          setActiveMega((prev) => (prev === 'builder' ? null : 'builder'));
                        }}
                      >
                        <span>{item.label}</span>
                      </button>
                    );
                  }

                  if (item.megaMenu === 'city') {
                    return (
                      <button
                        key={item.label}
                        type="button"
                        className={cls}
                        aria-haspopup="true"
                        aria-expanded={isMenuOpen}
                        onMouseEnter={() => openMegaMenu('city')}
                        onFocus={() => openMegaMenu('city')}
                        onClick={() =>
                          setActiveMega((prev) => (prev === 'city' ? null : 'city'))
                        }
                      >
                        <span>{item.label}</span>
                      </button>
                    );
                  }

                  const isExternalOrHash = item.href.startsWith('#');
                  return isExternalOrHash ? (
                    <a
                      key={item.label}
                      href={item.href}
                      className={cls}
                      onMouseEnter={closeMegaImmediate}
                      onClick={() => {
                        setActiveLabel(item.label);
                        closeMegaImmediate();
                      }}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={cls}
                      onMouseEnter={closeMegaImmediate}
                      onClick={() => {
                        setActiveLabel(item.label);
                        closeMegaImmediate();
                      }}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              {activeMega ? (
                <div
                  key={activeMega}
                  className={`mpf-mega-dropdown mpf-mega-dropdown--${activeMega}`}
                  role="region"
                  aria-label={activeMega === 'builder' ? 'Projects and Builders menu' : 'Cities menu'}
                >
                  <div className="mpf-mega-body">
                    <div className="mpf-mega-left">
                      <Link
                        href="/mpf/projects/commercial"
                        className="mpf-mega-cat-link"
                        onClick={closeMegaImmediate}
                      >
                        Commercial
                      </Link>
                      <Link
                        href="/mpf/projects/residential"
                        className="mpf-mega-cat-link"
                        onClick={closeMegaImmediate}
                      >
                        Residential
                      </Link>
                      <Link
                        href="/mpf/projects/new-launch"
                        className="mpf-mega-cat-link mpf-mega-cat-link--badge"
                        onClick={closeMegaImmediate}
                      >
                        <span>New Launches</span>
                        <MegaNewBadge />
                      </Link>
                      <Link
                        href="/mpf/rent/properties"
                        className="mpf-mega-cat-link"
                        onClick={closeMegaImmediate}
                      >
                        For Rent
                      </Link>
                      <Link
                        href="/mpf/blog"
                        className="mpf-mega-cat-link"
                        onClick={closeMegaImmediate}
                      >
                        Articles &amp; News
                      </Link>
                      <Link
                        href="/mpf/projects"
                        className="mpf-mega-all-projects-btn"
                        onClick={closeMegaImmediate}
                      >
                        All Projects
                      </Link>
                    </div>

                    <div className="mpf-mega-right-wrap">
                      {activeMega === 'city' ? (
                        cityList.length === 0 ? (
                          <div className="mpf-mega-loading">Loading cities…</div>
                        ) : (
                          <ul className="mpf-mega-grid mpf-mega-grid--cities">
                            {cityList.map((city) => (
                              <li key={city.id}>
                                <Link
                                  href={`/mpf/city/${city.slugURL}`}
                                  prefetch={false}
                                  onClick={closeMegaImmediate}
                                  className={`mpf-mega-entity-link ${pathname === `/mpf/city/${city.slugURL}`
                                    ? 'is-active'
                                    : ''
                                    }`}
                                  title={`${city.cityName} properties`}
                                >
                                  {city.cityName}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )
                      ) : resolvedBuilderList.length === 0 ? (
                        <div className="mpf-mega-loading">
                          {isBuildersLoading ? 'Loading builders…' : 'No builders available right now.'}
                        </div>
                      ) : (
                        <ul className="mpf-mega-grid mpf-mega-grid--builders">
                          {filteredBuilderList.length === 0 ? (
                            <li className="mpf-mega-empty">
                              No builders found matching &ldquo;{builderSearchQuery.trim()}&rdquo;
                            </li>
                          ) : (
                            filteredBuilderList.map((builder) => (
                              <li key={builder.id}>
                                <Link
                                  href={`/mpf/builder/${builder.slugUrl}`}
                                  prefetch={false}
                                  onClick={closeMegaImmediate}
                                  className={`mpf-mega-entity-link mpf-mega-entity-link--builder ${pathname === `/mpf/builder/${builder.slugUrl}`
                                    ? 'is-active'
                                    : ''
                                    }`}
                                  title={`${builder.builderName} projects`}
                                >
                                  {builder.builderName.toLowerCase()}
                                </Link>
                              </li>
                            ))
                          )}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="mpf-mega-footer">
                    <div className="mpf-mega-footer-left">
                      <span className="mpf-mega-footer-label">Contact Us</span>
                      <a
                        href={CONTACT_PHONE_HREF}
                        className="mpf-mega-footer-phone"
                        aria-label={`Call My Property Fact at ${CONTACT_PHONE_DISPLAY}`}
                      >
                        <Phone size={15} />
                        <span>{CONTACT_PHONE_DISPLAY}</span>
                      </a>
                    </div>

                    <div className="mpf-mega-footer-right">
                      <a
                        href={CONTACT_EMAIL_HREF}
                        className="mpf-mega-footer-email"
                        aria-label={`Email My Property Fact at ${CONTACT_EMAIL}`}
                      >
                        Email us at <span>{CONTACT_EMAIL}</span>
                      </a>

                      {activeMega === 'builder' ? (
                        <form
                          className="mpf-mega-builder-search"
                          onSubmit={handleBuilderSearchSubmit}
                          role="search"
                        >
                          <input
                            ref={builderSearchInputRef}
                            type="text"
                            className="mpf-mega-builder-search__input"
                            value={builderSearchQuery}
                            onChange={(e) => setBuilderSearchQuery(e.target.value)}
                            placeholder="Search builders..."
                            aria-label="Search builders"
                          />
                          {builderSearchQuery ? (
                            <button
                              type="button"
                              className="mpf-mega-builder-search__clear"
                              onClick={() => {
                                setBuilderSearchQuery('');
                                builderSearchInputRef.current?.focus();
                              }}
                              aria-label="Clear builder search"
                            >
                              ×
                            </button>
                          ) : null}
                          <button
                            type="submit"
                            className="mpf-mega-builder-search__btn"
                            aria-label="Search builders"
                          >
                            <Search size={13} />
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mpf-nav-actions">
              <div className="mpf-phone-tooltip-wrap">
                <button
                  type="button"
                  className="mpf-icon-glass-btn"
                  aria-label={`Call ${CONTACT_PHONE_DISPLAY}`}
                  onClick={() => onOpenContact('Call Property Advisor')}
                >
                  <img src={asset('9076c6684125ce2c.svg')} alt="" width={18} height={18} />
                </button>
                <a
                  href={CONTACT_PHONE_HREF}
                  className="mpf-phone-tooltip"
                  aria-label={`Call My Property Fact at ${CONTACT_PHONE_DISPLAY}`}
                >
                  <Phone size={13} />
                  <span>{CONTACT_PHONE_DISPLAY}</span>
                </a>
              </div>

              <button type="button" className="mpf-post-prop-btn" onClick={onPostProperty}>
                <span>Post Your Property</span>
                <span className="mpf-post-prop-circle" aria-hidden="true">
                  <img src={asset('28ce9e167eb06532.svg')} alt="" width={16} height={16} />
                </span>
              </button>

              <MpfAccountMenu
                onRequestAuth={handleRequestAuth}
                onOpenProfile={onOpenProfile}
                savedCount={savedCount}
              />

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
                {NAV_LINKS.map((item) => {
                  if (item.megaMenu === 'builder') {
                    const expanded = mobileAccordion === 'builder';
                    return (
                      <div key={item.label} className="mpf-mobile-accordion">
                        <button
                          type="button"
                          className="mpf-mobile-accordion-trigger"
                          aria-expanded={expanded}
                          onClick={() => {
                            if (expanded) setBuilderSearchQuery('');
                            setMobileAccordion((prev) => (prev === 'builder' ? null : 'builder'));
                          }}
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            size={16}
                            className={`mpf-mobile-chevron ${expanded ? 'is-open' : ''}`}
                          />
                        </button>

                        {expanded ? (
                          <div className="mpf-mobile-submenu">
                            <div className="mpf-mobile-quick-cats">
                              <Link href="/mpf/projects/commercial" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>Commercial</Link>
                              <Link href="/mpf/projects/residential" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>Residential</Link>
                              <Link href="/mpf/projects/new-launch" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>New Launches</Link>
                              <Link href="/mpf/rent/properties" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>For Rent</Link>
                              <Link href="/mpf/blog" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>Articles &amp; News</Link>
                              <Link href="/mpf/projects" className="mpf-mobile-all-projects-btn" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>All Projects</Link>
                            </div>
                            <ul className="mpf-mobile-submenu-list">
                              {resolvedBuilderList.length === 0 ? (
                                <li className="mpf-mobile-submenu-empty">
                                  {isBuildersLoading ? 'Loading builders…' : 'No builders available right now.'}
                                </li>
                              ) : filteredBuilderList.length === 0 ? (
                                <li className="mpf-mobile-submenu-empty">
                                  No builders found matching &ldquo;{builderSearchQuery.trim()}&rdquo;
                                </li>
                              ) : (
                                filteredBuilderList.map((builder) => (
                                  <li key={builder.id}>
                                    <Link
                                      href={`/mpf/builder/${builder.slugUrl}`}
                                      onClick={() => {
                                        setBuilderSearchQuery('');
                                        setMobileOpen(false);
                                        setMobileAccordion(null);
                                      }}
                                    >
                                      {builder.builderName}
                                    </Link>
                                  </li>
                                ))
                              )}
                            </ul>
                            <form
                              className="mpf-mobile-builder-search"
                              onSubmit={handleMobileBuilderSearchSubmit}
                              role="search"
                            >
                              <input
                                ref={mobileBuilderSearchInputRef}
                                type="text"
                                className="mpf-mobile-builder-search__input"
                                value={builderSearchQuery}
                                onChange={(e) => setBuilderSearchQuery(e.target.value)}
                                placeholder="Search builders..."
                                aria-label="Search builders"
                              />
                              {builderSearchQuery ? (
                                <button
                                  type="button"
                                  className="mpf-mobile-builder-search__clear"
                                  onClick={() => {
                                    setBuilderSearchQuery('');
                                    mobileBuilderSearchInputRef.current?.focus();
                                  }}
                                  aria-label="Clear builder search"
                                >
                                  ×
                                </button>
                              ) : null}
                              <button
                                type="submit"
                                className="mpf-mobile-builder-search__btn"
                                aria-label="Search builders"
                              >
                                <Search size={13} />
                              </button>
                            </form>
                          </div>
                        ) : null}
                      </div>
                    );
                  }

                  if (item.megaMenu === 'city') {
                    const expanded = mobileAccordion === 'city';
                    return (
                      <div key={item.label} className="mpf-mobile-accordion">
                        <button
                          type="button"
                          className="mpf-mobile-accordion-trigger"
                          aria-expanded={expanded}
                          onClick={() =>
                            setMobileAccordion((prev) => (prev === 'city' ? null : 'city'))
                          }
                        >
                          <span>Cities</span>
                          <ChevronDown
                            size={16}
                            className={`mpf-mobile-chevron ${expanded ? 'is-open' : ''}`}
                          />
                        </button>

                        {expanded ? (
                          <div className="mpf-mobile-submenu">
                            <div className="mpf-mobile-quick-cats">
                              <Link href="/mpf/projects/commercial" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>Commercial</Link>
                              <Link href="/mpf/projects/residential" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>Residential</Link>
                              <Link href="/mpf/projects/new-launch" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>New Launches</Link>
                              <Link href="/mpf/rent/properties" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>For Rent</Link>
                              <Link href="/mpf/blog" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>Articles &amp; News</Link>
                              <Link href="/mpf/projects" className="mpf-mobile-all-projects-btn" onClick={() => { setMobileOpen(false); setMobileAccordion(null); }}>All Projects</Link>
                            </div>
                            <ul className="mpf-mobile-submenu-list">
                              {cityList.length === 0 ? (
                                <li className="mpf-mobile-submenu-empty">Loading cities…</li>
                              ) : (
                                cityList.map((city) => (
                                  <li key={city.id}>
                                    <Link
                                      href={`/mpf/city/${city.slugURL}`}
                                      prefetch={false}
                                      onClick={() => {
                                        setMobileOpen(false);
                                        setMobileAccordion(null);
                                      }}
                                    >
                                      {city.cityName}
                                    </Link>
                                  </li>
                                ))
                              )}
                            </ul>
                          </div>
                        ) : null}
                      </div>
                    );
                  }

                  return item.href.startsWith('#') ? (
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
                  );
                })}

                <div className="mpf-mobile-drawer-footer">
                  <a href={CONTACT_PHONE_HREF} className="mpf-mobile-phone-link">
                    <Phone size={15} />
                    <span>{CONTACT_PHONE_DISPLAY}</span>
                  </a>
                  <button
                    type="button"
                    className="mpf-post-prop-btn"
                    style={{ display: 'inline-flex', justifyContent: 'space-between', width: '100%' }}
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
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>

        <MpfOtpModal
          show={authModalOpen}
          onClose={setAuthModalOpen}
          initialFlow={authFlow}
        />
      </header>
    </>
  );
}
