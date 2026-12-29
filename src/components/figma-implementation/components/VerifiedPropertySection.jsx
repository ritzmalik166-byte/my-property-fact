'use client';

import Image from 'next/image';
import Link from 'next/link';
import Split from './MpfSplit';
import { asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateBannerParallax, animateSectionCards } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function VerifiedPropertySection({ href = '/mpf/projects' }) {
  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateBannerParallax(el, '.mpf-verified-bg');
    animateSectionCards(el, '.mpf-verified-head, .mpf-verified-btn', 0.1);
  }, []);

  return (
    <section ref={sectionRef} className="mpf-verified" id="verified-property">
      <Image
        src={asset('0541d884bb8b25cc.png')}
        alt=""
        aria-hidden="true"
        width={1612}
        height={860}
        sizes="100vw"
        loading="lazy"
        quality={75}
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

          <Link href={href} className="mpf-verified-btn">
            <span>View Properties</span>
            <span className="mpf-circle-arrow" aria-hidden="true">
              <img src={asset('5484f5dc146402d0.svg')} alt="" width={13} height={13} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
