import CommonHeaderBanner from "../components/common/commonheaderbanner";
import NewAboutUs from "./NewAboutUs";
import AboutPageV2 from "./AboutPageV2";
import {
  getAllProjects,
  fetchBuilderListSlim,
  fetchCityData,
} from "@/app/_global_components/masterFunction";
import { normalizeBuildersResponse } from "../components/_homecomponents/topDevelopersMarqueeData";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

const aboutTitle = "About MyPropertyFact | Real Estate Insights India";
const aboutDescription =
  "Discover the story behind MyPropertyFact – your trusted source for accurate real estate price trends, market insights, and property data across major Indian cities.";

export const metadata = {
  title: aboutTitle,

  description: aboutDescription,

  keywords : [
   "about MyPropertyFact", "MyPropertyFact real estate portal", "property portal in Delhi NCR", "trusted real estate platform", "verified property listings", "buy flats in Noida and Gurgaon", "real estate advisory services", "property buying platform in India", "real estate company in Noida", "MyPropertyFact team and mission",
  ],

  alternates: {
    canonical: "/about-us",
  },
  ...buildSocialMetadata({
    title: aboutTitle,
    description: aboutDescription,
    path: "/about-us",
  }),
};

export default async function AboutUsPage() {
  const [projects, buildersRes, cities] = await Promise.all([
    getAllProjects(),
    fetchBuilderListSlim(),
    fetchCityData(),
  ]);
  const buildersList = normalizeBuildersResponse(buildersRes);
  const platformStats = {
    cities: Array.isArray(cities) ? cities.length : 0,
    builders: Array.isArray(buildersList) ? buildersList.length : 0,
    projects: Array.isArray(projects) ? projects.length : 0,
  };

  return (
    <main id="primary-content" aria-labelledby="mpf-page-heading">
      {/* <CommonHeaderBanner headerText={"About Us"} pageName={"About Us"} /> */}
      {/* <NewAboutUs platformStats={platformStats} /> */}
      <AboutPageV2 platformStats={platformStats} />
    </main>
  );
}
