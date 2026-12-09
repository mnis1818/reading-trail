// Content and generator checks, no clicking: builds many nights of every type (both quests, fresh and her real
// progress), renders every card, and checks the content banks for the mistakes a review found in Nov 2026:
// - every choice card has exactly one right option, no duplicate options, and as many buttons as options;
// - no render throws; picture cards have a picture for every word (no "undefined");
// - ids and stats keys are unique (WORLD, WORLD_HARD, MATCH first words, PASSAGES, SOUNDS, WIZ questions);
// - b/d words have a testable letter; mine scrolls stay locked until the story reaches them.
// Usage: node tests/content_test.mjs
import fs from 'node:fs';
import { openApp, stopServer } from './_app.mjs';
const snap = JSON.parse(fs.readFileSync('data/progress-export.json', 'utf8'));
let failed = false;
for (const st of [null, snap]) {
  const { browser, page, errors } = await openApp({ port: 5181, state: st });
  const out = await page.evaluate(() => {
    const bad = [], dup = (label, arr) => { const seen = new Set(); arr.forEach(x => { if (seen.has(x)) bad.push(`duplicate ${label}: ${x}`); seen.add(x); }); };
    dup('WORLD id', WORLD.map(w => w.id)); dup('chess question', CHESS_Q.map(q => q.id)); dup('ADV_VOCAB word', ADV_VOCAB.map(v => v.w));
    ADV_VOCAB.forEach(v => { if (VOCAB.some(x => x[0] === v.w)) bad.push(`advanced word already in VOCAB: ${v.w}`); }); dup('WORLD_HARD id', WORLD_HARD.map(w => w.id)); dup('MATCH key', MATCH.map(s => s[0]));
    dup('PASSAGE id', PASSAGES.map(p => p.id)); dup('PASSAGE title', PASSAGES.map(p => p.title)); dup('SOUNDS key', SOUNDS.map(x => `${x.k}:${x.w}`));
    dup('WIZ item', WIZ.map(z => (z.q + '|' + z.o[0]).toLowerCase())); dup('RHYME target', RHYME.map(r => r[0])); dup('BD word', BD_WORDS); dup('HARD word', HARD_WORDS.map(x => parseWord(x).text));
    SOUNDS.filter(x => ['first','last','mid'].includes(x.k)).forEach(x => [x.w, ...x.o].forEach(w => { if (!PIC[w]) bad.push(`no picture for sound word ${w}`); }));
    BD_WORDS.forEach(w => { if (![...w].some((c, i) => i > 0 && 'bd'.includes(c) && w[i-1] !== c && w[i+1] !== c)) bad.push(`b/d word has no testable letter: ${w}`); });
    WORLD.concat(WORLD_HARD).forEach(w => { if (w.o.length !== 3) bad.push(`lesson ${w.id} options`); });
    // mine scrolls stay locked in quest 1 and early quest 2
    const keep = { questNum: state.questNum, steps: state.steps, questStart: state.questStart };
    state.questNum = 1; state.questStart = 0; state.steps = 10; useQuest();
    PASSAGES.filter(p => MINE_SCROLLS.has(p.id) && SCROLL_GATE[p.id] && scrollOpen(p)).forEach(p => bad.push(`mine scroll open in quest 1: ${p.id}`));
    state.questNum = 2; state.steps = state.questStart + 1; useQuest();
    ['feast', 'gift', 'queen', 'mirrorplan', 'fishing'].forEach(id => { const p = PASSAGES.find(x => x.id === id); if (scrollOpen(p)) bad.push(`scroll ${id} open at quest 2 stop 2`); });
    if (!state.hero) state.hero = 'wizard';
    let cards = 0;
    for (let rep = 0; rep < 30; rep++) for (const q of [1, 2]) for (const t of ['reading', 'stories', 'math', 'words', 'world', 'chess']) {
      state.questNum = q; state.questStart = 0; state.steps = rep % 30; useQuest();
      state.settings.mathMax = rep % 2 ? 20 : 10;
      let s; try { s = buildSession(t); } catch (e) { bad.push(`build ${t}: ${e.message}`); continue; }
      session = s;
      s.rounds.forEach((r, ri) => r.items.forEach((it, ii) => {
        session.ri = ri; session.ii = ii; view = 'card'; cards++;
        try { render(); } catch (e) { bad.push(`render ${t}/${r.id}/${it.type}/${it.key}: ${e.message}`); return; }
        if (/undefined/.test(document.getElementById('card').textContent)) bad.push(`"undefined" on card ${it.key}`);
        if (it.type === 'board') {
          if (!CHESS_SOL[it.cid] || !(CHESS_SOL[it.cid].acc || []).length) bad.push(`board ${it.cid} has no accepted moves`);
          if (document.querySelectorAll('[data-a=sq]').length !== 64) bad.push(`board ${it.cid} does not draw 64 squares`);
          if (it.goal === 'mate2' && Object.keys(CHESS_SOL[it.cid].reply || {}).length === 0) bad.push(`mate2 ${it.cid} has no replies`);
        }
        if (it.type === 'choice') {
          const n = document.querySelectorAll('[data-a=choose]').length;
          if (n !== it.options.length) bad.push(`buttons ${it.key}: ${n} vs ${it.options.length}`);
          const right = it.options.filter(o => o.correct).length;
          if (right !== 1) bad.push(`${right} right options: ${it.key} ${JSON.stringify(it.options.map(o => o.html))}`);
          const h = it.options.map(o => o.html); if (new Set(h).size !== h.length) bad.push(`duplicate options ${it.key}`);
        }
      }));
    }
    Object.assign(state, keep); session = null; view = 'home'; useQuest(); render();
    return { bad: [...new Set(bad)], cards };
  });
  console.log(st ? 'her progress' : 'fresh', `${out.cards} cards rendered`, out.bad.length ? 'PROBLEMS:\n  ' + out.bad.slice(0, 40).join('\n  ') : 'no problems', errors.length ? 'PAGE ERRORS: ' + errors.join(' | ') : '');
  if (out.bad.length || errors.length) failed = true;
  await browser.close();
}
stopServer();
if (failed) process.exitCode = 1;
