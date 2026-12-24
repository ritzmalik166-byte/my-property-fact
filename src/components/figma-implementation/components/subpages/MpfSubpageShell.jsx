'use client';

import { useRouter } from 'next/navigation';
import '../../styles/mpf-subpages.css';
import { MpfMotionRoot } from '../MpfMotion';
import ExploreByCitiesSection from '../ExploreByCitiesSection';
import FooterSection from '../FooterSection';
import InteractiveModals from '../InteractiveModals';

export default function MpfSubpageShell({
  children,
  modalState,
  onCloseModal,
  allProperties = [],
  comparedIds = [],
  onToggleCompare,
  savedIds = [],
  directoryRows,
}) {
  const router = useRouter();

  return (
    <MpfMotionRoot>
      <div className="mpf-page mpf-subpage">
        {children}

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
            router.push(slug ? `/${slug}` : '/mpf/projects');
          }}
        />

        <FooterSection />

        <InteractiveModals
          modalState={modalState}
          onClose={onCloseModal}
          allProperties={allProperties}
          comparedIds={comparedIds}
          onToggleCompare={onToggleCompare}
          savedIds={savedIds}
        />
      </div>
    </MpfMotionRoot>
  );
}
