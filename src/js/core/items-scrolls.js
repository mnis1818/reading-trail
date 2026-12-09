/* ---------------- story scrolls: picking, items, scoring ---------------- */
function pickPassage(){
  const lvl = state.scrollLevel || 2, seen = state.scrolls || {};
  const at = l => PASSAGES.filter(p => p.lvl===l && scrollOpen(p));   // mine scrolls unlock with the story (SCROLL_GATE)
  let pool = at(lvl); if(!pool.length && lvl > 1) pool = at(lvl-1);
  const wantKind = state.lastScrollKind==="story" ? "info" : "story";
  let fresh = pool.filter(p => !seen[p.id]);
  // on the Deepfire Jewel quest, the mine stories come first while there are unread ones
  if(questIdx()===1 && fresh.some(p => MINE_SCROLLS.has(p.id))) fresh = fresh.filter(p => MINE_SCROLLS.has(p.id));
  // her level is used up: an unread scroll from the level below beats a reread (a reread is no longer a cold read)
  if(!fresh.length && lvl > 1){ const below = at(lvl-1).filter(p => !seen[p.id]); if(below.length) fresh = below; else pool = pool.concat(at(lvl-1)); }
  const byKind = (arr) => arr.filter(p => p.kind===wantKind).length ? arr.filter(p => p.kind===wantKind) : arr;
  if(fresh.length) return pick(byKind(fresh));
  return pool.slice().sort((a, b) => ((seen[a.id]||{}).last||0) - ((seen[b.id]||{}).last||0))[0];   // least recently read, any kind
}
function passageQuestions(p, n){
  return p.q.slice(0, n).map((x, i) => {
    const opts = shuffle(x.o.map((t, j) => ({html:esc(t), correct:j===0, t})));
    return {type:"choice", key:`q:${p.id}:${i}`, skill:"c:"+x.k, text:true, say:[x.q, ...opts.map(o => o.t)], fallback:x.q, lookback:p,
      display:`<span class="tag" style="background:var(--accent-soft);color:var(--accent)">${Q_KIND[x.k]}</span><div class="lessonq" style="font-size:22px">${esc(x.q)}</div><button class="btn soft" data-a="lookback" style="min-height:40px;padding:8px 14px;font-size:15px">📜 Look back at the ${p.kind==="info"?"page":"story"}</button>`,
      options:opts};
  });
}
/* Passage HTML; with words=true each word is a tappable span (grown-up marks misses). */
function passageHTML(p, it){
  let wi = 0, si = 0;
  const sentence = s => {
    const toks = s.split(/\s+/).map(tok => {
      const bold = tok.includes("*"), clean = tok.replace(/\*/g, "");
      if(!/[A-Za-z0-9]/.test(clean)) return esc(clean);
      const i = wi++, cls = (bold ? " pbold" : "") + (it && it.err && it.err.has(i) ? " err" : "") + (clicker ? (i===wp ? " cur" : i < wp ? " rd" : "") : "");
      if(clicker && i===wp) litS = si;
      return it && it.type==="passage" ? `<span class="pw${cls}" data-a="pw" data-i="${i}">${esc(clean)}</span>` : `<span class="${cls.trim()}">${esc(clean)}</span>`;
    });
    const k = si++, gcls = guide ? (k===gi ? " cur" : k < gi ? " past" : "") : litS===k ? " lit" : "";
    return `<span class="ps${gcls}" data-s="${k}">${toks.join(" ")}</span>`;
  };
  /* Nov 2026: bigger type (she was losing her place), one sentence per line.
     Dec 2026: the word clicker (pointerMode "word") lights the word she's on; ▶ moves it on one word at a time. */
  const nw = wordsOf(p).length, fs = nw <= 45 ? 32 : nw <= 65 ? 29 : 27, mode = pointerMode(), live = it && it.type==="passage" && it.phase!=="done";
  const guide = live && mode==="line", gi = (it && it.gi) || 0, clicker = live && mode==="word", wp = (it && it.wi) || 0;
  let litS = -1;
  const cls = `passage lines${guide ? " guided" : ""}${clicker ? " clicking" : ""}${it && it.type==="listen" && mode!=="off" ? " follow" : ""}`;
  if(p.kind==="info"){
    return `<div class="${cls} info" style="font-size:${fs}px"><h3 class="ptitle">${esc(p.title)}</h3>
      ${p.sections.map(sec => `<h4>${esc(sec.h)}</h4><p>${sec.s.map(sentence).join(" ")}</p>`).join("")}
      <div class="pcap"><span>${p.cap[0]}</span><i>${esc(p.cap[1])}</i></div>
      <div class="gloss"><b>Word box</b> · <b>${esc(p.gloss[0])}</b>: ${esc(p.gloss[1])}</div></div>`;
  }
  return `<div class="${cls}" style="font-size:${fs}px"><h3 class="ptitle">${p.e} ${esc(p.title)}</h3><p>${p.s.map(sentence).join(" ")}</p></div>`;
}
function passageResult(it){
  const n = wordsOf(it.p).length, e = it.err.size, secs = Math.max(1, ((it.t1||Date.now()) - it.t0)/1000);
  const wcpm = Math.round((n-e)/secs*60);
  return {n, e, secs:Math.round(secs), acc:(n-e)/n, wcpm, timed: wcpm <= 300};  // faster than 300 a minute means Done was tapped too early
}
let ptimer = null;
function stopTimer(){ clearInterval(ptimer); ptimer = null; }

