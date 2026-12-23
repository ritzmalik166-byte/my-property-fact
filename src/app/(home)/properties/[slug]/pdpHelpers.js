import { formatAgeOfConstruction } from "@/lib/utils";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

export const AMENITY_CATEGORIES = [
  { key: "safety", label: "Safety & Security", chipLabel: "Safety" },
  { key: "convenience", label: "Daily Convenience", chipLabel: "Convenience" },
  { key: "utilities", label: "Essential Utilities", chipLabel: "Utilities" },
  { key: "fitness", label: "Fitness & Recreation", chipLabel: "Fitness" },
  { key: "community", label: "Community & Leisure", chipLabel: "Community" },
];

export function resolveListerType(property) {
  const raw = String(
    property?.listerType ||
      property?.userType ||
      property?.postedBy ||
      "",
  ).toUpperCase();
  if (/BROKER|DEALER|AGENT/.test(raw)) return "BROKER";
  if (/OWNER/.test(raw)) return "OWNER";
  if (property?.userExperience || Number(property?.userTotalDeals) > 0) {
    return "BROKER";
  }
  return "OWNER";
}

export function getListingImageUrl(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return null;
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }

  let clean = imageUrl.trim();
  if (/^[A-Za-z]:[/\\]/.test(clean)) {
    const idx = clean.toLowerCase().indexOf("property-listings");
    if (idx === -1) return null;
    clean = clean.slice(idx);
  }

  clean = clean.replace(/\\/g, "/").replace(/^\/+/, "");
  if (clean.startsWith("uploads/")) {
    clean = clean.slice("uploads/".length);
  }

  const parts = clean.split("/");
  if (parts.length >= 3 && parts[0] === "property-listings") {
    return `${API_BASE_URL}get/images/property-listings/${parts[1]}/${parts.slice(2).join("/")}`;
  }
  if (parts.length === 2) {
    return `${API_BASE_URL}get/images/${parts[0]}/${parts[1]}`;
  }
  return null;
}

export function getCatalogIconUrl(rawUrl, folder, fallbackEndpoint) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
    return rawUrl;
  }
  let clean = rawUrl.trim();
  if (/^[A-Za-z]:[/\\]/.test(clean)) {
    const idx = clean.toLowerCase().indexOf(folder);
    if (idx !== -1) clean = clean.slice(idx);
  }
  clean = clean.replace(/\\/g, "/").replace(/^\/+/, "");
  const parts = clean.split("/");
  const filename = parts[parts.length - 1];
  if (!filename) return null;
  return `${API_BASE_URL}${fallbackEndpoint}/${filename}`;
}

export function formatPropertyPrice(price) {
  if (!price && price !== 0) return "Price on request";
  const numPrice = typeof price === "string" ? parseFloat(price) : price;
  if (Number.isNaN(numPrice)) return "Price on request";
  if (numPrice >= 10000000) return `₹${(numPrice / 10000000).toFixed(2)} Cr`;
  if (numPrice >= 100000) return `₹${(numPrice / 100000).toFixed(2)} L`;
  return `₹${Math.round(numPrice).toLocaleString("en-IN")}`;
}

export function formatAreaValue(area, showSqM = false) {
  if (area === null || area === undefined || area === "") return null;
  const numeric = typeof area === "string" ? parseFloat(area) : area;
  if (Number.isNaN(numeric)) return null;
  if (showSqM) {
    const sqM = (numeric * 0.092903).toFixed(2);
    return `${numeric.toLocaleString("en-IN")} sq.ft. (${sqM} sq.m.)`;
  }
  return `${numeric.toLocaleString("en-IN")} sq.ft.`;
}

export function formatPricePerSqft(price) {
  if (!price) return null;
  const num = typeof price === "string" ? parseFloat(price) : price;
  if (Number.isNaN(num) || num <= 0) return null;
  return `₹${Math.round(num).toLocaleString("en-IN")} per sq.ft.`;
}

