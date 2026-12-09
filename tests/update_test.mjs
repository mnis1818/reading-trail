// App updates: when a new version takes over (the served sw.js changes), the page must not reload in the middle of a
// battle, must reload by itself once she's back on the home screen (with the paused battle kept), and must ask for
// a new version when the app comes back to the front. Usage: node tests/update_test.mjs
import fs from 'node:fs';
import { chromium } from 'playwright';
import { startServer, stopServer } from './_app.mjs';
const SW = 'dist/sw.js', original = fs.readFileSync(SW, 'utf8');
let bumps = 0;
const bump = () => fs.writeFileSync(SW, original + `\n// update test ${++bumps}\n`);
const restore = () => fs.writeFileSync(SW, original);
process.on('exit', restore);
const results = [], log = (ok, label, extra) => results.push(`${ok ? 'PASS' : 'FAIL'} ${label}${extra ? ': ' + extra : ''}`);
await startServer(5174);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: 'allow' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
try {
  await page.goto('http://localhost:5174/'); await page.waitForTimeout(400);
  await page.evaluate(() => { state.hero = 'wizard'; state.settings.next = 'math'; save(); });
  // first install: wait until the worker controls the page (precaching takes a while)
  const ctl = await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    for (let i = 0; i < 900; i++) { if (navigator.serviceWorker.controller) return true; await new Promise(r => setTimeout(r, 200)); }
    return false;
  });
  log(ctl && await page.evaluate(() => !updateWaiting), 'first install does not count as an update');
  log(await page.evaluate(() => /^[0-9a-f]{10}$/.test(APP_BUILD) && /^\d{4}-\d\d-\d\d$/.test(APP_BUILT)), 'version and build date are known', await page.evaluate(() => APP_BUILD + ' ' + APP_BUILT));
  log(await page.evaluate(() => SETTINGS_PANELS.map(f => f()).join('').includes('App version')), 'Grown-ups settings show the version');

  // a new version arrives in the middle of a battle: no reload
  await page.click('[data-a=start]'); await page.click('[data-a=fight]'); await page.click('[data-a=go]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { window.__same = 1; });
  bump();
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
  await page.waitForFunction(() => updateWaiting, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  const mid = await page.evaluate(() => ({ same: window.__same === 1, view, battle: !!session }));
  log(mid.same && mid.view === 'card' && mid.battle, 'no reload during a battle', JSON.stringify(mid));

  // "Pause for later" takes her home: the new version loads, and the paused battle is still there
  const loaded = page.waitForEvent('load', { timeout: 15000 });
  await page.evaluate(() => { flushNow(); session = null; view = 'home'; render(); });
  await loaded; await page.waitForTimeout(600);
  const home = await page.evaluate(() => ({ same: window.__same === 1, view, resume: !!document.querySelector('[data-a=resume]'), waiting: updateWaiting }));
  log(!home.same && home.view === 'home' && home.resume && !home.waiting, 'reloads on the home screen, paused battle kept', JSON.stringify(home));

  // the app comes back to the front with a newer version on the server: it checks, and (after the one-minute
  // guard) reloads by itself on the home screen
  await page.evaluate(() => { window.__same = 2; sessionStorage.removeItem('rt-update-reload'); });
  bump();
  const loaded2 = page.waitForEvent('load', { timeout: 60000 }).then(() => true, () => false);
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  const reloaded = await loaded2; await page.waitForTimeout(600);
  log(reloaded && await page.evaluate(() => window.__same === undefined && view === 'home'), 'coming back to the front finds and loads a new version');

  // no reload loop: nothing else happens for a few seconds
  await page.evaluate(() => { window.__same = 3; });
  await page.waitForTimeout(4000);
  log(await page.evaluate(() => window.__same === 3), 'no second reload');
} catch (e) {
  log(false, 'update test crashed', e.message.split('\n')[0]);
}
restore();
console.log(results.join('\n'));
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : 'no page errors');
if (results.some(r => r.startsWith('FAIL')) || errors.length) process.exitCode = 1;
await browser.close(); stopServer();
