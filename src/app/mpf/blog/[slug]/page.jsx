import { notFound } from 'next/navigation';
import {
  fetchAllProjects,
  fetchBlogBySlug,
  fetchCityData,
  fetchLatestBlogs,
} from '@/app/_global_components/masterFunction';
import JsonLdScript from '@/app/_global_components/jsonLd/JsonLdScript';
import {
  buildBlogArticleJsonLd,
  buildFaqJsonLd,
  resolveBlogFaqItemsForSchema,
} from '@/app/_global_components/jsonLd/buildJsonLd';
import { getBlogAuthorDisplayName } from '@/app/(home)/components/common/blogAuthor';
import {
  buildToc,
  demoteBodyH1ToH2,
  wrapTablesInHtml,
} from '@/app/(home)/blog/[blogpage]/blogBodyUtils';
import {
  buildSocialMetadata,
  resolveBlogOgImage,
} from '@/lib/seoSocialMetadata';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';
import MpfBlogDetailClient from '@/components/figma-implementation/components/subpages/MpfBlogDetailClient';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const res = await fetchBlogBySlug(slug);

  if (!res) {
    const fallbackTitle = 'Blog Not Found | My Property Fact';
    const fallbackDesc = 'The requested blog article could not be found.';
    return {
      title: fallbackTitle,
      description: fallbackDesc,
      alternates: {
        canonical: `/mpf/blog/${slug}`,
      },
      ...buildSocialMetadata({
        title: fallbackTitle,
        description: fallbackDesc,
        path: `/mpf/blog/${slug}`,
      }),
    };
  }

  const title = res.blogTitle;
  const description = res.blogMetaDescription;
  const featuredImage = resolveBlogOgImage(res);
  const imageAlt =
    String(res.imageAlt || '').trim() ||
    (title ? `${title} — blog featured image on My Property Fact` : undefined);
  const authorName = getBlogAuthorDisplayName(res, 'My Property Fact');
  const mpfPath = `/mpf/blog/${slug}`;

  return {
    title,
    description,
    keywords: res.blogKeywords,
    alternates: {
      canonical: mpfPath,
    },
    ...buildSocialMetadata({
      title,
      description,
      path: mpfPath,
      image: featuredImage,
      imageAlt,
      type: 'article',
      publishedTime: res.createdAt || undefined,
      modifiedTime: res.updatedAt || res.createdAt || undefined,
      authors: authorName ? [authorName] : undefined,
    }),
  };
}

export default async function MpfBlogDetailPage({ params }) {
  const { slug } = await params;
  const [blogDetail, recentPool, allProjectsRaw, cityListRaw] = await Promise.all([
    fetchBlogBySlug(slug),
    fetchLatestBlogs(6),
    fetchAllProjects(),
    fetchCityData(),
  ]);

  if (!blogDetail) {
    notFound();
  }

  const currentSlug = String(blogDetail?.slugUrl || slug || '').trim();
  const siteBase = (
    process.env.NEXT_PUBLIC_UI_URL || 'https://mypropertyfact.in'
  ).replace(/\/$/, '');
  const mpfArticleUrl = `${siteBase}/mpf/blog/${currentSlug}`;

  const rawArticleSchema = buildBlogArticleJsonLd(blogDetail, siteBase);
  const articleSchema = rawArticleSchema
    ? {
        ...rawArticleSchema,
        url: mpfArticleUrl,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': mpfArticleUrl,
        },
      }
    : null;

  const faqSchema = buildFaqJsonLd(resolveBlogFaqItemsForSchema(blogDetail));

  const rawBodyHtml = demoteBodyH1ToH2(blogDetail?.blogDescription || '');
  const { html: withToc, toc } = buildToc(rawBodyHtml);
  const safeBodyHtml = wrapTablesInHtml(withToc);

  const rawFaqList =
    blogDetail?.blogFaqList ??
    blogDetail?.faqs ??
    blogDetail?.faqList ??
    blogDetail?.data?.blogFaqList ??
    blogDetail?.data?.faqs ??
    blogDetail?.blogFaqList?.list ??
    [];

  const faqItems = (Array.isArray(rawFaqList) ? rawFaqList : [])
    .map((item, idx) => ({
      id: `blog-faq-${idx}`,
      q: String(item.question ?? item.q ?? item.faqQuestion ?? '').trim(),
      a: String(item.answer ?? item.a ?? item.faqAnswer ?? '').trim(),
    }))
    .filter((item) => item.q && item.a);

  const recentPosts = (Array.isArray(recentPool) ? recentPool : [])
    .filter((b) => String(b?.slugUrl || '').trim() !== currentSlug)
    .slice(0, 3)
    .map((b) => ({
      id: b?.id ?? b?.slugUrl,
      slugUrl: String(b?.slugUrl || '').trim(),
      blogTitle: String(b?.blogTitle || '').trim(),
      blogImage: String(b?.blogImage || '').trim(),
      createdAt: b?.createdAt || '',
    }));

  const allProjects = slimProjectListForListing(
    Array.isArray(allProjectsRaw) ? allProjectsRaw : []
  );
  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, allProjects);

  return (
    <>
      <JsonLdScript data={articleSchema} />
      <JsonLdScript data={faqSchema} />
      <MpfBlogDetailClient
        blogDetail={blogDetail}
        safeBodyHtml={safeBodyHtml}
        toc={toc}
        faqItems={faqItems}
        recentPosts={recentPosts}
        directoryRows={directoryRows}
      />
    </>
  );
}
