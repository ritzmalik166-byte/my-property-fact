'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { asset } from '../data/mpfData';

/**
 * Custom accessible dropdown select matching the MPF Figma design system.
 * Renders an elevated menu on a high z-index so it never hides behind cards or sections.
 */
export default function MpfSelect({
  label,
  ariaLabel,
  value,
  options = [],
  onChange,
  variant = 'box', // 'box' (Hero filter card) | 'inline' (CheckEstimate bar)
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const listboxId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handlePointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );
  const activeOption =
    normalizedOptions.find((opt) => opt.value === value) || normalizedOptions[0];

  return (
    <div
      ref={rootRef}
      className={`mpf-custom-select mpf-custom-select--${variant} ${
        isOpen ? 'mpf-custom-select--open' : ''
      } ${className}`}
    >
      <button
        type="button"
        className="mpf-custom-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={ariaLabel || label}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {label ? <span className="mpf-select-label">{label}</span> : null}
        <span className="mpf-select-value-row">
          <span className="mpf-custom-select-value">{activeOption?.label || value}</span>
          <img
            src={asset('6b623e717a655eb5.svg')}
            alt=""
            width={9}
            height={5}
            className={`mpf-select-chevron ${isOpen ? 'mpf-select-chevron--open' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel || label}
            className="mpf-custom-select-menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            {normalizedOptions.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    className={`mpf-custom-select-option ${
                      isSelected ? 'mpf-custom-select-option--selected' : ''
                    }`}
                    onClick={() => {
                      onChange?.(opt.value);
                      setIsOpen(false);
                    }}
                  >
                    <span className="mpf-custom-select-option__main">{opt.label}</span>
                    {opt.hint ? (
                      <span className="mpf-custom-select-option__hint">{opt.hint}</span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
