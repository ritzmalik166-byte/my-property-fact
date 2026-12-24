import PopularProjectPromo from "./PopularProjectPromo";

/**
 * Renders the popular-projects promo without calling `headers()` so ISR/CDN
 * caching on `/` stays enabled. Eldeco landing routes hide themselves client-side.
 */
export default function PopularProjectPromoFromRequest() {
  return <PopularProjectPromo />;
}
