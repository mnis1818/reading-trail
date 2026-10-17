// Renders the app icons from Sir Prickles' own SVG (prkSVG at the knight stage) on a parchment tile.
// Writes public/icons/icon-192.png, icon-512.png, maskable-512.png, apple-touch-icon.png (180).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const js = JSON.parse(fs.readFileSync('src/js/order.json', 'utf8')).map(f => fs.readFileSync(path.join('src/js', f), 'utf8')).join('');
const svgFn = js.slice(js.indexOf('function prkSVG('), js.indexOf('const prkBadge'));
fs.mkdirSync('public/icons', { recursive: true });
const browser = await chromium.launch(), page = await browser.newPage();
const prk = await page.evaluate(src => { const esc = s => s, prkStage = () => 1, prkName = () => 'Sir Prickles', prkLevel = () => 3; return eval('(' + src.replace('function prkSVG', 'function') + ')')(3, ['armor']); }, svgFn);
const tile = (size, pad, round) => `<div style="width:${size}px;height:${size}px;border-radius:${round}px;background:radial-gradient(circle at 50% 38%,#FBF5E4,#E6D9B8 70%,#CDBB8E);display:grid;place-items:center">
  <div style="width:${size - 2 * pad}px">${prk.replace('<svg ', '<svg style="width:100%;height:auto;display:block" ')}</div></div>`;
for (const [name, size, pad, round] of [['icon-512', 512, 70, 0], ['icon-192', 192, 26, 0], ['maskable-512', 512, 120, 0], ['apple-touch-icon', 180, 24, 0]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0">${tile(size, pad, round)}</body>`);
  await page.screenshot({ path: `public/icons/${name}.png`, omitBackground: true });
}
await browser.close(); console.log('icons written');
