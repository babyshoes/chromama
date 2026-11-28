# Research: Kathryn Kalisz's Sci\ART system

Purpose: check the season model in `PLAN.md` §5 against Sci\ART, the 12-tone system most modern seasonal analysis descends from.

**How sure we can be.** Sci\ART's own training material (drape sets, the reference palettes) is proprietary and not published. The best public sources are trained practitioners, and two of them were read in full for this doc:
- **[SS]** *Sci\ART: A Brief Introduction*, StylesYntax. A self-described DIY Dark Autumn who writes about the system "as it is currently practiced" by Kalisz-trained analysts.
- **[CL]** Cate Linden, a full-time analyst for 12 years, trained by Terry Wildfong, who trained with Kalisz herself. Two pages: *Understanding Hue, Value, and Chroma* and *Color Analysis*.

Other claims are tagged **[secondary]** (commercial guides and summaries found via search) or **[inferred]** (my reasoning). 12blueprints.com is now just a shop for paid e-books, with no free articles to read.

---

## 1. What Sci\ART is

- Created by **Kathryn Kalisz**, and still practiced by analysts she trained and their students. Christine Scaman's **12 Blueprints** is a derived system with its own training program. **[SS]**
- "Kathryn Kalisz utilized **Albert Munsell's 3-dimensional theory of color** to create the 12 seasons. Each season is fully distinct from one another, with its own formula of hue, value, and chroma." **[CL]** That's a strong argument for our Munsell-like perceptual geometry.
- Analysis is done with **full-spectrum lighting**, a **neutral gray backdrop**, and a gray cape on the client, using standardized drapes. "Online analysis is guesswork." **[CL]** This supports the prototype's gray default, and it's a warning for any future photo-based feature (PLAN Q7c).
- It **does not use hair/eye/skin stereotypes**. "The hue/value/chroma descriptions belong to the colors that flatter a person, not the person." A Dark season can be a pale blonde. **[SS] [CL]** For us, that means the seasons are properties of **regions of color space**, which is exactly what we're drawing.

## 2. The three axes (confirms our mapping)

Sci\ART judges **hue** (warm vs cool), **value** (dark vs light) and **chroma** (soft vs bright). **[SS]** CL describes them in Munsell terms: chroma is "how intense or grayed a color is", and neutrals have value only. These map onto OKLCH h, L and C, as in PLAN.md.

## 3. The 12 tones (full table, now sourced)

Verbatim profiles from **[SS]**. CL independently confirms Soft Summer and True Spring.

| Tone | Hue | Value | Chroma | Dominant ("most important") |
|---|---|---|---|---|
| Bright Spring | medium-warm | medium | **high** | chroma |
| True Spring | **warm** | medium | medium-high | hue |
| Light Spring | medium-warm | **light** | medium | value |
| Light Summer | medium-cool | **light** | medium | value |
| True Summer | **cool** | medium | medium | hue |
| Soft Summer | medium-cool | medium | **low** | chroma |
| Soft Autumn | medium-warm | medium | **low** | chroma |
| True Autumn | **warm** | medium | medium | hue |
| Dark Autumn | medium-warm | **dark** | medium-high | value |
| Dark Winter | medium-cool | **dark** | medium-high | value |
| True Winter | **cool** | medium | medium-high | hue |
| Bright Winter | medium-cool | medium | **high** | chroma |

Two cells in my first draft were wrong and are now fixed: True Autumn is *medium* chroma (I'd guessed medium-low), and True Winter is *medium-high* (I'd guessed high).

### Rules that come out of the table (all [SS])
- **Each season is extreme on exactly one axis.** "No season would be, for example, both high in chroma and at the highest level of warmth."
- **No season is medium in hue.** Every tone is warm or cool. The **neutral seasons** (everything except the True ones) are *medium*-warm or *medium*-cool, because "they have a slight influence from another season in the opposing hue group." CL calls Soft Summer "cool-neutral".
- The parent seasons explain each blend:
  - Winter and Spring are the higher-chroma parents, so their blend is **Bright**.
  - Summer and Autumn are the lower-chroma parents, so their blend is **Soft**.
  - Spring and Summer are the lighter parents, so their blend is **Light**.
  - Autumn and Winter are the darker parents, so their blend is **Dark**.
