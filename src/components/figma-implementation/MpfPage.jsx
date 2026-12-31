'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { MpfMotionRoot } from './components/MpfMotion';
import HeroSection from './components/HeroSection';
import TopPicksSection from './components/TopPicksSection';
import TopDevelopersSection from './components/TopDevelopersSection';
import NewLaunchesSection from './components/NewLaunchesSection';

const CategoriesSection = dynamic(() => import('./components/CategoriesSection'));
const PopularProjectsSection = dynamic(() => import('./components/PopularProjectsSection'));
const ToolsSection = dynamic(() => import('./components/ToolsSection'));
const ExploreProjectsSection = dynamic(() => import('./components/ExploreProjectsSection'));
const CitiesSection = dynamic(() => import('./components/CitiesSection'));
const FaqsSection = dynamic(() => import('./components/FaqsSection'));
const CheckEstimateSection = dynamic(() => import('./components/CheckEstimateSection'));
const VaastuSection = dynamic(() => import('./components/VaastuSection'));
const SocialFeedSection = dynamic(() => import('./components/SocialFeedSection'));
const VerifiedPropertySection = dynamic(() => import('./components/VerifiedPropertySection'));
const TestimonialsSection = dynamic(() => import('./components/TestimonialsSection'));
const ExploreByCitiesSection = dynamic(() => import('./components/ExploreByCitiesSection'));
const FooterSection = dynamic(() => import('./components/FooterSection'));
const InteractiveModals = dynamic(() => import('./components/InteractiveModals'), { ssr: false });
import {
  TOP_PICK,
  NEW_LAUNCHES,
  POPULAR_PROJECTS,
  EXPLORE_PROJECTS,
} from './data/mpfData';

export default function MpfPage({ liveData = null }) {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState([]);
  const [comparedIds, setComparedIds] = useState([]);
  const [modalState, setModalState] = useState(null);

  const topPick = liveData?.topPick || TOP_PICK;
  const newLaunches = liveData?.newLaunches || NEW_LAUNCHES;
  const popularProjects = liveData?.popularProjects || POPULAR_PROJECTS;
  const exploreProjects = liveData?.exploreProjects || EXPLORE_PROJECTS;

  const allProperties = useMemo(
    () => [topPick, ...newLaunches, ...popularProjects, ...exploreProjects],
    [topPick, newLaunches, popularProjects, exploreProjects]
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
            topPick={topPick}
            onViewDetails={(property) =>
              setModalState({ type: 'property', title: property.title, property })
            }
            onScheduleVisit={(title) => setModalState({ type: 'lead', title })}
          />

          <TopDevelopersSection developerHexes={liveData?.developerHexes} />

          <NewLaunchesSection
            projects={newLaunches}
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
            projects={popularProjects}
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
            projects={exploreProjects}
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
            cities={liveData?.cities}
            onSelectCity={(cityName, cityObj) => {
              if (cityObj?.href) {
                router.push(cityObj.href);
                return;
              }
              setModalState({
                type: 'city',
                cityName,
                title: `Properties in ${cityName}`,
              });
            }}
          />

          <FaqsSection />

          <CheckEstimateSection
            onBookAdvisory={(title) => setModalState({ type: 'lead', title })}
          />

          <VaastuSection
            videos={liveData?.vaastuVideos}
            onOpenVideo={(video) =>
              setModalState({ type: 'video', title: video.title, video })
            }
          />

          <SocialFeedSection
            feeds={liveData?.socialFeeds}
            onOpenVideo={(video) =>
              setModalState({ type: 'video', title: video.title, video })
            }
          />

          <VerifiedPropertySection
            onViewVerified={() => {
              router.push('/projects');
            }}
          />

          <TestimonialsSection testimonials={liveData?.testimonials} />

          <ExploreByCitiesSection
            onSelectDirectoryLink={(label) => {
              const city = label.split(' in ')[1] || '';
              if (city) {
                router.push(`/city/${city.toLowerCase().replace(/\s+/g, '-')}`);
                return;
              }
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
            comparedIds={comparedIds}
            onToggleCompare={toggleCompare}
            savedIds={savedIds}
          />
        ) : null}
      </div>
    </MpfMotionRoot>
  );
}