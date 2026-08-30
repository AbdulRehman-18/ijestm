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
 * SCENE 5 — CLOSING BEAT
 *
 * Wordmark, one-line tagline and the URL, with the same kinetic resolve as
 * the opening hook. The final state is held for a full 2s before the cut,
 * so the URL is actually readable.
 */

const TAGLINE = "Advancing Knowledge Through Rigorous Research.";
const SITE_URL = "ijestm.aitm.edu.in";

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const crestIn = spring({
    frame: frame - 4,
    fps,
    config: { damping: 15, mass: 0.9, stiffness: 110 },
  });

  const urlIn = spring({
    frame: frame - 84,
    fps,
    config: { damping: 18, mass: 0.7, stiffness: 140 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg }}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          translate: "0px -76px",
        }}
      >
        <Img
          src={staticFile("images/ijestm-icon.png")}
          style={{
            width: 124,
            height: "auto",
            opacity: interpolate(crestIn, [0, 0.6], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            scale: interpolate(crestIn, [0, 1], [0.82, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              output: "perceptual-scale",
            }),
          }}
        />
      </AbsoluteFill>

      {/* Wordmark, kinetic resolve. */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          translate: "0px 56px",
        }}
      >
        <KineticHeadline text="IJESTM" startAt={26} fontSize={112} />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          translate: "0px 190px",
        }}
      >
        {/* Tagline — the site's own, in its own serif. */}
        <div
          style={{
            fontFamily: fonts.serif,
            fontSize: 34,
            fontStyle: "italic",
            color: colors.secondary,
            opacity: interpolate(frame, [62, 86], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: ease.out,
            }),
          }}
        >
          {TAGLINE}
        </div>

        <div
          style={{
            marginTop: 34,
            fontFamily: fonts.mono,
            fontSize: 30,
            letterSpacing: 1.4,
            color: colors.accent,
            opacity: interpolate(urlIn, [0, 0.6], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: interpolate(urlIn, [0, 1], ["0px 14px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {SITE_URL}
        </div>
      </AbsoluteFill>

      {/* AITM attribution. */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: 78,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            opacity: interpolate(frame, [104, 128], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: ease.out,
            }),
          }}
        >
          <Img
            src={staticFile("images/aitm-logo.png")}
            style={{ height: 44, width: "auto" }}
          />
          <div style={{ width: 1, height: 32, backgroundColor: colors.border }} />
          <div
            style={{
              fontFamily: fonts.sans,
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: 2.6,
              textTransform: "uppercase",
              color: colors.muted,
            }}
          >
            An initiative of AITM, Bhatkal
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
