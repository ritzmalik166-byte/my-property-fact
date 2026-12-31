'use client';

import { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import MpfSubpageShell from './MpfSubpageShell';
import MpfCalculatorHero from './MpfCalculatorHero';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateImageMaskReveal, animateSectionCards, animateStaggerElements } from '../../animations/scrollAnimations';
import { animateMaskedHeadline, animateParagraphStagger } from '../../animations/textAnimations';
import {
  calculateEligibility,
  formatINR,
  formatPercent,
  validateInputs,
} from '@/app/(home)/home-loan-calculator/loanMath';

const HOW_IT_WORKS_STEPS = [
  {
    id: '01',
    title: 'Enter Details',
    text: 'Fill in your income, EMI, tenure and other details.',
  },
  {
    id: '02',
    title: 'Calculate',
    text: 'Click on the calculate button.',
  },
  {
    id: '03',
    title: 'View Eligibility',
    text: 'Get your estimated loan amount and EMI.',
  },
  {
    id: '04',
    title: 'Apply for Loan',
    text: 'Choose your preferred project and apply online.',
  },
];

const HERO_BADGES = {
  topLeft: '/figma-implementation/assets/calculators/hero-home.svg',
  bottomLeft: '/figma-implementation/assets/calculators/hero-shield.svg',
  topRight: '/figma-implementation/assets/calculators/hero-percent.svg',
  bottomRight: '/figma-implementation/assets/calculators/hero-wallet.svg',
};

const DEFAULT_HOME_LOAN_FORM = {
  monthlyIncome: '120000',
  existingEmi: '10000',
  tenureYears: '20',
  interestRate: '8.5',
  employmentType: 'salaried',
  age: '32',
};

