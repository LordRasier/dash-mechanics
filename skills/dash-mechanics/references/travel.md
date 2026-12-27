# Travel and resources

Measure in the movement plane relative to the chosen reference frame. Store the dash direction independently from the facing animation. Keep the distance budget, travel time and post-dash velocity separate.

## 01 Fixed distance

**Read** Two markers define an endpoint. Compare runs with different entry speeds before claiming that reach is constant.

**Build** For a straight dash set the launch origin, unit heading and distance D once. Request each [curve increment](timing.md#sampling) through the collision solver. A 6 m dash in 0.46 s averages 13.04 m/s. Override the controlled velocity component during this interval if entry speed must have no effect. Record remaining free displacement and actual travel independently. Never correct through a solid.

**2D** In a platformer choose fixed horizontal reach or fixed path length along a slope. One changes the slope distance, the other changes the horizontal reach.

**3D** Project input onto the permitted plane, normalize and use a stable fallback when the projected vector vanishes. Decide whether a carrier contributes its own movement.

**Verify** Compare rest, running start, reversal, a moving platform and a thin blocker just before the target. Measure from the launch position.

## 02 Steering

**Read** A curved path shows changing direction. The guide could be scripted or player controlled.

**Build** Turn the last valid heading toward input by at most `turnRate * dt` radians. Keep the heading on neutral input. Apply a positive scalar step along the updated direction. Decide how to handle an exact reversal. Fixed path length permits less forward reach. Start with a 90° turn over 0.25 s and measure clearance.

**2D** Use a signed angle in the movement plane. For a side view with horizontal-only movement, decide whether a reversal is a cancel or a new burst.

**3D** Construct camera-relative input from projected forward and right, then steer in the allowed plane. Retain a stable basis when looking straight down. Keep visual banking independent.

**Verify** Hold neutral, tap a right angle and reverse at mid-dash. Test both sides of an obstacle at two tick rates. Check total path length and endpoint separately.

## 05 Chained dashes

**Read** Two straight segments meet at a pause. A second dash requires its own launch decision.

**Build** Track charges, the earliest next launch and a press buffer with an expiry. On acceptance, consume a single press and one charge, snapshot the new direction and reset local time. Use an edge event for each press unless auto-repeat is requested. Try two uses, a 160 ms separation after the first burst and an 80 ms input buffer. These are independent settings.

**2D** Let the second press choose its own direction. Check that an animation flip cannot change a stored heading.

**3D** Sample camera-relative aim at the agreed instant, then hold it through any camera rotation unless steering is enabled.

**Verify** Hold the button, tap just before and after the buffer boundary and reverse on the second press. Rejected input must preserve the charge count. Check [pickup ordering](air.md#12-dash-reset).

## 06 Momentum carry

**Read** Track the center beyond the end marker until it rests. A trailing silhouette alone does not establish carry.

**Build** Specify entry preservation and exit velocity independently. For a proposed linear slowdown over H seconds, let G be extra travel. Set `v0 = 2G/H` and `s(t) = v0 * (t - t²/(2H))` for t clamped to [0,H]. Apply differences of s through collision. Example with G = 2.1 m and H = 0.5 s gives 8.4 m/s initially. Transfer velocity ownership once.

**2D** Keep the allowed ground component. Decide whether jumping transfers it and whether a reversal brakes immediately.

**3D** Carry the resolved tangent after contact. Reproject onto support as necessary. Apply platform velocity once, in the controller's reference frame.

**Verify** Record burst distance and full stopping distance. Check opposite input, a wall during glide, a moving support and a jump on the exit tick.
