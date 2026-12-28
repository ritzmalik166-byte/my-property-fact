import { buildPropertyPath, buildPropertySlug } from "@/lib/propertySlug";

/**
 * Generate a public /properties/[slug] URL segment from a property object or (title, id).
 */
export function generatePropertySlug(titleOrProperty, id) {
  if (titleOrProperty && typeof titleOrProperty === "object") {
    return buildPropertySlug(titleOrProperty);
  }
  return buildPropertySlug({ title: titleOrProperty, id });
}

export function getPublicPropertyUrl(titleOrProperty, id) {
  if (titleOrProperty && typeof titleOrProperty === "object") {
    return buildPropertyPath(titleOrProperty);
  }
  return buildPropertyPath({ title: titleOrProperty, id });
}
