'use client';

import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import MpfSubpageShell from './MpfSubpageShell';
import MpfCalculatorHero from './MpfCalculatorHero';
import MpfFaqAccordionColumns from './MpfFaqAccordionColumns';
import MpfRangeSlider from '../MpfRangeSlider';
import { MpfModalWrapper } from '../MpfMotion';
import { EMI_CALCULATOR_FAQ_ITEMS } from '@/app/(home)/emi-calculator/emiCalculatorFaqItems';
import { sanitizeHtml } from '@/app/_global_components/sanitize';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards, animateStaggerElements } from '../../animations/scrollAnimations';
import { animateMaskedHeadline, animateParagraphStagger } from '../../animations/textAnimations';

const EMI_HERO_BADGES = {
  topLeft: '/figma-implementation/assets/calculators/emi-hero-calc.svg',
  bottomLeft: '/figma-implementation/assets/calculators/emi-hero-chart.svg',
  topRight: '/figma-implementation/assets/calculators/hero-percent.svg',
  bottomRight: '/figma-implementation/assets/calculators/emi-hero-schedule.svg',
};

const BREAKDOWN_CARDS = [
  {
    id: 1,
    title: 'Monthly EMI',
    description: 'the bite out of your salary each month',
    heading: 'Monthly EMI – What You Should Know',
    icon: '/figma-implementation/assets/calculators/breakdown-emi.svg',
    iconBg: 'rgba(var(--mpf-green-rgb), 0.1)',
    bullets: [
      'Keep your EMI within <strong>35% of your net monthly income</strong> to stay financially comfortable.',
      'A <strong>lower EMI isn’t always better</strong>. Longer tenures mean much higher total interest.',
      'Use EMI estimates to plan <strong>prepayments</strong>, which can reduce your loan term drastically.',
      'Always <strong>stress-test EMI</strong> by adding 1–1.5% to the interest rate. It prepares you for future hikes.',
      'EMI amounts help <strong>determine eligibility</strong> but never borrow more than you can breathe under.',
    ],
  },
  {
    id: 2,
    title: 'Total Interest Payable',
    description: 'what the bank earns from you',
    heading: 'Total Interest Payable – What You Should Know',
    icon: '/figma-implementation/assets/calculators/breakdown-interest.svg',
    iconBg: 'rgba(var(--mpf-gold-rgb), 0.14)',
    bullets: [
      'The longer your loan tenure, the more interest you pay. <strong>Even small tenure cuts can save lakhs.</strong>',
      '<strong>Prepaying early</strong> in the loan cycle reduces interest drastically due to the front-loaded structure.',
      'Avoid being lured by low EMI if it <strong>balloons your total interest burden</strong>.',
      'Use total interest figures to <strong>evaluate true loan cost</strong>, not just monthly affordability.',
      'Compare lenders beyond rates, <strong>processing fees, and reset clauses</strong> impact overall payout.',
    ],
  },
  {
    id: 3,
    title: 'Total Payout',
    description: "principal + interest over the loan's life",
    heading: 'Total Payout – What You Should Know',
    icon: '/figma-implementation/assets/calculators/breakdown-payout.svg',
    iconBg: 'rgba(var(--mpf-price-green-rgb), 0.12)',
    bullets: [
      '<strong>Total payout = principal + interest.</strong> It shows the real cost of your loan, not just EMI.',
      'A ₹50L loan over 20 years could mean a <strong>total payout of ₹90L+</strong>. Double-check before committing.',
      '<strong>Shorter tenures</strong> dramatically reduce total payout, even if EMIs are higher.',
      'Prepayments lower your total payout by cutting down <strong>future interest obligations</strong>.',
      'Always evaluate <strong>total payout vs. property appreciation</strong> to judge investment viability.',
    ],
  },
  {
    id: 4,
    title: 'Loan Term Visual',
    description: "how long you'll be in repayment mode",
    heading: 'Loan Term Visual – What You Should Know',
    icon: '/figma-implementation/assets/calculators/breakdown-term.svg',
    iconBg: 'rgba(var(--mpf-green-rgb), 0.1)',
    bullets: [
      'The visual shows how <strong>EMI components shift over time</strong>. Interest dominates early, principal later.',
      'Helps you identify <strong>ideal prepayment windows</strong>. Earlier = greater savings.',
      'See how reducing tenure affects your <strong>interest outgo and repayment timeline</strong> instantly.',
      'Use it to plan major life goals, know when your <strong>loan-free milestone</strong> is coming.',
      'Great tool to <strong>stress-test different scenarios</strong> before finalizing your loan structure.',
    ],
  },
];

