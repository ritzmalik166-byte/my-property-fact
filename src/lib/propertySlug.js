const MAX_SLUG_BODY_LENGTH = 76;

/**
 * Normalize any text segment into clean URL-safe lowercase hyphenated tokens.
 */
export function slugifyPart(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .replace(/-{2,}/g, "-");
}

function normalizedPhraseIncludes(haystackSlug, needleSlug) {
  if (!haystackSlug || !needleSlug) return false;
  if (haystackSlug === needleSlug) return true;
  return `-${haystackSlug}-`.includes(`-${needleSlug}-`);
}

function truncateAtHyphen(slug, maxLen) {
  if (!slug || slug.length <= maxLen) return slug;
  const sliced = slug.slice(0, maxLen);
  const lastHyphen = sliced.lastIndexOf("-");
  const clipped = lastHyphen > 16 ? sliced.slice(0, lastHyphen) : sliced;
  return clipped.replace(/(^-|-$)/g, "");
}

function getPropertyDescriptorParts(property) {
  const parts = [];
  const bedroomsNum = Number(property?.bedrooms);
  const hasBedrooms = Number.isFinite(bedroomsNum) && bedroomsNum > 0;
  const subTypeSlug = slugifyPart(property?.subType || property?.propertyType);
  const listingTypeSlug = slugifyPart(property?.listingType);
  const projectSlug = slugifyPart(property?.projectName);

  if (hasBedrooms) {
    const bedSlug = `${Math.trunc(bedroomsNum)}bhk`;
    parts.push(bedSlug);
    if (subTypeSlug) {
      parts.push(subTypeSlug);
    } else if (listingTypeSlug) {
      parts.push(listingTypeSlug);
    } else {
      parts.push("property");
    }
  } else if (subTypeSlug) {
    if (
      !projectSlug &&
      listingTypeSlug &&
      !normalizedPhraseIncludes(subTypeSlug, listingTypeSlug)
    ) {
      parts.push(listingTypeSlug);
    }
    parts.push(subTypeSlug);
  } else if (listingTypeSlug) {
    parts.push(listingTypeSlug);
  }

  if (projectSlug) {
    const current = parts.join("-");
    if (
      !current ||
      (!normalizedPhraseIncludes(current, projectSlug) &&
        !normalizedPhraseIncludes(projectSlug, current))
    ) {
      parts.push(projectSlug);
    }
  }

  if (!parts.length) {
    const rawTitle = String(
      property?.title || property?.propertyTitle || property?.name || "",
    ).trim();
    const titleSlug = slugifyPart(rawTitle);
    if (titleSlug) {
      parts.push(titleSlug);
    } else {
      parts.push("property");
    }
  }

  return parts;
}

function getPropertyLocationParts(property, descriptorSlug) {
  const localitySlug = slugifyPart(property?.locality || property?.sector);
  const citySlug = slugifyPart(property?.city);
  const parts = [];

  if (localitySlug && !normalizedPhraseIncludes(descriptorSlug, localitySlug)) {
    parts.push(localitySlug);
  }

  if (
    citySlug &&
    !normalizedPhraseIncludes(descriptorSlug, citySlug) &&
    !parts.some(
      (existing) =>
        normalizedPhraseIncludes(existing, citySlug) ||
        normalizedPhraseIncludes(citySlug, existing),
    )
  ) {
    parts.push(citySlug);
  }

  if (!parts.length && property?.address) {
    const firstAddr = String(property.address).split(",")[0];
    const addrSlug = truncateAtHyphen(slugifyPart(firstAddr), 28);
    if (addrSlug && !normalizedPhraseIncludes(descriptorSlug, addrSlug)) {
      parts.push(addrSlug);
    }
  }

  return parts;
}

/**
 * Generate a deterministic, SEO-friendly property slug ending with `-{id}`.
 * Accepts a full or partial property object from public or portal APIs.
 */
export function buildPropertySlug(property) {
  if (!property || typeof property !== "object") {
    return property != null ? String(property) : "";
  }

  const rawId = property.id;
  const idStr =
    rawId !== null && rawId !== undefined && String(rawId).trim() !== ""
      ? String(rawId).trim()
      : "";

  const descriptorSlug = getPropertyDescriptorParts(property).join("-");
  const locationParts = getPropertyLocationParts(property, descriptorSlug);
  let locationSlug = locationParts.join("-");

  let bodySlug = descriptorSlug || "property";

  if (locationSlug) {
    if (locationSlug.length > 36) {
      locationSlug = truncateAtHyphen(locationSlug, 36);
    }

    const connector = /(^|-)in-/.test(bodySlug) ? "-" : "-in-";
    const maxDescriptorLen = Math.max(
      24,
      MAX_SLUG_BODY_LENGTH - connector.length - locationSlug.length,
    );
    if (bodySlug.length > maxDescriptorLen) {
      bodySlug = truncateAtHyphen(bodySlug, maxDescriptorLen) || bodySlug;
    }
    bodySlug = `${bodySlug}${connector}${locationSlug}`;
  } else {
    bodySlug = truncateAtHyphen(bodySlug, MAX_SLUG_BODY_LENGTH) || "property";
  }

  return idStr ? `${bodySlug}-${idStr}` : bodySlug;
}

export function buildPropertyPath(property) {
  const slug = buildPropertySlug(property);
  return slug ? `/properties/${slug}` : "/properties";
}

/**
 * Extract numeric property ID from either legacy (`186`, `retail-181`) or
 * SEO (`office-ansal-corporate-park-in-sector-142-noida-186`) slugs.
 */
export function getPropertyIdFromSlug(slug) {
  if (!slug) return null;
  const slugStr = String(slug).trim();
  const parts = slugStr.split("-");
  const lastPart = parts[parts.length - 1];
  if (!Number.isNaN(Number(lastPart)) && lastPart !== "") {
    const parsed = parseInt(lastPart, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  if (!Number.isNaN(Number(slugStr)) && slugStr !== "") {
    const parsed = parseInt(slugStr, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

export function projectSlugFromPropertyName(projectName) {
  const slug = slugifyPart(projectName);
  return slug || null;
}
