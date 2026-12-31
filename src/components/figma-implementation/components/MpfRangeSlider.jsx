'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function getPercent(val, min, max) {
  if (max <= min) return 0;
  return clamp(((val - min) / (max - min)) * 100, 0, 100);
}

/**
 * Reusable accessible single- or dual-thumb range slider with floating tooltips
 * anchored smoothly above each thumb and mathematically clamped so they never clip
 * at the left or right track boundaries.
 */
export default function MpfRangeSlider({
  id,
  min = 0,
  max = 100,
  step = 1,
  value,
  values,
  onChange,
  onRangeChange,
  formatTooltip,
  ariaLabel = 'Range slider',
  minAriaLabel = 'Minimum value',
  maxAriaLabel = 'Maximum value',
  variant = 'emi',
  thumbSize = 20,
  alwaysShowTooltip = false,
  className = '',
}) {
  const isDual = Array.isArray(values) && values.length === 2;
  const [hovered, setHovered] = useState(false);
  const [activeThumb, setActiveThumb] = useState(null);
  const [recentlyChanged, setRecentlyChanged] = useState(false);
  const hideTimerRef = useRef(null);

  const pulseRecent = useCallback(() => {
    setRecentlyChanged(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setRecentlyChanged(false);
    }, 1100);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  const showTooltip =
    alwaysShowTooltip || hovered || activeThumb !== null || recentlyChanged;

  const formatLabel = useCallback(
    (v) => (typeof formatTooltip === 'function' ? formatTooltip(v) : String(v)),
    [formatTooltip]
  );

  const safeSingle = clamp(Number(value ?? min) || min, min, max);
  const singlePct = getPercent(safeSingle, min, max);

  const rawMinVal = isDual ? Number(values[0] ?? min) : min;
  const rawMaxVal = isDual ? Number(values[1] ?? max) : safeSingle;
  const safeMinVal = clamp(Math.min(rawMinVal, rawMaxVal), min, max);
  const safeMaxVal = clamp(Math.max(rawMinVal, rawMaxVal), min, max);
  const minPct = isDual ? getPercent(safeMinVal, min, max) : 0;
  const maxPct = isDual ? getPercent(safeMaxVal, min, max) : singlePct;

  const trackIdleColor =
    variant === 'budget' ? 'rgba(var(--mpf-green-rgb), 0.2)' : 'var(--mpf-border)';
  const trackGradient = isDual
    ? `linear-gradient(to right, ${trackIdleColor} 0%, ${trackIdleColor} ${minPct}%, var(--mpf-green) ${minPct}%, var(--mpf-gold) ${maxPct}%, ${trackIdleColor} ${maxPct}%, ${trackIdleColor} 100%)`
    : `linear-gradient(to right, var(--mpf-green) 0%, var(--mpf-gold) ${singlePct}%, ${trackIdleColor} ${singlePct}%, ${trackIdleColor} 100%)`;

  const halfThumb = thumbSize / 2;

  const thumbAnchorStyle = (pct) => ({
    left: `calc(${pct}% + (${(0.5 - pct / 100) * thumbSize}px))`,
    transform: `translateX(${-pct}%)`,
  });

  const handleSingleChange = (e) => {
    pulseRecent();
    onChange?.(Number(e.target.value), e);
  };

  const handleDualMinChange = (e) => {
    pulseRecent();
    const next = clamp(Number(e.target.value), min, safeMaxVal - step);
    onRangeChange?.([next, safeMaxVal]);
  };

  const handleDualMaxChange = (e) => {
    pulseRecent();
    const next = clamp(Number(e.target.value), safeMinVal + step, max);
    onRangeChange?.([safeMinVal, next]);
  };

  // Keep dual tooltips cleanly separated vertically if thumbs are close
  const dualClose = isDual && Math.abs(maxPct - minPct) < 22;

  return (
    <div
      className={`mpf-slider-shell mpf-slider-shell--${variant} ${
        isDual ? 'is-dual' : ''
      } ${showTooltip ? 'is-tooltip-visible' : ''} ${className}`.trim()}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="mpf-slider-tooltip-layer" aria-hidden="true">
        {isDual ? (
          <>
            <span
              className={`mpf-slider-tooltip ${
                activeThumb === 'min' ? 'is-active' : ''
              } ${dualClose ? 'is-offset-up' : ''}`}
              style={thumbAnchorStyle(minPct)}
            >
              {formatLabel(safeMinVal)}
            </span>
            <span
              className={`mpf-slider-tooltip ${
                activeThumb === 'max' ? 'is-active' : ''
              }`}
              style={thumbAnchorStyle(maxPct)}
            >
              {formatLabel(safeMaxVal)}
            </span>
          </>
        ) : (
          <span
            className={`mpf-slider-tooltip ${
              activeThumb === 'single' ? 'is-active' : ''
            }`}
            style={thumbAnchorStyle(singlePct)}
          >
            {formatLabel(safeSingle)}
          </span>
        )}
      </div>

      <div
        className="mpf-slider-track-wrap"
        style={{ '--mpf-thumb-size': `${thumbSize}px` }}
      >
        <div
          className="mpf-slider-track-fill"
          style={{ background: trackGradient }}
          aria-hidden="true"
        />

        {isDual ? (
          <>
            <input
              id={id ? `${id}-min` : undefined}
              type="range"
              className="mpf-slider-input mpf-slider-input--dual mpf-slider-input--min"
              min={min}
              max={max}
              step={step}
              value={safeMinVal}
              aria-label={minAriaLabel}
              style={{ zIndex: safeMinVal > max - (max - min) * 0.1 ? 4 : 3 }}
              onPointerDown={() => setActiveThumb('min')}
              onPointerUp={() => setActiveThumb(null)}
              onBlur={() => setActiveThumb(null)}
              onFocus={() => setActiveThumb('min')}
              onInput={handleDualMinChange}
              onChange={handleDualMinChange}
            />
            <input
              id={id ? `${id}-max` : undefined}
              type="range"
              className="mpf-slider-input mpf-slider-input--dual mpf-slider-input--max"
              min={min}
              max={max}
              step={step}
              value={safeMaxVal}
              aria-label={maxAriaLabel}
              style={{ zIndex: 3 }}
              onPointerDown={() => setActiveThumb('max')}
              onPointerUp={() => setActiveThumb(null)}
              onBlur={() => setActiveThumb(null)}
              onFocus={() => setActiveThumb('max')}
              onInput={handleDualMaxChange}
              onChange={handleDualMaxChange}
            />
          </>
        ) : (
          <input
            id={id}
            type="range"
            className="mpf-slider-input"
            min={min}
            max={max}
            step={step}
            value={safeSingle}
            aria-label={ariaLabel}
            style={{ '--mpf-thumb-half': `${halfThumb}px` }}
            onPointerDown={() => setActiveThumb('single')}
            onPointerUp={() => setActiveThumb(null)}
            onBlur={() => setActiveThumb(null)}
            onFocus={() => setActiveThumb('single')}
            onInput={handleSingleChange}
            onChange={handleSingleChange}
          />
        )}
      </div>
    </div>
  );
}
