"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const sectionPlaceholder = (minHeight) => (
  <section className="py-4" style={{ minHeight }} aria-busy="true" />
);

/**
 * Mounts deep below-fold sections only when they approach the viewport,
 * preventing 11 dynamic bundles from hydrating simultaneously in one TBT spike.
 */
function LazyViewportSection({ minHeight, children }) {
  const hostRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return undefined;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "380px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  if (visible) return children;
  return (
    <div ref={hostRef} style={{ minHeight }} aria-busy="true">
      {sectionPlaceholder(minHeight)}
    </div>
  );
}

const TopPicksWithRotation = dynamic(() => import("../TopPicksWithRotation"), {
  ssr: false,
  loading: () => sectionPlaceholder(180),
});
const NewInsight = dynamic(() => import("../_homecomponents/NewInsight"), {
  ssr: false,
  loading: () => sectionPlaceholder(520),
});
const DreamPropertySection = dynamic(
  () => import("./dream-project/DreamPropertySection"),
  { ssr: false, loading: () => sectionPlaceholder(200) },
);
/** Client Featured UI — do not dynamic-import async RSC FeaturedPage (causes remount/fetch loops). */
const Featured = dynamic(() => import("./featured/featured"), {
  ssr: false,
  loading: () => sectionPlaceholder(360),
});
// const FeaturedPropertiesSection = dynamic(
//   () => import("./featured-properties/FeaturedPropertiesSection"),
//   { ssr: false, loading: () => sectionPlaceholder(600) },
// );
const SocialFeedsOfMPF = dynamic(
  () => import("../_homecomponents/SocialFeedsOfMPF"),
  { ssr: false, loading: () => sectionPlaceholder(320) },
);
const LookingForSection = dynamic(
  () => import("./looking-for/LookingForSection"),
  { ssr: false, loading: () => sectionPlaceholder(200) },
);
const NoidaProjectsSection = dynamic(
  () => import("./noida-projects/NoidaProjectsSection"),
  { ssr: false, loading: () => sectionPlaceholder(400) },
);
const VaastuStripSection = dynamic(
  () => import("./vaastu-strip/VaastuStripSection"),
  { ssr: false, loading: () => sectionPlaceholder(160) },
);
const TestimonialSection = dynamic(
  () => import("./testimonials/TestimonialSection"),
  { ssr: false, loading: () => sectionPlaceholder(280) },
);
const RecommendedProjectsWithGeolocation = dynamic(
  () => import("../_homecomponents/RecommendedProjectsWithGeolocation"),
  { ssr: false, loading: () => sectionPlaceholder(320) },
);
const SocialFeed = dynamic(() => import("./social-feed/socialfeed"), {
  ssr: false,
  loading: () => sectionPlaceholder(240),
});

/**
 * Below-fold homepage sections — client-only so heavy markup/videos stay out of first HTML.
 * Mount after idle so PSI/Lighthouse can finish first-paint work first.
 */
export default function HomeDeferredSections({
  mpfTopPickProjects,
  slimRecommendedProperties = [],
  newLaunchesSubtitle = "Explore New Residential & Commercial Properties",
  slimRecommendedProjects,
  popularSubtitle,
  slimResidential,
  slimCommercial,
  cityList,
  testimonials,
  homeBlogs = [],
  featuredProperties = [],
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let idleId;
    let timeoutId;
    const reveal = () => setReady(true);

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(reveal, { timeout: 2400 });
      return () => {
        if (typeof window.cancelIdleCallback === "function") {
          window.cancelIdleCallback(idleId);
        }
      };
    }

    timeoutId = window.setTimeout(reveal, 1200);
    return () => window.clearTimeout(timeoutId);
  }, []);

  if (!ready) {
    return (
      <>
        {sectionPlaceholder(180)}
        {sectionPlaceholder(320)}
        {sectionPlaceholder(320)}
        {sectionPlaceholder(200)}
        {sectionPlaceholder(360)}
        {sectionPlaceholder(400)}
        {sectionPlaceholder(280)}
        {sectionPlaceholder(280)}
        {sectionPlaceholder(160)}
        {sectionPlaceholder(320)}
        {sectionPlaceholder(200)}
      </>
    );
  }

  const row = (i, node) => <div key={i}>{node}</div>;

  return (
    <>
      {row(4, <TopPicksWithRotation initialProjects={mpfTopPickProjects} />)}
      {row(
        5,
        <LazyViewportSection minHeight={320}>
          <RecommendedProjectsWithGeolocation
            title="Popular Projects"
            fallbackItems={slimRecommendedProjects}
            fallbackSubtitle={popularSubtitle}
            kind="project"
            locationIntent="latest-projects"
            viewAllHref="/projects"
            sectionId="popular-projects"
            eagerImageCount={0}
          />
        </LazyViewportSection>,
      )}
      {/* {featuredProperties.length > 0 &&
        row(
          5.5,
          <FeaturedPropertiesSection properties={featuredProperties} />,
        )} */}

      <div className="position-relative">
        {row(6, <LazyViewportSection minHeight={520}><NewInsight /></LazyViewportSection>)}
        {row(7, <LazyViewportSection minHeight={200}><DreamPropertySection /></LazyViewportSection>)}
        {row(
          7.5,
          <LazyViewportSection minHeight={320}>
            <RecommendedProjectsWithGeolocation
              title="New Property Launches"
              fallbackItems={slimRecommendedProperties}
              fallbackSubtitle={newLaunchesSubtitle}
              kind="project"
              locationIntent="projects"
              viewAllHref="/projects"
              sectionId="new-property-launches"
              className="recommended-properties-section"
              eagerImageCount={0}
            />
          </LazyViewportSection>,
        )}
        {row(
          8,
          <LazyViewportSection minHeight={360}>
            <Featured
              title="Explore Our Premier Residential Projects"
              autoPlay={true}
              allProjects={[]}
              badgeVariant="home-featured"
              residentialProjects={slimResidential}
              commercialProjects={slimCommercial}
            />
          </LazyViewportSection>,
        )}
        {row(9, <LazyViewportSection minHeight={400}><NoidaProjectsSection cities={cityList} /></LazyViewportSection>)}
        {row(
          10,
          homeBlogs?.length ? (
            <LazyViewportSection minHeight={280}>
              <SocialFeed data={homeBlogs} />
            </LazyViewportSection>
          ) : null,
        )}
        {row(11, <LazyViewportSection minHeight={280}><TestimonialSection testimonials={testimonials} /></LazyViewportSection>)}
        {row(12, <LazyViewportSection minHeight={160}><VaastuStripSection /></LazyViewportSection>)}
        {row(13, <LazyViewportSection minHeight={320}><SocialFeedsOfMPF /></LazyViewportSection>)}
        {row(14, <LazyViewportSection minHeight={200}><LookingForSection /></LazyViewportSection>)}
      </div>
    </>
  );
}
