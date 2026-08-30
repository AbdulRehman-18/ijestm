/**
 * ============================================================
 *  WALKTHROUGH BEATS
 * ============================================================
 *
 * Each beat is one UI surface, shown alone, with a believable interaction
 * played over it.
 *
 * SOURCE OF THE UI
 * ----------------
 *  - `kind: "capture"` — a REAL screenshot of the running site. Static pages
 *    come from `scripts/capture-site.mjs`; the multi-state flow beats come
 *    from `scripts/capture-flows.mjs`, which drives the real UI and captures
 *    each genuine state (empty form → file attached, empty → ID typed).
 *  - `kind: "rebuilt"` — a 1:1 rebuild from production source, used ONLY for
 *    the two pages behind PrivateRoute. Flagged below.
 *
 * TARGETING RULE
 * --------------
 * A beat's `cursor.to` and its `spotlights` rect MUST point at the same
 * element. They drifted apart once before — the cursor sat on one queue row
 * while the highlight lit a different one — which reads as a bug. Every pair
 * below derives from a shared entry in `TARGET`, so the relationship is
 * explicit rather than a coincidence of two hand-typed numbers.
 *
 * PACING
 * ------
 * Every beat holds its settled state ≥45 frames (1.5s) after the interaction
 * completes, so the result can actually be read.
 */

import type { ScrollMove, Zoom } from "./components/RealScreen";

type TypeIntoCfg = {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  startAt: number;
  speed?: number;
  fontSize?: number;
};

type Spot = {
  x: number;
  y: number;
  width: number;
  height: number;
  startAt: number;
  durationInFrames: number;
  dim?: number;
};

type CursorMove = {
  from: [number, number];
  to: [number, number];
  startAt: number;
  clickAt?: number;
  hideAt?: number;
};

type Common = {
  id: string;
  url: string;
  durationInFrames: number;
  caption: { step: string; label: string };
  captionAt?: number;
  spotlights?: Spot[];
  cursor?: CursorMove;
  /** Camera push into the acting region. */
  zoom?: Zoom;
  /** Character-by-character typing over a real input. */
  typeInto?: TypeIntoCfg;
};

export type Beat =
  | (Common & { kind: "capture"; capture: string; scroll?: ScrollMove })
  | (Common & {
      kind: "rebuilt";
      screen:
        | "home"
        | "submit"
        | "track"
        | "editorialPanel"
        | "reviewForm";
      /** Frame the submit modal's file lands / the track ID starts typing. */
      actionAt?: number;
    });

/**
 * Measured element positions, as % of the page area of each capture.
 * `cx`/`cy` is the click point and `x/y/w/h` the surrounding box, so the
 * cursor and the highlight always describe the same element.
 */
const T = {
  /** "Submit Paper" CTA in the homepage hero. */
  homeSubmit: { cx: 12, cy: 64, x: 6, y: 59, w: 14, h: 9 },
  /** The dropzone in the submission modal. */
  dropzone: { cx: 50, cy: 45, x: 26, y: 33, w: 48, h: 25 },
  /** The attached-file row that replaces it after upload. */
  fileRow: { cx: 50, cy: 38, x: 26, y: 32, w: 48, h: 12 },
  /** "Next Step" at the modal foot. */
  nextStep: { cx: 70, cy: 92, x: 62, y: 88, w: 15, h: 7 },
  /** The manuscript-ID input on the tracking page. */
  trackInput: { cx: 44, cy: 34, x: 20, y: 29, w: 48, h: 10 },
  /** The "Track" button beside it. */
  trackBtn: { cx: 75, cy: 34, x: 69, y: 29, w: 13, h: 10 },
  /** The top row of the editorial queue. */
  queueTop: { cx: 40, cy: 40, x: 23, y: 35.5, w: 54, h: 8.5 },
  /** The Recommendation block on the review form. */
  accept: { cx: 35, cy: 62, x: 24, y: 57, w: 52, h: 9 },
};

/** Cursor destination from a target. */
const at = (t: { cx: number; cy: number }): [number, number] => [t.cx, t.cy];
/** Spotlight rect from the same target. */
const box = (t: { x: number; y: number; w: number; h: number }) => ({
  x: t.x,
  y: t.y,
  width: t.w,
  height: t.h,
});

/* ---------------------------------------------------------------- */
/*  AUTHOR FLOW — all real captures                                  */
/* ---------------------------------------------------------------- */

