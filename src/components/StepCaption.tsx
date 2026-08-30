import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts, shadows } from "../theme";
import { ease } from "../animation";

/**
 * The step label for each walkthrough beat.
 *
 * Layout notes (the earlier version had several small alignment faults):
 *  - The numeral and the label are centred on a shared baseline grid rather
 *    than each being vertically centred in its own box, which previously left
 *    the number sitting low against the text.
 *  - The numeral is set in the serif at a matched optical size instead of a
 *    cramped mono, and the leading zero is dropped — "3" reads cleaner than
 *    "03" at this scale.
 *  - A vertical rule separates the number from the label, which is the
 *    site's own idiom (see the footer and the outro attribution) and is
 *    calmer than a filled block.
 *  - Padding is symmetric and the corner radius matches the card.
 */
export const StepCaption: React.FC<{
  step: string;
  label: string;
  startAt: number;
  durationInFrames: number;
}> = ({ step, label, startAt, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - startAt;
  const outAt = durationInFrames - 16;

  if (local < 0 || local > durationInFrames) return null;

  const enter = spring({
    frame: local,
    fps,
    config: { damping: 20, mass: 0.7, stiffness: 150 },
  });

  const exit = interpolate(local, [outAt, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.in,
  });

  // "03" → "3": the padded form adds visual noise at this size.
  const numeral = String(Number(step));

  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        bottom: 62,
        display: "flex",
        alignItems: "center",
        gap: 22,
        // Symmetric vertical padding; slightly more on the right so the
        // label has breathing room after the last glyph.
        padding: "20px 34px 20px 26px",
        borderRadius: 14,
        backgroundColor: colors.paper,
        border: `1px solid ${colors.border}`,
        boxShadow: shadows.lift,
        opacity:
          interpolate(enter, [0, 0.5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }) *
          (1 - exit),
        translate: `${interpolate(enter, [0, 1], [-36, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}px ${exit * 20}px`,
      }}
    >
      {/* Step number — accent colour, serif, optically matched to the label.
          `lineHeight: 1` plus flex centring keeps it on the label's centre
          line rather than riding low. */}
      <span
        style={{
          fontFamily: fonts.serif,
          fontWeight: 600,
          fontSize: 30,
          lineHeight: 1,
          color: colors.accent,
          display: "flex",
          alignItems: "center",
          // Tabular-ish fixed width so captions with different step numbers
          // all align to the same left edge.
          minWidth: 20,
          justifyContent: "center",
        }}
      >
        {numeral}
      </span>

      {/* Hairline rule, matching the site's divider idiom. */}
      <span
        style={{
          width: 1,
          alignSelf: "stretch",
          backgroundColor: colors.border,
        }}
      />

      <span
        style={{
          fontFamily: fonts.serif,
          fontWeight: 500,
          fontSize: 32,
          lineHeight: 1,
          color: colors.primary,
          display: "flex",
          alignItems: "center",
        }}
      >
        {label}
      </span>
    </div>
  );
};
