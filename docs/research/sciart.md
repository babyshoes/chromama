# Research: Kathryn Kalisz's Sci\ART system

Purpose: check the season model in `PLAN.md` §5 against Sci\ART, the 12-tone system most modern seasonal analysis descends from.

**How sure we can be.** Sci\ART's own training material (drape sets, the reference palettes) is proprietary and not published. Everything below comes from trained practitioners' public writing and from secondary summaries. Each claim is tagged:
- **[sourced]**: stated by at least one source listed at the bottom
- **[consensus]**: repeated across many secondary sources, with no primary text in hand
- **[inferred]**: my reasoning from the pattern; not stated by any source I could read

The environment's network blocked full-page reads of the best practitioner sites (stylesyntax.com, catelinden.com, 12blueprints.com). For those, I worked from search-result excerpts.

---

## 1. What Sci\ART is

- Created by **Kathryn Kalisz**, described as a former Master Munsell Colorist at Munsell Color Co. **[sourced]** It was codified around 2000–2001; sources disagree on the exact year. **[sourced]**
- It is **explicitly built on Munsell's hue / value / chroma.** **[sourced]** That's a strong argument for our Munsell-like perceptual geometry. Seasons are regions of a Munsell-style solid, not vibes.
- It extends the 4 seasons to **12 "tones"**, each with its own hue/value/chroma formula. **[sourced]**
- Analysis is done by **draping** in a **neutral gray environment under full-spectrum light**, deliberately ignoring hair/eye/skin stereotypes. **[sourced]** This supports our gray default background.
- Personal Sci\ART-derived systems include **12 Blueprints** (Christine Scaman). **[sourced]** Naming varies across schools: "Deep" vs "Dark", "Clear" vs "Bright", "Warm/Cool" vs "True". **[sourced]**

## 2. The three axes (confirms our mapping)

| Sci\ART term | Meaning | Our axis |
|---|---|---|
| **Hue**, also called **heat** or temperature | warm (yellow-based) ↔ cool (blue-based) | derived from OKLCH h (see §4) |
| **Value** | light ↔ dark | OKLCH L (or toe-corrected Lr) |
| **Chroma** | bright/clear ↔ soft/muted | OKLCH C |

**[sourced]** These are the same three axes as in PLAN.md, so the core of our mapping holds.

## 3. The 12 tones, and a correction to my plan

### 3.1 The structure
Each tone is defined by **one dominant characteristic**, with the other two kept moderate. **[consensus]**

- **True seasons** (True Spring, True Summer, True Autumn, True Winter): dominant trait is **temperature**. They sit at the warm or cool extreme, and **all True seasons are medium in value**. **[sourced]**
- **Neutral seasons** (also called "flow" or "tonal" seasons) are all the rest. They sit between two parent seasons and **carry some influence from the opposite temperature group**, so their temperature is only *medium-warm* or *medium-cool*. **[sourced]** Their dominant trait is value (Light, Dark) or chroma (Bright, Soft).

### 3.2 Profiles
Rows marked **[sourced]** are from the StylesYntax Sci\ART introduction (via search excerpts). The other rows are filled in by symmetry and are **[inferred]**.

| Tone | Hue (heat) | Value | Chroma | Dominant | Basis |
|---|---|---|---|---|---|
| Light Spring | medium-warm | light | medium | value (light) | inferred |
| True Spring | warm | medium | medium-high | heat | value sourced; chroma inferred |
| Bright Spring | medium-warm | medium | **high** | chroma (bright) | **sourced** |
| Bright Winter | medium-cool | medium | **high** | chroma (bright) | inferred |
| True Winter | cool | medium | high | heat | value sourced; chroma inferred |
| Dark Winter | medium-cool | dark | medium-high | value (dark) | inferred (mirror of Dark Autumn) |
| Dark Autumn | medium-warm | **dark** | **medium-high** | value (dark) | **sourced** |
| True Autumn | warm | medium | medium-low | heat | value sourced; chroma inferred |
| Soft Autumn | medium-warm | medium | **low** | chroma (soft) | **sourced** |
| Soft Summer | medium-cool | medium | **low** | chroma (soft) | **sourced** |
| True Summer | cool | medium | medium | heat | **sourced** |
| Light Summer | medium-cool | **light** | **medium** | value (light) | **sourced** |

