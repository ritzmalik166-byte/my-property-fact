import Career from "./career";
import CareerHeroPreload from "./CareerHeroPreload";
import data from "../../_global_components/job-description.json";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

const joinOurTeamTitle = "Careers at MyPropertyFact | Real Estate Jobs";
const joinOurTeamDescription =
  "Explore exciting career opportunities at MyPropertyFact. Join a passionate team shaping the future of real estate data, insights, and technology in India.";

export const metadata = {
  title: joinOurTeamTitle,
  description: joinOurTeamDescription,
  keywords: [
    "Join Our Team",
    "Careers at My Property Fact",
    "My Property Fact Jobs",
    "Real Estate Careers India",
    "Real Estate Jobs Noida",
    "Hiring in Noida",
  ],
  alternates: {
    canonical: "/join-our-team",
  },
  ...buildSocialMetadata({
    title: joinOurTeamTitle,
    description: joinOurTeamDescription,
    path: "/join-our-team",
  }),
};

export default function CareerPage() {
  return (
    <main id="primary-content" aria-labelledby="mpf-page-heading">
      <CareerHeroPreload />
      <Career jobsArr={data} />
    </main>
  );
}
