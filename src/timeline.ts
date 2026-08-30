/**
 * Single source of truth for scene timing.
 *
 * DURATION MATH: transitions overlap the two scenes they join, so the finished
 * video is SHORTER than the sum of the scene durations. `TOTAL_DURATION` does
 * that subtraction — including the transitions nested inside each flow scene —
 * so the composition length always matches what actually renders.
 */

import { FPS } from "./theme";
import { AUTHOR_BEATS, EDITOR_BEATS } from "./clips";

export const sec = (s: number) => Math.round(s * FPS);

/** Frames consumed by the dissolves between beats inside a flow scene. */
const BEAT_TRANSITION = 10;

const flowLength = (beats: { durationInFrames: number }[]) =>
  beats.reduce((sum, b) => sum + b.durationInFrames, 0) -
  BEAT_TRANSITION * (beats.length - 1);

export const SCENE_DURATIONS = {
  intro: sec(5.5),
  author: flowLength(AUTHOR_BEATS),
  editor: flowLength(EDITOR_BEATS),
  outro: sec(6.5),
};

export const TRANSITION_DURATIONS = {
  introToAuthor: sec(0.5),
  // Kept short: a long cross-dissolve between two different full-page
  // screenshots ghosts them together and neither reads.
  authorToEditor: sec(0.3),
  editorToOutro: sec(0.5),
};

const totalScenes = Object.values(SCENE_DURATIONS).reduce((a, b) => a + b, 0);
const totalTransitions = Object.values(TRANSITION_DURATIONS).reduce(
  (a, b) => a + b,
  0,
);

export const TOTAL_DURATION = totalScenes - totalTransitions;
