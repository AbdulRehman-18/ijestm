import { Fragment } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { RealScreen, Spotlight, Cursor, TypeInto } from "../components/RealScreen";
import { StepCaption } from "../components/StepCaption";
import { EditorialPanelScreen, ReviewFormScreen } from "../components/ui/EditorScreens";
import { HomeScreen, SubmitScreen, TrackScreen } from "../components/ui/AuthorScreens";
import type { Beat } from "../clips";
import { colors, fonts, shadows } from "../theme";
import { ease } from "../animation";

/**
 * The product-demo segment.
 *
 * STAGING RULES (a deliberate change from the earlier version, which read as
 * a collage of cards fading in and out):
 *   - ONE UI surface on screen at a time, centred, with generous space.
 *   - Every beat runs a believable interaction: cursor travels in, clicks,
 *     the page responds, and the result is held long enough to read.
 *   - Each beat holds ≥1.5s in its settled state before the next transition.
 *   - An ambient blurred backdrop sits behind the floating window so this
 *     segment reads as "live demo", distinct from the editorial intro/outro.
 *   - Cursor motion is spring-driven with slight overshoot; nothing linear.
 */

// Short enough that two page screenshots never ghost through each other.
const TRANSITION_FRAMES = 10;

/** Soft ambient wash behind the floating window — demo segment only. */
const AmbientBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg }}>
      {/* Two very soft, slow-drifting tints. Kept far below the UI in
          contrast so the window stays the subject. */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 55% at 22% 18%, rgba(13,71,161,0.07), transparent 70%),
                       radial-gradient(55% 50% at 82% 88%, rgba(13,71,161,0.05), transparent 70%)`,
          translate: `0px ${interpolate(frame, [0, 240], [0, -14], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: ease.inOut,
          })}px`,
        }}
      />
    </AbsoluteFill>
  );
};

export const FlowScene: React.FC<{
  beats: Beat[];
  sectionTitle: string;
}> = ({ beats, sectionTitle }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill name={`Flow-${sectionTitle}`}>
      <AmbientBackdrop />

      <TransitionSeries>
        {beats.map((beat, i) => (
          <Fragment key={beat.id}>
            <TransitionSeries.Sequence
              durationInFrames={beat.durationInFrames}
              name={beat.id}
            >
              {beat.kind === "capture" ? (
                <RealScreen
                  capture={beat.capture}
                  url={beat.url}
                  scroll={beat.scroll}
                  zoom={beat.zoom}
                >
                  {/* Typing sits under the highlight and cursor so the
                      pointer stays the topmost element. */}
                  {beat.typeInto ? <TypeInto {...beat.typeInto} /> : null}
                  {beat.spotlights?.map((s, si) => (
                    <Spotlight key={si} {...s} />
                  ))}
                  {beat.cursor ? <Cursor {...beat.cursor} /> : null}
                </RealScreen>
              ) : (
                <RebuiltScreen beat={beat} />
              )}

              <StepCaption
                step={beat.caption.step}
                label={beat.caption.label}
                startAt={beat.captionAt ?? 14}
                durationInFrames={
                  beat.durationInFrames - (beat.captionAt ?? 14)
                }
              />
            </TransitionSeries.Sequence>

            {i < beats.length - 1 ? (
              <TransitionSeries.Transition
                // A gentle dissolve keeps focus on the single surface rather
                // than throwing cards around the frame.
                presentation={fade()}
                timing={springTiming({
                  config: { damping: 200 },
                  durationInFrames: TRANSITION_FRAMES,
                })}
              />
            ) : null}
          </Fragment>
        ))}
      </TransitionSeries>

      {/* Section title, held briefly over the opening beat.
          zIndex keeps it above the browser window rather than behind it. */}
      <AbsoluteFill style={{ pointerEvents: "none", zIndex: 10 }}>
        <div
          style={{
            position: "absolute",
            top: 186,
            // Same left edge and card treatment as the step caption below,
            // so the two read as one system rather than two stray labels.
            left: 96,
            padding: "18px 34px 18px 26px",
            borderRadius: 14,
            backgroundColor: colors.paper,
            border: `1px solid ${colors.border}`,
            boxShadow: shadows.lift,
            display: "flex",
            alignItems: "center",
            gap: 22,
            opacity: interpolate(frame, [6, 24, 104, 124], [0, 1, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: ease.out,
            }),
            translate: `${interpolate(frame, [6, 26], [-28, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: ease.out,
            })}px 0px`,
          }}
        >
          {/* A small accent dot occupies the same slot the step number holds
              in the caption below, then the same hairline divider follows —
              so both cards share one structure. */}
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: colors.accent,
              flexShrink: 0,
            }}
          />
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
              fontWeight: 600,
              fontSize: 40,
              lineHeight: 1,
              color: colors.primary,
              display: "flex",
              alignItems: "center",
            }}
          >
            {sectionTitle}
          </span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Wrapper for the two Path B rebuilds, framed identically to the real
 * captures so the two are visually continuous.
 */
const RebuiltScreen: React.FC<{ beat: Extract<Beat, { kind: "rebuilt" }> }> = ({
  beat,
}) => {
  // The submit and track screens drive their own interaction from `actionAt`,
  // so the state change is real component state rather than an overlay.
  const rebuilt =
    beat.screen === "home" ? (
      <HomeScreen />
    ) : beat.screen === "submit" ? (
      <SubmitScreen uploadAt={beat.actionAt} />
    ) : beat.screen === "track" ? (
      <TrackScreen typeAt={beat.actionAt} />
    ) : beat.screen === "editorialPanel" ? (
      <EditorialPanelScreen />
    ) : (
      <ReviewFormScreen />
    );

  return (
    <RealScreen url={beat.url} rebuilt={rebuilt} zoom={beat.zoom}>
      {beat.spotlights?.map((s, si) => (
        <Spotlight key={si} {...s} />
      ))}
      {beat.cursor ? <Cursor {...beat.cursor} /> : null}
    </RealScreen>
  );
};
