/* ---------------- sound detective and word wizardry items ---------------- */
function soundItem(s){
  const prompt = soundPrompt(s);
  if(s.k==="count") return {type:"choice", key:`pa:${s.k}:${s.w}`, say:prompt, three:true, word:s.w,
    display:`<div class="factemoji">${PIC[s.w]||"🔊"}</div><div style="font-size:20px">How many sounds?</div>`,
    options:shuffle([s.n-1, s.n, s.n+1]).map(n => ({html:String(n), correct:n===s.n}))};
  const pics = s.k==="first" || s.k==="last" || s.k==="mid";
  const opts = shuffle(s.o.map((w, i) => ({w, correct:i===0})));
  return {type:"choice", key:`pa:${s.k}:${s.w}`, say:[prompt, ...opts.map(o => o.w)], three:true, seq:pics, word:s.w,
    display:pics ? `<div class="factemoji">${PIC[s.w]}</div>` : `<div style="font-size:22px;max-width:24ch">${esc(prompt)}</div>`,
    options:opts.map(o => ({html:pics ? `<span style="font-size:44px">${PIC[o.w]}</span><span class="plabel">${esc(o.w)}</span>` : esc(o.w), correct:o.correct, t:o.w}))};
}
function wizItem(z, i){
  const opts = shuffle(z.o.map((t, j) => ({t, correct:j===0})));
  const label = t => { const m = t.match(/^(\S+) (.+)$/); return m && /\p{Extended_Pictographic}/u.test(m[1]) ? `<span class="oe">${m[1]}</span> ${esc(m[2])}` : esc(t); };
  const spoken = t => t.replace(/^\S+ (?=.)/, m => /\p{Extended_Pictographic}/u.test(m) ? "" : m);
  return {type:"choice", key:`vw:${z.k}:${i}`, text:true, say:[z.q, ...opts.map(o => spoken(o.t))], fallback:z.q,
    display:`<span class="tag" style="background:var(--silly-soft);color:var(--silly)">${WIZ_KIND[z.k]}</span><div class="lessonq" style="font-size:22px">${esc(z.q)}</div>`,
    options:opts.map(o => ({html:label(o.t), correct:o.correct, t:spoken(o.t)}))};
}
const wizSpoken = t => t.replace(/^\S+ (?=.)/, m => /\p{Extended_Pictographic}/u.test(m) ? "" : m);

