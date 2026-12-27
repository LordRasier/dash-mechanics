import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { landscape } from './landscape.mjs';
import { pose, clamp } from './sim.mjs';
const ink = 0x172735,
  edge = 0x344858,
  white = 0xf5f9f1,
  lime = 0xd4ff3e,
  orange = 0xff691c,
  cyan = 0x22edff,
  red = 0xe64431;
const cube = new THREE.BoxGeometry(),
  bevel = new RoundedBoxGeometry(1, 1, 1, 2, 0.09);
const mats = new Map();
function paint(color, flat = false) {
  const key = color + ':' + flat;
  if (!mats.has(key))
    mats.set(
      key,
      flat ? new THREE.MeshBasicMaterial({ color }) : new THREE.MeshLambertMaterial({ color }),
    );
  return mats.get(key);
}
function mesh(root, geo, mat, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  root.add(o);
  return o;
}
function box(root, col, x, y, z, sx, sy, sz, flat = false, round = false) {
  const o = mesh(root, round ? bevel : cube, paint(col, flat), x, y, z);
  o.scale.set(sx, sy, sz);
  return o;
}
function group(root, x = 0, y = 0, z = 0) {
  const o = new THREE.Group();
  root.add(o);
  o.position.set(x, y, z);
  return o;
}
function ring(root, x, y, z, r, t, col) {
  return mesh(root, new THREE.TorusGeometry(r, t, 10, 48), paint(col, true), x, y, z);
}
function batch(root) {
  root.updateWorldMatrix(true, true);
  const all = new Map(),
    reverse = root.matrixWorld.clone().invert();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const mat = o.material,
      geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    geo.applyMatrix4(reverse.clone().multiply(o.matrixWorld));
    if (!all.has(mat)) all.set(mat, []);
    all.get(mat).push(geo);
  });
  root.clear();
  for (const [mat, geos] of all) mesh(root, mergeGeometries(geos), mat);
}
function platform(root, l, r, z, w, floating = false) {
  const mid = (l + r) / 2,
    L = r - l,
    front = z + w / 2;
  box(root, ink, mid, -0.43, z, L, 0.79, w);
  box(root, 0x526773, mid, -0.085, z, L + 0.035, 0.16, w + 0.045);
  box(root, 0x344958, mid, -0.027, z, L - 0.075, 0.06, w - 0.14);
  const n = Math.ceil(L / 1.65);
  for (let i = 0; i < n; i++) {
    const x = l + ((i + 0.5) * L) / n;
    box(root, 0x57717d, x, 0.005, z, L / n - 0.023, 0.01, w - 0.42);
    box(root, 0x2b404e, x, -0.435, front + 0.008, L / n - 0.045, 0.48, 0.025);
    box(root, 0x4a626d, x, -0.29, front + 0.025, L / n - 0.1, 0.025, 0.015);
    for (const side of [-1, 1]) {
      box(root, white, x, 0.015, z + side * (w / 2 - 0.23), L / n - 0.035, 0.018, 0.043, true);
      box(
        root,
        i % 3 === 0 ? orange : white,
        x,
        -0.095,
        z + side * (w / 2 + 0.02),
        L / n - 0.035,
        0.125,
        0.055,
        true,
      );
    }
    if (i % 2 === 0) {
      for (let b = 0; b < 3; b++)
        box(root, 0xb2c4c9, x + 0.22 * (b - 1), -0.47, front + 0.03, 0.105, 0.26, 0.025).rotation.z =
          -0.46;
    } else box(root, cyan, x, -0.46, front + 0.035, 0.47, 0.044, 0.02, true);
  }
  for (let x = l + 0.33; x < r - 0.2; x += 0.48)
    box(root, 0x93abb4, x, 0.018, z + 0.48, 0.24, 0.012, 0.028, true);
  for (const x of [l + 0.14, r - 0.14]) {
    box(root, 0xd4dedd, x, -0.42, front + 0.045, 0.18, 0.8, 0.12);
    box(root, orange, x, -0.34, front + 0.116, 0.19, 0.18, 0.024, true);
    if (!floating)
      for (const s of [-1, 1]) {
        box(root, ink, x + s * 0.04, -2.18, z + s * w * 0.24, 0.29, 2.9, 0.38);
        box(root, edge, x, -0.93, z + s * w * 0.24, 0.63, 0.34, 0.54);
        box(root, orange, x, -1.27, z + s * w * 0.24, 0.32, 0.15, 0.39, true);
      }
  }
  if (L > 2) {
    for (let j = 0; j < 3; j++)
      for (const a of [-1, 1]) {
        const arrow = box(
          root,
          lime,
          l + 0.5 + 0.29 * j,
          0.024,
          z + a * 0.14,
          0.085,
          0.017,
          0.35,
          true,
        );
        arrow.rotation.y = -a * 0.64;
      }
  }
}
function flag(root, x, z, sign = 1) {
  box(root, ink, x, 0.73, z, 0.045, 1.45, 0.045);
  box(root, white, x, 0.34, z, 0.05, 0.51, 0.05);
  box(root, orange, x, 1.3, z, 0.48, 0.47, 0.075, true);
  for (const a of [-1, 1])
    box(root, white, x + 0.027, 1.3 + a * 0.063, z + 0.043, 0.16, 0.043, 0.015, true).rotation.z =
      -a * 0.62;
  box(root, ink, x, 0.09, z, 0.21, 0.18, 0.23);
}
function robot(scene, colour) {
  const root = group(scene),
    body = group(root, 0, 0.418, 0);
  box(body, 0x15232f, 0, 0, 0, 0.84, 0.824, 0.81, false, true);
  box(body, 0x3a5061, 0, 0.046, 0.398, 0.694, 0.299, 0.05, false, true);
  box(body, 0x081521, 0, 0.04, 0.426, 0.618, 0.218, 0.02, true);
  for (const k of [-1, 1]) {
    box(body, colour, k * 0.165, 0.043, 0.443, 0.13, 0.079, 0.02, true);
    box(body, edge, k * 0.42, 0, 0, 0.036, 0.48, 0.49);
    box(body, colour, k * 0.445, 0.06, 0, 0.02, 0.073, 0.245, true);
  }
  box(body, 0x405667, 0, -0.263, 0.4, 0.54, 0.04, 0.022);
  for (let j = -1; j <= 1; j++)
    box(body, colour, j * 0.164, 0.416, 0, 0.098, 0.019, 0.4, true).rotation.y = 0.39;
  batch(body);
  body.children.forEach((m) => {
    m.material = m.material.clone();
    m.material.transparent = true;
  });
  const shadow = mesh(
    scene,
    new THREE.CircleGeometry(0.55, 32),
    new THREE.MeshBasicMaterial({
      color: 0x061726,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  return { root, body, shadow };
}
function clean(group) {
  group.traverse((o) => {
    if (o.geometry && o.geometry !== cube && o.geometry !== bevel) o.geometry.dispose();
  });
  group.clear();
}
const spectrum = [lime, 0xff8639, cyan],
  tracks = ['Constant', 'Fast start', 'Fast finish'];
export function renderer(canvas, sky, holder) {
  const gl = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  gl.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(),
    stage = group(scene);
  const hemi = new THREE.HemisphereLight(0xe3f6ff, 0xaac3ee, 2.02);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff6e1, 2.12);
  sun.position.set(3, 8, 4);
  scene.add(sun);
  const robots = spectrum.map((c) => robot(scene, c));
  const ghostMat = new THREE.MeshBasicMaterial({
    color: 0xaffff4,
    transparent: true,
    depthWrite: false,
  });
  const ghostPool = Array.from({ length: 12 }, () => mesh(scene, bevel, ghostMat.clone()));
  const sparkPool = Array.from({ length: 18 }, (_, i) =>
    mesh(scene, cube, paint(i % 2 ? orange : 0xffd44a, true)),
  );
  const grain = new THREE.DodecahedronGeometry(1, 0);
  const dustPool = Array.from({ length: 32 }, (_, i) =>
    mesh(
      scene,
      grain,
      new THREE.MeshBasicMaterial({
        color: i % 2 ? 0xfff0c6 : 0xffffff,
        transparent: true,
        depthWrite: false,
      }),
    ),
  );
  const pathMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 6, 5),
    paint(0xfffdc6, true),
    210,
  );
  pathMesh.frustumCulled = false;
  scene.add(pathMesh);
  let a,
    side,
    w,
    h,
    camera,
    gate,
    pickup,
    barrier,
    rings,
    labels = [],
    race;
  const tmp = new THREE.Object3D();
  function lane(i) {
    if (!race) return [0, 0];
    return side ? [2.38 * (1 - i), 0] : [0, (i - 1) * 2.6];
  }
  function tag() {
    const span = document.createElement('div');
    span.className = 'tag';
    holder.appendChild(span);
    labels.push(span);
  }
  function layout() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = w / h,
      pixel = Math.min(devicePixelRatio, 2);
    gl.setPixelRatio(pixel);
    gl.setSize(w, h, false);
    landscape(sky, w, h, pixel);
    const center = a.end * 0.5;
    const yaw = side ? 0 : 0.205,
      angle = side ? 0.035 : race ? 0.58 : [2, 4, 5].includes(a.id) ? 0.58 : 0.33;
    const width =
      Math.max(
        a.end + (race ? 6.6 : 5.4),
        11,
        (race ? (side ? 9.8 : 8.65) : [2, 4, 5].includes(a.id) ? 7.65 : 5.9) * ratio,
      ) * (ratio < 0.84 ? 1.03 : 1);
    const targetY = race ? 0.48 : 1.0;
    camera = new THREE.OrthographicCamera(
      -width / 2,
      width / 2,
      width / 2 / ratio,
      -width / 2 / ratio,
      0.1,
      160,
    );
    camera.position.set(
      center + 42 * Math.cos(angle) * Math.sin(yaw),
      targetY + 42 * Math.sin(angle),
      42 * Math.cos(angle) * Math.cos(yaw),
    );
    camera.lookAt(center, targetY, 0);
    camera.updateMatrixWorld();
  }
  function reset(st, flat) {
    a = st;
    side = flat;
    race = a.id === 16;
    clean(stage);
    holder.replaceChildren();
    labels = [];
    rings = [];
    pickup = null;
    barrier = null;
    const ground = group(stage);
    for (let i = 0; i < (race ? 3 : 1); i++) {
      const [y, z] = lane(i),
        laneRoot = group(ground, 0, y, z);
      const width = race ? 1.8 : [2, 4, 5].includes(a.id) ? 6.1 : 3.1;
      if (a.gap) {
        platform(laneRoot, -2.6, a.ledge, 0, width);
        platform(laneRoot, a.landing, a.end + 2.65, 0, width);
      } else platform(laneRoot, -2.6, a.end + 2.65, 0, width, race && side && i < 2);
      if (!race) {
        flag(laneRoot, -1.63, -width * 0.43);
        flag(laneRoot, a.end + 1.65, -width * 0.43);
      } else tag();
      const marker = ring(laneRoot, 0, 0.041, a.z0, 0.55, 0.036, spectrum[i]);
      marker.rotation.x = -Math.PI / 2;
      if (race) {
        for (let p = -0.76; p < 0.8; p += 0.32)
          box(laneRoot, white, a.end / 2, 0.035, p, 0.055, 0.02, 0.18, true);
      }
      if (a.id === 6)
        for (let p = -1.23; p < 1.25; p += 0.31)
          box(laneRoot, orange, a.d, 0.035, p, 0.08, 0.02, 0.19, true);
      gate = group(stage, a.end, y + 0.78, z + a.z1);
      gate.rotation.y = side ? 0.68 : -0.52;
      const radius = race ? 0.61 : 0.795;
      ring(gate, 0, 0, 0, radius, 0.11, ink);
      ring(gate, 0, 0, 0.062, radius, 0.092, race ? spectrum[i] : orange);
      ring(gate, 0, 0, 0.128, radius, 0.025, 0xfff5a4);
      rings.push(gate);
      if (!race) {
        const base = ring(laneRoot, a.end, 0.04, a.z1, 0.67, 0.038, orange);
        base.rotation.x = -Math.PI / 2;
      }
    }
    if (a.recharge) {
      pickup = group(stage, a.d, 1.7, 0);
      const crystal = mesh(pickup, new THREE.OctahedronGeometry(0.41), paint(0x00e6e9));
      crystal.scale.y = 1.31;
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(crystal.geometry),
        new THREE.LineBasicMaterial({ color: 0xecffff }),
      );
      wire.scale.y = 1.31;
      pickup.add(wire);
      ring(pickup, 0, 0, 0, 0.64, 0.03, 0xd9ffff);
      tag();
    }
    if (a.id === 2 || a.id === 3) {
      barrier = group(stage, a.end / 2, 0, 0);
      const panel = box(barrier, red, 0, 0.63, 0, 0.9, 1.24, 0.92, false, true);
      panel.material = panel.material.clone();
      panel.material.transparent = true;
      for (const j of [-1, 0, 1])
        box(barrier, white, j * 0.213, 0.73, 0.467, 0.09, 0.37, 0.025, true).rotation.z = -0.39;
      box(barrier, ink, 0, 1.23, 0, 0.93, 0.105, 0.96);
    }
    if (a.id === 4) {
      const l = a.end + 2.2,
        z = a.z1 - 0.545;
      box(ground, 0x56748b, a.end * 0.55, 0.69, z, l, 1.38, 0.24);
      box(ground, orange, a.end * 0.55, 1.39, z, l, 0.075, 0.26, true);
      for (let j = 0; j < l * 2; j++)
        box(ground, white, j * 0.5 - 0.52, 0.87, z + 0.129, 0.19, 0.38, 0.024, true).rotation.z = -0.57;
    }
    if (a.chain) {
      const turn = ring(ground, a.end * 0.5, 0.041, -a.z0, 0.52, 0.04, cyan);
      turn.rotation.x = -Math.PI / 2;
    }
    batch(ground);
    layout();
  }
  function position(el, x, y, z, html) {
    const p = new THREE.Vector3(x, y, z).project(camera);
    el.style.left = clamp(((p.x + 1) * w) / 2, 50, w - 50) + 'px';
    el.style.top = ((1 - p.y) * h) / 2 + 'px';
    if (el.innerHTML !== html) el.innerHTML = html;
  }
  function draw(s, opt) {
    if (s.a !== a || opt.side !== side) reset(s.a, opt.side);
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) layout();
    const parts = s.racers || [s],
      fx = pose(s, opt.fx);
    let dots = 0;
    robots.forEach(({ root, body, shadow }, i) => {
      root.visible = shadow.visible = !!parts[i];
      if (!parts[i]) return;
      const p = parts[i],
        [y, z] = lane(i),
        squash = opt.fx && s.contact === 'land' ? 0.88 : 1;
      const visual = race ? pose(p, opt.fx) : fx;
      root.position.set(p.x, p.y + y, p.z + z + visual.wallOffset);
      root.scale.set(visual.stretch, squash * visual.height, visual.depth);
      body.rotation.z =
        opt.fx && p.active && p.contact !== 'slide'
          ? -0.098 * p.face * Math.sin(Math.PI * p.progress)
          : 0;
      body.rotation.y = side || a.id === 4 ? 0 : 0.37 + 0.12 * p.face;
      body.children.forEach((m) => {
        m.material.opacity = p.phase ? 0.54 : 1;
      });
      shadow.visible = (!a.gap || p.x <= a.ledge || p.x >= a.landing) && p.y >= 0;
      shadow.position.set(p.x, y + 0.048, p.z + z);
      shadow.scale.setScalar(0.94 / (1 + 0.35 * p.y));
      const ring = rings[i];
      ring.children[1].material = paint(p.success ? lime : race ? spectrum[i] : orange, true);
      if (race) {
        const narrow = w < 610;
        position(
          labels[i],
          narrow ? -2 : -1.52,
          y + (narrow ? 0.9 : 0.44),
          z,
          '<i style="background:#' +
            spectrum[i].toString(16).padStart(6, '0') +
            '"></i>' +
            (narrow ? ['Linear', 'Start', 'Finish'][i] : tracks[i]) +
            ' ' +
            Math.round((p.x / a.end) * 100) +
            '%',
        );
      }
      if (opt.path) {
        let last;
        for (const b of p.path) {
          if (Math.abs(b.t * 50 - Math.round(b.t * 50)) > 1e-5) continue;
          if (last && Math.hypot(b.x - last.x, b.z - last.z, b.y - last.y) < 0.08) continue;
          if (dots >= 210) break;
          tmp.position.set(b.x, b.y + y + 0.4, b.z + z);
          tmp.scale.setScalar(0.046);
          tmp.updateMatrix();
          pathMesh.setMatrixAt(dots++, tmp.matrix);
          last = b;
        }
      }
    });
    pathMesh.count = dots;
    pathMesh.instanceMatrix.needsUpdate = true;
    if (barrier) {
      barrier.children[0].material.opacity = s.phase ? 0.22 : 1;
      barrier.children[0].material.depthWrite = !s.phase;
      barrier.children.slice(1, 4).forEach((m) => {
        m.visible = !s.phase;
      });
    }
    if (pickup) {
      pickup.visible = !s.picked;
      pickup.rotation.y = 0.36 * Math.sin(s.time * 3.8);
      pickup.position.y = 1.69 + Math.sin(s.time * 5) * 0.055;
      labels[0].hidden = s.picked;
      position(labels[0], a.d, 2.78, 0, '+1 DASH');
    }
    ghostPool.forEach((m, i) => {
      const b = fx.ghosts[i];
      m.visible = !!b;
      if (!b) return;
      m.position.set(b.x, b.y + 0.415, b.z);
      m.scale.set(0.8, 0.8, 0.8);
      m.rotation.y = side ? 0 : 0.49;
      m.material.opacity = 0.42 * b.alpha * b.alpha;
    });
    sparkPool.forEach((m, i) => {
      const spark = fx.sparks[i];
      m.visible = !!spark;
      if (!spark) return;
      const { x, y, z, size, angle } = spark;
      m.position.set(x, y, z);
      m.scale.set(size, 0.68 * size, 0.65 * size);
      m.rotation.set(angle * 0.76, angle * 0.52, angle);
    });
    dustPool.forEach((m, i) => {
      const b = fx.dust[Math.floor(i / 2)];
      m.visible = !!b;
      if (!b) return;
      const j = i % 2,
        age = b.age,
        seed = Math.sin(b.t * 175);
      m.position.set(
        b.x - age * 1.4 * b.face,
        0.065 + age * (0.75 + j + seed * 0.4),
        b.z + (j ? 0.36 : -0.2) + seed * 0.13,
      );
      m.material.opacity = 0.85 * b.alpha;
      m.scale.setScalar(0.047 + 0.079 * j + age * 0.25);
    });
    gl.render(scene, camera);
  }
  return draw;
}
