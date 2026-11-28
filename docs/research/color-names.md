# Research: naming colors

Goal: show a descriptive name next to the hex and `oklch()` readout. Ideally the name also reinforces what the solid teaches: hue, lightness and chroma, the axes the seasons are built on.

## Options

| System | Size | What names look like | License | Fit for us |
|---|---|---|---|---|
| **ISCC–NBS Universal Color Language** (Kelly & Judd, US National Bureau of Standards; centroids per Kelly 1958) | 267 named regions ("blocks") of Munsell space, each with a centroid | *light grayish purplish blue*, *deep reddish orange*, *vivid yellow* | US government work (public domain) | **Best "systematic" name.** Built on Munsell like Sci\ART. Its modifiers spell out value and chroma, so the name itself teaches the axes (see below). |
| **color-name-list** (meodai, npm) | ~30,000 hand-curated names (count varies by version) | *Dusty Orchid*, *Sea Salt*, *Rust Belt* | MIT | **Best "fun" name.** Large and evocative. Needs pruning to keep the page small. |
| **xkcd color survey** (Randall Munroe) | 954 most common names from several hundred thousand participants | *dusty rose*, *burnt sienna*, *pea soup* | CC0 | Shows how people actually name colors on screens. Casual, and occasionally crude. |
| Name That Color (ntc.js, Chirag Mehta) | ~1,500 | *Mandys Pink*, *Persian Blue* | CC BY 2.5 (from memory, not verified this session) | Older, mid-sized list. Nothing over color-name-list. |
| CSS named colors | 148 | *rebeccapurple*, *papayawhip* | Web standard | Too coarse, with uneven coverage. |
| Pantone, paint brands (Benjamin Moore, Sherwin-Williams, Resene…) | thousands | marketing names | **Proprietary** | Avoid. |
| Basic color terms (Berlin & Kay, 1969) | 11 English terms | *red, orange, yellow, green, blue, purple, pink, brown, gray, black, white* | Research | Useful as a coarse "family" label, e.g. for grouping. |

## Why ISCC–NBS fits this project

Its names are built from a hue term plus modifiers, and the modifiers come from where the color sits in value and chroma. ([NBS 1955, Circular 553](https://nvlpubs.nist.gov/nistpubs/jres/61/jresv61n5p427_A1b.pdf), Kelly 1958 centroids.) The core modifier vocabulary (from my knowledge; to be checked against the dataset when we build it):

- **Chroma:** *grayish* (low) → *moderate* → *strong* → *vivid* (highest)
- **Value and chroma together:** *pale* / *very pale* (light, low chroma), *brilliant* (light, high chroma), *deep* / *very deep* (dark, high chroma), *dark grayish* / *blackish* (dark, low chroma)
- **Hue terms** include compounds like *purplish blue* and *reddish orange*, so the name also says which neighbor the hue leans toward.

These words line up closely with the seasonal vocabulary:
- *grayish* / *moderate* ↔ the **Soft** tones
- *vivid* / *brilliant* ↔ the **Bright** tones
- *pale* / *light* ↔ the **Light** tones
- *deep* / *dark* ↔ the **Dark** tones

A name like "light grayish purplish blue" practically tells you it's a Summer color.

**Data.** The 267 centroids are published in Munsell notation (Kelly 1958) and ship as a table in the R package `munsellinterpol` (`CentroidsISCCNBS`). sRGB conversions exist too: Paul Centore's sRGB centroid paper and the `rolocISCCNBS` R package. **Caveat:** the official system assigns a name by *block* (region boundaries), not by nearest centroid. Nearest centroid in OKLab is a good approximation, but it can be off near block edges, especially at high chroma, where Kelly flags centroids as uncertain.

## Recommendation

Show **two names** in the readout:
1. **Descriptor:** the nearest ISCC–NBS name ("strong reddish orange"). It's systematic and teaches the axes.
2. **Nickname:** the nearest color-name-list entry ("Tangerine Flake"), just for fun.

Implementation notes:
- Match by nearest neighbor in OKLab (ΔE_OK). If the nearest nickname is far away, show "≈" or leave it out.
- Ship both lists as JSON files published next to the page, which the artifact sandbox allows. Prune color-name-list to a few thousand names spread evenly across the solid, so the page stays small.
- Getting the data: color-name-list is on npm (reachable from this environment). For the ISCC–NBS table, we'd take the CRAN `munsellinterpol` data or Centore's file. Those hosts may need allowing.

## Sources
- [CentroidsISCCNBS (munsellinterpol, R)](https://search.r-project.org/CRAN/refmans/munsellinterpol/html/CentroidsISCCNBS.html)
- [ISCCNBScolours (rolocISCCNBS, R)](https://search.r-project.org/CRAN/refmans/rolocISCCNBS/html/ISCCNBScolours.html)
- [NBS Journal of Research, ISCC–NBS method (NIST)](https://nvlpubs.nist.gov/nistpubs/jres/61/jresv61n5p427_A1b.pdf)
- [sRGB Centroids for the ISCC-NBS Colour System (Centore)](https://www.munsellcolourscienceforpainters.com/ColourSciencePapers/sRGBCentroidsForTheISCCNBSColourSystem.pdf)
- [color-name-list on npm](https://npmjs.com/package/color-name-list)
- [xkcd color data license notes](https://chuck.stanford.edu/chai/data/xkcd/license-credits.txt)
- [xkcdcolors (CRAN)](https://cloud.r-project.org/web/packages/xkcdcolors/index.html)
