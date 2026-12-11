const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const ArrowIcon = ({ className = "size-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const ArrowUpRightIcon = ({ className = "size-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

export const CloseIcon = ({ className = "size-5" }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export const ChevronIcon = ({ className = "size-5", dir = "right" }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    style={{ transform: dir === "left" ? "rotate(180deg)" : undefined }}
    {...base}
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const DownloadIcon = ({ className = "size-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16" />
  </svg>
);

export const LockIcon = ({ className = "size-5" }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

export const PinIcon = ({ className = "size-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

export const ExpandIcon = ({ className = "size-4" }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);

export const MetroIcon = ({ className = "size-5" }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <rect x="5" y="3" width="14" height="14" rx="3" />
    <path d="M5 11h14M9 21l-2-4M15 21l2-4" />
    <circle cx="9" cy="14" r=".6" fill="currentColor" />
    <circle cx="15" cy="14" r=".6" fill="currentColor" />
  </svg>
);

export const HospitalIcon = ({ className = "size-5" }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M2 21h20M12 7v6M9 10h6" />
  </svg>
);

export const RoadIcon = ({ className = "size-5" }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M4 21 9 3M20 21 15 3M12 6v2M12 11v2M12 16v2" />
  </svg>
);
