'use client';

import { useState } from 'react';
import { sanitizeHtml } from '@/app/_global_components/sanitize';

export default function MpfFaqAccordionColumns({
  items = [],
  variant = 'gold',
  initialOpen = { 0: true, 1: true },
  isHtmlAnswer = false,
  className = '',
  style,
}) {
  const [openMap, setOpenMap] = useState(() => ({ ...initialOpen }));

  const toggleItem = (idx) => {
    setOpenMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  if (!Array.isArray(items) || items.length === 0) return null;

  const leftItems = [];
  const rightItems = [];
  items.forEach((item, idx) => {
    const entry = { item, idx };
    if (idx % 2 === 0) leftItems.push(entry);
    else rightItems.push(entry);
  });

  const renderCard = ({ item, idx }) => {
    const isOpen = Boolean(openMap[idx]);
    const panelId = `mpf-faq-panel-${variant}-${item?.id ?? idx}`;
    return (
      <div
        key={item?.id ?? idx}
        className={`mpf-faq-card ${
          variant === 'neutral' ? 'mpf-faq-card--neutral' : ''
        } ${isOpen ? 'is-open' : ''}`}
        style={{ '--mpf-faq-order': idx }}
      >
        <button
          type="button"
          className="mpf-faq-card__btn"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => toggleItem(idx)}
        >
          <span className="mpf-faq-card__q">{item?.question}</span>
          <span className="mpf-faq-card__plus" aria-hidden="true">
            +
          </span>
        </button>

        <div
          id={panelId}
          className="mpf-faq-card__collapse"
          aria-hidden={!isOpen}
        >
          <div className="mpf-faq-card__collapse-inner">
            {isHtmlAnswer ? (
              <div
                className="mpf-faq-card__a"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(item?.answer || '') }}
              />
            ) : (
              <div className="mpf-faq-card__a">{item?.answer}</div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`mpf-faq-two-col ${className}`.trim()}
      style={style}
    >
      <div className="mpf-faq-col">{leftItems.map(renderCard)}</div>
      {rightItems.length > 0 ? (
        <div className="mpf-faq-col">{rightItems.map(renderCard)}</div>
      ) : null}
    </div>
  );
}