const DO_ITEMS = [
  {
    lead: 'Keep EMI ≤35% of net monthly income',
    body: 'Leaves room for lifestyle costs, emergencies, and new goals.',
  },
  {
    lead: 'Choose the shortest tenure you can comfortably afford',
    body: 'Every extra year balloons total interest. A 20 year loan can cost 60–80% more interest than a 12 year loan.',
  },
  {
    lead: "Opt for fixed plus floating or pure floating only if you're ready for rate swings",
    body: 'Floating rates usually fall faster than they rise, but you must have buffer cash for upward cycles.',
  },
  {
    lead: 'Schedule an annual 5–10% principal pre payment',
    body: 'Even modest pre payments in early years knock years off the schedule and slash interest outgo.',
  },
  {
    lead: 'Build a 3 to 6 month EMI emergency fund',
    body: 'Protects your credit score (and peace of mind) during job changes or medical surprises.',
  },
];

const DONT_ITEMS = [
  {
    lead: "Don't chase the absolute maximum eligibility",
    body: 'that banks dangle; “stretching” today can feel suffocating tomorrow.',
  },
  {
    lead: "Don't be seduced by teaser rates",
    body: 'that jump sharply after 12–24 months—run the calculator with post teaser rates.',
  },
  {
    lead: "Don't ignore ancillary costs",
    body: "(registration, GST on under construction property, maintenance deposits). They're paid upfront, not financed.",
  },
  {
    lead: "Don't extend tenure only for a lower EMI",
    body: "while planning “I'll pre pay later.” If discipline slips, you'll bleed interest for decades.",
  },
  {
    lead: "Don't pick a lender solely on EMI;",
    body: 'compare processing fees, foreclosure charges, rate reset frequency, and customer service ratings.',
  },
];

const INTERPRETING_SCENARIOS = [
  {
    eyebrow: '01 — TIGHT EMI',
    title: 'If EMI feels tight consider a larger down payment or longer tenure (but note total interest jump).',
    points: [
      'Increase your down payment to reduce the loan amount and lower your monthly payments.',
      "Opt for a slightly longer tenure, but only if you're disciplined about future prepayments.",
      'Review all existing EMIs. Consolidate or close small debts to free up cash.',
      'Consider joint loans to boost eligibility and ease the burden.',
      'Delay purchase if needed. Financial comfort beats rushed ownership.',
    ],
  },
  {
    eyebrow: '02 — HIGH INTEREST',
    title: 'If total interest shocks you target aggressive pre payments. Even one extra EMI a year can shave multiple years off.',
    points: [
      'Choose a shorter tenure. It significantly reduces interest paid over time.',
      'Plan for aggressive prepayments, especially in the first 5 years.',
      'Increase your EMI slightly if your budget allows. It cuts interest fast.',
      'Avoid loans with teaser rates that spike later.',
      'Use the shock as a trigger to negotiate better terms or reconsider the loan amount.',
    ],
  },
  {
    eyebrow: '03 — COMFORTABLY AFFORDABLE',
    title: 'If the calculator shows affordability still stress test: add 1–1.5% to the rate and see if EMI remains comfortable.',
    points: [
      'Still perform a stress test by adding 1–1.5% to the interest rate. Future hikes are real.',
      "Don't stretch to your max. Leave room for emergencies and future goals.",
      "Consider shortening the tenure to save on interest while it's affordable.",
      'Use your position to negotiate better terms with lenders.',
      'Plan prepayments early to close the loan more quickly and affordably.',
    ],
  },
];