### 3.3 The wheel
The tones form a **ring**. Each neutral season is a bridge across a "seam", sharing its dominant trait with the tone across the seam. **[sourced]** for Light Spring ↔ Light Summer, Bright Spring ↔ Bright Winter, and Soft Autumn sitting between Summer and Autumn. The full ring order is **[consensus]**:

```
Light Spring ─ True Spring ─ Bright Spring ║ Bright Winter ─ True Winter ─ Dark Winter ║
Dark Autumn ─ True Autumn ─ Soft Autumn ║ Soft Summer ─ True Summer ─ Light Summer ║ (back to Light Spring)
```

The seams (║) are Light, Bright, Dark and Soft. On each seam, temperature flips while the dominant trait is shared.

### 3.4 Correction to PLAN.md
The plan described the 4 parents with fixed adjectives: "Spring = warm, light, bright" and "Autumn = warm, deep, soft". **That's the old 4-season shorthand, and it's wrong at the 12-tone level:**
- True Spring and True Autumn are **medium value**. Only the Light and Dark tones are light or deep.
- **Dark Autumn is medium-high chroma**, not soft. **Light Summer is medium chroma**, not soft.

So each tone needs its own hue/value/chroma box, taken from the table above, rather than being built as "parent season × modifier".

## 4. Temperature: what "warm" and "cool" actually mean

- **Every season contains every hue family.** Warm seasons still have blues and purples, "warmed" with yellow. Cool seasons have reds and oranges with blue added. **[sourced]**
- So temperature is a **relative shift within a hue family**, not a region of the hue wheel. A warm-season blue is a teal-leaning blue. A cool-season red is a crimson/magenta-leaning red. **[sourced in substance; the OKLCH framing is mine]**
- A source from a stricter 16-season school argues there is no such thing as a "warm Summer". **[sourced]** That fits the model: neutral seasons lean, but they don't cross the line.

**What this changes in our model.** My planned global formula, `temp = cos(h − h_warm)`, would label *every* blue as cool, so warm seasons would end up with no blues at all. That contradicts the sourced point above. Revised proposal **[inferred]**:

```
temp(h) = a × global(h) + (1 − a) × local(h)
```

- `global(h)` is the old pole model (yellow-orange warmest, cyan-blue coolest).
- `local(h)` is the color's position **within its hue family**: + if rotated toward yellow, − if rotated toward blue. It's computed against a family center, e.g. Munsell's 10 principal hues mapped into OKLCH.
- The weight `a` is tunable (start around 0.3). The global term is still needed because the yellow/orange families really are warmer overall, and violet/blue-green families cooler.

Low-chroma colors, which are close to neutral, need care. Soft Summer neutrals are bluish or rose-gray, while Soft Autumn neutrals are camel, olive and warm taupe. **[consensus]** In OKLCH that's just a small chroma with a hue, so the same model covers it as long as we don't treat C ≈ 0 as having no temperature at all. Only true grays get there.

## 5. Absolute vs relative chroma (affects Q6)

Sci\ART is built on Munsell, and **Munsell chroma is absolute**: a /6 chip is /6 regardless of hue, even though yellow can reach a much higher maximum chroma than blue at the same value. **[inferred from sourced Munsell grounding]** That argues for using **absolute C** in season logic, which reverses my earlier lean toward relative chroma.

The practical risk is that hues with low maximum chroma (cyan/teal) could never qualify as "Bright". That may be faithful, since Bright palettes are known for hot pinks, electric blues and vivid greens. Recommendation: **absolute by default, with a slider that blends toward relative**, and check the result against real palettes.

