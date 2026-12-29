'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { aboutAsset } from '../../data/mpfAboutData';
import { gsap, prefersReducedMotion } from '../../animations/mpfGsap';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

export default function AboutGuessworkSection() {
  const visualRef = useRef(null);
  const goldFrameRef = useRef(null);
  const photoWrapRef = useRef(null);
  const hoverTlRef = useRef(null);
  const canHoverRef = useRef(false);

  const sectionRef = useScrollAnimation((el) => {
    const title = el.querySelector('.mpf-about-guesswork__title');
    const paragraphs = el.querySelectorAll('.mpf-about-guesswork__paragraphs p');
    const cta = el.querySelector('.mpf-about-guesswork__cta');
    const visual = el.querySelector('.mpf-about-guesswork__visual');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: 'top 78%',
        once: true,
      },
      defaults: { ease: 'power3.out' },
    });

    if (title) {
      tl.fromTo(
        title,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, clearProps: 'transform,opacity' },
        0
      );
    }

    if (paragraphs.length) {
      tl.fromTo(
        paragraphs,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.1, clearProps: 'transform,opacity' },
        0.1
      );
    }

    if (cta) {
      tl.fromTo(
        cta,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, clearProps: 'transform,opacity' },
        0.26
      );
    }

    if (visual) {
      tl.fromTo(
        visual,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, clearProps: 'transform,opacity' },
        0.08
      );
    }
  }, []);

  useEffect(() => {
    const visualEl = visualRef.current;
    const frameEl = goldFrameRef.current;
    const photoEl = photoWrapRef.current;
    if (!visualEl || !frameEl || !photoEl) return undefined;

    const applyMode = () => {
      hoverTlRef.current?.kill();
      const desktopHover =
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        window.innerWidth > 991 &&
        !prefersReducedMotion();

      canHoverRef.current = desktopHover;

      if (!desktopHover) {
        gsap.set(photoEl, { x: 0, y: 0, scale: 1, clearProps: 'transform' });
        gsap.set(frameEl, { clearProps: 'backgroundColor,borderColor' });
        hoverTlRef.current = null;
        return;
      }

      gsap.set(photoEl, {
        x: 24,
        y: -24,
        scale: 0.94,
        transformOrigin: 'center center',
      });
      gsap.set(frameEl, {
        backgroundColor: '#ffffff',
        borderColor: 'rgba(202, 147, 11, 0.7)',
      });

      const tl = gsap.timeline({
        paused: true,
        defaults: { duration: 0.56, ease: 'power3.inOut' },
      });

      tl.to(photoEl, { x: 0, y: 0, scale: 1 }, 0).to(
        frameEl,
        { backgroundColor: '#ca930b', borderColor: '#ca930b' },
        0
      );

      hoverTlRef.current = tl;
    };

    const ctx = gsap.context(applyMode, visualRef);
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onResize = () => applyMode();

    window.addEventListener('resize', onResize);
    mq.addEventListener?.('change', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener?.('change', onResize);
      hoverTlRef.current?.kill();
      ctx.revert();
    };
  }, []);

  const handleFrameEnter = () => {
    if (!canHoverRef.current) return;
    hoverTlRef.current?.play();
  };

  const handleFrameLeave = () => {
    if (!canHoverRef.current) return;
    hoverTlRef.current?.reverse();
  };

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

            <Link href="/mpf/projects" className="mpf-about-guesswork__cta mpf-about-guesswork-anim">
              <span>Search Your Dream Home</span>
              <span className="mpf-about-guesswork__cta-arrow" aria-hidden="true">
                <img src={aboutAsset('arrow-diag.svg')} alt="" width={16} height={16} />
              </span>
            </Link>
          </div>

          <div
            ref={visualRef}
            className="mpf-about-guesswork__visual"
            onMouseEnter={handleFrameEnter}
            onMouseLeave={handleFrameLeave}
          >
            <div
              ref={goldFrameRef}
              className="mpf-about-guesswork__gold-frame"
              aria-hidden="true"
            />
            <div ref={photoWrapRef} className="mpf-about-guesswork__photo-wrap">
              <Image
                src={aboutAsset('guesswork-street.png')}
                alt="Modern residential and commercial urban street corridor"
                width={511}
                height={350}
                sizes="(max-width: 960px) 100vw, 511px"
                loading="lazy"
                quality={75}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
