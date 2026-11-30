"use client";

import { useEffect, useState } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import DetailRows from "../ui/DetailRows";
import EnquiryButton from "../enquiry/EnquiryButton";
import { useEnquiry } from "../enquiry/EnquiryContext";
import { hasSubmittedLead } from "../../lib/leadUnlock";
import { icons } from "../../assets";
import { DIRECTIONS_URL, DISTANCES, MAP_EMBED_URL, SECTION_IDS } from "../../data/content";
import prose from "./Prose.module.css";
import styles from "./LocationCard.module.css";

const toRows = (list) => list.map((d) => ({ label: d.place, value: d.distance }));

/** Popup shown by the locked map / "Get Directions"; success returns the visitor to #location. */
const MAP_GATE = {
  title: "Fill the Form to View Location",
  submitLabel: "Unlock Location Map",
  source: "Location map (locked)",
  returnTo: "location",
};

/**
 * Card / Location — desktop 23:477, mobile 23:902.
 * The Google Map stays locked (iframe not even rendered, so it can't be opened in Maps)
 * until the visitor has submitted any enquiry form on this page.
 */
export default function LocationCard() {
  const { openEnquiry } = useEnquiry();
  // read after mount — storage isn't available during server render
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => {
    setUnlocked(hasSubmittedLead());
  }, []);

  return (
    <Card id={SECTION_IDS.location} title="Location">
      {/* Live Google Map (replaces the stylised map frame 23:479 / 23:904; same size + radius) */}
      <div className={styles.map}>
        {unlocked ? (
          <iframe
            src={MAP_EMBED_URL}
            title="Eldeco Terra & Sol, Sector 80, Gurugram — Google Maps"
            className={styles.mapFrame}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button type="button" className={styles.mapLocked} onClick={() => openEnquiry(MAP_GATE)}>
            <span className={styles.mapLockedBg} aria-hidden="true" />
            <span className={styles.mapLockedPanel}>
              <span className={styles.mapLockedPin}>
                <Icon src={icons.pinBronze20} size={20} />
              </span>
              <span className={styles.mapLockedTitle}>View exact location on map</span>
              <span className={styles.mapLockedText}>Fill the enquiry form to unlock the map &amp; directions.</span>
              <span className={`ets-water ${styles.mapLockedCta}`}>Unlock Location</span>
            </span>
          </button>
        )}
      </div>

      <div className={`${styles.address} ets-d`}>
        <p className={styles.addressLabel}>Address</p>
        <p className={prose.body}>Eldeco Terra &amp; Sol, Sector 80, Gurugram, Haryana</p>
      </div>
      <hr className={`${styles.divider} ets-d`} />

      <h3 className={prose.subheading}>Location Advantage</h3>
      <p className={`${prose.body} ets-d`}>
        Sector 80 sits close to NH-48, Dwarka Expressway and KMP Expressway, with quick access to IMT Manesar, Cyber
        City and IGI Airport.
      </p>

      <DetailRows columns={[toRows(DISTANCES.col1), toRows(DISTANCES.col2)]} />

      <div className={styles.ctas}>
        <EnquiryButton
          icon={icons.calendarDark}
          arrow
          className={styles.cta}
          title="Schedule Your Site Visit"
          submitLabel="Book My Site Visit"
        >
          Book a Site Visit
        </EnquiryButton>
        {unlocked ? (
          <Button
            href={DIRECTIONS_URL}
            variant="outline"
            icon={icons.pinBronze20}
            className={`${styles.cta} ${styles.directions}`}
          >
            Get Directions
          </Button>
        ) : (
          <EnquiryButton
            variant="outline"
            icon={icons.pinBronze20}
            className={`${styles.cta} ${styles.directions}`}
            {...MAP_GATE}
            source="Location — Get Directions (locked)"
          >
            Get Directions
          </EnquiryButton>
        )}
      </div>
    </Card>
  );
}