export default function MpfHomeLoanCalculatorClient({ directoryRows }) {
  const [form, setForm] = useState(DEFAULT_HOME_LOAN_FORM);
  const [error, setError] = useState('');
  const [modalState, setModalState] = useState(null);
  const readoutRef = useRef(null);

  const calcMainRef = useScrollAnimation((el) => {
    animateSectionCards(el, '.mpf-calc-workbench', 0, { y: 36, duration: 0.78, immediate: true });
    animateMaskedHeadline(el, '.mpf-hl-how__heading, .mpf-hl-cta-banner__title');
    animateParagraphStagger(el, '.mpf-hl-how__sub, .mpf-hl-cta-banner__sub');
    animateStaggerElements(el, '.mpf-hl-step', { y: 22, stagger: 0.08, duration: 0.78 });
    animateSectionCards(el, '.mpf-calc-note, .mpf-hl-cta-banner', 0.06);
    animateImageMaskReveal(el, '.mpf-hl-cta-banner__bg', { direction: 'left', scale: 1.08, duration: 1.0 });
  }, []);

  const handleReset = () => {
    setForm(DEFAULT_HOME_LOAN_FORM);
    setError('');
  };

  const liveValidationError = useMemo(() => validateInputs(form), [form]);

  const result = useMemo(() => {
    if (liveValidationError) return null;
    return calculateEligibility(form);
  }, [form, liveValidationError]);

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const msg = validateInputs(form);
    if (msg) {
      setError(msg);
      return;
    }
    setError('');
    if (
      readoutRef.current &&
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 1120px)').matches
    ) {
      readoutRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const principalPct = result
    ? Math.max(0, Math.min(100, Math.round(result.principalPercent)))
    : 0;
  const interestPct = result ? Math.max(0, 100 - principalPct) : 0;

  // SVG Donut ring circumference for r = 38 inside 96x96 viewBox
  const r = 38;
  const circumference = 2 * Math.PI * r;
  const principalDash = (principalPct / 100) * circumference;

  const displayError = error || liveValidationError;
  const employmentLabel =
    form.employmentType === 'salaried' ? 'Salaried' : 'Self Employed';

  return (
    <MpfSubpageShell modalState={modalState} onCloseModal={() => setModalState(null)} directoryRows={directoryRows}>
      <div className="mpf-calc-page">
        <MpfCalculatorHero
          breadcrumbs={[
            { label: 'Home', href: '/mpf' },
            { label: 'Loan Eligibility Calculator' },
          ]}
          title="Loan Eligibility Calculator"
          subtitle="Find out how much loan you may be eligible for based on your income and financial profile."
          badges={HERO_BADGES}
          onPostProperty={() => setModalState({ type: 'post', title: 'Post Your Property' })}
          onOpenContact={(title) => setModalState({ type: 'lead', title })}
          onOpenProfile={() => setModalState({ type: 'profile', title: 'Your Saved Shortlist' })}
        />

        <main ref={calcMainRef} className="mpf-calc-main">
          {/* 1. Interactive Loan Eligibility Workbench */}
          <section className="mpf-calc-workbench" aria-label="Loan eligibility calculator">
            <div className="mpf-calc-workbench__left">
              <header className="mpf-calc-workbench__head">
                <h2 className="mpf-calc-workbench__title">Calculate Your Loan Eligibility</h2>
                <p className="mpf-calc-workbench__subtitle">
                  Enter your details below to know how much loan you may be eligible for.
                </p>
              </header>

              <form className="mpf-hl-form" onSubmit={handleSubmit} noValidate>
                <div className="mpf-hl-form__row">
                  <label className="mpf-hl-field">
                    <span className="mpf-hl-field__label">Monthly Income (₹)</span>
                    <span className="mpf-hl-input-box">
                      <span className="mpf-hl-input-prefix">₹</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        max="100000000"
                        placeholder="120000"
                        className="mpf-hl-input"
                        value={form.monthlyIncome}
                        onChange={(e) => updateField('monthlyIncome', e.target.value)}
                      />
                    </span>
                  </label>

                  <label className="mpf-hl-field">
                    <span className="mpf-hl-field__label">Existing Monthly EMI (₹)</span>
                    <span className="mpf-hl-input-box">
                      <span className="mpf-hl-input-prefix">₹</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="0"
                        max="100000000"
                        placeholder="10000"
                        className="mpf-hl-input"
                        value={form.existingEmi}
                        onChange={(e) => updateField('existingEmi', e.target.value)}
                      />
                    </span>
                  </label>
                </div>

                <div className="mpf-hl-form__row">
                  <label className="mpf-hl-field">
                    <span className="mpf-hl-field__label">Loan Tenure (Years)</span>
                    <span className="mpf-hl-input-box">
                      <input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        max="30"
                        placeholder="20"
                        className="mpf-hl-input"
                        value={form.tenureYears}
                        onChange={(e) => updateField('tenureYears', e.target.value)}
                      />
                      <span className="mpf-hl-input-suffix">Years</span>
                    </span>
                  </label>

                  <label className="mpf-hl-field">
                    <span className="mpf-hl-field__label">Interest Rate (% p.a.)</span>
                    <span className="mpf-hl-input-box">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="1"
                        max="24"
                        step="0.05"
                        placeholder="8.5"
                        className="mpf-hl-input"
                        value={form.interestRate}
                        onChange={(e) => updateField('interestRate', e.target.value)}
                      />
                      <span className="mpf-hl-input-suffix">% p.a.</span>
                    </span>
                  </label>
                </div>

                <div className="mpf-hl-form__row">
                  <div className="mpf-hl-field">
                    <span className="mpf-hl-field__label" id="mpf-emp-type-label">
                      Employment Type
                    </span>
                    <div
                      className="mpf-hl-seg"
                      role="radiogroup"
                      aria-labelledby="mpf-emp-type-label"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={form.employmentType === 'salaried'}
                        className={`mpf-hl-seg__btn ${
                          form.employmentType === 'salaried' ? 'is-active' : ''
                        }`}
                        onClick={() => updateField('employmentType', 'salaried')}
                      >
                        Salaried
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={form.employmentType === 'self-employed'}
                        className={`mpf-hl-seg__btn ${
                          form.employmentType === 'self-employed' ? 'is-active' : ''
                        }`}
                        onClick={() => updateField('employmentType', 'self-employed')}
                      >
                        Self Employed
                      </button>
                    </div>
                  </div>

                  <label className="mpf-hl-field">
                    <span className="mpf-hl-field__label">Age (Years)</span>
                    <span className="mpf-hl-input-box">
                      <input
                        type="number"
                        inputMode="numeric"
                        min="18"
                        max="70"
                        placeholder="32"
                        className="mpf-hl-input"
                        value={form.age}
                        onChange={(e) => updateField('age', e.target.value)}
                      />
                      <span className="mpf-hl-input-suffix">Years</span>
                    </span>
                  </label>
                </div>

                {displayError ? (
                  <p className="mpf-calc-error" role="status">
                    {displayError}
                  </p>
                ) : null}

                <div className="mpf-hl-submit-row">
                  <button type="submit" className="mpf-hl-submit-btn">
                    <span>Calculate Eligibility</span>
                    <img
                      src="/figma-implementation/assets/calculators/arrow-right-white.svg"
                      alt=""
                      width={16}
                      height={16}
                    />
                  </button>
                  <button
                    type="button"
                    className="mpf-calc-reset-btn"
                    onClick={handleReset}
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
                  <span className="mpf-hl-live-hint">Updates automatically as you type.</span>
                </div>
              </form>
            </div>

            <aside
              ref={readoutRef}
              className="mpf-calc-workbench__right"
              aria-live="polite"
              aria-label="Estimated loan eligibility readout"
            >
              <div className="mpf-hl-summary-card">
                <div className="mpf-hl-summary-card__top">
                  <span className="mpf-hl-summary-card__kicker">YOU MAY BE ELIGIBLE FOR</span>
                  <span className="mpf-hl-summary-card__pill">{employmentLabel}</span>
                </div>
                <div className="mpf-hl-summary-card__amount">
                  {result
                    ? result.notEligible
                      ? '₹ —'
                      : formatINR(result.eligibleAmount)
                    : '₹ —'}
                </div>
                <p className="mpf-hl-summary-card__desc">
                  {result?.notEligible
                    ? 'Based on your current obligations, an additional loan may not be available.'
                    : result?.tenureCapped
                      ? `Tenure is capped at ${result.tenureYears} years for retirement age.`
                      : 'Estimated maximum home loan based on your income & obligations'}
                </p>
              </div>

              <div className="mpf-hl-donut-row">
                <div className="mpf-hl-donut-wrap">
                  <svg width={96} height={96} viewBox="0 0 96 96" aria-hidden="true">
                    <circle
                      cx="48"
                      cy="48"
                      r={r}
                      fill="none"
                      stroke="var(--mpf-gold)"
                      strokeWidth="12"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r={r}
                      fill="none"
                      stroke="var(--mpf-green)"
                      strokeWidth="12"
                      strokeDasharray={`${principalDash} ${circumference}`}
                      transform="rotate(-90 48 48)"
                      strokeLinecap="butt"
                    />
                  </svg>
                  <div className="mpf-hl-donut-center">
                    <span className="mpf-hl-donut-pct">{principalPct}%</span>
                    <span className="mpf-hl-donut-sub">PRINCIPAL</span>
                  </div>
                </div>

                <div className="mpf-hl-legend">
                  <div className="mpf-hl-legend__head">
                    <span className="mpf-hl-legend__head-title">EMI BREAKDOWN</span>
                    <span className="mpf-hl-legend__head-rate">{interestPct}% Interest</span>
                  </div>
                  <div className="mpf-hl-legend__items">
                    <div className="mpf-hl-legend__row">
                      <span className="mpf-hl-legend__label">
                        <span className="mpf-hl-legend__dot mpf-hl-legend__dot--principal" />
                        Principal Amount
                      </span>
                      <strong style={{ color: 'var(--mpf-green)' }}>{principalPct}%</strong>
                    </div>
                    <div className="mpf-hl-legend__row">
                      <span className="mpf-hl-legend__label">
                        <span className="mpf-hl-legend__dot mpf-hl-legend__dot--interest" />
                        Interest Amount
                      </span>
                      <strong style={{ color: 'var(--mpf-gold-deep)' }}>{interestPct}%</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mpf-hl-kv-list">
                <div className="mpf-hl-kv-row">
                  <span className="mpf-hl-kv-label">Estimated Monthly EMI</span>
                  <span className="mpf-hl-kv-val mpf-hl-kv-val--lg">
                    {result ? formatINR(result.monthlyEmi) : '—'}
                  </span>
                </div>
                <div className="mpf-hl-kv-row">
                  <span className="mpf-hl-kv-label">Interest Rate • Tenure</span>
                  <span className="mpf-hl-kv-val mpf-hl-kv-val--gold">
                    {result
                      ? `${formatPercent(result.interestRate)} p.a. • ${result.tenureYears} Years`
                      : `${formatPercent(form.interestRate)} p.a. • ${form.tenureYears} Years`}
                  </span>
                </div>
                <div className="mpf-hl-kv-row">
                  <span className="mpf-hl-kv-label">Total Interest Payable</span>
                  <span className="mpf-hl-kv-val mpf-hl-kv-val--gold">
                    {result ? formatINR(result.totalInterest) : '—'}
                  </span>
                </div>
                <div className="mpf-hl-kv-row">
                  <span className="mpf-hl-kv-label" style={{ fontWeight: 600, color: 'var(--mpf-green)' }}>
                    Total Amount Payable
                  </span>
                  <span className="mpf-hl-kv-val mpf-hl-kv-val--lg">
                    {result ? formatINR(result.totalPayable) : '—'}
                  </span>
                </div>
              </div>
            </aside>
          </section>

          {/* 2. How It Works + Important Note */}
          <section className="mpf-hl-how" aria-labelledby="mpf-hl-how-heading">
            <div>
              <div className="mpf-hl-how__title-row">
                <span className="mpf-hl-how__bar" aria-hidden="true" />
                <h2 id="mpf-hl-how-heading" className="mpf-hl-how__heading">
                  How It Works
                </h2>
              </div>
              <p className="mpf-hl-how__sub">
                Get your loan eligibility in just a few simple steps.
              </p>
            </div>

            <div className="mpf-hl-steps">
              {HOW_IT_WORKS_STEPS.map((step) => (
                <div key={step.id} className="mpf-hl-step">
                  <span className="mpf-hl-step__num">{step.id}</span>
                  <h3 className="mpf-hl-step__title">{step.title}</h3>
                  <p className="mpf-hl-step__text">{step.text}</p>
                </div>
              ))}
            </div>

            <aside className="mpf-calc-note" role="note">
              <strong>Important Note:</strong> The eligibility amount shown is indicative and may
              vary based on your credit profile, income, existing obligations and applicable
              lending policies.
            </aside>
          </section>

          {/* 3. Ready to Get Started CTA Banner */}
          <section className="mpf-hl-cta-banner" aria-labelledby="mpf-hl-cta-heading">
            <Image
              src="/figma-implementation/assets/calculators/cta-banner.png"
              alt=""
              aria-hidden="true"
              width={1280}
              height={714}
              sizes="(max-width: 1120px) 100vw, 1260px"
              loading="lazy"
              quality={75}
              className="mpf-hl-cta-banner__bg"
            />
            <div className="mpf-hl-cta-banner__overlay" aria-hidden="true" />

            <div className="mpf-hl-cta-banner__copy">
              <h2 id="mpf-hl-cta-heading" className="mpf-hl-cta-banner__title">
                Ready to get started?
              </h2>
              <p className="mpf-hl-cta-banner__sub">
                Take the next step towards your dream home with MPF.
              </p>
            </div>

            <Link href="/mpf/contact" className="mpf-hl-cta-banner__btn">
              <span>Apply for a Loan</span>
              <img
                src="/figma-implementation/assets/calculators/arrow-right-dark.svg"
                alt=""
                width={16}
                height={16}
              />
            </Link>
          </section>
        </main>
      </div>
    </MpfSubpageShell>
  );
}