export const AUTHOR_BEATS: Beat[] = [
  {
    kind: "rebuilt",
    id: "home",
    screen: "home",
    url: "ijestm.aitm.edu.in",
    durationInFrames: 225, // 7.5s
    cursor: {
      from: [76, 86],
      to: at(T.homeSubmit),
      startAt: 62,
      clickAt: 108,
      hideAt: 156,
    },
    spotlights: [{ ...box(T.homeSubmit), startAt: 92, durationInFrames: 66 }],
    caption: { step: "01", label: "Start at the journal homepage" },
  },
  {
    // The submission modal as a rebuilt component. One continuous beat:
    // cursor arrives at the dropzone, clicks, and the real file row springs
    // in with a progress bar and then the green check — animated natively
    // rather than cut between two screenshots.
    kind: "rebuilt",
    id: "submit",
    screen: "submit",
    actionAt: 108,
    url: "ijestm.aitm.edu.in/submit",
    durationInFrames: 300, // 10s
    zoom: {
      from: 1.0,
      to: 1.28,
      focusX: T.dropzone.cx,
      focusY: T.dropzone.cy,
      startAt: 34,
      durationInFrames: 76,
    },
    cursor: {
      from: [74, 76],
      to: at(T.dropzone),
      startAt: 46,
      clickAt: 100,
      hideAt: 152,
    },
    spotlights: [{ ...box(T.dropzone), startAt: 74, durationInFrames: 92 }],
    caption: { step: "02", label: "Attach your research paper" },
  },
  {
    // The tracking page as a rebuilt component. The ID types into the real
    // field character by character; no screenshot masking involved.
    kind: "rebuilt",
    id: "track",
    screen: "track",
    actionAt: 78,
    url: "ijestm.aitm.edu.in/track-manuscript",
    durationInFrames: 270, // 9s
    zoom: {
      from: 1.0,
      to: 1.5,
      focusX: T.trackInput.cx,
      focusY: T.trackInput.cy,
      startAt: 22,
      durationInFrames: 68,
    },
    cursor: {
      from: [76, 60],
      to: at(T.trackInput),
      startAt: 30,
      clickAt: 72,
      hideAt: 118,
    },
    spotlights: [{ ...box(T.trackInput), startAt: 54, durationInFrames: 150 }],
    caption: { step: "03", label: "Track it with your manuscript ID" },
  },
];

/* ---------------------------------------------------------------- */
/*  EDITOR FLOW                                                      */
/* ---------------------------------------------------------------- */

export const EDITOR_BEATS: Beat[] = [
  {
    // ⚠️ PATH B REBUILD — /editorial-panel is behind PrivateRoute.
    kind: "rebuilt",
    id: "editorial-panel",
    screen: "editorialPanel",
    url: "ijestm.aitm.edu.in/editorial-panel",
    durationInFrames: 255, // 8.5s
    // Cursor and highlight both resolve from T.queueTop. These previously
    // disagreed (cursor y58, highlight y38), which is the mismatch visible
    // in the review screenshots.
    cursor: {
      from: [78, 80],
      to: at(T.queueTop),
      startAt: 96,
      clickAt: 146,
      hideAt: 200,
    },
    spotlights: [{ ...box(T.queueTop), startAt: 128, durationInFrames: 74 }],
    caption: { step: "01", label: "Every submission in one queue" },
  },
  {
    // ⚠️ PATH B REBUILD — /review/:paperId is behind PrivateRoute.
    kind: "rebuilt",
    id: "review",
    screen: "reviewForm",
    url: "ijestm.aitm.edu.in/review/IJESTM-2024-0042",
    durationInFrames: 255, // 8.5s
    cursor: {
      from: [72, 32],
      to: at(T.accept),
      startAt: 92,
      clickAt: 140,
      hideAt: 206,
    },
    spotlights: [{ ...box(T.accept), startAt: 122, durationInFrames: 82 }],
    caption: { step: "02", label: "Score against five criteria, then decide" },
  },
  {
    kind: "capture",
    id: "current-issue",
    capture: "current-issue",
    url: "ijestm.aitm.edu.in/current-issue",
    durationInFrames: 225, // 7.5s
    scroll: { from: 0, to: 220, startAt: 40, durationInFrames: 120 },
    caption: { step: "03", label: "Published and live for readers" },
  },
];