const NEXT_STEPS = [
  { id: '01', text: 'Tweak inputs until you hit a “sweet spot” EMI.' },
  {
    id: '02',
    text: 'Download/print the amortisation schedule as a negotiation tool with lenders.',
  },
  {
    id: '03',
    text: 'Speak with a loan advisor to confirm eligibility and best products.',
  },
];

/** Exact EMI formula preserved from /emi-calculator/calculator.js */
function computeEmiBreakdown(loanAmount, interestRate, loanTenureMonths) {
  const principal = parseFloat(loanAmount);
  const annualPercent = parseFloat(interestRate);
  const months = parseFloat(loanTenureMonths);

  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualPercent) ||
    !Number.isFinite(months) ||
    principal <= 0 ||
    annualPercent <= 0 ||
    months <= 0
  ) {
    return null;
  }

  const monthlyRate = annualPercent / 100 / 12;
  const factor = Math.pow(1 + monthlyRate, months);
  if (!Number.isFinite(factor) || factor === 1) return null;

  const rawEmi = (principal * monthlyRate * factor) / (factor - 1);
  const roundedEmi = Number(rawEmi.toFixed(2));
  const totalAmountPaid = roundedEmi * months;
  const interestPayable = Number((totalAmountPaid - principal).toFixed(2));

  return {
    principal,
    emi: Math.round(rawEmi),
    interestPayable: Math.round(interestPayable),
    totalAmountPaid: Math.round(totalAmountPaid),
  };
}

