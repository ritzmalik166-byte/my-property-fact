import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  fetchAllProjects,
  fetchAllProjectsByProjectType,
  resolveValidProjectTypeSlug,
} from "@/app/_global_components/masterFunction";
import { projectMatchesListingHubCategory } from "@/lib/listingFloorValidation";
import { slimProjectForListing } from "@/lib/slimProjectListing";
import { LoadingSpinner } from "@/app/_global_components/LoadingSpinner";
import PropertyPage from "./propertypage";
import ProjectsRedesigned from "../ProjectsRedesigned";
import CommonHeaderBanner from "../../components/common/commonheaderbanner";
import ListingPageSeoContent from "../../components/common/ListingPageSeoContent";
import {
  fetchListingPageContentBySlug,
  slimListingContentForClient,
} from "@/lib/fetchListingPageContent";
import { getSeoTitleOverride } from "@/lib/seoTitleOverrides";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

const COMMERCIAL_META = {
  title: "Top Commercial Real Estate Projects in India | MyPropertyFact",
  description:
    "Discover top commercial real estate projects in India across major cities. Compare office spaces and retail investments with verified data on MyPropertyFact.",
  keywords: [
    "Top Commercial Real Estate Projects in India",
    "commercial properties in India",
    "office space for sale in India",
    "retail shops for sale India",
    "commercial real estate India",
    "commercial property investment India",
    "office spaces in India",
    "shops and showrooms for sale India",
    "business property for sale India",
  ],
};

const RESIDENTIAL_META = {
  title: "Residential Projects in India | Flats, Villas & Homes",
  description:
    "Browse affordable and luxury residential properties across India. MyPropertyFact offers verified listings, smart tools, and insights for better home buying.",
  keywords: [
    "Buy Residential Property in India",
    "residential properties in India",
    "buy flats in India",
    "apartments for sale in India",
    "residential projects in India",
    "luxury apartments in India",
    "affordable housing projects India",
    "villas for sale in India",
    "ready to move flats in India",
  ],
};

const NEW_LAUNCHES_META = {
  title: "Explore New Launch Real Estate Projects in India | Book Now",
  description:
    "Find the latest new launch property projects in India with modern amenities and prime locations. Compare and invest smarter with MyPropertyFact.",
  keywords: [
    "New Launch Real Estate Projects in India",
    "new launch projects in India",
    "upcoming real estate projects India",
    "newly launched flats in India",
    "new property launches India",
    "pre launch property India",
    "new residential projects India",
    "latest real estate projects India",
    "investment property new launch India",
  ],
};

const REDESIGNED_PROJECT_TYPE_PAGES = {
  commercial: {
    initialActiveTab: "commercial",
    hubCategory: "commercial",
    breadcrumbParent: { href: "/projects", label: "Projects" },
    breadcrumbLabel: "Commercial",
    pageHeading:
      "Explore Premium Commercial Properties in India with Prime Locations & High ROI.",
  },
  residential: {
    initialActiveTab: "residential",
    breadcrumbParent: { href: "/projects", label: "Projects" },
    breadcrumbLabel: "Residential",
    pageHeading:
      "Explore Top Residential Properties in India with Luxury Apartments, & Amenities",
  },
  "new-launches": {
    hubCategory: "new-projects",
    breadcrumbParent: { href: "/projects", label: "Projects" },
    breadcrumbLabel: "New Launches",
    pageHeading:
      "Explore New Real Estate Projects in India, Top Locations, & Investment Deals.",
  },
};

function RedesignedProjectTypePage({
  config,
  listingContent = null,
  initialProjects = [],
}) {
  const pageHeading = listingContent?.heading?.trim() || config.pageHeading;
  const pageIntro = listingContent?.intro?.trim() || config.pageIntro || "";

  return (
    <main id="primary-content" aria-labelledby="mpf-page-heading">
      <ProjectsRedesigned
        {...config}
        pageHeading={pageHeading}
        pageIntro={pageIntro}
        initialProjects={initialProjects}
      />
      <ListingPageSeoContent content={slimListingContentForClient(listingContent)} />
    </main>
  );
}

