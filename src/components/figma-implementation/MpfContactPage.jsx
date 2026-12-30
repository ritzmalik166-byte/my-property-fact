'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import 'react-toastify/dist/ReactToastify.css';
import './styles/contact-page.css';
import { MpfMotionRoot } from './components/MpfMotion';
import ContactHeroSection from './components/contact/ContactHeroSection';
import ContactFormSection from './components/contact/ContactFormSection';
import {
  ContactInfoCardsSection,
  ContactMapSection,
} from './components/contact/ContactInfoMapSection';
import SocialFeedSection from './components/SocialFeedSection';
import VerifiedPropertySection from './components/VerifiedPropertySection';
import ExploreByCitiesSection from './components/ExploreByCitiesSection';
import FooterSection from './components/FooterSection';
import InteractiveModals from './components/InteractiveModals';
import {
  TOP_PICK,
  NEW_LAUNCHES,
  POPULAR_PROJECTS,
  EXPLORE_PROJECTS,
} from './data/mpfData';
import { resolveMpfDirectoryHref } from './data/mpfLiveAdapters';

const ToastContainer = dynamic(
  () => import('react-toastify').then((mod) => mod.ToastContainer),
  { ssr: false }
);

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

          <ContactInfoCardsSection />

          <SocialFeedSection
            onOpenVideo={(video) =>
              setModalState({ type: 'video', title: video.title, video })
            }
          />

          <ContactMapSection
            onScheduleVisit={() =>
              setModalState({ type: 'lead', title: 'Schedule an Office Visit' })
            }
          />

          <VerifiedPropertySection href="/mpf/projects" />

          <ExploreByCitiesSection
            onSelectDirectoryLink={(label, href) => {
              router.push(resolveMpfDirectoryHref(label, href));
            }}
          />
        </main>

        <FooterSection />

        <InteractiveModals
          modalState={modalState}
          onClose={() => setModalState(null)}
          allProperties={allProperties}
          comparedIds={[]}
          onToggleCompare={() => { }}
          savedIds={[]}
        />
        <ToastContainer />
      </div>
    </MpfMotionRoot>
  );
}
