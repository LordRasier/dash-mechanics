# ![Dash Mechanics by LordRasier. The dark cube hero with lime eyes and roof stripes leaves a bright dash trail beside an alpine wall.](media/banner.png)

**Dash Mechanics** is a Codex skill for designing, implementing and testing dashes in 2D and 3D games. Tune how far players can reach, what happens on contact and when they can dash again.

**[Install](#installation)** · [Prompts](#usage) · [Gallery](#gallery-of-15-dash-techniques) · [Dash Lab](demo/index.html) · [Relay](demo/Relay.html) · v1.0.0

## Showcase

Download [Dash Lab](demo/index.html) or [Relay](demo/Relay.html) with **Download raw file** and open the HTML in a desktop browser with WebGL 2. Both run offline.

<a name="wall-sliding-at-half-speed"></a>

### Interactive demo

[![The cube approaches diagonally, compresses at the wall, stretches along the surface and recoils at the end of the slide.](media/wall-sliding.gif)](demo/index.html)

In **Wall sliding**, pause at **0.66 s** to see the cube compress on contact. Scrub to **0.73 s** and press **E** to compare the stretched silhouette with the rigid cube. Follow the bend in the green trace. The wall cancels motion into its surface, leaving the cube to travel along it. The shell reaches **155%** of its resting length while the collider stays fixed.

Choose **Speed comparison** and pause at **0.54 s** to compare how far all three curves travel in the first **140 ms** after launch.

[Wall slide recipe](skills/dash-mechanics/references/contact.md#04-wall-sliding) · [Blender contact poses](skills/dash-mechanics/references/feedback.md#wall-contact-poses) · [Normal and slow replay · MP4](media/Wall-Sliding.mp4) · [Controls and source guide](demo/README.md)

### Relay

[![Side-by-side crystal crossing. At 1,340 ms the left pilot is falling with one charge while the right pilot is dashing toward the ledge.](media/relay.jpg)](demo/Relay.html)

Select **Crystal reset**, then **Buffer**, **Start** and **Play**. Both pilots collect the same refill. The left pilot presses dash at **1,000 ms** during cooldown and falls. The right pilot presses one 5 ms physics step later, spends the refill and reaches the ledge.

Try **Ledge** and step through **Support**, **Goal** and **Exit** to see how landing and goal completion can precede dash exit. In **Wall slide**, select **Stretch** to compare the rigid and animated cubes at **730 ms**. Their movement traces match.

## Features

| Player or developer question | What the skill helps you build |
| --- | --- |
| How far will this dash take me? | Set a [fixed reach](skills/dash-mechanics/references/travel.md#01-fixed-distance) and compare [three speed curves](skills/dash-mechanics/references/timing.md) over the same distance. |
| Can I get around this blocker? | Tune [steering](skills/dash-mechanics/references/travel.md#02-steering), [phasing](skills/dash-mechanics/references/contact.md#03-phasing) and [wall contact](skills/dash-mechanics/references/contact.md#04-wall-sliding). |
| Can I dash again before I land? | Define [air dash](skills/dash-mechanics/references/air.md#10-air-dash), [dash jump](skills/dash-mechanics/references/air.md#11-dash-jump) and [recharge](skills/dash-mechanics/references/air.md#12-dash-reset) rules. |
| How can I feel the contact? | Drive [stretch, afterimages and dust](skills/dash-mechanics/references/feedback.md) from the motion the controller accepts. |
| How do I know the dash is consistent? | Test [event order and timing boundaries](skills/dash-mechanics/references/execution.md#verification-sequence) and replay the same input with effects off. |

<a id="install"></a>

## Installation

1. Download the repository ZIP and extract it. Copy [`skills/dash-mechanics`](skills/dash-mechanics) into `~/.codex/skills/`. If you already have the standalone `dash-mechanics.zip`, extract it directly into that directory.
2. Check that `~/.codex/skills/dash-mechanics/SKILL.md` exists. Keep `agents/`, `references/` and `LICENSE` beside it. On Windows the default is `%USERPROFILE%\.codex\skills\dash-mechanics\SKILL.md`. With a custom `CODEX_HOME`, use `$CODEX_HOME/skills/`.
3. Start a new Codex session in your game project and try a prompt below.

The skill works without engine plug-ins. To recreate the standalone ZIP, use the [packaging guide](tests/README.md#standalone-zip).

<a id="try-a-prompt"></a>

## Usage

Describe where the dash should take the player, which inputs can change it and which rules the controller already enforces.

### Keep a dash moving along a wall

```text
$dash-mechanics Add wall sliding to my top-down controller. Keep the
current dash duration, charges and collider. Test an angled approach,
a head-on collision and an inside corner. Replay with effects off.
```

**Expected result** · The angled dash continues along the wall, the head-on dash stops and the inside corner blocks further travel. With effects disabled, the same inputs give the same movement and charge use.

### Compare three dash timings

```text
$dash-mechanics Compare constant speed, fast start and fast finish
for my 3D dash over 6 m in 460 ms. Show each position halfway through
and test a physics step that crosses the end of the dash.
```

**Expected result** · The fast start travels furthest by 230 ms, followed by constant speed and fast finish. Each travels exactly 6 m, even when the final step crosses the 460 ms cutoff.

## Documentation

Use the [skill entry](skills/dash-mechanics/SKILL.md) to choose a technique or the [study walkthrough](skills/dash-mechanics/references/study.md) to inspect measured positions and compare them with the reconstructed demo.

### Gallery of 15 dash techniques

Select a title for implementation steps, 2D and 3D adaptations, and a test. In the speed row, the dots mark equal time intervals. Compare the gaps between them.

<details>
<summary><strong>Browse the 15 animated dash studies</strong></summary>

#### Distance and contact

| [01 Fixed distance](skills/dash-mechanics/references/travel.md#01-fixed-distance) | [02 Steering](skills/dash-mechanics/references/travel.md#02-steering) | [03 Phasing](skills/dash-mechanics/references/contact.md#03-phasing) |
| --- | --- | --- |
| ![The cube crosses a fixed span between two floor markers.](media/gallery/01-fixed-distance.gif) | ![The cube bends its path around an orange obstacle.](media/gallery/02-steering.gif) | ![The cube turns translucent as it crosses the obstacle.](media/gallery/03-phasing.gif) |
| Set the reach at launch. | Turn during the burst. | Pass through a chosen target. |

| [04 Wall sliding](skills/dash-mechanics/references/contact.md#04-wall-sliding) | [05 Chained dashes](skills/dash-mechanics/references/travel.md#05-chained-dashes) | [06 Momentum carry](skills/dash-mechanics/references/travel.md#06-momentum-carry) |
| --- | --- | --- |
| ![An angled dash turns into a slide along the wall.](media/gallery/04-wall-sliding.gif) | ![The cube pauses at a waypoint and dashes in a new direction.](media/gallery/05-chained-dashes.gif) | ![The cube crosses the line and coasts to the far circle.](media/gallery/06-momentum-carry.gif) |
| Keep the motion along the wall. | Spend another charge. | Glide past the dash endpoint. |

#### Same distance and duration

| [07 Constant speed](skills/dash-mechanics/references/timing.md#07-constant-speed) | [08 Fast start](skills/dash-mechanics/references/timing.md#08-fast-start) | [09 Fast finish](skills/dash-mechanics/references/timing.md#09-fast-finish) |
| --- | --- | --- |
| ![The path has evenly spaced dots and a straight position graph.](media/gallery/07-constant-speed.gif) | ![Dots are far apart first and crowd together near the finish.](media/gallery/08-fast-start.gif) | ![Dots cluster at launch and spread out toward the finish.](media/gallery/09-fast-finish.gif) |
| Even spacing throughout. | Cover ground early. | Accelerate into the stop. |

At 140 ms in the original study, the fast start had covered 55.6% of the route. The constant-speed dash had covered 30.4% and the fast finish just 6.8%. All three arrived at 460 ms. [Compare the measured positions](skills/dash-mechanics/references/study.md#speed-samples).

#### Air and resources

| [10 Air dash](skills/dash-mechanics/references/air.md#10-air-dash) | [11 Dash jump](skills/dash-mechanics/references/air.md#11-dash-jump) | [12 Dash reset](skills/dash-mechanics/references/air.md#12-dash-reset) |
| --- | --- | --- |
| ![The cube jumps, travels level in midair and falls to the far ledge.](media/gallery/10-air-dash.gif) | ![The cube dashes on the ground before jumping across the gap.](media/gallery/11-dash-jump.gif) | ![An airborne pickup restores a dash for the second crossing.](media/gallery/12-dash-reset.gif) |
| Jump, then dash. | Dash, then jump. | Refill between bursts. |

#### Visual feedback

| [13 Stretch](skills/dash-mechanics/references/feedback.md#13-stretch) | [14 Afterimages](skills/dash-mechanics/references/feedback.md#14-afterimages) | [15 Dust trails](skills/dash-mechanics/references/feedback.md#15-dust-trails) |
| --- | --- | --- |
| ![The body lengthens along the lane and returns to a cube.](media/gallery/13-stretch.gif) | ![Copies of the cube stay at earlier positions and disappear.](media/gallery/14-afterimages.gif) | ![Small grains scatter behind the cube and settle after braking.](media/gallery/15-dust-trails.gif) |
| Deform the visible body. | Leave poses in world space. | Emit at surface contact. |

</details>

#### Synchronized board

Open the [full-resolution board · MP4](media/Dash-Mechanics.mp4) to pause on a single frame. All 15 panels below share one clock.

<details>
<summary>Show the animated 3 × 5 board</summary>

![All fifteen movement studies in a synchronized three-column grid, with contact, timing, airborne motion and effects grouped by row.](media/overview.gif)

</details>

<details>
<summary><strong>Build the studies in Blender</strong></summary>

### Blender studies

Run from the repository root with Blender 5.2.3 LTS on your PATH. Choose a new output filename for each build.

```sh
blender --background --factory-startup -noaudio --python-exit-code 1 --python tools/blender/dash/build.py -- --output Dash-Mechanics.blend
```

Choose scene **00** for the board, **01–15** for the individual studies or **16** for the close-up. The loop runs for 160 frames at 50 fps. In the wall study, compare contact at frame 43 with the stretch at frame 48.

</details>

### Verification and packaging

<details>
<summary>Verify the release locally</summary>

The [maintainer guide](tests/README.md) covers the demo, Blender checks and standalone ZIP. The [verification workflow](.github/workflows/verify.yml) runs these checks before packaging. The demo, media, tools and tests stay in the repository.

</details>

### Acknowledgments

Thanks to **Daniel Davis** for the [original animated dash study](https://www.linkedin.com/feed/update/urn:li:activity:7539063683952463872/). His timing comparison shows how three dashes can cover the same distance at different rhythms. This project adds original Blender animations, controller guidance, edge cases and tests for each technique.

For camera, body and environment cues that change perceived speed, see [Speed in Motion](https://github.com/LordRasier/speed-in-motion).

## License

© 2026 **LordRasier** · [MIT License](LICENSE)

The license covers the skill, documentation and original animations, including commercial use. Keep the copyright and permission notices with copies or substantial portions. The linked study and its original artwork belong to their respective creators.
