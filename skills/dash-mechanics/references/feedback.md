# Visual feedback

Compare an untreated pass with exactly the same inputs. The examples use local visual transforms and world-space trail samples. Disable decorative layers independently. Keep the player, hazards and required gameplay signals legible.

## 13 Stretch

**Read** Track the opaque outline separately from blur and afterimages. Set the resting shape from an idle pose. Identify which edge stays planted.

**Build** On a visual child, start with length `s = 1 + A * sin(π*u)` for normalized dash time u. Try A = 0.18 for a subtle burst or 0.91 for the exaggerated Blender study. Multiply the authored scale. Restore the base transform on cancel, landing, respawn and normal exit. For a rigid hero, use a flexible attachment or speed strokes instead.

**2D** Rotate the deformation basis into travel, scale length by s and scale the transverse axis by `1/s` for constant area. Compensate the pivot to hold the foot or contact edge.

**3D** For constant volume use `1/sqrt(s)` on both perpendicular axes. When a normal is constrained, direct each axis separately. Keep motion extraction, hit volumes and equipment logic on the unchanged root.

**Verify** Toggle only the stretch at peak. Check the contact edge, shadows, reversal through zero speed and a narrow clearance. Compare the root position and first hit time.

### Wall contact poses

Pair with [04 Wall sliding](contact.md#04-wall-sliding). Use a stable basis along the wall, across its normal and upward. These multipliers are authored for the Blender cube. They exaggerate compression and recovery and do not preserve volume exactly.

| Frame at 50 fps | Time from impact | Along wall | Normal | Up | Event |
| ---: | ---: | ---: | ---: | ---: | --- |
| 32 | −220 ms | 1.00 | 1.00 | 1.00 | Launch |
| 43 | 0 ms | 1.17 | 0.78 | 1.08 | First contact |
| 44 | 20 ms | 1.31 | 0.69 | 1.075 | Compression |
| 46 | 60 ms | 1.54 | 0.78 | 0.86 | Redirect |
| 48 | 100 ms | 1.55 | 0.83 | 0.82 | Peak length |
| 51 | 160 ms | 1.40 | 0.88 | 0.86 | Release |
| 54 | 220 ms | 1.17 | 0.965 | 0.925 | Slow |
| 55 | 240 ms | 0.91 | 1.00 | 1.12 | Brake |
| 62 | 380 ms | 1.00 | 1.00 | 1.00 | Rest |

Interpolate with clamped handles. In an interactive controller start at actual impact. Map the slide poses to the remaining burst, then settle over about 140 ms. For a very short contact, prioritize compression and release. Skip tangential stretch on head-on impact.

With unit outward normal n, rest half-depth h and normal multiplier k, move the visual center by `n * h * (k - 1)`. The near-wall face stays at `center - n*h` relative to the original center. At h = 0.55 and k = 0.69, the offset is 0.1705 units toward the wall. In the demo the vertical pivot stays at the base. For a center pivot compensate the floor independently. For an asymmetric rig use the actual change in support extent. On a 2D plane use the two visible axes only.

## 14 Afterimages

**Read** Look for distinct poses that remain fixed against the background after the hero moves. A continuous streak requires a different treatment.

**Build** Sample accepted movement. Choose time spacing to show speed changes or distance spacing for even coverage. Try 40 ms intervals, a 240 ms lifetime and six reusable samples. Interpolate crossings if several are due in one tick. Fade with `(1-age/lifetime)²` while alive. Clear the pool on teleports and scene changes.

**2D** Store world transform, sprite frame, facing, pivot and tint. Render behind the active pose in the same world layer.

**3D** Freeze a skinned pose or use a deliberate proxy. Preserve perspective and test occlusion. Avoid parenting the history to the moving body.

**Verify** Pause, turn and reverse. A sampled pose must stay anchored, expire once and never lead the character. Check for cost growth after repeated bursts.

## 15 Dust trails

**Read** Separate a launch puff, sustained floor emission, wall sparks and the fade after braking.

**Build** Gate dust on support and relative travel. Accumulate resolved distance and emit at spacing crossings. Try one puff every 0.25 m for 180–300 ms. Stop spawning on departure. Let existing grains expire. For wall friction, use the wall contact point, outward normal and opposing tangent. Scale emission with relative sliding speed.

**2D** Use the planted foot, a small upward fan and a short trailing drift. Draw behind the hero without hiding the floor edge.

**3D** Orient emission to the contact surface. Remove carrier motion when estimating speed and choose world or support space for live particles. Limit bursts when a frame covers several meters.

**Verify** Stand still on a moving platform, leave a ledge, slide along a wall and stop. Check that floor dust does not follow an airborne character and wall sparks end after separation.
