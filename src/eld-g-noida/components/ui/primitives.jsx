/**
 * Shared building blocks for the Eldeco Greater Noida (green) page.
 * Type scale and spacing follow the Figma frame (1440 wide, 90px gutters).
 */

import { ICON_VERSION } from "@/eld-g-noida/config/content";

const cx = (...c) => c.filter(Boolean).join(" ");

/** 1440 design: max-w 1536, 90px side gutters at xl; tighter below. */
export function Container({ className = "", children }) {
  return (
    <div className={cx("mx-auto w-full max-w-[1536px] px-5 sm:px-8 md:px-10 lg:px-12 xl:px-[90px]", className)}>
      {children}
    </div>
  );
}

/** Section wrapper: 90px vertical padding on desktop, compact on mobile. */
export function Section({ id, className = "", children, ...rest }) {
  return (
    <section id={id} className={cx("py-14 md:py-[72px] lg:py-[90px]", className)} {...rest}>
      {children}
    </section>
  );
}

/** Poppins Medium 13 / 18, tracking 1.3px, uppercase. */
export function Eyebrow({ className = "", children }) {
  return (
    <p className={cx("text-[12px] font-medium uppercase leading-[18px] tracking-[1.3px] md:text-[13px]", className)}>
      {children}
    </p>
  );
}

/** Outfit SemiBold 36 / 44, tracking -0.5px. */
export function Heading2({ className = "", children }) {
  return (
    <h2
      className={cx(
        "font-['SG_Outfit'] text-[28px] font-semibold leading-[36px] tracking-[-0.5px] md:text-[32px] md:leading-[40px] lg:text-[36px] lg:leading-[44px]",
        className,
      )}
    >
      {children}
    </h2>
  );
}

/** Eyebrow + H2 block used at the top of most sections. */
export function SectionHeading({ eyebrow, title, eyebrowClass = "", titleClass = "", className = "" }) {
  return (
    <div data-reveal className={cx("flex max-w-[672px] flex-col gap-2", className)}>
      <Eyebrow className={eyebrowClass}>{eyebrow}</Eyebrow>
      <Heading2 className={titleClass}>{title}</Heading2>
    </div>
  );
}

const PILL =
  "inline-flex items-center justify-center whitespace-nowrap rounded-full text-[15px] font-medium leading-[20px] tracking-[0.2px] transition-colors duration-300";

/**
 * Pill buttons from the design.
 *   solid   green fill (#147b58)
 *   glass   translucent on photos / dark sections
 *   outline green border on white
 */
export const pill = {
  solid: cx(PILL, "bg-[#147b58] px-6 py-3 text-white hover:bg-[#0b4d36]"),
  glass: cx(
    PILL,
    "border border-[#ffffff66] bg-[#32302b8c] px-[25px] py-[13px] text-[#f5f0e7] backdrop-blur-[12px] hover:bg-[#32302bcc]",
  ),
  ghostDark: cx(
    PILL,
    "border border-[#fef9f033] bg-[#fef9f01a] px-[25px] py-[13px] text-white hover:bg-[#fef9f033]",
  ),
  outline: cx(
    PILL,
    "w-full border border-[#147b58] bg-white px-6 py-[14px] text-[#147b58] hover:bg-[#147b58] hover:text-white",
  ),
};

/** The leaf glyph used as a bullet throughout the design. */
export function Leaf({ size = 20, className = "" }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/eld-g-noida/icons/leaf.png${ICON_VERSION}`}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={cx("shrink-0", className)}
      style={{ width: size, height: size }}
    />
  );
}

export { cx };
