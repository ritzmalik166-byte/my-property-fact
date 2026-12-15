'use client';

import Split from './MpfSplit';
import { VAASTU_VIDEOS, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function VaastuSection({ onOpenVideo }) {
  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionCards(el, '.mpf-vaastu-card', 0.06);
  }, []);

  return (
    <section ref={sectionRef} className="mpf-vaastu" id="vaastu">
      <div className="mpf-container">
        <Split
          as="h2"
          text="Vaastu Insights For Your Property"
          by="words"
          className="mpf-section-title"
        />

        <div className="mpf-vaastu-strip">
          {VAASTU_VIDEOS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="mpf-vaastu-card"
              aria-label={`Play Vaastu insight: ${item.title}`}
              onClick={() => onOpenVideo?.({ ...item, kind: 'Vaastu Insights' })}
            >
              <img src={item.image} alt={item.title} className="mpf-vaastu-thumb" />
              <span className="mpf-play-orb" aria-hidden="true">
                <img src={asset('aa30ece18c43683e.svg')} alt="" width={16} height={16} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
