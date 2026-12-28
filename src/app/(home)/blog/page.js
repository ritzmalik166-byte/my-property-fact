import {
  fetchBlogs,
  fetchLatestBlogs,
  fetchAllProjects,
  getWeeklyProject,
} from "@/app/_global_components/masterFunction";
import { slimProjectForListing } from "@/lib/slimProjectListing";
import Blog from "./blog";
import JsonLdScript from "@/app/_global_components/jsonLd/JsonLdScript";
import { buildFaqJsonLd } from "@/app/_global_components/jsonLd/buildJsonLd";
import { BLOG_LISTING_FAQ_ITEMS } from "./blogFaqItems";
import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

export const metadata = {
  title:
    "Real Estate Blogs & Property Tips | My Property Fact",
  description:
    "Explore real estate blogs, property investment tips, market trends and home-buying guides for India and Delhi NCR on My Property Fact. Make informed decisions.",

    keywords: [
  "real estate blog India",
  "property investment tips",
  "Noida real estate news",
  "Delhi NCR property market trends",
  "home buying guide",
  "Jewar Airport property updates",
  "Greater Noida West vs Noida",
  "RERA rules and updates",
  "home loan and property advice",
  "MyPropertyFact blog",
],

  alternates: {
    canonical: "/blog",
  },
  ...buildSocialMetadata({
    title: "Real Estate Blogs & Property Tips | My Property Fact",
    description:
      "Explore real estate blogs, property investment tips, market trends and home-buying guides for India and Delhi NCR on My Property Fact. Make informed decisions.",
    path: "/blog",
  }),
};

export default async function BlogPage({ searchParams }) {
  const sp = await searchParams;
  const pageNum = Math.max(
    1,
    parseInt(String(sp?.page ?? "1"), 10) || 1,
  );
  const pageIndex = pageNum - 1;
  const pageSize = 3;

  const [blogsData, sidebarRecentPosts, projects] = await Promise.all([
    fetchBlogs(pageIndex, pageSize, ""),
    fetchLatestBlogs(3),
    fetchAllProjects(),
  ]);

  const blogsList = (blogsData?.content ?? []).map((b) => ({
    id: b?.id,
    slugUrl: b?.slugUrl,
    blogTitle: b?.blogTitle,
    blogImage: b?.blogImage,
    blogMetaDescription: b?.blogMetaDescription,
    createdAt: b?.createdAt,
    authorName: b?.authorName,
    author: b?.author,
    blogAuthor: b?.blogAuthor,
  }));
  const slimRecentPosts = (Array.isArray(sidebarRecentPosts) ? sidebarRecentPosts : []).map(
    (b) => ({
      id: b?.id,
      slugUrl: b?.slugUrl,
      blogTitle: b?.blogTitle,
      blogImage: b?.blogImage,
      createdAt: b?.createdAt,
    }),
  );
  const totalPages = Math.max(1, blogsData?.totalPages ?? 1);
  const projectArr = Array.isArray(projects) ? projects : [];
  const rawLatestProject = getWeeklyProject(projectArr);
  const sidebarLatestProject = rawLatestProject
    ? slimProjectForListing(rawLatestProject)
    : null;

  return (
    <>
      <JsonLdScript data={buildFaqJsonLd(BLOG_LISTING_FAQ_ITEMS)} />
      <Blog
        initialBlogs={blogsList}
        initialPageIndex={pageIndex}
        totalPages={totalPages}
        sidebarRecentPosts={slimRecentPosts}
        sidebarLatestProject={sidebarLatestProject}
      />
    </>
  );
}
