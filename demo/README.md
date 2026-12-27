# Dash Lab

A playable Three.js prototype for studying dash mechanics. Open [Dash Lab](index.html) in Chrome or Edge with WebGL 2. It runs without a server, downloads or a login. The lab runs independently of the installed skill.

## Wall sliding study

This version opens on **Wall sliding** in the 3D view. At default settings, scrub to 0.66 s for compression or 0.73 s for the stretch along the wall. Toggle E at the same time to compare silhouettes. Each dash has a small amount of stretch. Contact adds compression, a peak width of 155%, sparks and a brief rebound. The renderer offsets the body by its change in half-depth to hold the far face in place. Physics and collision shapes stay fixed. The timing of the pose follows the actual contact in the simulation. The Blender version uses an independently staged path and shares the key poses.

The fifteen studies follow the technique breakdown in [Daniel Davis’s original dash post](https://www.linkedin.com/feed/update/urn:li:activity:7539063683952463872/). All artwork and geometry in the lab are procedural. The alpine theme and the cube carry over from the Slipstream prototype.

## First experiment

Can you read a recharge in midair and decide when to dash again? Watch Alpine crossing, select **Play course**, jump with W, then press Space near the top of the jump. Tap Space again as the crystal disappears. No horizontal input is needed. The goal is to land inside the finish ring. The first question for a playtest is whether a new player can complete this twice without a timing explanation. If the player consistently spends the second press too early, review the recharge cue and input buffer separately.

## Study controls

- Open the course selector at the bottom left to choose one of 15 isolated techniques, Alpine crossing or Speed comparison.
- The automatic demo starts at half speed. Use the rate button for 0.25×, 0.5× and 1×. Press P to pause, then use the timeline or comma and period to step by 20 ms. The demo clock starts before launch. The manual clock starts when entering play mode. Scrubbing is only available in a demo.
- In **Speed comparison**, park the demo at 0.54 s for 140 ms of travel. The labels report percentage of horizontal travel. The lower-left instruments follow the constant-speed runner. The display shows modeled positions, so minor rounding differences from image measurements are expected.
- Keys 2 and 3 select side and oblique views. E toggles visual effects. G toggles path markers. Changes to the view or effects preserve the simulation, including while paused. Use the oblique view for steering and wall contact.
- T opens tuning. Distance and duration apply to all studies. Power changes fast start and fast finish. Extra glide changes the momentum study. Trail lifetime controls afterimages and dust. Changing a parameter restarts the trial and updates the course geometry.
- R restarts. **Auto demo** returns from manual play. Escape closes a dialog.

## Manual courses

Left and right arrows or A and D move and select forward direction. W or the up arrow jumps in aerial studies. Space triggers a dash. The same actions are available as touch buttons. Entering a movement command from the demo starts a new manual run.

| Study | What to try |
| --- | --- |
| Fixed distance | Dash from rest and again while running. Compare the distance of the burst separately from any prior movement. |
| Steering | Use the up and down arrows to bend around the red block. Switch direction near the midpoint. |
| Phasing | Walk into the block and try dashing through. This tests motion filtering only. There is no damage system. |
| Wall sliding | Dash once at the preset angle. The wall cancels the incoming normal component of motion. |
| Chained dashes | Dash twice with a short pause. Up or down at launch overrides the preset turn. |
| Momentum carry | Release all movement input and watch the stopping point after the orange marker. |
| Constant speed, fast start, fast finish | Vary the duration and compare the time at which the cube passes halfway. |
| Air dash | Jump and dash near the apex. Gravity resumes on exit. |
| Dash jump | Dash, then jump about a third of the way through the burst. |
| Dash reset | Jump, then use the crystal to restore one charge above the gap. |
| Stretch, afterimages, dust trails | Pause during a burst and toggle E to isolate the rendering treatment. |

## Rebuilding

Use Node.js 22 or later with npm. From the repository root run `npm ci`, `npm test`, then `npm run build`. Open the resulting `demo/index.html`. The bundle includes the Three.js MIT license. With Chrome installed, `npm run test:browser` exercises the offline build in a temporary browser profile and writes diagnostic PNGs in the test-results directory.

- `sim.mjs` contains the 5 ms simulation step, preset geometry, scripted inputs, charge accounting, movement, collision rules and sampled effects. The automatic and manual modes share the integrator.
- `view.mjs` owns the Three.js scene, two orthographic cameras, effects and path projection. `landscape.mjs` draws the background on a separate canvas.
- `template.html` and `main.mjs` contain the layout, playback and input controls.
- `tests/demo/observed.json` contains the three normalized position series measured from frames 153–176. `tests/demo/test.mjs` checks the model against all 72 samples. The exponent of 2.25 is an empirical fit. Scale in meters, obstacle dimensions, jump gravity, demo inputs and controls are prototype choices.
- `tests/demo/browser.mjs` covers the controls, a two-dash keyboard crossing, a touch-emulated finish and responsive layouts.

## Scope

The lab uses simple contact rules for its authored lanes, with a fixed-angle wall and an axis-aligned crossing barrier. It does not implement a general physics engine. A visible fade is a presentation cue and grants no invulnerability. The three speed profiles use 460 ms by default. The airborne route, jump arcs and trail sampling are playable interpretations of the reference.
