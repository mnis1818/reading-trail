// Test helper: serves dist/ on a local port (service workers work on localhost) and opens the app in
// Chromium or WebKit (Safari's engine). Same openApp() shape as the reading-quest tools.
import { chromium, webkit } from 'playwright';
import { spawn } from 'node:child_process';
let server = null;
export async function startServer(port = 5174) {
  if (server) return server;
  server = spawn(process.execPath, ['scripts/serve.mjs', String(port)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise(r => server.stdout.once('data', r));
  process.on('exit', () => server && server.kill());
  return server;
}
export const stopServer = () => { if (server) { server.kill(); server = null; } };
export async function openApp({ engine = 'chromium', port = 5174, state = null, viewport = { width: 390, height: 800 }, colorScheme = 'light' } = {}) {
  await startServer(port);
  const browser = await (engine === 'webkit' ? webkit : chromium).launch();
  const ctx = await browser.newContext({ viewport, colorScheme, serviceWorkers: 'allow' });
  if (state) await ctx.addInitScript(s => { try { if (!localStorage.getItem('reading-trail-v1')) localStorage.setItem('reading-trail-v1', s); } catch (e) {} }, JSON.stringify(state));
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://localhost:${port}/`);
  await page.waitForTimeout(400);
  return { browser, ctx, page, errors, url: `http://localhost:${port}/` };
}
