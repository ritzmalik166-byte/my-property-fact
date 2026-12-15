'use client';

import { useState, useMemo } from 'react';
import { MpfMotionRoot } from './components/MpfMotion';
import HeroSection from './components/HeroSection';
import TopPicksSection from './components/TopPicksSection';
import TopDevelopersSection from './components/TopDevelopersSection';
import NewLaunchesSection from './components/NewLaunchesSection';
import CategoriesSection from './components/CategoriesSection';
import PopularProjectsSection from './components/PopularProjectsSection';
import ToolsSection from './components/ToolsSection';
import ExploreProjectsSection from './components/ExploreProjectsSection';
import CitiesSection from './components/CitiesSection';
import FaqsSection from './components/FaqsSection';
import CheckEstimateSection from './components/CheckEstimateSection';
import VaastuSection from './components/VaastuSection';
import SocialFeedSection from './components/SocialFeedSection';
import VerifiedPropertySection from './components/VerifiedPropertySection';
import TestimonialsSection from './components/TestimonialsSection';
import ExploreByCitiesSection from './components/ExploreByCitiesSection';
import FooterSection from './components/FooterSection';
import InteractiveModals from './components/InteractiveModals';
import {
  TOP_PICK,
  NEW_LAUNCHES,
  POPULAR_PROJECTS,
  EXPLORE_PROJECTS,
} from './data/mpfData';

export default function MpfPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState([]);
  const [comparedIds, setComparedIds] = useState([]);
  const [modalState, setModalState] = useState(null);

  const allProperties = useMemo(
    () => [TOP_PICK, ...NEW_LAUNCHES, ...POPULAR_PROJECTS, ...EXPLORE_PROJECTS],
    []
  );

  const toggleSave = (property) => {
    setSavedIds((prev) =>
      prev.includes(property.id)
        ? prev.filter((id) => id !== property.id)
        : [...prev, property.id]
    );
  };

  const toggleCompare = (property) => {
    setComparedIds((prev) => {
      if (prev.includes(property.id)) {
        return prev.filter((id) => id !== property.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), property.id];
      }
      return [...prev, property.id];
    });
  };

  const handleHeroSearch = ({ query, category }) => {
    setSearchQuery(query || '');
    if (category) setSelectedCategory(category);
  };

  return (
    <MpfMotionRoot>
      <div className="mpf-page">
        <HeroSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchSubmit={handleHeroSearch}
          onOpenContact={(title) => setModalState({ type: 'lead', title })}
          onOpenPostProperty={() =>
            setModalState({ type: 'post', title: 'Post Your Property' })
          }
          onOpenProfile={() =>
            setModalState({ type: 'profile', title: 'Your Saved Shortlist' })
          }
          onOpenChatbot={() =>
            setModalState({ type: 'chatbot', title: 'MPF Smart Property Assistant' })
          }
          savedCount={savedIds.length}
        />

        <main>
          <TopPicksSection
            onViewDetails={(property) =>
              setModalState({ type: 'property', title: property.title, property })
            }
            onScheduleVisit={(title) => setModalState({ type: 'lead', title })}
          />

          <TopDevelopersSection />

          <NewLaunchesSection
            savedIds={savedIds}
            comparedIds={comparedIds}
            onToggleSave={toggleSave}
            onToggleCompare={toggleCompare}
            onViewDetails={(property) =>
              setModalState({ type: 'property', title: property.title, property })
            }
          />

          <CategoriesSection onSelectCategory={setSelectedCategory} />

          <PopularProjectsSection
            savedIds={savedIds}
            comparedIds={comparedIds}
            onToggleSave={toggleSave}
            onToggleCompare={toggleCompare}
            onViewDetails={(property) =>
              setModalState({ type: 'property', title: property.title, property })
            }
          />

          <ToolsSection
            onOpenTool={(tool) =>
              setModalState({
                type: 'tool',
                toolId: tool.id,
                title: tool.title,
              })
            }
          />

          <ExploreProjectsSection
            activeCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            savedIds={savedIds}
            comparedIds={comparedIds}
            onToggleSave={toggleSave}
            onToggleCompare={toggleCompare}
            onViewDetails={(property) =>
              setModalState({ type: 'property', title: property.title, property })
            }
          />

          <CitiesSection
            onSelectCity={(cityName) =>
              setModalState({
                type: 'city',
                cityName,
                title: `Properties in ${cityName}`,
              })
            }
          />

          <FaqsSection />

          <CheckEstimateSection
            onBookAdvisory={(title) => setModalState({ type: 'lead', title })}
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

          <VerifiedPropertySection
            onViewVerified={() => {
              const el = document.getElementById('explore-projects');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />

          <TestimonialsSection />

          <ExploreByCitiesSection
            onSelectDirectoryLink={(label) => {
              setSearchQuery(label.split(' in ')[1] || '');
              const el = document.getElementById('explore-projects');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />
        </main>

        <FooterSection />

        <InteractiveModals
          modalState={modalState}
          onClose={() => setModalState(null)}
          allProperties={allProperties}
          comparedIds={comparedIds}
          onToggleCompare={toggleCompare}
          savedIds={savedIds}
        />
      </div>
    </MpfMotionRoot>
  );
}
