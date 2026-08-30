import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { colors, shadows } from "../theme";
import { ease } from "../animation";

/**
 * Displays a REAL screenshot of the IJESTM site inside a browser window.
 *
 * This replaces the previous hand-drawn page components. The image is an
 * actual capture of the running app (see `scripts/capture-site.mjs`), so
 * buttons, badges, shadows, spacing and type are the production ones by
 * definition — there is nothing left to get subtly wrong.
 *
 * Motion is built AROUND the capture: scroll, spotlight, cursor and
 * highlight overlays, never redrawing the UI itself.
 */

/**
 * A camera push into part of the page.
 *
 * Without this, a beat shows the whole 1920-wide page and a change confined
 * to one input or one row is far too small to read at playback speed — which
 * is exactly why the submission and tracking beats did not land.
 *
 * `focusX`/`focusY` is the point (in page-area %) the camera moves toward.
 */
export type Zoom = {
  from: number;
  to: number;
  focusX: number;
  focusY: number;
  startAt: number;
  durationInFrames: number;
};

export type ScrollMove = {
  /** Scroll offset in px at the start, in capture-space. */
  from: number;
  /** Offset at the end. */
  to: number;
  /** Frame the move starts. */
  startAt: number;
  /** How long the move takes. */
  durationInFrames: number;
};

export const RealScreen: React.FC<{
  /**
   * Filename in public/captures/, without extension. Omit when passing
   * `rebuilt` instead.
   */
  capture?: string;
  /**
   * A Path B rebuilt screen, used only for pages that could not be captured
   * because they sit behind auth. Rendered in the same browser frame so
   * captured and rebuilt beats look continuous.
   */
  rebuilt?: React.ReactNode;
  /** Address shown in the browser chrome. */
  url: string;
  /** Optional slow scroll down the captured page. */
  scroll?: ScrollMove;
  /** Optional camera push into the region where the action happens. */
  zoom?: Zoom;
  /** Overlays: cursor, spotlight, callouts. */
  children?: React.ReactNode;
}> = ({ capture, rebuilt, url, scroll, zoom, children }) => {
  const frame = useCurrentFrame();

  // Camera push. Scaling about the focus point keeps that element centred
  // as the frame tightens, so the viewer's eye is led to the change.
  const zoomScale = zoom
    ? interpolate(
        frame,
        [zoom.startAt, zoom.startAt + zoom.durationInFrames],
        [zoom.from, zoom.to],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: ease.power2Out,
        },
      )
    : 1;

  const scrollY = scroll
    ? interpolate(
        frame,
        [scroll.startAt, scroll.startAt + scroll.durationInFrames],
        [scroll.from, scroll.to],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: ease.inOut,
        },
      )
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg }}>
      <AbsoluteFill style={{ padding: "40px 56px" }}>
        <div
          style={{
            position: "absolute",
            inset: "40px 56px",
            borderRadius: 12,
            overflow: "hidden",
            backgroundColor: colors.paper,
            border: `1px solid ${colors.border}`,
            boxShadow: shadows.lift,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Browser chrome */}
          <div
            style={{
              height: 46,
              flexShrink: 0,
              backgroundColor: "#F6F6F6",
              borderBottom: `1px solid ${colors.border}`,
              display: "flex",
              alignItems: "center",
              paddingLeft: 20,
              gap: 9,
            }}
          >
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
              <div
                key={c}
                style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: c }}
              />
            ))}
            <div
              style={{
                marginLeft: 18,
                padding: "6px 20px",
                borderRadius: 6,
                backgroundColor: colors.paper,
                border: `1px solid ${colors.border}`,
                fontFamily: "system-ui, sans-serif",
                fontSize: 12,
                color: colors.muted,
                minWidth: 300,
              }}
            >
              {url}
            </div>
          </div>

          {/* The real capture, scrolled rather than redrawn. */}
          <div
            style={{
              flex: 1,
              position: "relative",
              overflow: "hidden",
              scale: zoomScale,
              transformOrigin: zoom
                ? `${zoom.focusX}% ${zoom.focusY}%`
                : "center center",
            }}
          >
            {capture ? (
              <Img
                src={staticFile(`captures/${capture}.png`)}
                style={{
                  position: "absolute",
                  top: -scrollY,
                  left: 0,
                  width: "100%",
                  height: "auto",
                  display: "block",
                }}
              />
            ) : (
              <div style={{ position: "absolute", inset: 0, top: -scrollY }}>
                {rebuilt}
              </div>
            )}
            {/* Overlays live INSIDE this box, which is the page area below
                the browser toolbar and is the same box the screenshot fills.
                That is what makes percentage coordinates in `Spotlight` and
                `Cursor` line up with what is actually on screen — measuring
                them against the outer window (which includes the 46px
                toolbar) is what previously put highlights off-target. */}
            {children}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * A soft spotlight that dims the backdrop around one region of the page.
 *
 * IMPLEMENTATION NOTE — this component was previously buggy in two ways:
 *
 *  1. It painted four dimming panels *around* the focus rect. Because those
 *     panels are opaque fills rather than a cutout, the focused region ended
 *     up rendering as a bare box with nothing showing through — the "empty
 *     white box floating over the options" symptom.
 *  2. It drew a separate 2px accent border as its own absolutely-positioned
 *     div. When the rect was even slightly wrong, that border appeared as a
 *     stray blue rectangle disconnected from any element — easily mistaken
 *     for a captured browser focus ring.
 *
 * Both are fixed by using ONE element with a huge spread `box-shadow`. The
 * shadow dims everything outside the element while the element itself stays
 * fully transparent, so the real page always shows through the focus region.
 * There is no second layer that can drift out of alignment.
 *
 * Coordinates are percentages of the PAGE AREA (the region below the browser
 * toolbar), not of the whole window — see `RealScreen`, which renders
 * spotlights inside the same box as the screenshot so the two share a
 * coordinate space.
 */
