// Renders every hero type and Sir Prickles' stages with lots of gear, for a visual check (tools/shots/dolls-*.png).
import { openApp, stopServer } from './_app.mjs';
for (const scheme of ['light', 'dark']) {
  const { browser, page, errors } = await openApp({ port: 5180, colorScheme: scheme, viewport: { width: 390, height: 900 } });
  await page.evaluate(() => {
    state.hero = 'wizard'; state.gear = GEAR.map(g => g.id); state.questNum = 3;
    const heroes = HEROES.map((h, i) => {
      const sets = [[], ['owlhat','travrobe','batcloak','bouncy','glowamu','ruby'], ['starhat','moonrobe','sunclk','runboots','keyamu','amethyst'], ['dfcrown','deeprobe','sunclk','runboots','heartamu','dfshard'], ['dfcrown','deeprobe','batcloak','bouncy','heartamu','diamond']];
      return `<div style="display:flex;gap:4px;align-items:flex-end">${sets.map((s, r) => `<span class="herodoll mid">${heroSVG(h, s, r*2)}</span>`).join('')}</div>`;
    }).join('');
    const prk = [1, 3, 6, 10, 13, 17, 22, 30].map((l, i) => `<span class="prk mid${l>=17?' radiant':''}">${prkSVG(l, i%2 ? ['knhelm','armor','sword','acorn','redcape','medal'] : i>5 ? ['starsteel','sunblade','mirror','starcape','medal'] : [])}</span>`).join('');
    app.innerHTML = `<div style="display:flex;flex-direction:column;gap:6px">${heroes}<div style="display:flex;flex-wrap:wrap;gap:8px">${prk}</div></div>`;
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `tools/shots/dolls-${scheme}.png`, fullPage: true });
  console.log(scheme, errors);
  await browser.close();
}
stopServer();
