'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Split from './MpfSplit';
import { PLATFORM_TOOLS, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import {
  animateImageMaskReveal,
  animateSectionCards,
  animateSectionHeader,
  animateToolCalloutPins,
} from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

const TOOL_ARROW_ASSETS = {
  'home-loan': '424dd2c31d7c861b.svg',
  'locate-score': 'aa832568f7dfd9ac.svg',
  'emi-calculator': '0a4ebb70a00388b1.svg',
  'compare-properties': '23226271ea547527.svg',
};

export default function ToolsSection({ onOpenTool }) {
  const router = useRouter();
  const [activeToolId, setActiveToolId] = useState('emi-calculator');

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-tool-card', 0.085);
    animateImageMaskReveal(el, '.mpf-tools-visual > img', {
      direction: 'left',
      scale: 1.06,
      duration: 0.96,
    });
    animateToolCalloutPins(el);
  }, []);

  const handleSelectTool = (tool) => {
    setActiveToolId(tool.id);
    if (tool.href) {
      router.push(tool.href);
      return;
    }
    onOpenTool?.(tool);
  };

  const leftTools = [
    PLATFORM_TOOLS.find((t) => t.id === 'home-loan'),
    PLATFORM_TOOLS.find((t) => t.id === 'locate-score'),
  ].filter(Boolean);

  const rightTools = [
    PLATFORM_TOOLS.find((t) => t.id === 'emi-calculator'),
    PLATFORM_TOOLS.find((t) => t.id === 'compare-properties'),
  ].filter(Boolean);

  const renderToolCard = (tool) => {
    const isMint = tool.variant === 'mint';
    const isActive = activeToolId === tool.id;
    const isTall = !isMint;
    const cardCls = `mpf-tool-card ${
      isMint ? 'mpf-tool-card--mint' : 'mpf-tool-card--sand'
    } ${isTall ? 'mpf-tool-card--tall' : ''} ${
      isActive ? 'mpf-tool-card--active' : ''
    }`;

    const content = (
      <>
        <div className="mpf-tool-card-top">
          <h3 className="mpf-tool-card-title">{tool.title}</h3>
          <span className="mpf-tool-card-arrow" aria-hidden="true">
            <img
              src={asset(TOOL_ARROW_ASSETS[tool.id] || '424dd2c31d7c861b.svg')}
              alt=""
              width={16}
              height={16}
            />
          </span>
        </div>
        <p className="mpf-tool-card-desc">{tool.description}</p>
      </>
    );

    if (tool.href) {
      return (
        <Link
          key={tool.id}
          href={tool.href}
          className={cardCls}
          style={{ textDecoration: 'none', color: 'inherit' }}
          onMouseEnter={() => setActiveToolId(tool.id)}
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        key={tool.id}
        type="button"
        className={cardCls}
        onMouseEnter={() => setActiveToolId(tool.id)}
        onClick={() => handleSelectTool(tool)}
      >
        {content}
      </button>
    );
  };

  return (
    <section ref={sectionRef} className="mpf-tools" id="tools">
      <div className="mpf-container">
        <div className="mpf-tools-layout">
          <div>
            <Split
              as="h2"
              text="Expert Insights & Resources"
              by="words"
              className="mpf-section-title"
            />
            <p className="mpf-section-subtitle">
              Expert resources to help you navigate your next big move with confidence.
            </p>

            <div className="mpf-tools-masonry">
              <div className="mpf-tools-col">{leftTools.map(renderToolCard)}</div>
              <div className="mpf-tools-col">{rightTools.map(renderToolCard)}</div>
            </div>
          </div>

          <div className="mpf-tools-visual">
            <Image
              src={asset('c9f8252670e4d006.png')}
              alt="Smart Property Tools Interactive Preview"
              width={819}
              height={1024}
              sizes="(max-width: 1024px) 100vw, 640px"
              loading="lazy"
              quality={75}
            />

            {PLATFORM_TOOLS.map((tool) => {
              const isActive = activeToolId === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  className={`mpf-tool-pin ${isActive ? 'mpf-tool-pin--active' : ''}`}
                  style={tool.pinPosition}
                  onMouseEnter={() => setActiveToolId(tool.id)}
                  onClick={() => handleSelectTool(tool)}
                >
                  <span className="mpf-tool-pin-pill">{tool.pinLabel}</span>
                  <span className="mpf-tool-pin-stem" aria-hidden="true" />
                  <span className="mpf-tool-pin-dot" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
