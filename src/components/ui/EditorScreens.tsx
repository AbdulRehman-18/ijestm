import { interpolate, useCurrentFrame } from "remotion";
import { colors, fonts, shadows } from "../../theme";
import { ease } from "../../animation";
import { G } from "./SiteChrome";

/**
 * PATH B SCREENS — 1:1 rebuilds of two authenticated pages.
 *
 * ⚠️  FLAGGED FOR REPLACEMENT POST-LAUNCH.
 * `/editorial-panel` and `/review/:paperId` sit behind PrivateRoute, so they
 * could not be screen-captured without credentials. Every other screen in the
 * video is a real capture (see `src/components/RealScreen.tsx`).
 *
 * These two are rebuilt directly from the production source rather than
 * approximated — class-for-class from:
 *   - src/pages/EditorialPanel.jsx  (MinimalStat, the card list, status pills)
 *   - src/pages/ReviewFormPage.jsx  (the five 1-10 criteria)
 * with colours and type from the site's own Tailwind config.
 *
 * Tailwind values used here, resolved to their literal equivalents:
 *   text-gray-900 #111827   text-gray-800 #1F2937   text-gray-400 #9CA3AF
 *   text-gray-300 #D1D5DB   text-gray-200 #E5E7EB   border-gray-100 #F3F4F6
 *   bg-green-50 #F0FDF4 / text-green-700 #15803D
 *   bg-blue-50  #EFF6FF / text-blue-700  #1D4ED8
 *   bg-gray-50  #F9FAFB / text-gray-600  #4B5563
 *   rounded-xl 12px   rounded-md 6px   p-5 20px   gap-12 48px
 */

/** `MinimalStat` from EditorialPanel.jsx:55-64, verbatim. */
const MinimalStat: React.FC<{ label: string; value: number; at: number }> = ({
  label,
  value,
  at,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {/* text-4xl font-bold text-gray-900 tracking-tight */}
      <span
        style={{
          fontFamily: fonts.sans,
          fontSize: 36,
          fontWeight: 700,
          color: G.g900,
          letterSpacing: "-0.025em",
          lineHeight: 1,
        }}
      >
        {Math.round(
          interpolate(frame, [at, at + 26], [0, value], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: ease.out,
          }),
        )}
      </span>
      {/* text-[10px] text-gray-400 uppercase tracking-widest font-bold mt-2 */}
      <span
        style={{
          fontFamily: fonts.sans,
          fontSize: 10,
          color: G.g400,
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          fontWeight: 700,
          marginTop: 8,
        }}
      >
        {label}
      </span>
    </div>
  );
};

/** The status pill from EditorialPanel.jsx:129-146. */
const StatusPill: React.FC<{ status: string }> = ({ status }) => {
  const tone =
    status === "published" || status === "accepted"
      ? { bg: G.green50, fg: G.green700 }
      : status === "submitted"
        ? { bg: G.blue50, fg: G.blue700 }
        : { bg: G.g50, fg: G.g600 };

  return (
    <span
      style={{
        padding: "4px 10px",
        borderRadius: 6,
        fontFamily: fonts.sans,
        fontSize: 9,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        whiteSpace: "nowrap",
        backgroundColor: tone.bg,
        color: tone.fg,
      }}
    >
      {status.replace("_", " ")}
    </span>
  );
};

/** Real papers, titles and authors taken from the site's constants.js. */
const PAPERS = [
  {
    title: "Machine Learning Approaches for Predictive Maintenance in Smart Manufacturing",
    author: "Dr. Rajesh Kumar",
    date: "December 15, 2024",
    status: "submitted",
  },
  {
    title: "Sustainable Urban Water Management: A Systematic Review",
    author: "Dr. Ahmed Hassan",
    date: "December 10, 2024",
    status: "under_review",
  },
  {
    title: "Blockchain Technology in Supply Chain: Challenges and Opportunities",
    author: "Elena Rossi",
    date: "November 28, 2024",
    status: "accepted",
  },
  {
    title: "Editorial: The Future of Quantum Computing in Engineering",
    author: "Prof. Sarah Chen",
    date: "November 20, 2024",
    status: "published",
  },
];

