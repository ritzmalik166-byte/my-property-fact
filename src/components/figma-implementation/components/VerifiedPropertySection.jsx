'use client';

import { motion } from 'framer-motion';
import Split from './MpfSplit';
import { asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateBannerParallax, animateSectionCards } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function VerifiedPropertySection({ onViewVerified }) {
  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateBannerParallax(el, '.mpf-verified-bg');
    animateSectionCards(el, '.mpf-verified-head, .mpf-verified-btn', 0.1);
  }, []);

  return (
    <section ref={sectionRef} className="mpf-verified" id="verified-property">
      <img
        src={asset('0541d884bb8b25cc.png')}
        alt=""
        aria-hidden="true"
        className="mpf-verified-bg"
      />
      <div className="mpf-verified-scrim" aria-hidden="true" />

      <div className="mpf-container">
        <div className="mpf-verified-inner">
          <div className="mpf-verified-head">
            <img src={asset('5615fa6ac3016f6d.svg')} alt="" width={34} height={34} />
            <div>
              <Split
                as="h2"
                text="Check Out Verified Property By MyPropertyFact"
                by="words"
                className="mpf-verified-title"
              />
              <p className="mpf-verified-sub">
                Verified on site for genuineness. Check out real photos of the property.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="mpf-verified-btn"
            onClick={onViewVerified}
          >
            <span>View Properties</span>
            <span className="mpf-circle-arrow" aria-hidden="true">
              <img src={asset('5484f5dc146402d0.svg')} alt="" width={13} height={13} />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
