'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import './styles/contact-page.css';
import { MpfMotionRoot } from './components/MpfMotion';
import ContactHeroSection from './components/contact/ContactHeroSection';
import ContactFormSection from './components/contact/ContactFormSection';
import ContactInfoMapSection from './components/contact/ContactInfoMapSection';

const SocialFeedSection = dynamic(() => import('./components/SocialFeedSection'));
const VerifiedPropertySection = dynamic(() => import('./components/VerifiedPropertySection'));
const ExploreByCitiesSection = dynamic(() => import('./components/ExploreByCitiesSection'));
const FooterSection = dynamic(() => import('./components/FooterSection'));
const InteractiveModals = dynamic(() => import('./components/InteractiveModals'), { ssr: false });
import {
  TOP_PICK,
  NEW_LAUNCHES,
  POPULAR_PROJECTS,
  EXPLORE_PROJECTS,
} from './data/mpfData';

export default function MpfContactPage() {
  const router = useRouter();
  const [modalState, setModalState] = useState(null);

  const allProperties = useMemo(
    () => [TOP_PICK, ...NEW_LAUNCHES, ...POPULAR_PROJECTS, ...EXPLORE_PROJECTS],
    []
  );

  return (
    <MpfMotionRoot>
      <div className="mpf-page mpf-contact-page">
        <ContactHeroSection
          onPostProperty={() => setModalState({ type: 'post' })}
          onOpenContact={(title) => setModalState({ type: 'lead', title })}
          onOpenProfile={() => setModalState({ type: 'profile' })}
          savedCount={0}
        />

        <main>
          <ContactFormSection />

          <ContactInfoMapSection
            onScheduleVisit={() =>
              setModalState({ type: 'lead', title: 'Schedule an Office Visit' })
            }
          />

          <SocialFeedSection
            onOpenVideo={(video) =>
              setModalState({ type: 'video', title: video.title, video })
            }
          />

          <VerifiedPropertySection
            onViewVerified={() => {
              router.push('/projects');
            }}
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
