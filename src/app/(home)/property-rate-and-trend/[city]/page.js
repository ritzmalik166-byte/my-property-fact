import { notFound, redirect } from "next/navigation";
import PropertyRateAndTrendByCity from "./propertyRateAndTrendByCity";
import indiaInsight from "../../../_global_components/insight-india-data.json";
import {
  getDisplayCityList,
  resolveCitySlug,
} from "@/app/_global_components/cityAliasUtils";
import { isKnownCitySlug } from "@/app/_global_components/masterFunction";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";
export const dynamic = 'force-dynamic';
// fetching all cities
const fetchAllCities = async () => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}city/all`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return [];
    return response.json();
}

export async function generateMetadata({ params }) {
    const { city } = await params;
    const canonicalCity = resolveCitySlug(city);
    const cityForPage = canonicalCity || city;
    if (!(await isKnownCitySlug(cityForPage))) {
        notFound();
    }
    const displayCity = cityForPage
        .split("-")
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
    const title = `${displayCity} Property Rates & Price Trends | My Property Fact`;
    const description = `Explore property rates, micromarket average prices, top localities, and real estate price trends in ${displayCity} on My Property Fact.`;
    return {
        title,
        description,
        alternates: {
            canonical: `/property-rate-and-trend/${cityForPage}`,
        },
        ...buildSocialMetadata({
            title,
            description,
            path: `/property-rate-and-trend/${cityForPage}`,
        }),
    };
}
export default async function PropertyRateAndTrendByCityPage({ params }) {
    const allCities = getDisplayCityList(await fetchAllCities());
    const { city } = await params;
    const canonicalCity = resolveCitySlug(city);
    if (canonicalCity && canonicalCity !== String(city).toLowerCase().trim()) {
        redirect(`/property-rate-and-trend/${canonicalCity}`);
    }
    const cityForPage = canonicalCity || city;
    if (!(await isKnownCitySlug(cityForPage))) {
        notFound();
    }
    const capitalizeFirst = (str) => str.charAt(0).toUpperCase() + str.slice(1);
    const insightsArray = [
        {
            title: `Micromarket Average Price in ${capitalizeFirst(cityForPage)}`,
            data: indiaInsight[`microMarketAveragePriceForCity${capitalizeFirst(cityForPage)}`],
        },
        {
            title: `Most Active Localities in ${capitalizeFirst(cityForPage)}`,
            data: indiaInsight[`mostActiveLocalitiesForCity${capitalizeFirst(cityForPage)}`],
        },
        {
            title: `Top Selling Projects by Transactions in ${capitalizeFirst(cityForPage)}`,
            data: indiaInsight[`topSellingProjectsByTransactionsForCity${capitalizeFirst(cityForPage)}`],
        },
        {
            title: `Top Selling Projects by Value in ${capitalizeFirst(cityForPage)}`,
            data: indiaInsight[`topSellingProjectsByValueForCity${capitalizeFirst(cityForPage)}`],
        },
        {
            title: `Top Developers by Transactions in ${capitalizeFirst(cityForPage)}`,
            data: indiaInsight[`topDevelopersByTransactionsForCity${capitalizeFirst(cityForPage)}`],
        },
        {
            title: `Top Developers by Value in ${capitalizeFirst(cityForPage)}`,
            data: indiaInsight[`topDevelopersByValueForCity${capitalizeFirst(cityForPage)}`],
        },
    ];    
    return (
        <PropertyRateAndTrendByCity cityList={allCities}
            insightArray={insightsArray}
            cityName={capitalizeFirst(cityForPage)}
        />
    )
}