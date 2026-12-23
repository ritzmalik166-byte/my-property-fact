import Properties from "../../properties/properties";
import { transformPublicPropertyList } from "../../properties/transformPublicProperties";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

export const revalidate = 60;

const rentTitle =
  "Properties & Office Space for Rent in India & Delhi NCR | My Property Fact";
const rentDescription =
  "Browse verified offices, co-working spaces, shops and homes for rent and lease across India and Delhi NCR on My Property Fact.";

export const metadata = {
  title: rentTitle,
  description: rentDescription,
  alternates: { canonical: "/rent/properties" },
  ...buildSocialMetadata({
    title: rentTitle,
    description: rentDescription,
    path: "/rent/properties",
  }),
};

/** Any approved listing posted with Transaction = "Rent/Lease" from the portal. */
const isRent = (p) => /rent|lease/i.test(p?.transaction || "");

async function loadRentOfficeProperties() {
  const raw = process.env.NEXT_PUBLIC_API_URL || "";
  const base = raw.endsWith("/") ? raw.slice(0, -1) : raw;
  if (!base) return { list: [], error: "API URL is not configured" };

  const qs = new URLSearchParams({ transaction: "rent" });

  try {
    const res = await fetch(`${base}/public/properties?${qs}`, {
      next: { revalidate: 60 },
    });
    const data = await res.json();
    if (data.success && Array.isArray(data.properties)) {
      // Client-side guard too, in case the backend ignores the filters.
      const rows = data.properties.filter(isRent);
      return { list: transformPublicPropertyList(rows), error: null };
    }
    return { list: [], error: data.message || "Failed to load properties" };
  } catch (e) {
    return { list: [], error: e?.message || "Failed to load properties" };
  }
}

export default async function RentPropertiesPage() {
  const { list, error } = await loadRentOfficeProperties();
  return (
    <Properties
      initialProperties={list}
      initialLoadError={error}
      pageLabel="Properties for Rent"
      breadcrumbLabel="Rent"
    />
  );
}
