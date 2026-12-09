// Builds dist/: joins src/js parts in order into one classic script (same global scope as the original
// single file, so behaviour is identical), copies styles, fonts, icons, manifest and audio, then generates
// a Workbox service worker that precaches everything for offline use.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { generateSW } from 'workbox-build';
const DIST = path.resolve('dist');
fs.rmSync(DIST, { recursive: true, force: true }); fs.mkdirSync(DIST);
const order = JSON.parse(fs.readFileSync('src/js/order.json', 'utf8'));
const js = order.map(f => fs.readFileSync(path.join('src/js', f), 'utf8')).join('');
const css = ['src/styles.css', 'src/pwa.css', 'src/features.css', 'src/adventure2.css', 'src/dec2026.css'].map(f => fs.readFileSync(f, 'utf8')).join('\n');
const build = crypto.createHash('sha1').update(js + css).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(DIST, 'app.js'), js);
fs.writeFileSync(path.join(DIST, 'styles.css'), css);
fs.copyFileSync('src/fonts.css', path.join(DIST, 'fonts.css'));
// The date of the commit being built, shown in Grown-ups so the parent can tell which version the phone runs.
let built = new Date().toISOString().slice(0, 10);
try { built = execSync('git log -1 --format=%cs', { encoding: 'utf8' }).trim() || built; } catch (e) {}
fs.writeFileSync(path.join(DIST, 'index.html'), fs.readFileSync('src/index.html', 'utf8').replaceAll('%BUILD%', build).replaceAll('%BUILT%', built));
fs.cpSync('public', DIST, { recursive: true });
if (!fs.existsSync(path.join(DIST, 'audio', 'manifest.json'))) console.warn('WARNING: no audio. Run `npm run audio` first.');
const { count, size, warnings } = await generateSW({
  globDirectory: DIST, swDest: path.join(DIST, 'sw.js'),
  globPatterns: ['**/*.{html,js,css,woff2,png,svg,webmanifest,json,mp3,txt}'],
  maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
  ignoreURLParametersMatching: [/^v$/],
  skipWaiting: true, clientsClaim: true, cleanupOutdatedCaches: true,
  navigateFallback: 'index.html'
});
warnings.forEach(w => console.warn(w));
console.log(`dist built (${build}): ${order.length} source parts, ${count} files precached (${(size / 1e6).toFixed(1)} MB)`);
