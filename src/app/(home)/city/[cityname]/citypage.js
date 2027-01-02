import "./citypage.css";
import "../../projects/projects-redesign.css";
import CityProjectsPanel from "./components/CityProjectsPanel";
import CityHeroBanner from "./components/CityHeroBanner";
import CityGuideSection from "./components/CityGuideSection";
import ListingPageSeoContent from "@/app/(home)/components/common/ListingPageSeoContent";
import { packRows } from "@/lib/packRows";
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

  // Only what the client components render; anything else is dead weight in the HTML.
  const clientCityMeta = {
    cityName: normalizedCityData?.cityName,
    stateName: normalizedCityData?.stateName,
    monumentName: normalizedCityData?.monumentName,
    monumentImage: normalizedCityData?.monumentImage,
  };

  return (
    <div className="city-page-redesign">
      <CityHeroBanner cityData={clientCityMeta} projectCount={initialProjects.length} />

      <div className="city-page-redesign__body">
        <CityProjectsPanel
          cityData={clientCityMeta}
          projects={packRows(initialProjects)}
          projectsLoading={false}
        />

        <CityGuideSection cityData={normalizedCityData} />
        <ListingPageSeoContent content={listingContent} />
      </div>
    </div>
  );
}