export function resolveAmenityCategoryAndIcon(title = "") {
  const lower = String(title).toLowerCase();

  if (/cctv|camera|surveillance/.test(lower)) {
    return { category: "safety", icon: "/pdp-icons/amenity-cctv.svg" };
  }
  if (/fire|extinguisher|smoke|alarm/.test(lower)) {
    return { category: "safety", icon: "/pdp-icons/amenity-fire.svg" };
  }
  if (/secur|guard|gated|intercom|access/.test(lower)) {
    return { category: "safety", icon: "/pdp-icons/amenity-security.svg" };
  }
  if (/park|garage|valet/.test(lower) && !/theme park|central park|children|kids/.test(lower) && !/^park$/.test(lower.trim())) {
    return { category: "convenience", icon: "/pdp-icons/amenity-parking.svg" };
  }
  if (/lift|elevator|escalator/.test(lower)) {
    return { category: "convenience", icon: "/pdp-icons/amenity-lifts.svg" };
  }
  if (/grocery|shop|mart|atm|bank|cafeteria|food|retail|concierge|laundry/.test(lower)) {
    return { category: "convenience", icon: "/pdp-icons/amenity-grocery.svg" };
  }
  if (/rain\s*water|harvest|stp|waste/.test(lower)) {
    return { category: "utilities", icon: "/pdp-icons/amenity-rainwater.svg" };
  }
  if (/solar|power|backup|dg|electricity|ev|charg|wifi|internet/.test(lower)) {
    return { category: "utilities", icon: "/pdp-icons/amenity-solar.svg" };
  }
  if (/water|supply|piped|gas/.test(lower)) {
    return { category: "utilities", icon: "/pdp-icons/amenity-water.svg" };
  }
  if (/yoga|meditation|spa|sauna|wellness/.test(lower)) {
    return { category: "fitness", icon: "/pdp-icons/amenity-yoga.svg" };
  }
  if (/indoor|squash|badminton|tennis|basketball|cricket|table|pool\s*table|billiards|sports|games/.test(lower)) {
    return { category: "fitness", icon: "/pdp-icons/amenity-indoor-games.svg" };
  }
  if (/park|garden|green|lawn|jog|cycling|track|landscape/.test(lower)) {
    return { category: "fitness", icon: "/pdp-icons/amenity-park.svg" };
  }
  if (/gym|fitness|health|swim|pool/.test(lower)) {
    return { category: "fitness", icon: "/pdp-icons/amenity-gym.svg" };
  }
  if (/amphitheatre|amphitheater|open\s*air/.test(lower)) {
    return { category: "community", icon: "/pdp-icons/amenity-amphitheatre.svg" };
  }
  if (/theatre|theater|cinema|movie|auditorium/.test(lower)) {
    return { category: "community", icon: "/pdp-icons/amenity-theatre.svg" };
  }
  if (/hall|banquet|party|lounge|deck|terrace|kids|play\s*area/.test(lower)) {
    return { category: "community", icon: "/pdp-icons/amenity-hall.svg" };
  }
  if (/club/.test(lower)) {
    return { category: "community", icon: "/pdp-icons/amenity-club.svg" };
  }
  return { category: "community", icon: "/pdp-icons/amenity-club.svg" };
}

export function groupAmenitiesByCategory(amenitiesList = []) {
  const buckets = new Map(
    AMENITY_CATEGORIES.map((c) => [c.key, { ...c, items: [] }]),
  );

  amenitiesList.forEach((amenity, index) => {
    const title = amenity?.title || String(amenity || "").trim();
    if (!title) return;
    const { category, icon } = resolveAmenityCategoryAndIcon(title);
    const bucket = buckets.get(category) || buckets.get("community");
    const apiIcon = amenity?.amenityImageUrl
      ? getCatalogIconUrl(amenity.amenityImageUrl, "amenity", "fetch-image/amenity")
      : null;
    bucket.items.push({
      id: amenity?.id ?? `${category}-${index}`,
      title,
      icon: apiIcon || icon,
      hasCustomIcon: Boolean(apiIcon),
    });
  });

  return Array.from(buckets.values()).filter((b) => b.items.length > 0);
}

export function resolveLocalityBenefitIcon(name = "") {
  const lower = String(name).toLowerCase();
  if (/hospital|clinic|medical|pharma|health/.test(lower)) {
    return "/pdp-icons/locality-hospital.svg";
  }
  if (/metro|train|rail|station|bus|expressway|highway/.test(lower)) {
    return "/pdp-icons/locality-train.svg";
  }
  if (/school|college|university|academy|institute/.test(lower)) {
    return "/pdp-icons/locality-school.svg";
  }
  if (/mall|market|shop|plaza|complex|business|it\s*park/.test(lower)) {
    return "/pdp-icons/locality-mall.svg";
  }
  if (/airport|aviation|terminal/.test(lower)) {
    return "/pdp-icons/locality-plane.svg";
  }
  return "/pdp-icons/map-pin-light.svg";
}

