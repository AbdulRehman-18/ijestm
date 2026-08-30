import { Img, staticFile } from "remotion";
import { colors, fonts } from "../../theme";

/**
 * Shared site chrome for the rebuilt screens.
 *
 * Mirrors `src/components/header.jsx` from the site: the black announcement
 * bar, the crest + wordmark lockup, the ten nav links with the active
 * underline, and the black Login pill.
 *
 * Every rebuilt screen wraps its content in this so the author and editorial
 * screens share one chrome — the same way they do in the real app.
 */

/** Tailwind greys resolved to literals, shared by all rebuilt screens. */
export const G = {
  g900: "#111827",
  g800: "#1F2937",
  g600: "#4B5563",
  g500: "#6B7280",
  g400: "#9CA3AF",
  g300: "#D1D5DB",
  g200: "#E5E7EB",
  g100: "#F3F4F6",
  g50: "#F9FAFB",
  // Status tones from the real status pills in EditorialPanel.jsx.
  green50: "#F0FDF4",
  green700: "#15803D",
  blue50: "#EFF6FF",
  blue700: "#1D4ED8",
};

/** The uppercase micro-label used throughout the site. */
export const MicroLabel: React.FC<{
  children: React.ReactNode;
  color?: string;
}> = ({ children, color = G.g400 }) => (
  <span
    style={{
      fontFamily: fonts.sans,
      fontSize: 10,
      fontWeight: 700,
      letterSpacing: 2,
      textTransform: "uppercase",
      color,
    }}
  >
    {children}
  </span>
);

const NAV = [
  "Journal",
  "Aim & Scope",
  "Editorial",
  "Current",
  "Archive",
  "Conference",
  "Indexing",
  "Ethics",
  "Track",
  "Contact",
];

export const SiteChrome: React.FC<{
  /** Index of the underlined nav item, or -1 for none. */
  activeNav?: number;
  showAnnouncement?: boolean;
  /** Dim the page behind a modal, as the real app does. */
  dimmed?: boolean;
  children: React.ReactNode;
}> = ({ activeNav = 0, showAnnouncement = false, dimmed = false, children }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundColor: colors.paper,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
    }}
  >
    {showAnnouncement ? (
      <div
        style={{
          backgroundColor: "#000000",
          color: "#FFFFFF",
          padding: "9px 32px",
          textAlign: "center",
          fontFamily: fonts.sans,
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: 2.2,
          textTransform: "uppercase",
        }}
      >
        <span style={{ opacity: 0.7, marginRight: 14 }}>
          Publication Announcement :
        </span>
        <span
          style={{
            fontWeight: 700,
            borderLeft: "1px solid rgba(255,255,255,0.2)",
            paddingLeft: 14,
          }}
        >
          DMCMICS 2025 International Conference: Results Updated
        </span>
      </div>
    ) : null}

    {/* Nav */}
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 40px",
        borderBottom: `1px solid ${G.g100}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
        <Img
          src={staticFile("images/ijestm-icon.png")}
          style={{ height: 46, width: "auto" }}
        />
        <div>
          <div
            style={{
              fontFamily: fonts.serif,
              fontWeight: 700,
              fontSize: 24,
              color: G.g900,
              lineHeight: 1,
              letterSpacing: "-0.02em",
            }}
          >
            IJESTM
          </div>
          <div
            style={{
              fontFamily: fonts.sans,
              fontSize: 9,
              color: G.g400,
              letterSpacing: 3.2,
              textTransform: "uppercase",
              marginTop: 4,
            }}
          >
            Est. 2026
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {NAV.map((item, i) => (
          <div key={item} style={{ position: "relative", paddingBottom: 4 }}>
            <span
              style={{
                fontFamily: fonts.sans,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1.5,
                textTransform: "uppercase",
                color: i === activeNav ? G.g900 : G.g400,
              }}
            >
              {item}
            </span>
            {i === activeNav ? (
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  width: "100%",
                  height: 1.5,
                  backgroundColor: G.g900,
                }}
              />
            ) : null}
          </div>
        ))}
        <div
          style={{
            marginLeft: 8,
            paddingLeft: 22,
            borderLeft: `1px solid ${G.g100}`,
          }}
        >
          <span
            style={{
              backgroundColor: "#000000",
              color: "#FFFFFF",
              padding: "9px 20px",
              fontFamily: fonts.sans,
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: 1.6,
              textTransform: "uppercase",
            }}
          >
            Login →
          </span>
        </div>
      </div>
    </div>

    {/* Modal scrim, matching the real app's overlay. Sits above the page
        but below the modal, which children position on top of it. */}
    {dimmed ? (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          pointerEvents: "none",
        }}
      />
    ) : null}

    <div style={{ flex: 1, position: "relative" }}>{children}</div>
  </div>
);
