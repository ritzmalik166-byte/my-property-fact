'use server';

import {
  fetchBlogGetAll,
  fetchBlogs,
} from '@/app/_global_components/masterFunction';

function normalizeBlogPayload(raw) {
  if (Array.isArray(raw)) return raw;
  return raw?.content ?? raw?.data ?? raw?.blogs ?? [];
}

function slimBlogItem(blog) {
  if (!blog || typeof blog !== 'object') return null;
  const desc = String(blog.blogMetaDescription || '').trim();
  const bodyWords = String(blog.blogContent || '')
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const estMinutes = bodyWords > 120 ? Math.max(3, Math.ceil(bodyWords / 190)) : 5;

  return {
    id: blog.id ?? blog.slugUrl,
    slugUrl: String(blog.slugUrl || '').trim(),
    blogTitle: String(blog.blogTitle || '').trim(),
    blogMetaDescription: desc,
    blogImage: String(blog.blogImage || '').trim(),
    createdAt: blog.createdAt || '',
    authorName: blog.authorName || blog.author || '',
    readMinutes: estMinutes,
  };
}

export async function fetchMpfBlogsPageAction({
  page = 1,
  pageSize = 9,
  query = '',
  sort = 'latest',
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeSize = Math.max(1, Math.min(24, Number(query ? pageSize : pageSize) || 9));
  const q = String(query || '').trim().toLowerCase();

  try {
    if (!q && sort === 'latest') {
      const res = await fetchBlogs(safePage - 1, safeSize, '');
      const list = normalizeBlogPayload(res).map(slimBlogItem).filter(Boolean);
      return {
        content: list,
        totalPages: Math.max(1, Number(res?.totalPages) || 1),
        totalElements: Number(res?.totalElements) || list.length,
      };
    }

    const allRaw = await fetchBlogGetAll();
    const active = normalizeBlogPayload(allRaw).filter(
      (b) => Number(b?.status) === 1 && String(b?.slugUrl || '').trim()
    );

    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const filtered = tokens.length
      ? active.filter((b) => {
          const hay = [
            b.blogTitle,
            b.blogMetaDescription,
            b.blogKeywords,
            b.slugUrl,
            b.authorName,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return tokens.every((tok) => hay.includes(tok));
        })
      : active;

    const sorted = [...filtered].sort((a, b) => {
      const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return sort === 'oldest' ? ta - tb : tb - ta;
    });

    const totalElements = sorted.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / safeSize));
    const clampedPage = Math.min(safePage, totalPages);
    const slice = sorted
      .slice((clampedPage - 1) * safeSize, clampedPage * safeSize)
      .map(slimBlogItem)
      .filter(Boolean);

    return {
      content: slice,
      totalPages,
      totalElements,
    };
  } catch {
    return {
      content: [],
      totalPages: 1,
      totalElements: 0,
    };
  }
}

export async function fetchSavedBlogsAction(slugs = []) {
  if (!Array.isArray(slugs) || slugs.length === 0) return [];
  const wanted = new Set(slugs.map((s) => String(s || '').trim()).filter(Boolean));
  if (!wanted.size) return [];

  try {
    const allRaw = await fetchBlogGetAll();
    return normalizeBlogPayload(allRaw)
      .filter((b) => Number(b?.status) === 1 && wanted.has(String(b?.slugUrl || '').trim()))
      .map(slimBlogItem)
      .filter(Boolean);
  } catch {
    return [];
  }
}
