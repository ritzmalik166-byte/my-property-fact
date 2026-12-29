'use client';

import Image from 'next/image';
import Link from 'next/link';
import { aboutAsset } from '../../data/mpfAboutData';
import { gsap } from '../../animations/mpfGsap';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

export default function AboutCommitmentSection() {
  const sectionRef = useScrollAnimation((el) => {
    const left = el.querySelector('.mpf-about-commitment__left');
    const right = el.querySelector('.mpf-about-commitment__right');
    const rightImg = el.querySelector('.mpf-about-commitment__right img');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: 'top 80%',
        once: true,
      },
      defaults: { ease: 'power3.out' },
    });

    if (left) {
      tl.fromTo(
        left.children,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.1,
          clearProps: 'transform,opacity',
        },
        0
      );
    }

    if (right) {
      tl.fromTo(
        right,
        { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.8 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 0.9,
          ease: 'power3.inOut',
          clearProps: 'clipPath,opacity',
        },
        0.08
      );
    }

    if (rightImg) {
      tl.fromTo(
        rightImg,
        { scale: 1.1 },
        { scale: 1, duration: 1.0, clearProps: 'transform' },
        0.08
      );
    }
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

              <Link href="/mpf/contact" className="mpf-about-commitment__btn">
                Contact Us
              </Link>
            </div>
          </div>

          <div className="mpf-about-commitment__right">
            <Image
              src={aboutAsset('commitment-building.png')}
              alt="Modern luxury residential property towers"
              width={416}
              height={478}
              sizes="(max-width: 960px) 100vw, 416px"
              loading="lazy"
              quality={75}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
