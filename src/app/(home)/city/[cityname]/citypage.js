"use client";

import "./citypage.css";
import "../../projects/projects-redesign.css";
import CityProjectsPanel from "./components/CityProjectsPanel";
import CityHeroBanner from "./components/CityHeroBanner";
import CityGuideSection from "./components/CityGuideSection";
import ListingPageSeoContent from "@/app/(home)/components/common/ListingPageSeoContent";
import { useMemo } from "react";
import { slimProjectListForListing } from "@/lib/slimProjectListing";
import { formatNoidaExtensionText } from "@/lib/slimSiteCatalog";
import { useSiteHeaderHeight } from "@/hooks/useSiteHeaderHeight";

export default function CityPage({
  cityData,
  initialProjects = [],
  listingContent = null,
}) {
  const normalizedCityData = useMemo(
    () =>
      cityData && typeof cityData === "object"
        ? {
            ...cityData,
            cityName: formatNoidaExtensionText(cityData.cityName),
            cityDescription: formatNoidaExtensionText(cityData.cityDescription),
          }
        : cityData,
    [cityData],
  );
  const projects = useMemo(
    () => slimProjectListForListing(initialProjects),
    [initialProjects],
  );
  useSiteHeaderHeight();

  return (
    <div className="city-page-redesign">
      <CityHeroBanner cityData={normalizedCityData} projectCount={projects.length} />

      <div className="city-page-redesign__body">
        <CityProjectsPanel
          cityData={normalizedCityData}
          projects={projects}
          projectsLoading={false}
        />

        <CityGuideSection cityData={normalizedCityData} />
        <ListingPageSeoContent content={listingContent} />
      </div>
    </div>
  );
}
