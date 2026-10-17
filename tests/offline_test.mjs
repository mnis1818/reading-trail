// Offline: load the app once (the service worker precaches everything), then cut the network and reload.
// The app must render, play recorded clips and keep its fonts. Usage: node tests/offline_test.mjs [--webkit]
import { openApp, stopServer } from './_app.mjs';
const engine = process.argv.includes('--webkit') ? 'webkit' : 'chromium';
const { browser, ctx, page, errors } = await openApp({ engine });
const total = await page.evaluate(async () => {
  await navigator.serviceWorker.ready;
  for (let i = 0; i < 600; i++) {   // wait for the precache to finish (up to 2 minutes)
    const keys = await caches.keys(); let n = 0;
    for (const k of keys) n += (await (await caches.open(k)).keys()).length;
    if (n >= 2900) return n;
    await new Promise(r => setTimeout(r, 200));
  }
  return -1;
});
if (engine === 'webkit') {
  // Playwright's WebKit on Windows can't navigate with setOffline while a service worker intercepts (internal
  // error), so check what the iPhone will rely on: the worker controls the page and the cache answers for the page,
  // the code and the audio. Real-device check: see README "iPhone checks".
  await page.reload(); await page.waitForTimeout(500);
  const w = await page.evaluate(async () => {
    const m = await (await fetch('audio/manifest.json')).json(), mp3 = Object.values(m)[0][0];
    return { controller: !!navigator.serviceWorker.controller,
      cached: ['index.html', 'app.js', 'audio/' + mp3, 'audio/manifest.json'].every(Boolean) && (await Promise.all(['index.html', 'app.js', 'audio/' + mp3, 'audio/manifest.json'].map(u => caches.match(u, {ignoreSearch: true})))).every(Boolean) };
  });
  const ok = total > 0 && w.controller && w.cached;
  console.log(`${ok ? 'PASS' : 'FAIL'} offline readiness (webkit): ${total} files cached; worker in control ${w.controller}; page, code and audio answered from cache ${w.cached}`);
  if (!ok || errors.length) process.exitCode = 1;
  await browser.close(); stopServer(); process.exit();
}
await ctx.setOffline(true);
await page.reload(); await page.waitForTimeout(800);
const r = await page.evaluate(async () => ({
  home: !!document.querySelector('[data-a=start],[data-a=resume]'),
  clip: !!(await getBuf(clipKey('Ready to read!'))) && !!(await getBuf(clipKey('cat'))) && !!(await getBuf(clipKey(V('p', PRK_RESCUE[0])))),
  font: document.fonts.check('20px Andika')
}));
const ok = total > 0 && r.home && r.clip && r.font;
console.log(`${ok ? 'PASS' : 'FAIL'} offline (${engine}): ${total} files cached; home ${r.home}, clips ${r.clip}, Andika ${r.font}`);
console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : 'no page errors');
if (!ok || errors.length) process.exitCode = 1;
await browser.close(); stopServer();
