'use client';

import { ABOUT_PILLARS, aboutAsset } from '../../data/mpfAboutData';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { animateSectionCards, animateSectionHeader } from '../../animations/scrollAnimations';

export default function AboutWhyMpfSection() {
  const sectionRef = useScrollAnimation((el) => {
    animateSectionHeader(el, '.mpf-about-why-anim');
    animateSectionCards(el, '.mpf-about-pillar-card', 0.08);
  }, []);

  const topRow = ABOUT_PILLARS.slice(0, 3);
  const bottomRow = ABOUT_PILLARS.slice(3, 5);

  const renderCard = (pillar) => (
    <article key={pillar.id} className="mpf-about-pillar-card">
      <div className="mpf-about-pillar-card__blob" aria-hidden="true">
        <img src={pillar.icon} alt="" width={36} height={36} />
      </div>
      <h3 className="mpf-about-pillar-card__title">{pillar.title}</h3>
      <p className="mpf-about-pillar-card__desc">{pillar.description}</p>
    </article>
  );

  return (
    <section ref={sectionRef} className="mpf-about-why-mpf">
      <div className="mpf-about-inner">
        <div className="mpf-about-why-mpf__header mpf-about-why-anim">
          <div className="mpf-about-why-mpf__doodle mpf-about-why-mpf__doodle--star" aria-hidden="true">
            <img
              src={aboutAsset('why-mpf-doodle-star.svg')}
              alt=""
              width={20}
              height={20}
              style={{ position: 'absolute', left: '16.67%', top: '33.33%' }}
            />
            <img
              src={aboutAsset('why-mpf-doodle-ring.svg')}
              alt=""
              width={8}
              height={8}
              style={{ position: 'absolute', left: '68.33%', top: '18.33%' }}
            />
          </div>

          <div className="mpf-about-why-mpf__doodle mpf-about-why-mpf__doodle--plus" aria-hidden="true">
            <img
              src={aboutAsset('why-mpf-doodle-v.svg')}
              alt=""
              width={2}
              height={8}
              style={{ position: 'absolute', left: '48%', top: '15%' }}
            />
            <img
              src={aboutAsset('why-mpf-doodle-v.svg')}
              alt=""
              width={2}
              height={8}
              style={{ position: 'absolute', left: '48%', top: '70%' }}
            />
            <img
              src={aboutAsset('why-mpf-doodle-h.svg')}
              alt=""
              width={8}
              height={2}
              style={{ position: 'absolute', left: '15%', top: '48%' }}
            />
            <img
              src={aboutAsset('why-mpf-doodle-h.svg')}
              alt=""
              width={8}
              height={2}
              style={{ position: 'absolute', left: '70%', top: '48%' }}
            />
          </div>

          <h2 className="mpf-about-why-mpf__title">Why My Property Fact?</h2>
          <p className="mpf-about-why-mpf__subtitle">
            MPF brings everything together in one place — helping you find the right property with
            verified clarity.
          </p>
        </div>

        <div className="mpf-about-why-mpf__rows">
          <div className="mpf-about-why-mpf__row-top">{topRow.map(renderCard)}</div>
          <div className="mpf-about-why-mpf__row-bottom">{bottomRow.map(renderCard)}</div>
        </div>
      </div>
    </section>
  );
}
