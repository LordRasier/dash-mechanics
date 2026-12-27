---
name: dash-mechanics
description: "Trigger: game dash mechanics, wall sliding, air dash, dash jump, reset, phasing or afterimages. Analyze, build and test 15 dash techniques in 2D and 3D."
license: "MIT"
metadata:
  author: "LordRasier"
  version: "0.1"
---

# Dash Mechanics

## Activation Contract

Use for a burst of character movement, a named technique below or a dash reference. Identify whether the request concerns analysis, gameplay, animation or a combination. For a wall slide, distinguish redirection during a dash from a climbing or falling state.

## Hard Rules

- Preserve unrequested movement, input, damage, camera and collision rules. Separate the motion root, collider and visible body. Effects may follow contact but cannot move the root.
- Distinguish observed frames, inferred causes and proposed tuning. A fade cannot establish invulnerability. A diagram loop cannot establish cooldown.
- Respect existing reduced-motion settings. Keep gameplay cues readable with effects off.

## Decision Gates

| Request | Read the relevant entry |
| --- | --- |
| Reach, steering, chaining or exit speed | [01, 02, 05, 06 · Travel](references/travel.md) |
| Passing through a target or following a wall | [03, 04 · Contact](references/contact.md) |
| Equal distance with a different rhythm | [07–09 · Timing](references/timing.md) |
| Jump order, gravity or refills | [10–12 · Air](references/air.md) |
| Shape, silhouettes or dust | [13–15 · Feedback](references/feedback.md) |

## Execution Steps

1. Locate launch, contact, exit and recovery. For footage, track the solid body against fixed landmarks. For analysis alone, report evidence and stop.
2. Inspect the controller or rig. Fix the intended distance metric, time, collision responses and charge rules. Use [execution](references/execution.md) for integration and tests.
3. Implement the requested entries in project conventions. For the wall demo combine 04 with 13 and the [contact poses](references/feedback.md#wall-contact-poses). For a visual-only request use existing events.
4. Replay the same input with effects on and off. Inspect interruptions and reversal. Use the [study](references/study.md) for measured frames or a complete gallery.

## Output Contract

Return the selected IDs, changed behavior, preserved constraints and actual verification. Label untested cases. With no target project, offer portable steps or keyframes.

## References

Use the [panel map](references/study.md#panel-map) for numeric requests. Keep original frame numbers separate from the Blender reconstruction.