export function groupNearbyStopsForTimeline(benefits = [], allNearby = []) {
  if (!Array.isArray(benefits) || !benefits.length) return [];

  const enriched = benefits
    .map((benefit, index) => {
      const fullBenefit = allNearby.find((b) => b.id === benefit.id);
      const rawName =
        benefit.benefitName || fullBenefit?.benefitName || "Nearby Landmark";
      const rawDist = String(benefit.distance ?? "").trim();
      const numDist = parseFloat(rawDist.replace(/[^\d.]/g, ""));
      const rawIcon = benefit.benefitIcon || fullBenefit?.benefitIcon;
      const customIcon = rawIcon
        ? getCatalogIconUrl(rawIcon, "nearby-benefit", "fetch-image/nearby-benefit")
        : null;

      return {
        id: benefit.id ?? `nb-${index}`,
        name: rawName,
        distanceNum: Number.isFinite(numDist) ? numDist : 999,
        distanceLabel: rawDist
          ? `~ ${rawDist}${/km/i.test(rawDist) ? "" : " KM"}`
          : "",
        icon: customIcon || resolveLocalityBenefitIcon(rawName),
        hasCustomIcon: Boolean(customIcon),
      };
    })
    .sort((a, b) => a.distanceNum - b.distanceNum);

  // Cluster items with very close distances (within 1 KM) into max 4 stops for clean visual alignment
  const stops = [];
  for (const item of enriched) {
    const lastStop = stops[stops.length - 1];
    if (
      lastStop &&
      item.distanceNum < 999 &&
      lastStop.distanceNum < 999 &&
      Math.abs(item.distanceNum - lastStop.distanceNum) <= 0.6 &&
      lastStop.items.length < 4
    ) {
      lastStop.items.push(item);
    } else if (stops.length >= 4) {
      stops[stops.length - 1].items.push(item);
    } else {
      stops.push({
        key: `stop-${item.id}`,
        distanceNum: item.distanceNum,
        items: [item],
      });
    }
  }
  return stops;
}

export function buildDetailFacts(property) {
  const floorLabel =
    property?.floorNumber || property?.totalFloors
      ? `${property.floorNumber || "—"} of ${property.totalFloors || "—"}`
      : null;

  return [
    property?.listingType && {
      label: "Property Type",
      value: `${property.listingType}${property.subType ? ` · ${property.subType}` : ""}`,
    },
    property?.transaction && { label: "Transaction", value: property.transaction },
    property?.status && { label: "Status", value: property.status },
    property?.parking && { label: "Parking", value: property.parking },
    property?.pricePerSqft && {
      label: "Price per sq.ft",
      value: formatPricePerSqft(property.pricePerSqft),
    },
    (property?.superBuiltUpArea || property?.builtUpArea || property?.carpetArea) && {
      label: property?.superBuiltUpArea
        ? "Super Built-up Area"
        : property?.builtUpArea
          ? "Built-up Area"
          : "Carpet Area",
      value: formatAreaValue(
        property.superBuiltUpArea ||
          property.builtUpArea ||
          property.carpetArea,
      ),
    },
    property?.bathrooms != null && {
      label: isCommercialListing(property) ? "Washrooms" : "Bathrooms",
      value: bathroomCountLabel(property),
    },
    typeof property?.privateWashroom === "boolean" && {
      label: "Private Washroom",
      value: property.privateWashroom ? "Yes" : "No (shared)",
    },
    (property?.possession || property?.status) && {
      label: "Possession",
      value: property.possession || property.status,
    },
    property?.occupancy && { label: "Occupancy", value: property.occupancy },
    property?.ownershipType && {
      label: "Ownership",
      value: property.ownershipType,
    },
    property?.furnished && { label: "Furnishing", value: property.furnished },
    property?.noticePeriod != null && {
      label: "Notice Period",
      value: `${property.noticePeriod} ${property.noticePeriod === 1 ? "Month" : "Months"}`,
    },
    floorLabel && { label: "Floor", value: floorLabel },
    property?.facing && { label: "Facing", value: property.facing },
    property?.ageOfConstruction != null && {
      label: "Property Age",
      value: formatAgeOfConstruction(property.ageOfConstruction),
    },
    property?.maintenanceCharges && {
      label: "Maintenance",
      value: formatPropertyPrice(property.maintenanceCharges),
    },
    property?.bookingAmount && {
      label: "Booking Amount",
      value: formatPropertyPrice(property.bookingAmount),
    },
    property?.reraId && { label: "RERA", value: property.reraId },
  ].filter(Boolean);
}

export function buildRelatedSlug(related) {
  return related?.title
    ? `${related.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${related.id}`
    : String(related?.id ?? "");
}

export function buildRelatedTitle(related) {
  return (
    related?.projectName?.trim() ||
    related?.title ||
    [
      related?.bedrooms ? `${related.bedrooms} BHK` : null,
      related?.subType || related?.listingType || "Property",
      related?.locality ? `in ${related.locality}` : null,
    ]
      .filter(Boolean)
      .join(" ")
  );
}


/** Commercial listings record washrooms in the `bathrooms` field. */
export function isCommercialListing(property) {
  return /commercial/i.test(String(property?.listingType || ""));
}

/** "1 Washroom" / "3 Washrooms" for commercial, "1 Bath" / "3 Baths" otherwise. */
export function bathroomCountLabel(property) {
  const n = property?.bathrooms;
  if (n == null) return null;
  const one = Number(n) === 1;
  return isCommercialListing(property)
    ? `${n} ${one ? "Washroom" : "Washrooms"}`
    : `${n} ${one ? "Bath" : "Baths"}`;
}