export const Spotlight: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  startAt: number;
  durationInFrames: number;
  /**
   * How dark the surrounding page gets. Kept low by default: these pages
   * have large empty areas, and a heavy dim makes the whole frame read as a
   * flat grey wash rather than as a highlight.
   */
  dim?: number;
}> = ({ x, y, width, height, startAt, durationInFrames, dim = 0.16 }) => {
  const frame = useCurrentFrame();
  const local = frame - startAt;

  if (local < 0 || local > durationInFrames) return null;

  const strength = interpolate(
    local,
    [0, 14, durationInFrames - 14, durationInFrames],
    [0, dim, dim, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease.power2Out },
  );

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: `${width}%`,
        height: `${height}%`,
        // Generously rounded so the lit area reads as a soft pool of light
        // rather than a drawn box.
        borderRadius: 28,
        pointerEvents: "none",
        // The cutout: transparent inside, dimming everything outside.
        //
        // NO outline or border here by design. A rectangular stroke around
        // the highlight competed with the cursor for attention and looked
        // like a drawn-on annotation; the dim alone directs the eye, and the
        // pointer stays the only thing marking the exact target.
        boxShadow: `0 0 0 9999px rgba(26,26,26,${strength})`,
      }}
    />
  );
};

/**
 * A cursor that travels to a point and clicks.
 *
 * Motion uses `spring()` with slight overshoot — linear interpolation reads
 * as robotic, which is one of the things that made the old demo feel fake.
 */
