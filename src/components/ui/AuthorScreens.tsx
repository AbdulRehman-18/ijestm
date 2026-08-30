import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts } from "../../theme";
import { ease } from "../../animation";
import { SiteChrome, G, MicroLabel } from "./SiteChrome";

/**
 * 1:1 REBUILDS OF THE AUTHOR-FACING SCREENS
 *
 * These replace the screenshot composites. Rebuilt class-for-class from the
 * real source, exactly as the editorial screens were:
 *   - src/pages/Home.jsx                          (hero, stats, CTAs)
 *   - src/components/submission/Step1Upload.jsx   (modal, dropzone, file row)
 *   - src/pages/TrackManuscript.jsx               (ID lookup)
 *
 * Building them as components rather than compositing screenshots means the
 * UI animates natively — the file lands, the ID types, states change — with
 * no masking overlays and no resolution ceiling.
 *
 * Tailwind values resolved to literals (see SiteChrome for the shared map).
 */

/* ---------------------------------------------------------------- */
/*  HOME                                                             */
/* ---------------------------------------------------------------- */

export const HomeScreen: React.FC = () => {
  const frame = useCurrentFrame();

  const rise = (at: number) => ({
    opacity: interpolate(frame, [at, at + 20], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease.power2Out,
    }),
    translate: `0px ${interpolate(frame, [at, at + 26], [18, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease.power3Out,
    })}px`,
  });

  return (
    <SiteChrome activeNav={0} showAnnouncement>
      <div style={{ padding: "56px 88px" }}>
        {/* The blue rule that opens the real hero. */}
        <div
          style={{
            width: interpolate(frame, [4, 28], [0, 64], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: ease.power3Out,
            }),
            height: 4,
            backgroundColor: colors.accent,
            marginBottom: 34,
          }}
        />

        <div style={rise(8)}>
          <MicroLabel color={colors.accent}>IJESTM</MicroLabel>
        </div>

        <div
          style={{
            ...rise(14),
            fontFamily: fonts.serif,
            fontSize: 60,
            fontWeight: 400,
            lineHeight: 1.08,
            color: G.g900,
            letterSpacing: "-0.02em",
            marginTop: 14,
            maxWidth: 1180,
          }}
        >
          International Journal of Engineering, Science, Technology and
          Management
        </div>

        <div
          style={{
            ...rise(24),
            fontFamily: fonts.serif,
            fontSize: 28,
            fontStyle: "italic",
            color: G.g600,
            marginTop: 22,
          }}
        >
          Advancing Knowledge Through Rigorous Research.
        </div>

        <div
          style={{
            ...rise(32),
            fontFamily: fonts.sans,
            fontSize: 18,
            lineHeight: 1.6,
            color: G.g600,
            maxWidth: 700,
            marginTop: 22,
            borderLeft: `2px solid ${G.g100}`,
            paddingLeft: 22,
          }}
        >
          Connecting global innovators in engineering and science with
          peer-reviewed scholarship.
        </div>

        {/* The two real CTAs. */}
        <div style={{ ...rise(42), display: "flex", gap: 16, marginTop: 40 }}>
          <div
            style={{
              backgroundColor: G.g900,
              color: "#FFFFFF",
              padding: "16px 36px",
              fontFamily: fonts.sans,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 2.4,
              textTransform: "uppercase",
            }}
          >
            Submit Paper
          </div>
          <div
            style={{
              backgroundColor: colors.paper,
              border: `1px solid ${G.g200}`,
              color: G.g900,
              padding: "16px 36px",
              fontFamily: fonts.sans,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 2.4,
              textTransform: "uppercase",
            }}
          >
            Current Issue
          </div>
        </div>

        {/* Real stats, counting up. */}
        <div
          style={{
            marginTop: 62,
            borderTop: `1px solid ${G.g100}`,
            paddingTop: 36,
            display: "flex",
            gap: 110,
          }}
        >
          {[
            { v: 14, suffix: "", l: "Days to Decision" },
            { v: 50, suffix: "k+", l: "Monthly Readers" },
            { v: 10, suffix: "+", l: "Countries" },
          ].map((s, i) => (
            <div key={s.l}>
              <div
                style={{
                  fontFamily: fonts.serif,
                  fontSize: 52,
                  color: G.g900,
                  lineHeight: 1,
                }}
              >
                {Math.round(
                  interpolate(frame, [54 + i * 7, 92 + i * 7], [0, s.v], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: ease.power3Out,
                  }),
                )}
                {s.suffix}
              </div>
              <div style={{ marginTop: 10 }}>
                <MicroLabel>{s.l}</MicroLabel>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SiteChrome>
  );
};

