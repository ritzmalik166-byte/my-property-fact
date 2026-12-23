import Properties from "../../properties/properties";
import { transformPublicPropertyList } from "../../properties/transformPublicProperties";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

export const revalidate = 60;

const rentTitle =
  "Office Space for Rent in India & Delhi NCR | My Property Fact";
const rentDescription =
  "Browse verified office and co-working spaces for rent and lease across India and Delhi NCR on My Property Fact.";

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

/** Sub-types from the portal "Post Property" form that count as office space. */
const OFFICE_SUBTYPES = ["office", "co-working", "coworking"];

const isRent = (p) => /rent|lease/i.test(p?.transaction || "");
const isOffice = (p) => {
  const sub = (p?.subType || "").toLowerCase();
  return OFFICE_SUBTYPES.some((t) => sub.includes(t));
};

async function loadRentOfficeProperties() {
  const raw = process.env.NEXT_PUBLIC_API_URL || "";
  const base = raw.endsWith("/") ? raw.slice(0, -1) : raw;
  if (!base) return { list: [], error: "API URL is not configured" };

  const qs = new URLSearchParams({
    transaction: "rent",
    subType: OFFICE_SUBTYPES.join(","),
  });

  try {
    const res = await fetch(`${base}/public/properties?${qs}`, {
      next: { revalidate: 60 },
    });
    const data = await res.json();
    if (data.success && Array.isArray(data.properties)) {
      // Client-side guard too, in case the backend ignores the filters.
      const rows = data.properties.filter((p) => isRent(p) && isOffice(p));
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
      pageLabel="Office Space for Rent"
      breadcrumbLabel="Rent"
    />
  );
}
