// Writes audio-src/phrases.json ([[clipKey, text, pack, voice], ...]) and audio-src/silly.json from the
// built app (run `npm run build` first). Every string passed to speak() must be listed in allPhrases().
import fs from 'node:fs';
import { openApp, stopServer } from '../tests/_app.mjs';
const { browser, page, errors } = await openApp();
const out = await page.evaluate(() => allPhrases().map(([t, pk, v]) => [clipKey(V(v, t)), t, pk, v]));
const silly = await page.evaluate(() => Object.values(GROUPS).flatMap(g => g.silly.split(' ').filter(Boolean).map(x => parseWord(x).text)));
fs.writeFileSync('audio-src/phrases.json', JSON.stringify(out));
fs.writeFileSync('audio-src/silly.json', JSON.stringify(silly));
const per = {}; out.forEach(r => { per[r[2]] = (per[r[2]] || 0) + 1; });
console.log(`${out.length} phrases -> audio-src/phrases.json`, per);
if (errors.length) { console.log('page errors:', errors); process.exitCode = 1; }
await browser.close(); stopServer();
