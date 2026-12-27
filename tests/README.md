# Verification and packaging

Run these commands from the checkout root. Use Python 3.11 or newer, Node.js 24 with npm, Google Chrome and Blender 5.2.3 LTS. Set `BLENDER_BIN` to the executable if `blender` is outside your PATH.

```sh
python -m unittest discover -s tests -v
npm ci
npm test
npm run test:browser
python tests/run_blender.py
python tools/package_skill.py
```

## Offline demo

[Simulation tests](demo/test.mjs) cover all 15 studies, the combined crossing and the three speed curves. They compare 72 measured positions and check wall contact, air charges, chaining, steering and dash timing. [Chrome tests](demo/browser.mjs) exercise keyboard and touch play, the effects toggle, the course picker and narrow viewports.

Edit the modules under `demo/` or the [HTML template](../demo/template.html). Run `npm run build` and include the regenerated [offline page](../demo/index.html) with the source changes. Chrome runs offline and saves diagnostic images under `test-results/`.

## Blender

[The runner](run_blender.py) creates each scene in a temporary folder, reopens it in a new background session and checks that a second build cannot overwrite an existing file. The builders use the original Windows fonts when available and Blender's built-in font elsewhere. Set `BLENDER_BUILTIN_FONTS=1` to exercise the fallback.

[The scene check](blender/verify_dash.py) inspects the board, 15 linked studies and wall close-up. It tests the loop, dash profiles, wall compression, tangential stretch and afterimage placement. Compare the close-up with and without the visual effects in Dash Lab. The lab and the Blender study have independent clocks.

Follow the [Blender commands](../README.md#blender-studies) to keep an editable copy. Inspect the camera framing, labels and motion at full speed after any visual change.

## Standalone ZIP

[Release tests](test_release.py) check the guide links, animation previews, source files and archive contents. [The packager](../tools/package_skill.py) writes `dist/dash-mechanics.zip` from the skill instructions, license, agent metadata and seven references. It excludes the development tools, media, demo and tests.

The [workflow](../.github/workflows/verify.yml) checks the committed HTML against a fresh build and uploads the ZIP as a workflow artifact after the checks pass.