//Generating metatitle and meta description
function listingMetaFromContent(listingContent) {
  const title = String(listingContent?.metaTitle || "").trim();
  const description = String(listingContent?.metaDescription || "").trim();
  const keywords = String(listingContent?.metaKeywords || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return { title, description, keywords };
}

export async function generateMetadata({ params }) {
  const { projecttype } = await params;
  const normalizedProjectType = String(projecttype || "").trim().toLowerCase();
  const titleOverride = getSeoTitleOverride(`projects/${normalizedProjectType}`);
  const listingContent = await fetchListingPageContentBySlug(
    `projects/${normalizedProjectType}`,
  );
  const dbMeta = listingMetaFromContent(listingContent);

  const mergePresetMetadata = (presetMeta) => {
    const merged = {
      ...presetMeta,
      ...(dbMeta.title ? { title: dbMeta.title } : {}),
      ...(titleOverride ? { title: titleOverride } : {}),
      ...(dbMeta.description ? { description: dbMeta.description } : {}),
      ...(dbMeta.keywords.length ? { keywords: dbMeta.keywords } : {}),
    };
    return {
      ...merged,
      alternates: {
        canonical: `/projects/${projecttype}`,
      },
      ...buildSocialMetadata({
        title: merged.title,
        description: merged.description,
        path: `/projects/${projecttype}`,
      }),
    };
  };

  if (projecttype?.toLowerCase() === "commercial") {
    return mergePresetMetadata(COMMERCIAL_META);
  }
  if (projecttype?.toLowerCase() === "residential") {
    return mergePresetMetadata(RESIDENTIAL_META);
  }
  if (projecttype?.toLowerCase() === "new-launches") {
    return mergePresetMetadata(NEW_LAUNCHES_META);
  }

  const validSlug = await resolveValidProjectTypeSlug(projecttype);
  if (!validSlug) {
    notFound();
  }

  try {
    const response = await fetchAllProjectsByProjectType(validSlug);
    if (!response) {
      notFound();
    }
    const title =
      titleOverride || response.metaTitle || `Projects - ${projecttype}`;
    const description = response.metaDesc || `Browse ${projecttype} projects`;
    return {
      title,
      description,
      alternates: {
        canonical: `/projects/${projecttype}`,
      },
      ...buildSocialMetadata({
        title,
        description,
        path: `/projects/${projecttype}`,
      }),
    };
  } catch {
    notFound();
  }
}

export default async function ProjectType({ params }) {
  const { projecttype } = await params;
  const norm = String(projecttype || "").trim().toLowerCase();
  const redesignedConfig = REDESIGNED_PROJECT_TYPE_PAGES[norm];

  if (redesignedConfig) {
    const [listingContent, allProjects] = await Promise.all([
      fetchListingPageContentBySlug(`projects/${norm}`),
      fetchAllProjects(),
    ]);
    const initialProjects = (allProjects || [])
      .filter((item) =>
        projectMatchesListingHubCategory(item, redesignedConfig.hubCategory),
      )
      .map(slimProjectForListing);

    return (
      <RedesignedProjectTypePage
        config={redesignedConfig}
        listingContent={listingContent}
        initialProjects={initialProjects}
      />
    );
  }

  const validSlug = await resolveValidProjectTypeSlug(projecttype);
  if (!validSlug) {
    notFound();
  }
  const projectTypeDetail = await fetchAllProjectsByProjectType(validSlug);
  if (!projectTypeDetail) {
    notFound();
  }

  const bannerTitle =
    String(projectTypeDetail.projectTypeName || "").trim() ||
    validSlug.charAt(0).toUpperCase() + validSlug.slice(1);

  return (
    <>
      <CommonHeaderBanner
        headerText={bannerTitle}
        image="realestate-bg.jpg"
        firstPage="projects"
        pageName={bannerTitle}
      />
      <main id="primary-content" aria-labelledby="mpf-page-heading">
        <Suspense
          fallback={
            <div
              className="d-flex justify-content-center align-items-center my-5"
              style={{ minHeight: "320px" }}
            >
              <LoadingSpinner show={true} />
            </div>
          }
        >
          <PropertyPage
            projectTypeSlug={validSlug}
            projectTypeDetails={{
              projectTypeName: projectTypeDetail.projectTypeName || bannerTitle,
            }}
          />
        </Suspense>
      </main>
    </>
  );
}
