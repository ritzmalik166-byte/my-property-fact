'use client';

import { useMemo, useState } from 'react';
import {
  ABOUT_PODCAST_VIDEOS,
  aboutAsset,
} from '../../data/mpfAboutData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../../animations/scrollAnimations';

export default function AboutOpportunitySection({ podcasts, onOpenVideo }) {
  const videoList = useMemo(
    () => (Array.isArray(podcasts) && podcasts.length > 0 ? podcasts : ABOUT_PODCAST_VIDEOS),
    [podcasts]
  );

  const [selectedId, setSelectedId] = useState(() => videoList[0]?.id);
  const [isInlinePlaying, setIsInlinePlaying] = useState(false);

  const activeIndex = Math.max(
    0,
    videoList.findIndex((item) => item.id === selectedId)
  );
  const activeVideo = videoList[activeIndex] || videoList[0];
  const upNextList = videoList.filter((item) => item.id !== activeVideo?.id);

  const sectionRef = useScrollAnimation((el) => {
    animateSectionHeader(el, '.mpf-about-opp-anim');
    animateSectionCards(el, '.mpf-about-yt-item', 0.06);
  }, []);

  const handleOpenFullscreenModal = () => {
    if (!onOpenVideo || !activeVideo) return;
    setIsInlinePlaying(false);
    onOpenVideo({
      title: activeVideo.title,
      subtitle: activeVideo.channel,
      image: activeVideo.thumbnail,
      embedUrl: activeVideo.embedUrl,
      youtubeId: activeVideo.youtubeId,
      isLandscape: true,
      kind: 'MPF Podcast',
      handle: '@mypropertyfact',
      topic: activeVideo.meta || 'Beyond The Blueprints Podcast by My Property Fact.',
      playlist: videoList.map((entry) => ({
        title: entry.title,
        image: entry.thumbnail,
        embedUrl: entry.embedUrl,
        youtubeId: entry.youtubeId,
        isLandscape: true,
        kind: 'MPF Podcast',
        handle: '@mypropertyfact',
        topic: entry.meta || 'Beyond The Blueprints Podcast by My Property Fact.',
      })),
      playlistIndex: activeIndex,
    });
  };

  const handleSelectUpNext = (video) => {
    setSelectedId(video.id);
    setIsInlinePlaying(true);
  };

  return (
    <section ref={sectionRef} className="mpf-about-opportunity">
      <div className="mpf-about-inner">
        <div className="mpf-about-opportunity__header mpf-about-opp-anim">
          <h2 className="mpf-about-opportunity__title">
            Turn Your Property Into An Opportunity
          </h2>

          <a
            href="https://www.youtube.com/@mypropertyfact"
            target="_blank"
            rel="noopener noreferrer"
            className="mpf-about-opportunity__channel-pill"
          >
            <span className="mpf-about-opportunity__yt-badge" aria-hidden="true">
              <img src={aboutAsset('yt-badge-play.svg')} alt="" width={14} height={14} />
            </span>
            <span>@mypropertyfact</span>
          </a>
        </div>

        <div className="mpf-about-opportunity__layout">
          <div className="mpf-about-yt-player mpf-about-opp-anim">
            {isInlinePlaying && activeVideo?.embedUrl ? (
              <div className="mpf-about-yt-player__poster">
                <iframe
                  key={activeVideo.embedUrl}
                  src={activeVideo.embedUrl}
                  title={activeVideo.title}
                  className="mpf-about-yt-player__iframe"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            ) : (
              <div
                className="mpf-about-yt-player__poster"
                role="button"
                tabIndex={0}
                aria-label={`Play ${activeVideo.title}`}
                onClick={() => setIsInlinePlaying(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsInlinePlaying(true);
                  }
                }}
              >
                <img
                  src={activeVideo.thumbnail}
                  alt={activeVideo.title}
                  width={727}
                  height={430}
                  className="mpf-about-yt-player__img"
                />
                <div className="mpf-about-yt-player__scrim" aria-hidden="true" />

                <div className="mpf-about-yt-player__top-bar">
                  <div className="mpf-about-yt-player__title-group">
                    <div className="mpf-about-yt-player__avatar">
                      <img
                        src={activeVideo.avatar || aboutAsset('video-channel-avatar.png')}
                        alt="My Property Fact channel"
                        width={48}
                        height={48}
                      />
                    </div>
                    <p className="mpf-about-yt-player__video-title">{activeVideo.title}</p>
                  </div>
                  <span className="mpf-about-yt-player__hd">HD</span>
                </div>

                <button
                  type="button"
                  className="mpf-about-yt-player__play-btn"
                  aria-label={`Play video: ${activeVideo.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsInlinePlaying(true);
                  }}
                >
                  <img src={aboutAsset('yt-center-play.svg')} alt="" width={24} height={24} />
                </button>

                <div className="mpf-about-yt-player__bottom-bar">
                  <img src={aboutAsset('yt-share-clock.svg')} alt="" width={82} height={32} aria-hidden="true" />

                  <div className="mpf-about-yt-player__controls-right">
                    <a
                      href={activeVideo.watchUrl || 'https://www.youtube.com/@mypropertyfact'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mpf-about-yt-player__watch-pill"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>Watch on</span>
                      <img src={aboutAsset('yt-watch-logo.svg')} alt="" width={18} height={13} aria-hidden="true" />
                      <span>YouTube</span>
                    </a>
                    <img src={aboutAsset('yt-settings.svg')} alt="" width={24} height={24} aria-hidden="true" />
                    <button
                      type="button"
                      className="mpf-about-yt-player__expand-btn"
                      aria-label="Open video in popup player"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenFullscreenModal();
                      }}
                    >
                      <img src={aboutAsset('yt-maximize.svg')} alt="" width={24} height={24} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mpf-about-yt-list" role="list" aria-label="Up Next Videos">
            {upNextList.map((video) => {
              const isSelected = activeVideo?.id === video.id;
              return (
                <button
                  key={video.id}
                  type="button"
                  role="listitem"
                  className={`mpf-about-yt-item ${
                    isSelected ? 'mpf-about-yt-item--active' : ''
                  }`}
                  onClick={() => handleSelectUpNext(video)}
                >
                  <div className="mpf-about-yt-item__thumb">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      width={148}
                      height={84}
                    />
                    <span className="mpf-about-yt-item__duration">{video.duration}</span>
                  </div>
                  <div className="mpf-about-yt-item__info">
                    <p className="mpf-about-yt-item__title">{video.title}</p>
                    <span className="mpf-about-yt-item__channel">{video.channel}</span>
                    <span className="mpf-about-yt-item__meta">{video.meta}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
