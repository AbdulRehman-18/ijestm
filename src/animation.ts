/**
 * Shared motion vocabulary.
 *
 * Every scene pulls its easing and spring configs from here so the whole
 * video moves with one consistent hand. Nothing in this project animates
 * linearly except cross-dissolve opacity, where linear is correct.
 */

import { Easing } from "remotion";
import type { SpringConfig } from "remotion";

/**
 * Easing curves.
 *
 * `out` is the workhorse: a strong decelerating curve (the "expo out" feel)
 * that makes elements arrive fast and settle softly.
 */
export const ease = {
  /** Fast arrival, soft settle. Default for entrances. (expo.out) */
  out: Easing.bezier(0.16, 1, 0.3, 1),
  /** Gentle both ends. Use for camera moves that start and stop on screen. */
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  /** Accelerating. Use for exits leaving the frame. */
  in: Easing.bezier(0.7, 0, 0.84, 0),
  /** Subtle overshoot for playful accents. (back.out) */
  backOut: Easing.bezier(0.34, 1.56, 0.64, 1),

  /**
   * NOTE ON GSAP / FRAMER MOTION
   * ----------------------------
   * Neither library can drive animation here: both animate against
   * wall-clock time, while Remotion renders deterministically from
   * `useCurrentFrame()`. Wiring them in produces a video that looks right in
   * a browser preview and renders as a still or a stutter.
   *
   * What actually carries their feel is the easing, so the curves below are
   * ported directly from GSAP's eases and Framer's default transitions.
   */

  /** GSAP `power2.out` — the standard UI deceleration. */
  power2Out: Easing.bezier(0.25, 0.46, 0.45, 0.94),
  /** GSAP `power3.out` — stronger arrival, good for cursor travel. */
  power3Out: Easing.bezier(0.215, 0.61, 0.355, 1),
  /** GSAP `power4.out` — near-expo, for decisive reveals. */
  power4Out: Easing.bezier(0.165, 0.84, 0.44, 1),
  /** GSAP `circ.out` — a soft landing with a long tail. */
  circOut: Easing.bezier(0.075, 0.82, 0.165, 1),
  /** Framer Motion's `easeOut` default. */
  framerOut: Easing.bezier(0, 0, 0.58, 1),
  /** Framer's "gentle" anticipate — a slight pull-back before moving. */
  anticipate: Easing.bezier(0.36, 0, 0.66, -0.56),
};

/**
 * Spring configurations.
 *
 * Higher damping = less bounce. These are tuned so the logo has visible
 * life without wobbling, and UI-like elements feel crisp rather than springy.
 */
export const springs = {
  /** Confident entrance with a hint of overshoot. For the logo. */
  hero: { damping: 14, mass: 0.9, stiffness: 110 } satisfies Partial<SpringConfig>,
  /** Snappy, minimal bounce. For text lines and captions. */
  crisp: { damping: 20, mass: 0.7, stiffness: 150 } satisfies Partial<SpringConfig>,
  /** Heavy and smooth, no perceptible bounce. For panels and clips. */
  smooth: { damping: 30, mass: 1, stiffness: 90 } satisfies Partial<SpringConfig>,
  /** Loose and bouncy. For the cursor click pulse. */
  pop: { damping: 11, mass: 0.6, stiffness: 200 } satisfies Partial<SpringConfig>,
};

/**
 * Staggered delay for the nth item in a group.
 *
 * Uses a mild decay so later items in a long list don't drift too far
 * behind the first — the group still reads as a single gesture.
 */
export const stagger = (index: number, step: number, decay = 0.88) => {
  let delay = 0;
  for (let i = 0; i < index; i++) {
    delay += step * Math.pow(decay, i);
  }
  return delay;
};
