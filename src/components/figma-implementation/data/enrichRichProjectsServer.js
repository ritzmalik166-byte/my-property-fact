import {
  fetchNearbyBenefitsAll,
  fetchProjectDetailsBySlug,
} from '@/app/_global_components/masterFunction';

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

export async function fetchNearbyBenefitCatalogServer() {
  try {
    const rows = await withTimeout(fetchNearbyBenefitsAll(), 3500);
    if (!Array.isArray(rows)) return [];
    return rows
      .filter((row) => row?.benefitName && row?.benefitIcon)
      .map((row) => ({
        benefitName: row.benefitName,
        benefitIcon: row.benefitIcon,
        altTag: row.altTag || row.benefitName,
      }));
  } catch {
    return [];
  }
}

async function fetchOneProjectSummary(project) {
  const slug = String(project?.slugURL || project?.slugUrl || project?.slug || '').trim();
  if (!slug) {
    return { ...project, locationBenefits: [] };
  }

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const detail = await withTimeout(fetchProjectDetailsBySlug(slug), 2500);
      if (detail && typeof detail === 'object') {
        const rawBenefits = Array.isArray(detail.locationBenefits)
          ? detail.locationBenefits
          : Array.isArray(detail.projectLocationBenefitList)
            ? detail.projectLocationBenefitList
            : [];
        const locationBenefits = rawBenefits
          .map((item) => ({
            benefitName: item?.benefitName || '',
            distance: item?.distance || '',
          }))
          .filter((item) => item.benefitName);

        const galleryImageNames = (Array.isArray(detail.galleryImages) ? detail.galleryImages : [])
          .map((img) => img?.imageName || img?.image || img?.galleyImage || '')
          .filter(Boolean);

        const reraNo = String(detail.reraNo || detail.reraNumber || project.reraNo || '').trim();

        return {
          ...project,
          locationBenefits,
          galleryImageNames,
          ...(reraNo ? { reraNo } : {}),
        };
      }
    } catch {
      // Retry once with bounded concurrency
    }
  }

  return project;
}

export async function enrichRichProjectsOnServer(projects = [], limit = 12) {
  if (!Array.isArray(projects) || !projects.length) return projects;
  const sliceCount = Math.min(limit, projects.length);
  const head = projects.slice(0, sliceCount);
  const results = [...head];

  const concurrency = 3;
  let nextIndex = 0;
  const startedAt = Date.now();
  const totalBudgetMs = 6000;

  async function worker() {
    while (nextIndex < head.length) {
      if (Date.now() - startedAt > totalBudgetMs) break;
      const current = nextIndex;
      nextIndex += 1;
      results[current] = await fetchOneProjectSummary(head[current]);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, head.length) }, () => worker())
  );

  return [...results, ...projects.slice(sliceCount)];
}
