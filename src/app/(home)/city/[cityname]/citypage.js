import "./citypage.css";
import "../../projects/projects-redesign.css";
import CityProjectsPanel from "./components/CityProjectsPanel";
import CityHeroBanner from "./components/CityHeroBanner";
import CityGuideSection from "./components/CityGuideSection";
import ListingPageSeoContent from "@/app/(home)/components/common/ListingPageSeoContent";
import { formatNoidaExtensionText } from "@/lib/slimSiteCatalog";

export default function CityPage({
  cityData,
  initialProjects = [],
  listingContent = null,
}) {
  const normalizedCityData =
    cityData && typeof cityData === "object"
      ? {
          ...cityData,
          cityName: formatNoidaExtensionText(cityData.cityName),
          cityDescription: formatNoidaExtensionText(cityData.cityDescription),
        }
      : cityData;

  const { cityDescription: _omitDesc, ...clientCityMeta } =
    normalizedCityData && typeof normalizedCityData === "object"
      ? normalizedCityData
      : {};

  return (
    <div className="city-page-redesign">
      <CityHeroBanner cityData={clientCityMeta} projectCount={initialProjects.length} />

      <div className="city-page-redesign__body">
        <CityProjectsPanel
          cityData={clientCityMeta}
          projects={initialProjects}
          projectsLoading={false}
        />

        <CityGuideSection cityData={normalizedCityData} />
        <ListingPageSeoContent content={listingContent} />
      </div>
    </div>
  );
}
