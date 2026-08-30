# IJESTM Launch Video

A 60-second launch film for **IJESTM** — the International Journal of
Engineering, Science, Technology and Management, published by **Anjuman
Institute of Technology & Management, Bhatkal**. 1920×1080, 30fps.

## Quick start

```bash
npm run dev      # Remotion Studio
npm run build    # renders out/ijestm-launch.mp4
npm run capture  # re-capture real site screenshots (see below)
```

## Where the UI comes from

**No app screen is hand-drawn.** This was the single biggest problem with the
earlier cut — every screen was an approximation, and anyone who had seen the
real site spotted it immediately.

| Screen | Source |
| --- | --- |
| Homepage | 1:1 rebuild of `src/pages/Home.jsx` |
| Submit manuscript | 1:1 rebuild of `src/components/submission/Step1Upload.jsx` |
| Track manuscript | 1:1 rebuild of `src/pages/TrackManuscript.jsx` |
| Editorial panel | 1:1 rebuild of `src/pages/EditorialPanel.jsx` |
| Review form | 1:1 rebuild of `src/pages/ReviewFormPage.jsx` |
| Current issue | Real capture of `/current-issue` (static showcase page) |

Every interactive screen is a React component built class-for-class from the
real source, sharing one chrome (`src/components/ui/SiteChrome.tsx`) and one
token map. That means the UI **animates natively** — the file lands with a
progress bar, the manuscript ID types character by character, the decision
state changes — instead of cutting between screenshots. It also stays sharp
at any zoom level, which screenshots do not.

### Real captures (Path A)

`scripts/capture-site.mjs` drives a headless browser over the running site and
writes full-resolution PNGs (2× device scale) to `public/captures/`. The video
loads those with `<Img>` and animates *around* them — scroll, spotlight,
cursor — never redrawing the UI.

To refresh them:

```bash
# 1. in the IJESTM site repo
npm run dev            # serves on :3000  (backend on :5001 must also be up)

# 2. here
npm run capture
```

Override the target with `IJESTM_URL=https://ijestm.aitm.edu.in npm run capture`
to capture production instead of local.

### ⚠️ Path B rebuilds — replace these post-launch

`/editorial-panel` and `/review/:paperId` sit behind `PrivateRoute` and could
not be captured without credentials. They are rebuilt in
`src/components/ui/EditorScreens.tsx` **1:1 from the production source** —
class-for-class off `EditorialPanel.jsx` and `ReviewFormPage.jsx`, with the
literal Tailwind values documented in that file's header.

**Swap these for real captures as soon as you can log in.** Add the two routes
to `SHOTS` in the capture script, then change their beats in `src/clips.ts`
from `kind: "rebuilt"` to `kind: "capture"`.

## Design tokens

`src/theme.ts` mirrors the site's Tailwind config verbatim — not
approximations:

```
primary #1A1A1A   secondary #4A4A4A   muted #7A7A7A
accent  #0D47A1   accent-hover #1565C0
bg      #FAFAFA   paper #FFFFFF       border #E5E5E5
success #2E7D32   warning #F57C00
shadow-subtle 0 2px 10px rgba(0,0,0,.03)
shadow-lift   0 10px 30px rgba(0,0,0,.08)
```

Fonts: **Cormorant Garamond** (serif), **Source Sans 3** (sans — Google's
current name for the site's "Source Sans Pro"), **IBM Plex Mono**.

## Structure

| Scene | Time | Treatment |
| --- | --- | --- |
| Hook | 0–5.5s | Kinetic typography — letters scramble and resolve |
| Author flow | 5.5–29s | Calm walkthrough, real captures |
| Editor flow | 29–53s | Calm walkthrough |
| Close | 53–60s | Kinetic typography, held 2s |

Kinetic treatment is confined to the open and close. The walkthrough between
them stays deliberately calm.

### Demo staging rules

`src/scenes/FlowScene.tsx` enforces these, and they're what fixed the "static
collage" problem:

- **One** UI surface on screen at a time, centred, with generous space.
- Each beat plays a believable interaction: cursor travels in on a spring
  (with slight overshoot — linear motion reads as robotic), clicks, the page
  responds, and the result **holds ≥1.5s** so it can be read.
- A soft ambient wash sits behind the floating window for this segment only,
  separating "live demo" from the editorial open/close.
- Beat transitions are short (10 frames). Long cross-dissolves between two
  full-page screenshots ghost them together and neither reads.

## Tuning

Everything is in `src/clips.ts` — beat durations, cursor paths, spotlights,
scroll moves, captions. Cursor and spotlight coordinates are percentages of
the browser window, so they survive any reframing.

## Music

Not enabled. Drop an MP3 at `public/audio/soundtrack.mp3` and set
`MUSIC_ENABLED = true` in `src/Main.tsx`. The volume curve already ramps in,
ducks under the walkthrough, lifts for the close and fades out. Check the
licence covers promotional use.

## Verifying before export

Diff any UI beat against a fresh screenshot of the real site:

```bash
npm run capture
npm run build
```

Then compare a frame from the render against the matching file in
`public/captures/`. The window interior should be pixel-identical apart from
the intentional overlays (title card, step caption, cursor, spotlight).

## A note on editing in Remotion Studio

Studio writes timeline edits back into source. A stray `from={-1053}` once
appeared on the root `AbsoluteFill` in `src/Main.tsx` and blanked the back half
of the render. If large stretches go white, `grep -rn "from={" src/` first.
