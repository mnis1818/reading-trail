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
    // A button can disappear between looking and clicking (a card legitimately redraws, e.g. a chess board resetting
    // after a wrong move), so clicks inside a night give up after 3 s and the loop looks again.
    const tap = async (sel, opts = {}) => { try { await page.click(sel, { timeout: 3000, ...opts }); return true; } catch (e) { used.retaps = (used.retaps || 0) + 1; return false; } };
    for (let g = 0; g < 500; g++) {
      await page.waitForTimeout(90);
      const v = await page.evaluate(() => view);
      if (v === 'end') return;
      if (v === 'intro') { await tap('[data-a=go]'); continue; }
      const it = await page.evaluate(() => { const i = curItem(); return { type: i.type, done: i.done, rescuing: i.rescuing, phase: i.phase, rid: curRound().id, ch: !!i.challenge, counted: !!i.counted, g: i.g, filled: i.filled, tiles: i.tiles, opts: i.options && i.options.map(o => ({ c: o.correct, s: o.state })), busy: !!i.busy, goal: i.goal }; });
      if (it.type === 'board' && it.done && !it.rescuing) { await tap('[data-a=next]'); continue; }
      if (it.done || it.rescuing) { await page.waitForTimeout(250); continue; }
      const k = type + '-' + it.rid + (it.ch ? '-challenge' : '');
      if (!seen.has(k)) { seen.add(k); await shot(k); }
      if (it.ch && !it.counted) { used.challenge++; await page.evaluate(() => { curItem().counted = true; }); }
      const has = sel => page.$(sel).then(e => e && e.isEnabled());
      if (await has('[data-a=cake]') && Math.random() < .7) { used.cake++; await tap('[data-a=cake]', { force: true }); await shot('cake'); continue; }
      if (await has('[data-a=rescue]') && Math.random() < .08) { used.rescue++; await tap('[data-a=rescue]', { force: true }); await page.waitForTimeout(150); await shot('rescue'); continue; }
      if (await has('[data-a=sniff]') && Math.random() < .2) { used.sniff++; await tap('[data-a=sniff]'); await shot('sniff'); continue; }
      if (await has('[data-a=ember]') && Math.random() < .3) { used.ember = (used.ember || 0) + 1; await tap('[data-a=ember]'); await shot('ember'); continue; }
      if (await has('[data-a=dig]') && Math.random() < .3) { used.dig = (used.dig || 0) + 1; await tap('[data-a=dig]'); await shot('dig'); continue; }
      if (it.type === 'passage' && it.phase !== 'done' && await has('[data-a=gnext]') && Math.random() < .6) { used.guide = (used.guide || 0) + 1; await tap('[data-a=gnext]'); await shot('guide'); continue; }
      if (it.type === 'read') {
        await tap(it.phase === 'helped' ? '[data-a=next]' : (Math.random() < .2 ? '[data-o=miss]' : '[data-o=fluent]'), { timeout: 5000 });        continue;
      }
      if (it.type === 'choice') {
        let i = it.opts.findIndex(o => Math.random() < .8 ? o.c : (!o.c && !o.s)); if (i < 0) i = it.opts.findIndex(o => o.c);
        await tap(`[data-a=choose][data-i="${i}"]`, { timeout: 5000 }); continue;
      }
      if (it.type === 'build') {
        const right = it.tiles.findIndex(t => !t.used && t.t === it.g[it.filled]);
        const wrong = it.tiles.findIndex(t => !t.used && t.t !== it.g[it.filled]);
        await tap(`[data-a=btile][data-i="${Math.random() < .1 && wrong >= 0 ? wrong : right}"]`, { force: true }); continue;
      }
      if (it.type === 'minute') {
        if (it.phase === 'ready') { await tap('[data-a=mstart]'); await page.evaluate(() => { const i = curItem(); i.t0 = Date.now() - 61000; }); await page.waitForTimeout(500); continue; }
        if (it.phase === 'end') { const w = await page.$$('[data-a=mw]'); await w[Math.floor(w.length * 0.4)].click(); await tap('[data-a=mdone]'); continue; }
        if (it.phase === 'done') { await tap('[data-a=mnext]'); used.minute = (used.minute || 0) + 1; continue; }
        if (await has('[data-a=wnext]')) { await tap('[data-a=wnext]'); await tap('[data-a=wnext]'); used.clicker = (used.clicker || 0) + 1; }
        await page.waitForTimeout(300); continue;
      }
      if (it.type === 'board') {
        if (it.busy) { await page.waitForTimeout(300); continue; }
        const mv = await page.evaluate(wrong => {
          const it = curItem(), g = new ChessLib.Chess(it.fen), all = g.moves({ verbose: true });
          const good = all.filter(m => { if (it.goal === 'mate1' || (it.goal === 'mate2' && it.step === 1)) { g.move(m); const x = g.isCheckmate(); g.undo(); return x; } return (CHESS_SOL[it.cid].acc || []).includes(m.from + m.to + (m.promotion || '')); });
          const bad = all.filter(m => !good.includes(m)), m = wrong && bad.length ? bad[0] : good[0];
          return m ? [m.from, m.to] : null;
        }, Math.random() < .15);
        if (!mv) throw new Error('no move found for a board card');
        used.board = (used.board || 0) + 1;
        await tap(`[data-s=${mv[0]}]`); await tap(`[data-s=${mv[1]}]`); await page.waitForTimeout(it.goal === 'mate2' ? 1100 : 350); continue;
      }
      if (it.type === 'passage') {
        if (it.phase === 'ready') { await tap('[data-a=pstart]'); await page.waitForTimeout(300); continue; }
        if (it.phase === 'reading') { if (await has('[data-a=wnext]')) { for (let c = 0; c < 4; c++) await tap('[data-a=wnext]'); used.clicker = (used.clicker || 0) + 1; await shot('clicker'); } if (Math.random() < .5) { const w = await page.$$('[data-a=pw]'); await w[Math.floor(Math.random() * w.length)].click(); } await tap('[data-a=pdone]'); continue; }
        await tap('[data-a=pnext]'); used.passage++; continue;
      }
      if (it.type === 'fact' || it.type === 'vocabLearn' || it.type === 'listen') { await tap('[data-a=next]'); continue; }
      if (it.type === 'vocabUse') { await tap('[data-a=use][data-o="1"]'); continue; }
    }
    throw new Error('night never ended: ' + type);
  };
  for (const type of ['reading', 'stories', 'math', 'words', 'world', 'chess']) {
    await page.evaluate(t => { state.settings.next = t; }, type);
    await page.click('[data-a=start]'); await page.waitForTimeout(250);
    if (await page.$('[data-a=pickhero]')) { await shot('hero'); await page.click('[data-a=pickhero]'); await page.waitForTimeout(250); }
    await shot('story-' + type);
    await page.click('[data-a=fight]');
    await play(type);
    await endFlow(type);
  }
  // her choice: the choose screen, Bramblewick's pick and its bonus gem
  await page.evaluate(() => { state.settings.next = 'auto'; state.settings.choose = true; render(); });
  await page.click('[data-a=start]'); await page.waitForTimeout(250); await shot('choose');
  const sug = await page.evaluate(() => suggestType());
  await page.click(`[data-a=choosetype][data-v=${sug}]`); await page.waitForTimeout(250); await page.click('[data-a=fight]');
  await play('chosen-' + sug); used.chose = sug + (await page.evaluate(() => lastResult && lastResult.pickGem) ? ' (+pick gem)' : ' (NO pick gem)'); await endFlow('chosen');
  // a boss night (every 5th stop ends with a boss phase and a crystal chest)
  await page.evaluate(() => { while (!isBossStop(stopIdx()) || stopIdx() >= STOPS.length - 1) state.steps++; state.settings.next = 'words'; render(); });
  await page.click('[data-a=start]'); await page.waitForTimeout(250); await shot('story-boss');
  await page.click('[data-a=fight]'); await play('boss'); used.boss = 1; await endFlow('boss');
  // the forge: buy something, wear something; the quest board
  await page.evaluate(() => { state.gems += 12; render(); });
  await page.click('[data-a=forge]', { force: true }); await page.waitForTimeout(200); await shot('forge');
  const buy = await page.$('[data-a=forgebuy]:not([disabled])'); if (buy) { await buy.click(); used.forge = 1; await page.waitForTimeout(200); await shot('forge-bought'); }
  await page.click('[data-a=forgetab][data-v=wear]'); await shot('forge-wear');
  const wearb = await page.$('[data-a=forgewear]'); if (wearb) { await wearb.click(); used.wear = 1; }
  await page.click('[data-a=forgeback]'); await page.waitForTimeout(150);
  await page.click('[data-a=board]', { force: true }); await page.waitForTimeout(150); await shot('board'); await page.evaluate(() => document.querySelector('.overlay').remove());
  // grown-up area, satchel and story list all render
  await page.evaluate(() => { view = 'parent'; parentTab = 'progress'; render(); }); await shot('parent-progress');
  await page.evaluate(() => { parentTab = 'settings'; render(); }); await shot('parent-settings');
  await page.evaluate(() => { view = 'home'; render(); showSatchel(); }); await shot('satchel');
  await page.evaluate(() => { document.querySelector('.overlay').remove(); showStoryList(); }); await shot('storylist');
  await page.click('[data-ch="0"]'); await page.waitForTimeout(200); await shot('chapter-replay');
  await page.click('[data-a=home]');
  // finale: jump to the last stop and win a one-item battle
  const finale = async name => {
    await page.evaluate(() => { state.steps = state.questStart + STOPS.length - 1; state.settings.next = 'reading'; render(); });
    await page.click('[data-a=start]'); await page.click('[data-a=fight]');
    await page.evaluate(() => { session.rounds = [session.rounds[0]]; session.rounds[0].items = session.rounds[0].items.filter(i => !i.challenge).slice(0, 1); session.hp = session.maxHp = 1; });
    await page.click('[data-a=go]'); await page.waitForTimeout(200);
    const t = await page.evaluate(() => curItem().type);
    if (t === 'read') await page.click('[data-o=fluent]');
    else { const i = await page.evaluate(() => curItem().options.findIndex(o => o.correct)); await page.click(`[data-a=choose][data-i="${i}"]`); }
    await page.waitForTimeout(2200); await shot(name);
    await endFlow(name);
  };
  await finale('finale');
  // Adventure 2: the Deepfire Jewel. Home, one Story Scrolls night in the mine, a chapter, then its finale.
  const q2 = await page.evaluate(() => ({ q: questIdx(), stop: stopIdx(), title: curQuest().title, intro: stopIntro(0).slice(0, 40) }));
  used.quest2 = q2; await shot('q2-home');
  await page.evaluate(() => { state.settings.next = 'stories'; });
  await page.click('[data-a=start]'); await page.waitForTimeout(250); await shot('q2-story');
  await page.click('[data-a=fight]'); await play('q2-stories'); await endFlow('q2-stories');
  await page.evaluate(() => { showStoryList(); }); await shot('q2-storylist');
  await page.evaluate(() => document.querySelector('.overlay').remove());
  await finale('q2-finale');
  const res = await page.evaluate(() => {
    const keys = new Set(allPhrases().map(([t, p, v]) => clipKey(V(v, t))));
    return {
      fluency: state.fluency,
      sessions: state.sessions.slice(-6).map(s => `${s.type}: ${s.stars} stars (${s.bonus} bonus, ${s.gems} gems, ${s.ok}/${s.n} first try${s.wcpm ? `, ${s.wcpm} wpm` : ''})`),
      skillmap: DOMAINS.map(d => { const x = domainStats(d.id, 14); return `${d.id} ${x.ok}/${x.n}`; }).join(' · '),
      questNum: state.questNum, heroXp: state.heroXp, rank: heroRank(), equip: state.equip, bounties: state.bounties.done, bossWins: state.bossWins, gems: state.gems, gear: state.gear, honey: state.inventory.honeycake, prickles: state.prickles,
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
if (!process.argv.includes('--fresh-only')) await run('snapshot', snapshot);
await run('fresh', null);
stopServer();
if (failed) process.exitCode = 1;
