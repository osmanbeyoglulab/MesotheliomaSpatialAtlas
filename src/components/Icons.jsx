// Small inline icons (no icon font / external requests).
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const IconDownload = (p) => (<svg {...base} {...p}><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></svg>);
export const IconLink = (p) => (<svg {...base} {...p}><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" /><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" /></svg>);
export const IconExternal = (p) => (<svg {...base} {...p}><path d="M14 4h6v6" /><path d="M10 14 20 4" /><path d="M19 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6" /></svg>);
export const IconCheck = (p) => (<svg {...base} {...p}><path d="m5 12 5 5 9-10" /></svg>);
export const IconCopy = (p) => (<svg {...base} {...p}><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>);
export const IconMail = (p) => (<svg {...base} {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>);
export const IconPin = (p) => (<svg {...base} {...p}><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></svg>);
export const IconFilter = (p) => (<svg {...base} {...p}><path d="M3 5h18" /><path d="M6 12h12" /><path d="M10 19h4" /></svg>);
export const IconMenu = (p) => (<svg {...base} {...p}><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></svg>);
export const IconClose = (p) => (<svg {...base} {...p}><path d="M6 6l12 12" /><path d="M18 6 6 18" /></svg>);
export const IconArrow = (p) => (<svg {...base} {...p}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
export const IconDoc = (p) => (<svg {...base} {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h6" /></svg>);

export const IconGitHub = (p) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);
export const IconX = (p) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
  </svg>
);
export const IconScholar = (p) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2 1 9l4 2.6V17c0 .4.2.8.6 1 1.9 1.3 4 2 6.4 2s4.5-.7 6.4-2c.4-.2.6-.6.6-1v-5.4L23 9 12 2Zm0 9.8L5.2 9 12 4.6 18.8 9 12 11.8Z" />
  </svg>
);

// Image viewer tools
export const IconHand = (p) => (<svg {...base} {...p}><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12" /><path d="M11 11.5v-7a1.5 1.5 0 0 1 3 0V12" /><path d="M14 10.5a1.5 1.5 0 0 1 3 0V12" /><path d="M17 11.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-2c-2.2 0-3.6-.8-4.8-2.4L4.3 15.4a1.5 1.5 0 0 1 2.4-1.8L8 15" /></svg>);
export const IconRect = (p) => (<svg {...base} {...p}><rect x="4" y="5" width="16" height="14" rx="1" strokeDasharray="3 2.5" /></svg>);
export const IconLasso = (p) => (<svg {...base} {...p}><path d="M7 21c0-2 1.2-3 3-3.4" /><path d="M10 17.6C5.6 17 3 14.6 3 11.5 3 7.4 7 4 12 4s9 3.4 9 7.5-4 7.5-9 7.5" strokeDasharray="3 2.5" /></svg>);
export const IconPlus = (p) => (<svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const IconMinus = (p) => (<svg {...base} {...p}><path d="M5 12h14" /></svg>);
export const IconFit = (p) => (<svg {...base} {...p}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>);
export const IconSun = (p) => (<svg {...base} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
export const IconExpand = (p) => (<svg {...base} {...p}><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>);
export const IconCamera = (p) => (<svg {...base} {...p}><path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13" r="3.5" /></svg>);
export const IconZoomBox = (p) => (<svg {...base} {...p}><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /><rect x="7.5" y="7.5" width="6" height="6" rx=".5" /></svg>);
export const IconMove = (p) => (<svg {...base} {...p}><path d="M12 3v18M3 12h18" /><path d="m9 6 3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" /></svg>);
export const IconHome = (p) => (<svg {...base} {...p}><path d="m3 11 9-7 9 7" /><path d="M5 10v10h5v-6h4v6h5V10" /></svg>);
export const IconChart = (p) => (<svg {...base} {...p}><path d="M4 20h16" /><path d="M7 16v-5" /><path d="M12 16V6" /><path d="M17 16v-8" /></svg>);
export const IconLayers = (p) => (<svg {...base} {...p}><path d="m12 3 9 5-9 5-9-5 9-5z" /><path d="m3 13 9 5 9-5" /></svg>);
export const IconQuote = (p) => (<svg {...base} {...p}><path d="M7 7h4v4c0 3-1.5 5-4 6" /><path d="M14 7h4v4c0 3-1.5 5-4 6" /></svg>);
