'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import './styles/about-page.css';
import { MpfMotionRoot } from './components/MpfMotion';
import AboutHeroSection from './components/about/AboutHeroSection';
import AboutGuessworkSection from './components/about/AboutGuessworkSection';
import AboutTrustStatsSection from './components/about/AboutTrustStatsSection';

const AboutOpportunitySection = dynamic(() => import('./components/about/AboutOpportunitySection'));
const AboutWhyMpfSection = dynamic(() => import('./components/about/AboutWhyMpfSection'));
const AboutJourneySection = dynamic(() => import('./components/about/AboutJourneySection'));
const AboutCommitmentSection = dynamic(() => import('./components/about/AboutCommitmentSection'));
const VaastuSection = dynamic(() => import('./components/VaastuSection'));
const SocialFeedSection = dynamic(() => import('./components/SocialFeedSection'));
const ExploreByCitiesSection = dynamic(() => import('./components/ExploreByCitiesSection'));
const FooterSection = dynamic(() => import('./components/FooterSection'));
const InteractiveModals = dynamic(() => import('./components/InteractiveModals'), { ssr: false });
import {
  TOP_PICK,
  NEW_LAUNCHES,
  POPULAR_PROJECTS,
  EXPLORE_PROJECTS,
} from './data/mpfData';

export default function MpfAboutPage() {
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
          onPostProperty={() => setModalState({ type: 'post' })}
          onOpenContact={(title) => setModalState({ type: 'lead', title })}
          onOpenProfile={() => setModalState({ type: 'profile' })}
          savedCount={0}
        />

        <main>
          <AboutGuessworkSection />

          <AboutTrustStatsSection />

          <AboutOpportunitySection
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
            onOpenVideo={(video) =>
              setModalState({ type: 'video', title: video.title, video })
            }
          />

          <SocialFeedSection
            onOpenVideo={(video) =>
              setModalState({ type: 'video', title: video.title, video })
            }
          />

          <ExploreByCitiesSection
            onSelectDirectoryLink={() => {
              router.push('/projects');
            }}
          />
        </main>

        <FooterSection />

        {modalState ? (
          <InteractiveModals
            modalState={modalState}
            onClose={() => setModalState(null)}
            allProperties={allProperties}
            comparedIds={[]}
            onToggleCompare={() => {}}
            savedIds={[]}
          />
        ) : null}
      </div>
    </MpfMotionRoot>
  );
}