- "Spring and Summer never get darker than medium value, and Autumn and Winter never get lighter than medium" (in overall palette level).
- The asymmetry: Dark seasons are medium-high chroma, but Light seasons are only medium.

### The ring
SS lays the tones out as a calendar, which gives the ring order outright: True Winter = January, Bright Winter = February, Bright Spring = March, and so on to Dark Winter = December.

```
Jan True Winter → Feb Bright Winter → Mar Bright Spring → Apr True Spring → May Light Spring → Jun Light Summer →
Jul True Summer → Aug Soft Summer → Sep Soft Autumn → Oct True Autumn → Nov Dark Autumn → Dec Dark Winter → (Jan)
```

Neighbors across a seam share their dominant trait and flip temperature: Bright Winter ↔ Bright Spring, Light Spring ↔ Light Summer, Soft Summer ↔ Soft Autumn, Dark Autumn ↔ Dark Winter.

### Correction to PLAN.md (still stands)
The 4-season shorthand ("Autumn = deep, soft") is wrong at the 12-tone level. Each tone needs its own profile from the table above.

## 4. Temperature: what "warm" and "cool" actually mean

CL's definition: **"Our eyes perceive colors with red or yellow content as warm, and colors with blue content as cool."** Then:
- "The True warm seasons have visibly **yellowed grays**, **orange-y reds**, and **blues with red-purple undertones**."
- "The True cool seasons have **reds, pinks, and purples with a strong blue presence**."

**This corrects my draft.** I had said a warm-season blue leans *teal* (yellow added). CL says warm seasons' blues lean *red-purple*. The underlying rule is "red or yellow content = warm", so a blue can be warmed in either direction around the wheel, away from the pure-blue cool pole. CL's example goes toward violet.

**Model consequence [inferred].** This points to a **single global warm/cool gradient** whose warm pole sits between red and yellow (orange, roughly h ≈ 45–70° in OKLCH) and whose cool pole is pure blue/cyan. On that gradient:
- moving a blue toward violet (more red) *or* toward teal (more yellow) both make it warmer;
- moving a red toward magenta (more blue) makes it cooler, and toward orange makes it warmer.

That's the global cosine from the original plan. **What it was missing is the relative part**: every season has every hue family, so whether a blue counts as "warm" has to be judged *against other blues*, not against oranges. Revised:

```
g(h)       = cos(h − h_warm)                              // global gradient, +1 orange … −1 blue
local(h)   = (g(h) − g(family_center)) / family_spread     // warmer or cooler than a typical member of its family
temp(h, C) = a·g(h) + (1 − a)·local(h)                     // a tunable, start ≈ 0.3
```

Hue families are Munsell's 10 principal hues, which CL lists (R, YR, Y, GY, G, BG, B, PB, P, RP), mapped into OKLCH. **Grays carry temperature too:** warm seasons have "visibly yellowed grays". So low-chroma colors should keep their hue's temperature, and only C ≈ 0 is truly neutral.

## 5. Palettes have internal range (new, and it matters for the visualization)

The profile describes a palette's **overall** character, not every color in it. **[SS] [CL]**
- "While there are dark colors in the Light seasons, they are only dark **within the confines of the palette**. Toss one of Light Summer's dark colors into one of the Dark seasons and it will look light." **[CL]**
- "Both Dark Autumn and Dark Winter have strips of pastels, referred to as '**icies**', which are found in **all of the Winter-influenced palettes**, and Dark Winter even goes all the way to white." **[SS]**
- In Sci\ART, Dark seasons are **not "shaded" seasons** (a pure season plus black), unlike some other systems. **[SS]**

**Model consequence [inferred].** A season's region in the solid isn't a small box at its profile point. It's a **spread of colors whose center of mass** sits at the profile, sometimes with **outlier groups** such as icies (very light, low-to-medium chroma, cool-tinted colors in the Winter-influenced tones: True Winter, Bright Winter, Dark Winter). Practical approach:
- Each tone's membership is based on how a color **sits relative to that tone's neighbors**: Light Summer's darkest navy should still score higher for Light Summer than for Dark Winter if it is lighter and softer than Dark Winter's navy.
- Treat icies as an explicit extra lobe on the Winter-influenced tones.
- This is the best argument for fitting against a **real reference palette** (§7) rather than hand-drawing boxes.

