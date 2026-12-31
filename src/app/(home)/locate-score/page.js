import CommonHeaderBanner from "../components/common/commonheaderbanner";
import NewLocateScore from "./NewLocateScore";
import { getDisplayCityList } from "@/app/_global_components/cityAliasUtils";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

export const revalidate = 120;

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

async function fetchSlimLocateCities() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return [];
  try {
    const res = await fetch(`${apiUrl}city/all`, {
      next: { revalidate: 120 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const list = getDisplayCityList(data);
    if (!Array.isArray(list)) return [];
    return list
      .filter((c) => Array.isArray(c?.localities) && c.localities.length > 0)
      .map((c) => ({
        id: c.id,
        cityName: c.cityName || c.name || "",
        slugURL: c.slugURL || c.slugUrl || "",
        localities: c.localities.map((l) => ({
          id: l?.id,
          localityName: l?.localityName || "",
        })),
      }));
  } catch {
    return [];
  }
}

export default async function LocateScorePage() {
  const initialCities = await fetchSlimLocateCities();
  return (
    <div>
      <CommonHeaderBanner headerText={"LOCATE Score"} />
      <NewLocateScore initialCities={initialCities} />
    </div>
  );
}