function formatINRWhole(num) {
  if (!Number.isFinite(num) || num <= 0) return '₹ —';
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

const DEFAULT_EMI_INPUTS = {
  loanAmount: '4000000',
  interestRate: '8.5',
  loanTenure: '240',
};

export default function MpfEmiCalculatorClient({ directoryRows }) {
  const [loanAmount, setLoanAmount] = useState(DEFAULT_EMI_INPUTS.loanAmount);
  const [interestRate, setInterestRate] = useState(DEFAULT_EMI_INPUTS.interestRate);
  const [loanTenure, setLoanTenure] = useState(DEFAULT_EMI_INPUTS.loanTenure);
  const [validationMsg, setValidationMsg] = useState('');
  const [selectedCard, setSelectedCard] = useState(null);
  const [modalState, setModalState] = useState(null);

  const emiPageRef = useScrollAnimation((el) => {
    animateSectionCards(el, '.mpf-calc-workbench', 0, { y: 36, duration: 0.78, immediate: true });
    animateStaggerElements(el, '.mpf-emi-card', { y: 22, stagger: 0.07, duration: 0.78 });
    animateMaskedHeadline(el, '.mpf-emi-section-title, .mpf-faq-grid-section__title');
    animateParagraphStagger(el, '.mpf-emi-section-sub, .mpf-faq-grid-section__sub');
    animateStaggerElements(el, '.mpf-emi-calibration-card, .mpf-emi-list-card, .mpf-emi-scenario, .mpf-emi-next-step', {
      y: 20,
      stagger: 0.06,
      duration: 0.78,
    });
  }, []);

  const handleReset = () => {
    setLoanAmount(DEFAULT_EMI_INPUTS.loanAmount);
    setInterestRate(DEFAULT_EMI_INPUTS.interestRate);
    setLoanTenure(DEFAULT_EMI_INPUTS.loanTenure);
    setValidationMsg('');
  };

  const breakdown = useMemo(
    () => computeEmiBreakdown(loanAmount, interestRate, loanTenure),
    [loanAmount, interestRate, loanTenure]
  );

  const tenureMonthsNum = Number(loanTenure) || 0;
  const tenureYearsLabel =
    tenureMonthsNum > 0
      ? Number((tenureMonthsNum / 12).toFixed(1))
      : 0;

  const handleCalculateClick = (e) => {
    e.preventDefault();
    if (!breakdown) {
      setValidationMsg('Please enter valid positive numbers for Loan Amount, Interest Rate, and Tenure.');
      return;
    }
    setValidationMsg('');
  };

  const amountSliderVal = Math.min(30000000, Math.max(500000, Number(loanAmount) || 500000));
  const rateSliderVal = Math.min(15, Math.max(6, Number(interestRate) || 6));
  const tenureSliderVal = Math.min(360, Math.max(12, Number(loanTenure) || 12));

  return (
    <MpfSubpageShell modalState={modalState} onCloseModal={() => setModalState(null)} directoryRows={directoryRows}>
      <div ref={emiPageRef} className="mpf-calc-page">
        <MpfCalculatorHero
          breadcrumbs={[
            { label: 'Home', href: '/mpf' },
            { label: 'EMI Calculator' },
          ]}
          title="Loan and EMI Calculator"
          subtitle="Buying a home is emotional; financing it is mathematical. Our Loan & EMI Calculator lets you preview the maths before signing on the dotted line. Enter your loan amount, interest rate, and tenure to see:"
          badges={EMI_HERO_BADGES}
          onPostProperty={() => setModalState({ type: 'post', title: 'Post Your Property' })}
          onOpenContact={(title) => setModalState({ type: 'lead', title })}
          onOpenProfile={() => setModalState({ type: 'profile', title: 'Your Saved Shortlist' })}
        />

        <main className="mpf-calc-main">
          {/* 1. Interactive EMI Workbench */}
          <section className="mpf-calc-workbench mpf-calc-workbench--emi" aria-label="EMI calculator workbench">
            <form className="mpf-calc-workbench__left" onSubmit={handleCalculateClick}>
              <header className="mpf-calc-workbench__head">
                <h2 className="mpf-calc-workbench__title">Calculate here</h2>
                <p className="mpf-calc-workbench__subtitle">
                  Adjust loan amount, interest rate, and tenure to preview your monthly commitment.
                </p>
              </header>

              {/* Input 1: Loan Amount */}
              <div className="mpf-emi-slider-group">
                <div className="mpf-emi-slider-head">
                  <label htmlFor="mpf-emi-amount" className="mpf-emi-slider-label">
                    Loan Amount (₹)
                  </label>
                  <div className="mpf-emi-number-box">
                    <span className="mpf-hl-input-prefix" style={{ color: 'var(--mpf-black)' }}>
                      ₹
                    </span>
                    <input
                      id="mpf-emi-amount"
                      type="number"
                      min="10000"
                      max="100000000"
                      value={loanAmount}
                      onChange={(e) => {
                        setLoanAmount(e.target.value);
                        if (validationMsg) setValidationMsg('');
                      }}
                    />
                  </div>
                </div>
                <MpfRangeSlider
                  variant="emi"
                  thumbSize={20}
                  min={500000}
                  max={30000000}
                  step={100000}
                  value={amountSliderVal}
                  ariaLabel="Loan Amount slider"
                  formatTooltip={(v) =>
                    v >= 10000000
                      ? `₹${(v / 10000000).toFixed(2).replace(/\.?0+$/, '')} Crore`
                      : `₹${Math.round(v / 100000)} Lakh`
                  }
                  onChange={(val) => setLoanAmount(String(val))}
                />
                <div className="mpf-emi-range-minmax">
                  <span>₹5 Lakh</span>
                  <span>₹3 Cr</span>
                </div>
              </div>

              {/* Input 2: Interest Rate */}
              <div className="mpf-emi-slider-group">
                <div className="mpf-emi-slider-head">
                  <label htmlFor="mpf-emi-rate" className="mpf-emi-slider-label">
                    Interest Rate (annual %)
                  </label>
                  <div className="mpf-emi-number-box">
                    <input
                      id="mpf-emi-rate"
                      type="number"
                      min="1"
                      max="25"
                      step="0.05"
                      style={{ width: 64 }}
                      value={interestRate}
                      onChange={(e) => {
                        setInterestRate(e.target.value);
                        if (validationMsg) setValidationMsg('');
                      }}
                    />
                    <span className="mpf-hl-input-prefix" style={{ color: 'var(--mpf-black)' }}>
                      %
                    </span>
                  </div>
                </div>
                <MpfRangeSlider
                  variant="emi"
                  thumbSize={20}
                  min={6}
                  max={15}
                  step={0.1}
                  value={rateSliderVal}
                  ariaLabel="Interest Rate slider"
                  formatTooltip={(v) => `${Number(v).toFixed(2).replace(/\.?0+$/, '')}% p.a.`}
                  onChange={(val) => setInterestRate(String(val))}
                />
                <div className="mpf-emi-range-minmax">
                  <span>6.0%</span>
                  <span>15.0%</span>
                </div>
              </div>

              {/* Input 3: Loan Tenure */}
              <div className="mpf-emi-slider-group">
                <div className="mpf-emi-slider-head">
                  <label htmlFor="mpf-emi-tenure" className="mpf-emi-slider-label">
                    Loan Tenure (months)
                  </label>
                  <div className="mpf-emi-number-box">
                    <input
                      id="mpf-emi-tenure"
                      type="number"
                      min="1"
                      max="480"
                      style={{ width: 64 }}
                      value={loanTenure}
                      onChange={(e) => {
                        setLoanTenure(e.target.value);
                        if (validationMsg) setValidationMsg('');
                      }}
                    />
                    <span className="mpf-hl-input-suffix" style={{ color: 'var(--mpf-black)', fontWeight: 600 }}>
                      mo ({tenureYearsLabel} yrs)
                    </span>
                  </div>
                </div>
                <MpfRangeSlider
                  variant="emi"
                  thumbSize={20}
                  min={12}
                  max={360}
                  step={6}
                  value={tenureSliderVal}
                  ariaLabel="Loan Tenure slider"
                  formatTooltip={(v) => `${v} mo (${Number((v / 12).toFixed(1))} yrs)`}
                  onChange={(val) => setLoanTenure(String(val))}
                />
                <div className="mpf-emi-range-minmax">
                  <span>12 mo (1 yr)</span>
                  <span>360 mo (30 yrs)</span>
                </div>
              </div>

              {validationMsg ? (
                <p className="mpf-calc-error" role="status">
                  {validationMsg}
                </p>
              ) : null}

              <div className="mpf-emi-actions-row">
                <button type="submit" className="mpf-emi-calc-btn">
                  Calculate EMI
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
              </div>
            </form>

            <aside
              className="mpf-calc-workbench__right mpf-calc-workbench__right--sand"
              aria-live="polite"
              aria-label="EMI live mathematical readout"
            >
              <div>
                <div className="mpf-emi-readout-top__label">MONTHLY EMI</div>
                <div className="mpf-emi-readout-top__amount">
                  {breakdown ? formatINRWhole(breakdown.emi) : '₹ —'}
                </div>
                <p className="mpf-emi-readout-top__hint">
                  The bite out of your salary each month
                </p>
              </div>

              <div className="mpf-emi-readout-breakdown">
                <div>
                  <div className="mpf-emi-stat-label">PRINCIPAL AMOUNT</div>
                  <div className="mpf-emi-stat-value">
                    {breakdown ? formatINRWhole(breakdown.principal) : '₹ —'}
                  </div>
                </div>

                <div>
                  <div className="mpf-emi-stat-label">TOTAL INTEREST</div>
                  <div className="mpf-emi-stat-value">
                    {breakdown ? formatINRWhole(breakdown.interestPayable) : '₹ —'}
                  </div>
                </div>

                <div className="mpf-emi-payout-row">
                  <div>
                    <div className="mpf-emi-stat-label" style={{ fontWeight: 600 }}>
                      TOTAL PAYOUT
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--mpf-black)' }}>
                      Principal + interest over the loan&apos;s life
                    </div>
                  </div>
                  <div className="mpf-emi-payout-val">
                    {breakdown ? formatINRWhole(breakdown.totalAmountPaid) : '₹ —'}
                  </div>
                </div>

                <p className="mpf-emi-readout-note">
                  Use the numbers to fine tune your budget, negotiate better terms, or decide
                  whether to pre pay and save interest.
                </p>
              </div>
            </aside>
          </section>

          {/* 2. EMI Calculation Breakdown Cards */}
          <section className="mpf-emi-cards-row" aria-label="EMI breakdown overview">
            {BREAKDOWN_CARDS.map((card) => {
              const liveText = breakdown
                ? card.id === 1
                  ? formatINRWhole(breakdown.emi)
                  : card.id === 2
                    ? formatINRWhole(breakdown.interestPayable)
                    : card.id === 3
                      ? formatINRWhole(breakdown.totalAmountPaid)
                      : `${tenureMonthsNum} Months`
                : null;
              return (
                <button
                  key={card.id}
                  type="button"
                  className="mpf-emi-info-card"
                  onClick={() => setSelectedCard(card)}
                >
                  <span
                    className="mpf-emi-info-card__icon"
                    style={{ background: card.iconBg }}
                    aria-hidden="true"
                  >
                    <img src={card.icon} alt="" width={20} height={20} />
                  </span>
                  <span>
                    <h3 className="mpf-emi-info-card__title">{card.title}</h3>
                    <p className="mpf-emi-info-card__desc">{card.description}</p>
                    {liveText ? (
                      <div className="mpf-emi-info-card__live">{liveText}</div>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </section>

          {/* 3. How to Calibrate Your Loan (DOs & DON'Ts) */}
          <section className="mpf-emi-calibration-grid" aria-label="Loan calibration tips">
            <article className="mpf-emi-calibration-card">
              <div className="mpf-emi-calibration-card__head">
                <span className="mpf-emi-calibration-card__badge mpf-emi-calibration-card__badge--do">
                  <img
                    src="/figma-implementation/assets/calculators/dos-heading.svg"
                    alt=""
                    width={20}
                    height={20}
                  />
                </span>
                <h2 className="mpf-emi-calibration-card__title">
                  How to Calibrate Your Loan (DOs)
                </h2>
              </div>
              <ul className="mpf-emi-calibration-list">
                {DO_ITEMS.map((item) => (
                  <li key={item.lead} className="mpf-emi-calibration-item">
                    <span className="mpf-emi-calibration-item__dot mpf-emi-calibration-item__dot--do">
                      <img
                        src="/figma-implementation/assets/calculators/dos-check.svg"
                        alt=""
                        width={14}
                        height={14}
                      />
                    </span>
                    <div>
                      <div className="mpf-emi-calibration-item__lead">{item.lead}</div>
                      <div className="mpf-emi-calibration-item__body">{item.body}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </article>

            <article className="mpf-emi-calibration-card">
              <div className="mpf-emi-calibration-card__head">
                <span className="mpf-emi-calibration-card__badge mpf-emi-calibration-card__badge--dont">
                  <img
                    src="/figma-implementation/assets/calculators/donts-heading.svg"
                    alt=""
                    width={20}
                    height={20}
                  />
                </span>
                <h2 className="mpf-emi-calibration-card__title">
                  How Not to Calibrate Your Loan (DON&apos;Ts)
                </h2>
              </div>
              <ul className="mpf-emi-calibration-list">
                {DONT_ITEMS.map((item) => (
                  <li key={item.lead} className="mpf-emi-calibration-item">
                    <span className="mpf-emi-calibration-item__dot mpf-emi-calibration-item__dot--dont">
                      <img
                        src="/figma-implementation/assets/calculators/donts-cross.svg"
                        alt=""
                        width={14}
                        height={14}
                      />
                    </span>
                    <div className="mpf-emi-calibration-item__body">
                      <strong style={{ color: 'var(--mpf-black)' }}>{item.lead}</strong> {item.body}
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          </section>
        </main>

        {/* 4. Interpreting Your Results & Next Steps (Sand #f6f3ec Full Bleed) */}
        <section className="mpf-emi-sand-band" aria-labelledby="mpf-emi-interpret-heading">
          <div className="mpf-emi-sand-inner">
            <h2 id="mpf-emi-interpret-heading" className="mpf-emi-band-heading">
              Interpreting Your Results
            </h2>

            <div className="mpf-emi-scenarios-grid">
              {INTERPRETING_SCENARIOS.map((sc) => (
                <article key={sc.eyebrow} className="mpf-emi-scenario">
                  <div className="mpf-emi-scenario__eyebrow">{sc.eyebrow}</div>
                  <h3 className="mpf-emi-scenario__title">{sc.title}</h3>
                  <ul className="mpf-emi-scenario__list">
                    {sc.points.map((pt) => (
                      <li key={pt}>
                        <span className="mpf-emi-scenario__bullet" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <div className="mpf-emi-next-steps">
              <div className="mpf-hl-how__title-row">
                <span className="mpf-hl-how__bar" aria-hidden="true" />
                <h2 className="mpf-emi-band-heading">Next Steps</h2>
              </div>

              <div className="mpf-emi-next-grid">
                {NEXT_STEPS.map((st) => (
                  <div key={st.id} className="mpf-emi-next-step">
                    <span className="mpf-hl-step__num">{st.id}</span>
                    <p>{st.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <aside className="mpf-calc-note" role="note">
              <strong>Disclaimer:</strong> Figures are estimates for planning only. Actual loan
              offers depend on lender policies, your credit profile, and prevailing market rates.
              Always review final sanction letters carefully before commitment.
            </aside>
          </div>
        </section>

        {/* 5. Home Loan FAQs */}
        <section className="mpf-faq-grid-section" aria-labelledby="mpf-emi-faqs-heading">
          <div>
            <h2 id="mpf-emi-faqs-heading" className="mpf-faq-grid-section__title">
              Home Loan FAQs
            </h2>
            <p className="mpf-faq-grid-section__sub">
              Everything you need to know about home loan EMIs, eligibility, interest rates, and
              repayments.
            </p>
          </div>

          <MpfFaqAccordionColumns
            items={EMI_CALCULATOR_FAQ_ITEMS}
            variant="gold"
            initialOpen={{ 0: true, 1: true }}
          />
        </section>
      </div>

      {/* Breakdown Info Modal */}
      {selectedCard ? (
        <MpfModalWrapper
          isOpen={Boolean(selectedCard)}
          onClose={() => setSelectedCard(null)}
          maxWidth={560}
          label={selectedCard.heading}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}
          >
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: 'var(--mpf-green)' }}>
              {selectedCard.heading}
            </h3>
            <button
              type="button"
              onClick={() => setSelectedCard(null)}
              aria-label="Close breakdown tips"
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                border: '1px solid var(--mpf-border)',
                background: 'var(--mpf-slate-surface)',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
          </div>
          <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 10, fontSize: 14, color: 'var(--mpf-ink-slate)' }}>
            {selectedCard.bullets.map((html, idx) => (
              <li key={idx} dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />
            ))}
          </ul>
        </MpfModalWrapper>
      ) : null}
    </MpfSubpageShell>
  );
}

