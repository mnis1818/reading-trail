// Plays one full night of each session type plus the finale, answering mostly right, twice:
// once from her real saved progress (data/progress-snapshot-*.json, which also tests the merge() migration)
// and once from a fresh install. Uses honey cakes, rescues and sniffs, opens the chest and plays the chapter.
// Fails on page errors, on any spoken line without a clip in allPhrases() (silent on Android),
// and on any line that fell back to the phone voice.
// Usage: node tools/playtest.mjs [--shots]   (--shots saves a screenshot of each new screen to tools/shots/)
import fs from 'node:fs';
import path from 'node:path';
import { openApp, stopServer } from './_app.mjs';
const ROOT = process.cwd();
const SHOTS = process.argv.includes('--shots');
const shotDir = path.join(ROOT, 'tools', 'shots');
if (SHOTS) fs.mkdirSync(shotDir, { recursive: true });
const snapshot = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'progress-export.json'), 'utf8'));
const ENGINE = process.argv.includes('--webkit') ? 'webkit' : 'chromium';
let failed = false;

async function run(label, state) {
  const { browser, page, errors } = await openApp({ state, engine: ENGINE });
  await page.evaluate(() => {
    window.__fb = []; window.__said = [];
    const pv = phoneVoice; phoneVoice = t => { window.__fb.push(t); return pv(t); };
    const sp = speak; speak = (parts, q) => { [].concat(parts).forEach(p => window.__said.push(clipKey(p))); return sp(parts, q); };
  });
  const shot = async n => SHOTS && page.screenshot({ path: path.join(shotDir, `${label}-${n}.png`) });
  const used = { cake: 0, rescue: 0, sniff: 0, challenge: 0, passage: 0, chq: 0 };
  const migrated = await page.evaluate(() => ({ v: state.v, honey: state.inventory.honeycake, prk: joined('prickles'), best: state.best, sessions: state.sessions.length, stats: Object.keys(state.stats).length }));
  await shot('home');
  const seen = new Set();
  const endFlow = async type => {
    for (let g = 0; g < 10; g++) {
      await page.waitForTimeout(150);
      const v = await page.evaluate(() => view === 'end' ? lastResult.phase + (lastResult.chestOpen ? '-open' : '') : view);
      if (!seen.has(v)) { seen.add(v); await shot('end-' + type + '-' + v); }
      if (v === 'home') return;
      if (v === 'chest') { await page.click('[data-a=openchest]', { force: true }); await page.waitForTimeout(700); continue; }
      if (v.startsWith('story')) { const q = await page.$$('[data-a=chq]:not([disabled])'); if (q.length) { await q[Math.floor(Math.random() * q.length)].click(); used.chq++; await page.waitForTimeout(150); } }
      await page.click('[data-a=endnext]');
    }
    throw new Error('end flow never reached home');
  };
  const play = async type => {
    for (let g = 0; g < 500; g++) {
      await page.waitForTimeout(90);
      const v = await page.evaluate(() => view);
      if (v === 'end') return;
      if (v === 'intro') { await page.click('[data-a=go]'); continue; }
      const it = await page.evaluate(() => { const i = curItem(); return { type: i.type, done: i.done, rescuing: i.rescuing, phase: i.phase, rid: curRound().id, ch: !!i.challenge, counted: !!i.counted, g: i.g, filled: i.filled, tiles: i.tiles, opts: i.options && i.options.map(o => ({ c: o.correct, s: o.state })) }; });
      if (it.done || it.rescuing) { await page.waitForTimeout(250); continue; }
      const k = type + '-' + it.rid + (it.ch ? '-challenge' : '');
      if (!seen.has(k)) { seen.add(k); await shot(k); }
      if (it.ch && !it.counted) { used.challenge++; await page.evaluate(() => { curItem().counted = true; }); }
      const has = sel => page.$(sel).then(e => e && e.isEnabled());
      if (await has('[data-a=cake]') && Math.random() < .7) { used.cake++; await page.click('[data-a=cake]', { force: true }); await shot('cake'); continue; }
      if (await has('[data-a=rescue]') && Math.random() < .08) { used.rescue++; await page.click('[data-a=rescue]', { force: true }); await page.waitForTimeout(150); await shot('rescue'); continue; }
      if (await has('[data-a=sniff]') && Math.random() < .2) { used.sniff++; await page.click('[data-a=sniff]'); await shot('sniff'); continue; }
      if (it.type === 'read') { await page.click(it.phase === 'helped' ? '[data-a=next]' : (Math.random() < .2 ? '[data-o=miss]' : '[data-o=fluent]')); continue; }
      if (it.type === 'choice') {
        let i = it.opts.findIndex(o => Math.random() < .8 ? o.c : (!o.c && !o.s)); if (i < 0) i = it.opts.findIndex(o => o.c);
        await page.click(`[data-a=choose][data-i="${i}"]`); continue;
      }
      if (it.type === 'build') {
        const right = it.tiles.findIndex(t => !t.used && t.t === it.g[it.filled]);
        const wrong = it.tiles.findIndex(t => !t.used && t.t !== it.g[it.filled]);
        await page.click(`[data-a=btile][data-i="${Math.random() < .1 && wrong >= 0 ? wrong : right}"]`, { force: true }); continue;
      }
      if (it.type === 'minute') {
        if (it.phase === 'ready') { await page.click('[data-a=mstart]'); await page.evaluate(() => { const i = curItem(); i.t0 = Date.now() - 61000; }); await page.waitForTimeout(500); continue; }
        if (it.phase === 'end') { const w = await page.$$('[data-a=mw]'); await w[Math.floor(w.length * 0.4)].click(); await page.click('[data-a=mdone]'); continue; }
        if (it.phase === 'done') { await page.click('[data-a=mnext]'); used.minute = (used.minute || 0) + 1; continue; }
        await page.waitForTimeout(300); continue;
      }
      if (it.type === 'passage') {
        if (it.phase === 'ready') { await page.click('[data-a=pstart]'); await page.waitForTimeout(300); continue; }
        if (it.phase === 'reading') { if (Math.random() < .5) { const w = await page.$$('[data-a=pw]'); await w[Math.floor(Math.random() * w.length)].click(); } await page.click('[data-a=pdone]'); continue; }
        await page.click('[data-a=pnext]'); used.passage++; continue;
      }
      if (it.type === 'fact' || it.type === 'vocabLearn' || it.type === 'listen') { await page.click('[data-a=next]'); continue; }
      if (it.type === 'vocabUse') { await page.click('[data-a=use][data-o="1"]'); continue; }
    }
    throw new Error('night never ended: ' + type);
  };
  for (const type of ['reading', 'stories', 'math', 'words', 'world']) {
    await page.evaluate(t => { state.settings.next = t; }, type);
    await page.click('[data-a=start]'); await page.waitForTimeout(250);
    if (await page.$('[data-a=pickhero]')) { await shot('hero'); await page.click('[data-a=pickhero]'); await page.waitForTimeout(250); }
    await shot('story-' + type);
    await page.click('[data-a=fight]');
    await play(type);
    await endFlow(type);
  }
  // grown-up area, satchel and story list all render
  await page.evaluate(() => { view = 'parent'; parentTab = 'progress'; render(); }); await shot('parent-progress');
  await page.evaluate(() => { parentTab = 'settings'; render(); }); await shot('parent-settings');
  await page.evaluate(() => { view = 'home'; render(); showSatchel(); }); await shot('satchel');
  await page.evaluate(() => { document.querySelector('.overlay').remove(); showStoryList(); }); await shot('storylist');
  await page.click('[data-ch="0"]'); await page.waitForTimeout(200); await shot('chapter-replay');
  await page.click('[data-a=home]');
  // finale: jump to the last stop and win a one-item battle
  await page.evaluate(() => { state.steps = state.questStart + STOPS.length - 1; render(); });
  await page.click('[data-a=start]'); await page.click('[data-a=fight]');
  await page.evaluate(() => { session.rounds = [session.rounds[0]]; session.rounds[0].items = session.rounds[0].items.filter(i => !i.challenge).slice(0, 1); session.hp = session.maxHp = 1; });
  await page.click('[data-a=go]'); await page.waitForTimeout(200);
  const t = await page.evaluate(() => curItem().type);
  if (t === 'read') await page.click('[data-o=fluent]');
  else { const i = await page.evaluate(() => curItem().options.findIndex(o => o.correct)); await page.click(`[data-a=choose][data-i="${i}"]`); }
  await page.waitForTimeout(2200); await shot('finale');
  await endFlow('finale');
  const res = await page.evaluate(() => {
    const keys = new Set(allPhrases().map(([t, p, v]) => clipKey(V(v, t))));
    return {
      fluency: state.fluency,
      sessions: state.sessions.slice(-6).map(s => `${s.type}: ${s.stars} stars (${s.bonus} bonus, ${s.gems} gems, ${s.ok}/${s.n} first try${s.wcpm ? `, ${s.wcpm} wpm` : ''})`),
      skillmap: DOMAINS.map(d => { const x = domainStats(d.id, 14); return `${d.id} ${x.ok}/${x.n}`; }).join(' · '),
      questNum: state.questNum, gems: state.gems, gear: state.gear, honey: state.inventory.honeycake, prickles: state.prickles,
      tiers: state.settings.tiers, mathMax: state.settings.mathMax, growLog: state.growLog.map(l => l.msg),
      unlisted: [...new Set(window.__said.filter(k => !keys.has(k)))], fallbacks: [...new Set(window.__fb)]
    };
  });
  console.log(`\n== ${label} ==`);
  console.log('after load:', JSON.stringify(migrated));
  console.log('used:', JSON.stringify(used));
  console.log(JSON.stringify(res, null, 1));
  console.log(errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : 'no page errors');
  if (errors.length || res.fallbacks.length || res.unlisted.length) failed = true;
  await browser.close();
}
await run('snapshot', snapshot);
await run('fresh', null);
stopServer();
if (failed) process.exitCode = 1;
