'use client';

import { useState } from 'react';
import { getSafeOptimizedImageProps } from '@/lib/optimizedImage';
import {
  ABOUT_FEATURED_VIDEO,
  ABOUT_UP_NEXT_VIDEOS,
  aboutAsset,
} from '../../data/mpfAboutData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../../animations/scrollAnimations';

export default function AboutOpportunitySection({ onOpenVideo }) {
  const [activeVideo, setActiveVideo] = useState(ABOUT_FEATURED_VIDEO);

  const sectionRef = useScrollAnimation((el) => {
    animateSectionHeader(el, '.mpf-about-opp-anim');
    animateSectionCards(el, '.mpf-about-yt-item', 0.06);
  }, []);

  const handleOpenActiveVideo = () => {
    if (onOpenVideo) {
      onOpenVideo({
        title: activeVideo.title,
        subtitle: activeVideo.channel,
        thumbnail: activeVideo.thumbnail,
        duration: activeVideo.duration,
        externalUrl: 'https://www.youtube.com/@mypropertyfact',
      });
    }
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
            <div
              className="mpf-about-yt-player__poster"
              role="button"
              tabIndex={0}
              aria-label={`Play ${activeVideo.title}`}
              onClick={handleOpenActiveVideo}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenActiveVideo();
                }
              }}
            >
              <img
                {...getSafeOptimizedImageProps({
                  src: activeVideo.thumbnail,
                  alt: activeVideo.title,
                  width: 800,
                  height: 474,
                  sizes: '(max-width: 960px) 100vw, 727px',
                  quality: 75,
                })}
                width={727}
                height={430}
                className="mpf-about-yt-player__img"
                loading="lazy"
                decoding="async"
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
                      loading="lazy"
                      decoding="async"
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
                  handleOpenActiveVideo();
                }}
              >
                <img src={aboutAsset('yt-center-play.svg')} alt="" width={24} height={24} />
              </button>

              <div className="mpf-about-yt-player__bottom-bar">
                <img src={aboutAsset('yt-share-clock.svg')} alt="" width={82} height={32} aria-hidden="true" />

                <div className="mpf-about-yt-player__controls-right">
                  <a
                    href="https://www.youtube.com/@mypropertyfact"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mpf-about-yt-player__watch-pill"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span>Watch on</span>
                    <img src={aboutAsset('yt-watch-logo.svg')} alt="" width={18} height={13} aria-hidden="true" />
                    <span>Youtube</span>
                  </a>
                  <img src={aboutAsset('yt-settings.svg')} alt="" width={24} height={24} aria-hidden="true" />
                  <img src={aboutAsset('yt-maximize.svg')} alt="" width={24} height={24} aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>

          <div className="mpf-about-yt-list" role="list" aria-label="Up Next Videos">
            {ABOUT_UP_NEXT_VIDEOS.map((video) => {
              const isSelected = activeVideo.id === video.id;
              return (
                <button
                  key={video.id}
                  type="button"
                  role="listitem"
                  className={`mpf-about-yt-item ${
                    isSelected ? 'mpf-about-yt-item--active' : ''
                  }`}
                  onClick={() => setActiveVideo(video)}
                >
                  <div className="mpf-about-yt-item__thumb">
                    <img
                      {...getSafeOptimizedImageProps({
                        src: video.thumbnail,
                        alt: video.title,
                        width: 296,
                        height: 168,
                        sizes: '148px',
                        quality: 70,
                      })}
                      width={148}
                      height={84}
                      loading="lazy"
                      decoding="async"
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
