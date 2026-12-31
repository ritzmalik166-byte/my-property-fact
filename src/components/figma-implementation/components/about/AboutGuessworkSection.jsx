'use client';

import Link from 'next/link';
import { getSafeOptimizedImageProps } from '@/lib/optimizedImage';
import { aboutAsset } from '../../data/mpfAboutData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../../animations/scrollAnimations';

export default function AboutGuessworkSection() {
  const sectionRef = useScrollAnimation((el) => {
    animateSectionHeader(el, '.mpf-about-guesswork-anim');
    animateSectionCards(el, '.mpf-about-guesswork__visual', 0.1);
  }, []);

  return (
    <section ref={sectionRef} className="mpf-about-guesswork">
      <div className="mpf-about-inner">
        <div className="mpf-about-guesswork__grid">
          <div className="mpf-about-guesswork__copy">
            <div className="mpf-about-guesswork__text-group mpf-about-guesswork-anim">
              <h2 className="mpf-about-guesswork__title">Real Estate Without the Guesswork</h2>
              <div className="mpf-about-guesswork__paragraphs">
                <p>
                  At My Property Fact, transparency, trust, and innovation are at the heart of
                  everything we do. By combining technology, reliable data, and expert guidance, we
                  make every stage of your real estate journey - from discovery to decision -
                  simpler, smarter, and more transparent.
                </p>
                <p>
                  Whether you&apos;re buying, renting, or investing, My Property Fact is here to help
                  you explore with confidence and make property decisions you can truly trust.
                </p>
              </div>
            </div>

            <Link href="/projects" className="mpf-about-guesswork__cta mpf-about-guesswork-anim">
              <span>Search Your Dream Home</span>
              <span className="mpf-about-guesswork__cta-arrow" aria-hidden="true">
                <img src={aboutAsset('arrow-diag.svg')} alt="" width={16} height={16} />
              </span>
            </Link>
          </div>

          <div className="mpf-about-guesswork__visual">
            <div className="mpf-about-guesswork__gold-frame" aria-hidden="true" />
            <div className="mpf-about-guesswork__photo-wrap">
              <img
                {...getSafeOptimizedImageProps({
                  src: aboutAsset('guesswork-street.png'),
                  alt: 'Modern residential and commercial urban street corridor',
                  width: 640,
                  height: 440,
                  sizes: '(max-width: 960px) 100vw, 511px',
                  quality: 75,
                })}
                width={511}
                height={350}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
