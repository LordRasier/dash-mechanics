import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { studies, stage, simulate, manual, step, progress, defaults, dt, pose } from '../../demo/sim.mjs';
const close = (a, b, k = 0.001) => assert.ok(Math.abs(a - b) < k, a + ' expected ' + b);
const run = (id, cfg = {}, ms = 3000) => simulate(stage(id, cfg), ms);
test('15 studies, a combined course and a synchronized race', () => {
  assert.equal(studies.length, 17);
  assert.equal(new Set(studies.map((s) => s.title)).size, 17);
  for (let id = 0; id < 17; id++) {
    const s = run(id);
    assert.ok(
      s.success,
      'target missed on ' + studies[id].title + ' at ' + s.x + ',' + s.y + ',' + s.z,
    );
    assert.ok(s.dashes >= 1);
  }
});
test('position models stay within one pixel of 24 observations on every curve', () => {
  const raw = JSON.parse(readFileSync(new URL('./observed.json', import.meta.url)));
  raw.forEach(([a, b, c], n) =>
    [a, b, c].forEach((pct, i) => close(progress(i, n / 23, 2.25) * 100, pct, 0.52)),
  );
});
test('fixed range and rate independence, including partial intervals', () => {
  for (const duration of [160, 300, 460, 660])
    for (const distance of [4, 6, 8]) {
      let cfg = { duration, distance };
      close(run(1, cfg).x, distance);
      close(run(1, cfg, 400 + duration / 2).x, distance / 2);
    }
});
test('same launch, equal time and different space across three lanes', () => {
  const a = run(16, {}, 540);
  assert.equal(a.racers.length, 3);
  assert.ok(a.racers[1].x > a.racers[0].x && a.racers[0].x > a.racers[2].x);
  run(16, {}, 860).racers.forEach((p) => close(p.x, 6));
});
test('steered route clears obstacle and wall redirects only remaining travel', () => {
  const s = run(2),
    w = run(4);
  assert.ok(s.path.some((p) => Math.abs(p.z) > 1.2));
  assert.ok(w.path.some((p) => p.contact === 'slide'));
  assert.ok(Math.abs(w.z) > 1);
  assert.ok(w.x < 6);
});
test('phasing clears the blocker and restores contact response on exit', () => {
  assert.ok(run(3, {}, 620).phase);
  assert.equal(run(3).phase, false);
  const s = manual(stage(3));
  for (let i = 0; i < 180; i++) step(s, { move: 1 });
  assert.ok(s.x < 2.3);
});
test('chain and refill are gated by separate presses', () => {
  assert.equal(run(5).dashes, 2);
  assert.equal(run(12).dashes, 2);
  assert.equal(run(12).picked, true);
  const s = manual(stage(0));
  step(s, { jump: true });
  for (let i = 1; i < 72; i++) step(s, {});
  step(s, { dash: true });
  for (let i = 0; i < 105; i++) step(s, {});
  assert.ok(s.picked && s.charges === 1 && s.dashes === 1);
  step(s, { dash: true });
  for (let i = 0; i < 200; i++) step(s, {});
  assert.ok(s.success);
});
test('carry travels beyond the marker then settles', () => {
  const s = run(6);
  assert.ok(s.x > 6.9 && s.speed < 0.01);
});
test('air dash suspends gravity and a dash jump keeps moving after takeoff', () => {
  close(run(10, {}, 625).y, run(10, {}, 720).y);
  const a = run(11, {}, 750),
    b = run(11, {}, 1000);
  assert.ok(a.y > 0 && b.y > 0 && b.x > a.x);
});
test('no visual treatment changes endpoints, trails fade and stretch settles', () => {
  for (const i of [13, 14, 15]) {
    const s = run(i, {}, 630);
    const p = pose(s, true);
    assert.equal(s.x, run(1, {}, 630).x);
    assert.ok(i === 13 ? p.stretch > 1.4 : i === 14 ? p.ghosts.length : p.dust.length);
    const clean = pose(s, false);
    assert.deepEqual([clean.stretch, clean.ghosts.length, clean.dust.length], [1, 0, 0]);
    const q = pose(run(i), true);
    assert.deepEqual([q.stretch, q.ghosts.length, q.dust.length], [1, 0, 0]);
  }
});
test('misses can be replayed and settings affect physics', () => {
  const s = manual(stage(0));
  for (let j = 0; j < 350; j++) step(s, { move: 1 });
  assert.ok(s.failed);
  assert.ok(!manual(stage(0)).failed);
  assert.equal(dt, 0.005);
  assert.ok(run(8, { power: 3 }, 590).x > run(8, { power: 1.5 }, 590).x);
});
test('auto pilot clears minimum and maximum tuning and every intermediate distance', () => {
  for (const id of [0, 2, 4, 5, 6, 10, 11, 12, 16])
    for (let d = 4; d <= 8; d += 0.5)
      for (const t of [160, 460, 680]) {
        const a = stage(id, { distance: d, duration: t });
        assert.ok(simulate(a, a.length).success, [id, d, t].join(','));
      }
});
test('chain direction may be overridden independently on each press', () => {
  const s = manual(stage(5));
  step(s, { dash: true, steer: 1 });
  for (let i = 0; i < 120; i++) step(s, {});
  assert.ok(s.z > s.a.z0 + 1);
  step(s, { dash: true, steer: -1 });
  assert.ok(s.heading < 0);
});
test('manual steering can pass the barrier in both directions', () => {
  for (const steer of [-1, 1]) {
    const a = stage(2),
      s = manual(a);
    for (let k = 0; k < 92; k++) step(s, { dash: k === 0, steer: k < 39 ? steer : -steer });
    assert.ok(s.x > a.end / 2 + 0.86);
  }
});
test('ghost samples stay anchored after their emission', () => {
  const a = stage(14);
  const first = pose(simulate(a, 740), true).ghosts;
  const later = pose(simulate(a, 750), true).ghosts;
  assert.ok(first.length > 4);
  for (const p of first.slice(2)) {
    assert.ok(later.some((g) => Math.abs(g.x - p.x) < 0.001));
  }
});
test('phasing surrounds the crossing and is over before the dash ends', () => {
  assert.equal(run(3, {}, 455).phase, false);
  assert.equal(run(3, {}, 630).phase, true);
  assert.equal(run(3, {}, 820).phase, false);
});
test('the race finishes when every runner is inside its gate', () => {
  assert.equal(run(16, {}, 835).success, false);
});
test('ordinary bursts lengthen a little and return to the resting pose', () => {
  const fx = pose(run(1, {}, 630), true);
  assert.ok(fx.stretch > 1.1 && fx.stretch < 1.3);
  close(fx.stretch * fx.depth * fx.height, 1);
  close(pose(run(1, {}, 1050), true).stretch, 1);
});
test('wall compression precedes tangent stretch without changing the contact plane', () => {
  for (const duration of [160, 460, 680]) {
    const at = (u) => run(4, { duration }, 400 + u * duration);
    const approach = pose(at(0.36), true);
    assert.ok(approach.stretch > 1 && !approach.sparks.length);
    const impact = pose(at(0.58), true);
    assert.ok(impact.depth < 0.8 && impact.height > 1);
    assert.ok(impact.sparks.length);
    const state = at(0.73);
    const snapshot = JSON.stringify(state);
    const slide = pose(state, true);
    assert.ok(slide.stretch > 1.45 && slide.stretch < 1.65 && slide.height < 0.9);
    for (const p of [impact, slide]) close(p.wallOffset - 0.405 * p.depth, -0.405);
    const off = pose(state, false);
    assert.deepEqual(
      [off.stretch, off.height, off.depth, off.wallOffset, off.sparks.length],
      [1, 1, 1, 0, 0],
    );
    assert.equal(JSON.stringify(state), snapshot);
    const still = pose(run(4, { duration }, 400 + duration + 250), true);
    assert.deepEqual(
      [still.stretch, still.height, still.depth, still.wallOffset, still.sparks.length],
      [1, 1, 1, 0, 0],
    );
  }
});
