import { notFound } from "next/navigation";
import BlogDetail from "./blogpage";
import {
  fetchBlogBySlug,
  fetchLatestBlogs,
} from "@/app/_global_components/masterFunction";
import JsonLdScript from "@/app/_global_components/jsonLd/JsonLdScript";
import {
  buildBlogArticleJsonLd,
  buildFaqJsonLd,
  resolveBlogFaqItemsForSchema,
} from "@/app/_global_components/jsonLd/buildJsonLd";
import { getBlogAuthorDisplayName } from "../../components/common/blogAuthor";
import {
  buildSocialMetadata,
  resolveBlogOgImage,
} from "@/lib/seoSocialMetadata";

export async function generateMetadata({ params }) {
  const { blogpage } = await params;
  const res = await fetchBlogBySlug(blogpage);

  if (!res) {
    const fallbackTitle = "Blog Not Found | My Property Fact";
    const fallbackDesc = "The requested blog article could not be found.";
    return {
      title: fallbackTitle,
      description: fallbackDesc,
      alternates: {
        canonical: `/blog/${blogpage}`,
      },
      ...buildSocialMetadata({
        title: fallbackTitle,
        description: fallbackDesc,
        path: `/blog/${blogpage}`,
      }),
    };
  }

  const title = res.blogTitle;
  const description = res.blogMetaDescription;
  const featuredImage = resolveBlogOgImage(res);
  const imageAlt =
    String(res.imageAlt || "").trim() ||
    (title ? `${title} — blog featured image on My Property Fact` : undefined);
  const authorName = getBlogAuthorDisplayName(res, "My Property Fact");

  return {
    title,
    description,
    keywords: res.blogKeywords,
    alternates: {
      canonical: `/blog/${blogpage}`,
    },
    ...buildSocialMetadata({
      title,
      description,
      path: `/blog/${blogpage}`,
      image: featuredImage,
      imageAlt,
      type: "article",
      publishedTime: res.createdAt || undefined,
      modifiedTime: res.updatedAt || res.createdAt || undefined,
      authors: authorName ? [authorName] : undefined,
    }),
  };
}

export default async function BlogPage({ params }) {
  const { blogpage } = await params;
  const blogDetail = await fetchBlogBySlug(blogpage);

  if (!blogDetail) {
    notFound();
  }

  const articleSchema = buildBlogArticleJsonLd(blogDetail);
  const faqSchema = buildFaqJsonLd(resolveBlogFaqItemsForSchema(blogDetail));

  const currentSlug = String(blogDetail?.slugUrl || blogpage || "").trim();
  const recentPool = await fetchLatestBlogs(4);
  const sidebarRecentPosts = (Array.isArray(recentPool) ? recentPool : [])
    .filter((b) => String(b?.slugUrl || "").trim() !== currentSlug)
    .slice(0, 3);

  return (
    <>
      <JsonLdScript data={articleSchema} />
      <JsonLdScript data={faqSchema} />
      <BlogDetail
        blogDetail={blogDetail}
        sidebarRecentPosts={sidebarRecentPosts}
      />
    </>
  );
}