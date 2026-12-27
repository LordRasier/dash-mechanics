import { studies, defaults, stage, simulate, manual, step, pilot, dt, clamp } from './sim.mjs';
import { renderer } from './view.mjs';
const $ = (s) => document.getElementById(s);
const icons = {
  play: 'M7 4L20 12 7 20Z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  next: 'M6 5l10 7-10 7zM19 5v14',
  prev: 'M18 5L8 12l10 7zM5 5v14',
  restart: 'M3 10a9 9 0 1 1 2 8 M3 4v6h6',
  tune: 'M3 6h5m5 0h8M3 12h11m5 0h2M3 18h3m5 0h10M8 4h5v4H8zM14 10h5v4h-5zM6 16h5v4H6z',
  stack: 'M12 3L2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5',
  spark: 'M10 3l2.3 6.7L19 12l-6.7 2.3L10 21l-2.3-6.7L1 12l6.7-2.3zM19 2v6m-3-3h6',
  path: 'M3 19a2 2 0 1 1 4 0a2 2 0 1 1-4 0M17 5a2 2 0 1 1 4 0a2 2 0 1 1-4 0M8 19h8a4 4 0 0 0 0-8H8a3 3 0 0 1 0-6h7',
  loop: 'M20 9a8 8 0 0 0-14-3L3 9m0-6v6h6m-5 6a8 8 0 0 0 14 3l3-3m0 6v-6h-6',
  caret: 'M5 15l7-7 7 7',
  close: 'M5 5l14 14M19 5L5 19',
};
function icon(el, id) {
  el.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    icons[id] +
    '" ' +
    (['pause', 'play'].includes(id) ? 'fill="currentColor"' : '') +
    '/></svg>';
}
document.querySelectorAll('[data-icon]').forEach((e) => icon(e, e.dataset.icon));
let render;
try {
  render = renderer($('world'), $('sky'), $('hudtags'));
} catch (e) {
  document.querySelector('main').hidden = true;
  $('fail').hidden = false;
  $('fail').textContent =
    'This lab needs WebGL 2. Enable hardware acceleration and reopen it in Chrome or Edge.';
  throw e;
}
const opt = { side: false, fx: true, path: true };
let cfg = { ...defaults },
  trial,
  state,
  auto = true,
  paused = false,
  scale = 0.5,
  bank = 0,
  stamp = 0,
  dirty = true,
  finished = 0;
const held = new Set(),
  presses = new Set();
