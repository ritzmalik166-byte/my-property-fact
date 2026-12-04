import Reveal from "./Reveal";

const UAE_REASONS = [
  {
    title: "No personal income tax",
    text: "Rental income and resale gains are not subject to personal income tax in the UAE.",
    icon: "M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  },
  {
    title: "Golden Visa route",
    text: "Property investment of AED 2 million or more can qualify you for a 10-year UAE Golden Visa.",
    icon: "M12 3 4 7v5c0 4.5 3.4 8.4 8 9 4.6-.6 8-4.5 8-9V7l-8-4Z",
  },
  {
    title: "100% freehold ownership",
    text: "Foreign buyers can own property outright in designated freehold areas across Dubai.",
    icon: "M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6",
  },
  {
    title: "Easy payment plans",
    text: "Off-plan projects often come with staggered and post-handover payment plans from developers.",
    icon: "M3 6h18v12H3zM3 10h18M7 15h3",
  },
];

export default function WhyInvest({ placeName }) {
  return (
    <section className="ap-why">
      <div className="abroad-container">
        <Reveal>
          <div className="ap-why__head">
            <div className="abroad-eyebrow">Why {placeName}</div>
            <h2>
              A global address for <span>smart investors</span>
            </h2>
            <p>
              Tax-friendly returns, freehold ownership and world-class infrastructure make {placeName} one of the
              most sought-after property markets for Indian and NRI buyers.
            </p>
          </div>
        </Reveal>

        <div className="ap-why__grid">
          {UAE_REASONS.map((reason, index) => (
            <Reveal key={reason.title} style={{ transitionDelay: `${index * 80}ms` }}>
              <article className="ap-why__card">
                <span className="ap-why__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d={reason.icon} />
                  </svg>
                </span>
                <span className="ap-why__num">0{index + 1}</span>
                <h3>{reason.title}</h3>
                <p>{reason.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
