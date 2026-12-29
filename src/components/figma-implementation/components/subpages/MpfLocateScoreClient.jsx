'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import Navbar from '../Navbar';
import MpfSubpageShell from './MpfSubpageShell';
import { getDisplayCityList } from '@/app/_global_components/cityAliasUtils';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { gsap } from '../../animations/mpfGsap';

const FRAMEWORK_PILLARS = [
  { code: 'L', title: 'Local Economy & Indicators', maxScore: 200, weightPct: 20 },
  { code: 'O', title: 'Ongoing / Future Projects', maxScore: 150, weightPct: 15 },
  { code: 'C', title: 'Connectivity & Commute', maxScore: 150, weightPct: 15 },
  { code: 'A', title: 'Amenities & Gentrification', maxScore: 150, weightPct: 15 },
  { code: 'T', title: 'Trends & Historical Data', maxScore: 150, weightPct: 15 },
  { code: 'E', title: 'Existing Supply vs Demand', maxScore: 200, weightPct: 20 },
];

const FALLBACK_CITY_LOCALITIES = [
  {
    city: 'Mumbai',
    locality: [
      { localityName: 'Andheri', localityId: '101' },
      { localityName: 'Borivali', localityId: '102' },
      { localityName: 'Malad', localityId: '103' },
    ],
  },
  {
    city: 'Noida',
    locality: [
      { localityName: 'Sector 18', localityId: '201' },
      { localityName: 'Sector 19', localityId: '202' },
      { localityName: 'Sector 21', localityId: '203' },
    ],
  },
  {
    city: 'Gurugram',
    locality: [
      { localityName: 'Sector 18', localityId: '301' },
      { localityName: 'Sector 19', localityId: '302' },
      { localityName: 'Sector 21', localityId: '303' },
    ],
  },
  {
    city: 'Pune',
    locality: [{ localityName: 'Sector 18', localityId: '401' }],
  },
  {
    city: 'Chennai',
    locality: [
      { localityName: 'Sector 18', localityId: '501' },
      { localityName: 'Sector 19', localityId: '402' },
      { localityName: 'Sector 21', localityId: '403' },
      { localityName: 'Sector 22', localityId: '404' },
      { localityName: 'Sector 23', localityId: '405' },
      { localityName: 'Sector 24', localityId: '406' },
      { localityName: 'Sector 25', localityId: '407' },
    ],
  },
  {
    city: 'Hyderabad',
    locality: [{ localityName: 'Sector 18', localityId: '601' }],
  },
  {
    city: 'faridabad',
    locality: [{ localityName: 'Sector 18', localityId: '701' }],
  },
];

function resolveLocateScoreApiBase() {
  const raw = String(process.env.NEXT_PUBLIC_LOCATE_SCORE_API_URL || '').trim();
  if (!raw || /-$/.test(raw)) {
    return 'https://location-intelligence1.onrender.com/';
  }
  return raw.endsWith('/') ? raw : `${raw}/`;
}

function scoreTierLabel(pct) {
  if (pct >= 75) return { label: 'Strong', tone: 'green' };
  if (pct >= 60) return { label: 'Moderate', tone: 'gold' };
  return { label: 'Selective', tone: 'gold' };
}

function CircularScoreRing({ percentage = 0, grade = '—' }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const safePct = Math.max(0, Math.min(100, Number(percentage) || 0));
  const strokeDashoffset = circumference - (safePct / 100) * circumference;

  return (
    <div className="mpf-locate-ring" role="img" aria-label={`Score ${safePct} percent, Grade ${grade}`}>
      <svg width="80" height="80" viewBox="0 0 80 80" className="mpf-locate-ring__svg">
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="#e7e2da"
          strokeWidth="6"
        />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={safePct >= 75 ? '#12382c' : '#ca930b'}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transform: 'rotate(-90deg)',
            transformOrigin: '40px 40px',
            transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
      <div className="mpf-locate-ring__center">
        <span className="mpf-locate-ring__grade">{grade}</span>
        <span className="mpf-locate-ring__pct">{safePct}%</span>
      </div>
    </div>
  );
}

