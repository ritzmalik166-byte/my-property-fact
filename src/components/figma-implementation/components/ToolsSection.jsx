'use client';

import { useState } from 'react';
import { getSafeOptimizedImageProps } from '@/lib/optimizedImage';
import Split from './MpfSplit';
import { PLATFORM_TOOLS, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import {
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
  const [activeToolId, setActiveToolId] = useState('emi-calculator');

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionHeader(el);
    animateSectionCards(el, '.mpf-tool-card', 0.09);
    animateToolCalloutPins(el);
  }, []);

  const handleSelectTool = (tool) => {
    setActiveToolId(tool.id);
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
    return (
      <button
        key={tool.id}
        type="button"
        className={`mpf-tool-card ${
          isMint ? 'mpf-tool-card--mint' : 'mpf-tool-card--sand'
        } ${isTall ? 'mpf-tool-card--tall' : ''} ${
          isActive ? 'mpf-tool-card--active' : ''
        }`}
        onMouseEnter={() => setActiveToolId(tool.id)}
        onClick={() => handleSelectTool(tool)}
      >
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
            <img
              {...getSafeOptimizedImageProps({
                src: asset('c9f8252670e4d006.png'),
                alt: 'Smart Property Tools Interactive Preview',
                width: 640,
                height: 480,
                sizes: '(max-width: 960px) 100vw, 560px',
                quality: 75,
              })}
              loading="lazy"
              decoding="async"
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
