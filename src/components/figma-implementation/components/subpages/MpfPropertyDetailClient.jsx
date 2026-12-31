'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Mic, Square, X } from 'lucide-react';
import PropertyCard, { MpfPriceText } from '../PropertyCard';
import MpfScrollNav from '../MpfScrollNav';
import MpfSubpageShell from './MpfSubpageShell';
import MpfFaqAccordionColumns from './MpfFaqAccordionColumns';
import { MpfModalWrapper } from '../MpfMotion';
import {
  MpfExpertAdviceCard,
  MpfPropertyEnquiryCard,
} from '../MpfLeadFormCards';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import {
  animateFilterEntrance,
  animateImageMaskReveal,
  animateSectionCards,
  animateStaggerElements,
} from '../../animations/scrollAnimations';
import { animateMaskedHeadline, animateParagraphStagger } from '../../animations/textAnimations';
import {
  findBestProjectBySearch,
  scoreProjectSearchMatch,
} from '@/app/_global_components/projectSearchUtils';
import {
  formatCompactConfigLabel,
  mapProjectToListingItem,
} from '../../data/mpfLiveAdapters';
import { buildProjectDisplayName } from '@/lib/projectDisplayName';
import { buildProjectImageUrl, DEFAULT_PROJECT_CARD_IMAGE } from '@/lib/projectImageUrl';
import { sanitizeHtml } from '@/app/_global_components/sanitize';
import { resolveCitySlug } from '@/app/_global_components/cityAliasUtils';
import { formatDistanceKm } from '@/lib/utils';
import { buildEnquirySubmitData, warmUpLiveLocation } from '@/lib/leadTracker';
import {
  validateLeadEmail,
  validateLeadName,
  validateLeadPhone,
} from '@/lib/leadValidation';
import { openExpertAdviceWhatsApp, resetExpertAdviceWhatsAppOpenGuard } from '@/lib/projectExpertAdviceLead';

const SECTION_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'floorplan', label: 'Floor Plans & Price' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'location', label: 'Location' },
  { id: 'about', label: 'About Builder' },
  { id: 'faq', label: 'FAQs' },
  { id: 'similar', label: 'Similar Projects' },
];

function formatHeroPriceParts(price) {
  if (price == null || price === '') {
    return { prefix: 'Price on Request', suffix: '' };
  }
  const rawStr = String(price).replace(/\*/g, '').trim();
  if (/[a-zA-Z]/.test(rawStr)) {
    const m = rawStr.match(/^(.*?)\s+(onwards\.?)$/i);
    if (m) return { prefix: m[1].trim(), suffix: 'Onwards' };
    return { prefix: rawStr, suffix: '' };
  }
  const num = parseFloat(rawStr);
  if (!Number.isFinite(num) || num <= 0) {
    return { prefix: 'Price on Request', suffix: '' };
  }
  if (num < 1) {
    return { prefix: `₹ ${Math.round(num * 100)} Lakh`, suffix: 'Onwards' };
  }
  return {
    prefix: `₹ ${num % 1 === 0 ? num : num.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} Cr`,
    suffix: 'Onwards',
  };
}

function getFloorPlanArea(plan) {
  const sqFt = plan?.areaSqFt ?? plan?.areaSqft ?? plan?.area ?? plan?.size;
  const sqMt = plan?.areaSqMt != null ? parseFloat(plan.areaSqMt) : null;
  if (!sqFt && !Number.isFinite(sqMt)) return 'On Request';
  const parts = [];
  if (sqFt) parts.push(`${String(sqFt).trim()} sq ft`);
  if (Number.isFinite(sqMt)) parts.push(`${sqMt.toFixed(2)} sq mt`);
  return parts.length ? parts.join(' · ') : 'On Request';
}

function getBhkLabel(plan) {
  const raw = String(plan?.planType || '').trim();
  if (!raw) return 'Other';
  const m = raw.match(/(\d+)\s*BHK/i);
  if (m) return `${m[1]} BHK`;
  return raw.length > 20 ? `${raw.slice(0, 20)}…` : raw;
}

function extractBullets(html, max = 4) {
  if (!html || typeof html !== 'string') return [];
  const text = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return [];
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15 && s.length < 180);
  return parts.slice(0, max);
}

function formatAmenityTag(title) {
  const t = String(title || '').toLowerCase();
  if (/parking|lift|elevator|ev/.test(t)) return 'MOBILITY';
  if (/fire|alarm|cctv|security|intercom/.test(t)) return 'SAFETY';
  if (/rain|solar|stp|green|park|landscape/.test(t)) return 'ECO';
  if (/power|backup/.test(t)) return 'POWER';
  if (/club|gym|pool|spa|lounge|amphitheatre/.test(t)) return 'LIFESTYLE';
  return 'FACILITY';
}

function MpfPropertyTopSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [projects, setProjects] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const recogRef = useRef(null);
  const wrapRef = useRef(null);

  const ensureProjectsLoaded = useCallback(async () => {
    if (projects.length || !process.env.NEXT_PUBLIC_API_URL) return;
    try {
      const apiBase = String(process.env.NEXT_PUBLIC_API_URL).replace(/\/?$/, '/');
      const res = await fetch(`${apiBase}projects`);
      const data = await res.json().catch(() => []);
      const list = Array.isArray(data) ? data : data?.data || [];
      setProjects(list);
    } catch {
      // Fallback search via /mpf/projects still works
    }
  }, [projects.length]);

  const openProjectInNewTab = useCallback((slug) => {
    if (!slug || typeof window === 'undefined') return;
    window.open(`/mpf/${slug}`, '_blank', 'noopener,noreferrer');
  }, []);

  const navigateToQueryOrMatch = useCallback(
    (rawText) => {
      const text = String(rawText || '').trim();
      if (!text) return;
      const match = findBestProjectBySearch(text, projects);
      const slug = match?.slugURL || match?.slug;
      setOpen(false);
      if (slug) {
        openProjectInNewTab(slug);
        return;
      }
      router.push(`/mpf/projects?search=${encodeURIComponent(text)}`);
    },
    [projects, router, openProjectInNewTab]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    if (!SR) return undefined;
    setVoiceSupported(true);
    const r = new SR();
    r.lang = 'en-IN';
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.continuous = false;
    r.onresult = (ev) => {
      const transcript = Array.from(ev.results)
        .map((res) => res[0]?.transcript || '')
        .join(' ')
        .trim();
      if (transcript) {
        setQuery(transcript);
        setOpen(true);
        navigateToQueryOrMatch(transcript);
      }
    };
    r.onerror = () => setListening(false);
    r.onend = () => setListening(false);
    recogRef.current = r;
    return () => {
      try {
        r.abort();
      } catch {
        // noop
      }
    };
  }, [navigateToQueryOrMatch]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      return undefined;
    }
    const q = query.trim();
    const timer = setTimeout(() => {
      const ranked = [];
      for (const p of Array.isArray(projects) ? projects : []) {
        const name = String(p?.projectName || '');
        const city = String(p?.city || '');
        const loc = String(p?.projectLocality || '');
        if (!name && !city && !loc) continue;
        let score = scoreProjectSearchMatch(name, q);
        if (score < 0) {
          const locCity = `${loc} ${city}`.toLowerCase();
          if (locCity.includes(q.toLowerCase())) score = 6;
        }
        if (score >= 0) ranked.push({ p, score });
      }
      ranked.sort((a, b) => a.score - b.score);
      setSuggestions(ranked.slice(0, 6).map((x) => x.p));
    }, 120);
    return () => clearTimeout(timer);
  }, [query, projects]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    if (suggestions.length) {
      const slug = suggestions[0]?.slugURL || suggestions[0]?.slug;
      if (slug) {
        setOpen(false);
        openProjectInNewTab(slug);
        return;
      }
    }
    navigateToQueryOrMatch(q);
  };

  const toggleVoice = () => {
    const r = recogRef.current;
    if (!r) return;
    if (listening) {
      try {
        r.stop();
      } catch {
        // noop
      }
      setListening(false);
      return;
    }
    ensureProjectsLoaded();
    try {
      r.start();
      setListening(true);
      setOpen(true);
    } catch {
      setListening(false);
    }
  };

  return (
    <form
      className="mpf-pdp-search-form"
      role="search"
      aria-label="Search projects, builders or localities"
      onSubmit={handleSubmit}
      ref={wrapRef}
    >
      <div className="mpf-pdp-search-pill">
        <img
          src="/figma-implementation/assets/property-detail/header-search-icon.svg"
          alt=""
          width={16}
          height={16}
          className="mpf-pdp-search-pill__icon"
        />
        <input
          type="search"
          className="mpf-pdp-search-pill__input"
          placeholder="Search projects, builder or localities"
          aria-label="Search projects, builder or localities"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            ensureProjectsLoaded();
            if (suggestions.length) setOpen(true);
          }}
          autoComplete="off"
        />
        {voiceSupported ? (
          <button
            type="button"
            className={`mpf-pdp-search-pill__mic ${listening ? 'is-listening' : ''}`}
            onClick={toggleVoice}
            aria-label={listening ? 'Stop voice search' : 'Start voice search'}
            title={listening ? 'Stop voice search' : 'Voice search'}
          >
            {listening ? <Square size={14} /> : <Mic size={15} />}
          </button>
        ) : null}

        {open && (suggestions.length > 0 || listening) ? (
          <div className="mpf-pdp-search-dropdown" role="listbox">
            {listening ? (
              <div className="mpf-pdp-search-dropdown__hint">
                Listening… say a project name
              </div>
            ) : null}
            {suggestions.map((p) => {
              const slug = p?.slugURL || p?.slug || '';
              return (
                <button
                  type="button"
                  key={slug || p?.id}
                  className="mpf-pdp-search-dropdown__item"
                  role="option"
                  aria-selected={false}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (slug) {
                      setOpen(false);
                      openProjectInNewTab(slug);
                    }
                  }}
                >
                  <span className="mpf-pdp-search-dropdown__name">{p.projectName}</span>
                  <span className="mpf-pdp-search-dropdown__loc">
                    {[p.projectLocality, p.city].filter(Boolean).join(', ')}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      <button type="submit" className="mpf-pdp-search-btn">
        Search
      </button>
    </form>
  );
}

export default function MpfPropertyDetailClient({
  projectDetail,
  similarProjects = [],
  nearbyBenefitsList = [],
  heroSlides: heroSlidesProp = [],
  builderStats = null,
  directoryRows,
}) {
  const pathname = usePathname();
  const slugURL = projectDetail?.slugURL || '';
  const imageBase = process.env.NEXT_PUBLIC_IMAGE_URL || '';
  const amenityIconBase = `${imageBase}amenity/`;

  const projectImageSrc = useCallback(
    (filename) =>
      filename && slugURL
        ? `${imageBase}properties/${slugURL}/${filename}`
        : DEFAULT_PROJECT_CARD_IMAGE,
    [imageBase, slugURL]
  );

  const [heroPreviewIdx, setHeroPreviewIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const [activeBhk, setActiveBhk] = useState(null);
  const [galleryPageStart, setGalleryPageStart] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState([]);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [savedIds, setSavedIds] = useState([]);
  const [comparedIds, setComparedIds] = useState([]);
  const [modalState, setModalState] = useState(null);
  const [enquiryModal, setEnquiryModal] = useState(null); // { title, mode: 'enquiry' | 'expert' }

  // Inline "Get in Touch" form state
  const [touchForm, setTouchForm] = useState({ name: '', phone: '', email: '' });
  const [touchStatus, setTouchStatus] = useState({ loading: false, error: '', ok: '' });

  // Popup Enquiry Modal form state
  const [popupForm, setPopupForm] = useState({
    name: '',
    phone: '',
    email: '',
    userLocation: '',
    message: '',
  });
  const [popupStatus, setPopupStatus] = useState({ loading: false, error: '', ok: '' });
  const [popupErrors, setPopupErrors] = useState({ name: '', email: '', phone: '' });
  const [popupValidated, setPopupValidated] = useState(false);

  const sectionRefs = useRef({});
  const floorGridRef = useRef(null);
  const firstFloorTabRef = useRef(true);
  const galleryTrackRef = useRef(null);
  const similarScrollRef = useRef(null);

  const pdpRootRef = useScrollAnimation((el) => {
    animateMaskedHeadline(el, '.mpf-pdp-summary__title', { immediate: true, delay: 0.04 });
    animateParagraphStagger(el, '.mpf-pdp-breadcrumb, .mpf-pdp-summary__location, .mpf-pdp-price-strip', {
      y: 12,
      immediate: true,
      delay: 0.08,
    });
    animateImageMaskReveal(el, '.mpf-pdp-hero-primary img, .mpf-pdp-hero-thumb img', {
      direction: 'bottom',
      scale: 1.06,
      duration: 0.9,
      stagger: 0.06,
      immediate: true,
    });
    animateSectionCards(el, '.mpf-pdp-summary', 0, {
      y: 22,
      duration: 0.78,
      immediate: true,
    });
    animateStaggerElements(el, '.mpf-pdp-spec-box', {
      y: 14,
      stagger: 0.05,
      immediate: true,
      delay: 0.14,
    });

    const sections = el.querySelectorAll('.mpf-pdp-section');
    sections.forEach((sec) => {
      animateParagraphStagger(
        sec,
        '.mpf-pdp-eyebrow, .mpf-pdp-section-desc, .mpf-pdp-prose p',
        { y: 14, duration: 0.65, stagger: 0.04 }
      );
      animateMaskedHeadline(sec, '.mpf-pdp-heading');
      animateSectionCards(
        sec,
        '.mpf-pdp-why-card, .mpf-pdp-fp-card, .mpf-pdp-map-card, .mpf-pdp-touch-card, .mpf-pdp-gallery-slide, .mpf-faq-card, .mpf-pdp-sim-carousel .mpf-anim-card',
        0.05,
        { y: 24, duration: 0.78 }
      );
      animateStaggerElements(
        sec,
        '.mpf-pdp-why-list li, .mpf-pdp-amenity-row, .mpf-pdp-landmark-item, .mpf-pdp-addr-tile, .mpf-pdp-builder-stat, .mpf-pdp-touch-points li',
        { y: 14, stagger: 0.04, duration: 0.68 }
      );
      animateImageMaskReveal(
        sec,
        '.mpf-pdp-fp-card__preview img, .mpf-pdp-gallery-slide img',
        {
          direction: 'bottom',
          scale: 1.06,
          duration: 0.84,
          stagger: 0.05,
        }
      );
    });
  }, [slugURL]);

  useEffect(() => {
    if (firstFloorTabRef.current) {
      firstFloorTabRef.current = false;
      return;
    }
    if (floorGridRef.current) {
      animateFilterEntrance(floorGridRef.current, '.mpf-pdp-fp-card', { y: 18, duration: 0.6 });
    }
  }, [activeBhk]);

  // Derived Media
  const desktopImages = Array.isArray(projectDetail?.desktopImages)
    ? projectDetail.desktopImages
    : [];
  const galleryImages = Array.isArray(projectDetail?.galleryImages)
    ? projectDetail.galleryImages
    : [];

  const allImagesForHero = useMemo(() => {
    const raw =
      Array.isArray(heroSlidesProp) && heroSlidesProp.length
        ? heroSlidesProp
        : [
          ...desktopImages.map((b) => b?.desktopImage).filter(Boolean).map(projectImageSrc),
          ...galleryImages.map((b) => b?.imageName).filter(Boolean).map(projectImageSrc),
        ];
    const clean = raw.filter((src) => src && !src.includes('no_image'));
    return clean.length ? clean : [DEFAULT_PROJECT_CARD_IMAGE];
  }, [heroSlidesProp, desktopImages, galleryImages, projectImageSrc]);

  const galleryAltBySrc = useMemo(() => {
    const map = new Map();
    galleryImages.forEach((img) => {
      if (img?.imageName && img.altTag) {
        map.set(projectImageSrc(img.imageName), img.altTag);
      }
    });
    return map;
  }, [galleryImages, projectImageSrc]);

  const safeHeroIdx = heroPreviewIdx < allImagesForHero.length ? heroPreviewIdx : 0;
  const primaryHeroImage = allImagesForHero[safeHeroIdx] || DEFAULT_PROJECT_CARD_IMAGE;
  const thumbOneIdx = allImagesForHero.length > 1 ? 1 : 0;
  const thumbTwoIdx = allImagesForHero.length > 2 ? 2 : allImagesForHero.length > 1 ? 1 : 0;
  const remainingMoreCount = Math.max(allImagesForHero.length - 3, 0);

  // Derived Floor Plans
  const floorPlans = Array.isArray(projectDetail?.floorPlans)
    ? projectDetail.floorPlans
    : [];
  const isCommercialType =
    String(projectDetail?.propertyTypeName || '').trim().toLowerCase() === 'commercial';
  const defaultFloorPlanImg = isCommercialType
    ? '/static/Modern_Corporate_Office_Floor_Plan.png'
    : '/static/floor_plans.png';
  const floorPlanDescription =
    projectDetail?.floorPlanDescription || projectDetail?.floorPlanDesc || '';

  const bhkGroups = useMemo(() => {
    const map = new Map();
    floorPlans.forEach((p) => {
      const k = getBhkLabel(p);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(p);
    });
    return Array.from(map.entries()).map(([bhk, items]) => ({ bhk, items }));
  }, [floorPlans]);

  const resolvedActiveBhk =
    (activeBhk && bhkGroups.some((g) => g.bhk === activeBhk)
      ? activeBhk
      : bhkGroups[0]?.bhk) || null;
  const activeBhkItems =
    bhkGroups.find((g) => g.bhk === resolvedActiveBhk)?.items || [];

  // Derived Amenities
  const amenities = Array.isArray(projectDetail?.amenities) ? projectDetail.amenities : [];
  const previewAmenities = amenities.slice(0, 8);
  const amenityDescription =
    projectDetail?.amenityDescription || projectDetail?.amenityDesc || '';

  // Derived Location
  const locationBenefits = Array.isArray(projectDetail?.locationBenefits)
    ? projectDetail.locationBenefits
    : [];
  const nearbyCatalog = useMemo(
    () => (Array.isArray(nearbyBenefitsList) ? nearbyBenefitsList : []),
    [nearbyBenefitsList]
  );

  const findNearbyIcon = useCallback(
    (name) => {
      const n = typeof name === 'string' ? name.trim().toLowerCase() : '';
      if (!n || !nearbyCatalog.length) return null;
      const match = nearbyCatalog.find((x) => {
        const bn = String(x?.benefitName || '').toLowerCase();
        return bn && (bn === n || bn.includes(n) || n.includes(bn));
      });
      return match?.benefitIcon ? `${imageBase}nearby-benefit/${match.benefitIcon}` : null;
    },
    [nearbyCatalog, imageBase]
  );

  const locationAddressLine = [projectDetail?.projectAddress, projectDetail?.projectLocality]
    .filter(Boolean)
    .join(', ');
  const locationCity = projectDetail?.city || '';
  const locationState = projectDetail?.state || '';
  const locationCountry = projectDetail?.country || 'India';
  const citySlug = locationCity ? resolveCitySlug(locationCity.toLowerCase().replace(/\s+/g, '-')) : '';
  const cityHref = citySlug ? `/mpf/city/${citySlug}` : '/mpf/projects';

  const mapLat = Number(
    projectDetail?.latitude ??
    projectDetail?.projectLatitude ??
    projectDetail?.lat ??
    projectDetail?.geoLat ??
    NaN
  );
  const mapLng = Number(
    projectDetail?.longitude ??
    projectDetail?.projectLongitude ??
    projectDetail?.lng ??
    projectDetail?.geoLng ??
    NaN
  );
  const hasMapCoords =
    Number.isFinite(mapLat) && Number.isFinite(mapLng) && (mapLat !== 0 || mapLng !== 0);
  const mapQuery = hasMapCoords
    ? `${mapLat},${mapLng}`
    : [projectDetail?.projectName, projectDetail?.projectLocality, projectDetail?.city]
      .filter(Boolean)
      .join(', ');
  const mapHref = mapQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`
    : null;
  const mapEmbedSrc = mapQuery
    ? `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`
    : null;

  // Derived Builder
  const builderName = projectDetail?.builder?.builderName || '';
  const builderSlug = String(
    projectDetail?.builder?.slugURL ||
    projectDetail?.builder?.slugUrl ||
    projectDetail?.builder?.slug ||
    projectDetail?.builder?.builderSlug ||
    ''
  ).trim();
  const builderHref = builderSlug ? `/mpf/builder/${builderSlug}` : '/mpf/projects';
  const builderDescriptionHtml = projectDetail?.builder?.builderDescription || '';

  // Derived Overview / Why Consider / FAQs / Similar Projects
  const overviewHtml = projectDetail?.projectWalkthroughDescription || '';
  const whyBullets = useMemo(() => extractBullets(overviewHtml, 4), [overviewHtml]);
  const faqs = Array.isArray(projectDetail?.faqs) ? projectDetail.faqs : [];

  const mappedSimilar = useMemo(
    () =>
      (Array.isArray(similarProjects) ? similarProjects : [])
        .map((p, idx) => mapProjectToListingItem(p, idx))
        .filter(Boolean),
    [similarProjects]
  );

  const visibleTabs = useMemo(
    () =>
      SECTION_TABS.filter((tab) => {
        if (tab.id === 'overview') return Boolean(overviewHtml || whyBullets.length);
        if (tab.id === 'amenities') return amenities.length > 0;
        if (tab.id === 'floorplan') return floorPlans.length > 0 || Boolean(floorPlanDescription);
        if (tab.id === 'gallery') return allImagesForHero.length > 0;
        if (tab.id === 'location')
          return Boolean(locationBenefits.length || projectDetail?.locationMap || mapEmbedSrc);
        if (tab.id === 'about') return Boolean(builderName);
        if (tab.id === 'faq') return faqs.length > 0;
        if (tab.id === 'similar') return mappedSimilar.length > 0;
        return true;
      }),
    [
      overviewHtml,
      whyBullets.length,
      amenities.length,
      floorPlans.length,
      floorPlanDescription,
      allImagesForHero.length,
      locationBenefits.length,
      projectDetail?.locationMap,
      mapEmbedSrc,
      builderName,
      faqs.length,
      mappedSimilar.length,
    ]
  );

  // Record view history under /mpf/[slug]
  useEffect(() => {
    if (!slugURL && !projectDetail?.projectName) return undefined;
    let cancelled = false;
    import('@/lib/userActivity').then(({ recordProjectView }) => {
      if (cancelled) return;
      recordProjectView({
        id: projectDetail?.id,
        slug: slugURL,
        label: projectDetail?.projectName || slugURL,
        href: slugURL ? `/mpf/${slugURL}` : '/mpf/projects',
      });
    });
    return () => {
      cancelled = true;
    };
  }, [projectDetail?.id, slugURL, projectDetail?.projectName]);

  // Warm up live location for lead tracker
  useEffect(() => {
    warmUpLiveLocation();
  }, []);

  // Scroll spy for sticky tabs
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveTab(visible[0].target.id.replace(/^mpf-sec-/, ''));
        }
      },
      { rootMargin: '-64px 0px -55% 0px', threshold: [0, 0.25, 0.5] }
    );
    visibleTabs.forEach(({ id }) => {
      const el = sectionRefs.current[id];
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [visibleTabs]);

  // Keyboard navigation in lightbox
  useEffect(() => {
    if (!lightboxOpen || lightboxImages.length < 2) return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) => (i === 0 ? lightboxImages.length - 1 : i - 1));
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === lightboxImages.length - 1 ? 0 : i + 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, lightboxImages.length]);

  const openLightbox = (images, startIdx = 0) => {
    if (!images?.length) return;
    setLightboxImages(images);
    setLightboxIdx(((startIdx % images.length) + images.length) % images.length);
    setLightboxOpen(true);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(`mpf-sec-${id}`);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 56;
    window.scrollTo({ top, behavior: 'smooth' });
    setActiveTab(id);
  };

  const submitPropertyLead = async (formFields, setStatusFn, resetFn, isExpert = false) => {
    const nameErr = validateLeadName(formFields.name);
    const phoneErr = validateLeadPhone(formFields.phone);
    const emailErr = validateLeadEmail(formFields.email);
    if (nameErr || phoneErr || emailErr) {
      setStatusFn({
        loading: false,
        error: nameErr || phoneErr || emailErr,
        ok: '',
      });
      return;
    }

    setStatusFn({ loading: true, error: '', ok: '' });
    try {
      const propertyId = Number(projectDetail?.id);
      const base = String(process.env.NEXT_PUBLIC_UI_URL || '').replace(/\/$/, '');
      const projectLink = slugURL ? `${base}/mpf/${slugURL}` : `${base}${pathname || ''}`;
      const payload = await buildEnquirySubmitData(
        {
          id: 0,
          name: formFields.name.trim(),
          email: formFields.email.trim(),
          phone: formFields.phone.trim(),
          message:
            formFields.message?.trim() ||
            (isExpert
              ? `Expert property advice request for ${projectDetail?.projectName}`
              : `Project enquiry for ${projectDetail?.projectName}`),
          enquiryFrom: projectDetail?.projectName || 'Project Detail',
          projectLink,
          pageName: 'Project Detail',
          ...(Number.isFinite(propertyId) && propertyId > 0 ? { propertyId } : {}),
        },
        {
          property: {
            property_name: projectDetail?.projectName ?? null,
            project: projectDetail?.projectName ?? null,
            builder: builderName || null,
            city: locationCity || null,
            locality: projectDetail?.projectLocality ?? null,
            source_listing_page: pathname || null,
          },
          userLocation: formFields.userLocation?.trim() || null,
        }
      );

      const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').trim();
      if (apiBase) {
        const res = await fetch(`${apiBase.replace(/\/?$/, '/')}enquiry/post`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data?.isSuccess === 0) {
          throw new Error(data?.message || 'Failed to send enquiry. Please try again.');
        }
      }

      if (isExpert) {
        openExpertAdviceWhatsApp(projectDetail, pathname);
      }

      resetFn();
      setStatusFn({
        loading: false,
        error: '',
        ok: isExpert
          ? 'Request saved! Opening WhatsApp with your project advisor...'
          : 'Enquiry sent successfully! Our team will reach out shortly.',
      });
    } catch (err) {
      setStatusFn({
        loading: false,
        error: err?.message || 'An error occurred. Please try again.',
        ok: '',
      });
    }
  };

  // Gallery slider (3-up desktop, native swipe + arrows/dots)
  const galleryWindowSize = 3;
  const maxGalleryStart = Math.max(0, allImagesForHero.length - galleryWindowSize);
  const safeGalleryStart = Math.min(galleryPageStart, maxGalleryStart);
  const totalGallerySteps = Math.max(1, maxGalleryStart + 1);

  const scrollGalleryToIndex = useCallback(
    (targetIndex) => {
      const clamped = Math.max(0, Math.min(targetIndex, maxGalleryStart));
      setGalleryPageStart(clamped);
      const track = galleryTrackRef.current;
      if (!track) return;
      const firstCard = track.firstElementChild;
      if (!firstCard) return;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap || '16') || 16;
      const step = firstCard.getBoundingClientRect().width + gap;
      track.scrollTo({ left: clamped * step, behavior: 'smooth' });
    },
    [maxGalleryStart]
  );

  const handleGalleryScroll = useCallback(() => {
    const track = galleryTrackRef.current;
    if (!track) return;
    const firstCard = track.firstElementChild;
    if (!firstCard) return;
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || '16') || 16;
    const step = firstCard.getBoundingClientRect().width + gap;
    if (step <= 0) return;
    const idx = Math.max(0, Math.min(maxGalleryStart, Math.round(track.scrollLeft / step)));
    setGalleryPageStart((prev) => (prev === idx ? prev : idx));
  }, [maxGalleryStart]);

  const heroPrice = formatHeroPriceParts(projectDetail?.projectPrice);
  const compactConfigDisplay = formatCompactConfigLabel(
    projectDetail?.projectConfiguration,
    projectDetail?.propertyTypeName || 'Property'
  );
  const displayName = buildProjectDisplayName(projectDetail);

  const toggleSave = (property) => {
    setSavedIds((prev) =>
      prev.includes(property.id) ? prev.filter((id) => id !== property.id) : [...prev, property.id]
    );
  };

  const toggleCompare = (property) => {
    setComparedIds((prev) => {
      if (prev.includes(property.id)) return prev.filter((id) => id !== property.id);
      if (prev.length >= 3) return [...prev.slice(1), property.id];
      return [...prev, property.id];
    });
  };

  const builderImageRaw =
    projectDetail?.builder?.builderImage || projectDetail?.builder?.image || '';
  const topbarProjectLogo = projectDetail?.projectLogo
    ? projectImageSrc(projectDetail.projectLogo)
    : builderImageRaw
      ? /^https?:\/\//i.test(String(builderImageRaw)) || String(builderImageRaw).startsWith('/')
        ? String(builderImageRaw)
        : projectImageSrc(builderImageRaw)
      : '';

  return (
    <MpfSubpageShell
      modalState={modalState}
      onCloseModal={() => setModalState(null)}
      allProperties={mappedSimilar}
      comparedIds={comparedIds}
      onToggleCompare={toggleCompare}
      savedIds={savedIds}
      directoryRows={directoryRows}
    >
      <div ref={pdpRootRef} className="mpf-pdp">
        {/* Property Detail Top Header (Figma 2095:11892, stays strictly at top of page) */}
        <header className="mpf-pdp-topbar">
          <div className="mpf-pdp-topbar__inner">
            <Link
              href={builderHref}
              className="mpf-pdp-topbar__dev"
              title={builderName ? `View projects by ${builderName}` : projectDetail?.projectName}
              aria-label={builderName || projectDetail?.projectName || 'Project developer'}
            >
              {topbarProjectLogo ? (
                <img
                  src={topbarProjectLogo}
                  alt={builderName || projectDetail?.projectName || 'Project logo'}
                  className="mpf-pdp-topbar__dev-img"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fallback = e.currentTarget.nextElementSibling;
                    if (fallback) fallback.style.display = 'inline';
                  }}
                />
              ) : null}
              <span
                className="mpf-pdp-topbar__dev-text"
                style={{ display: topbarProjectLogo ? 'none' : 'inline' }}
              >
                {builderName || projectDetail?.projectName || 'My Property Fact'}
              </span>
            </Link>

            <MpfPropertyTopSearch />

            <Link
              href="/mpf"
              className="mpf-pdp-topbar__brand"
              title="My Property Fact Home"
              aria-label="My Property Fact — home"
            >
              <img
                src="/figma-implementation/assets/d3e523ead9464449.png"
                alt="My Property Fact"
                width={83}
                height={65}
                className="mpf-pdp-topbar__brand-img"
              />
            </Link>
          </div>
        </header>

        {/* 1. Hero & Property Summary Section (White #FFFFFF) */}
        <section className="mpf-pdp-hero" aria-label={displayName}>
          <div className="mpf-pdp-container">
            <div className="mpf-pdp-topbar-row">
              <nav className="mpf-pdp-breadcrumb" aria-label="Breadcrumb">
                <Link href="/mpf">Home</Link>
                <span aria-hidden="true">›</span>
                {locationCity ? (
                  <>
                    <Link href={cityHref}>Projects in {locationCity}</Link>
                    <span aria-hidden="true">›</span>
                  </>
                ) : (
                  <>
                    <Link href="/mpf/projects">Projects</Link>
                    <span aria-hidden="true">›</span>
                  </>
                )}
                <span className="mpf-pdp-breadcrumb__current">{projectDetail?.projectName}</span>
              </nav>

              <div className="mpf-pdp-rera-pill">
                <span className="mpf-pdp-rera-pill__dot" aria-hidden="true" />
                <span>
                  {projectDetail?.reraNo
                    ? `RERA: ${projectDetail.reraNo}`
                    : projectDetail?.projectStatusName || 'RERA Verified'}
                </span>
              </div>
            </div>

            <div className="mpf-pdp-hero-grid">
              {/* Left 7 Cols: Primary Photo + 2 Secondary Gallery Thumbnails */}
              <div className="mpf-pdp-hero-media">
                <div
                  className="mpf-pdp-hero-primary"
                  role="button"
                  tabIndex={0}
                  onClick={() => openLightbox(allImagesForHero, safeHeroIdx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openLightbox(allImagesForHero, safeHeroIdx);
                    }
                  }}
                  aria-label={`View gallery photos of ${projectDetail?.projectName}`}
                >
                  <img
                    src={primaryHeroImage}
                    alt={displayName}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_PROJECT_CARD_IMAGE;
                    }}
                  />
                </div>

                <div className="mpf-pdp-hero-thumbs">
                  <button
                    type="button"
                    className={`mpf-pdp-hero-thumb ${safeHeroIdx === thumbOneIdx ? 'is-selected' : ''}`}
                    onClick={() =>
                      setHeroPreviewIdx((curr) => (curr === thumbOneIdx ? 0 : thumbOneIdx))
                    }
                    aria-label="Select secondary property photo"
                  >
                    <img
                      src={allImagesForHero[thumbOneIdx] || primaryHeroImage}
                      alt={`${projectDetail?.projectName || 'Property'} view 2`}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DEFAULT_PROJECT_CARD_IMAGE;
                      }}
                    />
                  </button>

                  <button
                    type="button"
                    className="mpf-pdp-hero-thumb"
                    onClick={() => openLightbox(allImagesForHero, thumbTwoIdx)}
                    aria-label={`Open full photo gallery (${allImagesForHero.length} photos)`}
                  >
                    <img
                      src={allImagesForHero[thumbTwoIdx] || primaryHeroImage}
                      alt={`${projectDetail?.projectName || 'Property'} view 3`}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = DEFAULT_PROJECT_CARD_IMAGE;
                      }}
                    />
                    <span className="mpf-pdp-hero-thumb__more">
                      <span className="mpf-pdp-hero-thumb__more-circle">
                        <img
                          src="/figma-implementation/assets/property-detail/gallery-camera.svg"
                          alt=""
                          width={20}
                          height={20}
                        />
                      </span>
                      <span>
                        {remainingMoreCount > 0 ? `+${remainingMoreCount} more` : 'View all'}
                      </span>
                    </span>
                  </button>
                </div>
              </div>

              {/* Right 5 Cols: Identity, Price, 2x2 Spec Grid & CTAs */}
              <div className="mpf-pdp-summary">
                <div>
                  <div className="mpf-pdp-summary__title-row">
                    <h1 className="mpf-pdp-summary__title">{displayName}</h1>
                    {floorPlans.length > 0 ? (
                      <span className="mpf-pdp-summary__plans-count">
                        {floorPlans.length} Floor {floorPlans.length === 1 ? 'Plan' : 'Plans'}
                      </span>
                    ) : null}
                  </div>
                  <p className="mpf-pdp-summary__location">
                    {[projectDetail?.projectLocality, locationCity, locationState]
                      .filter(Boolean)
                      .join(', ') || 'India'}
                  </p>
                </div>

                <div className="mpf-pdp-price-strip">
                  <div>
                    <div className="mpf-pdp-price-strip__label">STARTING PRICE</div>
                    <div className="mpf-pdp-price-strip__value-row">
                      <span className="mpf-pdp-price-strip__value">
                        <MpfPriceText
                          pricePrefix={heroPrice.prefix}
                          priceSuffix={heroPrice.suffix}
                          wrapSuffix={false}
                        />
                      </span>
                    </div>
                  </div>

                  {floorPlans.length > 0 ? (
                    <button
                      type="button"
                      className="mpf-pdp-view-plans-btn"
                      onClick={() => scrollToSection('floorplan')}
                    >
                      View Plans
                    </button>
                  ) : null}
                </div>

                <div className="mpf-pdp-specs-grid">
                  <div className="mpf-pdp-spec-box">
                    <div className="mpf-pdp-spec-box__icon mpf-pdp-spec-box__icon--peach">
                      <img
                        src="/figma-implementation/assets/property-detail/spec-config.svg"
                        alt=""
                        width={24}
                        height={24}
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="mpf-pdp-spec-box__label">CONFIGURATIONS</div>
                      <div className="mpf-pdp-spec-box__val" title={compactConfigDisplay}>
                        {compactConfigDisplay || 'On Request'}
                      </div>
                    </div>
                  </div>

                  <div className="mpf-pdp-spec-box">
                    <div className="mpf-pdp-spec-box__icon mpf-pdp-spec-box__icon--sky">
                      <img
                        src="/figma-implementation/assets/property-detail/spec-type.svg"
                        alt=""
                        width={24}
                        height={24}
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="mpf-pdp-spec-box__label">PROPERTY TYPE</div>
                      <div className="mpf-pdp-spec-box__val">
                        {projectDetail?.propertyTypeName || 'Property'}
                      </div>
                    </div>
                  </div>

                  <div className="mpf-pdp-spec-box">
                    <div className="mpf-pdp-spec-box__icon mpf-pdp-spec-box__icon--mint">
                      <img
                        src="/figma-implementation/assets/property-detail/spec-builder.svg"
                        alt=""
                        width={24}
                        height={24}
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="mpf-pdp-spec-box__label">DEVELOPED BY</div>
                      <div className="mpf-pdp-spec-box__val">
                        {builderSlug ? (
                          <Link href={builderHref}>{builderName || 'Developer'}</Link>
                        ) : (
                          builderName || 'Developer'
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mpf-pdp-spec-box">
                    <div className="mpf-pdp-spec-box__icon mpf-pdp-spec-box__icon--amber">
                      <img
                        src="/figma-implementation/assets/property-detail/spec-amenities.svg"
                        alt=""
                        width={24}
                        height={24}
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="mpf-pdp-spec-box__label">
                        {amenities.length > 0 ? 'AMENITIES' : 'STATUS'}
                      </div>
                      <div className="mpf-pdp-spec-box__val">
                        {amenities.length > 0
                          ? `${amenities.length}+ Highlights`
                          : projectDetail?.projectStatusName || 'Verified'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mpf-pdp-trust-actions">
                  <div className="mpf-pdp-trust-row">
                    <span className="mpf-pdp-trust-item">
                      <span className="mpf-pdp-trust-dot" style={{ background: 'var(--mpf-green)' }} />
                      Official Brochure &amp; Price List
                    </span>
                    <span className="mpf-pdp-trust-item">
                      <span className="mpf-pdp-trust-dot" style={{ background: 'var(--mpf-gold)' }} />
                      Zero Brokerage
                    </span>
                  </div>

                  <div className="mpf-pdp-cta-row">
                    <button
                      type="button"
                      className="mpf-pdp-btn-advice"
                      onClick={() => {
                        resetExpertAdviceWhatsAppOpenGuard();
                        setPopupStatus({ loading: false, error: '', ok: '' });
                        setEnquiryModal({
                          title: `Expert Advice — ${projectDetail?.projectName}`,
                          mode: 'expert',
                        });
                      }}
                    >
                      Get Expert Property Advice
                    </button>
                    <button
                      type="button"
                      className="mpf-pdp-btn-enquire"
                      onClick={() => {
                        setPopupStatus({ loading: false, error: '', ok: '' });
                        setEnquiryModal({
                          title: `Enquire About ${projectDetail?.projectName}`,
                          mode: 'enquiry',
                        });
                      }}
                    >
                      Enquire Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Sticky Section Anchor Navigation */}
        <nav className="mpf-pdp-tabs" aria-label="Property sections">
          <div className="mpf-pdp-container">
            <div className="mpf-pdp-tabs__inner" role="tablist">
              {visibleTabs.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#mpf-sec-${id}`}
                  role="tab"
                  aria-selected={activeTab === id}
                  className={`mpf-pdp-tab ${activeTab === id ? 'is-active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(id);
                  }}
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </nav>

        {/* 3. Overview & Why Consider (White #FFFFFF) */}
        {overviewHtml || whyBullets.length > 0 ? (
          <section
            id="mpf-sec-overview"
            ref={(el) => (sectionRefs.current.overview = el)}
            className="mpf-pdp-section mpf-pdp-section--white"
          >
            <div className="mpf-pdp-container">
              <div className="mpf-pdp-overview-grid">
                <div>
                  <p className="mpf-pdp-eyebrow">PROJECT OVERVIEW</p>
                  <h2 className="mpf-pdp-heading">About {projectDetail?.projectName}</h2>
                  {overviewHtml ? (
                    <div
                      className="mpf-pdp-prose"
                      dangerouslySetInnerHTML={{ __html: sanitizeHtml(overviewHtml) }}
                    />
                  ) : null}
                </div>

                <aside className="mpf-pdp-why-card" aria-label="Why consider this project">
                  <h3 className="mpf-pdp-why-card__title">Why Consider This Project?</h3>
                  <ul className="mpf-pdp-why-list">
                    {(whyBullets.length
                      ? whyBullets
                      : [
                        `Well-planned ${projectDetail?.propertyTypeName || 'development'} at ${projectDetail?.projectLocality || locationCity || 'a prime address'
                        }.`,
                        builderName
                          ? `Developed by trusted builder ${builderName}.`
                          : 'Developed by an established real estate developer.',
                        projectDetail?.reraNo
                          ? `RERA-registered project (${projectDetail.reraNo}).`
                          : 'Verified project specifications and transparent pricing.',
                        'Modern amenities with strong highway & metro connectivity.',
                      ]
                    ).map((bullet, idx) => (
                      <li key={idx}>
                        <span className="mpf-pdp-why-dot" aria-hidden="true" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                  <div>
                    <button
                      type="button"
                      className="mpf-pdp-view-more-btn"
                      onClick={() => {
                        setPopupStatus({ loading: false, error: '', ok: '' });
                        setEnquiryModal({
                          title: `Request Brochure & Project Highlights — ${projectDetail?.projectName}`,
                          mode: 'enquiry',
                        });
                      }}
                    >
                      <span>View more</span>
                      <img
                        src="/figma-implementation/assets/property-detail/view-more-arrow.svg"
                        alt=""
                        width={16}
                        height={16}
                      />
                    </button>
                  </div>
                </aside>
              </div>
            </div>
          </section>
        ) : null}

        {/* 4. Amenities & Highlights (Sand #F6F3EC) */}
        {amenities.length > 0 ? (
          <section
            id="mpf-sec-amenities"
            ref={(el) => (sectionRefs.current.amenities = el)}
            className="mpf-pdp-section mpf-pdp-section--sand"
          >
            <div className="mpf-pdp-container">
              <div className="mpf-pdp-section-head">
                <p className="mpf-pdp-eyebrow">LIFESTYLE &amp; INFRASTRUCTURE</p>
                <h2 className="mpf-pdp-heading mpf-pdp-heading--green">
                  Amenities &amp; Highlights
                </h2>
                {amenityDescription ? (
                  <div
                    className="mpf-pdp-section-desc"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(amenityDescription) }}
                  />
                ) : null}
              </div>

              <div className="mpf-pdp-amenities-dir">
                {previewAmenities.map((item, idx) => {
                  const numStr = String(idx + 1).padStart(2, '0');
                  return (
                    <div
                      key={`${item.id || item.title}-${idx}`}
                      className="mpf-pdp-amenity-row"
                    >
                      <span className="mpf-pdp-amenity-row__num">{numStr}</span>
                      {item.image ? (
                        <img
                          src={`${amenityIconBase}${item.image}`}
                          alt={item.altTag || item.title || 'Amenity'}
                          width={24}
                          height={24}
                          className="mpf-pdp-amenity-row__icon"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : null}
                      <div className="mpf-pdp-amenity-row__body">
                        <div className="mpf-pdp-amenity-row__title-line">
                          <h3 className="mpf-pdp-amenity-row__title">{item.title}</h3>
                          <span className="mpf-pdp-amenity-row__tag">
                            {formatAmenityTag(item.title)}
                          </span>
                        </div>
                        {item.description ? (
                          <p className="mpf-pdp-amenity-row__sub">{item.description}</p>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              {amenities.length > 8 ? (
                <div style={{ marginTop: 24 }}>
                  <button
                    type="button"
                    className="mpf-pdp-brochure-btn"
                    onClick={() => setShowAllAmenities(true)}
                  >
                    View all {amenities.length} amenities
                  </button>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* 5. Floor Plans & Pricing (White #FFFFFF) */}
        {floorPlans.length > 0 || floorPlanDescription ? (
          <section
            id="mpf-sec-floorplan"
            ref={(el) => (sectionRefs.current.floorplan = el)}
            className="mpf-pdp-section mpf-pdp-section--white"
          >
            <div className="mpf-pdp-container">
              <div className="mpf-pdp-section-head">
                <p className="mpf-pdp-eyebrow">UNIT CONFIGURATIONS</p>
                <h2 className="mpf-pdp-heading">Floor Plans &amp; Pricing</h2>
                {floorPlanDescription ? (
                  <div
                    className="mpf-pdp-section-desc"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(floorPlanDescription) }}
                  />
                ) : null}

                <div className="mpf-pdp-fp-toolbar">
                  <div className="mpf-pdp-bhk-tabs" role="tablist">
                    {bhkGroups.map(({ bhk, items }) => (
                      <button
                        key={bhk}
                        type="button"
                        role="tab"
                        aria-selected={resolvedActiveBhk === bhk}
                        className={`mpf-pdp-bhk-tab ${resolvedActiveBhk === bhk ? 'is-active' : ''
                          }`}
                        onClick={() => setActiveBhk(bhk)}
                      >
                        {resolvedActiveBhk === bhk ? (
                          <span className="mpf-pdp-bhk-tab__dot" aria-hidden="true" />
                        ) : null}
                        <span>
                          {bhk} ({items.length})
                        </span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="mpf-pdp-brochure-btn"
                    onClick={() => {
                      setPopupStatus({ loading: false, error: '', ok: '' });
                      setEnquiryModal({
                        title: `Download Brochure — ${projectDetail?.projectName}`,
                        mode: 'enquiry',
                      });
                    }}
                  >
                    <img
                      src="/figma-implementation/assets/property-detail/download-brochure.svg"
                      alt=""
                      width={16}
                      height={16}
                    />
                    <span>Download Brochure</span>
                  </button>
                </div>
              </div>

              {activeBhkItems.length > 0 ? (
                <div ref={floorGridRef} className="mpf-pdp-fp-grid">
                  {activeBhkItems.map((plan, idx) => {
                    const fpImg = plan.floorPlanImage
                      ? projectImageSrc(plan.floorPlanImage)
                      : defaultFloorPlanImg;
                    const isFallbackImg = !plan.floorPlanImage;
                    const planPrice = plan.price
                      ? formatHeroPriceParts(plan.price)
                      : { prefix: 'Price on Request', suffix: '' };
                    return (
                      <article
                        key={`${plan?.planType || 'plan'}-${idx}`}
                        className="mpf-pdp-fp-card"
                      >
                        <div
                          className={`mpf-pdp-fp-card__preview ${isCommercialType || isFallbackImg ? 'is-blurred' : ''
                            }`}
                          role="button"
                          tabIndex={0}
                          onClick={() => openLightbox([fpImg], 0)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openLightbox([fpImg], 0);
                            }
                          }}
                          aria-label={`Preview ${plan.planType || 'floor plan'}`}
                        >
                          <img
                            src={fpImg}
                            alt={`${plan.planType || 'Unit'} floor plan`}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = defaultFloorPlanImg;
                            }}
                          />
                          <div className="mpf-pdp-fp-card__scrim">
                            <span className="mpf-pdp-fp-card__tag">
                              {plan.planType || resolvedActiveBhk || 'Floor Plan'}
                            </span>
                          </div>
                        </div>

                        <div>
                          <div className="mpf-pdp-fp-card__specs-top">
                            <h3 className="mpf-pdp-fp-card__area">{getFloorPlanArea(plan)}</h3>
                            <span className="mpf-pdp-fp-card__area-label">Super Area</span>
                          </div>
                          <p className="mpf-pdp-fp-card__sub">
                            {plan.planType || 'Unit'} Floor Plan · Detailed layout &amp; payment
                            schedule
                          </p>
                        </div>

                        <div className="mpf-pdp-fp-card__foot">
                          <div>
                            <div className="mpf-pdp-fp-card__price-label">PRICE</div>
                            <div className="mpf-pdp-fp-card__price">
                              <MpfPriceText
                                pricePrefix={planPrice.prefix}
                                priceSuffix={planPrice.suffix}
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            className="mpf-pdp-fp-card__cta"
                            onClick={() => {
                              setPopupStatus({ loading: false, error: '', ok: '' });
                              setEnquiryModal({
                                title: `Request Callback — ${plan.planType || projectDetail?.projectName}`,
                                mode: 'enquiry',
                              });
                            }}
                          >
                            Request Callback
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* 6. Gallery (Sand #F6F3EC) */}
        {allImagesForHero.length > 0 ? (
          <section
            id="mpf-sec-gallery"
            ref={(el) => (sectionRefs.current.gallery = el)}
            className="mpf-pdp-section mpf-pdp-section--sand"
          >
            <div className="mpf-pdp-container">
              <div className="mpf-pdp-gallery-head">
                <div>
                  <p className="mpf-pdp-eyebrow">VISUAL TOUR</p>
                  <h2 className="mpf-pdp-heading">Gallery</h2>
                </div>
              </div>

              <div className="mpf-pdp-gallery-stage">
                <div
                  ref={galleryTrackRef}
                  className="mpf-pdp-gallery-track"
                  onScroll={handleGalleryScroll}
                >
                  {allImagesForHero.map((src, globalIdx) => {
                    const alt =
                      galleryAltBySrc.get(src) ||
                      `${projectDetail?.projectName || 'Project'} gallery photo ${globalIdx + 1}`;
                    return (
                      <button
                        key={`${src}-${globalIdx}`}
                        type="button"
                        className="mpf-pdp-gallery-slide"
                        onClick={() => openLightbox(allImagesForHero, globalIdx)}
                        aria-label={`Open ${alt}`}
                      >
                        <img
                          src={src}
                          alt={alt}
                          draggable={false}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_PROJECT_CARD_IMAGE;
                          }}
                        />
                      </button>
                    );
                  })}
                </div>

                <MpfScrollNav
                  contained
                  scrollRef={galleryTrackRef}
                  step={380}
                  label="Gallery"
                  watchKey={allImagesForHero.length}
                />

                {totalGallerySteps > 1 ? (
                  <div className="mpf-pdp-gallery-dots">
                    {Array.from({ length: totalGallerySteps }, (_, i) => (
                      <button
                        key={i}
                        type="button"
                        className={`mpf-pdp-gallery-dot ${safeGalleryStart === i ? 'is-active' : ''
                          }`}
                        aria-label={`View gallery slide ${i + 1}`}
                        onClick={() => scrollGalleryToIndex(i)}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        {/* 7. Location & Connectivity (White #FFFFFF) */}
        {locationBenefits.length > 0 || projectDetail?.locationMap || mapEmbedSrc ? (
          <section
            id="mpf-sec-location"
            ref={(el) => (sectionRefs.current.location = el)}
            className="mpf-pdp-section mpf-pdp-section--white"
          >
            <div className="mpf-pdp-container">
              <div className="mpf-pdp-location-grid">
                <div>
                  <p className="mpf-pdp-eyebrow">
                    CONNECTIVITY
                    {locationBenefits.length > 0 ? (
                      <span className="mpf-pdp-landmarks-count">
                        {locationBenefits.length} Nearby Landmarks
                      </span>
                    ) : null}
                  </p>
                  <h2 className="mpf-pdp-heading">Location</h2>

                  {projectDetail?.locationDescription || projectDetail?.locationDesc ? (
                    <div
                      className="mpf-pdp-section-desc"
                      dangerouslySetInnerHTML={{
                        __html: sanitizeHtml(
                          projectDetail.locationDescription || projectDetail.locationDesc || ''
                        ),
                      }}
                    />
                  ) : null}

                  {locationBenefits.length > 0 ? (
                    <div className="mpf-pdp-landmarks-list">
                      {locationBenefits.map((b, idx) => {
                        const icon = findNearbyIcon(b.benefitName);
                        return (
                          <div
                            key={`${b.benefitName || 'loc'}-${idx}`}
                            className="mpf-pdp-landmark-item"
                          >
                            <div className="mpf-pdp-landmark-left">
                              <span className="mpf-pdp-landmark-icon">
                                <img
                                  src={icon || '/icon/fallback-icon.png'}
                                  alt=""
                                  width={18}
                                  height={18}
                                />
                              </span>
                              <span className="mpf-pdp-landmark-name">{b.benefitName}</span>
                            </div>
                            {b.distance ? (
                              <span className="mpf-pdp-landmark-dist">
                                {formatDistanceKm(b.distance)}
                              </span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  ) : null}

                  <div className="mpf-pdp-address-tabs">
                    <div className="mpf-pdp-addr-tile mpf-pdp-addr-tile--green">
                      <span className="mpf-pdp-addr-tile__label">ADDRESS</span>
                      <span className="mpf-pdp-addr-tile__val">
                        {locationAddressLine || 'On Request'}
                      </span>
                    </div>
                    <div className="mpf-pdp-addr-tile mpf-pdp-addr-tile--purple">
                      <span className="mpf-pdp-addr-tile__label">STATE</span>
                      <span className="mpf-pdp-addr-tile__val">
                        {locationState || 'On Request'}
                      </span>
                    </div>
                    <div className="mpf-pdp-addr-tile mpf-pdp-addr-tile--orange">
                      <span className="mpf-pdp-addr-tile__label">CITY</span>
                      <span className="mpf-pdp-addr-tile__val">
                        {locationCity || 'On Request'}
                      </span>
                    </div>
                    <div className="mpf-pdp-addr-tile mpf-pdp-addr-tile--blue">
                      <span className="mpf-pdp-addr-tile__label">COUNTRY</span>
                      <span className="mpf-pdp-addr-tile__val">
                        {locationCountry || 'India'}
                      </span>
                    </div>
                  </div>
                </div>

                <aside className="mpf-pdp-map-card" aria-label="Project location map">
                  <div className="mpf-pdp-map-card__head">
                    <div>
                      <div className="mpf-pdp-map-card__eyebrow">PROJECT LOCATION MAP</div>
                      <div className="mpf-pdp-map-card__place">
                        {[projectDetail?.projectLocality, locationCity]
                          .filter(Boolean)
                          .join(', ') || projectDetail?.projectName}
                      </div>
                    </div>
                    {mapHref ? (
                      <a
                        href={mapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mpf-pdp-map-card__btn"
                      >
                        View On Map
                      </a>
                    ) : null}
                  </div>

                  <div className="mpf-pdp-map-frame">
                    {mapEmbedSrc ? (
                      <iframe
                        src={mapEmbedSrc}
                        title={`${projectDetail?.projectName || 'Project'} map`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                      />
                    ) : projectDetail?.locationMap ? (
                      <img
                        src={projectImageSrc(projectDetail.locationMap)}
                        alt={`${projectDetail?.projectName || 'Project'} location map`}
                      />
                    ) : null}
                  </div>

                  <p className="mpf-pdp-map-note">
                    Exact site coordinates &amp; route directions shared on enquiry.
                  </p>
                </aside>
              </div>
            </div>
          </section>
        ) : null}

        {/* 8. About The Builder & Get in Touch (Sand #F6F3EC) */}
        <section
          id="mpf-sec-about"
          ref={(el) => (sectionRefs.current.about = el)}
          className="mpf-pdp-section mpf-pdp-section--sand"
        >
          <div className="mpf-pdp-container">
            <div className="mpf-pdp-location-grid">
              {builderName ? (
                <div>
                  <p className="mpf-pdp-eyebrow">DEVELOPER PROFILE</p>
                  <h2 className="mpf-pdp-heading">About The Builder — {builderName}</h2>

                  {builderDescriptionHtml ? (
                    <div
                      className="mpf-pdp-prose"
                      dangerouslySetInnerHTML={{
                        __html: sanitizeHtml(builderDescriptionHtml),
                      }}
                    />
                  ) : null}

                  {builderStats && builderStats.totalProjects > 0 ? (
                    <div className="mpf-pdp-builder-stats">
                      <div className="mpf-pdp-builder-stat mpf-pdp-addr-tile--green">
                        <div className="mpf-pdp-builder-stat__val">
                          {builderStats.totalProjects}
                        </div>
                        <div className="mpf-pdp-builder-stat__label">Projects on MPF</div>
                      </div>
                      <div className="mpf-pdp-builder-stat mpf-pdp-addr-tile--purple">
                        <div className="mpf-pdp-builder-stat__val">
                          {builderStats.citiesCount || 1}
                        </div>
                        <div className="mpf-pdp-builder-stat__label" style={{ color: 'var(--mpf-purple-ink)' }}>
                          Cities Presence
                        </div>
                      </div>
                      <div className="mpf-pdp-builder-stat mpf-pdp-addr-tile--orange">
                        <div className="mpf-pdp-builder-stat__val">RERA</div>
                        <div className="mpf-pdp-builder-stat__label" style={{ color: 'var(--mpf-amber-rust)' }}>
                          Verified Portfolio
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {builderSlug ? (
                    <Link href={builderHref} className="mpf-pdp-builder-more-link">
                      Check More Projects
                    </Link>
                  ) : null}
                </div>
              ) : (
                <div />
              )}

              {/* Right: Get in Touch Form Card (Emerald #12382C) */}
              <div className="mpf-pdp-touch-card">
                <div>
                  <h3 className="mpf-pdp-touch-card__title">Get in Touch</h3>
                  <p className="mpf-pdp-touch-card__sub">
                    If you have any queries regarding {projectDetail?.projectName} or would like to
                    take the next step in your investment journey, our team will assist you.
                  </p>
                </div>

                <ul className="mpf-pdp-touch-points">
                  {[
                    'Book a Site Visit',
                    'Ask For a Brochure',
                    'Speak to a Representative',
                    'Ask for a Quotation',
                  ].map((pt) => (
                    <li key={pt}>
                      <span className="mpf-pdp-touch-check" aria-hidden="true">
                        <img
                          src="/figma-implementation/assets/property-detail/touch-check.svg"
                          alt=""
                          width={12}
                          height={12}
                        />
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <form
                  className="mpf-pdp-touch-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitPropertyLead(
                      touchForm,
                      setTouchStatus,
                      () => setTouchForm({ name: '', phone: '', email: '' }),
                      false
                    );
                  }}
                >
                  <div className="mpf-pdp-touch-form__row">
                    <input
                      type="text"
                      className="mpf-pdp-touch-input"
                      placeholder="Your Full Name"
                      aria-label="Your Full Name"
                      value={touchForm.name}
                      onChange={(e) => setTouchForm((p) => ({ ...p, name: e.target.value }))}
                      required
                    />
                    <input
                      type="tel"
                      className="mpf-pdp-touch-input"
                      placeholder="Phone Number (+91)"
                      aria-label="Phone Number"
                      value={touchForm.phone}
                      onChange={(e) => setTouchForm((p) => ({ ...p, phone: e.target.value }))}
                      required
                    />
                  </div>
                  <input
                    type="email"
                    className="mpf-pdp-touch-input"
                    placeholder="Email Address"
                    aria-label="Email Address"
                    value={touchForm.email}
                    onChange={(e) => setTouchForm((p) => ({ ...p, email: e.target.value }))}
                    required
                  />
                  {touchStatus.error ? (
                    <p className="mpf-pdp-touch-status mpf-pdp-touch-status--error">
                      {touchStatus.error}
                    </p>
                  ) : null}
                  {touchStatus.ok ? (
                    <p className="mpf-pdp-touch-status mpf-pdp-touch-status--ok">
                      {touchStatus.ok}
                    </p>
                  ) : null}
                  <button
                    type="submit"
                    className="mpf-pdp-touch-submit"
                    disabled={touchStatus.loading}
                  >
                    {touchStatus.loading ? 'Submitting...' : 'Submit Enquiry'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* 9. Frequently Asked Questions (White #FFFFFF) */}
        {faqs.length > 0 ? (
          <section
            id="mpf-sec-faq"
            ref={(el) => (sectionRefs.current.faq = el)}
            className="mpf-pdp-section mpf-pdp-section--white"
          >
            <div className="mpf-pdp-container">
              <div className="mpf-pdp-section-head">
                <p className="mpf-pdp-eyebrow">QUICK ANSWERS</p>
                <h2 className="mpf-pdp-heading">Frequently Asked Questions</h2>
              </div>

              <MpfFaqAccordionColumns
                items={faqs}
                variant="gold"
                initialOpen={{ 0: true, 1: true }}
                isHtmlAnswer
                style={{ marginTop: 28 }}
              />
            </div>
          </section>
        ) : null}

        {/* 10. Similar Projects (Sand #F6F3EC) */}
        {mappedSimilar.length > 0 ? (
          <section
            id="mpf-sec-similar"
            ref={(el) => (sectionRefs.current.similar = el)}
            className="mpf-pdp-section mpf-pdp-section--sand"
          >
            <div className="mpf-pdp-container">
              <div className="mpf-pdp-sim-head">
                <div>
                  <p className="mpf-pdp-eyebrow">EXPLORE ALTERNATIVES</p>
                  <h2 className="mpf-pdp-heading">Similar Projects</h2>
                </div>
                <Link
                  href={cityHref}
                  style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--mpf-green)' }}
                >
                  View all
                </Link>
              </div>

              <div ref={similarScrollRef} className="mpf-pdp-sim-carousel">
                {mappedSimilar.map((item) => (
                  <PropertyCard
                    key={item.id}
                    property={item}
                    variant="horizontal"
                    isSaved={savedIds.includes(item.id)}
                    isCompared={comparedIds.includes(item.id)}
                    onToggleSave={toggleSave}
                    onToggleCompare={toggleCompare}
                    onViewDetails={(prop) =>
                      setModalState({ type: 'property', title: prop.title, property: prop })
                    }
                  />
                ))}
              </div>
              <MpfScrollNav
                contained
                scrollRef={similarScrollRef}
                step={560}
                label="Similar projects"
                watchKey={mappedSimilar.length}
              />
            </div>
          </section>
        ) : null}
      </div>

      {/* Multi-Image Lightbox Modal */}
      {lightboxOpen ? (
        <MpfModalWrapper
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          maxWidth={920}
          label="Project Gallery Lightbox"
        >
          <div className="mpf-pdp-lightbox-shell">
            <div className="mpf-pdp-lightbox-head">
              <span className="mpf-pdp-lightbox-count">
                {lightboxIdx + 1} / {lightboxImages.length} Project Photos
              </span>
              <button
                type="button"
                className="mpf-pdp-lightbox-close"
                aria-label="Close gallery lightbox"
                onClick={() => setLightboxOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="mpf-pdp-lightbox-viewer">
              {lightboxImages.length > 1 ? (
                <>
                  <button
                    type="button"
                    className="mpf-pdp-lightbox-nav mpf-pdp-lightbox-nav--prev"
                    aria-label="Previous photo"
                    onClick={() =>
                      setLightboxIdx((i) => (i === 0 ? lightboxImages.length - 1 : i - 1))
                    }
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    className="mpf-pdp-lightbox-nav mpf-pdp-lightbox-nav--next"
                    aria-label="Next photo"
                    onClick={() =>
                      setLightboxIdx((i) => (i === lightboxImages.length - 1 ? 0 : i + 1))
                    }
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              ) : null}

              <img
                src={lightboxImages[lightboxIdx]}
                alt={`${projectDetail?.projectName || 'Project'} photo ${lightboxIdx + 1}`}
              />
            </div>

            {lightboxImages.length > 1 ? (
              <div className="mpf-pdp-lightbox-thumbs">
                {lightboxImages.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    className={`mpf-pdp-lightbox-thumb ${idx === lightboxIdx ? 'is-active' : ''}`}
                    aria-label={`View photo ${idx + 1}`}
                    onClick={() => setLightboxIdx(idx)}
                  >
                    <img src={src} alt="" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </MpfModalWrapper>
      ) : null}

      {/* All Amenities Modal */}
      {showAllAmenities ? (
        <MpfModalWrapper
          isOpen={showAllAmenities}
          onClose={() => setShowAllAmenities(false)}
          maxWidth={760}
          label="All Project Amenities"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: 'var(--mpf-green)' }}>
                All Amenities ({amenities.length})
              </h3>
              <button
                type="button"
                className="mpf-pdp-lightbox-close"
                aria-label="Close amenities list"
                onClick={() => setShowAllAmenities(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="mpf-pdp-amenities-dir" style={{ marginTop: 0, columnGap: 28 }}>
              {amenities.map((item, idx) => (
                <div
                  key={`${item.id || item.title}-modal-${idx}`}
                  className="mpf-pdp-amenity-row"
                >
                  <span className="mpf-pdp-amenity-row__num">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {item.image ? (
                    <img
                      src={`${amenityIconBase}${item.image}`}
                      alt=""
                      width={22}
                      height={22}
                      className="mpf-pdp-amenity-row__icon"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : null}
                  <div className="mpf-pdp-amenity-row__body">
                    <h4 className="mpf-pdp-amenity-row__title">{item.title}</h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </MpfModalWrapper>
      ) : null}

      {/* Property Enquiry / Expert Advice Modal */}
      {enquiryModal ? (
        <MpfModalWrapper
          isOpen={Boolean(enquiryModal)}
          onClose={() => {
            setEnquiryModal(null);
            setPopupErrors({ name: '', email: '', phone: '' });
            setPopupValidated(false);
            setPopupStatus({ loading: false, error: '', ok: '' });
          }}
          maxWidth={760}
          cardClassName={
            enquiryModal.mode === 'expert'
              ? 'mpf-modal-card--expert'
              : 'mpf-modal-card--enquiry'
          }
          label={enquiryModal.title}
        >
          {enquiryModal.mode === 'expert' ? (
            <MpfExpertAdviceCard
              title="Get Expert\nProperty Advice"
              subtitle={`Enter your details to connect on WhatsApp about ${projectDetail?.projectName || 'this project'}.`}
              form={popupForm}
              errors={popupErrors}
              validated={popupValidated}
              onFieldChange={(e) => {
                const { name, value } = e.target;
                setPopupForm((p) => ({ ...p, [name]: value }));
                if (popupErrors[name]) setPopupErrors((prev) => ({ ...prev, [name]: '' }));
                if (popupStatus.error) setPopupStatus((prev) => ({ ...prev, error: '' }));
              }}
              onFieldBlur={(e) => {
                const { name, value } = e.target;
                if (name === 'name' || name === 'email' || name === 'phone') {
                  const err =
                    name === 'name'
                      ? validateLeadName(value)
                      : name === 'email'
                        ? validateLeadEmail(value)
                        : validateLeadPhone(value);
                  setPopupErrors((prev) => ({ ...prev, [name]: err }));
                }
              }}
              onSubmit={(e) => {
                e.preventDefault();
                const nameErr = validateLeadName(popupForm.name);
                const phoneErr = validateLeadPhone(popupForm.phone);
                const emailErr = validateLeadEmail(popupForm.email);
                setPopupErrors({ name: nameErr, email: emailErr, phone: phoneErr });
                setPopupValidated(true);
                submitPropertyLead(
                  popupForm,
                  setPopupStatus,
                  () => {
                    setPopupForm({ name: '', phone: '', email: '', userLocation: '', message: '' });
                    setPopupErrors({ name: '', email: '', phone: '' });
                    setPopupValidated(false);
                  },
                  true
                );
              }}
              onClose={() => setEnquiryModal(null)}
              isSubmitting={popupStatus.loading}
              submitLabel="Connect with Property Advisor"
              messageLabel="Specific Requirement"
              messagePlaceholder="Configuration, budget or site visit slot (optional)"
              statusBanner={
                <>
                  {popupStatus.error ? (
                    <p className="mpf-form-banner mpf-form-banner--error">{popupStatus.error}</p>
                  ) : null}
                  {popupStatus.ok ? (
                    <p className="mpf-form-banner mpf-form-banner--ok">{popupStatus.ok}</p>
                  ) : null}
                </>
              }
            />
          ) : (
            <MpfPropertyEnquiryCard
              projectName={projectDetail?.projectName || ''}
              eyebrow="PROJECT ENQUIRY"
              title="Enquire About This Property"
              form={popupForm}
              errors={popupErrors}
              validated={popupValidated}
              onFieldChange={(e) => {
                const { name, value } = e.target;
                setPopupForm((p) => ({ ...p, [name]: value }));
                if (popupErrors[name]) setPopupErrors((prev) => ({ ...prev, [name]: '' }));
                if (popupStatus.error) setPopupStatus((prev) => ({ ...prev, error: '' }));
              }}
              onFieldBlur={(e) => {
                const { name, value } = e.target;
                if (name === 'name' || name === 'email' || name === 'phone') {
                  const err =
                    name === 'name'
                      ? validateLeadName(value)
                      : name === 'email'
                        ? validateLeadEmail(value)
                        : validateLeadPhone(value);
                  setPopupErrors((prev) => ({ ...prev, [name]: err }));
                }
              }}
              onSubmit={(e) => {
                e.preventDefault();
                const nameErr = validateLeadName(popupForm.name);
                const phoneErr = validateLeadPhone(popupForm.phone);
                const emailErr = validateLeadEmail(popupForm.email);
                setPopupErrors({ name: nameErr, email: emailErr, phone: phoneErr });
                setPopupValidated(true);
                submitPropertyLead(
                  popupForm,
                  setPopupStatus,
                  () => {
                    setPopupForm({ name: '', phone: '', email: '', userLocation: '', message: '' });
                    setPopupErrors({ name: '', email: '', phone: '' });
                    setPopupValidated(false);
                  },
                  false
                );
              }}
              onClose={() => setEnquiryModal(null)}
              isSubmitting={popupStatus.loading}
              submitLabel="Request a Callback"
              submittingLabel="Sending..."
              showLocationField
              statusBanner={
                <>
                  {popupStatus.error ? (
                    <p className="mpf-form-banner mpf-form-banner--error">{popupStatus.error}</p>
                  ) : null}
                  {popupStatus.ok ? (
                    <p className="mpf-form-banner mpf-form-banner--ok">{popupStatus.ok}</p>
                  ) : null}
                </>
              }
            />
          )}
        </MpfModalWrapper>
      ) : null}
    </MpfSubpageShell>
  );
}

