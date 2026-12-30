'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { toast } from 'react-toastify';
import Navbar from '../Navbar';
import Split from '../MpfSplit';
import MpfSubpageShell from './MpfSubpageShell';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { gsap, prefersReducedMotion } from '../../animations/mpfGsap';
import {
  animateFilterEntrance,
  animateSectionCards,
  animateStaggerElements,
} from '../../animations/scrollAnimations';
import {
  animateMaskedHeadline,
  animateParagraphStagger,
  animateSplitHeading,
} from '../../animations/textAnimations';
import { sanitizeHtml } from '@/app/_global_components/sanitize';
import '../../styles/mpf-privacy-join.css';

const FORM_BENEFITS = [
  'Fast-track review for relevant experience',
  'Transparent communication at every stage',
  'Opportunity to work on India’s leading proptech platform',
  'Growth paths across product, tech, content, and sales',
];

function getJobType(title) {
  const t = String(title || '').toLowerCase();
  if (t.includes('intern')) return 'Internship';
  return 'Full-Time';
}

function getDepartmentInfo(title) {
  const t = String(title || '').toLowerCase();
  if (t.includes('writer') || t.includes('editor') || t.includes('content')) {
    return {
      key: 'content',
      tabLabel: 'Content & Media',
      cardLabel: t.includes('writer') ? 'CONTENT & EDITORIAL' : 'CONTENT & MEDIA',
    };
  }
  if (
    t.includes('developer') ||
    t.includes('engineer') ||
    t.includes('react') ||
    t.includes('tech')
  ) {
    return {
      key: 'engineering',
      tabLabel: 'Engineering',
      cardLabel: 'ENGINEERING',
    };
  }
  if (t.includes('sales') || t.includes('business') || t.includes('partner')) {
    return {
      key: 'sales',
      tabLabel: 'Sales',
      cardLabel: 'SALES & PARTNERSHIPS',
    };
  }
  return {
    key: 'general',
    tabLabel: 'General',
    cardLabel: 'GENERAL',
  };
}

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractListItems(sectionHtml) {
  const items = [];
  const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let match = liRegex.exec(sectionHtml || '');
  while (match) {
    const clean = stripTags(match[1]);
    if (clean) items.push(clean);
    match = liRegex.exec(sectionHtml || '');
  }
  return items;
}

