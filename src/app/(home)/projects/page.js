import Projects from "./projects";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

const projectsTitle = "Real Estate Projects in India | MyPropertyFact";
const projectsDescription =
  "Browse top residential and commercial real estate projects across India. Discover new launches, ongoing developments, and upcoming properties with MyPropertyFact.";

export const metadata = {
  title: projectsTitle,
  description: projectsDescription,

    keywords: [
  "new residential projects in India",
  "new launch projects in Noida",
  "under construction projects in Delhi NCR",
  "ready to move flats in Noida",
  "luxury apartments in Gurgaon",
  "RERA approved projects",
  "2 BHK 3 BHK flats for sale",
  "commercial projects in Noida",
  "property projects by top builders",
  "MyPropertyFact projects",
],

  alternates: {
    canonical: "/projects",
  },
  ...buildSocialMetadata({
    title: projectsTitle,
    description: projectsDescription,
    path: "/projects",
  }),
};

export default function ProjectsPage() {
  return (
    <main id="primary-content" aria-labelledby="mpf-page-heading">
      <Projects />
    </main>
  );
}
