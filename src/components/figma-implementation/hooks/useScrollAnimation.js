'use client';

import { useRef } from 'react';
import { useGSAP, prefersReducedMotion } from '../animations/mpfGsap';

/**
 * Runs a GSAP animation setup scoped cleanly to the container ref.
 * Reuses the repository's shared GSAP + ScrollTrigger setup and
 * automatically respects prefers-reduced-motion.
 */
export function useScrollAnimation(setupFn, dependencies = []) {
  const scopeRef = useRef(null);

  useGSAP(
    () => {
      if (!scopeRef.current || prefersReducedMotion()) return;
      return setupFn(scopeRef.current);
    },
    { scope: scopeRef, dependencies }
  );

  return scopeRef;
}
