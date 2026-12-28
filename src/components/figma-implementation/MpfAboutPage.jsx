'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import './styles/about-page.css';
import { MpfMotionRoot } from './components/MpfMotion';
import AboutHeroSection from './components/about/AboutHeroSection';
import AboutGuessworkSection from './components/about/AboutGuessworkSection';
import AboutTrustStatsSection from './components/about/AboutTrustStatsSection';
import AboutOpportunitySection from './components/about/AboutOpportunitySection';
import AboutWhyMpfSection from './components/about/AboutWhyMpfSection';
import AboutJourneySection from './components/about/AboutJourneySection';
import AboutCommitmentSection from './components/about/AboutCommitmentSection';
import VaastuSection from './components/VaastuSection';
import SocialFeedSection from './components/SocialFeedSection';
import ExploreByCitiesSection from './components/ExploreByCitiesSection';
import FooterSection from './components/FooterSection';
import InteractiveModals from './components/InteractiveModals';
import {
  TOP_PICK,
  NEW_LAUNCHES,
  POPULAR_PROJECTS,
  EXPLORE_PROJECTS,
} from './data/mpfData';

export default function MpfAboutPage({
  podcasts,
  platformStats,
  directoryRows,
  vaastuVideos,
  socialFeeds,
}) {
  const router = useRouter();
  const [modalState, setModalState] = useState(null);

  const allProperties = useMemo(
    () => [TOP_PICK, ...NEW_LAUNCHES, ...POPULAR_PROJECTS, ...EXPLORE_PROJECTS],
    []
  );

  return (
    <MpfMotionRoot>
      <div className="mpf-page mpf-about-page">
        <AboutHeroSection
          platformStats={platformStats}
          onPostProperty={() => setModalState({ type: 'post' })}
          onOpenContact={(title) => setModalState({ type: 'lead', title })}
          onOpenProfile={() => setModalState({ type: 'profile' })}
          savedCount={0}
        />

        <main>
          <AboutGuessworkSection />

          <AboutTrustStatsSection platformStats={platformStats} />

          <AboutOpportunitySection
            podcasts={podcasts}
            onOpenVideo={(video) =>
              setModalState({ type: 'video', title: video.title, video })
            }
          />

          <AboutWhyMpfSection />

          <AboutJourneySection />

          <AboutCommitmentSection
            onOpenContact={(title) => setModalState({ type: 'lead', title })}
          />

          <VaastuSection
            videos={vaastuVideos}
            onOpenVideo={(video) =>
              setModalState({ type: 'video', title: video.title, video })
            }
          />

          <SocialFeedSection
            feeds={socialFeeds}
            onOpenVideo={(video) =>
              setModalState({ type: 'video', title: video.title, video })
            }
          />

          <ExploreByCitiesSection
            rows={directoryRows}
            onSelectDirectoryLink={(label, href) => {
              if (href) {
                router.push(href);
                return;
              }
              const slug = String(label || '')
                .trim()
                .toLowerCase()
                .replace(/\s+/g, '-');
              router.push(slug ? `/mpf/${slug}` : '/mpf/projects');
            }}
          />
        </main>

        <FooterSection />

        <InteractiveModals
          modalState={modalState}
          onClose={() => setModalState(null)}
          allProperties={allProperties}
          comparedIds={[]}
          onToggleCompare={() => {}}
          savedIds={[]}
        />
      </div>
    </MpfMotionRoot>
  );
}
