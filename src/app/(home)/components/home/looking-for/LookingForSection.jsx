import Link from "next/link";
import "./looking-for.css";

// Bump when these icons change: the query string gives the CDN (Cloudflare) a new cache key,
// so a stale cached response for an old URL is never served again.
const ASSET_VERSION = "2";

const CATEGORIES = [
  {
    title: "Residential Properties",
    text: "Apartments, flats and villas from trusted developers.",
    href: "/projects/residential",
    img: `/looking-for/residential.png?v=${ASSET_VERSION}`,
    tone: "cream",
  },
  {
    title: "Commercial Properties",
    text: "Offices, retail shops and high-street spaces to invest in.",
    href: "/projects/commercial",
    img: `/looking-for/commercial.png?v=${ASSET_VERSION}`,
    tone: "blue",
  },
  {
    title: "New Launches",
    text: "Discover newly launched projects from leading developers.",
    href: "/projects/new-launches",
    img: `/looking-for/new-launches.png?v=${ASSET_VERSION}`,
    tone: "green",
  },
  {
    title: "Projects",
    text: "Browse every verified project, from new launches to ready to move.",
    href: "/projects",
    img: `/looking-for/projects.png?v=${ASSET_VERSION}`,
    tone: "cream",
  },
];

export default function LookingForSection() {
  return (
    <section className="mpf-lf" aria-labelledby="mpf-lf-heading">
      <div className="mpf-lf__inner">
        <h2 id="mpf-lf-heading" className="mpf-lf__title">What are you looking for?</h2>
        <p className="mpf-lf__sub">
          Our experts hand-pick these properties based on location advantage, builder
          reputation, and price justification.
        </p>
        <div className="mpf-lf__grid">
          {CATEGORIES.map((c) => (
            <Link
              key={c.title}
              href={c.href}
              className={`mpf-lf__card mpf-lf__card--${c.tone}`}
              title={`View ${c.title}`}
            >
              <img
                src={c.img}
                alt={`${c.title} — My Property Fact`}
                title={`${c.title} — My Property Fact`}
                width={64}
                height={64}
                loading="lazy"
                decoding="async"
                className="mpf-lf__icon"
              />
              <h3 className="mpf-lf__card-title">{c.title}</h3>
              <p className="mpf-lf__card-text">{c.text}</p>
              <span className="mpf-lf__more">View More</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
