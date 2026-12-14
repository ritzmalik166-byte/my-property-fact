import { fetchBuilderDetails } from "@/app/_global_components/masterFunction";
import { notFound } from "next/navigation";
import BuilderPage from "./builderpage";
import { getSeoTitleOverride } from "@/lib/seoTitleOverrides";
import { getSeoDescriptionOverride } from "@/lib/seoDescriptionOverrides";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

export const revalidate = 120;

function normalizeBuilderSlug(slug) {
  if (typeof slug !== "string") return "";
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

//Generating metatitle and meta description
export async function generateMetadata({ params }) {
  const { buildername } = await params;
  const normalizedBuilderSlug = normalizeBuilderSlug(buildername);
  let response = null;
  try {
    response = await fetchBuilderDetails(normalizedBuilderSlug);
  } catch {
    response = null;
  }

  if (!response) {
    const notFoundTitle = "Builder Not Found | My Property Fact";
    const notFoundDescription =
      "The requested builder page could not be found.";
    return {
      title: notFoundTitle,
      description: notFoundDescription,
      alternates: {
        canonical: `/builder/${normalizedBuilderSlug}`,
      },
      ...buildSocialMetadata({
        title: notFoundTitle,
        description: notFoundDescription,
        path: `/builder/${normalizedBuilderSlug}`,
      }),
    };
  }

  const titleOverride = getSeoTitleOverride(`builder/${normalizedBuilderSlug}`);
  const descriptionOverride = getSeoDescriptionOverride(
    `builder/${normalizedBuilderSlug}`,
  );
  const title =
    titleOverride ||
    response.metaTitle ||
    `${response.builderName || "Builder"} | My Property Fact`;
  const description =
    descriptionOverride ||
    response.metaDescription ||
    "Explore verified builder details, projects and company information.";

  return {
    title,
    description,
    keywords: response.metaKeywords || [],
    alternates: {
      canonical: `/builder/${normalizedBuilderSlug}`,
    },
    ...buildSocialMetadata({
      title,
      description,
      path: `/builder/${normalizedBuilderSlug}`,
    }),
  };
}

export default async function Builder({ params }) {
  const { buildername } = await params;
  const normalizedBuilderSlug = normalizeBuilderSlug(buildername);
  let builderDetail = null;
  try {
    builderDetail = await fetchBuilderDetails(normalizedBuilderSlug);
  } catch {
    builderDetail = null;
  }

  if (!builderDetail) {
    notFound();
  }

  return <BuilderPage builderDetail={builderDetail} />;
}
