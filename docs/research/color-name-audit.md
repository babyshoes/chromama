# Audit: do the color names match the hues?

Prompted by names that seemed surprising in the prototype. Short answer: **the ISCC–NBS name data is sound. Two things on our side were off, and both are fixed:** the hue-ring labels, and the name-matching method.

Tools: `colour-science` 0.4.6 (Python) for Munsell ↔ CIE conversions using the Munsell renotation data, with Illuminant C ↔ D65 adaptation. OKLab math is the same as in the page.

## 1. The ISCC–NBS data is internally consistent ✅

I converted each ISCC–NBS centroid's sRGB hex back to Munsell notation and grouped the results by the hue word in the name. 217 of 267 converted. The ~50 that failed are near-neutrals ("grayish", "-ish gray", "-ish white"), where the library's Munsell solver doesn't converge; their hue is weak anyway.

| Hue term | n | Munsell hue range | OKLCH h range |
|---|---|---|---|
| Red | 9 | 1.0R – 6.2R | 356° – 10° |
| Reddish Orange | 6 | 9.4R – 0.6YR | 34° – 40° |
| Orange | 7 | 4.1YR – 5.1YR | 54° – 59° |
| Orange Yellow | 8 | 8.8YR – 0.3Y | 73° – 80° |
| Yellow | 10 | 3.4Y – 5.1Y | 89° – 96° |
| Greenish Yellow | 9 | 9.4Y – 0.1GY | 105° – 107° |
| Yellow Green | 8 | 3.5GY – 7.4GY | 113° – 135° |
| Yellowish Green | 9 | 0.1G – 1.2G | 141° – 155° |
| Green | 9 | 3.4G – 7.9G | 159° – 171° |
| Bluish Green | 9 | 2.8BG – 5.2BG | 181° – 192° |
| Greenish Blue | 9 | 3.5B – 5.4B | 212° – 222° |
| Blue | 11 | 5.7B – 3.5PB | 219° – 251° |
| Purplish Blue | 11 | 7.1PB – 8.2PB | 272° – 284° |
| Violet | 11 | 0.0P – 2.1P | 287° – 304° |
| Purple | 13 | 5.1P – 8.3P | 313° – 328° |
| Reddish Purple | 10 | 0.4RP – 1.2RP | 331° – 340° |
| Purplish Red | 9 | 5.8RP – 8.0RP | 356° – 1° |
| Brown | 6 | 5.1YR – 7.1YR | 45° – 59° |
| Olive | 4 | 8.0Y – 9.1Y | 100° – 103° |

Every term occupies a tight, non-overlapping band in Munsell's hue order (R → YR → Y → GY → G → BG → B → PB → P → RP). That's what the ISCC–NBS definitions require, so the hex values carry the right hues. Brown and Olive sit where expected: they are dark/muted orange and dark/muted yellow, not separate hues.

This doesn't detect *small* errors in individual centroids. That would need Kelly's (1958) Munsell centroid table, which lives on CRAN, and CRAN isn't reachable from this environment.

## 2. Our hue-ring labels were wrong ❌ → fixed

The old labels sat at the hues of the sRGB primaries. Where Munsell's principal hues actually land in OKLCH (5X at values 4–8, via the renotation data):

| Munsell | OKLCH h | Old label | Verdict |
|---|---|---|---|
| 5R | 22–25° | red 29° | close |
| 5YR | 54–57° | orange 60° | close |
| 5Y | 92–96° | yellow **105°** | old label was greenish yellow |
| 5GY | 118–124° | — | missing |
| 5G | 161–164° | green **142°** | old label was yellowish green |
| 5BG | 183–190° | cyan 195° | close |
| 5B | 214–220° | — | missing |
| 5PB | 256–258° | blue **264°** | old label was purple-blue |
| 5P | 309–314° | purple 305° | close |
| 5RP | 354–358° | **pink** 350° | "pink" is a light red, not a hue |

**The learning moment.** The pure screen primaries are not at the perceptual hue centers. `#ffff00` (110°) is a slightly greenish yellow. `#00ff00` (142°) is a yellowish green. `#0000ff` (264°) leans violet: Munsell calls it purple-blue. If "yellow", "green" and "blue" mean the monitor primaries to you, Munsell-based names will feel shifted at exactly those three spots. That isn't your perception being off; it's the primaries being off-center.

**Fix:** the ring now shows Munsell's 10 principal hues at their measured OKLCH positions, labeled with Munsell's letter code and a common name.

## 3. Nearest-centroid matching crossed hue blocks ❌ → fixed

ISCC–NBS names *blocks*: regions bounded first by hue, then by value and chroma. We only have block centroids, so names were assigned by the nearest centroid in OKLab. Testing all displayable colors at L 0.25–0.95, every 3° of hue, C ≥ 0.06 (5,390 colors):

| Matching | Named from a centroid > 25° away in hue | Mean ΔE_OK to the chosen centroid |
|---|---|---|
| Plain ΔE (old) | **4.3%** | 0.041 |
| ΔE + 1× extra ΔH² | 0.7% | 0.045 |
| ΔE + 3× extra ΔH² (**new**) | **0.0%** | 0.050 |

Typical old failures: dark violets named "Dark/Deep Purple" or "Deep Blue", and soft magentas named "Grayish Violet". In each case a centroid of a different hue was closer in lightness and chroma.

**Fix:** matching now adds 3× the squared hue difference (ΔH, in OKLab units, which scales with chroma, so grays are unaffected). The same weighting applies to all four name lists. The "≈" marker still uses plain ΔE.

## 4. What can't be verified
- **xkcd** and **Name That Color** names are subjective by design. xkcd names come from crowd votes on uncalibrated monitors, so they reflect what people *call* colors, not a standard.
- **ISCC–NBS alternates:** this dataset only has 11 (all blues, e.g. "Brilliant Blue" / "Celestial Blue"). The full ISCC–NBS *Dictionary of Color Names* (NBS Circular 553, 1955; NBS Special Publication 440, 1976) maps roughly 7,500 historical names from many sources onto the 267 blocks. A digitized copy would be a great addition but needs a source we can reach.

## Reproducing
The scripts live outside the repo in the session scratchpad: `audit.py` (hex → Munsell by term), `principal.py` (Munsell principal hues → OKLCH), `method.js` (matching test). They're short; ask if you want them committed under `scripts/`.