/* ---------------------------------------------------------------- */
/*  SUBMIT — the real modal from Step1Upload.jsx                     */
/* ---------------------------------------------------------------- */

/**
 * A real research paper, taken from the journal's own article data
 * (`constants.js`). Previously this showed the site's Copyright Form, which
 * is a template — not something an author submits as a manuscript.
 */
const PAPER_FILE = "Predictive-Maintenance-Smart-Manufacturing.pdf";
const PAPER_SIZE = "3.42 MB";

export const SubmitScreen: React.FC<{
  /** Frame the file lands in the dropzone. */
  uploadAt?: number;
}> = ({ uploadAt = 96 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const uploaded = frame >= uploadAt;

  // The file row springs in as the dropzone gives way.
  const land = spring({
    frame: frame - uploadAt,
    fps,
    config: { damping: 18, mass: 0.7, stiffness: 140 },
  });

  // Upload progress runs before the check appears.
  const progress = interpolate(
    frame,
    [uploadAt, uploadAt + 34],
    [0, 100],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease.power2Out },
  );
  const complete = progress >= 100;

  const steps = ["Upload", "Details", "Additional", "Review"];

  return (
    <SiteChrome activeNav={-1} dimmed>
      {/* The modal itself. */}
      <div
        style={{
          position: "absolute",
          left: "18%",
          right: "18%",
          top: "4%",
          bottom: "5%",
          backgroundColor: colors.paper,
          borderRadius: 16,
          boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Modal header with the real step pills. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "20px 26px",
            borderBottom: `1px solid ${G.g100}`,
          }}
        >
          <span
            style={{
              fontFamily: fonts.sans,
              fontSize: 17,
              fontWeight: 700,
              color: G.g900,
            }}
          >
            Submit Manuscript
          </span>
          <span style={{ width: 1, height: 18, backgroundColor: G.g200 }} />
          {steps.map((s, i) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  padding: i === 0 ? "6px 14px" : "6px 4px",
                  borderRadius: 999,
                  backgroundColor: i === 0 ? "#000000" : "transparent",
                }}
              >
                <div
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    backgroundColor: i === 0 ? "#FFFFFF" : G.g300,
                  }}
                />
                <span
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 12,
                    fontWeight: i === 0 ? 600 : 500,
                    color: i === 0 ? "#FFFFFF" : G.g400,
                  }}
                >
                  {s}
                </span>
              </div>
              {i < steps.length - 1 ? (
                <span style={{ width: 18, height: 1, backgroundColor: G.g200 }} />
              ) : null}
            </div>
          ))}
        </div>

        <div style={{ flex: 1, padding: "26px 34px", position: "relative" }}>
          <div
            style={{
              position: "absolute",
              right: 34,
              top: 22,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ fontSize: 12, color: G.g400 }}>🕐</span>
            <MicroLabel>Auto-save enabled</MicroLabel>
          </div>

          <div
            style={{
              fontFamily: fonts.sans,
              fontSize: 19,
              fontWeight: 700,
              color: G.g900,
              marginBottom: 4,
            }}
          >
            Upload Manuscript
          </div>
          <div style={{ fontFamily: fonts.sans, fontSize: 13, color: G.g500 }}>
            Please provide your research paper in PDF format.
          </div>

          {/* The three real constraint tags. */}
          <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
            {["PDF Only", "Max 50MB", "Final Form"].map((t) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "5px 12px",
                  backgroundColor: G.g50,
                  border: `1px solid ${G.g100}`,
                  borderRadius: 8,
                  fontFamily: fonts.sans,
                  fontSize: 10,
                  fontWeight: 500,
                  color: G.g500,
                  textTransform: "uppercase",
                  letterSpacing: 1.2,
                }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    backgroundColor: "#000000",
                  }}
                />
                {t}
              </div>
            ))}
          </div>

          {/* Dropzone → file row. This is the real state change, animated
              rather than cut between two screenshots. */}
          <div style={{ marginTop: 22, position: "relative", minHeight: 200 }}>
            {!uploaded ? (
              <div
                style={{
                  border: `2px dashed ${G.g200}`,
                  borderRadius: 12,
                  padding: "34px 32px",
                  textAlign: "center",
                  backgroundColor: colors.paper,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    backgroundColor: G.g50,
                    color: G.g400,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 16px",
                    fontSize: 20,
                  }}
                >
                  ⬆
                </div>
                <div
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 14,
                    fontWeight: 700,
                    color: G.g900,
                    marginBottom: 4,
                  }}
                >
                  Drag &amp; drop your PDF
                </div>
                <div
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 12,
                    color: G.g500,
                    marginBottom: 22,
                  }}
                >
                  Click to browse or drag file here
                </div>
                <div
                  style={{
                    display: "inline-flex",
                    padding: "9px 18px",
                    backgroundColor: "#000000",
                    color: "#FFFFFF",
                    borderRadius: 8,
                    fontFamily: fonts.sans,
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                >
                  Select File
                </div>
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: colors.paper,
                  border: `1px solid ${G.g100}`,
                  borderRadius: 12,
                  padding: 18,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                  opacity: interpolate(land, [0, 0.4], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  translate: `0px ${interpolate(land, [0, 1], [14, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}px`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 18,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        backgroundColor: "#FEF2F2",
                        borderRadius: 10,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#EF4444",
                        fontSize: 17,
                      }}
                    >
                      📄
                    </div>
                    <div>
                      <div
                        style={{
                          fontFamily: fonts.sans,
                          fontSize: 15,
                          fontWeight: 700,
                          color: G.g900,
                          marginBottom: 3,
                        }}
                      >
                        {PAPER_FILE}
                      </div>
                      <div
                        style={{
                          fontFamily: fonts.sans,
                          fontSize: 10,
                          fontWeight: 500,
                          color: G.g400,
                          textTransform: "uppercase",
                          letterSpacing: 1.2,
                        }}
                      >
                        {PAPER_SIZE}
                      </div>
                    </div>
                  </div>

                  {complete ? (
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        backgroundColor: "#ECFDF5",
                        color: "#059669",
                        borderRadius: 10,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 14,
                        scale: interpolate(
                          frame,
                          [uploadAt + 34, uploadAt + 42, uploadAt + 50],
                          [0.5, 1.15, 1],
                          {
                            extrapolateLeft: "clamp",
                            extrapolateRight: "clamp",
                            easing: ease.backOut,
                            output: "perceptual-scale",
                          },
                        ),
                      }}
                    >
                      ✓
                    </div>
                  ) : null}
                </div>

                {/* Upload progress bar, before the check lands. */}
                {!complete ? (
                  <div
                    style={{
                      marginTop: 14,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: G.g100,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${progress}%`,
                        backgroundColor: "#000000",
                      }}
                    />
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {uploaded && complete ? (
            <div
              style={{
                textAlign: "center",
                marginTop: 16,
                fontFamily: fonts.sans,
                fontSize: 11,
                fontWeight: 600,
                color: G.g400,
                textTransform: "uppercase",
                letterSpacing: 1.4,
              }}
            >
              Replace file
            </div>
          ) : null}

          {/* The real three-card checklist. */}
          <div style={{ marginTop: 30 }}>
            <MicroLabel>Submission Checklist</MicroLabel>
            <div style={{ display: "flex", gap: 16, marginTop: 14 }}>
              {[
                {
                  t: "Formatting",
                  d: "Ensure your manuscript follows the journal style guidelines.",
                },
                {
                  t: "Completeness",
                  d: "Include all figures, tables, and references in the PDF.",
                },
                {
                  t: "Anonymity",
                  d: "Remove author names if submitting for blind review.",
                },
              ].map((c) => (
                <div
                  key={c.t}
                  style={{
                    flex: 1,
                    border: `1px solid ${G.g100}`,
                    borderRadius: 10,
                    padding: "14px 16px",
                  }}
                >
                  <div
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 13,
                      fontWeight: 700,
                      color: G.g900,
                      marginBottom: 5,
                    }}
                  >
                    {c.t}
                  </div>
                  <div
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 11,
                      lineHeight: 1.5,
                      color: G.g500,
                    }}
                  >
                    {c.d}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal footer. */}
        <div
          style={{
            padding: "16px 34px",
            display: "flex",
            justifyContent: "flex-end",
            borderTop: `1px solid ${G.g100}`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 9,
              padding: "11px 22px",
              backgroundColor: "#000000",
              color: "#FFFFFF",
              borderRadius: 999,
              fontFamily: fonts.sans,
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            Next Step →
          </div>
        </div>
      </div>
    </SiteChrome>
  );
};

/* ---------------------------------------------------------------- */
/*  TRACK — from TrackManuscript.jsx                                 */
/* ---------------------------------------------------------------- */

export const TrackScreen: React.FC<{
  /** Frame the ID starts typing. */
  typeAt?: number;
  /** Frames per character. */
  speed?: number;
}> = ({ typeAt = 60, speed = 2.6 }) => {
  const frame = useCurrentFrame();
  const ID = "IJESTM-2024-0042";

  const local = frame - typeAt;
  const shown = local < 0 ? 0 : Math.min(ID.length, Math.floor(local / speed));
  const typed = ID.slice(0, shown);
  const typing = local >= 0 && shown < ID.length;
  const done = shown >= ID.length;

  return (
    <SiteChrome activeNav={8}>
      <div style={{ padding: "78px 88px", textAlign: "center" }}>
        <div
          style={{
            fontFamily: fonts.sans,
            fontSize: 42,
            fontWeight: 700,
            color: G.g900,
            letterSpacing: "-0.02em",
          }}
        >
          Track Your Manuscript
        </div>
        <div
          style={{
            fontFamily: fonts.sans,
            fontSize: 17,
            color: G.g500,
            marginTop: 12,
          }}
        >
          Enter your manuscript ID to stay updated on the review process
        </div>

        {/* The real input + button row. */}
        <div
          style={{
            display: "flex",
            gap: 14,
            justifyContent: "center",
            marginTop: 40,
          }}
        >
          <div
            style={{
              width: 620,
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "16px 20px",
              backgroundColor: G.g50,
              border: `1px solid ${typing || done ? G.g400 : G.g200}`,
              borderRadius: 10,
              textAlign: "left",
            }}
          >
            <span style={{ color: G.g300, fontSize: 17 }}>#</span>
            <span
              style={{
                fontFamily: fonts.sans,
                fontSize: 17,
                color: shown > 0 ? G.g900 : G.g400,
              }}
            >
              {shown > 0 ? typed : "e.g., IJESTM-2024-0042"}
              {typing ? (
                <span style={{ color: colors.accent, fontWeight: 300 }}>|</span>
              ) : null}
            </span>
          </div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 9,
              padding: "16px 26px",
              backgroundColor: "#000000",
              color: "#FFFFFF",
              borderRadius: 10,
              fontFamily: fonts.sans,
              fontSize: 15,
              fontWeight: 500,
            }}
          >
            Track →
          </div>
        </div>

        <div
          style={{
            fontFamily: fonts.sans,
            fontSize: 13,
            color: G.g400,
            marginTop: 26,
          }}
        >
          Having trouble?{" "}
          <span style={{ color: G.g900, fontWeight: 600 }}>Contact Support</span>
        </div>
      </div>
    </SiteChrome>
  );
};
