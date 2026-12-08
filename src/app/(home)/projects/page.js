import Projects from "./projects";

export const metadata = {
  title:
    "Explore Real Estate Projects | New & Upcoming Properties - MyPropertyFact",
  description:
    "Browse top residential and commercial real estate projects across India. Discover new launches, ongoing developments, and upcoming properties with MyPropertyFact.",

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
};

export default function ProjectsPage() {
  return (
    <main id="primary-content" aria-labelledby="mpf-page-heading">
      <Projects />
    </main>
  );
}
