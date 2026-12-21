'use client';

import Link from 'next/link';
import { aboutAsset } from '../../data/mpfAboutData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../../animations/scrollAnimations';

export default function AboutCommitmentSection({ onOpenContact }) {
  const sectionRef = useScrollAnimation((el) => {
    animateSectionHeader(el, '.mpf-about-commit-anim');
    animateSectionCards(el, '.mpf-about-commitment__right', 0.08);
  }, []);

  return (
    <section ref={sectionRef} className="mpf-about-commitment">
      <div className="mpf-about-commitment__inner">
        <div className="mpf-about-commitment__card">
          <div className="mpf-about-commitment__left mpf-about-commit-anim">
            <div>
              <h2 className="mpf-about-commitment__heading">OUR COMMITMENT</h2>
              <div className="mpf-about-commitment__copy">
                <p>
                  We&rsquo;re committed to transparency, innovation, and reliability. By harnessing
                  the power of technology and a dedicated support team, we aim to make the entire
                  real estate journey, from initial search to final closing, as smooth and rewarding
                  as possible.
                </p>
                <p>
                  Join us at{' '}
                  <Link href="/mpf" className="mpf-about-commitment__domain">
                    mypropertyfact.in
                  </Link>{' '}
                  and discover a new way to explore real estate. Whether you&rsquo;re buying,
                  renting, or investing, My Property Fact is here to help you make your next move
                  with confidence.
                </p>
              </div>
            </div>

            <div className="mpf-about-commitment__bottom">
              <div>
                <div className="mpf-about-commitment__website-label">WEBSITE</div>
                <Link href="/mpf" className="mpf-about-commitment__website-url">
                  www.mypropertyfact.in
                </Link>
              </div>

              <button
                type="button"
                className="mpf-about-commitment__btn"
                onClick={() => onOpenContact?.('Contact Us — My Property Fact')}
              >
                Contact Us
              </button>
            </div>
          </div>

          <div className="mpf-about-commitment__right">
            <img
              src={aboutAsset('commitment-building.png')}
              alt="Modern luxury residential property towers"
              width={416}
              height={478}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
