# Execution across controllers and rigs

## Choose the owner

Inspect how input becomes movement, where collision is resolved and who writes the transform each frame. Preserve the existing physics tick, coordinate system, unit scale and replication model. A root-motion clip may already drive displacement. Identify which animation, controller or body owns each axis before adding an impulse.

| User intent | Work to perform | Invariant |
| --- | --- | --- |
| Analyze a reference | Measure center, silhouette, fixed landmarks and contact events. Mark uncertain interpretations. | Leave the project unchanged. |
| Implement a mechanic | Extend the existing controller or state machine. Add a failing behavioral check before the change. | Preserve unrelated movement and damage rules. |
| Improve readability | Drive a visual child, particles or stored poses from existing events. | Replay identical input and match collision and movement logs. |
| Animate an example | Key the path separately from deformation. Label proposed timings. | Do not claim a keyed path validates a collision solver. |

## Event ordering

Follow project rules first. For a new controller, use this starting sequence and document deviations.

1. Snapshot input edges, held direction, support, remaining uses and cooldown on the simulation tick. Store a press with a single expiry.
2. Reject forbidden states. If a buffered press is valid, capture origin and direction, debit once and set elapsed time to zero. A failed launch consumes no charge.
3. Sample [position increments](timing.md#sampling). Apply steering and the chosen gravity policy. Subdivide at phase boundaries. Sweep the collider before accepting movement. Handle [contacts](contact.md) in time order.
4. Process reached triggers once, including pickups along the accepted route. Ignore targets beyond a blocker. Choose whether a refill can launch on this tick or the next. In a simple controller allow one launch per tick.
5. On exit, restore temporarily overridden state once, transfer the selected velocity, start recovery and process any leftover tick time. Use the same cleanup for an interrupted dash. Give death and respawn explicit resource policies.
6. Publish launch, impact, tangent motion, refill, exit and landing with timestamps and resolved poses. Sample [visual feedback](feedback.md) independently of render frequency.

## Verification sequence

- Record tick, time, intended step, accepted position, contact normal, charges, cooldown, gravity and active filters. Compare landmarks in world space. For visuals also compare the contact edge in the image.
- Replay one fixed input stream at 30, 60 and 120 render fps with the same simulation tick. Compare event order and final positions within the project's collision tolerance. Separately test a tick that straddles exit.
- Test rest, reversal, a thin solid, a glancing wall, a corner, a canceled phase, a missed pickup and a second press at the window boundary. Select the subset that exercises the changed rules.
- For a gallery, show all 15 IDs in [panel order](study.md#panel-map). Keep the same camera and markers for 07–09. Provide a restart or loop, a text description and a way to inspect contact without relying on a trail.

## Example request

For “make my existing wall dash read more clearly without changing reach,” inspect the contact event, replay the original, add the [contact poses](feedback.md#wall-contact-poses) to a render child and compare the same tick traces. If the controller stops on contact, explain that actual redirection would change movement. Do not hide a stop with a drifting visual.

For “implement a slide instead of stopping,” implement [04](contact.md#04-wall-sliding), verify accepted travel and only then tune the pose. Preserve existing phasing and air-use rules.
