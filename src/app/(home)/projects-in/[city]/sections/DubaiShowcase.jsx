import Image from "next/image";
import Link from "next/link";
import { buildProjectImageUrl } from "@/lib/projectImageUrl";
import { formatPrice, summarizeConfiguration } from "../ProjectCard";
import Reveal from "./Reveal";

function text(value) {
  return String(value ?? "").trim();
}

/* ---------- Developer marquee ---------- */
export function DeveloperMarquee({ developers = [] }) {
  if (developers.length < 3) return null;
  const loop = [...developers, ...developers];
  return (
    <section className="dx-marquee" aria-label="Developers on this page">
      <div className="dx-marquee__label">Featuring projects by</div>
      <div className="dx-marquee__track">
        <div className="dx-marquee__row">
          {loop.map((name, index) => (
            <span key={`${name}-${index}`} className="dx-marquee__item" aria-hidden={index >= developers.length}>
              {name}
              <i aria-hidden="true">✦</i>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Featured launches (bento) ---------- */
function BentoCard({ project, large }) {
  const name = text(project.projectName);
  const slug = text(project.slugURL);
  const location = [text(project.projectLocality), text(project.cityName)].filter(Boolean).join(", ");
  const config = summarizeConfiguration(project.projectConfiguration);
  return (
    <Link href={slug ? `/${slug}` : "#"} className={`dx-bento__card${large ? " dx-bento__card--large" : ""}`}>
      <Image
        src={buildProjectImageUrl(project, { preferThumbnail: !large })}
        alt={name}
        fill
        sizes={large ? "(max-width: 900px) 100vw, 60vw" : "(max-width: 900px) 100vw, 30vw"}
        className="dx-bento__img"
      />
      <div className="dx-bento__shade" />
      {text(project.projectStatusName) ? <span className="dx-bento__status">{text(project.projectStatusName)}</span> : null}
      <div className="dx-bento__body">
        {location ? <p className="dx-bento__loc">{location}</p> : null}
        <h3>{name}</h3>
        <div className="dx-bento__meta">
          {config ? <span>{config}</span> : null}
          <strong>
            {formatPrice(project.projectPrice)}
            {/request/i.test(formatPrice(project.projectPrice)) ? null : (
              <>
                * <span className="ap-card__onwards">Onwards</span>
              </>
            )}
          </strong>
        </div>
      </div>
      <span className="dx-bento__go" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 17 17 7M8 7h9v9" />
        </svg>
      </span>
    </Link>
  );
}

export function FeaturedLaunches({ projects = [], placeName }) {
  if (projects.length < 3) return null;
  const [hero, ...rest] = projects;
  return (
    <section className="dx-section dx-featured">
      <div className="abroad-container">
        <Reveal>
          <div className="dx-head">
            <div>
              <div className="abroad-eyebrow">Trending now</div>
              <h2>
                Featured launches in <span>{placeName}</span>
              </h2>
            </div>
            <a href="#ap-results" className="dx-link">
              View all projects →
            </a>
          </div>
        </Reveal>
        <div className="dx-bento">
          <BentoCard project={hero} large />
          {rest.slice(0, 4).map((project) => (
            <BentoCard key={project.slugURL || project.projectName} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Explore by area ---------- */
export function AreaTiles({ areas = [], placeName }) {
  if (areas.length < 3) return null;
  return (
    <section className="dx-section dx-areas">
      <div className="abroad-container">
        <Reveal>
          <div className="dx-head">
            <div>
              <div className="abroad-eyebrow">Neighbourhoods</div>
              <h2>
                Explore {placeName} <span>by area</span>
              </h2>
            </div>
          </div>
        </Reveal>
        <div className="dx-areas__grid">
          {areas.map((area) => (
            <a key={area.name} href="#ap-results" className="dx-area">
              <Image
                src={buildProjectImageUrl(area.cover)}
                alt=""
                fill
                sizes="(max-width: 700px) 50vw, 25vw"
                className="dx-area__img"
              />
              <div className="dx-area__shade" />
              <div className="dx-area__body">
                <h3>{area.name}</h3>
                <p>
                  {area.count} {area.count === 1 ? "project" : "projects"}
                  {area.from ? <> · from {area.from}</> : null}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- How we help ---------- */
const STEPS = [
  { title: "Share your brief", text: "Tell us your budget, purpose and preferred areas — investment, rental yield or end use." },
  { title: "Get a curated shortlist", text: "We compare developers, payment plans and handover timelines for you." },
  { title: "Virtual or on-site visit", text: "Tour shortlisted projects over video call or in person in Dubai." },
  { title: "Book with confidence", text: "We help with paperwork, payment plans and registration until handover." },
];

export function BuyingSteps() {
  return (
    <section className="dx-section dx-steps">
      <div className="abroad-container">
        <Reveal>
          <div className="dx-head dx-head--center">
            <div>
              <div className="abroad-eyebrow">How it works</div>
              <h2>
                Buy in Dubai, <span>from India</span>
              </h2>
            </div>
          </div>
        </Reveal>
        <ol className="dx-steps__list">
          {STEPS.map((step, index) => (
            <li key={step.title} className="dx-step">
              <span className="dx-step__num">{String(index + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