/**
 * `/editorial-panel` — Editorial Overview.
 * Structure mirrors EditorialPanel.jsx:66-150.
 */
export const EditorialPanelScreen: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: colors.paper,
        padding: 0,
        overflow: "hidden",
      }}
    >
      {/* max-w-5xl mx-auto space-y-12 py-10 */}
      <div style={{ maxWidth: 1024, margin: "0 auto", padding: "56px 24px" }}>
        {/* Minimal header */}
        <div style={{ paddingBottom: 8 }}>
          <div
            style={{
              fontFamily: fonts.sans,
              fontSize: 20,
              fontWeight: 700,
              color: G.g900,
            }}
          >
            Editorial Overview
          </div>
          <div
            style={{
              fontFamily: fonts.sans,
              fontSize: 12,
              color: G.g400,
              marginTop: 6,
              fontWeight: 500,
            }}
          >
            Monday, December 16, 2024
          </div>
        </div>

        {/* grid grid-cols-4 gap-12 */}
        <div style={{ display: "flex", gap: 48, marginTop: 48 }}>
          <div style={{ flex: 1 }}><MinimalStat label="Total Papers" value={48} at={10} /></div>
          <div style={{ flex: 1 }}><MinimalStat label="Pending" value={12} at={16} /></div>
          <div style={{ flex: 1 }}><MinimalStat label="Under Review" value={9} at={22} /></div>
          <div style={{ flex: 1 }}><MinimalStat label="Published" value={27} at={28} /></div>
        </div>

        {/* Recent submissions */}
        <div style={{ marginTop: 48 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: `1px solid ${G.g100}`,
              paddingBottom: 16,
            }}
          >
            <span
              style={{
                fontFamily: fonts.sans,
                fontSize: 14,
                fontWeight: 700,
                color: G.g800,
              }}
            >
              Recent Submissions
            </span>
            <span
              style={{
                fontFamily: fonts.sans,
                fontSize: 11,
                fontWeight: 500,
                color: G.g400,
              }}
            >
              View all
            </span>
          </div>

          {/* grid gap-4 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 24 }}>
            {PAPERS.map((p, i) => {
              const at = 40 + i * 8;
              // The top card lifts on hover as the cursor reaches it.
              const hovered = i === 0 && frame > 150;
              return (
                <div
                  key={p.title}
                  style={{
                    backgroundColor: colors.paper,
                    border: `1px solid ${hovered ? G.g200 : G.g100}`,
                    borderRadius: 12,
                    padding: 20,
                    boxShadow: hovered
                      ? "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)"
                      : "none",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 20,
                    opacity: interpolate(frame, [at, at + 18], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                      easing: ease.out,
                    }),
                    translate: `0px ${interpolate(frame, [at, at + 22], [10, 0], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                      easing: ease.out,
                    })}px`,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: fonts.sans,
                        fontSize: 14,
                        fontWeight: 700,
                        color: G.g900,
                        marginBottom: 8,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {p.title}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        fontFamily: fonts.sans,
                        fontSize: 11,
                        color: G.g400,
                        fontWeight: 500,
                      }}
                    >
                      <span>{p.author}</span>
                      <span style={{ color: G.g200 }}>•</span>
                      <span>{p.date}</span>
                    </div>
                  </div>
                  <StatusPill status={p.status} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * `/review/:paperId` — the reviewer scoring form.
 * Five criteria on a 1-10 scale, exactly as validated in
 * ReviewFormPage.jsx:154-157.
 */
export const ReviewFormScreen: React.FC = () => {
  const frame = useCurrentFrame();

  const CRITERIA = [
    { label: "Originality", score: 9 },
    { label: "Methodology", score: 9 },
    { label: "Clarity", score: 8 },
    { label: "Significance", score: 9 },
    { label: "Overall Quality", score: 9 },
  ];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: colors.paper,
        overflow: "hidden",
      }}
    >
      <div style={{ maxWidth: 1024, margin: "0 auto", padding: "44px 24px" }}>
        <div
          style={{
            fontFamily: fonts.sans,
            fontSize: 20,
            fontWeight: 700,
            color: G.g900,
          }}
        >
          Review Form
        </div>
        <div
          style={{
            fontFamily: fonts.sans,
            fontSize: 12,
            color: G.g400,
            marginTop: 6,
            fontWeight: 500,
          }}
        >
          Machine Learning Approaches for Predictive Maintenance in Smart Manufacturing
        </div>

        <div
          style={{
            marginTop: 40,
            borderTop: `1px solid ${G.g100}`,
            paddingTop: 32,
          }}
        >
          <div
            style={{
              fontFamily: fonts.sans,
              fontSize: 14,
              fontWeight: 700,
              color: G.g800,
              marginBottom: 24,
            }}
          >
            Evaluation Criteria
          </div>

          {CRITERIA.map((c, i) => {
            const at = 24 + i * 12;
            const shown = Math.round(
              interpolate(frame, [at, at + 24], [0, c.score], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: ease.out,
              }),
            );
            return (
              <div key={c.label} style={{ marginBottom: 26 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    marginBottom: 10,
                  }}
                >
                  <span
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 13,
                      fontWeight: 600,
                      color: G.g800,
                    }}
                  >
                    {c.label}
                  </span>
                  <span
                    style={{
                      fontFamily: fonts.sans,
                      fontSize: 13,
                      fontWeight: 700,
                      color: G.g900,
                    }}
                  >
                    {shown}
                    <span style={{ color: G.g400, fontWeight: 400 }}> / 10</span>
                  </span>
                </div>
                {/* Ten discrete pips — the real form scores 1-10, not a slider. */}
                <div style={{ display: "flex", gap: 5 }}>
                  {Array.from({ length: 10 }).map((_, n) => (
                    <div
                      key={n}
                      style={{
                        flex: 1,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: n < shown ? colors.accent : G.g100,
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {/* Recommendation, selected as the cursor lands. */}
          <div style={{ marginTop: 36 }}>
            <div
              style={{
                fontFamily: fonts.sans,
                fontSize: 14,
                fontWeight: 700,
                color: G.g800,
                marginBottom: 16,
              }}
            >
              Recommendation
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {["Accept", "Minor Revision", "Major Revision", "Reject"].map(
                (opt, i) => {
                  const chosen = i === 0 && frame > 128;
                  return (
                    <div
                      key={opt}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "13px 18px",
                        borderRadius: 12,
                        border: `1px solid ${chosen ? G.green700 : G.g100}`,
                        backgroundColor: chosen ? G.green50 : colors.paper,
                      }}
                    >
                      <div
                        style={{
                          width: 16,
                          height: 16,
                          borderRadius: "50%",
                          border: `2px solid ${chosen ? G.green700 : G.g300}`,
                          backgroundColor: chosen ? G.green700 : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#FFFFFF",
                          fontSize: 9,
                        }}
                      >
                        {chosen ? "✓" : ""}
                      </div>
                      <span
                        style={{
                          fontFamily: fonts.sans,
                          fontSize: 13,
                          fontWeight: chosen ? 700 : 500,
                          color: chosen ? G.green700 : G.g600,
                        }}
                      >
                        {opt}
                      </span>
                    </div>
                  );
                },
              )}
            </div>
          </div>

          {/* Submit — real button styling from the site's dark CTA. */}
          <div
            style={{
              marginTop: 30,
              display: "inline-block",
              backgroundColor: frame > 160 ? G.green700 : G.g900,
              color: "#FFFFFF",
              padding: "13px 30px",
              borderRadius: 8,
              fontFamily: fonts.sans,
              fontSize: 13,
              fontWeight: 600,
              boxShadow: shadows.subtle,
            }}
          >
            {frame > 160 ? "Review Submitted ✓" : "Submit Review"}
          </div>
        </div>
      </div>
    </div>
  );
};