export const Cursor: React.FC<{
  /** Start position, % of window. */
  from: [number, number];
  /** End position, % of window. */
  to: [number, number];
  /** Frame the cursor starts moving. */
  startAt: number;
  /** Frame the click fires (relative to composition). */
  clickAt?: number;
  /** Frames until the cursor fades out. */
  hideAt?: number;
}> = ({ from, to, startAt, clickAt, hideAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Two-phase travel. A single linear tween reads robotic; a single spring
  // overshoots the target and looks springy on a UI. This eases out along a
  // GSAP power3.out curve, then a low-amplitude spring settles the last
  // fraction — which is how a real hand arrives at a button.
  const glide = interpolate(frame, [startAt, startAt + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.power3Out,
  });

  const settle = spring({
    frame: frame - startAt - 20,
    fps,
    config: { damping: 26, mass: 0.5, stiffness: 120 },
  });

  // The glide covers 92% of the distance; the spring closes the rest, so the
  // cursor never visibly overshoots the element it is about to click.
  const travel = glide * 0.92 + settle * 0.08;

  const x = interpolate(travel, [0, 1], [from[0], to[0]]);
  const y = interpolate(travel, [0, 1], [from[1], to[1]]);

  // A subtle arc: real pointer movement is never perfectly straight.
  const arc = Math.sin(travel * Math.PI) * -1.4;

  const clickLocal = clickAt === undefined ? -999 : frame - clickAt;

  const opacity = interpolate(
    frame,
    [startAt - 8, startAt + 4, (hideAt ?? 99999) - 10, hideAt ?? 99999],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y + arc}%`,
        opacity,
        pointerEvents: "none",
      }}
    >
      {/* Click ripple */}
      {clickLocal > -1 && clickLocal < 30 ? (
        <div
          style={{
            position: "absolute",
            left: -30,
            top: -30,
            width: 60,
            height: 60,
            borderRadius: "50%",
            border: `2px solid ${colors.accent}`,
            scale: interpolate(clickLocal, [0, 22], [0.3, 1.5], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: ease.circOut,
              output: "perceptual-scale",
            }),
            opacity: interpolate(clickLocal, [0, 3, 24], [0, 0.8, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        />
      ) : null}

      <svg
        width={34}
        height={34}
        viewBox="0 0 24 24"
        style={{
          display: "block",
          // Press down on click.
          scale: interpolate(clickLocal, [0, 4, 11], [1, 0.84, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: ease.out,
            output: "perceptual-scale",
          }),
          // A stronger shadow so the white cursor stays legible over the
          // light UI now that no highlight box frames it.
          filter: "drop-shadow(0 3px 7px rgba(0,0,0,0.42))",
        }}
      >
        <path
          d="M5 3 L5 19 L9.5 14.5 L12.5 21 L15 20 L12 13.5 L18 13.5 Z"
          fill="#FFFFFF"
          stroke={colors.primary}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/**
 * Types text character-by-character over a real captured input.
 *
 * WHY THIS EXISTS
 * ---------------
 * The tracking beat originally cut between two screenshots: one with the
 * placeholder, one with the ID filled in. The difference was 0.087% of the
 * frame, so at playback speed nothing appeared to happen at all.
 *
 * This overlays the actual capture's input box and types into it, matching
 * the site's own input typography, so the viewer watches the ID being
 * entered. The underlying screenshot stays the real page; only the text
 * inside the field is animated.
 */
export const TypeInto: React.FC<{
  text: string;
  /** Input box position, % of the page area. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Frame typing begins. */
  startAt: number;
  /** Frames per character. */
  speed?: number;
  fontSize?: number;
}> = ({ text, x, y, width, height, startAt, speed = 2.4, fontSize = 26 }) => {
  const frame = useCurrentFrame();
  const local = frame - startAt;

  if (local < 0) return null;

  const shown = Math.min(text.length, Math.floor(local / speed));
  const typed = text.slice(0, shown);
  const done = shown >= text.length;

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: `${width}%`,
        height: `${height}%`,
        display: "flex",
        alignItems: "center",
        // Masks the placeholder with the input's own fill and shape, so the
        // overlay reads as the field itself rather than a band over it.
        backgroundColor: "#F9FAFB",
        borderRadius: 10,
        paddingLeft: "4.6%",
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <span
        style={{
          fontFamily: "system-ui, -apple-system, sans-serif",
          fontSize,
          color: "#1A1A1A",
          whiteSpace: "nowrap",
        }}
      >
        {typed}
        {/* Caret blinks while typing, then holds briefly and clears. */}
        <span
          style={{
            opacity: done
              ? local % 24 < 12
                ? 0.7
                : 0
              : 1,
            color: "#0D47A1",
            fontWeight: 300,
          }}
        >
          |
        </span>
      </span>
    </div>
  );
};