## 6. Overlap and validity

- Practitioners describe the 12 palettes as **distinct**, but neighbors share a trait and real people sometimes "lean" toward a neighbor. **[sourced]** Our fuzzy 0–1 membership is the right model. A chip can legitimately score in two adjacent tones, especially across a seam.
- **Empirical support is thin.** A 2007 comparison of three personal-color systems found their palettes applied hue, value and chroma inconsistently. **[sourced, via Wikipedia]** I found no peer-reviewed paper that gives numeric hue/value/chroma ranges per season. One student capstone (AUA, 2025) invents its own numeric ranges. That's a useful example of how to parameterize the model, not a standard. **[sourced]**
- Takeaway: whatever numbers we choose are **our operationalization of Sci\ART**, not Sci\ART itself. The season definitions should live in an editable config, and ideally be **fitted to a reference palette set**, e.g. hex codes from a palette book or swatch card you trust.

## 7. Changes proposed for PLAN.md
1. Replace the "4 parents × modifier" description with the 12-tone table (§3.2). Each tone is a box: dominant axis extreme, others moderate.
2. Temperature: switch to the blended global + within-family model (§4).
3. Q6: default to absolute chroma, with a relative blend available.
4. Add the ring order, so the legend and colors can show neighbors.
5. New open question: do you have a reference palette set (a swatch card, book, or app) we can fit against?

## Sources
- [Sci\ART: A Brief Introduction (StylesYntax)](https://stylesyntax.com/blog/color-diy/why-sciartintroduction/): season hue/value/chroma table; neutral-season definition. Read via search excerpts only.
- [Color Analysis Training (Cate Linden)](https://www.catelinden.com/color-analysis-training) and [Color Analysis (Cate Linden)](https://www.catelinden.com/color-analysis): Munsell basis, gray room, full-spectrum light, no stereotypes.
- [Understanding Hue, Value, and Chroma (Cate Linden)](https://catelinden.squarespace.com/blog/2014/6/22/understanding-hue-value-and-chroma)
- [Color analysis (Wikipedia)](https://en.wikipedia.org/wiki/Color_analysis): 2007 inconsistency study.
- [Color analysis (Grokipedia)](https://grokipedia.com/page/Color_analysis)
- [The 12-Season Color Analysis System Explained (ColorMe)](https://colorme.style/12-season-color-analysis/)
- [12 Seasonal Tones (Indigo Tones)](https://indigotones.com/pages/12-seasonal-tones): dominant/secondary traits; Light Spring ↔ Light Summer.
- [Seasonal Color Palettes: Your Best Blues (Gabrielle Arruda)](https://gabriellearruda.com/seasonal-color-palettes-your-best-blues/) and [Which Season Are You? (Gabrielle Arruda)](https://gabriellearruda.com/seasonal-color-analysis-what-season-are-you/): every season has every hue.
- [Warm Summer Color Palette: Does It Exist? (Soft Summers)](https://softsummerpalette.com/warm-summer-color-palette/)
- [Neutral Undertone (Tonesy)](https://tonesy.app/wiki/neutral-undertone/)
- [Seasonal Color Analysis Chart (colorpaletteanalysis.com)](https://www.colorpaletteanalysis.com/learn/seasonal-color-analysis-chart/)
- [12 Season Color Analysis (Sterling Style Academy)](https://sterlingstyleacademy.com/feeds/blog/12-seasonal-color-analysis)
- [12 Blueprints archive (RSSing mirror)](https://blueprints308.rssing.com/chan-57908292/all_p1.html)
- [Automated Seasonal Color Classification (AUA capstone, 2025)](https://cse.aua.am/files/2025/06/Automated_Seasonal_Color_Classification_and_Makeup_Recommendation-Sona-Khachatryan-Jemma-Asryan-Mariana-Sargsyan-Jemma-Asryan.pdf)
