# Contact

Distinguish solid response, overlap reporting and damage handling before changing filters. When the engine already handles sliding, inspect its returned contacts and travel before adding a second solver.

## 03 Phasing

**Read** A silhouette overlaps a target and returns to its original color. Record the visible interval and verify the actual rule in the controller.

**Build** Define eligible bodies, the phase window, sensor events and immunity independently. Preserve normal world collisions. Store the original responses or use a scoped override that can be released without removing other active effects. Sweep the full shape for fast crossings. Record a legal pose before entering. On expiry inside a target, follow the project's safe-exit policy, such as resolving to a swept, currently clear pose. Restore filters on completion, cancellation, death and respawn. Never silently extend immunity.

**2D** Use layer or pair filters for passable targets. Keep floors and any unrelated hazards active. A sprite tint can advertise the allowed interval.

**3D** Filter the whole actor, including compound colliders. Test the full capsule at the exit. Leave pickups and hurt volumes on their own event paths.

**Verify** Cross a target in one step, interrupt during overlap, then repeat with a solid immediately behind it. Confirm valid placement, restored filters, intended damage and event counts. A normal walk should still block.

## 04 Wall sliding

**Read** During a dash the path bends at contact and continues along the surface. A slow fall against a vertical wall is a separate movement state.

**Build** For a static wall, sweep the collider along the requested step. At impact use the solver's safe travel and its remaining displacement. With unit normal n pointing out of the solid, remove only inward motion. If the cast returns an ideal impact fraction f, the frictionless calculation before accounting for skin width is

```text
advance = step * f
rest = step * (1 - f)
slide = rest - n * min(0, dot(rest, n))
```

Sweep the slide too. Never reapply the traveled fraction or normalize the tangent back to full speed. Keep the burst clock running. Continue with the same constraint on subsequent contacts. Respect the solver's tolerances. Stop on negligible progress or when an iteration limit is reached. Recheck earlier normals in corners. Do not apply this calculation twice to engine-resolved motion.

**Worked step** In ground coordinates take `step = (3, -4)`, `f = 0.5` and `n = (0, 1)`. Advance by (1.5, −2). The residual (1.5, −2) becomes (1.5, 0). With open space along the wall the accepted displacement is (3, −2). A head-on approach has zero tangential remainder.

**2D** In a top-down plane use the surface normal directly. In a side view, gravity and the dash may have different owners. Do not manufacture vertical speed from a purely horizontal collision.

**3D** For a ground-locked dash, project the wall normal into the movement plane before normalizing. A near-zero projection needs floor or ceiling handling. For free flight, use the full normal. For moving walls solve in relative motion and restore the surface displacement once.

**Animation** Send impact time, hit point, resolved tangent and relative speed to the visual layer. Use [wall contact poses](feedback.md#wall-contact-poses) on a child pivot. Suppress sliding sparks when the tangent vanishes. End the effect on separation.

**Verify** Replay oblique hits in both directions, head-on impact, grazing, motion away from a wall, a thin wall and a closed corner. Check no penetration or unrequested gain in speed. Compare collider positions with effects enabled and disabled.
