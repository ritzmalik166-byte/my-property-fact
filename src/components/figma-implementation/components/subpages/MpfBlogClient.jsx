'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, X } from 'lucide-react';
import MpfSubpageShell from './MpfSubpageShell';
import MpfSubHero from './MpfSubHero';
import MpfDirectoryPagination from './MpfDirectoryPagination';
import FaqsSection from '../FaqsSection';
import VaastuSection from '../VaastuSection';
import SocialFeedSection from '../SocialFeedSection';
import { MpfPriceText } from '../PropertyCard';
import { fetchMpfBlogsPageAction, fetchSavedBlogsAction } from '@/app/mpf/blog/actions';
import { getBlogAuthorDisplayName } from '@/app/(home)/components/common/blogAuthor';
import { formatCompactPrice, getBadgeLabel } from '../../data/mpfLiveAdapters';
import { buildProjectImageUrl } from '@/lib/projectImageUrl';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import {
  animateFilterEntrance,
  animateImageMaskReveal,
  animateSectionCards,
  animateStaggerElements,
} from '../../animations/scrollAnimations';
import { animateMaskedHeadline, animateParagraphStagger } from '../../animations/textAnimations';

const SAVED_BLOGS_STORAGE_KEY = 'mpf_saved_blog_slugs';

const TRENDING_TOPICS = [
  { id: 'gurgaon', label: 'Gurgaon Luxury', query: 'Gurgaon' },
  { id: 'noida-ext', label: 'Noida Extension', query: 'Noida Extension' },
  { id: 'commercial', label: 'Commercial ROI', query: 'Commercial' },
  { id: 'vastu', label: 'Vastu & Design', query: 'Vastu' },
];

function getInitials(name) {
  const parts = String(name || 'MP')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (parts[0] || 'MP').slice(0, 2).toUpperCase();
}

