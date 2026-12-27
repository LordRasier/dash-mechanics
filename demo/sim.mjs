export const dt = 0.005;
export const defaults = { distance: 6, duration: 460, power: 2.25, carry: 35, trail: 300 };
export const studies = [
  ['Alpine crossing', 'Jump, dash through the crystal, then dash again to reach the ring.'],
  ['Fixed distance', 'From a standstill or a run, one burst covers the same distance.'],
  ['Steering', 'Hold up or down during the dash to curve around the barrier.'],
  ['Phasing', 'Walk into the red barrier to stop. Dash to pass through it.'],
  ['Wall sliding', 'Dash diagonally into the wall. The remaining motion follows its edge.'],
  ['Chained dashes', 'Dash twice. The second burst cuts back toward the finish.'],
  ['Momentum carry', 'Watch how far the cube glides beyond the dashed line.'],
  ['Constant speed', 'Travel in equal steps from launch to arrival.'],
  ['Fast start', 'Clear the start quickly, then ease into the finish.'],
  ['Fast finish', 'Build speed through the run and stop sharply at the ring.'],
  ['Air dash', 'Jump first. Dash near the apex to pause your fall.'],
  ['Dash jump', 'Dash first, then jump as the cube approaches the edge.'],
  ['Dash reset', 'Jump, dash to the crystal and spend the restored charge in midair.'],
  ['Stretch', 'The body lengthens during the burst. Its contact shape stays fixed.'],
  ['Afterimages', 'Fading copies keep each past pose anchored to the track.'],
  ['Dust trails', 'Surface motion scatters dust. The trail dissipates after landing.'],
  ['Speed comparison', 'Three paths share the same distance and duration. Compare the midpoint.'],
].map(([title, hint], id) => ({ id, title, hint }));
export const clamp = (x, l, h) => Math.max(l, Math.min(x, h));
export function progress(i, t, p = 2.25) {
  t = clamp(t, 0, 1);
  return i === 1 ? 1 - (1 - t) ** p : i === 2 ? t ** p : t;
}
const steerAngle = (t) => 1.045 * Math.cos(Math.PI * t);
function steerEnd(d) {
  let s = 0;
  for (let j = 0; j < 400; j++) s += (Math.cos(steerAngle((j + 0.5) / 400)) * d) / 400;
  return s;
}
export function stage(id, settings = {}) {
  const cfg = { ...defaults, ...settings },
    d = cfg.distance,
    T = cfg.duration / 1000;
  const recharge = id === 0 || id === 12,
    chain = id === 5;
  let end = recharge
    ? d * 2
    : chain
      ? d * 2 * Math.cos(0.49)
      : id === 2
        ? steerEnd(d)
        : id === 4
          ? d * Math.cos(0.72)
          : id === 6
            ? d * (1 + cfg.carry / 100)
            : id === 11
              ? d * 0.32 + Math.min(9, (0.68 * d) / T) * 0.72
              : d;
  const z0 = id === 4 ? d * 0.15 : chain ? d * Math.sin(0.49) * 0.5 : 0;
  const z1 = id === 4 ? -d * 0.2 : z0;
  const gap = recharge || [10, 11].includes(id);
  const ledge = id === 11 ? d * 0.37 : end * 0.216;
  const landing = end - Math.min(2, end * 0.22);
  const length = Math.ceil((recharge || chain ? 2 * T + 1.95 : Math.max(2, T + 1.68)) * 50) * 20;
  return {
    id,
    cfg,
    d,
    T,
    end,
    z0,
    z1,
    gap,
    ledge,
    landing,
    recharge,
    chain,
    length,
    curve: id === 8 ? 1 : id === 9 ? 2 : 0,
  };
}
function sample(s) {
  return {
    x: s.x,
    y: s.y,
    z: s.z,
    t: s.time,
    contact: s.contact,
    burst: s.dashes,
    dashing: s.active,
    face: s.face,
    ground: s.ground,
  };
}
export function manual(a) {
  const s = {
    a,
    time: 0,
    tick: 0,
    x: 0,
    y: 0,
    z: a.z0,
    vy: 0,
    vx: 0,
    face: 1,
    ground: true,
    active: false,
    phase: false,
    charges: a.chain ? 2 : 1,
    speed: 0,
    travel: 0,
    progress: 0,
    dashes: 0,
    cool: 0,
    grace: 0.09,
    contact: '',
    picked: false,
    failed: false,
    success: false,
    age: 0,
    buffer: 0,
    jumpBuffer: 0,
    path: [],
    glide: 0,
    heading: 0,
  };
  if (a.id === 16) s.racers = [0, 1, 2].map((curve) => manual({ ...a, id: 7 + curve, curve }));
  s.path.push(sample(s));
  return s;
}
function dash(s, input) {
  s.dashes++;
  s.charges--;
  s.active = true;
  s.age = 0;
  s.vx = s.vy = s.glide = 0;
  s.buffer = 0;
  s.dir = s.face;
  s.progress = 0;
  s.phase = false;
  s.takeoff = s.ground;
  s.heading = s.a.id === 4 ? -0.72 : s.a.chain ? 0.49 * (input.steer || (s.charges === 1 ? -1 : 1)) : 0;
  if (s.a.id === 2) s.heading = input.guide ? steerAngle(0) : 1.04 * (input.steer || 0);
}
function supports(a, x) {
  return !a.gap || x <= a.ledge || x >= a.landing;
}
export function step(s, input = {}) {
  if (s.failed) return;
  const a = s.a,
    { id, d, T } = a;
  if (s.racers) {
    for (const r of s.racers) step(r, input);
    const racers = s.racers;
    Object.assign(s, racers[0], { a, racers });
    s.success = racers.every((p) => p.success);
    return;
  }
  s.tick++;
  s.time = s.tick * dt;
  s.contact = '';
  s.cool = Math.max(0, s.cool - dt);
  if (input.jump) s.jumpBuffer = 0.11;
  if (input.dash) s.buffer = 0.115;
  if (!s.active && input.move) s.face = Math.sign(input.move);
  if (s.buffer > 0 && !s.active && s.charges && s.cool <= 1e-6 && s.y > -0.35) dash(s, input);
  if (s.jumpBuffer > 0 && s.grace > 0 && (!s.active || id === 11)) {
    if (s.active) {
      s.active = false;
      s.vx = s.dir * Math.min(9, (0.68 * d) / T);
      s.cool = 0.12;
    }
    s.jumpBuffer = s.grace = 0;
    s.vy = 7.2;
    s.ground = false;
  }
  s.buffer = Math.max(0, s.buffer - dt);
  s.jumpBuffer = Math.max(0, s.jumpBuffer - dt);
  let dx = 0,
    dz = 0,
    dy = 0;
  if (s.active) {
    const past = s.progress;
    s.age += dt;
    s.progress = clamp(s.age / T, 0, 1);
    const amount =
      d * (progress(a.curve, s.progress, a.cfg.power) - progress(a.curve, past, a.cfg.power));
    if (id === 2) {
      const target = input.guide ? steerAngle((s.progress + past) / 2) : (input.steer || 0) * 1.04;
      s.heading += clamp(target - s.heading, (-7 * dt) / T, (7 * dt) / T);
    }
    dx = amount * Math.cos(s.heading) * s.dir;
    dz = amount * Math.sin(s.heading);
    if (id === 4 && s.z + dz < a.z1) {
      dz = a.z1 - s.z;
      s.contact = 'slide';
    }
    if (s.age >= T - 1e-8) {
      s.active = s.phase = false;
      s.cool = 0.1;
      if (id === 6) s.glide = 0.5;
    }
  } else {
    if (s.glide > 0) {
      const u = s.glide * 2;
      s.glide = Math.max(0, s.glide - dt);
      dx = ((s.dir * d * a.cfg.carry) / 100) * (u * u - 4 * s.glide * s.glide);
    } else dx = (s.vx || (input.move || 0) * 3.5) * dt;
    if (!s.ground) {
      dy = s.vy * dt - 10 * dt * dt;
      s.vy -= 20 * dt;
    }
    if (id === 2) dz = (input.steer || 0) * 3.5 * dt;
  }
  const prev = s.x;
  const limit = Math.max(a.end, d) + 1.7;
  s.x = clamp(s.x + dx, -1.6, limit);
  s.z = clamp(s.z + dz, -2.5, 2.5);
  s.y += dy;
  if (id === 3) s.phase = s.active && Math.abs(s.x - a.end / 2) <= Math.max(0.94, d * 0.196);
  if ((id === 2 || id === 3) && !s.phase && s.y < 1.25 && Math.abs(s.z) < 0.83) {
    const center = a.end / 2,
      w = 0.86;
    if (Math.abs(s.x - center) < w) {
      s.x = prev < center ? center - w : center + w;
      s.contact = 'blocked';
      s.active = false;
    }
  }
  if (a.recharge && !s.picked && s.dashes && Math.abs(s.x - d) < 0.52 && Math.abs(s.y - 1.28) < 0.95) {
    s.picked = true;
    s.pickTime = s.time;
    s.charges = 1;
  }
  const floor = supports(a, s.x);
  if (s.y <= 0 && s.y > -0.12 && s.vy <= 0 && floor) {
    const landed = !s.ground && s.vy < 0;
    s.ground = true;
    s.y = s.vy = s.vx = 0;
    s.grace = 0.09;
    if (landed) s.contact = 'land';
  } else {
    s.ground = false;
    s.grace = Math.max(0, s.grace - dt);
  }
  if (!s.active && s.ground && !a.chain && !a.recharge && s.cool <= 1e-6) s.charges = 1;
  if (s.y < -2.4) s.failed = true;
  if (
    s.dashes &&
    s.ground &&
    Math.abs(s.x - a.end) < 0.46 &&
    Math.abs(s.z - a.z1) < 0.68 &&
    (!a.recharge || s.picked) &&
    (!a.chain || s.dashes >= 2)
  ) {
    s.success = true;
  }
  const p = s.path.at(-1);
  const travel = Math.hypot(s.x - prev, s.z - p.z);
  s.travel += travel;
  s.speed = travel / dt;
  s.path.push(sample(s));
  if (s.path.length > 900) s.path.splice(0, 300);
}
export function pilot(s) {
  const { id, chain, recharge, T } = s.a,
    k = s.tick;
  const start = recharge || id === 10 ? 112 : 80;
  return {
    jump: (start === 112 && k === 40) || (id === 11 && k === 80 + Math.round((0.32 * T) / dt)),
    dash: k === start || ((recharge || chain) && k === start + Math.round((T + 0.16) / dt)),
    guide: true,
  };
}
export function simulate(a, ms) {
  const s = manual(a);
  for (let i = 0; i < Math.round(ms / 5); i++) step(s, pilot(s));
  return s;
}
// Tangent, wall normal and vertical scale, keyed from first contact to braking.
const slideKeys = [
  [0, 1.17, 0.78, 1.08],
  [0.1, 1.31, 0.69, 1.075],
  [0.29, 1.54, 0.78, 0.86],
  [0.42, 1.55, 0.83, 0.82],
  [0.68, 1.4, 0.88, 0.86],
  [0.91, 1.17, 0.965, 0.925],
  [1, 0.91, 1, 1.12],
];
const settleKeys = [
  [0, 0.91, 1, 1.12],
  [0.32, 0.97, 1, 1.04],
  [0.58, 1.025, 1, 0.98],
  [1, 1, 1, 1],
];
function sampleScale(keys, u) {
  const i = keys.findIndex((p) => p[0] >= u);
  if (i <= 0) return keys[i === 0 ? 0 : keys.length - 1].slice(1);
  const a = keys[i - 1],
    b = keys[i];
  const t = (u - a[0]) / (b[0] - a[0]);
  const blend = t * t * (3 - 2 * t);
  return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * blend);
}
function wallEffects(s, sparks) {
  const first = s.path.find((p) => p.burst === s.dashes && p.contact === 'slide');
  if (!first) return;
  const end = s.path.find((p) => p.t >= first.t && !p.dashing);
  // Attach each fleck to a past contact in world space. Scrubbing is deterministic.
  for (let i = s.path.length - 1; i >= 0 && s.time - s.path[i].t < 0.18; i--) {
    const p = s.path[i];
    const tick = Math.round((p.t - first.t) / dt);
    if (p.contact !== 'slide' || tick < 0 || tick % 4) continue;
    const age = (s.time - p.t) / 0.18;
    for (const j of [0, 1]) {
      const seed = ((tick / 4) * 3 + j * 2) % 7;
      sparks.push({
        x: p.x - p.face * (0.38 + age * (0.6 + seed * 0.12)),
        y: p.y + 0.41 + seed * 0.083 + 0.49 * Math.sin(Math.PI * age),
        z: p.z - 0.34 + age * 0.28,
        size: (1 - age) * (0.06 + seed * 0.009),
        angle: seed + age * 5,
      });
    }
  }
  if (end) return sampleScale(settleKeys, (s.time - end.t) / 0.14);
  const elapsed = s.time - first.t;
  return sampleScale(slideKeys, elapsed / Math.max(dt, elapsed + s.a.T - s.age));
}
export function pose(s, fx) {
  const { id, cfg } = s.a;
  const combined = id === 0,
    life = cfg.trail / 1000;
  const ghosts = [],
    dust = [],
    sparks = [];
  const gain = combined ? 0.48 : id === 13 ? 0.95 : (id >= 7 && id <= 9) || id >= 14 ? 0.09 : 0.18;
  let stretch = fx && s.active ? 1 + gain * Math.sin(Math.PI * s.progress) : 1;
  let height = 1 / Math.sqrt(stretch),
    depth = height,
    wallOffset = 0;
  if (fx && id === 4) {
    const slide = wallEffects(s, sparks);
    if (slide) {
      [stretch, depth, height] = slide;
      wallOffset = 0.405 * (depth - 1);
    }
  }
  if (fx && (combined || id === 14 || id === 15)) {
    let x = Infinity,
      z = 0;
    for (const p of s.path) {
      if (!p.dashing) continue;
      if (Math.hypot(x - p.x, z - p.z) < (id === 14 ? s.a.d / 12 : 0.28)) continue;
      x = p.x;
      z = p.z;
      const age = s.time - p.t;
      if (age > life) continue;
      const pt = { ...p, age, alpha: 1 - age / life };
      if ((combined || id === 14) && age > 0.035) ghosts.push(pt);
      if ((combined || id === 15) && p.ground) dust.push(pt);
    }
  }
  return {
    ghosts: ghosts.slice(-12),
    dust: dust.slice(-16),
    stretch,
    height,
    depth,
    wallOffset,
    sparks,
  };
}
