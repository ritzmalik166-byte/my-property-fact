import MpfBlogClient from '@/components/figma-implementation/components/subpages/MpfBlogClient';
import {
  fetchAllProjects,
  fetchBlogs,
  fetchCityData,
  fetchLatestBlogs,
  getWeeklyProject,
} from '@/app/_global_components/masterFunction';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';

export const revalidate = 60;

export const metadata = {
  title: 'Investor Education Blog | Real Estate Guides & Insights | My Property Fact',
  description:
    'Data-backed guides on luxury residential corridors, commercial yields, RERA due diligence, and smart property investing across India.',
  alternates: {
    canonical: '/mpf/blog',
  },
};

function slimBlogSummary(blog) {
  if (!blog || typeof blog !== 'object') return null;
  const bodyWords = String(blog.blogContent || '')
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return {
    id: blog.id ?? blog.slugUrl,
    slugUrl: String(blog.slugUrl || '').trim(),
    blogTitle: String(blog.blogTitle || '').trim(),
    blogMetaDescription: String(blog.blogMetaDescription || '').trim(),
    blogImage: String(blog.blogImage || '').trim(),
    createdAt: blog.createdAt || '',
    authorName: blog.authorName || blog.author || '',
    readMinutes: bodyWords > 120 ? Math.max(3, Math.ceil(bodyWords / 190)) : 5,
  };
}

export default async function MpfBlogRoutePage() {
  const [blogsData, recentRaw, allProjectsRaw, cityListRaw] = await Promise.all([
    fetchBlogs(0, 9, ''),
    fetchLatestBlogs(3),
    fetchAllProjects(),
    fetchCityData(),
  ]);

  const initialBlogs = (blogsData?.content ?? []).map(slimBlogSummary).filter(Boolean);
  const initialTotalPages = Math.max(1, Number(blogsData?.totalPages) || 1);
  const recentPosts = (Array.isArray(recentRaw) ? recentRaw : [])
    .map(slimBlogSummary)
    .filter(Boolean);

  const allProjects = slimProjectListForListing(
    Array.isArray(allProjectsRaw) ? allProjectsRaw : []
  );
  const latestProject = getWeeklyProject(allProjects);
  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, allProjects);

  return (
    <MpfBlogClient
      initialBlogs={initialBlogs}
      initialTotalPages={initialTotalPages}
      recentPosts={recentPosts}
      latestProject={latestProject}
      directoryRows={directoryRows}
    />
  );
}
