import axios from "axios";
import PropertyRageAndTrend from "./propertyRateAndTrend";
import indiaInsight from "../../_global_components/insight-india-data.json";
import { getDisplayCityList } from "@/app/_global_components/cityAliasUtils";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

export const dynamic = 'force-dynamic';

const rateTrendTitle =
  "Property Rates & Price Trends in India | My Property Fact";
const rateTrendDescription =
  "Check city-wise property rates, average prices per sq ft, price trends, and real estate market insights across India on My Property Fact.";

export const metadata = {
  title: rateTrendTitle,
  description: rateTrendDescription,
  alternates: {
    canonical: "/property-rate-and-trend",
  },
  ...buildSocialMetadata({
    title: rateTrendTitle,
    description: rateTrendDescription,
    path: "/property-rate-and-trend",
  }),
};
// fetching all cities
const fetchAllCities = async () => {
  const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}city/all`);
  return response.data;
}
const insightsArray = [
  {
    title: `City average price in India`,
    data: indiaInsight.cityAveragePriceInIndia,
  },
  {
    title: `Top gainer localities in India`,
    data: indiaInsight.highestPriceAppreciationInIndia,
  },
  {
    title: `Most active localities by transaction in India`,
    data: indiaInsight.mostActiveLocalitiesInIndia,
  },
  {
    title: `Most active localities by value in India`,
    data: indiaInsight.mostActiveLocalitiesByValue,
  },
  {
    title: `Top developers by transaction in India`,
    data: indiaInsight.topDevelopersByTransactionsInIndia,
  },
  {
    title: `Top developers by value in India`,
    data: indiaInsight.topDevelopersByValueInIndia,
  },
];

export default async function PropertyRateAndTrendPage() {
  const allCities = getDisplayCityList(await fetchAllCities());
  return (
    <PropertyRageAndTrend cityList={allCities} insightsArray={insightsArray} />
  );
}
