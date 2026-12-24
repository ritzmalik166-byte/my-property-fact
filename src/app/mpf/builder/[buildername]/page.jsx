import { notFound } from 'next/navigation';
import MpfBuilderClient from '@/components/figma-implementation/components/subpages/MpfBuilderClient';
import {
  fetchAllProjects,
  fetchBuilderDetails,
  fetchCityData,
} from '@/app/_global_components/masterFunction';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { getSeoTitleOverride } from '@/lib/seoTitleOverrides';
import { getSeoDescriptionOverride } from '@/lib/seoDescriptionOverrides';
import { mapDirectoryData } from '@/components/figma-implementation/data/mpfLiveAdapters';

export const revalidate = 120;

const HTML_ENTITIES = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&rsquo;': '\u2019',
  '&lsquo;': '\u2018',
  '&rdquo;': '\u201D',
  '&ldquo;': '\u201C',
  '&ndash;': '\u2013',
  '&mdash;': '\u2014',
  '&hellip;': '\u2026',
};

function htmlToPlainText(html) {
  if (typeof html !== 'string' || !html.trim()) return '';
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|tr|blockquote)>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&[a-z]+;|&#39;/gi, (entity) => HTML_ENTITIES[entity.toLowerCase()] ?? entity)
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function normalizeBuilderSlug(slug) {
  if (typeof slug !== 'string') return '';
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export async function generateMetadata({ params }) {
  const { buildername } = await params;
  const slug = normalizeBuilderSlug(buildername);

  let builderDetail = null;
  try {
    builderDetail = await fetchBuilderDetails(slug);
  } catch {
    builderDetail = null;
  }

  if (!builderDetail) {
    return {
      title: 'Builder Not Found | My Property Fact',
      description: 'The requested builder page could not be found.',
    };
  }

  const titleOverride = getSeoTitleOverride(`builder/${slug}`);
  const descOverride = getSeoDescriptionOverride(`builder/${slug}`);
  const builderName = builderDetail.builderName?.trim() || 'Builder';

  return {
    title:
      titleOverride ||
      builderDetail.metaTitle ||
      `${builderName} Projects & Portfolio | My Property Fact`,
    description:
      descOverride ||
      builderDetail.metaDescription ||
      `Explore verified residential and commercial projects by ${builderName} on My Property Fact.`,
    alternates: {
      canonical: `/mpf/builder/${slug}`,
    },
  };
}

export default async function MpfBuilderDetailPage({ params }) {
  const { buildername } = await params;
  const slug = normalizeBuilderSlug(buildername);

  const [builderDetail, cityListRaw, allProjectsRaw] = await Promise.all([
    fetchBuilderDetails(slug).catch(() => null),
    fetchCityData().catch(() => []),
    fetchAllProjects().catch(() => []),
  ]);

  if (!builderDetail) {
    notFound();
  }

  const builderName = builderDetail.builderName?.trim() || 'Builder';
  const builderProjects = slimProjectListForListing(
    Array.isArray(builderDetail.projectList) ? builderDetail.projectList : []
  );
  const builderDescription = htmlToPlainText(builderDetail.builderDescription);
  const cityList = Array.isArray(cityListRaw) ? cityListRaw.map(slimCityForNav) : [];
  const directoryRows = mapDirectoryData(cityList, allProjectsRaw || []);

  return (
    <MpfBuilderClient
      builderName={builderName}
      builderDescription={builderDescription}
      initialProjects={builderProjects}
      directoryRows={directoryRows}
    />
  );
}
