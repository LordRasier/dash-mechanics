---
name: dash-mechanics
description: "Trigger: game dash mechanics, wall sliding, air dash, dash jump, reset, phasing or afterimages. Analyze, build and test 15 dash techniques in 2D and 3D."
license: "MIT"
metadata:
  author: "LordRasier"
  version: "1.0.0"
---

# Dash Mechanics

## Hard Rules

Preserve unrelated movement, input, damage, camera and collision. Separate root, collider and visual child. Effects follow accepted motion. Respect reduced motion and keep cues readable without effects. A fade cannot prove invulnerability. A loop cannot establish cooldown.

## Decision Gates

Read only relevant recipes. Wall sliding redirects a burst, distinct from climbing or falling.

- [01 02 05 06 Range, steering, chains, momentum](references/travel.md)
- [03 04 Phasing, wall slide](references/contact.md)
- [07 08 09 Speed profiles](references/timing.md)
- [10 11 12 Air dash, jump, reset](references/air.md)
- [13 14 15 Stretch, afterimages, dust](references/feedback.md)

## Execution Steps

1. Trace launch, contact, exit and recovery. Measure the solid body against fixed landmarks. Separate [source frames](references/study.md) from Blender frames. Use the [panel map](references/study.md#panel-map) for IDs or galleries. Analysis stops at evidence and hypotheses.
2. Inspect the controller or rig. Pin distance, time and collision rules. Log charge grants, eligible inputs and launches. Use state transitions to time first support, success and exit separately. Read [integration](references/execution.md) when changing controllers or rigs. For visuals use existing events. Pair 04 with [13 contact poses](references/feedback.md#wall-contact-poses) for wall demos.
3. Replay identical input with effects on and off. Check boundaries, interruption and reversal.

## Output Contract

Report IDs, changes, preserved rules, checks and untested cases. Label proposed tuning. Without a project, give portable steps or keyframes.
