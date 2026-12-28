import PropertyV3 from "./propertypageV3";
import ProjectHeroLcpPreload from "./ProjectHeroLcpPreload";
import { sanitizeHtml } from "@/app/_global_components/sanitize";
import {
  buildProjectHeroLcpProps,
  getProjectHeroSlides,
} from "@/lib/optimizedImage";

function extractBullets(html, max = 4) {
  if (!html || typeof html !== "string") return [];
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return [];
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10 && s.length < 160);
  return parts.slice(0, max);
}

function slimProjectDetailForClient(projectDetail) {
  if (!projectDetail || typeof projectDetail !== "object") return projectDetail;
  const {
    projectWalkthroughDescription: _walk,
    amenityDesc: _aDesc,
    amenityDescription: _aDescription,
    floorPlanDesc: _fpDesc,
    floorPlanDescription: _fpDescription,
    locationDesc: _lDesc,
    locationDescription: _lDescription,
    metaTitle: _mTitle,
    metaKeyword: _mKey,
    metaDescription: _mDesc,
    builder,
    ...rest
  } = projectDetail;

  let clientBuilder = builder;
  if (builder && typeof builder === "object") {
    const {
      builderDescription: _bDesc,
      metaTitle: _bmTitle,
      metaKeyword: _bmKey,
      metaDescription: _bmDesc,
      ...builderRest
    } = builder;
    clientBuilder = builderRest;
  }

  return {
    ...rest,
    ...(clientBuilder !== undefined ? { builder: clientBuilder } : {}),
  };
}

export default function PropertyServer(props) {
  const { projectDetail } = props;
  const heroSlides = getProjectHeroSlides(projectDetail);
  const heroPrimaryLcp = buildProjectHeroLcpProps(
    heroSlides[0],
    projectDetail?.projectName,
  );

  const overviewRaw = projectDetail?.projectWalkthroughDescription || "";
  const overviewHtml = overviewRaw ? sanitizeHtml(overviewRaw) : "";
  const whyBullets = extractBullets(overviewRaw, 4);

  const amenityDescHtml =
    projectDetail?.amenityDescription || projectDetail?.amenityDesc || "";
  const floorPlanRaw =
    projectDetail?.floorPlanDescription || projectDetail?.floorPlanDesc || "";
  const floorPlanDescHtml = floorPlanRaw ? sanitizeHtml(floorPlanRaw) : "";
  const locationRaw =
    projectDetail?.locationDescription || projectDetail?.locationDesc || "";
  const locationDescHtml = locationRaw ? sanitizeHtml(locationRaw) : "";
  const builderAboutRaw = projectDetail?.builder?.builderDescription || "";
  const builderAboutDescHtml = builderAboutRaw
    ? sanitizeHtml(builderAboutRaw)
    : "";

  const clientProjectDetail = slimProjectDetailForClient(projectDetail);

  return (
    <>
      <ProjectHeroLcpPreload projectDetail={projectDetail} />
      <PropertyV3
        {...props}
        projectDetail={clientProjectDetail}
        heroSlides={heroSlides}
        heroPrimaryLcp={heroPrimaryLcp}
        whyBullets={whyBullets}
        overviewSlot={
          overviewHtml ? (
            <div
              className="pd3-card__body"
              dangerouslySetInnerHTML={{ __html: overviewHtml }}
            />
          ) : null
        }
        amenityDescSlot={
          amenityDescHtml ? (
            <div
              className="amenities-description text-center mb-4"
              dangerouslySetInnerHTML={{ __html: amenityDescHtml }}
            />
          ) : null
        }
        floorPlanDescSlot={
          floorPlanDescHtml ? (
            <div
              className="pd3-card__body pd3-fp-description"
              dangerouslySetInnerHTML={{ __html: floorPlanDescHtml }}
            />
          ) : null
        }
        locationDescSlot={
          locationDescHtml ? (
            <div
              className="pd3-card__body"
              style={{ marginBottom: 16 }}
              dangerouslySetInnerHTML={{ __html: locationDescHtml }}
            />
          ) : null
        }
        builderAboutDescSlot={
          builderAboutDescHtml ? (
            <div
              className="pd3-builder-hero__desc text-center"
              dangerouslySetInnerHTML={{ __html: builderAboutDescHtml }}
            />
          ) : null
        }
      />
    </>
  );
}
