// Layered alpine backdrop. Everything is drawn locally at device resolution.
export function landscape(canvas, w, h, dpr) {
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const c = canvas.getContext('2d');
  c.scale(dpr, dpr);
  let seed = 3289;
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function poly(points, color) {
    c.fillStyle = color;
    c.beginPath();
    for (const p of points) c.lineTo(p[0], p[1]);
    c.closePath();
    c.fill();
  }
  function grad(top, bottom, a, b) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  const base = h * 0.545,
    f = Math.min(h, w * 0.68);
  c.fillStyle = grad(0, base, '#68c5f2', '#e6fcfa');
  c.fillRect(0, 0, w, h);
  const sx = w * 0.716,
    sy = h * 0.222,
    sr = f * 0.091;
  const halo = c.createRadialGradient(sx, sy, sr * 0.9, sx, sy, sr * 2.55);
  halo.addColorStop(0, '#fff6b98a');
  halo.addColorStop(1, '#fff3b000');
  c.fillStyle = halo;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#fff9ce';
  c.beginPath();
  c.arc(sx, sy, sr, 0, 7);
  c.fill();
  for (let i = 0; i < 11; i++) {
    const x = r() * w,
      y = h * (0.055 + r() * 0.275),
      sz = f * (0.06 + 0.13 * r());
    poly(
      [
        [-1, 0],
        [-0.66, -0.024],
        [-0.42, -0.062],
        [-0.33, -0.115],
        [-0.18, -0.105],
        [-0.05, -0.205],
        [0.04, -0.216],
        [0.17, -0.167],
        [0.26, -0.079],
        [0.5, -0.074],
        [0.71, -0.026],
        [1.01, 0],
      ].map(([a, b]) => [x + a * sz, y + b * sz]),
      '#ffffffa0',
    );
  }
  function peak(x, y, spread, tone, shadow, snow) {
    const dy = base - y;
    const pt = (a, b) => [x + spread * a, y + b * dy];
    poly(
      [
        pt(-1.4, 1),
        pt(-0.5, 0.42),
        pt(-0.33, 0.35),
        pt(0, 0),
        pt(0.35, 0.31),
        pt(0.48, 0.36),
        pt(1.3, 1),
      ],
      tone,
    );
    poly([pt(0, 0), pt(0.35, 0.31), pt(0.48, 0.36), pt(1.3, 1), pt(0.14, 1), pt(-0.1, 0.5)], shadow);
    poly([pt(-0.64, 0.571), pt(-0.32, 0.35), pt(-0.38, 0.61), pt(-0.75, 0.82)], shadow);
    poly(
      [
        pt(-0.5, 0.42),
        pt(-0.33, 0.35),
        pt(0, 0),
        pt(0.35, 0.31),
        pt(0.48, 0.36),
        pt(0.65, 0.51),
        pt(0.31, 0.37),
        pt(0.25, 0.43),
        pt(0.08, 0.25),
        pt(0.04, 0.37),
        pt(-0.08, 0.28),
        pt(-0.28, 0.49),
        pt(-0.25, 0.33),
      ],
      snow,
    );
    poly(
      [
        pt(0, 0),
        pt(0.35, 0.31),
        pt(0.48, 0.36),
        pt(0.65, 0.51),
        pt(0.31, 0.37),
        pt(0.25, 0.43),
        pt(0.08, 0.25),
        pt(0.04, 0.37),
        pt(-0.08, 0.28),
      ],
      '#d7ebf4',
    );
  }
  for (let i = -1; i < 11; i++)
    peak(w * (i * 0.117), base - f * (0.13 + r() * 0.16), f * 0.32, '#9dc6df', '#88b2d0', '#fcffff');
  for (const [x, ht, spread] of [
    [0, 0.28, 0.47],
    [0.16, 0.395, 0.49],
    [0.298, 0.245, 0.34],
    [0.435, 0.335, 0.41],
    [0.59, 0.202, 0.32],
    [0.87, 0.375, 0.41],
    [1.06, 0.24, 0.33],
  ])
    peak(w * x, base - ht * f, f * spread, '#81afc8', '#5384a6', '#f5fcff');
  for (let k = 0; k < 3; k++) {
    const color = ['#5e94aa', '#418999', '#307985'][k];
    const ridge = [[0, base + 4]];
    for (let i = 0; i <= 60; i++) {
      const x = (w * i) / 60,
        y = base - f * (0.12 - 0.036 * k + 0.042 * Math.sin(i * 0.22 + k * 1.55) + r() * 0.015);
      ridge.push([x, y]);
    }
    poly([...ridge, [w, base + 5]], color);
    for (let i = 0; i < 850; i++) {
      const q = r() * 59,
        j = Math.floor(q) + 1;
      const x = (q * w) / 60,
        y = ridge[j][1] + (ridge[j + 1][1] - ridge[j][1]) * (q % 1) + 2;
      const s = f * (0.009 + r() * 0.043) * (k + 2) * 0.3;
      poly(
        [
          [x - s * 0.25, y],
          [x, y - s],
          [x + s * 0.25, y],
        ],
        color,
      );
    }
  }
  c.fillStyle = grad(base, h, '#69d6d6', '#1381a2');
  c.fillRect(0, base, w, h);
  for (let i = 0; i < 310; i++) {
    const x = r() * w,
      y = base + r() * (h - base),
      len = f * (r() * 0.15 + 0.018);
    c.fillStyle = i % 3 ? '#e7ffff55' : '#157f9b42';
    c.fillRect(x, y, len, 0.8 + r() * 2);
  }
  function pine(x, y, size) {
    const col = r() < 0.5 ? '#155252' : '#164952';
    c.fillStyle = '#503f3a';
    c.fillRect(x - size * 0.035, y - size * 0.3, size * 0.07, size * 0.3);
    for (let i = 0; i < 3; i++) {
      const b = y - size * (0.13 + 0.205 * i),
        l = size * (0.27 - 0.045 * i),
        tip = y - size * (0.72 + 0.17 * i);
      poly(
        [
          [x - l, b],
          [x, tip],
          [x + l, b],
        ],
        col,
      );
      poly(
        [
          [x - l, b],
          [x, tip],
          [x + 0.035 * size, b],
        ],
        i === 2 ? '#41986b' : '#297a60',
      );
    }
  }
  for (const [x, y, s] of [
    [0.17, 0.572, 0.25],
    [0.82, 0.58, 0.21],
    [-0.035, 0.67, 0.36],
    [1.04, 0.685, 0.38],
  ]) {
    const X = x * w,
      Y = y * h,
      S = s * f;
    const pt = (a, b) => [X + a * S, Y + b * S];
    poly([pt(-1, 0), pt(-0.7, -0.18), pt(-0.15, -0.27), pt(0.5, -0.2), pt(1, 0)], '#39596a');
    poly(
      [
        pt(-1, 0),
        pt(-0.7, -0.18),
        pt(-0.15, -0.27),
        pt(0.5, -0.2),
        pt(0.87, -0.06),
        pt(0.52, -0.045),
        pt(0.31, -0.12),
        pt(-0.68, -0.1),
      ],
      '#82b868',
    );
    poly([pt(-0.68, -0.1), pt(-0.25, -0.09), pt(-0.12, 0), pt(-0.76, 0)], '#557585');
    for (let j = 0; j < 18; j++) {
      const a = r() * 1.47 - 0.72;
      pine(
        X + a * S,
        Y - S * (0.28 - 0.21 * Math.abs(a)),
        S * (0.2 + r() * 0.59) * (1 - 0.77 * Math.abs(a)),
      );
    }
    c.fillStyle = '#ecffff8c';
    c.fillRect(X - S, Y, S * 2, 2);
  }
  for (let j = 0; j < 5; j++) {
    const x = w * 0.48 + (r() - 0.5) * f * 0.26,
      y = h * 0.132 + r() * f * 0.06,
      l = f * (0.008 + r() * 0.011);
    poly(
      [
        [x - l, y],
        [x, y + l * 0.28],
        [x + l, y - l * 0.1],
        [x, y + l * 0.54],
      ],
      '#284e6b',
    );
  }
}
