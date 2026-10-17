// Sync between devices against a stand-in Supabase server (the same rt_get/rt_put contract as supabase/setup.sql).
// Device A has her progress and connects first; device B (blank) connects with the same code and must receive it;
// a change on B reaches A; a blank device with a newer timestamp must not wipe her progress; the server never
// accepts an older copy.
import http from 'node:http';
import fs from 'node:fs';
import { openApp, stopServer } from './_app.mjs';
const rows = new Map(), hits = [];
const mock = http.createServer((req, res) => {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  let body = ''; req.on('data', c => body += c); req.on('end', () => {
    const b = JSON.parse(body || '{}'), fn = req.url.split('/').pop(); hits.push(fn);
    if (req.headers.apikey !== 'test-anon-key-123456789012345') { res.writeHead(401, cors); return res.end('no key'); }
    let out = null;
    if (fn === 'rt_get') { const r = rows.get(b.p_code); out = r ? { doc: r.doc, updated_at: r.updated_at } : null; }
    if (fn === 'rt_put') { const r = rows.get(b.p_code); if (!r || b.p_updated > r.updated_at) rows.set(b.p_code, { doc: b.p_doc, updated_at: b.p_updated }); out = rows.get(b.p_code).updated_at; }
    res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }); res.end(JSON.stringify(out));
  });
}).listen(5199);
const her = JSON.parse(fs.readFileSync('data/progress-export.json', 'utf8'));
const results = [], log = (ok, label, extra) => results.push(`${ok ? 'PASS' : 'FAIL'} ${label}${extra ? ': ' + extra : ''}`);
const CODE = 'abcdef-ghjkmn-pqrstu';
async function connect(page) {
  await page.evaluate(() => { view = 'parent'; parentTab = 'settings'; render(); });
  await page.fill('#sy-url', 'http://localhost:5199'); await page.fill('#sy-key', 'test-anon-key-123456789012345'); await page.fill('#sy-code', CODE);
  // the app requires https in the form; the stand-in server is http, so connect through the same code path directly
  await page.evaluate(() => { syncCfg = {url:document.getElementById('sy-url').value, key:document.getElementById('sy-key').value, code:document.getElementById('sy-code').value, synced:false}; saveSyncCfg(); return syncPull(); });
  await page.waitForTimeout(300);
}
const A = await openApp({ state: her });
await connect(A.page);
log(rows.get(CODE) && rows.get(CODE).doc.steps === her.steps, 'first device uploads her progress', `server steps ${rows.get(CODE) && rows.get(CODE).doc.steps}`);
const B = await openApp({ port: 5174 });
await B.page.evaluate(() => { state.settings.name = 'Blank phone'; save(); });   // a blank device with a NEWER timestamp
await connect(B.page);
const bState = await B.page.evaluate(() => ({ steps: state.steps, nights: state.sessions.length, name: state.settings.name }));
log(bState.steps === her.steps && bState.nights === her.sessions.length, 'blank second device receives her progress (and does not wipe it)', JSON.stringify(bState));
log(rows.get(CODE).doc.sessions.length === her.sessions.length, 'server copy still has all her nights', `${rows.get(CODE).doc.sessions.length} nights`);
await B.page.evaluate(() => { state.settings.name = 'Test Kid (from B)'; save(); syncSoon(true); });
await B.page.waitForTimeout(500);
await A.page.evaluate(() => syncPull()); await A.page.waitForTimeout(300);
const aName = await A.page.evaluate(() => state.settings.name);
log(aName === 'Test Kid (from B)', 'a change on B reaches A', JSON.stringify(aName));
const before = rows.get(CODE).updated_at;
await A.page.evaluate(() => syncRpc('rt_put', {p_code: syncCfg.code, p_doc: {...state, steps: 0}, p_updated: 1}));
log(rows.get(CODE).updated_at === before && rows.get(CODE).doc.steps === her.steps, 'server refuses an older copy');
await A.page.evaluate(() => { session = {rounds:[]}; });   // mid-battle: no pulls
const n = hits.length; await A.page.evaluate(() => syncPull()); log(hits.length === n, 'no pulls in the middle of a battle');
// Connect link: opening it on a fresh device connects and pulls; pasting it into the first-run card does the same.
const LINK = 'sync=' + Buffer.from(JSON.stringify({ u: 'http://localhost:5199', k: 'test-anon-key-123456789012345', c: CODE })).toString('base64url');
const C = await openApp();
await C.page.goto(C.url + '#' + LINK); await C.page.reload(); await C.page.waitForTimeout(800);
const cState = await C.page.evaluate(() => ({ steps: state.steps, synced: !!(syncCfg && syncCfg.synced), hash: location.hash }));
log(cState.steps === her.steps && cState.synced && !cState.hash, 'opening the connect link connects a fresh device (and hides the link)', JSON.stringify(cState));
const D = await openApp();
await D.page.click('[data-a=syncquick]', { force: true });
await D.page.fill('#sq-link', 'https://mnis1818.github.io/reading-trail/#' + LINK);
await D.page.click('.dialog button.primary'); await D.page.waitForTimeout(800);
const dState = await D.page.evaluate(() => ({ steps: state.steps, synced: !!(syncCfg && syncCfg.synced), card: !!document.querySelector('[data-a=syncquick]') }));
log(dState.steps === her.steps && dState.synced && !dState.card, 'pasting the connect link on the first-run card connects', JSON.stringify(dState));
const E = await openApp();
await E.page.evaluate(() => { view = 'parent'; parentTab = 'settings'; render(); });
await E.page.fill('#sy-link', 'not a link'); await E.page.click('[data-a=syncon]', { force: true }); await E.page.waitForTimeout(200);
log(await E.page.evaluate(() => !syncCfg && !!document.querySelector('.dialog')), 'a bad link in Settings is refused with a message');
console.log(results.join('\n'));
const errs = A.errors.concat(B.errors, C.errors, D.errors, E.errors); console.log(errs.length ? 'PAGE ERRORS: ' + errs.join(' | ') : 'no page errors');
if (errs.length || results.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
await A.browser.close(); await B.browser.close(); await C.browser.close(); await D.browser.close(); await E.browser.close(); mock.close(); stopServer();
