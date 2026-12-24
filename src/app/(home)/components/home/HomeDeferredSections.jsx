"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import DreamPropertySection from "./dream-project/DreamPropertySection";
import Featured from "./featured/featured";
import NoidaProjectsSection from "./noida-projects/NoidaProjectsSection";
import TestimonialSection from "./testimonials/TestimonialSection";

const sectionPlaceholder = (minHeight) => (
  <section className="py-4" style={{ minHeight }} aria-busy="true" />
);

/**
 * Mounts heavy media/embed sections only when they approach the viewport,
 * keeping text-bearing sections server-rendered while preventing heavy widgets
 * from blocking initial load.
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
const SocialFeedsOfMPF = dynamic(
  () => import("../_homecomponents/SocialFeedsOfMPF"),
  { ssr: false, loading: () => sectionPlaceholder(320) },
);
const VaastuStripSection = dynamic(
  () => import("./vaastu-strip/VaastuStripSection"),
  { ssr: false, loading: () => sectionPlaceholder(160) },
);
const RecommendedProjectsWithGeolocation = dynamic(
  () => import("../_homecomponents/RecommendedProjectsWithGeolocation"),
  { ssr: false, loading: () => sectionPlaceholder(320) },
);
const SocialFeed = dynamic(() => import("./social-feed/socialfeed"), {
  ssr: false,
  loading: () => sectionPlaceholder(240),
});

export default function HomeDeferredSections({
  mpfTopPickProjects,
  slimRecommendedProjects,
  popularSubtitle,
  slimResidential,
  slimCommercial,
  cityList,
  testimonials,
  homeBlogs = [],
  lookingForSlot = null,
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

  const row = (i, node) => <div key={i}>{node}</div>;

  return (
    <>
      {ready ? row(4, <TopPicksWithRotation initialProjects={mpfTopPickProjects} />) : sectionPlaceholder(180)}
      {ready
        ? row(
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
          )
        : sectionPlaceholder(320)}

      <div className="position-relative">
        {ready
          ? row(6, <LazyViewportSection minHeight={520}><NewInsight /></LazyViewportSection>)
          : sectionPlaceholder(520)}
        {row(7, <DreamPropertySection />)}
        {row(
          8,
          <Featured
            title="Explore Our Premier Residential Projects"
            autoPlay={true}
            allProjects={[]}
            badgeVariant="home-featured"
            residentialProjects={slimResidential}
            commercialProjects={slimCommercial}
          />,
        )}
        {row(9, <NoidaProjectsSection cities={cityList} />)}
        {ready && homeBlogs?.length
          ? row(
              10,
              <LazyViewportSection minHeight={280}>
                <SocialFeed data={homeBlogs} />
              </LazyViewportSection>,
            )
          : homeBlogs?.length
            ? sectionPlaceholder(280)
            : null}
        {row(11, <TestimonialSection testimonials={testimonials} />)}
        {ready
          ? row(12, <LazyViewportSection minHeight={160}><VaastuStripSection /></LazyViewportSection>)
          : sectionPlaceholder(160)}
        {ready
          ? row(13, <LazyViewportSection minHeight={320}><SocialFeedsOfMPF /></LazyViewportSection>)
          : sectionPlaceholder(320)}
        {row(14, lookingForSlot)}
      </div>
    </>
  );
}
