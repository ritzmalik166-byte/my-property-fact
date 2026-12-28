import { Alumni_Sans } from 'next/font/google';
import MpfAboutPage from '@/components/figma-implementation/MpfAboutPage';
import {
  fetchBuilderData,
  fetchCityData,
  getAllProjects,
} from '@/app/_global_components/masterFunction';
import { normalizeBuildersResponse } from '@/app/(home)/components/_homecomponents/topDevelopersMarqueeData';
import { slimCityForNav } from '@/lib/slimSiteCatalog';
import { slimProjectListForListing } from '@/lib/slimProjectListing';
import {
  mapDirectoryData,
  mapSocialFeeds,
  mapVaastuVideos,
} from '@/components/figma-implementation/data/mpfLiveAdapters';
import { ABOUT_PODCAST_VIDEOS } from '@/components/figma-implementation/data/mpfAboutData';

export const revalidate = 60;

const alumniSans = Alumni_Sans({
  subsets: ['latin'],
  weight: ['700', '900'],
  variable: '--mpf-font-alumni',
  display: 'swap',
});

export const metadata = {
  title: 'About Us | My Property Fact',
  description:
    'At My Property Fact, transparency, trust, and innovation are at the heart of everything we do across India’s real estate journey.',
};

async function fetchAboutPodcastsWithOEmbed() {
  const results = await Promise.allSettled(
    ABOUT_PODCAST_VIDEOS.map(async (item) => {
      const watchUrl =
        item.watchUrl || `https://www.youtube.com/watch?v=${item.youtubeId}`;
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
        watchUrl
      )}&format=json`;
      const res = await fetch(oembedUrl, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) return item;
      const data = await res.json();
      return {
        ...item,
        title: String(data?.title || item.title).trim(),
        channel: String(data?.author_name || item.channel).trim(),
      };
    })
  );

  return results.map((entry, idx) =>
    entry.status === 'fulfilled' && entry.value
      ? entry.value
      : ABOUT_PODCAST_VIDEOS[idx]
  );
}

export default async function MpfAboutRoutePage() {
  const [projectsRaw, buildersRes, citiesRaw, podcasts] = await Promise.all([
    getAllProjects().catch(() => []),
    fetchBuilderData().catch(() => ({})),
    fetchCityData().catch(() => []),
    fetchAboutPodcastsWithOEmbed().catch(() => ABOUT_PODCAST_VIDEOS),
  ]);

  const buildersList = normalizeBuildersResponse(buildersRes);
  const safeCities = Array.isArray(citiesRaw) ? citiesRaw : [];
  const safeProjects = Array.isArray(projectsRaw) ? projectsRaw : [];

  const platformStats = {
    cities: safeCities.length,
    builders: Array.isArray(buildersList) ? buildersList.length : 0,
    projects: safeProjects.length,
  };

  const cityList = safeCities.map(slimCityForNav);
  const slimProjects = slimProjectListForListing(safeProjects);
  const directoryRows = mapDirectoryData(cityList, slimProjects);
  const vaastuVideos = mapVaastuVideos();
  const socialFeeds = mapSocialFeeds();

  return (
    <div className={alumniSans.variable}>
      <MpfAboutPage
        podcasts={podcasts}
        platformStats={platformStats}
        directoryRows={directoryRows}
        vaastuVideos={vaastuVideos}
        socialFeeds={socialFeeds}
      />
    </div>
  );
}
