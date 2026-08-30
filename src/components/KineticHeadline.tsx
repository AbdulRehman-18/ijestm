import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../theme";

/**
 * Kinetic headline for the OPENING HOOK and CLOSING BEAT only.
 *
 * Letters scramble through random glyphs and then resolve into place with a
 * spring, rather than fading in. Deliberately confident and energetic — and
 * deliberately NOT used in the mid-video walkthrough, which stays calm.
 *
 * HOW THE HANDOFF WORKS (this was previously buggy — see below)
 * ------------------------------------------------------------
 * Each character is a fixed-width box sized to its FINAL glyph. The scramble
 * glyph and the final glyph are two absolutely-positioned layers stacked
 * inside that box, and their opacities are complementary: the scramble is
 * fully gone by the exact frame the real character starts appearing.
 *
 * The original version swapped `textContent` on a single auto-width span.
 * Two things went wrong:
 *   1. Scramble letters are wider than the real ones (an uppercase "K" vs a
 *      lowercase "r"), so every following character shifted horizontally on
 *      each scramble tick — the line visibly jittered.
 *   2. Because the box resized mid-resolve, partially-resolved words read as
 *      garbled overlap, e.g. "reseaLKDP H" instead of "research."
 * Reserving the final width and cross-fading two stacked layers fixes both.
 */

/** Frames a character spends scrambling before its real glyph takes over. */
const SCRAMBLE_FRAMES = 8;

export const KineticHeadline: React.FC<{
  text: string;
  startAt: number;
  fontSize?: number;
  /** Words rendered in the accent colour. Used sparingly — one per line. */
  accentWords?: string[];
  align?: "center" | "flex-start";
}> = ({ text, startAt, fontSize = 108, accentWords = [], align = "center" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");

  /**
   * Scramble pool.
   *
   * Deliberately narrow, lowercase-only glyphs of near-identical advance
   * width. Using the full alphabet meant a wide "W" or "K" could not fit the
   * box reserved for a narrow "r", so it spilled over its neighbours and the
   * word read as overlapping garbage ("reseaxuhE o"). Restricting the pool
   * keeps every substitute within the space its target character occupies.
   */
  const SCRAMBLE = "acemnorsuvxz";

  let charIndex = -1;

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align,
        gap: `${fontSize * 0.16}px ${fontSize * 0.3}px`,
        maxWidth: 1560,
      }}
    >
      {words.map((word, wi) => {
        const isAccent = accentWords.some(
          (a) =>
            a.replace(/[.,!?]/g, "").toLowerCase() ===
            word.replace(/[.,!?]/g, "").toLowerCase(),
        );

        return (
          <span key={word + wi} style={{ display: "inline-flex" }}>
            {word.split("").map((ch, ci) => {
              charIndex += 1;
              const delay = Math.round(charIndex * 1.6);
              const local = frame - startAt - delay;

              const settle = spring({
                frame: local,
                fps,
                config: { damping: 13, mass: 0.6, stiffness: 150 },
              });

              // HARD SWITCH, not a cross-fade. A cross-fade guarantees a
              // window where both glyphs are painted at once, which is the
              // "leftover glyphs overlapping the real text" bug. Exactly one
              // of the two layers is mounted on any given frame.
              const isResolved = local >= SCRAMBLE_FRAMES;
              const scrambleMounted = local >= 0 && !isResolved;

              const scrambleGlyph =
                SCRAMBLE[
                  Math.floor(
                    random(`${charIndex}-${Math.floor(local / 2)}`) *
                      SCRAMBLE.length,
                  )
                ];

              // A space has no glyph to scramble; render it as plain width.
              const isSpace = ch === " ";

              return (
                <span
                  key={ci}
                  style={{
                    // The box is sized by the FINAL character, held in the
                    // layout by an invisible copy below. Scramble glyphs are
                    // positioned absolutely inside it and cannot move
                    // anything, however wide they are.
                    position: "relative",
                    display: "inline-block",
                    // Hard containment: whatever glyph the scramble picks, it
                    // cannot paint outside the width reserved for the real
                    // character, so neighbouring letters never overlap.
                    overflow: "hidden",
                    verticalAlign: "top",
                    fontFamily: fonts.serif,
                    fontWeight: 600,
                    fontSize,
                    lineHeight: 1.08,
                    color: isAccent ? colors.accent : colors.primary,
                    opacity: interpolate(settle, [0, 0.4], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    }),
                    translate: interpolate(
                      settle,
                      [0, 1],
                      ["0px 26px", "0px 0px"],
                      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                    ),
                  }}
                >
                  {/* Width reservation: the real glyph, invisible, holding
                      the box open at its final size from frame one. */}
                  <span style={{ visibility: "hidden" }}>
                    {isSpace ? " " : ch}
                  </span>

                  {/* Final glyph — mounted only once the scramble is gone,
                      so the two can never be painted on the same frame. */}
                  {isResolved || isSpace ? (
                    <span
                      style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {isSpace ? " " : ch}
                    </span>
                  ) : null}

                  {/* Scramble glyph — absolutely positioned, so its width
                      never affects layout. Unmounted once resolved. */}
                  {scrambleMounted && !isSpace ? (
                    <span
                      style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        // Fades within its own lifetime only; it is unmounted
                        // before the real glyph ever mounts.
                        opacity: interpolate(
                          local,
                          [0, 1, SCRAMBLE_FRAMES - 1, SCRAMBLE_FRAMES],
                          [0, 0.75, 0.75, 0],
                          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                        ),
                        filter: "blur(1.2px)",
                      }}
                    >
                      {scrambleGlyph}
                    </span>
                  ) : null}
                </span>
              );
            })}
          </span>
        );
      })}
    </div>
  );
};
