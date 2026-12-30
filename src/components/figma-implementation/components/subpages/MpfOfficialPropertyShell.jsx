'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Fraunces, Outfit } from 'next/font/google';
import '@/app/(home)/bootstrap-critical.css';
import BootstrapDeferredStyles from '@/app/_global_components/BootstrapDeferredStyles';
import Navbar from '../Navbar';
import ExploreByCitiesSection from '../ExploreByCitiesSection';
import FooterSection from '../FooterSection';
import InteractiveModals from '../InteractiveModals';
import { resolveMpfDirectoryHref } from '../../data/mpfLiveAdapters';

const mpfDisplay = Fraunces({
  subsets: ['latin'],
  variable: '--mpf-font-display',
  display: 'swap',
  weight: ['600', '700'],
});

const mpfSans = Outfit({
  subsets: ['latin'],
  variable: '--mpf-font-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

export default function MpfOfficialPropertyShell({
  children,
  stickyNavbar = true,
  directoryRows,
}) {
  const router = useRouter();
  const [modalState, setModalState] = useState(null);

  return (
    <div className={`${mpfDisplay.variable} ${mpfSans.variable}`}>
      <BootstrapDeferredStyles />

      <div className="mpf-page mpf-official-shell-nav">
        <Navbar
          disableStickyOnScroll={!stickyNavbar}
          onPostProperty={() => setModalState({ type: 'post', title: 'Post Your Property' })}
          onOpenContact={(title) => setModalState({ type: 'lead', title })}
          onOpenProfile={() => setModalState({ type: 'profile', title: 'Your Saved Shortlist' })}
        />
      </div>

      <main className="mpf-official-shell-body">{children}</main>

      <div className="mpf-page mpf-official-shell-footer">
        <ExploreByCitiesSection
          rows={directoryRows}
          onSelectDirectoryLink={(label, href) => {
            router.push(resolveMpfDirectoryHref(label, href));
          }}
        />
        <FooterSection />
        <InteractiveModals
          modalState={modalState}
          onClose={() => setModalState(null)}
          allProperties={[]}
          comparedIds={[]}
          onToggleCompare={() => {}}
          savedIds={[]}
        />
      </div>
    </div>
  );
}
