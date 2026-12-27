# Air and resources

Identify the order of events. An air dash spends a use during flight. A dash jump converts a ground burst into takeoff. A reset restores a use. A sequence may include all three. The example settings below are for tuning.

## 10 Air dash

**Read** A level segment near the apex is ambiguous about how a fast fall is handled. Compare vertical velocity immediately before and after the dash.

**Build** Choose the vertical policy explicitly. For a level air dash, cancel vertical velocity on entry, hold altitude for the burst, then resume gravity from zero. Preserving a fall instead requires saving and restoring the signed velocity subject to current contacts. Give gravity a single owner. Exit through the same cleanup on normal end, collision and cancel.

**2D** For a horizontal dash preserve Y while the dash owns motion. If aiming diagonally, normalize both axes and decide whether to measure path length or horizontal reach.

**3D** Resolve forward and right in the allowed plane. Include camera pitch only when free aiming is wanted. Sweep the entire volume near ceilings.

**Verify** Dash on ascent, at apex and during rapid descent. Check first free vertical step, ceiling contact, landing, cancellation and a second press with no charge.

## 11 Dash jump

**Read** Look for a ground burst before the upward impulse. Determine whether the character can still jump just past the ledge.

**Build** Track grounded origin, time since last support, jump buffer and time since launch independently. For a starting test allow 90 ms of ledge grace and 110 ms of jump buffering. On an eligible press, consume it once, close dash movement, preserve the selected planar velocity within a cap and apply one upward impulse. Prevent a stale dash exit from zeroing that velocity.

**2D** For a target height h under constant gravity magnitude g, start with `jumpSpeed = sqrt(2*g*h)`. A horizontal cap of 9 m/s with 7.2 m/s upward and g = 20 m/s² gives roughly 0.72 s of flight to equal height without drag.

**3D** Use the project's up vector. Add support motion once, handle slopes and separate air control from the inherited velocity.

**Verify** Press on the final grounded tick, just inside grace and just outside it. Test jump and dash on the same tick under the specified priority. Look for double impulses and extra refills.

## 12 Dash reset

**Read** Two bursts with a pickup between them suggest a refill. A color change alone cannot prove the resource count or whether the second launch was automatic.

**Build** Cap the charge pool. Decide what happens when full and whether the pickup can reset cooldown. A conservative starting rule grants one missing charge, consumes the pickup only on a successful grant, preserves cooldown and requires a fresh or still-valid buffered press. Deduplicate by pickup instance and lifetime. Apply the same ordering every tick.

**2D** Test the swept path against the trigger expanded by the actor shape. A thin pickup can lie entirely between two samples. Keep the refill flash separate from the dash cue.

**3D** Use a shape cast or continuous trigger appropriate to the controller. Account for relative motion with moving collectibles, occluding walls and compound colliders.

**Verify** Log charges through launch, pickup, second launch and landing. For a one-charge course expect 1 → 0 → 1 → 0 → 1 when landing replenishes. Test a full pool, duplicated overlap, an unreachable pickup behind a wall and a missed pickup. Check that zero uses cannot start a second dash.