## 6. Overlap: distinct palettes, gray zones between them

- CL: "the palettes are **mutually exclusive**, although compromises sometimes need to be made for real-life dressing. Toss a Light Summer coral into the True Summer palette, and it won't quite work… [it] will simply be too warm, light, and even bright." Her olive-dress anecdote has her trying Dark Autumn, then Soft Autumn, before it "settled in" True Autumn. Experts discriminate along all three axes at once.
- "Seasons that share the same dominant characteristic share a modifier." **[SS]**
- External validity is thin. A 2007 study found three personal-color systems applied hue, value and saturation inconsistently, and I found no peer-reviewed numeric definitions. **[secondary, via Wikipedia]**

**Model consequence.** Keep the fuzzy 0–1 scores internally, but make the **default display "best-fit tone"** (each color belongs to its highest-scoring tone), since practitioners treat the palettes as exclusive. The fuzzy view is useful as an "ambiguity" overlay: colors whose top two scores are close are the gray zone an analyst would argue about.

## 7. Reference palettes we could fit against (for Q11)
- **Lisa K. Ford, Invent Your Image**: screen-rendered images of the Sci\ART palettes, which SS calls "the most accurate renditions… outside of holding one in your hand". SS says they also show where each season sits on the hue, value and chroma scales. **Best candidate for digital data.** I haven't checked the site or its terms; we'd need to allow its host and check whether its palettes can be used.
- **NDU Colors (Natural Design United)** swatchbooks: 78 colors per season on archival canvas. CL compared them with original Sci\ART palettes and finds them faithful. They're physical, so we'd need to measure them with a colorimeter or spectrophotometer.
- **12 Blueprints** e-books (paid) include a palette for each tone.

Fitting process: collect hex values for each tone, convert to OKLCH, then fit each tone's center, spread and icy lobe, plus the temperature parameters (`h_warm`, `a`). Check the fit by holding out colors and testing whether each held-out color lands in its own tone.

## 8. Changes made to PLAN.md
1. §5.1: the 12-tone table, the one-extreme-axis rule, and the ring order.
2. §5.2: temperature = red/yellow content vs blue content, as a global gradient plus a within-family term. Grays keep temperature.
3. §5.3: the default display is best-fit tone, with fuzzy scores as an ambiguity overlay. Palettes have internal range, and Winter-influenced tones have an icy lobe.
4. Q6: absolute (Munsell-style) chroma by default.
5. Q11: the reference-palette candidates above.

## Sources
Read in full:
- [Sci\ART: A Brief Introduction (StylesYntax)](https://stylesyntax.com/blog/color-diy/why-sciartintroduction/)
- [Understanding Hue, Value, and Chroma (Cate Linden)](https://catelinden.squarespace.com/blog/2014/6/22/understanding-hue-value-and-chroma)
- [Color Analysis (Cate Linden)](https://www.catelinden.com/color-analysis)
- [12 Blueprints](https://12blueprints.com/): checked; product listings only.

Secondary (search results only):
- [Color analysis (Wikipedia)](https://en.wikipedia.org/wiki/Color_analysis): 2007 inconsistency study.
- [Color Analysis Training (Cate Linden)](https://www.catelinden.com/color-analysis-training)
- [12 Seasonal Tones (Indigo Tones)](https://indigotones.com/pages/12-seasonal-tones)
- [Seasonal Color Palettes: Your Best Blues (Gabrielle Arruda)](https://gabriellearruda.com/seasonal-color-palettes-your-best-blues/)
- [Warm Summer Color Palette: Does It Exist? (Soft Summers)](https://softsummerpalette.com/warm-summer-color-palette/)
- [Automated Seasonal Color Classification (AUA capstone, 2025)](https://cse.aua.am/files/2025/06/Automated_Seasonal_Color_Classification_and_Makeup_Recommendation-Sona-Khachatryan-Jemma-Asryan-Mariana-Sargsyan-Jemma-Asryan.pdf): example parameterization, not validated.
