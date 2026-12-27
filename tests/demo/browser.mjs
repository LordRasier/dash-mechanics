import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const file = process.argv[2] || 'demo/index.html';
assert.ok(existsSync(file), 'Missing offline lab');
mkdirSync('test-results', { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--no-first-run'],
});
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 }, offline: true });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  p.on('request', (r) => {
    if (r.url().startsWith('http')) errors.push(r.url());
  });
  p.setDefaultTimeout(6000);
  await p.goto(pathToFileURL(resolve(file)).href);
  const hit = (id) => p.locator('#' + id).click();
  const shot = async (name) => {
    await p.waitForTimeout(120);
    await p.screenshot({ path: 'test-results/' + name + '.png' });
  };
  const seek = (ms) =>
    p.locator('#seek').evaluate((e, m) => {
      e.value = m;
      e.dispatchEvent(new Event('input'));
    }, ms);
  const select = async (i) => {
    await hit('picker');
    await p.locator('[data-study="' + i + '"]').click();
  };
  const value = (id) => p.locator('#' + id).textContent();
  await p.waitForSelector('body[data-ready]');
  assert.equal(await value('title'), 'Wall sliding');
  await select(0);
  await seek(910);
  await shot('crossing');
  const getFrame = async () => +(await p.locator('#seek').inputValue());
  await hit('next');
  assert.equal(await getFrame(), 930);
  await hit('prev');
  assert.equal(await getFrame(), 910);
  await hit('picker');
  await shot('catalog');
  assert.equal(await p.locator('[data-study]').count(), 17);
  await p.keyboard.press('Escape');
  for (let i = 1; i <= 16; i++) {
    await select(i);
    await seek(i === 10 || i === 12 ? 850 : 630);
    console.log(i, await value('title'));
    if (i === 4) {
      await seek(730);
      await shot('wall-tangent');
      const canvas = p.locator('#world');
      const on = await canvas.screenshot();
      await hit('fx');
      await shot('wall-off');
      assert.ok(!on.equals(await canvas.screenshot()), 'Wall effects must be visible on the canvas');
      assert.equal(await getFrame(), 730);
      await hit('fx');
      await seek(630);
    }
    if ([2, 3, 4, 5, 6, 11, 13, 14, 15, 16].includes(i)) await shot('study' + i);
  }
  await hit('tune');
  await p.locator('#duration').fill('300');
  await p.locator('#distance').fill('5');
  await shot('adjust');
  await p.keyboard.press('Escape');
  await seek(550);
  assert.match(await value('distanceNow'), /2\.5/);
  await hit('tune');
  await hit('defaults');
  await p.keyboard.press('Escape');
  await seek(630);
  assert.match(await value('distanceNow'), /3\.0/);
  await hit('side');
  await shot('race-side');
  await select(14);
  await seek(630);
  const pixels = () => p.locator('#stage').screenshot();
  const before = await pixels();
  await hit('fx');
  assert.notDeepEqual(before, await pixels());
  assert.equal(await getFrame(), 630);
  await hit('fx');
  await hit('three');
  await select(1);
  await hit('play');
  await p.keyboard.press('Space');
  await p.waitForFunction(() => document.body.dataset.result === 'success', null, { timeout: 5000 });
  await shot('win');
  await hit('restart');
  assert.equal(await p.locator('body').getAttribute('data-result'), 'run');
  await p.keyboard.down('ArrowRight');
  await p.waitForFunction(() => parseFloat(document.querySelector('#distanceNow').textContent) > 0);
  await p.keyboard.up('ArrowRight');
  await hit('play');
  await select(0);
  await seek(890);
  for (const [width, height] of [
    [390, 844],
    [320, 660],
    [820, 460],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await shot('viewport' + width);
    const bad = await p.evaluate(() =>
      Array.from(document.querySelectorAll('button,input'))
        .filter((b) => b.offsetWidth && b.getBoundingClientRect().right > innerWidth + 1)
        .map((b) => b.id),
    );
    assert.deepEqual(bad, []);
  }
  await p.setViewportSize({ width: 1366, height: 768 });
  await hit('play');
  await p.keyboard.press('w');
  await p.waitForFunction(() => parseFloat(document.querySelector('#clock').textContent) > 0.24);
  await p.keyboard.press('Space');
  await p.waitForFunction(() => document.querySelector('#state').textContent === 'Refilled');
  await p.keyboard.press('Space');
  await p.waitForFunction(() => document.body.dataset.result === 'success');
  await hit('play');
  await select(16);
  await seek(540);
  assert.match(await value('hudtags'), /Fast start 56%/i);
  assert.match(await value('hudtags'), /Fast finish 7%/i);
  assert.match(await value('delta'), /140 ms/);
  await p.setViewportSize({ width: 390, height: 844 });
  await shot('mobileRace');
  await p.setViewportSize({ width: 320, height: 660 });
  await select(0);
  await seek(880);
  await shot('narrow');
  assert.ok(
    await p.evaluate(
      () =>
        Math.abs(
          document.getElementById('picker').getBoundingClientRect().y -
            document.getElementById('play').getBoundingClientRect().y,
        ) < 6,
    ),
  );
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    offline: true,
  });
  await mobile.goto(pathToFileURL(resolve(file)).href);
  await mobile.locator('#picker').tap();
  await mobile.locator('[data-study="1"]').tap();
  await mobile.locator('#play').tap();
  await mobile.locator('[data-key="dash"]').tap();
  await mobile.waitForFunction(() => document.body.dataset.result === 'success');
  await mobile.close();
  assert.deepEqual(errors, []);
  console.log('Offline browser checks passed');
} finally {
  await browser.close();
}
