import CommonHeaderBanner from "../components/common/commonheaderbanner";
import locateScoreData from "./LocateScore.json";
import NewLocateScore from "./NewLocateScore";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

const locateScoreTitle =
  "LOCATE Score Tool: Analyze Real Estate Locations, Trends & Demand";
const locateScoreDescription =
  "Discover top property insights, LOCATE scores, expert tips, and trends to make smarter real estate decisions across India. Trusted by investors.";

export const metadata = {
  title: locateScoreTitle,
  alternates: {
    canonical: "https://mypropertyfact.in/locate-score",
  },
  description: locateScoreDescription,
  ...buildSocialMetadata({
    title: locateScoreTitle,
    description: locateScoreDescription,
    path: "/locate-score",
  }),
};

// Extract cities from JSON data
const getCitiesFromJSON = () => {
  return locateScoreData.map((item, index) => ({
    id: item.id,
    cityId: item.cityId,
    cityName: item.cityName,
    altName: item.altName,
    state: item.state,
    index: index + 1,
  }));
};

export default function LocateScorePage() {
  const cities = getCitiesFromJSON();
  return (
    <div>
      <CommonHeaderBanner headerText={"LOCATE Score"} />
      {/* <LocateScore cities={cities} locateScoreData={locateScoreData} /> */}
      <NewLocateScore />
    </div>
  );
}