function formatDateLabel(dateValue) {
  if (!dateValue) return '';
  try {
    return new Date(dateValue).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function blogImageSrc(imageName) {
  if (!imageName) return '/static/no_image.png';
  const base = process.env.NEXT_PUBLIC_IMAGE_URL || '';
  return `${base}blog/${imageName}`;
}

function MpfBlogArticleCard({ blog, isSaved, onToggleSave }) {
  const authorName = getBlogAuthorDisplayName(blog, 'Editorial Team');
  const initials = getInitials(authorName);
  const href = blog?.slugUrl ? `/mpf/blog/${blog.slugUrl}` : '/mpf/blog';
  const readMin = blog?.readMinutes || 5;
  const dateLabel = formatDateLabel(blog?.createdAt);

  return (
    <article className="mpf-article-card">
      <div>
        <div className="mpf-article-card__media">
          <Link href={href} aria-label={blog.blogTitle}>
            <img
              src={blogImageSrc(blog.blogImage)}
              alt={blog.blogTitle || 'Article featured image'}
              className="mpf-article-card__img"
              loading="lazy"
              onError={(e) => {
                if (!e.currentTarget.dataset.fbUsed) {
                  e.currentTarget.dataset.fbUsed = '1';
                  e.currentTarget.src = '/static/no_image.png';
                }
              }}
            />
          </Link>
          <div className="mpf-article-card__scrim" aria-hidden="true" />
          <button
            type="button"
            className={`mpf-article-card__save ${isSaved ? 'is-saved' : ''}`}
            aria-label={isSaved ? 'Remove article from saved' : 'Save article'}
            title={isSaved ? 'Saved article' : 'Save article'}
            onClick={() => onToggleSave?.(blog.slugUrl)}
          >
            <img
              src="/figma-implementation/assets/pages/blog-save-white.svg"
              alt=""
              width={16}
              height={16}
              style={{
                filter: isSaved ? 'brightness(0) invert(1)' : 'none',
                opacity: isSaved ? 1 : 0.72,
              }}
            />
          </button>
        </div>

        <div className="mpf-article-card__body">
          <div className="mpf-article-card__meta">
            <span>{dateLabel}</span>
            <span>{readMin} min read</span>
          </div>

          <h3 className="mpf-article-card__title">
            <Link href={href}>{blog.blogTitle}</Link>
          </h3>

          {blog.blogMetaDescription ? (
            <p className="mpf-article-card__excerpt">{blog.blogMetaDescription}</p>
          ) : null}
        </div>
      </div>

      <div className="mpf-article-card__footer">
        <div className="mpf-article-card__author">
          <span className="mpf-article-card__avatar" aria-hidden="true">
            {initials}
          </span>
          <span className="mpf-article-card__author-name">By {authorName}</span>
        </div>

        <Link href={href} className="mpf-article-card__read-btn">
          <span>Read</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export default function MpfBlogClient({
  initialBlogs = [],
  initialTotalPages = 1,
  recentPosts = [],
  latestProject = null,
  directoryRows,
}) {
  const [blogs, setBlogs] = useState(initialBlogs);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [searchInput, setSearchInput] = useState('');
  const [activeTopicId, setActiveTopicId] = useState('');
  const [sortOrder, setSortOrder] = useState('latest');
  const [sortOpen, setSortOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savedSlugs, setSavedSlugs] = useState([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedArticles, setSavedArticles] = useState([]);
  const [modalState, setModalState] = useState(null);

  const articlesSectionRef = useRef(null);
  const sortMenuRef = useRef(null);
  const searchDebounceRef = useRef(null);
  const isFirstLoadRef = useRef(true);
  const gridListRef = useRef(null);

  const blogBodyRef = useScrollAnimation((el) => {
    animateSectionCards(el, '.mpf-blog-search-card, .mpf-blog-trending-bar', 0.06, {
      y: 22,
      duration: 0.78,
      immediate: true,
    });
    animateMaskedHeadline(el, '.mpf-blog-section__title');
    animateParagraphStagger(el, '.mpf-blog-section__subtitle');
    animateSectionCards(el, '.mpf-article-card', 0.065);
    animateImageMaskReveal(el, '.mpf-article-card__img', {
      direction: 'bottom',
      scale: 1.07,
      duration: 0.94,
      stagger: 0.05,
    });
  }, []);

  const spotlightRef = useScrollAnimation((el) => {
    animateMaskedHeadline(el, '.mpf-blog-section__title');
    animateParagraphStagger(el, '.mpf-blog-section__subtitle');
    animateSectionCards(el, '.mpf-spotlight-card', 0.04, { y: 26, duration: 0.88 });
    animateImageMaskReveal(el, '.mpf-spotlight-card__img', {
      direction: 'left',
      scale: 1.08,
      duration: 1.04,
    });
    animateStaggerElements(el, '.mpf-spotlight-tile, .mpf-spotlight-cta', {
      y: 16,
      stagger: 0.06,
      duration: 0.72,
    });
  }, [latestProject?.id]);

  const firstGridChangeRef = useRef(true);
  useEffect(() => {
    if (firstGridChangeRef.current) {
      firstGridChangeRef.current = false;
      return;
    }
    if (!loading && gridListRef.current) {
      animateFilterEntrance(gridListRef.current, '.mpf-article-card', { y: 22, duration: 0.68 });
    }
  }, [blogs, savedArticles, showSavedOnly, loading, page]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_BLOGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedSlugs(parsed);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const activeQuery = useMemo(() => {
    if (activeTopicId) {
      const found = TRENDING_TOPICS.find((t) => t.id === activeTopicId);
      if (found) return found.query;
    }
    return searchInput.trim();
  }, [activeTopicId, searchInput]);

  useEffect(() => {
    if (isFirstLoadRef.current) {
      isFirstLoadRef.current = false;
      return undefined;
    }
    if (showSavedOnly) return undefined;

    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetchMpfBlogsPageAction({
          page,
          pageSize: 9,
          query: activeQuery,
          sort: sortOrder,
        });
        setBlogs(res.content || []);
        setTotalPages(res.totalPages || 1);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [page, activeQuery, sortOrder, showSavedOnly]);

  const toggleSaveSlug = (slug) => {
    if (!slug) return;
    setSavedSlugs((prev) => {
      const exists = prev.includes(slug);
      const next = exists ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem(SAVED_BLOGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      if (showSavedOnly) {
        setSavedArticles((curr) => curr.filter((b) => b.slugUrl !== slug));
      }
      return next;
    });
  };

  const handleToggleSavedFilter = async () => {
    const nextState = !showSavedOnly;
    setShowSavedOnly(nextState);
    setPage(1);
    if (nextState) {
      setLoading(true);
      try {
        const list = await fetchSavedBlogsAction(savedSlugs);
        setSavedArticles(list);
      } finally {
        setLoading(false);
      }
    }
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    if (articlesSectionRef.current) {
      articlesSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const spotlightPrice = latestProject
    ? formatCompactPrice(latestProject.projectPrice).full
    : '';
  const spotlightLoc = latestProject
    ? [
      latestProject.projectLocality || latestProject.location,
      latestProject.cityName,
      latestProject.stateName,
    ]
      .filter(Boolean)
      .join(', ')
    : '';
  const spotlightStatus = latestProject
    ? getBadgeLabel(latestProject.projectStatusName)
    : 'RERA Verified';

  const SAVED_PAGE_SIZE = 9;
  const savedTotalPages = Math.max(1, Math.ceil(savedArticles.length / SAVED_PAGE_SIZE));
  const effectivePage = showSavedOnly ? Math.min(page, savedTotalPages) : page;
  const activeTotalPages = showSavedOnly ? savedTotalPages : totalPages;
  const displayedGridBlogs = showSavedOnly
    ? savedArticles.slice(
        (effectivePage - 1) * SAVED_PAGE_SIZE,
        effectivePage * SAVED_PAGE_SIZE
      )
    : blogs;

  return (
    <MpfSubpageShell
      modalState={modalState}
      onCloseModal={() => setModalState(null)}
      directoryRows={directoryRows}
    >
      <MpfSubHero
        mode="architectural"
        variant="blog"
        breadcrumbs={[
          { label: 'Home', href: '/mpf' },
          { label: 'Blog' },
        ]}
        title="Investor Education Blog"
        subtitle="Data-backed guides on luxury residential corridors, commercial yields, RERA due diligence, and smart property investing across India."
        onPostProperty={() => setModalState({ type: 'post', title: 'Post Your Property' })}
        onOpenContact={(title) => setModalState({ type: 'lead', title })}
        onOpenProfile={() => setModalState({ type: 'profile', title: 'Your Saved Shortlist' })}
      />

      {/* Overlapping Search & Trending Filters */}
      <div ref={blogBodyRef}>
        <div className="mpf-blog-search-overlap">
        <div className="mpf-container">
          <form
            className="mpf-blog-search-card"
            onSubmit={(e) => {
              e.preventDefault();
              setShowSavedOnly(false);
              setActiveTopicId('');
              setPage(1);
              if (articlesSectionRef.current) {
                articlesSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
          >
            <img
              src="/figma-implementation/assets/pages/search-icon.svg"
              alt=""
              width={20}
              height={20}
            />
            <input
              type="text"
              className="mpf-blog-search-input"
              value={searchInput}
              onChange={(e) => {
                setActiveTopicId('');
                setShowSavedOnly(false);
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search articles, cities, or topics (e.g. Gurgaon, Noida, RERA)..."
              aria-label="Search blog articles"
            />
            {searchInput || activeTopicId ? (
              <button
                type="button"
                className="mpf-dir-search-clear"
                aria-label="Clear blog search"
                onClick={() => {
                  setSearchInput('');
                  setActiveTopicId('');
                  setPage(1);
                }}
              >
                <X size={14} />
              </button>
            ) : null}
          </form>

          <div className="mpf-blog-trending-bar">
            <div className="mpf-blog-trending-pills">
              <span className="mpf-blog-trending-label">TRENDING:</span>
              {TRENDING_TOPICS.map((topic) => {
                const isActive = activeTopicId === topic.id && !showSavedOnly;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    className={`mpf-blog-trend-pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      setShowSavedOnly(false);
                      setSearchInput('');
                      setActiveTopicId(isActive ? '' : topic.id);
                      setPage(1);
                    }}
                  >
                    {topic.label}
                  </button>
                );
              })}
            </div>

            <div className="mpf-blog-saved-group">
              {showSavedOnly ? (
                <button
                  type="button"
                  className="mpf-blog-all-btn"
                  onClick={() => {
                    setShowSavedOnly(false);
                    setPage(1);
                  }}
                >
                  All
                </button>
              ) : null}
              <button
                type="button"
                className={`mpf-blog-saved-btn ${showSavedOnly ? 'is-active' : ''}`}
                onClick={handleToggleSavedFilter}
              >
                <img
                  src="/figma-implementation/assets/pages/blog-saved-amber.svg"
                  alt=""
                  width={16}
                  height={16}
                />
                <span>Saved ({savedSlugs.length})</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: Recent Posts (Top 3 latest) */}
      {!showSavedOnly && !activeQuery && recentPosts.length > 0 ? (
        <section className="mpf-blog-section" aria-labelledby="mpf-recent-posts-heading">
          <div className="mpf-container">
            <div className="mpf-blog-section__head">
              <div>
                <h2 id="mpf-recent-posts-heading" className="mpf-blog-section__title">
                  Recent Posts
                </h2>
                <p className="mpf-blog-section__subtitle">
                  Fresh market insights, location guides, and due-diligence checklists.
                </p>
              </div>
              <button
                type="button"
                className="mpf-blog-view-all"
                onClick={() =>
                  articlesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
              >
                <span>View all articles</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="mpf-blog-cards-grid">
              {recentPosts.slice(0, 3).map((blog) => (
                <MpfBlogArticleCard
                  key={`recent-${blog.slugUrl || blog.id}`}
                  blog={blog}
                  isSaved={savedSlugs.includes(blog.slugUrl)}
                  onToggleSave={toggleSaveSlug}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Section 2: Latest Articles and Guides */}
      <section
        ref={articlesSectionRef}
        id="mpf-latest-articles"
        className="mpf-blog-section"
        style={{ paddingTop: !showSavedOnly && !activeQuery ? 12 : 40 }}
        aria-labelledby="mpf-latest-articles-heading"
      >
        <div className="mpf-container">
          <div className="mpf-blog-section__head">
            <div>
              <h2 id="mpf-latest-articles-heading" className="mpf-blog-section__title">
                {showSavedOnly
                  ? 'Your Saved Articles'
                  : activeQuery
                    ? `Articles matching "${activeQuery}"`
                    : 'Latest Articles and Guides'}
              </h2>
            </div>

            {!showSavedOnly ? (
              <div className="mpf-dir-sort-wrap" ref={sortMenuRef}>
                <button
                  type="button"
                  className="mpf-dir-sort-btn"
                  aria-expanded={sortOpen}
                  onClick={() => setSortOpen((o) => !o)}
                >
                  <span>{sortOrder === 'latest' ? 'Latest First' : 'Oldest First'}</span>
                  <ChevronDown size={14} aria-hidden="true" />
                </button>

                {sortOpen ? (
                  <div className="mpf-dir-sort-menu" role="menu">
                    {[
                      { value: 'latest', label: 'Latest First' },
                      { value: 'oldest', label: 'Oldest First' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        role="menuitem"
                        className={`mpf-dir-sort-option ${sortOrder === opt.value ? 'is-active' : ''}`}
                        onClick={() => {
                          setSortOrder(opt.value);
                          setSortOpen(false);
                          setPage(1);
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {loading ? (
            <div className="mpf-dir-empty">
              <p style={{ margin: 0 }}>Loading articles...</p>
            </div>
          ) : displayedGridBlogs.length === 0 ? (
            <div className="mpf-dir-empty">
              <h3>{showSavedOnly ? 'No Saved Articles Yet' : 'No Matching Articles Found'}</h3>
              <p>
                {showSavedOnly
                  ? 'Tap the bookmark icon on any article to save it here for quick reading.'
                  : 'Try clearing your search filter or choosing another trending topic.'}
              </p>
              <button
                type="button"
                className="mpf-dir-search-btn"
                onClick={() => {
                  setShowSavedOnly(false);
                  setSearchInput('');
                  setActiveTopicId('');
                  setPage(1);
                }}
              >
                View All Articles
              </button>
            </div>
          ) : (
            <div ref={gridListRef} className="mpf-blog-cards-grid">
              {displayedGridBlogs.map((blog) => (
                <MpfBlogArticleCard
                  key={`grid-${blog.slugUrl || blog.id}`}
                  blog={blog}
                  isSaved={savedSlugs.includes(blog.slugUrl)}
                  onToggleSave={toggleSaveSlug}
                />
              ))}
            </div>
          )}

          <MpfDirectoryPagination
            currentPage={effectivePage}
            totalPages={activeTotalPages}
            onPageChange={handlePageChange}
            variant="blog"
          />
        </div>
      </section>
      </div>

      {/* Section 3: Latest Property Spotlight */}
      {latestProject ? (
        <section ref={spotlightRef} className="mpf-blog-section mpf-blog-section--bordered" aria-labelledby="mpf-spotlight-heading">
          <div className="mpf-container">
            <div className="mpf-blog-section__head">
              <div>
                <h2 id="mpf-spotlight-heading" className="mpf-blog-section__title">
                  Latest Property
                </h2>
                <p className="mpf-blog-section__subtitle">
                  Featured RERA-verified residential launch curated by My Property Fact.
                </p>
              </div>
            </div>

            <article className="mpf-spotlight-card">
              <div className="mpf-spotlight-card__media">
                <img
                  src={buildProjectImageUrl(latestProject, { preferThumbnail: false })}
                  alt={latestProject.projectName || 'Latest featured property'}
                  className="mpf-spotlight-card__img"
                  onError={(e) => {
                    if (!e.currentTarget.dataset.fbUsed) {
                      e.currentTarget.dataset.fbUsed = '1';
                      e.currentTarget.src = '/static/no_image.png';
                    }
                  }}
                />
                <div className="mpf-spotlight-card__scrim" aria-hidden="true" />
                <div className="mpf-spotlight-card__badges">
                  <span className="mpf-spotlight-badge-gold">LATEST PROPERTY</span>
                  <span className="mpf-spotlight-badge-green">{spotlightStatus}</span>
                </div>
              </div>

              <div className="mpf-spotlight-card__body">
                <div>
                  <div className="mpf-spotlight-card__eyebrow">FEATURED LAUNCH</div>
                  <h3 className="mpf-spotlight-card__title">{latestProject.projectName}</h3>
                  {spotlightLoc ? (
                    <p className="mpf-spotlight-card__loc">{spotlightLoc}</p>
                  ) : null}

                  <div className="mpf-spotlight-card__tiles">
                    <div className="mpf-spotlight-tile">
                      <div className="mpf-spotlight-tile__label">STATUS</div>
                      <div className="mpf-spotlight-tile__val">{spotlightStatus}</div>
                    </div>
                    <div className="mpf-spotlight-tile">
                      <div className="mpf-spotlight-tile__label">LOCATION</div>
                      <div className="mpf-spotlight-tile__val">
                        {[
                          latestProject.projectLocality || latestProject.location,
                          latestProject.cityName,
                        ]
                          .filter(Boolean)
                          .join(', ') || 'India'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mpf-spotlight-card__footer">
                  <div>
                    <div className="mpf-spotlight-price-label">STARTING PRICE</div>
                    <div className="mpf-spotlight-price-val">
                      <MpfPriceText price={spotlightPrice || 'On Request'} />
                    </div>
                  </div>

                  <button
                    type="button"
                    className="mpf-spotlight-cta"
                    onClick={() =>
                      setModalState({
                        type: 'property',
                        title: latestProject.projectName,
                        property: {
                          id: latestProject.id,
                          slugURL: latestProject.slugURL || latestProject.slugUrl,
                          title: latestProject.projectName,
                          projectName: latestProject.projectName,
                          builderName: latestProject.builderName,
                          cityName: latestProject.cityName,
                          location: spotlightLoc,
                          projectBannerImage: latestProject.projectBannerImage,
                          projectThumbnailImage: latestProject.projectThumbnailImage,
                        },
                      })
                    }
                  >
                    Enquiry
                  </button>
                </div>
              </div>
            </article>
          </div>
        </section>
      ) : null}

      <FaqsSection />

      <VaastuSection
        onOpenVideo={(video) => setModalState({ type: 'video', title: video.title, video })}
      />

      <SocialFeedSection
        onOpenVideo={(video) => setModalState({ type: 'video', title: video.title, video })}
      />
    </MpfSubpageShell>
  );
}
