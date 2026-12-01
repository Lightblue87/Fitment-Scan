/** Einfache Linien-Symbole für Navigation und Status (currentColor). */
const common = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const HomeIcon = () => (
  <svg {...common}>
    <path d="M3 11l9-7 9 7" />
    <path d="M5 10v10h14V10" />
  </svg>
);

export const MeasureIcon = () => (
  <svg {...common}>
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M12 2v3M12 19v3" />
  </svg>
);

export const HistoryIcon = () => (
  <svg {...common}>
    <path d="M8 6h12M8 12h12M8 18h12" />
    <path d="M4 6h.01M4 12h.01M4 18h.01" />
  </svg>
);

export const MoreIcon = () => (
  <svg {...common}>
    <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth={3} />
  </svg>
);

export const CheckIcon = () => (
  <svg {...common}>
    <path d="M5 12l5 5 9-10" />
  </svg>
);

export const AlertIcon = () => (
  <svg {...common}>
    <path d="M12 8v5M12 17h.01" />
    <circle cx="12" cy="12" r="9" />
  </svg>
);

export const ChevronIcon = () => (
  <svg {...common}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export const ArrowLeftIcon = () => (
  <svg {...common}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const ArrowUpIcon = () => (
  <svg {...common}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);

export const CloseIcon = () => (
  <svg {...common}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const ZoomIcon = () => (
  <svg {...common}>
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);
