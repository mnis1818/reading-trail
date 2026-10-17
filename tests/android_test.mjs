// Android: Chrome's own installability check (the same one that decides whether "Install app" appears) and the
// swipe/back/kill/reload checks on an emulated Pixel 7 (touch, Android Chrome user agent, mobile viewport).
import { chromium, devices } from 'playwright';
import { startServer, stopServer } from './_app.mjs';
await startServer(5174);
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'allow' });
const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
await page.goto('http://localhost:5174/');
await page.evaluate(() => navigator.serviceWorker.ready);
await page.reload(); await page.waitForTimeout(500);
const cdp = await ctx.newCDPSession(page);
const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
const { errors: manifestErrors, data } = await cdp.send('Page.getAppManifest');
const results = [], log = (ok, label, extra) => results.push(`${ok ? 'PASS' : 'FAIL'} ${label}${extra ? ': ' + extra : ''}`);
log(installabilityErrors.length === 0, 'Chrome says the app is installable', installabilityErrors.map(e => e.errorId).join(', ') || 'no installability errors');
log(manifestErrors.length === 0 && /"display": "standalone"/.test(data), 'manifest parses, standalone display', manifestErrors.map(e => e.message).join('; '));
// a battle survives Android's back gesture, a reload and the app being swiped away
await page.evaluate(() => { state.hero = 'wizard'; state.settings.next = 'reading'; save(); });
await page.tap('[data-a=start]'); await page.tap('[data-a=fight]'); await page.tap('[data-a=go]');
for (let n = 0; n < 3; n++) {
  await page.waitForTimeout(150);
  const t = await page.evaluate(() => curItem().type);
  if (t === 'read') await page.tap('[data-o=fluent]');
  else { const i = await page.evaluate(() => curItem().options.findIndex(o => o.correct)); await page.tap(`[data-a=choose][data-i="${i}"]`); await page.waitForTimeout(1200); }
}
await page.waitForTimeout(300);
const snap = () => page.evaluate(() => session && { ii: session.ii, stars: session.stars, hp: session.hp, view });
const before = await snap();
await page.goBack(); await page.waitForTimeout(300);
const dlg = await page.evaluate(() => ({ dialog: !!document.querySelector('.overlay'), alive: !!session, view }));
log(dlg.dialog && dlg.alive && dlg.view === 'card', 'Android back button asks before leaving the battle', JSON.stringify(dlg));
await page.evaluate(() => document.querySelector('.overlay')?.remove());
await page.close();
const p2 = await ctx.newPage(); p2.on('pageerror', e => errors.push(e.message));
await p2.goto('http://localhost:5174/'); await p2.waitForTimeout(400);
if (await p2.$('[data-a=resume]')) await p2.tap('[data-a=resume]');
await p2.waitForTimeout(300);
const after = await p2.evaluate(() => session && { ii: session.ii, stars: session.stars, hp: session.hp, view });
log(after && after.ii === before.ii && after.stars === before.stars && after.hp === before.hp, 'battle resumes after the app is swiped away', JSON.stringify(after));
const audio = await p2.evaluate(async () => !!(await getBuf(clipKey('Ready to read!'))));
log(audio, 'recorded voice decodes in Android Chrome');
const fits = await p2.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
log(fits, 'no sideways scrolling at Pixel 7 width');
console.log(results.join('\n')); console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : 'no page errors');
if (errors.length || results.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
await browser.close(); stopServer();
