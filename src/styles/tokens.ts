/** Zentrik Apple-inspired design tokens */

export const colors = {
  light: {
    black: "#1d1d1f",
    white: "#ffffff",
    pureBlack: "#000000",
    lightGray: "#f5f5f7",
    appleBlue: "#0071e3",
    linkBlue: "#0066cc",
    linkBlueDark: "#2997ff",
    gray80: "rgba(0,0,0,0.8)",
    gray48: "rgba(0,0,0,0.48)",
    buttonActive: "#ededf2",
    filterBg: "#fafafc",
    overlay: "rgba(210,210,215,0.64)",
  },
  dark: {
    black: "#f5f5f7",
    white: "#000000",
    lightGray: "#1d1d1f",
    appleBlue: "#2997ff",
    linkBlue: "#2997ff",
    gray80: "rgba(255,255,255,0.8)",
    gray48: "rgba(255,255,255,0.48)",
    buttonActive: "#333336",
    filterBg: "#1c1c1e",
    overlay: "rgba(60,60,67,0.64)",
    surfaces: ["#272729", "#28282a", "#2a2a2d", "#242426"],
  },
} as const;

export const typography = {
  hero: {
    fontSize: "56px",
    fontWeight: 600,
    lineHeight: "1.07",
    letterSpacing: "-0.28px",
  },
  sectionHeading: {
    fontSize: "40px",
    fontWeight: 600,
    lineHeight: "1.10",
  },
  tileHeading: {
    fontSize: "28px",
    fontWeight: 400,
    lineHeight: "1.14",
  },
  body: {
    fontSize: "17px",
    fontWeight: 400,
    lineHeight: "1.47",
    letterSpacing: "-0.374px",
  },
  caption: {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "1.43",
  },
  micro: {
    fontSize: "12px",
  },
} as const;

export const fonts = {
  sans: [
    "Inter",
    "-apple-system",
    "BlinkMacSystemFont",
    "SF Pro Display",
    "SF Pro Text",
    "Helvetica Neue",
    "Arial",
    "sans-serif",
  ],
} as const;

export const radii = {
  card: "8px",
  form: "8px",
  button: "8px",
  filter: "11px",
  pill: "980px",
  icon: "50%",
} as const;

export const shadows = {
  card: "rgba(0,0,0,0.22) 3px 5px 30px 0px",
  cardDark: "rgba(0,0,0,0.5) 3px 5px 30px 0px",
} as const;
