'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { toast } from 'react-toastify';
import Navbar from '../Navbar';
import MpfSubpageShell from './MpfSubpageShell';
import MpfFaqAccordionColumns from './MpfFaqAccordionColumns';
import { getBlogAuthorDisplayName } from '@/app/(home)/components/common/blogAuthor';
import { submitBlogEnquiryAction } from '@/app/(home)/blog/actions';
import { buildEnquirySubmitData } from '@/lib/leadTracker';
import LeadFormOtpStep from '@/components/LeadFormOtpStep';
import { useLeadOtp } from '@/hooks/useLeadOtp';
import { gateLeadFormOtp } from '@/lib/leadFormOtpGate';
import { leadFormOtpActiveClass } from '@/lib/leadFormOtpUi';
import {
  validateLeadEmail,
  validateLeadName,
  validateLeadPhone,
} from '@/lib/leadValidation';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { gsap } from '../../animations/mpfGsap';

function blogMediaUrl(imageFile) {
  if (!imageFile) return null;
  const trimmed = String(imageFile).trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const base = process.env.NEXT_PUBLIC_IMAGE_URL || '';
  return base ? `${base}blog/${trimmed}` : null;
}

function getAuthorInitials(name) {
  const parts = String(name || 'MP')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (parts[0] || 'MP').slice(0, 2).toUpperCase();
}

