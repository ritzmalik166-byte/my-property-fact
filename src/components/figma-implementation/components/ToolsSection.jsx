'use client';

import { useState } from 'react';
import Split from './MpfSplit';
import { PLATFORM_TOOLS, asset } from '../data/mpfData';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { animateSectionCards, animateToolCalloutPins } from '../animations/scrollAnimations';
import { animateSplitHeading } from '../animations/textAnimations';

export default function ToolsSection({ onOpenTool }) {
  const [activeToolId, setActiveToolId] = useState('emi-calculator');

  const sectionRef = useScrollAnimation((el) => {
    animateSplitHeading(el);
    animateSectionCards(el, '.mpf-tool-card', 0.08);
    animateToolCalloutPins(el);
  }, []);

  const handleSelectTool = (tool) => {
    setActiveToolId(tool.id);
    onOpenTool?.(tool);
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

            <div className="mpf-tools-grid">
              {PLATFORM_TOOLS.map((tool) => {
                const isMint = tool.variant === 'mint';
                const isActive = activeToolId === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    className={`mpf-tool-card ${
                      isMint ? 'mpf-tool-card--mint' : 'mpf-tool-card--sand'
                    } ${isActive ? 'mpf-tool-card--active' : ''}`}
                    onMouseEnter={() => setActiveToolId(tool.id)}
                    onClick={() => handleSelectTool(tool)}
                  >
                    <div className="mpf-tool-card-top">
                      <h3 className="mpf-tool-card-title">{tool.title}</h3>
                      <span className="mpf-tool-card-arrow" aria-hidden="true">
                        <img
                          src={asset(isMint ? '424dd2c31d7c861b.svg' : 'aa832568f7dfd9ac.svg')}
                          alt=""
                          width={13}
                          height={13}
                        />
                      </span>
                    </div>
                    <p className="mpf-tool-card-desc">{tool.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mpf-tools-visual">
            <img
              src={asset('c9f8252670e4d006.png')}
              alt="Smart Property Tools Interactive Preview"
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
