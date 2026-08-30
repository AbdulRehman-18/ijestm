import { AbsoluteFill, Sequence, staticFile, useVideoConfig, interpolate } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, springTiming, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";

import { Intro } from "./scenes/Intro";
import { AuthorFlow } from "./scenes/AuthorFlow";
import { EditorFlow } from "./scenes/EditorFlow";
import { Outro } from "./scenes/Outro";

import { SCENE_DURATIONS, TRANSITION_DURATIONS } from "./timeline";
import { colors } from "./theme";

/**
 * ============================================================
 *  MUSIC
 * ============================================================
 * Drop an MP3 at `public/audio/soundtrack.mp3` and set MUSIC_ENABLED to true.
 * The curve ramps in, ducks under the walkthrough so the UI leads, lifts for
 * the closing beat, then fades out.
 *
 * Royalty-free: Pixabay Music, Uppbeat, Free Music Archive. Confirm the
 * licence covers promotional use before publishing.
 */
const MUSIC_ENABLED = false;
const MUSIC_FILE = "audio/soundtrack.mp3";

export const Main: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.intro} name="Hook">
          <Intro />
        </TransitionSeries.Sequence>

        {/* Into the product. A directional move marks the shift from the
            kinetic hook to the calm walkthrough. */}
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={springTiming({
            config: { damping: 200 },
            durationInFrames: TRANSITION_DURATIONS.introToAuthor,
          })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.author} name="AuthorFlow">
          <AuthorFlow />
        </TransitionSeries.Sequence>

        {/* Hand-off from the author's side of the desk to the editor's. */}
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({
            durationInFrames: TRANSITION_DURATIONS.authorToEditor,
          })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.editor} name="EditorFlow">
          <EditorFlow />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({
            durationInFrames: TRANSITION_DURATIONS.editorToOutro,
          })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.outro} name="Close">
          <Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {MUSIC_ENABLED ? (
        <Sequence name="Music">
          <Audio
            src={staticFile(MUSIC_FILE)}
            loop
            loopVolumeCurveBehavior="extend"
            volume={(f) => musicLevel(f, durationInFrames)}
          />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

/** Ramp in → duck under the demo → lift for the close → fade out. */
const musicLevel = (f: number, total: number) =>
  interpolate(
    f,
    [0, 40, 165, 400, total - 210, total - 34, total],
    [0, 0.52, 0.52, 0.32, 0.32, 0.48, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
