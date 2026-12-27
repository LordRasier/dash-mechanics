# Reading the dash study

The source is Daniel Davis’s animated dash study on LinkedIn, activity 7539063683952463872. The notes below refer to the public GIF, with frame numbers starting at zero. It contains 320 frames at 20 ms each. The first view is already moving. The lower combat clip uses a separate timeline and is outside the panel set.

## Panel map

Match a requested number to this row-major map. Open the linked recipe for implementation and tests. The last column is a reading of one pass, independent of the proposed game parameters.

| ID and technique | Observed cue |
| --- | --- |
| [01 Fixed distance](travel.md#01-fixed-distance) | F153–169 connects the two markers. Entry speed was not varied. |
| [02 Steering](travel.md#02-steering) | F153–174 curves around a barrier. Input authority is unknown. |
| [03 Phasing](contact.md#03-phasing) | F157–165 shows a lighter silhouette during overlap. Damage is unknown. |
| [04 Wall sliding](contact.md#04-wall-sliding) | The screen path bends near F164. The later separation belongs to the reset. |
| [05 Chained dashes](travel.md#05-chained-dashes) | The center pauses near the waypoint for roughly 160 ms before turning. |
| [06 Momentum carry](travel.md#06-momentum-carry) | After F165 the center travels about 81 more horizontal pixels while slowing. |
| [07 Constant speed](timing.md#07-constant-speed) | Nearly uniform spacing. |
| [08 Fast start](timing.md#08-fast-start) | Widest gaps at launch. |
| [09 Fast finish](timing.md#09-fast-finish) | Widest gaps before stopping. |
| [10 Air dash](air.md#10-air-dash) | Rise, near-level travel at F153–168, then descent. |
| [11 Dash jump](air.md#11-dash-jump) | Ground movement first. The first clearly airborne sample is F162. |
| [12 Dash reset](air.md#12-dash-reset) | A pickup ring expands between two midair bursts. |
| [13 Stretch](feedback.md#13-stretch) | The opaque core grows from about 25 × 25 px to 50 × 19 px near F160. |
| [14 Afterimages](feedback.md#14-afterimages) | Distinct fading silhouettes remain after arrival. |
| [15 Dust trails](feedback.md#15-dust-trails) | A low trail persists after the character stops. |

## Speed samples

Track the solid center relative to each row's own endpoints. The three lanes each cover about 191 px from F153 to F176. This gives 24 observations and 23 time intervals. These percentages are measured horizontal progress, rounded to one decimal place.

| Source frame | Elapsed | Constant | Fast start | Fast finish |
| ---: | ---: | ---: | ---: | ---: |
| 153 | 0 ms | 0.0% | 0.0% | 0.0% |
| 160 | 140 ms | 30.4% | 55.6% | 6.8% |
| 164 | 220 ms | 47.9% | 76.6% | 19.2% |
| 165 | 240 ms | 52.4% | 80.8% | 23.4% |
| 170 | 340 ms | 74.1% | 95.0% | 50.7% |
| 176 | 460 ms | 100.0% | 100.0% | 100.0% |

The first sampled crossings of halfway occur at 140, 240 and 340 ms for fast start, constant and fast finish respectively. The [power curves](timing.md) approximate the data. The precise source function and physics rate are unknown. Other rows have different durations.

## Reconstructed demo

The Blender board uses a 3 × 5 layout, frames 1–160 at 50 fps, then loops. The first contact in panel 04 is frame 43. See the [authored poses](feedback.md#wall-contact-poses). Add 80 for the return pass. The separate close-up repeats at half speed. Leave a keyed reset out of gameplay calculations.

The Three.js lab uses a separate 5 ms simulation tick. Its default dash begins at 400 ms and lasts 460 ms in the wall course. Compare the silhouette around 660 and 730 ms with effects toggled. Contact time depends on the approach and must be measured again if the geometry changes.
