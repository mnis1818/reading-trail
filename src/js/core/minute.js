/* ---------------- one-minute read (weekly fluency check) ----------------
   Acadience Oral Reading Fluency style: a cold read of a longer passage for exactly 60 seconds. The grown-up taps
   Start on her first word, taps any missed or skipped word, and when time is up taps the last word she reached.
   Words correct per minute = words reached minus misses (scaled to a minute if she finishes early).
   Runs at the start of a Story Scrolls night when 6+ days have passed since the last one (or when asked from
   Grown-ups). Results go to state.fluency [{d, id, lvl, wcpm, acc}], shown on the Skill map and Progress. */
const MINUTE_SECS = 60;
LINES.minuteGo = "Your turn! Read your very best, as far as you can. Ready? Go!";
LINES.minuteStop = "Time's up! Great reading!";
EXTRA_PHRASES.push([LINES.minuteGo, 5, "n"], [LINES.minuteStop, 5, "n"]);
Object.assign(ROUNDS, {minute:{title:"One-Minute Read", mode:"grownup", kid:"Read as much as you can in one minute. Your best reading, not your fastest!",
  say:"One minute read! Read your very best, as far as you can.",
  grown:"Like Acadience Oral Reading Fluency: a cold read for exactly one minute. Tap <b>Start</b> as she reads the first word. Tap any word she misses, skips or needs help with (say the word for her after 3 seconds, as Acadience does). When time is up, tap the <b>last word she read</b>. This runs about once a week."}});