export default function MpfLocateScoreClient({
  initialCities = [],
  directoryRows,
}) {
  const [allCities, setAllCities] = useState(initialCities);
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [allLocalities, setAllLocalities] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scoreResult, setScoreResult] = useState(null);
  const [scoreError, setScoreError] = useState(null);
  const [modalState, setModalState] = useState(null);

  const activeRequestIdRef = useRef(0);
  const resultsRef = useRef(null);

  const heroRef = useScrollAnimation((el) => {
    const heroItems = el.querySelectorAll('.mpf-locate-hero__anim');
    const heroFloats = el.querySelectorAll('.mpf-locate-hero__float');
    const toolCard = el.querySelector('.mpf-locate-workbench');

    if (heroItems.length) {
      gsap.fromTo(
        heroItems,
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

    if (heroFloats.length) {
      gsap.fromTo(
        heroFloats,
        { scale: 0.85, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    if (toolCard) {
      gsap.fromTo(
        toolCard,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          delay: 0.14,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }
  }, []);

  useEffect(() => {
    if (initialCities.length > 0) return undefined;
    let cancelled = false;
    const loadCities = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}city/all`);
        const cities = getDisplayCityList(response.data);
        const filtered =
          Array.isArray(cities) && cities.length > 0
            ? cities.filter((c) => c.localities?.length > 0)
            : [];
        if (!cancelled) setAllCities(filtered);
      } catch {
        // Keep current list on failure
      }
    };
    loadCities();
    return () => {
      cancelled = true;
    };
  }, [initialCities.length]);

  const fetchScore = async (cityName, localityName) => {
    const reqToken = activeRequestIdRef.current + 1;
    activeRequestIdRef.current = reqToken;

    setScoreError(null);
    setScoreResult(null);
    setIsSubmitting(true);

    try {
      const apiBase = resolveLocateScoreApiBase();
      const response = await axios.post(
        `${apiBase}api/input`,
        { city: cityName, sector: localityName }
      );
      if (reqToken !== activeRequestIdRef.current) return;

      if (response.status !== 200) {
        setScoreError(response.data?.message || 'Request failed');
        return;
      }

      const id = response.data?.id;
      if (!id) {
        setScoreError('No job ID received');
        return;
      }

      let resolved = false;
      for (let attempt = 0; attempt < 60; attempt++) {
        if (reqToken !== activeRequestIdRef.current) return;

        const scoreResponse = await axios.get(`${apiBase}api/reply/${id}`);
        if (reqToken !== activeRequestIdRef.current) return;

        if (scoreResponse.status !== 200) {
          setScoreError(scoreResponse.data?.message || 'Failed to fetch score');
          return;
        }

        const { status, result, error } = scoreResponse.data;
        if (status === 'done') {
          resolved = true;
          if (error) {
            setScoreError(error);
          } else if (result) {
            setScoreResult(result);
          }
          break;
        }

        await new Promise((r) => setTimeout(r, 1500));
      }

      if (!resolved && reqToken === activeRequestIdRef.current) {
        setScoreError('Score is taking longer than expected. Please try again.');
      }
    } catch (err) {
      if (reqToken === activeRequestIdRef.current) {
        setScoreError(err.response?.data?.message || err.message || 'Something went wrong');
      }
    } finally {
      if (reqToken === activeRequestIdRef.current) {
        setIsSubmitting(false);
      }
    }
  };

  useEffect(() => {
    if (!city || !locality) return;
    const matchedCity = allCities.find((c) => (c.slugURL || c.slugUrl) === city);
    const cityName = matchedCity ? matchedCity.cityName : city;
    fetchScore(cityName, locality);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, locality]);

  useEffect(() => {
    if (!scoreResult || !resultsRef.current) return;
    const cards = resultsRef.current.querySelectorAll('.mpf-locate-anim-reveal');
    if (cards.length) {
      gsap.fromTo(
        cards,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }
  }, [scoreResult]);

  const handleCityChange = async (slug) => {
    setCity(slug);
    setLocality('');
    setScoreResult(null);
    setScoreError(null);
    if (!slug) {
      setAllLocalities([]);
      return;
    }

    const localCity = allCities.find((c) => (c.slugURL || c.slugUrl) === slug);
    if (localCity?.localities?.length > 0) {
      setAllLocalities(localCity.localities);
    }

    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}city/get/${slug}`);
      if (response.status === 200) {
        const fetched = response.data?.localities ?? [];
        if (fetched.length > 0) {
          setAllLocalities(fetched);
        }
      }
    } catch {
      // Fallback already populated from localCity or FALLBACK_CITY_LOCALITIES
    }
  };

  const handleReset = () => {
    activeRequestIdRef.current += 1;
    setCity('');
    setLocality('');
    setAllLocalities([]);
    setIsSubmitting(false);
    setScoreResult(null);
    setScoreError(null);
  };

  const cityNameForScore = useMemo(() => {
    const found = allCities.find((c) => (c.slugURL || c.slugUrl) === city);
    return found?.cityName ?? city;
  }, [allCities, city]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!city || !locality) return;
    await fetchScore(cityNameForScore, locality);
  };

  const localityOptions = useMemo(() => {
    if (allLocalities.length > 0) return allLocalities;
    const fb = FALLBACK_CITY_LOCALITIES.find(
      (c) => c.city.toLowerCase() === String(city || '').toLowerCase()
    );
    return fb?.locality ?? [];
  }, [allLocalities, city]);

  const totalScore = Number(scoreResult?.summary?.totalScore ?? 0);
  const maxTotalScore = Number(scoreResult?.summary?.maxTotalScore ?? 1000) || 1000;
  const totalPercentage = scoreResult
    ? Math.round((totalScore / maxTotalScore) * 100)
    : 0;

  const categories = useMemo(
    () => (Array.isArray(scoreResult?.categories) ? scoreResult.categories : []),
    [scoreResult?.categories]
  );

  const recommendationItems = useMemo(() => {
    const rec = scoreResult?.recommendations;
    if (!rec) return [];
    const entries = [];
    if (Array.isArray(rec.microMarketStrategy) && rec.microMarketStrategy.length > 0) {
      entries.push({ label: 'MICRO-MARKET STRATEGY', items: rec.microMarketStrategy });
    }
    if (Array.isArray(rec.developerAndInfra) && rec.developerAndInfra.length > 0) {
      entries.push({ label: 'DEVELOPER & INFRASTRUCTURE', items: rec.developerAndInfra });
    }
    if (Array.isArray(rec.assetType) && rec.assetType.length > 0) {
      entries.push({ label: 'ASSET TYPE', items: rec.assetType });
    }
    return entries;
  }, [scoreResult?.recommendations]);

  return (
    <MpfSubpageShell
      modalState={modalState}
      onCloseModal={() => setModalState(null)}
      directoryRows={directoryRows}
    >
      <div ref={heroRef} className="mpf-locate-page">
        {/* Hero Header */}
        <section className="mpf-locate-hero" aria-label="LOCATE Score header">
          <div className="mpf-locate-hero__ambient" aria-hidden="true">
            <span className="mpf-locate-hero__glow mpf-locate-hero__glow--center" />
            <span className="mpf-locate-hero__glow mpf-locate-hero__glow--gold-top" />
            <span className="mpf-locate-hero__glow mpf-locate-hero__glow--gold-bottom" />
          </div>

          <div className="mpf-sub-hero__nav">
            <Navbar
              onPostProperty={() => setModalState({ type: 'post', title: 'Post Your Property' })}
              onOpenContact={(title) => setModalState({ type: 'lead', title })}
              onOpenProfile={() => setModalState({ type: 'profile', title: 'Your Saved Shortlist' })}
            />
          </div>

          <div className="mpf-locate-hero__inner">
            <div
              className="mpf-locate-hero__float mpf-locate-hero__float--tl"
              aria-hidden="true"
            >
              <img
                src="/figma-implementation/assets/pages/locate-hero-pin.svg"
                alt=""
                width={24}
                height={24}
              />
            </div>
            <div
              className="mpf-locate-hero__float mpf-locate-hero__float--bl"
              aria-hidden="true"
            >
              <img
                src="/figma-implementation/assets/pages/locate-hero-chart.svg"
                alt=""
                width={20}
                height={20}
              />
            </div>
            <div
              className="mpf-locate-hero__float mpf-locate-hero__float--tr"
              aria-hidden="true"
            >
              <img
                src="/figma-implementation/assets/pages/locate-hero-shield.svg"
                alt=""
                width={24}
                height={24}
              />
            </div>
            <div
              className="mpf-locate-hero__float mpf-locate-hero__float--br"
              aria-hidden="true"
            >
              <img
                src="/figma-implementation/assets/pages/locate-hero-trend.svg"
                alt=""
                width={20}
                height={20}
              />
            </div>

            <nav className="mpf-sub-hero__breadcrumb mpf-locate-hero__anim" aria-label="Breadcrumb">
              <Link href="/mpf">Home</Link>
              <span className="mpf-sub-hero__breadcrumb-sep" aria-hidden="true">
                &gt;
              </span>
              <span className="mpf-sub-hero__breadcrumb-current">LOCATE Score</span>
            </nav>

            <h1 className="mpf-locate-hero__title mpf-locate-hero__anim">
              LOCATE Score Analysis
            </h1>
            <p className="mpf-locate-hero__subtitle mpf-locate-hero__anim">
              The LOCATE Score is My Property Fact&apos;s proprietary 1000-point framework that
              evaluates any location using six critical factors. It helps buyers and investors
              compare cities and micro-markets objectively, understand long-term growth potential,
              and make smarter, data-driven real-estate decisions with clarity and confidence.
            </p>
          </div>
        </section>

        {/* Warm Stone Band: Overlapping Workbench Card + Detailed Factors Breakdown */}
        <section className="mpf-locate-stone-band">
          <div className="mpf-locate-container">
            <div className="mpf-locate-workbench">
              {/* Left 5 Cols: Search Form & Score Summary */}
              <div className="mpf-locate-workbench__left">
                <div className="mpf-locate-workbench__head">
                  <h2 className="mpf-locate-workbench__title">Get Your LOCATE Score</h2>
                  <p className="mpf-locate-workbench__sub">
                    Select a city and locality to evaluate its 1,000-point score.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="mpf-locate-form">
                  <div className="mpf-locate-form__selects">
                    <div className="mpf-locate-field">
                      <label htmlFor="mpf-locate-city" className="mpf-locate-field__label">
                        City
                      </label>
                      <div className="mpf-locate-select-wrap">
                        <select
                          id="mpf-locate-city"
                          className="mpf-locate-select"
                          value={city}
                          onChange={(e) => handleCityChange(e.target.value)}
                        >
                          <option value="">Select a City</option>
                          {allCities.map((c, idx) => {
                            const val = c.slugURL || c.slugUrl || c.cityName;
                            return (
                              <option key={`${val}-${idx}`} value={val}>
                                {c.cityName}
                              </option>
                            );
                          })}
                        </select>
                        <img
                          src="/figma-implementation/assets/pages/locate-select-chevron.svg"
                          alt=""
                          width={16}
                          height={16}
                          aria-hidden="true"
                          className="mpf-locate-select-icon"
                        />
                      </div>
                    </div>

                    <div className="mpf-locate-field">
                      <label htmlFor="mpf-locate-locality" className="mpf-locate-field__label">
                        Locality
                      </label>
                      <div className="mpf-locate-select-wrap">
                        <select
                          id="mpf-locate-locality"
                          className="mpf-locate-select"
                          value={locality}
                          disabled={!city}
                          onChange={(e) => setLocality(e.target.value)}
                        >
                          <option value="">Select a Locality</option>
                          {localityOptions.map((loc, idx) => (
                            <option
                              key={loc.localityName ? `${loc.localityName}-${idx}` : idx}
                              value={loc.localityName}
                            >
                              {loc.localityName}
                            </option>
                          ))}
                        </select>
                        <img
                          src="/figma-implementation/assets/pages/locate-select-chevron.svg"
                          alt=""
                          width={16}
                          height={16}
                          aria-hidden="true"
                          className="mpf-locate-select-icon"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mpf-locate-form__actions">
                    <button
                      type="submit"
                      className="mpf-locate-btn-primary"
                      disabled={isSubmitting || !city || !locality}
                    >
                      {isSubmitting ? 'Evaluating...' : 'Get Score'}
                    </button>

                    <button
                      type="button"
                      className="mpf-locate-btn-reset"
                      onClick={handleReset}
                      disabled={!city && !locality && !scoreResult && !scoreError}
                    >
                      <img
                        src="/figma-implementation/assets/pages/locate-reset.svg"
                        alt=""
                        width={16}
                        height={16}
                        aria-hidden="true"
                      />
                      <span>Reset</span>
                    </button>
                  </div>
                </form>

                {scoreError ? (
                  <div className="mpf-locate-error" role="alert">
                    {scoreError}
                  </div>
                ) : null}

                {/* Circular Score Result Card */}
                {isSubmitting ? (
                  <div className="mpf-locate-score-box mpf-locate-score-box--loading" aria-busy="true">
                    <div className="mpf-locate-skel-row">
                      <span className="mpf-locate-skel-pill" />
                      <span className="mpf-locate-skel-pill" />
                    </div>
                    <div className="mpf-locate-skel-gauge">
                      <span className="mpf-locate-skel-circle" />
                      <div className="mpf-locate-skel-stack">
                        <span className="mpf-locate-skel-line mpf-locate-skel-line--sm" />
                        <span className="mpf-locate-skel-line mpf-locate-skel-line--lg" />
                      </div>
                    </div>
                    <span className="mpf-locate-skel-line" />
                  </div>
                ) : scoreResult ? (
                  <div className="mpf-locate-score-box">
                    <div className="mpf-locate-score-box__badges">
                      <span className="mpf-locate-loc-pill">
                        {scoreResult.cityName} · {scoreResult.localityName || scoreResult.altName}
                      </span>
                      {scoreResult.summary?.grade ? (
                        <span className="mpf-locate-grade-pill">
                          Grade {scoreResult.summary.grade}
                          {scoreResult.summary.gradeLabel ? ` · ${scoreResult.summary.gradeLabel}` : ''}
                        </span>
                      ) : null}
                    </div>

                    <div className="mpf-locate-score-box__meter">
                      <CircularScoreRing
                        percentage={totalPercentage}
                        grade={scoreResult.summary?.grade || '—'}
                      />
                      <div className="mpf-locate-score-box__numbers">
                        <span className="mpf-locate-score-box__eyebrow">TOTAL LOCATE SCORE</span>
                        <div className="mpf-locate-score-box__val">
                          <strong>{totalScore}</strong>
                          <span>/ {maxTotalScore.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>

                    {scoreResult.focus ? (
                      <p className="mpf-locate-score-box__focus">{scoreResult.focus}</p>
                    ) : null}
                  </div>
                ) : (
                  <div className="mpf-locate-score-box mpf-locate-score-box--empty">
                    <div className="mpf-locate-score-box__badges">
                      <span className="mpf-locate-loc-pill">Ready to Analyze</span>
                      <span className="mpf-locate-grade-pill">1,000-Point Index</span>
                    </div>
                    <div className="mpf-locate-score-box__meter">
                      <CircularScoreRing percentage={0} grade="—" />
                      <div className="mpf-locate-score-box__numbers">
                        <span className="mpf-locate-score-box__eyebrow">TOTAL LOCATE SCORE</span>
                        <div className="mpf-locate-score-box__val">
                          <strong>—</strong>
                          <span>/ 1,000</span>
                        </div>
                      </div>
                    </div>
                    <p className="mpf-locate-score-box__focus">
                      Choose a city and locality above to compute real-time micro-market scores and
                      recommendations.
                    </p>
                  </div>
                )}
              </div>

              {/* Right 7 Cols: Category Scores & Distribution */}
              <div className="mpf-locate-workbench__right">
                <div className="mpf-locate-dist__head">
                  <h3 className="mpf-locate-dist__title">Category Scores &amp; Distribution</h3>
                  <p className="mpf-locate-dist__sub">
                    Weighted breakdown across all six pillars of the 1,000-point LOCATE framework.
                  </p>
                </div>

                {isSubmitting ? (
                  <div className="mpf-locate-dist__bars" aria-hidden="true">
                    {FRAMEWORK_PILLARS.map((pillar) => (
                      <div key={pillar.code} className="mpf-locate-bar-row">
                        <div className="mpf-locate-bar-row__top">
                          <span className="mpf-locate-bar-row__name">{pillar.title}</span>
                          <span className="mpf-locate-bar-row__score">... / {pillar.maxScore}</span>
                        </div>
                        <div className="mpf-locate-bar-track">
                          <div className="mpf-locate-bar-fill mpf-locate-bar-fill--pulse" style={{ width: '48%' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : categories.length > 0 ? (
                  <div className="mpf-locate-dist__bars">
                    {categories.map((cat, idx) => {
                      const score = Number(cat.score ?? 0);
                      const maxScore = Number(cat.maxScore ?? 150) || 150;
                      const pct = Math.max(0, Math.min(100, Math.round((score / maxScore) * 100)));
                      const tier = scoreTierLabel(pct);
                      return (
                        <div key={cat.code || idx} className="mpf-locate-bar-row">
                          <div className="mpf-locate-bar-row__top">
                            <span className="mpf-locate-bar-row__name">{cat.name}</span>
                            <span className="mpf-locate-bar-row__score">
                              {score} / {maxScore}
                            </span>
                          </div>
                          <div className="mpf-locate-bar-track">
                            <div
                              className={`mpf-locate-bar-fill is-${tier.tone}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mpf-locate-dist__bars">
                    {FRAMEWORK_PILLARS.map((pillar) => (
                      <div key={pillar.code} className="mpf-locate-bar-row">
                        <div className="mpf-locate-bar-row__top">
                          <span className="mpf-locate-bar-row__name">{pillar.title}</span>
                          <span className="mpf-locate-bar-row__score">
                            {pillar.weightPct}% · {pillar.maxScore} pts max
                          </span>
                        </div>
                        <div className="mpf-locate-bar-track">
                          <div
                            className="mpf-locate-bar-fill is-muted"
                            style={{ width: `${pillar.weightPct * 3.5}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mpf-locate-verdict-pill">
                  <span className="mpf-locate-verdict-pill__label">VERDICT:</span>
                  <span className="mpf-locate-verdict-pill__text">
                    {scoreResult?.summary?.headlineVerdict
                      ? scoreResult.summary.headlineVerdict
                      : 'Select any city and locality to view its live investment verdict and micro-market rating.'}
                  </span>
                </div>
              </div>
            </div>

            {/* Band 2: LOCATE Factors Breakdown */}
            <div className="mpf-locate-breakdown">
              <div className="mpf-locate-breakdown__head">
                <div className="mpf-locate-section-heading-row">
                  <span className="mpf-locate-gold-bar" aria-hidden="true" />
                  <h2 className="mpf-locate-section-title">LOCATE Factors Breakdown</h2>
                </div>
                <p className="mpf-locate-section-sub">
                  Detailed sub-factor analysis across all six pillars of the 1,000-point framework.
                </p>
              </div>

              {categories.length > 0 ? (
                <div ref={resultsRef} className="mpf-locate-pillars-list">
                  {categories.map((cat, idx) => {
                    const score = Number(cat.score ?? 0);
                    const maxScore = Number(cat.maxScore ?? 150) || 150;
                    const pct = Math.max(0, Math.min(100, Math.round((score / maxScore) * 100)));
                    const weightPct = Math.round((maxScore / maxTotalScore) * 100);
                    const tier = scoreTierLabel(pct);
                    const pillarNum = String(idx + 1).padStart(2, '0');

                    return (
                      <div key={cat.code || idx} className="mpf-locate-pillar-row mpf-locate-anim-reveal">
                        <div className="mpf-locate-pillar-summary">
                          <span className="mpf-locate-pillar-kicker">
                            PILLAR {pillarNum} · {weightPct}% WEIGHT
                          </span>
                          <h3 className="mpf-locate-pillar-name">{cat.name}</h3>
                          <div className="mpf-locate-pillar-score-row">
                            <div className="mpf-locate-pillar-pts">
                              <strong>{score}</strong>
                              <span>/ {maxScore}</span>
                            </div>
                            <span className={`mpf-locate-pillar-tier is-${tier.tone}`}>
                              {pct}% · {tier.label}
                            </span>
                          </div>
                          <div className="mpf-locate-pillar-bar">
                            <div
                              className={`mpf-locate-pillar-bar__fill is-${tier.tone}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <div className="mpf-locate-pillar-details">
                          {Array.isArray(cat.sections) && cat.sections.length > 0 ? (
                            cat.sections.map((sec, sIdx) => (
                              <div key={sIdx} className="mpf-locate-subfactor-row">
                                <h4 className="mpf-locate-subfactor-title">{sec.title}</h4>
                                <p className="mpf-locate-subfactor-body">{sec.body}</p>
                              </div>
                            ))
                          ) : (
                            <div className="mpf-locate-subfactor-row">
                              <h4 className="mpf-locate-subfactor-title">Assessment</h4>
                              <p className="mpf-locate-subfactor-body">
                                Evaluated under Pillar {pillarNum} ({weightPct}% weighting).
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mpf-locate-pillars-list mpf-locate-pillars-list--preview">
                  {FRAMEWORK_PILLARS.map((pillar, idx) => {
                    const pillarNum = String(idx + 1).padStart(2, '0');
                    return (
                      <div key={pillar.code} className="mpf-locate-pillar-row">
                        <div className="mpf-locate-pillar-summary">
                          <span className="mpf-locate-pillar-kicker">
                            PILLAR {pillarNum} · {pillar.weightPct}% WEIGHT
                          </span>
                          <h3 className="mpf-locate-pillar-name">{pillar.title}</h3>
                          <div className="mpf-locate-pillar-score-row">
                            <div className="mpf-locate-pillar-pts">
                              <strong>—</strong>
                              <span>/ {pillar.maxScore}</span>
                            </div>
                            <span className="mpf-locate-pillar-tier is-muted">Pending Selection</span>
                          </div>
                        </div>
                        <div className="mpf-locate-pillar-details">
                          <div className="mpf-locate-subfactor-row">
                            <h4 className="mpf-locate-subfactor-title">Awaiting Location Query</h4>
                            <p className="mpf-locate-subfactor-body">
                              Select a city and locality above to populate real sub-factor analysis for{' '}
                              {pillar.title}.
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Band 3: Strengths, Watch Outs, Recommendations & Nearby Landmarks */}
        {scoreResult ? (
          <section className="mpf-locate-analysis-band">
            <div className="mpf-locate-container">
              {(scoreResult.interpretation?.strengths?.length > 0 ||
                scoreResult.interpretation?.watchOuts?.length > 0) ? (
                <div className="mpf-locate-diagnostic-grid">
                  {scoreResult.interpretation?.strengths?.length > 0 ? (
                    <div className="mpf-locate-diag-card mpf-locate-diag-card--strengths">
                      <div className="mpf-locate-diag-card__head">
                        <span className="mpf-locate-diag-card__icon is-green" aria-hidden="true">
                          <img
                            src="/figma-implementation/assets/pages/locate-strength.svg"
                            alt=""
                            width={20}
                            height={20}
                          />
                        </span>
                        <h2>Strengths</h2>
                      </div>
                      <ul className="mpf-locate-diag-list is-green">
                        {scoreResult.interpretation.strengths.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {scoreResult.interpretation?.watchOuts?.length > 0 ? (
                    <div className="mpf-locate-diag-card mpf-locate-diag-card--watchouts">
                      <div className="mpf-locate-diag-card__head">
                        <span className="mpf-locate-diag-card__icon is-gold" aria-hidden="true">
                          <img
                            src="/figma-implementation/assets/pages/locate-watchout.svg"
                            alt=""
                            width={20}
                            height={20}
                          />
                        </span>
                        <h2>Watch Outs</h2>
                      </div>
                      <ul className="mpf-locate-diag-list is-gold">
                        {scoreResult.interpretation.watchOuts.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {(recommendationItems.length > 0 || scoreResult.verdictText) ? (
                <div className="mpf-locate-reco-card">
                  <div className="mpf-locate-reco-card__header">
                    <div className="mpf-locate-section-heading-row">
                      <span className="mpf-locate-gold-bar" aria-hidden="true" />
                      <h2 className="mpf-locate-section-title">
                        Recommendations &amp; Investment View
                      </h2>
                    </div>

                    {scoreResult.recommendations?.holdingHorizon ? (
                      <p className="mpf-locate-holding-horizon">
                        Holding Horizon:{' '}
                        <strong>{scoreResult.recommendations.holdingHorizon}</strong>
                      </p>
                    ) : null}
                  </div>

                  <div className="mpf-locate-reco-card__body">
                    <div className="mpf-locate-reco-card__left">
                      <h3 className="mpf-locate-reco-col-title">Recommendations</h3>
                      <div className="mpf-locate-reco-list">
                        {recommendationItems.map((group, idx) => (
                          <div key={group.label} className="mpf-locate-reco-item">
                            <span className="mpf-locate-reco-num">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <div className="mpf-locate-reco-item__copy">
                              <h4>{group.label}</h4>
                              {group.items.map((line, lIdx) => (
                                <p key={lIdx}>{line}</p>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {scoreResult.verdictText ? (
                      <div className="mpf-locate-reco-card__right">
                        <h3 className="mpf-locate-reco-col-title">Investment View</h3>
                        <p className="mpf-locate-investment-view">{scoreResult.verdictText}</p>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {scoreResult.nearbyLandmarks?.length > 0 ? (
                <div className="mpf-locate-landmarks-card">
                  <h3 className="mpf-locate-landmarks-card__title">Nearby Landmarks</h3>
                  <ul className="mpf-locate-landmarks-grid">
                    {scoreResult.nearbyLandmarks.map((item, idx) => (
                      <li key={idx} className="mpf-locate-landmark-item">
                        <span className="mpf-locate-landmark-item__name">{item.name}</span>
                        <span className="mpf-locate-landmark-item__meta">
                          {item.category} · {item.distanceKm} km
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>
    </MpfSubpageShell>
  );
}
