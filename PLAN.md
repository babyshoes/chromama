# Chromama: 3D perceptual color solid with seasonal regions (plan)

Status: **prototyping.** A working single-file prototype lives in `prototypes/chips-vs-dots.html` (published as a private Artifact). Decisions made so far are in the **[decision log](#8-decision-log)**; open questions are in **[§7](#7-open-questions-summary)**; ideas and fixes are in [`docs/BACKLOG.md`](docs/BACKLOG.md). Sections 2–6 are the original plan, kept for context; where the log disagrees with them, the log wins.

---

## 1. Goal

An interactive 3D "color tree" in the spirit of Munsell:

- **Perceptual geometry.** Distance and position track how people see color, not how RGB stores it. The solid is allowed to be lumpy.
- **Discrete chips, not a filled volume.** Step sizes are adjustable in the UI.
- **Season overlay.** You can see which regions of the solid belong to which color season, and later (maybe) plot a person's own palette in the same space.

---

## 2. Research: which color space?

### 2.1 Why not HSB/HSV
HSV is a cylinder only because it's a re-coordinatization of the RGB cube. Its "V" is not lightness: pure yellow `#ffff00` and pure blue `#0000ff` both have V = 100%, yet yellow looks far lighter. Hue steps are also uneven to the eye (green takes up a huge arc, while yellow and cyan get slivers). So equal steps in HSV are not equal steps visually.

### 2.2 Candidates

| Space | Perceptual quality | Practicality | Notes |
|---|---|---|---|
| **OKLCH** (polar form of OKLab, Ottosson 2020) | Good. Much better hue linearity than CIELAB, especially in blues, where CIELAB drifts toward purple | Excellent. Native CSS `oklch()`, supported in `culori` and every modern color library | **Recommended default** |
| CIELCh(ab) | OK. Known blue→purple hue shift; chroma less uniform | Excellent | Useful as a comparison mode only |
| CAM16-UCS / HCT (Material's space) | Arguably the best uniformity; models viewing conditions | Heavier math, fewer libraries | Possible "advanced" mode later |
| **Munsell renotation data** (1943, digitized by RIT) | The literal ground truth for "color tree" spacing, from human judgments | Lookup table (~2,700 chips), not a formula; interpolation needed | Great as an **overlay or comparison**, not as the engine |

**Recommendation:** build on **OKLCH** (L = lightness 0–1, C = chroma, h = hue angle). It's the modern, well-supported, closest-to-Munsell option that is still a formula. A later mode toggle could show the *same* chips in Munsell / CIELCh / HSV geometry so the "why perceptual matters" story is visible.

Known OKLCH caveats to keep in mind:
- OKLab's L is a bit compressed in the darks compared with Munsell Value. Ottosson proposed a "toe" correction (`Lr`, used in OkHSL/OkHSV) that matches Munsell/CIELAB L* more closely. **❓Q1** below covers whether to step lightness in L or in Lr.
- It assumes one fixed viewing condition (no adaptation to the surround), which is fine for a screen tool.

### 2.3 What the solid actually looks like (computed, sRGB gamut, OKLCH)

I ran the gamut numbers with `culori` to confirm the "lumpy tree" shape:

| sRGB primary | L | C | h |
|---|---|---|---|
| Red `#ff0000` | 0.63 | 0.26 | 29° |
| Yellow `#ffff00` | **0.97** | 0.21 | 110° |
| Green `#00ff00` | 0.87 | 0.29 | 142° |
| Cyan `#00ffff` | 0.91 | **0.16** | 195° |
| Blue `#0000ff` | **0.45** | **0.31** | 264° |
| Magenta `#ff00ff` | 0.70 | 0.32 | 328° |

What this means for the shape:
- **Yellow** branches peak near the **top** of the tree, **blue/violet** branches peak near the **bottom**. The solid is tilted and twisted, just like Munsell's.
- **Cyan and teal (h ≈ 180–240°)** are stubby: max C is around 0.14–0.16, versus around 0.30 for blue and magenta.
- So the outline is distinctly asymmetric. That's the lumpiness you wanted, and it falls out for free.

### 2.4 Gamut
Chips are generated on an OKLCH grid and **kept only if displayable**. The choices:
- **sRGB**: safe everywhere.
- **Display-P3**: about 15–18% more chips (e.g. 1,206 → 1,421 for one grid I tried). Only shows correctly on wide-gamut screens (most Macs/iPhones) with a P3 WebGL canvas.

**❓Q2:** Default to sRGB with a P3 toggle (hidden or flagged if the display can't show it)? Or sRGB only for v1?

---

## 3. Discretization (the "chips")

### 3.1 Grid
A regular grid in OKLCH, like Munsell's Value × Chroma × Hue pages:

- **Lightness steps** `nL`: e.g. 9 interior levels (L = 0.1 … 0.9), plus optional black/white end caps. Like Munsell values 1–9.
- **Chroma step** `ΔC`: e.g. 0.02 or 0.03. Like Munsell's chroma /2 steps.
- **Hue pages** `nH`: e.g. 10, 12, 20, 24 or 40. Munsell uses 10 principal hues and 40 pages in the Book of Color.

A chip is kept if `(L, C, h)` is inside the chosen gamut. Approximate chip counts (sRGB):

| nL | ΔC | nH | chips |
|---|---|---|---|
| 9 | 0.03 | 12 | ~390 |
| 9 | 0.02 | 24 | ~1,200 |
| 19 | 0.02 | 40 | ~4,000 |

All three are easy to render with one instanced mesh, so performance isn't a constraint.

### 3.2 Layout choices
- **Hue orientation.** Should hue page 0 start at red (as on a color wheel) or at Munsell's 5R? Cosmetic, but it affects labels.
- **Polar grid side effect.** At high chroma, chips on neighboring hue pages are physically farther apart than at low chroma, just like in a physical Munsell tree. That's faithful, but it looks sparse at the rim. One option is **"equal arc" mode**, which adds more hue samples at higher chroma so spacing stays even. **❓Q3:** strict Munsell-style pages (clean radial "leaves"), or even-density sampling (looks more like a solid)? Pages are easier to read; I'd default to pages.
- **Mark shape.** *(Decided: D5.)* "Chip" is Munsell's term: each sample in the Book of Color is a small painted rectangle. Here a chip is one sampled color, whatever shape it's drawn as. Two candidates, compared side by side in `prototypes/chips-vs-dots.html`:
  - **Chips:** flat squares lying in their hue page, so the solid reads as radial "leaves", like Munsell's tree. Edge-on leaves get thin when you orbit.
  - **Dots:** round points that always face the camera. More compact, and they read the same from every angle, but you lose the page structure.
  Decide after trying the prototype.
- **Gamut edge chip.** Optionally add one extra chip per (L, h) at the exact max chroma, so the true boundary is visible even when it falls between grid steps.

### 3.3 UI controls (proposed)
- Sliders: `nL`, `ΔC`, `nH`.
- Gamut: sRGB / P3.
- Chip shape and size, plus a spacing multiplier.
- **Slicing tools**, which matter most for legibility:
  - a single hue page (the vertical "leaf", Munsell-style, plus its complement on the opposite side)
  - a horizontal lightness slice
  - a chroma shell, or "hide chips below C"
- Hover or click a chip to see hex, `oklch()`, the nearest Munsell notation (if we add the data), and season memberships.

---

## 4. Rendering approach

- **Stack:** Vite + TypeScript + **Three.js** (or React Three Fiber if we want a React UI; **❓Q4**). Color math with **culori**. UI controls with **Tweakpane** or **lil-gui** for quick sliders, or a small React panel.
- **One `InstancedMesh`** with per-instance color. Regenerating on slider change is cheap.
- **Color accuracy matters.** Chips must be **unlit** (`MeshBasicMaterial`), with tone mapping off and a correct sRGB output color space. Any lighting or shading would change the very colors we're trying to show. To still give a sense of depth: a thin dark outline/edge, optional fog, or a subtle ambient-occlusion halo *behind* chips, never tinting them.
- **Background:** a neutral mid-gray by default (L ≈ 0.5–0.6), with toggles for black and white, since the surround changes how colors look.
- **Camera:** orbit controls, a vertical L axis, a labeled hue ring at the base.

---

## 5. Seasonal color analysis overlay

### 5.1 How seasons map onto the three axes
> Revised after researching Sci\ART. Details and sources are in [`docs/research/sciart.md`](docs/research/sciart.md).

Sci\ART, Kathryn Kalisz's 12-tone system, is explicitly built on Munsell hue/value/chroma. Its three dimensions line up with our three axes:

| Season concept | Color-space axis |
|---|---|
| **Value** (light ↔ deep) | OKLCH **L** |
| **Chroma** (bright/clear ↔ soft/muted) | OKLCH **C** (or C relative to max C at that L and h; see Q6) |
| **Temperature** (warm ↔ cool) | Derived from **hue** (the tricky one; see 5.2) |

Each of the 12 tones has **one dominant trait** at an extreme; the other two stay moderate.
- **True** seasons are dominant in temperature, and all are medium value.
- **Light/Dark** seasons are dominant in value. **Bright/Soft** seasons are dominant in chroma. These neutral seasons are only medium-warm or medium-cool.

- **No season is medium in hue.** Each tone is extreme on exactly one axis.

The old 4-season shorthand ("Autumn = deep and soft") is wrong at this level: for example, Dark Autumn is medium-high chroma. The tones form a ring (practitioners map it to the calendar). Across each seam (Light, Bright, Dark, Soft), temperature flips while the dominant trait is shared:

```
True Winter → Bright Winter ║ Bright Spring → True Spring → Light Spring ║ Light Summer → True Summer →
Soft Summer ║ Soft Autumn → True Autumn → Dark Autumn ║ Dark Winter → (True Winter)
```

The full per-tone table is in the research doc, and all 12 rows are now sourced.

### 5.2 Temperature is the hard part
Sci\ART's working definition: **colors with red or yellow content are warm; colors with blue content are cool.** Warm seasons have yellowed grays, orange-y reds and *blues with red-purple undertones*. Cool seasons have reds, pinks and purples with a strong blue presence. So temperature is a **global gradient** (warm pole at orange, cool pole at pure blue), but because **every season contains every hue family**, a color's warmth also has to be judged against its own family:
```
g(h)     = cos(h − h_warm)                                // global: +1 orange … −1 blue
local(h) = (g(h) − g(family_center)) / family_spread       // warmer or cooler than a typical member of its family
temp     = a·g(h) + (1 − a)·local(h)                       // a ≈ 0.3 to start
```
- The warm pole is around h ≈ 45–70° in OKLCH. Hue families are Munsell's 10 principal hues mapped into OKLCH.
- Grays carry temperature ("yellowed grays"), so low-chroma colors keep their hue's temperature. Only C ≈ 0 is neutral.

**❓Q5:** Are you OK with a parametric temperature model with a tunable warm-pole angle? Or do you have a specific reference system or book whose palettes you want to match? If you have one, we could fit the model to their published swatches instead of guessing.

### 5.3 Regions are fuzzy, not a partition
Practitioners treat the 12 palettes as **mutually exclusive**, but the edges between neighbors are where analysts argue. So: each chip gets a **membership score (0–1) per tone**, the **default display is best-fit tone** (highest score), and an "ambiguity" overlay shows where the top two scores are close.

Each tone's profile describes the palette's **overall** character. Palettes have internal range: Light seasons include darks "within the confines of the palette", and the Winter-influenced tones include **icies** (light pastels, with Dark Winter going all the way to white). So a tone is a center of mass plus spread, sometimes with an extra lobe, not a tight box. A first-cut score:
```
score_season(chip) = ramp(L; season.L_range) × ramp(C_norm; season.C_range) × ramp(temp; season.T_range)
```
Each tone is defined as a small, editable config (center and spread per axis, plus optional lobes) in a JSON file. Ideally it's fitted to a reference palette (Q11).

Visualization options (can coexist):
1. **Highlight mode.** Pick 1 or more seasons. Matching chips stay at full opacity and size, others fade or shrink. This is the most legible.
2. **Tint ring / outline.** Each chip gets an outline in its best-matching season's legend color. The chip itself stays true-color.
3. **Envelope.** A translucent hull or isosurface around each season's region (`score > threshold`). Pretty, but it can clutter.
4. **"Nearest season" readout** on hover.

**❓Q6:** For chroma, should "bright vs soft" be **absolute** C, or **relative** to the max achievable chroma at that L and h? This matters because the gamut is lumpy: a cyan at C = 0.14 is maxed out (bright), while a blue at C = 0.14 is half-muted. ~~I lean toward relative~~ **Revised:** Sci\ART is Munsell-based, and Munsell chroma is absolute, so default to **absolute C**, with a slider that blends toward relative.

### 5.4 Future: personal analysis
**❓Q7:** What does "tie in with color season analysis" mean for v1?
- (a) **Just show the season regions** on the solid (an educational / reference tool).
- (b) Also **plot an arbitrary palette** (paste hexes, e.g. a brand palette or a wardrobe) and see which season it falls in.
- (c) Eventually **analyze a person**: pick skin, hair and eye colors from a photo, plot them, and suggest a season. Note that photo color is heavily affected by lighting and white balance, so this needs calibration (e.g. a gray card) to be credible.

I'd propose (a) in v1 and (b) soon after, since it's cheap once the space exists. (c) would be its own phase.

---

## 6. Proposed phases

1. **Scaffold:** Vite + TS + Three.js, orbit camera, one instanced chip mesh, OKLCH grid generation with sRGB gamut filter, and nL / ΔC / nH sliders.
2. **Legibility:** slicing (hue leaf, L slice, chroma shell), hover info, axis/hue labels, background toggle, chip shape options.
3. **Seasons:** temperature model, editable season config JSON, membership scoring, highlight / outline modes, legend.
4. **Comparison and extras:** P3 gamut, HSV-cylinder vs OKLCH morph animation (a nice "why perceptual" demo), Munsell renotation overlay, palette import.

---

## 7. Open questions (summary)

| # | Question | Status | Answer or current default |
|---|---|---|---|
| Q1 | Step lightness in OKLCH **L** or toe-corrected **Lr**? | ✅ Decided (D2) | **Lr** by default, L available as a toggle |
| Q2 | Gamut: sRGB only, or sRGB + P3 toggle? | Open | sRGB only so far; P3 is in the backlog |
| Q3 | Strict hue pages or even-density sampling? | ✅ Decided (D4) | **Strict pages**; hue-page slices sample the exact hue |
| Q4 | Production stack: plain Three.js, or React + React Three Fiber? | Open | Prototype is one HTML file on Three.js r128; production stack undecided |
| Q5 | Parametric warm/cool model, or match a specific system's swatches? | 🟡 Partly (D13, D14) | Parametric model built and tunable; fitting waits on Q11 |
| Q6 | Season chroma: absolute C or relative C/Cmax? | ✅ Decided (D13) | **Absolute** (Munsell chroma is absolute). A relative blend is in the backlog |
| Q7 | v1 scope: regions only / palette import / photo analysis? | 🟡 Partly | (a) **Regions** are built in the prototype; (b) palette import is next in the backlog; (c) photo analysis deferred |
| Q8 | 4 seasons, 12, or 16? | ✅ Decided (D13) | **12 Sci\ART tones**, picked by parent-season rows in ring order |
| Q9 | Deploy target, and desktop vs mobile? | Open | Private Artifact for now; desktop-first, phone layout exists but is lightly tested |
| Q10 | Munsell renotation dataset in the repo for a comparison overlay? | Open | Not yet; `colour-science` already used it for the name audit |
| Q11 | Reference palette set to fit the season regions against? | Open | Hand-tuned from the tone profiles. Candidates: Lisa K. Ford's screen palettes (Invent Your Image), NDU Colors swatchbooks, 12 Blueprints e-books |
| Q12 | Your preferred default settings? | ✅ Decided (D16) | Chips, hue page at 135°, radial power 0.65, no core gap, chroma stretch 2×, gray background; full list in `prototypes/settings.json` |
| Q13 | Source for the full ISCC–NBS *Dictionary of Color Names* (~7,500 synonyms)? | Open, **new** | Only 11 alternates in our current data |

---

## 8. Decision log

Most recent last. "Refs" point to evidence in this repo or the sources behind it.

| # | Date | Decision | Why | Refs |
|---|---|---|---|---|
| D1 | 2026-11-21 | Build the solid in **OKLCH**, sRGB gamut, with colors on a regular L × C × h grid | Closest formula-based space to Munsell; widely supported; gives the lumpy Munsell-like tree for free | §2; Ottosson, *A perceptual color space for image processing* (2020) |
| D2 | 2026-11-28 | Step lightness in **toe-corrected Lr** by default | OKLab L spends too many levels on near-black; Lr tracks Munsell value / CIELAB L*, the scale Sci\ART is built on | §2.2; Ottosson's OkHSL/OkHSV toe; `docs/research/sciart.md` §1 |
| D3 | 2026-11-28 | **Prototype first** as one self-contained HTML page (Three.js r128 from a CDN), published as a private Artifact | Fastest way to try visual ideas; the production stack (Q4) can wait | `prototypes/chips-vs-dots.html` |
| D4 | 2026-11-28 | **Strict hue pages**; a hue-page slice samples exactly the chosen hue and its opposite | Reads like Munsell leaves; fixed the "fork" bug with odd hue counts; allows any hue 0–359° | Q3 |
| D5 | 2026-11-28 | **Cubes** are the default mark; lit spheres and thick chips stay as alternatives. Shading only multiplies by factors ≤ 1, so each mark's brightest face is the exact color | Cubes were the most legible side by side; shading adds depth without falsifying the color (refines §4's "unlit" rule) | Prototype "Compare all three" |
| D6 | 2026-11-28 | **20 lightness levels** with a fixed level gap; radial **power 0.7** plus a **core gap**; geometry no longer strictly to scale | Legibility: inner rings stopped merging and outer rings came closer. The colors themselves are unchanged | Prototype "Spacing" panel |
| D7 | 2026-11-28 | Add **black and white poles** to the neutral axis | Completes the value scale, like a Munsell tree | — |
| D8 | 2026-11-28 | Backgrounds are strictly **neutral**: Studio (radial gradient + shadow, default), Gray (+ shadow), Flat, Black, White | Seasonal analysis is done against neutral gray; gradient and shadow add polish without adding hue | Cate Linden, [*Color Analysis*](https://www.catelinden.com/color-analysis) |
| D9 | 2026-11-28 | Slice by **hue page or lightness level**; the rest is ghosted (same mark shape) or hidden. On a lightness slice, ghosts fade out overhead and back in as you tilt. Camera moves follow an arc and keep orientation | Slices are the clearest views; fixes occlusion and the jump between views | Prototype |
| D10 | 2026-11-28 | **Click to select** a color, then slice its hue page or lightness from it | Direct way to explore around a color of interest | Prototype; follow-up in backlog B1 |
| D11 | 2026-11-28 | Hue ring labels sit at **Munsell's 10 principal hues** as measured in OKLCH, not at the sRGB primaries | Screen yellow, green and blue are off-center (greenish yellow, yellowish green, purple-blue) | `docs/research/color-name-audit.md` §2 |
| D12 | 2026-11-28 | Show **four names**: ISCC–NBS (with alternates), color-name-list "best of", xkcd and Name That Color, matched by nearest OKLab color with **4× hue weight** | ISCC–NBS teaches the axes; the others are fun. Hue weighting stopped names coming from a neighboring hue (4.3% → 0%) | `docs/research/color-names.md`; `docs/research/color-name-audit.md` §3; `prototypes/NAMES-CREDITS.md` |
| D13 | 2026-11-28 | Seasons use **Sci\ART's 12 tones**. Each is a target on value (Lr), absolute chroma and temperature, one-sided on its dominant trait, with an icy lobe for the Winter tones. Each color gets a **best-fit tone**; "borderline" adds colors whose runner-up scores within 80% | Follows the sourced tone table and the "one extreme axis" rule; practitioners treat palettes as exclusive but argue at the edges | `docs/research/sciart.md` §3–6; StylesYntax, [*Sci\ART: A Brief Introduction*](https://stylesyntax.com/blog/color-diy/why-sciartintroduction/); Cate Linden, [*Understanding Hue, Value, and Chroma*](https://catelinden.squarespace.com/blog/2014/6/22/understanding-hue-value-and-chroma) |
| D14 | 2026-11-28 | Temperature = blend of a global warm↔cool gradient (warm pole ≈ 56°, Munsell 5YR) and the color's position **within its hue family** (35% / 65% to start); both tunable under "Season model (advanced)" | "Red or yellow content is warm, blue content is cool", and every season contains every hue family | `docs/research/sciart.md` §4; Cate Linden |
| D15 | 2026-11-28 | A personal cloud environment, **chromama**, allows the practitioner sites for primary reading | Search excerpts weren't enough to verify the tone table | Cloud environment settings |
| D16 | 2026-11-28 | **Your defaults:** chips; hue-page slice at 135° (and 315°), ghosting the rest; 20 levels, ΔC 0.03, 24 hue pages, Lr; mark size 0.4, radial power 0.65, **no core gap**, **chroma stretch 2×**; gray background with shadow. Defaults live in `prototypes/settings.json` and are mirrored in the page | Your hands-on preference after using the prototype; supersedes the spacing values in D6 and the Studio default in D8 | `prototypes/settings.json` |
| D17 | 2026-11-28 | The page **opens facing the default slice** (and does so again after "Reset to defaults") | The default hue page was nearly edge-on from the home camera angle | Your request |
| D18 | 2026-11-28 | **Two-color planes.** Select a color, then "Plane through it and a second color". Two points leave the plane free to spin, so three modes pin it: **Through gray** (default; also through the gray at their average lightness, which equals their shared hue page or lightness level when they have one), **Upright** and **Flattest**. If the two colors line up with the gray axis, "through gray" falls back to upright. The plane is flat in display space and colors are sampled exactly on it | Generalizes the hue-page and lightness slices to any pair of colors | Prototype |
| D19 | 2026-11-28 | **Random start + title.** Each load (and "Reset to defaults") selects a random color (C ≥ 0.05, L 0.32–0.92, not a gamut-edge extra), turns the default slice to pass through it and faces it. A title, "color me *‹nickname›*", shows the selected color's color-name-list nickname and follows later selections | Makes every visit start somewhere new, with a personal hook | Your request |
| D20 | 2026-11-28 | **Selection vs. plane colors.** The selected color has a solid outline, shown only when it's in the current view (otherwise the panel says "not in this view"). A two-color plane's colors have dashed outlines. Clicking empty space or pressing Esc clears the selection; the title keeps the last color | Three identical outlines read as "three selected"; outlines floating around ghosts were confusing | Your screenshots; backlog B1 |
| D21 | 2026-11-28 | **Defaults updated:** Studio background, and `"slice": "random"`. Each load picks a hue page, a lightness level or a two-color plane (with a second random color) through the random start color | Your request; supersedes the gray background and fixed 135° page in D16 | `prototypes/settings.json` |
