# Timing

## Sampling

Treat these functions as normalized **position**. For duration T > 0 and free distance D, use elapsed simulation time t. Consume exactly the fraction of a tick that belongs to the burst, then let the next state handle the remainder.

```text
a = clamp(t / T, 0, 1)
b = clamp((t + dt) / T, 0, 1)
requested = heading * D * (P(b) - P(a))
accepted = sweep_and_resolve(requested)
```

On an unobstructed straight path the increments sum to D. A blocker can reduce travel. Never teleport to the theoretical position after contact. With animation curves, sample absolute positions from a fixed origin. Do not apply the same motion again through a controller.

Use D = 6 m, T = 460 ms and p = 2.25 to reproduce the lab comparison. The exponent approximates [image measurements](study.md#speed-samples). A different duration can suit gameplay.

## 07 Constant speed

**Build** Use `P(u) = u`. Equal time steps cover equal distance apart from a final partial tick. At 230 ms the lab covers 3 m.

**2D** Mark positions every 20 ms on a straight lane. Compare the center against a fixed start.

**3D** Measure world distance along the lane. Perspective or a camera easing into motion changes screen spacing.

**Verify** Check samples at 0%, 50% and 100% of T and use a step that cannot divide T evenly.

## 08 Fast start

**Build** Use `P(u) = 1 - (1-u)^p` with p > 1. At halfway the lab has covered about 79% of D. The initial speed is `p*D/T`. Sweep even on the first tick.

**2D** Give the launch the widest spacing. Keep a solid leading edge visible while the trail decays.

**3D** Keep the camera fixed for the baseline. Check nearby blockers at launch speed, especially when initial movement is nearly toward the viewer.

**Verify** Compare against 07 at equal elapsed times. Check that rounding the last few small increments does not strand the character before the marker.

## 09 Fast finish

**Build** Use `P(u) = u^p` with p > 1. At halfway the lab has covered about 21% of D. Set the exit policy explicitly because peak speed occurs at the end.

**2D** Use a visible launch pose or resource change when the first movement is subpixel. Check early input response.

**3D** Sweep the final large step through thin surfaces. Do not let camera easing or a trail imply unintended carry.

**Verify** In an open lane compare 07–09 with the same D and T. At 230 ms the order must be fast start, constant, fast finish. At 460 ms the endpoints must agree. Repeat with a blocker near the finish and with [explicit carry](travel.md#06-momentum-carry) disabled.
