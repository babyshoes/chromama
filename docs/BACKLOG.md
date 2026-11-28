# Backlog

Ideas and fixes for the prototype and beyond. Decisions live in `PLAN.md` §8; open questions in §7.

**Priority:** P1 next up · P2 soon · P3 someday. **Size:** S under an hour · M a session · L multi-session.

## Requested

| # | Item | Pri | Size | Notes |
|---|---|---|---|---|
| B1 | **Selection gets confusing while exploring slices.** A previously selected color stays selected (and outlined) after you move to a slice that doesn't contain it. | P1 | S–M | Options: (a) clear the selection when you change slice, unless the slice was made from it; (b) keep it, but dim the readout and outline and show "not in this slice"; (c) give the selection a small "×" chip so it's obviously dismissible. Leaning (b) + (c). | 🟡 *Partly done (D20): outline only when in view, "not in this view" label, click empty space or Esc to clear, plane colors dashed. Still open: an explicit × on the selection.*
| B2 | **Your preferred defaults.** | P1 | S | ✅ Done: your settings are in `prototypes/settings.json` and mirrored in the page (D16). "Copy settings" and "Reset to defaults" are in the Display section. |
| B3 | **Advanced settings drawer.** Hide everything below "Mark" (Grid, Spacing, Display) under a collapsed "Advanced" section. | P1 | S | The season model already uses a collapsed `<details>`; reuse that pattern. |
| B4 | **Let people submit their own color names.** | P2 | M–L | Needs shared storage (an Artifact database capability, or a backend), a submit form on the selected-color readout, and moderation (rate limits, profanity filter, "report"). Show community names alongside the four lists, perhaps with votes. Decide whether names attach to an exact hex or to a region. |
| B24 | **Better controls for two-color planes.** The pick flow (select → button → click a second color) works but is clunky. | P1 | M | Ideas: shift-click or long-press to add a second color; drag one color onto another; show the two colors as removable chips; swap or replace either one. |

## Seasons

| # | Item | Pri | Size | Notes |
|---|---|---|---|---|
| B5 | **Fit the season regions to a real reference palette** (PLAN Q11). | P1 | M | Best candidate: Lisa K. Ford's screen-rendered Sci\ART palettes (Invent Your Image); check terms of use first. Fit each tone's centers and widths plus the temperature parameters; validate on held-out colors. |
| B6 | **"Best fit" overview.** Show every color's tone at once with an outline or small tag in a per-tone legend color, while keeping the color itself true. | P2 | M | PLAN §5.3 option 2. "Show every tone" currently only hides colors with no clear tone. |
| B7 | **Ambiguity overlay.** Highlight colors whose top two tones score close, which is where analysts would argue. | P2 | S | The score is already computed (`borderline`). |
| B8 | **Palette import** (PLAN Q7b). Paste hex codes, plot them in the solid, and report a best-fit tone for each color and for the palette overall. | P1 | M | Cheap now that scoring exists. |
| B9 | Relative-chroma blend slider for season scoring (PLAN Q6). | P3 | S | Default stays absolute. |
| B10 | Show the season ring itself (12 tones around a circle) as a navigation and legend widget. | P3 | M | Nice tie-in with the "calendar" ring order. |

## Exploration and legibility

| # | Item | Pri | Size | Notes |
|---|---|---|---|---|
| B11 | **2D page view.** A flat chart of the current slice, like a printed Munsell page, beside the 3D view. | P2 | M | Probably the clearest view of all for hue pages. |
| B12 | Distinct styling for gamut-edge marks (e.g. a thin rim). | P3 | S | — |
| B13 | Hover tooltip next to the cursor, not only in the panel. | P3 | S | Especially for phones. |
| B14 | Keyboard navigation between neighboring colors (arrow keys walk chroma, lightness and hue). | P3 | M | Accessibility. |
| B15 | Performance and touch pass on phones (spheres are the heaviest mark). | P2 | M | Untested on real devices so far. |

## Color names

| # | Item | Pri | Size | Notes |
|---|---|---|---|---|
| B16 | ISCC–NBS *Dictionary of Color Names* (~7,500 historical synonyms mapped onto the 267 blocks). | P2 | M | Need a digitized source (PLAN Q13). |
| B17 | Name by true ISCC–NBS **block boundaries** instead of nearest centroid. | P3 | M | Boundary data exists in Paul Centore's work; would remove the remaining edge-case errors. |
| B18 | Commit the audit scripts (`audit.py`, `principal.py`, `method.js`) under `scripts/audit/`. | P3 | S | Currently only in the session scratchpad. |

## Color science and comparison

| # | Item | Pri | Size | Notes |
|---|---|---|---|---|
| B19 | Display-P3 gamut toggle (PLAN Q2). | P3 | M | Needs a P3 WebGL canvas, plus a note when the screen can't show it. |
| B20 | Munsell renotation overlay (PLAN Q10). | P3 | M | Show real Munsell chips in the same space. |
| B21 | HSV-cylinder → OKLCH morph animation, the "why perceptual matters" demo. | P3 | M | — |

## Engineering

| # | Item | Pri | Size | Notes |
|---|---|---|---|---|
| B22 | Move from the single-file prototype to a real project (PLAN Q4): Vite + TypeScript, modules for color math, seasons, names and rendering; current Three.js. | P2 | L | Do this before the codebase grows much further. |
| B23 | Unit tests for color math, season scoring and name matching. | P2 | M | The audit scripts are a starting point. |
