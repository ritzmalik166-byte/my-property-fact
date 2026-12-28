/**
 * Centralized Theme Feature Flags Configuration
 *
 * ENABLE_DIWALI_THEME — Diwali hero banner only.
 *   true  → festive hero banner image + live fireworks + "शुभ दिवाली" title.
 *   false → use the next enabled theme or the regular banner.
 *
 * ENABLE_NAVRATRI_THEME — same idea for Navratri (Diwali wins if both are true).
 */
export const ENABLE_NAVRATRI_THEME = false;
export const ENABLE_DIWALI_THEME = false;

// Set to false to remove the Christmas theme from the homepage.
export const ENABLE_CHRISTMAS_THEME = false;
