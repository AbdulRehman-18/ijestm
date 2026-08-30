/**
 * Design tokens — copied verbatim from the IJESTM site's Tailwind config
 * (`public/index.html` in the site repo). These are NOT approximations.
 *
 * An earlier version of this file used invented values (#111827 ink,
 * #2563EB blue, Noto Serif). That is exactly why the walkthrough scenes
 * read as fake. Every value below is the real one.
 */

import { loadFont as loadSerif } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadSans } from "@remotion/google-fonts/SourceSans3";
import { loadFont as loadMono } from "@remotion/google-fonts/IBMPlexMono";

const serif = loadSerif("normal", {
  weights: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
});

/**
 * The site declares "Source Sans Pro". Google renamed that family to
 * Source Sans 3 and @remotion/google-fonts follows the new name — same
 * typeface, current release.
 */
const sans = loadSans("normal", {
  weights: ["300", "400", "600"],
  subsets: ["latin"],
});

const mono = loadMono("normal", {
  weights: ["400", "500"],
  subsets: ["latin"],
});

export const fonts = {
  serif: serif.fontFamily,
  sans: sans.fontFamily,
  mono: mono.fontFamily,
};

/** Tailwind `theme.extend.colors` from the site, exactly. */
export const colors = {
  primary: "#1A1A1A",
  secondary: "#4A4A4A",
  muted: "#7A7A7A",
  accent: "#0D47A1",
  accentHover: "#1565C0",
  bg: "#FAFAFA",
  paper: "#FFFFFF",
  border: "#E5E5E5",
  success: "#2E7D32",
  warning: "#F57C00",
};

/** Tailwind `theme.extend.boxShadow` from the site, exactly. */
export const shadows = {
  subtle: "0 2px 10px rgba(0, 0, 0, 0.03)",
  lift: "0 10px 30px rgba(0, 0, 0, 0.08)",
};

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const SAFE = {
  x: 142,
  y: 150,
};