function formatRecentDate(value) {
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function MpfBlogDetailClient({
  blogDetail,
  safeBodyHtml = '',
  toc = [],
  faqItems = [],
  recentPosts = [],
  directoryRows,
}) {
  const pathname = usePathname();
  const [modalState, setModalState] = useState(null);
  const [activeTocId, setActiveTocId] = useState(toc[0]?.id || '');
  const [tocHoverOpen, setTocHoverOpen] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  // Enquiry state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [errors, setErrors] = useState({ name: '', email: '', phone: '' });
  const [validated, setValidated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const leadOtp = useLeadOtp(formData.phone);
  const formRef = useRef(null);
  const manualTocLockRef = useRef(false);
  const manualTocTimerRef = useRef(null);

  const pageAnimRef = useScrollAnimation((el) => {
    const heroCopy = el.querySelectorAll('.mpf-blog-detail-hero__anim');
    const featuredCard = el.querySelector('.mpf-blog-detail-featured');

    if (heroCopy.length) {
      gsap.fromTo(
        heroCopy,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    if (featuredCard) {
      gsap.fromTo(
        featuredCard,
        { y: 20, opacity: 0, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }
  }, [blogDetail?.slugUrl]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setShareUrl(window.location.href);
    }
  }, [pathname]);

  useEffect(() => {
    if (!toc.length || typeof window === 'undefined') return undefined;
    const els = toc.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (!els.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (manualTocLockRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveTocId(visible[0].target.id);
        }
      },
      { rootMargin: '-96px 0px -62% 0px', threshold: [0, 0.25, 0.5, 0.75] }
    );

    const onScroll = () => {
      if (manualTocLockRef.current) return;
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 48) {
        setActiveTocId(els[els.length - 1].id);
      }
    };

    els.forEach((node) => observer.observe(node));
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (manualTocTimerRef.current) {
        clearTimeout(manualTocTimerRef.current);
      }
    };
  }, [toc]);

  const scrollToHeading = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    manualTocLockRef.current = true;
    if (manualTocTimerRef.current) {
      clearTimeout(manualTocTimerRef.current);
    }
    manualTocTimerRef.current = setTimeout(() => {
      manualTocLockRef.current = false;
    }, 900);
    setActiveTocId(id);
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 96);
    window.scrollTo({ top, behavior: 'smooth' });
    if (typeof window.history?.replaceState === 'function') {
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  const blogTitle = String(blogDetail?.blogTitle || '').replace(/\u00A0/g, ' ').trim();
  const articleHeading = (
    blogDetail?.blogH1?.trim() ||
    blogDetail?.blogTitle ||
    ''
  )
    .replace(/\u00A0/g, ' ')
    .trim();
  const heroAlt = blogTitle
    ? `${blogTitle} — blog featured image on My Property Fact`
    : 'Blog featured image on My Property Fact';
  const featuredSrc = blogMediaUrl(blogDetail?.blogImage);
  const authorName = getBlogAuthorDisplayName(blogDetail, 'My Property Fact');
  const authorInitials = getAuthorInitials(authorName);
  const publishedLong = blogDetail?.createdAt
    ? new Date(blogDetail.createdAt).toLocaleDateString('en-US', {
        dateStyle: 'long',
      })
    : '';
  const publishedIso = blogDetail?.createdAt
    ? new Date(blogDetail.createdAt).toISOString()
    : undefined;

  const keywordsList = useMemo(
    () =>
      String(blogDetail?.blogKeywords || '')
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
    [blogDetail?.blogKeywords]
  );
  const visibleTags = showAllTags ? keywordsList : keywordsList.slice(0, 4);
  const hasMoreTags = keywordsList.length > 4;

  const encodedShare = encodeURIComponent(
    shareUrl || `https://mypropertyfact.in/mpf/blog/${blogDetail?.slugUrl || ''}`
  );
  const encodedTitle = encodeURIComponent(blogTitle || 'My Property Fact');

  const socialItems = [
    {
      id: 'fb',
      label: 'Share on Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedShare}`,
      icon: '/figma-implementation/assets/pages/blog-share-fb.svg',
    },
    {
      id: 'ig',
      label: 'My Property Fact on Instagram',
      href: 'https://www.instagram.com/my.property.fact/',
      icon: '/figma-implementation/assets/pages/blog-share-ig.svg',
    },
    {
      id: 'li',
      label: 'Share on LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedShare}&title=${encodedTitle}`,
      icon: '/figma-implementation/assets/pages/blog-share-li.svg',
    },
    {
      id: 'yt',
      label: 'My Property Fact on YouTube',
      href: 'https://www.youtube.com/@my.propertyfact/',
      icon: '/figma-implementation/assets/pages/blog-share-yt.svg',
    },
  ];

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFieldBlur = (e) => {
    const { name, value } = e.target;
    if (name === 'name' || name === 'email' || name === 'phone') {
      const err =
        name === 'name'
          ? validateLeadName(value)
          : name === 'email'
            ? validateLeadEmail(value)
            : validateLeadPhone(value);
      setErrors((prev) => ({ ...prev, [name]: err }));
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    const nameError = validateLeadName(formData.name);
    const emailError = validateLeadEmail(formData.email);
    const phoneError = validateLeadPhone(formData.phone);
    setErrors({ name: nameError, email: emailError, phone: phoneError });

    if (nameError || emailError || phoneError) {
      setValidated(true);
      toast.error(nameError || emailError || phoneError || 'Please fill all fields correctly!');
      return;
    }

    const otpGate = await gateLeadFormOtp(leadOtp, formData.phone);
    if (!otpGate.ok) {
      if (otpGate.tone === 'info') toast.info(otpGate.message);
      else toast.error(otpGate.message);
      return;
    }

    try {
      setSubmitting(true);
      const submitData = {
        ...formData,
        enquiryFrom: blogTitle,
        projectLink: (process.env.NEXT_PUBLIC_UI_URL || '') + pathname,
        pageName: 'Blog Page',
      };
      const payload = await buildEnquirySubmitData(submitData);
      const response = await submitBlogEnquiryAction(payload);
      if (response.ok) {
        if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
          window.gtag('event', 'generate_lead', { page_location: window.location.href });
        }
        setFormData({ name: '', email: '', phone: '', message: '' });
        setValidated(false);
        setErrors({ name: '', email: '', phone: '' });
        leadOtp.reset();
        toast.success('Enquiry sent successfully');
      } else {
        toast.error(response.message || 'Failed to send enquiry. Please try again.');
      }
    } catch (err) {
      toast.error(err?.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MpfSubpageShell
      modalState={modalState}
      onCloseModal={() => setModalState(null)}
      directoryRows={directoryRows}
    >
      <div ref={pageAnimRef} className="mpf-blog-detail-page">
        {/* Hero Header */}
        <section className="mpf-blog-detail-hero" aria-label="Blog article header">
          <div className="mpf-blog-detail-hero__bg" aria-hidden="true">
            <img
              src="/figma-implementation/assets/pages/blog-detail-hero.jpg"
              alt=""
              className="mpf-blog-detail-hero__bg-img"
            />
            <div className="mpf-blog-detail-hero__scrim" />
          </div>

          <div className="mpf-sub-hero__nav">
            <Navbar
              onPostProperty={() => setModalState({ type: 'post', title: 'Post Your Property' })}
              onOpenContact={(title) => setModalState({ type: 'lead', title })}
              onOpenProfile={() => setModalState({ type: 'profile', title: 'Your Saved Shortlist' })}
            />
          </div>

          <div className="mpf-blog-detail-hero__inner">
            <nav
              className="mpf-sub-hero__breadcrumb mpf-blog-detail-hero__anim"
              aria-label="Breadcrumb"
            >
              <Link href="/mpf">Home</Link>
              <span className="mpf-sub-hero__breadcrumb-sep" aria-hidden="true">
                &gt;
              </span>
              <Link href="/mpf/blog">Blog</Link>
              {blogTitle ? (
                <>
                  <span className="mpf-sub-hero__breadcrumb-sep" aria-hidden="true">
                    &gt;
                  </span>
                  <span className="mpf-sub-hero__breadcrumb-current">{blogTitle}</span>
                </>
              ) : null}
            </nav>

            <p className="mpf-blog-detail-hero__title mpf-blog-detail-hero__anim">
              Blog Detail
            </p>
          </div>
        </section>

        {/* Main 3-Column Editorial Reading Layout */}
        <section className="mpf-blog-detail-main">
          <div className="mpf-blog-detail-container">
            <div className="mpf-blog-detail-grid">
              {/* Left Column: Recent Blogs + Compact ToC */}
              <aside className="mpf-blog-detail-aside mpf-blog-detail-aside--left">
                <div className="mpf-blog-detail-sticky">
                  <div className="mpf-blog-detail-card">
                    <div className="mpf-blog-detail-card__head">
                      <h2 className="mpf-blog-detail-card__heading">Recent Blogs</h2>
                    </div>

                    <div className="mpf-blog-recent-list">
                      {recentPosts.length > 0 ? (
                        recentPosts.map((post) => {
                          const postHref = post.slugUrl ? `/mpf/blog/${post.slugUrl}` : '/mpf/blog';
                          const thumb = blogMediaUrl(post.blogImage) || '/static/no_image.png';
                          return (
                            <Link
                              key={post.slugUrl || post.id}
                              href={postHref}
                              className="mpf-blog-recent-item"
                            >
                              <div className="mpf-blog-recent-item__thumb">
                                <img
                                  src={thumb}
                                  alt={post.blogTitle || 'Recent blog'}
                                  loading="lazy"
                                  onError={(e) => {
                                    if (!e.currentTarget.dataset.fb) {
                                      e.currentTarget.dataset.fb = '1';
                                      e.currentTarget.src = '/static/no_image.png';
                                    }
                                  }}
                                />
                              </div>
                              <div className="mpf-blog-recent-item__copy">
                                <h3 className="mpf-blog-recent-item__title">{post.blogTitle}</h3>
                                {post.createdAt ? (
                                  <span className="mpf-blog-recent-item__date">
                                    {formatRecentDate(post.createdAt)}
                                  </span>
                                ) : null}
                              </div>
                            </Link>
                          );
                        })
                      ) : (
                        <p className="mpf-blog-detail-empty-note">No recent articles found.</p>
                      )}
                    </div>

                    <div
                      className="mpf-blog-detail-social-row"
                      role="navigation"
                      aria-label="Share or follow My Property Fact"
                    >
                      {socialItems.map((item) => (
                        <a
                          key={item.id}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={item.label}
                          title={item.label}
                          className="mpf-blog-detail-social-btn"
                        >
                          <img src={item.icon} alt="" width={16} height={16} />
                        </a>
                      ))}
                    </div>
                  </div>

                  {toc.length > 0 ? (
                    <div
                      className={`mpf-blog-toc-hover-wrap ${tocHoverOpen ? 'is-open' : ''}`}
                      onMouseEnter={() => setTocHoverOpen(true)}
                      onMouseLeave={() => setTocHoverOpen(false)}
                    >
                      <button
                        type="button"
                        className="mpf-blog-toc-hover-trigger"
                        aria-expanded={tocHoverOpen}
                        aria-controls="mpf-blog-toc-popover"
                        onClick={() => setTocHoverOpen((prev) => !prev)}
                      >
                        <span className="mpf-blog-toc-hover-trigger__copy">
                          <span className="mpf-blog-toc-hover-trigger__title">
                            Table of Contents
                          </span>
                          <span className="mpf-blog-toc-hover-trigger__meta">
                            Hover to jump across {toc.length}{' '}
                            {toc.length === 1 ? 'section' : 'sections'}
                          </span>
                        </span>
                        <img
                          src="/figma-implementation/assets/pages/blog-tags-chevron.svg"
                          alt=""
                          width={18}
                          height={18}
                          aria-hidden="true"
                          className="mpf-blog-toc-hover-trigger__chevron"
                        />
                      </button>

                      <nav
                        id="mpf-blog-toc-popover"
                        className="mpf-blog-toc-popover"
                        aria-label="Article table of contents"
                      >
                        <div className="mpf-blog-toc-popover__body">
                          <div className="mpf-blog-toc-sidebar__head">
                            <h3 className="mpf-blog-toc-sidebar__title">Table of Contents</h3>
                            <span className="mpf-blog-toc-inline__count">
                              {toc.length} {toc.length === 1 ? 'Section' : 'Sections'}
                            </span>
                          </div>
                          <ol className="mpf-blog-toc-sidebar__list">
                            {toc.map((item, idx) => (
                              <li key={`side-${item.id}`}>
                                <a
                                  href={`#${item.id}`}
                                  onClick={(e) => {
                                    scrollToHeading(e, item.id);
                                    setTocHoverOpen(false);
                                  }}
                                  className={`mpf-blog-toc-sidebar__link ${
                                    activeTocId === item.id ? 'is-active' : ''
                                  }`}
                                >
                                  {idx + 1}. {item.text}
                                </a>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </nav>
                    </div>
                  ) : null}
                </div>
              </aside>

              {/* Center Column: Editorial Article */}
              <article className="mpf-blog-detail-article">
                {featuredSrc ? (
                  <div className="mpf-blog-detail-featured">
                    <img
                      src={featuredSrc}
                      alt={heroAlt}
                      title={heroAlt}
                      width={1200}
                      height={675}
                      onError={(e) => {
                        if (!e.currentTarget.dataset.fb) {
                          e.currentTarget.dataset.fb = '1';
                          e.currentTarget.src = '/static/no_image.png';
                        }
                      }}
                    />
                  </div>
                ) : null}

                <header className="mpf-blog-detail-header">
                  <h1 className="mpf-blog-detail-h1">{articleHeading}</h1>
                  <div className="mpf-blog-detail-byline">
                    <span className="mpf-blog-detail-avatar" aria-hidden="true">
                      {authorInitials}
                    </span>
                    <div className="mpf-blog-detail-byline__meta">
                      <span className="mpf-blog-detail-byline__author">By {authorName}</span>
                      {publishedLong ? (
                        <>
                          <span className="mpf-blog-detail-byline__dot" aria-hidden="true">
                            ·
                          </span>
                          <time dateTime={publishedIso} className="mpf-blog-detail-byline__date">
                            {publishedLong}
                          </time>
                        </>
                      ) : null}
                    </div>
                  </div>
                </header>

                {toc.length > 0 ? (
                  <nav className="mpf-blog-toc-inline" aria-label="In-article table of contents">
                    <div className="mpf-blog-toc-inline__head">
                      <h2 className="mpf-blog-toc-inline__title">Table of Contents</h2>
                      <span className="mpf-blog-toc-inline__count">
                        {toc.length} {toc.length === 1 ? 'Section' : 'Sections'}
                      </span>
                    </div>
                    <ol className="mpf-blog-toc-inline__list">
                      {toc.map((item, idx) => (
                        <li key={`inline-${item.id}`}>
                          <a
                            href={`#${item.id}`}
                            onClick={(e) => scrollToHeading(e, item.id)}
                            className={`mpf-blog-toc-inline__link ${
                              activeTocId === item.id ? 'is-active' : ''
                            }`}
                          >
                            {idx + 1}. {item.text}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                ) : null}

                <div
                  className="mpf-blog-detail-prose"
                  dangerouslySetInnerHTML={{ __html: safeBodyHtml }}
                />
              </article>

              {/* Right Column: Get in Touch Form + Blog Tags */}
              <aside className="mpf-blog-detail-aside mpf-blog-detail-aside--right">
                <div className="mpf-blog-detail-sticky">
                  <div className="mpf-blog-detail-card">
                    <h2 className="mpf-blog-detail-form-title" id="mpf-blog-enquiry-heading">
                      Get in Touch
                    </h2>

                    <form
                      ref={formRef}
                      noValidate
                      onSubmit={handleEnquirySubmit}
                      aria-labelledby="mpf-blog-enquiry-heading"
                      className={`mpf-blog-detail-form ${leadFormOtpActiveClass(leadOtp)}`.trim()}
                    >
                      <div className="mpf-blog-detail-field">
                        <input
                          type="text"
                          name="name"
                          placeholder="Your name"
                          value={formData.name}
                          onChange={handleFieldChange}
                          onBlur={handleFieldBlur}
                          className={
                            errors.name || (validated && !formData.name.trim()) ? 'is-invalid' : ''
                          }
                          required
                          aria-label="Your name"
                        />
                        {errors.name || (validated && !formData.name.trim()) ? (
                          <span className="mpf-blog-detail-error">
                            {errors.name || 'Please enter your name.'}
                          </span>
                        ) : null}
                      </div>

                      <div className="mpf-blog-detail-field">
                        <input
                          type="email"
                          name="email"
                          placeholder="Your email"
                          value={formData.email}
                          onChange={handleFieldChange}
                          onBlur={handleFieldBlur}
                          className={
                            errors.email || (validated && !formData.email.trim()) ? 'is-invalid' : ''
                          }
                          required
                          aria-label="Your email"
                        />
                        {errors.email || (validated && !formData.email.trim()) ? (
                          <span className="mpf-blog-detail-error">
                            {errors.email || 'Please enter a valid email address.'}
                          </span>
                        ) : null}
                      </div>

                      <div className="mpf-blog-detail-field">
                        <input
                          type="tel"
                          name="phone"
                          placeholder="Your phone number"
                          value={formData.phone}
                          onChange={handleFieldChange}
                          onBlur={handleFieldBlur}
                          className={
                            errors.phone || (validated && !formData.phone.trim()) ? 'is-invalid' : ''
                          }
                          required
                          aria-label="Your phone number"
                        />
                        {errors.phone || (validated && !formData.phone.trim()) ? (
                          <span className="mpf-blog-detail-error">
                            {errors.phone || 'Please enter a valid phone number.'}
                          </span>
                        ) : null}
                      </div>

                      <div className="mpf-blog-detail-field">
                        <textarea
                          name="message"
                          rows={4}
                          placeholder="Write your message here..."
                          value={formData.message}
                          onChange={handleFieldChange}
                          aria-label="Your message"
                        />
                      </div>

                      <LeadFormOtpStep
                        phone={formData.phone}
                        leadOtp={leadOtp}
                        className="mpf-blog-detail-otp"
                        autoSubmitFormRef={formRef}
                      />

                      <button
                        type="submit"
                        className="mpf-blog-detail-submit"
                        disabled={submitting}
                      >
                        {submitting ? 'Submitting...' : 'Submit Enquiry'}
                      </button>
                    </form>
                  </div>

                  {keywordsList.length > 0 ? (
                    <div className="mpf-blog-detail-card">
                      <h3 className="mpf-blog-detail-tags-title">Blog Tags</h3>
                      <div className="mpf-blog-detail-tags-wrap">
                        {visibleTags.map((tag, idx) => (
                          <span key={`${tag}-${idx}`} className="mpf-blog-detail-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                      {hasMoreTags ? (
                        <button
                          type="button"
                          className="mpf-blog-detail-tags-more"
                          onClick={() => setShowAllTags((prev) => !prev)}
                        >
                          <span>{showAllTags ? 'Show less' : 'Read more'}</span>
                          <img
                            src="/figma-implementation/assets/pages/blog-tags-chevron.svg"
                            alt=""
                            width={16}
                            height={16}
                            className={showAllTags ? 'is-flipped' : ''}
                          />
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Article FAQs */}
        {faqItems.length > 0 ? (
          <section className="mpf-blog-detail-faqs" aria-labelledby="mpf-blog-faq-heading">
            <div className="mpf-blog-detail-container">
              <div className="mpf-blog-detail-faqs__head">
                <h2 id="mpf-blog-faq-heading" className="mpf-blog-detail-faqs__title">
                  Frequently Asked Questions
                </h2>
                <p className="mpf-blog-detail-faqs__sub">
                  Key answers related to this article and property buying guidance on My Property
                  Fact.
                </p>
              </div>
              <MpfFaqAccordionColumns items={faqItems} idPrefix="blog-detail-faq" />
            </div>
          </section>
        ) : null}
      </div>
    </MpfSubpageShell>
  );
}
