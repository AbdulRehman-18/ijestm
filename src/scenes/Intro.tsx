import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KineticHeadline } from "../components/KineticHeadline";
import { colors, fonts } from "../theme";
import { ease } from "../animation";

/**
 * SCENE 1 — OPENING HOOK (0–5.5s)
 *
 * A short, punchy claim whose letters resolve into place, then the crest and
 * institutional line. Kinetic treatment is confined to this beat and the
 * outro; the walkthrough between them stays calm.
 */
export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const crestIn = spring({
    frame: frame - 74,
    fps,
    config: { damping: 15, mass: 0.9, stiffness: 110 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg }}>
      {/* Headline */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 150px",
          translate: `0px ${interpolate(frame, [70, 100], [0, -104], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: ease.inOut,
          })}px`,
        }}
      >
        <KineticHeadline
          text="Peer-reviewed. Open access."
          startAt={6}
          fontSize={118}
          accentWords={["access."]}
        />
      </AbsoluteFill>

      {/* Crest + institutional line, arriving after the headline settles. */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          translate: "0px 116px",
          opacity: interpolate(crestIn, [0, 0.6], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <Img
          src={staticFile("images/ijestm-icon.png")}
          style={{
            width: 104,
            height: "auto",
            scale: interpolate(crestIn, [0, 1], [0.8, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              output: "perceptual-scale",
            }),
          }}
        />
        <div
          style={{
            fontFamily: fonts.sans,
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: 4.6,
            textTransform: "uppercase",
            color: colors.muted,
            marginTop: 22,
          }}
        >
          Published by Anjuman Institute of Technology &amp; Management
        </div>
        <div
          style={{
            fontFamily: fonts.mono,
            fontSize: 13,
            letterSpacing: 2.4,
            color: colors.muted,
            marginTop: 10,
          }}
        >
          BHATKAL · ISSN 3139-6453
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