const dialogOpen = () => $('catalog').open || $('settings').open;
function label(el, txt) {
  if (el.textContent !== txt) el.textContent = txt;
}
function wipe() {
  held.clear();
  presses.clear();
  document.querySelectorAll('.down').forEach((b) => b.classList.remove('down'));
}
function pause(flag) {
  paused = flag;
  const button = $('pause');
  icon(button, flag ? 'play' : 'pause');
  button.setAttribute('aria-label', flag ? 'Resume' : 'Pause');
  button.title = (flag ? 'Resume' : 'Pause') + ' (P)';
  bank = 0;
  dirty = true;
}
function display() {
  const s = state;
  render(s, opt);
  const sec = s.tick * 0.005,
    ms = s.tick * 5;
  const launch = trial.recharge || trial.id === 10 ? 560 : 400;
  const delta = ms - launch;
  label($('delta'), delta < 0 ? 'Launch in ' + -delta + ' ms' : 'From launch +' + delta + ' ms');
  label($('distanceNow'), s.travel.toFixed(1));
  label($('speedNow'), s.speed.toFixed(1));
  label($('clock'), sec.toFixed(2) + 's');
  label($('total'), (trial.length / 1000).toFixed(2) + 's');
  $('seek').value = Math.min(ms, trial.length);
  $('seek').style.setProperty('--pct', Math.min(100, (100 * ms) / trial.length) + '%');
  label($('status'), paused ? 'Paused' : auto ? 'Auto demo' : 'Manual');
  const charge = s.charges + '-' + trial.chain;
  if ($('bars').dataset.charge !== charge) {
    $('bars').dataset.charge = charge;
    $('bars').innerHTML = Array.from(
      { length: trial.chain ? 2 : 1 },
      (_, i) => '<i class="cell ' + (i < s.charges ? 'on' : '') + '"></i>',
    ).join('');
  }
  label(
    $('state'),
    s.failed
      ? 'Missed'
      : s.success
        ? 'Clear'
        : s.phase
          ? 'Phasing'
          : s.contact === 'slide'
            ? 'Sliding'
            : s.active
              ? 'Dashing'
              : s.picked && s.charges
                ? 'Refilled'
                : s.glide > 0
                  ? 'Coasting'
                  : s.cool > 0.001
                    ? 'Recovery'
                    : s.charges
                      ? 'Ready'
                      : 'Empty',
  );
  if (!auto && trial.recharge) {
    const cue = s.failed
      ? 'Jump first and aim for the crystal.'
      : s.success
        ? 'Both bursts complete.'
        : s.dashes === 2
          ? 'Landing…'
          : s.picked
            ? 'Dash again now!'
            : s.active
              ? 'Cross the crystal to recharge.'
              : s.ground
                ? 'Jump from the green circle.'
                : s.y > 0.75
                  ? 'Dash now!'
                  : 'Rise to the height of the crystal.';
    label($('hint'), cue);
  }
  const result = s.failed ? 'miss' : s.success ? 'success' : 'run';
  document.body.dataset.result = result;
  $('feedback').hidden = auto || result === 'run';
  if (!$('feedback').hidden) {
    label($('feedback').firstChild, s.failed ? 'Try again' : 'Course clear');
    label($('feedback').lastChild, 'R or restart to retry');
  }
  dirty = false;
}
function refresh() {
  $('playtext').textContent = auto ? 'Play course' : 'Auto demo';
  icon($('play').firstChild, auto ? 'play' : 'loop');
  $('manual').hidden = auto;
  $('guide').hidden = !auto;
  document.querySelectorAll('.steer').forEach((b) => (b.hidden = ![2, 5].includes(trial.id)));
  const canJump = [0, 10, 11, 12].includes(trial.id);
  document.querySelector('[data-key="jump"]').hidden = !canJump;
  $('title').textContent = studies[trial.id].title;
  $('hint').textContent =
    !auto && trial.id === 5
      ? 'Dash twice. Use ↑ or ↓ to choose the next direction.'
      : studies[trial.id].hint;
  for (const key of ['fx', 'path']) $(key).setAttribute('aria-pressed', opt[key]);
  $('three').setAttribute('aria-pressed', !opt.side);
  $('side').setAttribute('aria-pressed', opt.side);
  for (const b of document.querySelectorAll('[data-study]'))
    b.setAttribute('aria-pressed', +b.dataset.study === trial.id);
  $('prev').disabled = $('next').disabled = $('seek').disabled = !auto;
  $('seek').style.opacity = auto ? '1' : '.35';
  $('prev').style.opacity = $('next').style.opacity = auto ? '1' : '.28';
  $('rate').textContent = scale + '×';
  dirty = true;
}
function begin(id = trial.id) {
  wipe();
  trial = stage(id, cfg);
  state = manual(trial);
  $('seek').max = trial.length;
  finished = 0;
  pause(false);
  refresh();
  display();
}
function seek(ms) {
  if (!auto) return;
  pause(true);
  state = simulate(trial, clamp(ms, 0, trial.length));
  display();
}
function startManual() {
  if (auto) {
    auto = false;
    begin();
  } else if (state.failed || state.success) begin();
}
function action(name, down) {
  if (!down) {
    held.delete(name);
    return;
  }
  if (dialogOpen() || held.has(name)) return;
  if (name === 'jump' && ![0, 10, 11, 12].includes(trial.id)) return;
  startManual();
  if (paused) pause(false);
  held.add(name);
  presses.add(name);
}
function input() {
  const out = {
    move: +held.has('right') - held.has('left'),
    steer: +held.has('down') - held.has('up'),
    dash: presses.has('dash'),
    jump: presses.has('jump'),
  };
  presses.clear();
  return out;
}
function changeStudy(i) {
  auto = true;
  opt.side = [10, 11, 12, 13, 14, 15].includes(i);
  if (i === 16) opt.side = false;
  begin(i);
  $('catalog').close();
}
const groups = [
  ['Playground', [0, 16]],
  ['Speed profiles', [7, 8, 9]],
  ['Air control', [10, 11, 12]],
  ['Movement', [1, 2, 3, 4, 5, 6]],
  ['Visual effects', [13, 14, 15]],
];
for (const items of [groups.slice(0, 3), groups.slice(3)]) {
  const col = document.createElement('section');
  for (const [name, ids] of items) {
    const h = document.createElement('div');
    h.className = 'category';
    h.textContent = name;
    col.append(h);
    for (const i of ids) {
      const b = document.createElement('button');
      b.dataset.study = i;
      b.innerHTML =
        '<b>' +
        (i === 0 ? '◆' : i === 16 ? '⇉' : ('0' + i).slice(-2)) +
        '</b><span>' +
        studies[i].title +
        '</span>';
      b.onclick = () => changeStudy(i);
      col.append(b);
    }
  }
  $('groups').append(col);
}
const params = [
  ['distance', 'Burst distance', 4, 8, 0.5, ' m'],
  ['duration', 'Burst duration', 160, 680, 20, ' ms'],
  ['power', 'Curve strength', 1.25, 3.5, 0.25, ''],
  ['carry', 'Extra glide distance', 0, 60, 5, '%'],
  ['trail', 'Trail lifetime', 100, 600, 20, ' ms'],
];
function syncParams() {
  for (const [name, txt, min, max, step, unit] of params) {
    $(name).value = cfg[name];
    $(name).style.setProperty('--pct', (100 * (cfg[name] - min)) / (max - min) + '%');
    $(name + 'Value').textContent = cfg[name] + unit;
  }
}
for (const [name, txt, min, max, step, unit] of params) {
  const l = document.createElement('label');
  l.innerHTML =
    '<span class="line">' +
    txt +
    '<output id="' +
    name +
    'Value"></output></span><input type="range" id="' +
    name +
    '" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" aria-label="' +
    txt +
    '">';
  $('params').append(l);
  $(name).oninput = () => {
    cfg[name] = +$(name).value;
    syncParams();
    begin();
  };
}
syncParams();
$('defaults').onclick = () => {
  cfg = { ...defaults };
  syncParams();
  begin();
};
function openDialog(el) {
  wipe();
  el.showModal();
}
$('picker').onclick = () => openDialog($('catalog'));
$('tune').onclick = () => openDialog($('settings'));
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('[data-close]').onclick = () => d.close();
  d.onclick = (e) => {
    if (
      e.target === d &&
      (e.offsetX < 0 || e.offsetY < 0 || e.offsetX > d.clientWidth || e.offsetY > d.clientHeight)
    )
      d.close();
  };
  d.onclose = () => {
    stamp = performance.now();
    dirty = true;
  };
}
$('play').onclick = () => {
  auto = !auto;
  begin();
};
$('restart').onclick = () => begin();
$('pause').onclick = () => pause(!paused);
$('prev').onclick = () => seek(state.tick * 5 - 20);
$('next').onclick = () => seek(state.tick * 5 + 20);
$('seek').oninput = (e) => seek(+e.target.value);
$('rate').onclick = () => {
  scale = scale === 1 ? 0.25 : scale === 0.25 ? 0.5 : 1;
  refresh();
};
for (const name of ['side', 'three', 'fx', 'path']) {
  $(name).onclick = () => {
    if (name === 'side' || name === 'three') opt.side = name === 'side';
    else opt[name] = !opt[name];
    refresh();
  };
}
const keys = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  KeyW: 'jump',
  ArrowUp: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'dash',
};
const commands = {
  KeyE: 'fx',
  KeyG: 'path',
  KeyT: 'tune',
  KeyP: 'pause',
  KeyR: 'restart',
  Comma: 'prev',
  Period: 'next',
  Digit2: 'side',
  Digit3: 'three',
};
function mapped(code) {
  return code === 'ArrowUp' && ![2, 5].includes(trial.id) ? 'jump' : keys[code];
}
window.addEventListener('keydown', (e) => {
  if (dialogOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.tagName === 'INPUT' && e.code.startsWith('Arrow')) return;
  const name = mapped(e.code),
    cmd = commands[e.code];
  if (!name && !cmd) return;
  e.preventDefault();
  if (e.repeat) return;
  if (cmd) {
    $(cmd).click();
    return;
  }
  action(name, true);
  document.querySelector('[data-key="' + name + '"]')?.classList.add('down');
});
window.addEventListener('keyup', (e) => {
  const name = mapped(e.code);
  if (name) {
    action(name, false);
    document.querySelector('[data-key="' + name + '"]')?.classList.remove('down');
  }
});
window.addEventListener('blur', () => {
  wipe();
  if (!auto) pause(true);
});
for (const b of document.querySelectorAll('[data-key]')) {
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    action(b.dataset.key, true);
    b.classList.add('down');
  };
  b.onpointerup =
    b.onpointercancel =
    b.onlostpointercapture =
      () => {
        action(b.dataset.key, false);
        b.classList.remove('down');
      };
  b.onclick = (e) => {
    if (e.detail === 0) {
      action(b.dataset.key, true);
      action(b.dataset.key, false);
    }
  };
}
window.addEventListener('resize', () => (dirty = true));
function loop(now) {
  const elapsed = Math.min(0.1, Math.max(0, (now - stamp) / 1000));
  stamp = now;
  if (!paused && !dialogOpen() && !document.hidden) {
    bank += elapsed * scale;
    while (bank >= dt) {
      bank -= dt;
      if (auto && state.tick * 5 >= trial.length) state = manual(trial);
      if (!auto && (state.failed || state.success)) {
        if (++finished > 95) break;
      }
      step(state, auto ? pilot(state) : input());
      dirty = true;
    }
    if (finished > 95) bank = 0;
  }
  if (dirty) display();
  requestAnimationFrame(loop);
}
begin(4);
state = simulate(trial, 730);
if (matchMedia('(prefers-reduced-motion: reduce)').matches) pause(true);
display();
document.body.dataset.ready = 'true';
requestAnimationFrame(loop);
