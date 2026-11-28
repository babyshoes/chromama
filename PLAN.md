# Chromama: 3D perceptual color solid with seasonal regions (plan)

Status: **draft for discussion.** No code yet. Open questions are marked **❓Q#**. Answer them inline or in chat and I'll fold the answers back in.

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
- **Mark shape.** "Chip" is Munsell's term: each sample in the Book of Color is a small painted rectangle. Here a chip is one sampled color, whatever shape it's drawn as. Two candidates, compared side by side in `prototypes/chips-vs-dots.html`:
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

Each tone gets its own box in the solid. The old 4-season shorthand ("Autumn = deep and soft") is wrong at this level: for example, Dark Autumn is medium-high chroma. The tones form a ring, and across each seam (Light, Bright, Dark, Soft) temperature flips while the dominant trait is shared:

```
Light Spring ─ True Spring ─ Bright Spring ║ Bright Winter ─ True Winter ─ Dark Winter ║
Dark Autumn ─ True Autumn ─ Soft Autumn ║ Soft Summer ─ True Summer ─ Light Summer ║ ↺
```

The per-tone hue/value/chroma table is in the research doc. Five rows are sourced; the others are inferred by symmetry.

### 5.2 Temperature is the hard part
In seasonal analysis, "warm vs cool" is **not a hue range**. It's about **undertone**, meaning a lean toward yellow versus toward blue. Every hue has a warm and a cool version: a warm (orange-leaning) red versus a cool (blue-leaning) red, or a warm yellow-green versus a cool blue-green. Only a few hues are clearly one or the other.

Sci\ART practitioners confirm that **every season contains every hue family**: warm seasons have yellow-warmed blues, and cool seasons have blue-cooled reds. A pure global warm/cool pole would wrongly give warm seasons no blues. Revised model, blending a global pole with the color's position inside its hue family:
```
temp(h) = a·cos(h − h_warm) + (1 − a)·local(h)   // local: + if rotated toward yellow within its family, − toward blue
```
- The warm pole is around h ≈ 60–80° in OKLCH. `a` is tunable, starting around 0.3.
- Hue families come from Munsell's 10 principal hues mapped into OKLCH.

**❓Q5:** Are you OK with a parametric temperature model with a tunable warm-pole angle? Or do you have a specific reference system or book whose palettes you want to match? If you have one, we could fit the model to their published swatches instead of guessing.

### 5.3 Regions are fuzzy, not a partition
Seasons overlap: the same soft teal could appear in both Soft Summer and Soft Autumn palettes. So instead of carving the solid into hard cells, each chip gets a **membership score (0–1) per season**, e.g. a product of soft ramps:
```
score_season(chip) = ramp(L; season.L_range) × ramp(C_norm; season.C_range) × ramp(temp; season.T_range)
```
Each season is defined as a small, editable config (ranges per axis) in a JSON file, which keeps it tweakable.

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

| # | Question | My default if you don't care |
|---|---|---|
| Q1 | Step lightness in OKLCH **L** or toe-corrected **Lr** (closer to Munsell Value)? | Lr, with a toggle |
| Q2 | Gamut: sRGB only, or sRGB + P3 toggle? | sRGB default, P3 toggle in phase 4 |
| Q3 | Strict hue pages (Munsell "leaves") or even-density sampling? | Pages |
| Q4 | Plain Three.js + lil-gui, or React + React Three Fiber? | Plain Three.js + Tweakpane (lighter); switch to R3F if the UI grows |
| Q5 | Parametric warm/cool model, or match a specific seasonal system's swatches? | Blended global + within-family model, tunable |
| Q6 | Season chroma: absolute C or relative C/Cmax? | Absolute (Munsell-faithful), with a relative blend slider |
| Q7 | v1 scope: regions only / plus palette import / plus photo analysis? | Regions only, palette import next |
| Q8 | 4 seasons, 12, or 16? | 12 Sci\ART tones, shown as a ring (4 parents as groupings) |
| Q9 | Deploy target: static site (GitHub Pages)? Desktop only, or mobile/touch too? | Static site, desktop-first, touch works |
| Q10 | Do you want the Munsell renotation dataset in the repo (public domain, ~2,700 rows) for a comparison overlay? | Yes, in phase 4 |
| Q11 | Is there a reference palette set (a swatch card, book, or app hex list) we can fit the season boxes against? Published numeric definitions don't exist. | Hand-tuned from the research table until we have one |
