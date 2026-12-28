'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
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
import { mapProjectList } from './data/mpfLiveAdapters';
import {
  isSpecificHeaderCity,
  readChosenHeaderCity,
  readSessionHeaderCity,
} from '@/lib/headerChosenCity';
import { resolveDeviceCity } from '@/lib/resolveIpCity';
import { getCityPageHref } from '@/app/_global_components/cityAliasUtils';

export default function MpfPage({ liveData = null }) {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState([]);
  const [comparedIds, setComparedIds] = useState([]);
  const [modalState, setModalState] = useState(null);

  const topPick = liveData?.topPick || TOP_PICK;
  const fallbackNewLaunches = liveData?.newLaunches || NEW_LAUNCHES;
  const fallbackPopularProjects = liveData?.popularProjects || POPULAR_PROJECTS;
  const exploreProjects = liveData?.exploreProjects || EXPLORE_PROJECTS;

  const [newLaunches, setNewLaunches] = useState(fallbackNewLaunches);
  const [newLaunchesSubtitle, setNewLaunchesSubtitle] = useState(
    'Explore new Residential & Commercial Properties near Delhi NCR.'
  );
  const [newLaunchesHref, setNewLaunchesHref] = useState('/projects/new-launches');

  const [popularProjects, setPopularProjects] = useState(fallbackPopularProjects);
  const [popularSubtitle, setPopularSubtitle] = useState(
    'Explore the Best-Selling Properties Today nearby Delhi NCR.'
  );
  const [popularHref, setPopularHref] = useState('/projects');

  useEffect(() => {
    setNewLaunches(fallbackNewLaunches);
  }, [fallbackNewLaunches]);

  useEffect(() => {
    setPopularProjects(fallbackPopularProjects);
  }, [fallbackPopularProjects]);

  const syncCityRecommendations = useCallback(
    async (cityName) => {
      const city = String(cityName || '').trim();
      if (!city || !isSpecificHeaderCity(city)) return;
      try {
        const [launchesRes, popularRes] = await Promise.all([
          fetch(`/api/home/recommended-by-location?city=${encodeURIComponent(city)}&intent=projects`),
          fetch(`/api/home/recommended-by-location?city=${encodeURIComponent(city)}&intent=latest-projects`),
        ]);
        const [launchesData, popularData] = await Promise.all([
          launchesRes.ok ? launchesRes.json() : null,
          popularRes.ok ? popularRes.json() : null,
        ]);

        if (Array.isArray(launchesData?.items) && launchesData.items.length > 0) {
          setNewLaunches(mapProjectList(launchesData.items, fallbackNewLaunches));
          if (launchesData.subtitle) setNewLaunchesSubtitle(launchesData.subtitle);
          setNewLaunchesHref(getCityPageHref(city));
        }

        if (Array.isArray(popularData?.items) && popularData.items.length > 0) {
          setPopularProjects(mapProjectList(popularData.items, fallbackPopularProjects));
          if (popularData.subtitle) setPopularSubtitle(popularData.subtitle);
          setPopularHref(getCityPageHref(city));
        }
      } catch {
        // Keep SSR Delhi NCR fallback on network failure
      }
    },
    [fallbackNewLaunches, fallbackPopularProjects]
  );

  useEffect(() => {
    const savedCity = readChosenHeaderCity() || readSessionHeaderCity();
    if (savedCity && isSpecificHeaderCity(savedCity)) {
      syncCityRecommendations(savedCity);
    } else {
      resolveDeviceCity()
        .then((res) => {
          if (res?.city && isSpecificHeaderCity(res.city)) {
            syncCityRecommendations(res.city);
          }
        })
        .catch(() => {});
    }

    const onCityChange = (e) => {
      const nextCity = e?.detail?.cityName || e?.detail;
      if (typeof nextCity === 'string' && nextCity.trim()) {
        syncCityRecommendations(nextCity);
      }
    };
    window.addEventListener('mpf-header-city-change', onCityChange);
    return () => window.removeEventListener('mpf-header-city-change', onCityChange);
  }, [syncCityRecommendations]);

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

  const handleHeroSearch = ({ query, location, propertyType, category }) => {
    const parts = [
      query,
      location && location !== 'All Locations' ? location : '',
    ].filter(Boolean);
    setSearchQuery(parts.join(' ').trim());
    if (propertyType && /commercial/i.test(propertyType)) {
      setSelectedCategory('Commercial');
    } else if (propertyType && /residential/i.test(propertyType)) {
      setSelectedCategory('Residential');
    } else if (category) {
      setSelectedCategory(category);
    }
  };

  return (
    <MpfMotionRoot>
      <div className="mpf-page">
        <HeroSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchSubmit={handleHeroSearch}
          locations={liveData?.heroLocations}
          propertyTypes={liveData?.heroPropertyTypes}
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
            subtitle={newLaunchesSubtitle}
            viewAllHref={newLaunchesHref}
            savedIds={savedIds}
            comparedIds={comparedIds}
            onToggleSave={toggleSave}
            onToggleCompare={toggleCompare}
            onViewDetails={(property) =>
              setModalState({ type: 'property', title: property.title, property })
            }
          />

          <CategoriesSection
            categories={liveData?.categories}
            onSelectCategory={setSelectedCategory}
          />

          <PopularProjectsSection
            projects={popularProjects}
            subtitle={popularSubtitle}
            viewAllHref={popularHref}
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
            chips={liveData?.estimateChips}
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
              router.push('/mpf/projects');
            }}
          />

          <TestimonialsSection testimonials={liveData?.testimonials} />

          <ExploreByCitiesSection
            rows={liveData?.directoryRows}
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
          comparedIds={comparedIds}
          onToggleCompare={toggleCompare}
          savedIds={savedIds}
        />
      </div>
    </MpfMotionRoot>
  );
}