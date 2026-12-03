import Icon from "./ui/Icon";
import EnquiryButton, { EnquiryTrigger } from "./enquiry/EnquiryButton";
import { icons } from "../assets";
import styles from "./FloatingActions.module.css";

/**
 * Floating Call button (23:657; mobile 23:986) and the mobile fixed bottom bar (23:983).
 * No phone / WhatsApp links on this page — every call action opens the enquiry popup.
 */
export default function FloatingActions() {
  return (
    <>
      <div className={styles.floating}>
        <EnquiryTrigger
          className={`ets-water ${styles.fab} ${styles.fabCall}`}
          label="Request a Call Back"
          title="Request a Call Back"
          submitLabel="Request Call Back"
          source="Floating call button"
        >
          <Icon src={icons.phoneDark26} size={26} />
        </EnquiryTrigger>
      </div>

      <div className={styles.bar}>
        <EnquiryButton
          variant="outline"
          icon={icons.phoneBronze20}
          className={styles.barButton}
          title="Request a Call Back"
          submitLabel="Request Call Back"
          source="Mobile bar — Call Now"
        >
          Call Now
        </EnquiryButton>
        <EnquiryButton arrow className={styles.barButton}>
          Enquire Now
        </EnquiryButton>
      </div>
    </>
  );
}