function parseJobLongDescription(html, shortDescription) {
  const raw = String(html || '');
  if (!raw.trim()) {
    return {
      overview: shortDescription || '',
      responsibilities: [],
      requirements: [],
      quote: '',
      experienceShort: '',
      experienceFull: '',
    };
  }

  const headerMatch = raw.match(/<header[^>]*>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>[\s\S]*?<\/header>/i);
  const respMatch = raw.match(/<section[^>]*aria-labelledby=["']responsibilities["'][^>]*>([\s\S]*?)<\/section>/i);
  const reqMatch = raw.match(/<section[^>]*aria-labelledby=["']requirements["'][^>]*>([\s\S]*?)<\/section>/i);
  const quoteMatch = raw.match(/<footer[^>]*>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>[\s\S]*?<\/footer>/i);

  const overview = headerMatch ? stripTags(headerMatch[1]) : stripTags(shortDescription);
  const responsibilities = respMatch ? extractListItems(respMatch[1]) : [];
  const requirements = reqMatch ? extractListItems(reqMatch[1]) : [];
  const quote = quoteMatch ? stripTags(quoteMatch[1]) : '';

  const expMatch = requirements.join(' ').match(/(\d+\s*[–-]\s*\d+\s*years?)/i);
  const expRaw = expMatch ? expMatch[1].replace(/\s+/g, ' ').trim() : '';
  const experienceFull = expRaw
    ? expRaw.replace(/years?/i, 'years exp')
    : '';
  const experienceShort = expRaw
    ? expRaw.replace(/years?/i, 'yrs')
    : '';

  return {
    overview,
    responsibilities,
    requirements,
    quote,
    experienceShort,
    experienceFull,
  };
}

export default function MpfJoinUsClient({
  jobsArr = [],
  directoryRows,
}) {
  const normalizedJobs = useMemo(
    () =>
      (Array.isArray(jobsArr) ? jobsArr : []).map((job, idx) => {
        const dept = getDepartmentInfo(job?.postName);
        const parsed = parseJobLongDescription(job?.longDescription, job?.shortDescription);
        return {
          ...job,
          orderStr: String(idx + 1).padStart(2, '0'),
          roleLabel: String(job?.postName || 'Open Position').trim(),
          jobType: getJobType(job?.postName),
          dept,
          parsed,
        };
      }),
    [jobsArr]
  );

  const [activeDept, setActiveDept] = useState('all');
  const [selectedJobId, setSelectedJobId] = useState(normalizedJobs[0]?.id ?? null);
  const [jobTitle, setJobTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [modalState, setModalState] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    emailId: '',
    phoneNumber: '',
    resume: null,
  });
  const [errors, setErrors] = useState({});

  const detailPanelRef = useRef(null);
  const roleListRef = useRef(null);
  const didMountDetailRef = useRef(false);
  const didMountFilterRef = useRef(false);

  const departmentTabs = useMemo(() => {
    const counts = new Map();
    const labels = new Map();
    normalizedJobs.forEach((job) => {
      counts.set(job.dept.key, (counts.get(job.dept.key) || 0) + 1);
      if (!labels.has(job.dept.key)) {
        labels.set(job.dept.key, job.dept.tabLabel);
      }
    });
    const list = [{ key: 'all', label: `All Roles (${normalizedJobs.length})` }];
    counts.forEach((cnt, key) => {
      list.push({ key, label: `${labels.get(key)} (${cnt})` });
    });
    return list;
  }, [normalizedJobs]);

  const filteredJobs = useMemo(() => {
    if (activeDept === 'all') return normalizedJobs;
    return normalizedJobs.filter((j) => j.dept.key === activeDept);
  }, [normalizedJobs, activeDept]);

  const activeJob = useMemo(() => {
    const match = filteredJobs.find((j) => j.id === selectedJobId);
    return match || filteredJobs[0] || null;
  }, [filteredJobs, selectedJobId]);

  const totalRoles = normalizedJobs.length;
  const totalOpenings = normalizedJobs.reduce((sum, job) => {
    const count = Number(job?.noOfVacencies);
    return sum + (Number.isFinite(count) && count > 0 ? count : 0);
  }, 0);

  // Page scroll animations
  const pageRef = useScrollAnimation((el) => {
    animateSplitHeading(el, '.mpf-join-hero__title .split-word', {
      immediate: true,
      duration: 0.82,
    });
    animateParagraphStagger(
      el,
      '.mpf-join-hero .mpf-sub-hero__breadcrumb, .mpf-join-hero__eyebrow, .mpf-join-hero__subtitle, .mpf-join-hero__actions',
      { y: 14, immediate: true, delay: 0.08, stagger: 0.06 }
    );
    animateStaggerElements(el, '.mpf-join-hero__float, .mpf-join-hero__sparkle', {
      y: 12,
      scale: 0.88,
      stagger: 0.07,
      duration: 0.65,
      immediate: true,
    });

    const introSec = el.querySelector('.mpf-join-intro');
    if (introSec) {
      animateMaskedHeadline(introSec, '.mpf-join-section-title');
      animateParagraphStagger(introSec, '.mpf-join-intro__text', { y: 16, duration: 0.72 });
    }

    const openingsSec = el.querySelector('.mpf-join-openings');
    if (openingsSec) {
      animateMaskedHeadline(openingsSec, '.mpf-join-section-title');
      animateParagraphStagger(openingsSec, '.mpf-join-openings__sub, .mpf-join-openings__count-pill');
      animateStaggerElements(openingsSec, '.mpf-join-tab', { y: 12, stagger: 0.04, duration: 0.55 });
      animateStaggerElements(openingsSec, '.mpf-join-role-card', {
        y: 18,
        stagger: 0.06,
        duration: 0.68,
      });
      animateSectionCards(openingsSec, '.mpf-join-detail', 0, { y: 24, duration: 0.78 });
    }

    const applySec = el.querySelector('.mpf-join-apply');
    if (applySec) {
      animateSectionCards(applySec, '.mpf-join-promise-card, .mpf-join-form-card', 0.08, {
        y: 26,
        duration: 0.8,
      });
      animateStaggerElements(applySec, '.mpf-join-promise-list li', {
        y: 14,
        stagger: 0.05,
        duration: 0.62,
      });
    }
  }, []);

  // Re-animate role list cards when department filter changes
  useEffect(() => {
    if (!didMountFilterRef.current) {
      didMountFilterRef.current = true;
      return;
    }
    if (roleListRef.current) {
      animateFilterEntrance(roleListRef.current, '.mpf-join-role-card', {
        y: 16,
        duration: 0.5,
      });
    }
  }, [activeDept]);

  // Smooth detail transition when selected role changes
  useEffect(() => {
    if (!didMountDetailRef.current) {
      didMountDetailRef.current = true;
      return;
    }
    if (!detailPanelRef.current || prefersReducedMotion()) return;
    const animTargets = detailPanelRef.current.querySelectorAll('.mpf-join-detail__anim');
    if (!animTargets.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        animTargets,
        { y: 14, opacity: 0, willChange: 'transform, opacity' },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.04,
          ease: 'power3.out',
          clearProps: 'transform,opacity,willChange',
        }
      );
    }, detailPanelRef);

    return () => ctx.revert();
  }, [activeJob?.id]);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectDept = (key) => {
    setActiveDept(key);
    const nextList =
      key === 'all' ? normalizedJobs : normalizedJobs.filter((j) => j.dept.key === key);
    if (nextList.length && !nextList.some((j) => j.id === selectedJobId)) {
      setSelectedJobId(nextList[0].id);
    }
  };

  const handleApplyForRole = (roleTitle) => {
    setJobTitle(roleTitle);
    setErrors({});
    setSubmitStatus(null);
    scrollToSection('career-form');
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      const file = files[0] || null;
      if (file && file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          resume: 'File exceeds the 5 MB size limit.',
        }));
        return;
      }
      setFormData((prev) => ({ ...prev, [name]: file }));
      setErrors((prev) => ({ ...prev, resume: '' }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!formData.firstName.trim()) tempErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) tempErrors.lastName = 'Last name is required';
    if (!formData.emailId.trim()) {
      tempErrors.emailId = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.emailId)) {
      tempErrors.emailId = 'Enter a valid email';
    }
    if (!formData.phoneNumber.trim()) tempErrors.phoneNumber = 'Phone number is required';
    if (!formData.resume) tempErrors.resume = 'Please upload your resume';
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus(null);
    if (!validate()) return;

    const payload = new FormData();
    payload.append('firstName', formData.firstName);
    payload.append('lastName', formData.lastName);
    payload.append('emailId', formData.emailId);
    payload.append('phoneNumber', formData.phoneNumber);
    payload.append('resume', formData.resume);

    setSubmitting(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}career`,
        payload,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      if (response.data?.isSuccess === 1) {
        const okMsg = response?.data?.message || 'Application submitted successfully!';
        toast.success(okMsg);
        setSubmitStatus({ tone: 'success', text: okMsg });
        setFormData({
          firstName: '',
          lastName: '',
          emailId: '',
          phoneNumber: '',
          resume: null,
        });
        setJobTitle('');
        setErrors({});
      } else {
        const errMsg = response?.data?.message || 'Something went wrong!';
        toast.error(errMsg);
        setSubmitStatus({ tone: 'error', text: errMsg });
      }
    } catch (error) {
      const backendErrors = error?.response?.data || {};
      if (backendErrors && typeof backendErrors === 'object') {
        setErrors((prev) => ({ ...prev, ...backendErrors }));
      }
      const errMsg = error?.response?.data?.message || 'Something went wrong!';
      toast.error(errMsg);
      setSubmitStatus({ tone: 'error', text: errMsg });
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
      <div ref={pageRef} className="mpf-join-page">
        {/* Hero Section */}
        <section className="mpf-join-hero" aria-label="Join Us header">
          <div className="mpf-join-hero__ambient" aria-hidden="true">
            <div className="mpf-join-hero__radial" />
            <div className="mpf-join-hero__blur" />
          </div>

          <div className="mpf-sub-hero__nav">
            <Navbar
              onPostProperty={() => setModalState({ type: 'post', title: 'Post Your Property' })}
              onOpenContact={(title) => setModalState({ type: 'lead', title })}
              onOpenProfile={() => setModalState({ type: 'profile', title: 'Your Saved Shortlist' })}
            />
          </div>

          <div className="mpf-join-hero__inner">
            <div className="mpf-join-hero__float mpf-join-hero__float--tl" aria-hidden="true">
              <img
                src="/figma-implementation/assets/pages/join-hero-briefcase.svg"
                alt=""
                width={20}
                height={20}
              />
            </div>
            <div className="mpf-join-hero__float mpf-join-hero__float--bl" aria-hidden="true">
              <img
                src="/figma-implementation/assets/pages/join-hero-spark.svg"
                alt=""
                width={16}
                height={16}
              />
            </div>
            <div className="mpf-join-hero__float mpf-join-hero__float--tr" aria-hidden="true">
              <img
                src="/figma-implementation/assets/pages/join-hero-code.svg"
                alt=""
                width={20}
                height={20}
              />
            </div>
            <div className="mpf-join-hero__float mpf-join-hero__float--br" aria-hidden="true">
              <img
                src="/figma-implementation/assets/pages/join-hero-users.svg"
                alt=""
                width={20}
                height={20}
              />
            </div>

            <div className="mpf-join-hero__sparkle mpf-join-hero__sparkle--left" aria-hidden="true">
              <img
                src="/figma-implementation/assets/calculators/sparkle-left.svg"
                alt=""
                width={24}
                height={24}
              />
            </div>
            <div className="mpf-join-hero__sparkle mpf-join-hero__sparkle--right" aria-hidden="true">
              <img
                src="/figma-implementation/assets/calculators/sparkle-right.svg"
                alt=""
                width={24}
                height={24}
              />
            </div>

            <nav className="mpf-sub-hero__breadcrumb" aria-label="Breadcrumb">
              <Link href="/mpf">Home</Link>
              <span className="mpf-sub-hero__breadcrumb-sep" aria-hidden="true">
                &gt;
              </span>
              <span className="mpf-sub-hero__breadcrumb-current">Join Our Team</span>
            </nav>

            <p className="mpf-join-hero__eyebrow">CAREER AT MY PROPERTY FACT</p>

            <Split
              as="h1"
              text="Build the Future of Real Estate Intelligence"
              by="words"
              className="mpf-join-hero__title"
            />

            <p className="mpf-join-hero__subtitle">
              Join a passionate team where technology, data, and creativity come together to help
              millions make smarter property decisions across India.
            </p>

            <div className="mpf-join-hero__actions">
              <button
                type="button"
                className="mpf-join-hero__btn-primary"
                onClick={() => scrollToSection('career-openings')}
              >
                <span>View Open Roles</span>
                <span className="mpf-join-hero__btn-circle" aria-hidden="true">
                  <img
                    src="/figma-implementation/assets/pages/join-arrow-down.svg"
                    alt=""
                    width={14}
                    height={14}
                  />
                </span>
              </button>

              <button
                type="button"
                className="mpf-join-hero__btn-ghost"
                onClick={() => scrollToSection('career-form')}
              >
                <span>Apply Now</span>
                <img
                  src="/figma-implementation/assets/pages/join-arrow-right-white.svg"
                  alt=""
                  width={16}
                  height={16}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Intro Section */}
        <section className="mpf-join-intro" aria-label="Career introduction">
          <div className="mpf-join-container">
            <div className="mpf-join-intro__grid">
              <h2 className="mpf-join-section-title">Your Next Career Move Starts Here</h2>
              <p className="mpf-join-intro__text">
                At My Property Fact, we&apos;re building the future of real estate intelligence with
                innovation, creativity, and data-driven insights. Join a team where your skills fuel
                meaningful projects, growth opportunities, and lasting impact.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Master-Detail Open Roles Explorer */}
        <section
          id="career-openings"
          className="mpf-join-openings"
          aria-labelledby="mpf-join-openings-title"
        >
          <div className="mpf-join-container" style={{ display: 'flex', flexDirection: 'column', gap: '28px', width: '100%' }}>
            <div className="mpf-join-openings__head">
              <h2 id="mpf-join-openings-title" className="mpf-join-section-title">
                Current Openings
              </h2>
              <div className="mpf-join-openings__sub-row">
                <p className="mpf-join-openings__sub">
                  Explore roles across technology, content, and sales, and apply directly from this
                  page.
                </p>
                {totalRoles > 0 ? (
                  <span className="mpf-join-openings__count-pill">
                    {totalRoles} {totalRoles === 1 ? 'role' : 'roles'}
                    {totalOpenings > 0
                      ? ` · ${totalOpenings} ${totalOpenings === 1 ? 'opening' : 'openings'}`
                      : ' available'}
                  </span>
                ) : null}
              </div>
            </div>

            {totalRoles > 0 ? (
              <>
                {/* Department Filter Bar */}
                <div className="mpf-join-filter-bar">
                  <div className="mpf-join-tabs" role="tablist" aria-label="Filter roles by department">
                    {departmentTabs.map((tab) => {
                      const isActive = activeDept === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`mpf-join-tab ${isActive ? 'is-active' : ''}`}
                          onClick={() => handleSelectDept(tab.key)}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="mpf-join-clear-btn"
                    onClick={() => handleSelectDept('all')}
                  >
                    Clear Filters
                  </button>
                </div>

                {/* Master-Detail Grid */}
                <div className="mpf-join-master-detail">
                  {/* Left Scrollable Role Selector List */}
                  <div className="mpf-join-role-list-wrap">
                    <div
                      ref={roleListRef}
                      className="mpf-join-role-list"
                      role="listbox"
                      aria-label="Available roles"
                    >
                      {filteredJobs.map((job) => {
                        const isSelected = activeJob?.id === job.id;
                        const openingsText =
                          job.noOfVacencies > 0
                            ? `${job.noOfVacencies} ${job.noOfVacencies === 1 ? 'opening' : 'openings'}`
                            : 'Open';
                        const metaParts = [
                          job.jobType,
                          job.location,
                          job.parsed.experienceShort,
                        ].filter(Boolean);

                        return (
                          <button
                            key={job.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            className={`mpf-join-role-card ${isSelected ? 'is-active' : ''}`}
                            onClick={() => setSelectedJobId(job.id)}
                          >
                            <div className="mpf-join-role-card__top">
                              <span className="mpf-join-role-card__dept">
                                {job.orderStr} · {job.dept.cardLabel}
                              </span>
                              <span className="mpf-join-role-card__badge">{openingsText}</span>
                            </div>
                            <h3 className="mpf-join-role-card__title">{job.roleLabel}</h3>
                            <div className="mpf-join-role-card__meta">
                              {metaParts.join(' · ')}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Active Role Detail Panel */}
                  {activeJob ? (
                    <article ref={detailPanelRef} className="mpf-join-detail" aria-live="polite">
                      <div className="mpf-join-detail__head mpf-join-detail__anim">
                        <div>
                          <div className="mpf-join-detail__pills">
                            <span className="mpf-join-pill mpf-join-pill--green">
                              {activeJob.dept.tabLabel}
                            </span>
                            <span className="mpf-join-pill">{activeJob.jobType}</span>
                            {activeJob.location ? (
                              <span className="mpf-join-pill">{activeJob.location}</span>
                            ) : null}
                            {activeJob.parsed.experienceFull ? (
                              <span className="mpf-join-pill mpf-join-pill--gold">
                                {activeJob.parsed.experienceFull}
                              </span>
                            ) : null}
                          </div>

                          <h3 className="mpf-join-detail__title">{activeJob.roleLabel}</h3>
                          {activeJob.noOfVacencies > 0 ? (
                            <p className="mpf-join-detail__openings">
                              {activeJob.noOfVacencies}{' '}
                              {activeJob.noOfVacencies === 1 ? 'open position' : 'open positions'}{' '}
                              available{activeJob.location ? ` in ${activeJob.location}` : ''}
                            </p>
                          ) : null}
                        </div>

                        <button
                          type="button"
                          className="mpf-join-detail__apply-btn"
                          onClick={() => handleApplyForRole(activeJob.roleLabel)}
                        >
                          <span>Apply for this role</span>
                          <span className="mpf-join-detail__apply-circle" aria-hidden="true">
                            <img
                              src="/figma-implementation/assets/pages/join-arrow-right-dark.svg"
                              alt=""
                              width={14}
                              height={14}
                            />
                          </span>
                        </button>
                      </div>

                      {activeJob.parsed.responsibilities.length === 0 &&
                      activeJob.parsed.requirements.length === 0 &&
                      activeJob.longDescription ? (
                        <div
                          className="mpf-join-detail__block mpf-join-detail__anim"
                          dangerouslySetInnerHTML={{
                            __html: sanitizeHtml(activeJob.longDescription),
                          }}
                        />
                      ) : (
                        <>
                          {activeJob.parsed.overview ? (
                            <div className="mpf-join-detail__block mpf-join-detail__anim">
                              <h4 className="mpf-join-detail__kicker">JOB DESCRIPTION</h4>
                              <p className="mpf-join-detail__desc">{activeJob.parsed.overview}</p>
                            </div>
                          ) : null}

                          {activeJob.parsed.responsibilities.length > 0 ? (
                            <div className="mpf-join-detail__block mpf-join-detail__anim">
                              <h4 className="mpf-join-detail__sec-title">
                                <span className="mpf-join-detail__gold-dot" aria-hidden="true" />
                                <span>KEY RESPONSIBILITIES</span>
                              </h4>
                              <ul className="mpf-join-detail__list">
                                {activeJob.parsed.responsibilities.map((item, rIdx) => (
                                  <li key={rIdx}>
                                    <span className="mpf-join-detail__bullet" aria-hidden="true" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}

                          {activeJob.parsed.requirements.length > 0 ? (
                            <div className="mpf-join-detail__block mpf-join-detail__anim">
                              <h4 className="mpf-join-detail__sec-title">
                                <span className="mpf-join-detail__gold-dot" aria-hidden="true" />
                                <span>REQUIREMENTS &amp; SKILLS</span>
                              </h4>
                              <ul className="mpf-join-detail__list">
                                {activeJob.parsed.requirements.map((item, qIdx) => (
                                  <li key={qIdx}>
                                    <span className="mpf-join-detail__bullet" aria-hidden="true" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}

                          {activeJob.parsed.quote ? (
                            <blockquote className="mpf-join-detail__quote mpf-join-detail__anim">
                              &ldquo;{activeJob.parsed.quote}&rdquo;
                            </blockquote>
                          ) : null}
                        </>
                      )}
                    </article>
                  ) : null}
                </div>
              </>
            ) : (
              <div className="mpf-join-detail" style={{ textAlign: 'center' }}>
                <h3 className="mpf-join-detail__title" style={{ marginTop: 0 }}>
                  No open positions right now
                </h3>
                <p className="mpf-join-detail__desc">
                  We&apos;re not actively hiring at the moment, but you can still send us your resume
                  for future opportunities.
                </p>
                <div style={{ marginTop: 20 }}>
                  <button
                    type="button"
                    className="mpf-join-detail__apply-btn"
                    onClick={() => scrollToSection('career-form')}
                  >
                    <span>Submit General Application</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Bottom Application Band */}
        <section id="career-form" className="mpf-join-apply" aria-label="Career application form">
          <div className="mpf-join-container">
            <div className="mpf-join-apply__grid">
              {/* Left Promise Card */}
              <aside className="mpf-join-promise-card">
                <div>
                  <h2 className="mpf-join-promise-card__title">Ready to Join Us?</h2>
                  <p className="mpf-join-promise-card__sub">
                    Take the next step in your career with a team that values growth, passion, and
                    performance. Fill in your details and we&apos;ll get back to you.
                  </p>

                  <ul className="mpf-join-promise-list">
                    {FORM_BENEFITS.map((item) => (
                      <li key={item}>
                        <span className="mpf-join-promise-check" aria-hidden="true">
                          <img
                            src="/figma-implementation/assets/pages/join-check-dark.svg"
                            alt=""
                            width={14}
                            height={14}
                          />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mpf-join-promise-office">
                  <span className="mpf-join-promise-office__label">OFFICE LOCATION</span>
                  <p className="mpf-join-promise-office__addr">
                    7th Floor, Tower A2, Corporate Park, Sector 142, Noida 201305, Uttar Pradesh,
                    India
                  </p>
                  <p className="mpf-join-promise-office__mail">
                    Questions? Reach us at{' '}
                    <a href="mailto:social@mypropertyfact.com">social@mypropertyfact.com</a>
                  </p>
                </div>
              </aside>

              {/* Right Application Form Card */}
              <div className="mpf-join-form-card">
                <div className="mpf-join-form-card__head">
                  <div>
                    <h3 className="mpf-join-form-card__title">Application Form</h3>
                    <p className="mpf-join-form-card__sub">
                      All fields marked with <span>*</span> are required
                    </p>
                  </div>

                  <span className="mpf-join-hr-pill">
                    <span className="mpf-join-hr-dot" aria-hidden="true" />
                    Direct HR Review
                  </span>
                </div>

                {jobTitle ? (
                  <span className="mpf-join-applying-badge">Applying for: {jobTitle}</span>
                ) : null}

                <form className="mpf-join-form" onSubmit={handleSubmit} noValidate>
                  <div className="mpf-join-form__row">
                    <div className="mpf-join-field">
                      <label htmlFor="mpf-firstName" className="mpf-join-field__label">
                        First Name <span>*</span>
                      </label>
                      <input
                        id="mpf-firstName"
                        name="firstName"
                        type="text"
                        placeholder="Enter your first name"
                        value={formData.firstName}
                        onChange={handleChange}
                        className={`mpf-join-input ${errors.firstName ? 'is-invalid' : ''}`}
                      />
                      {errors.firstName ? <p className="mpf-join-error">{errors.firstName}</p> : null}
                    </div>

                    <div className="mpf-join-field">
                      <label htmlFor="mpf-lastName" className="mpf-join-field__label">
                        Last Name <span>*</span>
                      </label>
                      <input
                        id="mpf-lastName"
                        name="lastName"
                        type="text"
                        placeholder="Enter your last name"
                        value={formData.lastName}
                        onChange={handleChange}
                        className={`mpf-join-input ${errors.lastName ? 'is-invalid' : ''}`}
                      />
                      {errors.lastName ? <p className="mpf-join-error">{errors.lastName}</p> : null}
                    </div>
                  </div>

                  <div className="mpf-join-form__row">
                    <div className="mpf-join-field">
                      <label htmlFor="mpf-emailId" className="mpf-join-field__label">
                        Email <span>*</span>
                      </label>
                      <input
                        id="mpf-emailId"
                        name="emailId"
                        type="email"
                        placeholder="you@domain.com"
                        value={formData.emailId}
                        onChange={handleChange}
                        className={`mpf-join-input ${errors.emailId ? 'is-invalid' : ''}`}
                      />
                      {errors.emailId ? <p className="mpf-join-error">{errors.emailId}</p> : null}
                    </div>

                    <div className="mpf-join-field">
                      <label htmlFor="mpf-phoneNumber" className="mpf-join-field__label">
                        Phone Number <span>*</span>
                      </label>
                      <input
                        id="mpf-phoneNumber"
                        name="phoneNumber"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        className={`mpf-join-input ${errors.phoneNumber ? 'is-invalid' : ''}`}
                      />
                      {errors.phoneNumber ? (
                        <p className="mpf-join-error">{errors.phoneNumber}</p>
                      ) : null}
                    </div>
                  </div>

                  {normalizedJobs.length > 0 ? (
                    <div className="mpf-join-field">
                      <label htmlFor="mpf-roleSelect" className="mpf-join-field__label">
                        Role
                      </label>
                      <select
                        id="mpf-roleSelect"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        className="mpf-join-select"
                      >
                        <option value="">Select a role (optional)</option>
                        {normalizedJobs.map((job) => (
                          <option key={job.id} value={job.roleLabel}>
                            {job.roleLabel}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  <div className="mpf-join-field">
                    <label htmlFor="mpf-resume" className="mpf-join-field__label">
                      Resume <span>*</span>
                    </label>
                    <label htmlFor="mpf-resume" className="mpf-join-upload-box">
                      <div className="mpf-join-upload-box__left">
                        <span className="mpf-join-upload-box__icon" aria-hidden="true">
                          <img
                            src="/figma-implementation/assets/pages/join-upload.svg"
                            alt=""
                            width={20}
                            height={20}
                          />
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div className="mpf-join-upload-box__title">
                            {formData.resume
                              ? formData.resume.name
                              : 'Upload resume (PDF, DOC, DOCX)'}
                          </div>
                          <div className="mpf-join-upload-box__hint">Max file size 5 MB</div>
                        </div>
                      </div>
                      <span className="mpf-join-upload-box__browse">Browse File</span>
                      <input
                        id="mpf-resume"
                        type="file"
                        name="resume"
                        accept=".pdf,.doc,.docx"
                        onChange={handleChange}
                      />
                    </label>
                    {errors.resume ? <p className="mpf-join-error">{errors.resume}</p> : null}
                  </div>

                  {submitStatus ? (
                    <p
                      className={`mpf-join-status-msg ${
                        submitStatus.tone === 'success' ? 'is-success' : 'is-error'
                      }`}
                      role="status"
                    >
                      {submitStatus.text}
                    </p>
                  ) : null}

                  <button type="submit" className="mpf-join-submit-btn" disabled={submitting}>
                    <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
                    <img
                      src="/figma-implementation/assets/pages/join-submit-arrow.svg"
                      alt=""
                      width={16}
                      height={16}
                    />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </div>
    </MpfSubpageShell>
  );
}
