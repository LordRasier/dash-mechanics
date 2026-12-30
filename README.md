# ![Dash Mechanics by LordRasier](media/banner.png)

**A Codex skill for designing, implementing and testing dashes in 2D and 3D games.** Explore 15 animated examples, from steering around a blocker to spending a second air dash.

> Inspired by [Daniel Davis’s animated breakdown of dash mechanics](https://www.linkedin.com/feed/update/urn:li:activity:7539063683952463872/). Each example below was built and animated in Blender for this project.

**v1.0.0** · [Gallery](#gallery-of-15-dash-techniques) · [Play Dash Lab](#interactive-demo) · [Compare in Relay](#relay) · [Blender](#blender-studies) · [Install](#install) · [Try a prompt](#try-a-prompt) · [Text walkthrough](skills/dash-mechanics/references/study.md) · [MIT License](LICENSE)

## Wall sliding at half speed

![The cube approaches diagonally, compresses at the wall, stretches along the surface and recoils at the end of the slide.](media/wall-sliding.gif)

Follow the bend in the green line. The cube loses the part of its motion that pushes into the wall. It keeps the part that runs along the wall. The shell compresses on contact and reaches 155% of its resting length 100 ms later. The collision shape stays fixed.

[Build the slide](skills/dash-mechanics/references/contact.md#04-wall-sliding) · [Use the Blender poses](skills/dash-mechanics/references/feedback.md#wall-contact-poses) · [Normal and slow replay · MP4](media/Wall-Sliding.mp4)

## Interactive demo

Download [Dash Lab](demo/index.html) with **Download raw file** or open `demo/index.html` from the extracted repository. The page runs offline in a WebGL 2 browser.

Pause **Wall sliding** at 0.66 s, then scrub to 0.73 s. Press **E** to compare the compressed and stretched silhouettes with the original cube while the movement stays fixed. Choose **Speed comparison** to race three curves over the same distance.

[Controls and source guide](demo/README.md)

## Relay

**Can five milliseconds change where you land?** Watch two runs of the same jump. The left pilot presses dash at 1,000 ms. The right pilot waits one more physics step. Only the second press survives the cooldown.

[![Side-by-side crystal crossing. At 1,340 ms the left pilot is falling with one charge while the right pilot is dashing toward the ledge.](media/relay.jpg)](demo/Relay.html)

[Download Relay](demo/Relay.html) with **Download raw file** and open it offline in a WebGL 2 browser. Select **Start** and **Play** for normal speed, or advance in 5 ms steps.

- **Crystal reset** · Choose **Ledge** and step through **Support**, **Goal** and **Exit**. The pilot can land and reach the goal while the dash is still active.
- **Wall slide** · Select **Stretch** to compare the rigid and animated cubes at 730 ms. The visible shell stretches to 1.55 times its length. The two movement traces match.

## Gallery of 15 dash techniques

Select a title for implementation steps, 2D and 3D adaptations, and a test. In the speed row, the dots mark equal time intervals. Compare the gaps between them.

### Distance and contact

| [01 Fixed distance](skills/dash-mechanics/references/travel.md#01-fixed-distance) | [02 Steering](skills/dash-mechanics/references/travel.md#02-steering) | [03 Phasing](skills/dash-mechanics/references/contact.md#03-phasing) |
| --- | --- | --- |
| ![The cube crosses a fixed span between two floor markers.](media/gallery/01-fixed-distance.gif) | ![The cube bends its path around an orange obstacle.](media/gallery/02-steering.gif) | ![The cube turns translucent as it crosses the obstacle.](media/gallery/03-phasing.gif) |
| Set the reach at launch. | Turn during the burst. | Pass through a chosen target. |

| [04 Wall sliding](skills/dash-mechanics/references/contact.md#04-wall-sliding) | [05 Chained dashes](skills/dash-mechanics/references/travel.md#05-chained-dashes) | [06 Momentum carry](skills/dash-mechanics/references/travel.md#06-momentum-carry) |
| --- | --- | --- |
| ![An angled dash turns into a slide along the wall.](media/gallery/04-wall-sliding.gif) | ![The cube pauses at a waypoint and dashes in a new direction.](media/gallery/05-chained-dashes.gif) | ![The cube crosses the line and coasts to the far circle.](media/gallery/06-momentum-carry.gif) |
| Keep the motion along the wall. | Spend another charge. | Glide past the dash endpoint. |

### Same distance and duration

| [07 Constant speed](skills/dash-mechanics/references/timing.md#07-constant-speed) | [08 Fast start](skills/dash-mechanics/references/timing.md#08-fast-start) | [09 Fast finish](skills/dash-mechanics/references/timing.md#09-fast-finish) |
| --- | --- | --- |
| ![The path has evenly spaced dots and a straight position graph.](media/gallery/07-constant-speed.gif) | ![Dots are far apart first and crowd together near the finish.](media/gallery/08-fast-start.gif) | ![Dots cluster at launch and spread out toward the finish.](media/gallery/09-fast-finish.gif) |
| Even spacing throughout. | Cover ground early. | Accelerate into the stop. |

At 140 ms in the original study, the fast start had covered 55.6% of the route. The constant-speed dash had covered 30.4% and the fast finish just 6.8%. All three arrived at 460 ms. [Compare the measured positions](skills/dash-mechanics/references/study.md#speed-samples).

### Air and resources

| [10 Air dash](skills/dash-mechanics/references/air.md#10-air-dash) | [11 Dash jump](skills/dash-mechanics/references/air.md#11-dash-jump) | [12 Dash reset](skills/dash-mechanics/references/air.md#12-dash-reset) |
| --- | --- | --- |
| ![The cube jumps, travels level in midair and falls to the far ledge.](media/gallery/10-air-dash.gif) | ![The cube dashes on the ground before jumping across the gap.](media/gallery/11-dash-jump.gif) | ![An airborne pickup restores a dash for the second crossing.](media/gallery/12-dash-reset.gif) |
| Jump, then dash. | Dash, then jump. | Refill between bursts. |

### Visual feedback

| [13 Stretch](skills/dash-mechanics/references/feedback.md#13-stretch) | [14 Afterimages](skills/dash-mechanics/references/feedback.md#14-afterimages) | [15 Dust trails](skills/dash-mechanics/references/feedback.md#15-dust-trails) |
| --- | --- | --- |
| ![The body lengthens along the lane and returns to a cube.](media/gallery/13-stretch.gif) | ![Copies of the cube stay at earlier positions and disappear.](media/gallery/14-afterimages.gif) | ![Small grains scatter behind the cube and settle after braking.](media/gallery/15-dust-trails.gif) |
| Deform the visible body. | Leave poses in world space. | Emit at surface contact. |

### Synchronized board

Open the [full-resolution board · MP4](media/Dash-Mechanics.mp4) to pause on a single frame. All 15 panels below share one clock.

<details>
<summary>Show the animated 3 × 5 board</summary>

![All fifteen movement studies in a synchronized three-column grid, with contact, timing, airborne motion and effects grouped by row.](media/overview.gif)

</details>

## Install

1. Download the repository ZIP and extract it. If you have the smaller skill ZIP, extract it directly and use the enclosed `dash-mechanics` folder.
2. Copy [`skills/dash-mechanics`](skills/dash-mechanics) into your Codex skills directory. Keep `agents/`, `references/` and `LICENSE` alongside `SKILL.md`. Review local edits before replacing an existing copy.
3. Start a new session in your game project and invoke `$dash-mechanics`.

| Platform | Entry point |
| --- | --- |
| Windows | `%USERPROFILE%\.codex\skills\dash-mechanics\SKILL.md` |
| macOS and Linux | `~/.codex/skills/dash-mechanics/SKILL.md` |

For a custom `CODEX_HOME`, use `$CODEX_HOME/skills/`. The skill needs no engine plug-ins. The gallery is optional.

## Try a prompt

**Implement wall contact**

```text
Use $dash-mechanics to implement panel 04 in my top-down controller.
Keep the current duration and charges. Test an angled approach, a head-on
collision and an inside corner. Show the motion with effects disabled.
```

**Compare three timing curves**

```text
Use $dash-mechanics to compare panels 07–09 over 6 m in 460 ms.
Show where each character is halfway through the time budget, then
verify the final positions using a physics step that crosses the end.
```

**Animate an existing dash**

```text
Use $dash-mechanics to add compression, stretch and a short spark trail
to my existing wall slide. Keep the collider and landing point fixed.
Give me a side-by-side comparison with the same input.
```

**Read a reference**

```text
Use $dash-mechanics to review this clip frame by frame. Identify the
first airborne pose, refill cue and second burst. Mark which input and
damage rules cannot be inferred from the footage.
```

## Blender studies

Run from the repository root with Blender 5.2.3 LTS on your PATH. Choose a new output filename for each build.

```sh
blender --background --factory-startup -noaudio --python-exit-code 1 --python tools/blender/dash/build.py -- --output Dash-Mechanics.blend
```

Choose scene **00** for the board, **01–15** for the individual studies or **16** for the close-up. The loop runs for 160 frames at 50 fps. In the wall study, compare contact at frame 43 with the stretch at frame 48.

## Verification and packaging

The [maintainer guide](tests/README.md) covers the demo, Blender checks and standalone ZIP. The [verification workflow](.github/workflows/verify.yml) runs these checks before packaging. Only `skills/dash-mechanics/` belongs in the installation.

## Acknowledgments

Thanks to **Daniel Davis** for [the original LinkedIn post](https://www.linkedin.com/feed/update/urn:li:activity:7539063683952463872/). His timing comparison makes the difference between reach and rhythm easy to see. This project adds independent animation, controller guidance, edge cases and tests for each technique.

For camera, body and environment cues that change perceived speed, see [Speed in Motion](https://github.com/LordRasier/speed-in-motion).

## License

The skill, documentation and original animations are available under the [MIT License](LICENSE), including for commercial use. Keep the copyright and permission notices with copies or substantial portions. The linked study and its original artwork belong to their respective creators and are outside this license.