const minuteWords = p => p.s.flatMap(x => x.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)));
function minuteDue(){
  if(state.settings.minuteCheck===false) return false;
  if(state.minuteForce) return true;
  const f = state.fluency || [];
  return !f.length || (Date.now() - new Date(f[f.length-1].d + "T12:00")) / 864e5 >= 6;
}
function pickMinute(){
  const lvl = Math.min(state.scrollLevel || 2, Math.max(...MINUTE_PASSAGES.map(p => p.lvl))), used = {};   // no level-4 minute passages yet: use level 3
  (state.fluency || []).forEach(x => { used[x.id] = x.d; });
  return MINUTE_PASSAGES.filter(p => p.lvl===lvl).sort((a, b) => (used[a.id]||"").localeCompare(used[b.id]||""))[0];
}
function minuteItem(){ const p = minuteDue() && pickMinute(); return p ? {type:"minute", p, key:"f:"+p.id, phase:"ready", err:new Set(), last:null} : null; }
function minuteResult(it){
  const n = it.last===null ? 0 : it.last + 1, e = [...it.err].filter(i => i < n).length;
  const secs = it.early && it.t1 ? Math.max(5, (it.t1 - it.t0) / 1000) : MINUTE_SECS;
  return {n, e, secs:Math.round(secs), acc: n ? (n - e) / n : 0, wcpm: Math.round((n - e) * 60 / secs)};
}
CARD_RENDERERS.minute = it => {
  const p = it.p, total = minuteWords(p).length, word = pointerMode()==="word" && (it.phase==="ready" || it.phase==="reading"), wp = it.wi || 0; let wi = 0;
  const html = p.s.map(x => x.split(/\s+/).map(tok => {
    if(!/[A-Za-z0-9]/.test(tok)) return esc(tok);
    const i = wi++, cls = (it.err.has(i) ? " err" : "") + (it.last!==null && i > it.last ? " past" : "") + (it.last===i ? " lastw" : "") + (word ? (i===wp ? " cur" : i < wp ? " rd" : "") : "");
    return `<span class="pw${cls}" data-a="mw" data-i="${i}">${esc(tok)}</span>`;
  }).join(" ")).join(" ");
  const body = `<span class="tag" style="background:var(--sun-soft);color:var(--ink)">⏱ One-minute read</span>
    <div class="passage${word ? " clicking" : ""}" style="font-size:${total > 170 ? 23 : 25}px"><h3 class="ptitle">${p.e} ${esc(p.title)}</h3><p>${html}</p></div>`;
  let foot;
  if(it.phase==="ready") foot = `<div class="hint" style="text-align:center;max-width:none">Grown-up: tap Start as she reads the first word. Tap any word she misses.</div><button class="btn primary big block" data-a="mstart">▶ Start the minute</button>`;
  else if(it.phase==="reading") foot = `${clickerOn(it) ? clickerBar() : ""}<div class="row"><span class="ptime" id="mtime">${Math.max(0, MINUTE_SECS - Math.round((Date.now() - it.t0) / 1000))}</span><button class="btn soft big" style="flex:1" data-a="mfinish">She finished early</button></div>`;
  else if(it.phase==="end") foot = `<div class="presult"><b>Time's up!</b> Tap the last word she read${it.last!==null ? ` (“${esc(minuteWords(p)[it.last])}”)` : ""}.</div><button class="btn primary big block" data-a="mdone" ${it.last===null ? "disabled" : ""}>Done</button>`;
  else { const r = minuteResult(it); foot = `<div class="presult"><b>${r.wcpm} words correct per minute</b> · ${r.n} words, ${r.e} missed, ${Math.round(r.acc*100)}% right<br><span class="muted">Tap a word to fix a mark.</span></div><button class="btn primary big block" data-a="mnext">Next</button>`; }
  return {body, foot};
};
CARD_ENTER.minute = (it, q) => {
  if(it.phase==="reading"){ it.phase = "ready"; it.t0 = null; it.err.clear(); it.last = null; it.wi = 0; }   // resumed mid-minute: start that minute over
  render(); speak(LINES.minuteGo, q);
};
function tickMinute(it){
  stopTimer();
  ptimer = setInterval(() => {
    if(curItemSafe()!==it){ stopTimer(); return; }
    const left = MINUTE_SECS - (Date.now() - it.t0) / 1000, el = document.getElementById("mtime");
    if(el) el.textContent = Math.max(0, Math.ceil(left));
    if(left <= 0){ stopTimer(); if(pointerMode()==="word" && it.wi > 0 && it.last===null) it.last = it.wi - 1;   /* the clicker shows how far she got */
      it.phase = "end"; sfx("chest"); speak(LINES.minuteStop); render(); }
  }, 200);
}
ACTIONS.mstart = () => { const it = curItem(); it.phase = "reading"; it.t0 = Date.now(); stopAudio(); render(); tickMinute(it); };
ACTIONS.mfinish = () => { const it = curItem(); stopTimer(); it.t1 = Date.now(); it.early = true; it.last = minuteWords(it.p).length - 1; it.phase = "done"; render(); };
ACTIONS.mw = b => {
  const it = curItem(); if(it.type!=="minute" || it.phase==="ready") return;
  const i = +b.dataset.i;
  if(it.phase==="end"){ it.last = i; render(); return; }
  it.err.has(i) ? it.err.delete(i) : it.err.add(i);
  if(it.phase==="reading") b.classList.toggle("err"); else render();
};
ACTIONS.mdone = () => { const it = curItem(); if(it.last===null) return; it.phase = "done"; render(); };
ACTIONS.mnext = () => {
  const it = curItem(), r = minuteResult(it), prev = Math.max(0, ...(state.fluency || []).map(x => x.wcpm));
  judge(it, r.acc >= .9 ? "fluent" : "miss");
  if((state.fluency || []).length && r.wcpm > prev){ session.bonus++; session.flash = "🏆 New record! +1"; sfx("gem"); }
  session.minute = {id:it.p.id, lvl:it.p.lvl, wcpm:r.wcpm, acc:Math.round(r.acc*100)/100};
  next();
};
FINISH_HOOKS.push((sess, entry) => {
  if(!sess.minute) return;
  state.fluency = (state.fluency || []).concat([{d:todayStr(), ...sess.minute}]).slice(-100);
  state.minuteForce = false;
  entry.orf = sess.minute.wcpm;
});
PROGRESS_PANELS.push(() => {
  const f = (state.fluency || []).slice(-10);
  return `<div class="panel"><h3>One-minute reads</h3>
    <div class="muted" style="font-size:13px">A cold read for one minute, about once a week, the same format as Acadience Oral Reading Fluency (which starts in the middle of first grade). Look at the trend, not one night.</div>
    ${f.length > 1 ? sparkSVG(f.map(x => x.wcpm)) : ""}
    ${f.length ? `<div class="list">${f.slice().reverse().map(x => { const p = MINUTE_PASSAGES.find(m => m.id===x.id); return `<div class="li"><span>${p ? p.e + " " + esc(p.title) : x.id} <span class="muted" style="font-size:13px">${new Date(x.d + "T12:00").toLocaleDateString(undefined, {month:"short", day:"numeric"})} · level ${x.lvl}</span></span><span><b>${x.wcpm}</b> wcpm · ${Math.round(100*x.acc)}%</span></div>`; }).join("")}</div>`
      : `<div class="muted">Her first one-minute read happens on the next Story Scrolls night.</div>`}
    <button class="btn soft" data-a="minutesoon">${state.minuteForce ? "✓ Set for the next Story Scrolls night" : "Do one on the next night"}</button></div>`;
});
ACTIONS.minutesoon = () => { state.minuteForce = true; state.settings.next = "stories"; save(); render(); };
SETTINGS_PANELS.push(() => `<div class="panel"><h3>One-minute reads</h3><label class="check"><input type="checkbox" data-ext="minutecheck" ${state.settings.minuteCheck!==false ? "checked" : ""}> Weekly one-minute fluency check on Story Scrolls nights</label></div>`);
CHANGE_HANDLERS.minutecheck = el => { state.settings.minuteCheck = el.checked; save(); };
