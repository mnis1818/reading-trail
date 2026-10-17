/* ---------------- story scrolls: picking, items, scoring ---------------- */
function pickPassage(){
  const lvl = state.scrollLevel || 2, seen = state.scrolls || {};
  let pool = PASSAGES.filter(p => p.lvl===lvl);
  const wantKind = state.lastScrollKind==="story" ? "info" : "story";
  const fresh = pool.filter(p => !seen[p.id]);
  const byKind = (arr) => arr.filter(p => p.kind===wantKind).length ? arr.filter(p => p.kind===wantKind) : arr;
  if(fresh.length) return pick(byKind(fresh));
  return byKind(pool).slice().sort((a, b) => (seen[a.id].last||0) - (seen[b.id].last||0))[0];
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
      const i = wi++, cls = (bold ? " pbold" : "") + (it && it.err && it.err.has(i) ? " err" : "");
      return it && it.type==="passage" ? `<span class="pw${cls}" data-a="pw" data-i="${i}">${esc(clean)}</span>` : `<span class="${cls.trim()}">${esc(clean)}</span>`;
    });
    return `<span class="ps" data-s="${si++}">${toks.join(" ")}</span>`;
  };
  const nw = wordsOf(p).length, fs = nw <= 45 ? 24 : nw <= 65 ? 21 : 19;
  if(p.kind==="info"){
    return `<div class="passage info" style="font-size:${fs}px"><h3 class="ptitle">${esc(p.title)}</h3>
      ${p.sections.map(sec => `<h4>${esc(sec.h)}</h4><p>${sec.s.map(sentence).join(" ")}</p>`).join("")}
      <div class="pcap"><span>${p.cap[0]}</span><i>${esc(p.cap[1])}</i></div>
      <div class="gloss"><b>Word box</b> · <b>${esc(p.gloss[0])}</b>: ${esc(p.gloss[1])}</div></div>`;
  }
  return `<div class="passage" style="font-size:${fs}px"><h3 class="ptitle">${p.e} ${esc(p.title)}</h3><p>${p.s.map(sentence).join(" ")}</p></div>`;
}
function passageResult(it){
  const n = wordsOf(it.p).length, e = it.err.size, secs = Math.max(1, ((it.t1||Date.now()) - it.t0)/1000);
  const wcpm = Math.round((n-e)/secs*60);
  return {n, e, secs:Math.round(secs), acc:(n-e)/n, wcpm, timed: wcpm <= 300};  // faster than 300 a minute means Done was tapped too early
}
let ptimer = null;
function stopTimer(){ clearInterval(ptimer); ptimer = null; }

