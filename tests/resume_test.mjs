// Battle persistence: answer 3 cards, then reload / hide the page / kill and reopen it, and check the battle
// resumes on the same card with the same stars and health. Also: back gesture asks before leaving, "Pause for
// later" keeps the battle, and a just-typed setting survives an immediate reload.
// Usage: node tools/resume_test.mjs [--webkit]
import { chromium, webkit } from 'playwright';
import { startServer, stopServer } from './_app.mjs';
const engine = process.argv.includes('--webkit') ? webkit : chromium;
await startServer(5174);
const browser = await engine.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: 'allow' });
const errors = [];
async function open() {
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(e.message));
  await p.goto('http://localhost:5174/'); await p.waitForTimeout(400);
  return p;
}
const snap = p => p.evaluate(() => session && { ri: session.ri, ii: session.ii, stars: session.stars, hp: session.hp, view });
const same = (a, b) => a && b && a.ri === b.ri && a.ii === b.ii && a.stars === b.stars && a.hp === b.hp && a.view === 'card';
const resume = async p => { if (await p.$('[data-a=resume]')) await p.click('[data-a=resume]'); await p.waitForTimeout(300); };
const results = [], log = (ok, label, extra) => results.push(`${ok ? 'PASS' : 'FAIL'} ${label}${extra ? ': ' + extra : ''}`);

let page = await open();
await page.evaluate(() => { state.hero = 'wizard'; state.settings.next = 'reading'; save(); });
await page.click('[data-a=start]'); await page.click('[data-a=fight]'); await page.click('[data-a=go]');
for (let n = 0; n < 3; n++) {
  await page.waitForTimeout(150);
  const t = await page.evaluate(() => curItem().type);
  if (t === 'read') await page.click('[data-o=fluent]');
  else { const i = await page.evaluate(() => curItem().options.findIndex(o => o.correct)); await page.click(`[data-a=choose][data-i="${i}"]`); await page.waitForTimeout(1200); }
}
await page.waitForTimeout(300);
const before = await snap(page);

await page.reload(); await page.waitForTimeout(300); await resume(page);
let after = await snap(page); log(same(before, after), 'reload', JSON.stringify(after));

await page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide')); });
await page.reload(); await page.waitForTimeout(300); await resume(page);
after = await snap(page); log(same(before, after), 'page hidden, then reload', JSON.stringify(after));

await page.close(); page = await open(); await resume(page);
after = await snap(page); log(same(before, after), 'app killed and reopened', JSON.stringify(after));

await page.goBack(); await page.waitForTimeout(300);
const dlg = await page.evaluate(() => ({ dialog: !!document.querySelector('.overlay'), view, alive: !!session }));
log(dlg.dialog && dlg.alive && dlg.view === 'card', 'back gesture asks before leaving', JSON.stringify(dlg));

await page.click('.overlay button:has-text("Pause for later")'); await page.waitForTimeout(200);
const paused = await page.evaluate(() => ({ view, resume: !!document.querySelector('[data-a=resume]') }));
log(paused.view === 'home' && paused.resume, '"Pause for later" offers Keep going', JSON.stringify(paused));
await resume(page); after = await snap(page); log(same(before, after), 'resume after pause', JSON.stringify(after));

await page.evaluate(() => { view = 'parent'; parentTab = 'settings'; render(); });
await page.fill('#s-name', 'Test Kid'); await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
await page.reload(); await page.waitForTimeout(300);
const name = await page.evaluate(() => state.settings.name);
log(name === 'Test Kid', 'typed name survives an instant reload', JSON.stringify(name));

console.log(results.join('\n'));
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : 'no page errors');
if (errors.length || results.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
await browser.close(); stopServer();
