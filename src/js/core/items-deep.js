/* ---------------- Number Runes v3 (Nov 2026): new kinds, plus fresh-question picking ----------------
   doubles / family (oa): doubles and near doubles, fact families (if 8 + 5 = 13, then 13 − 5 = ?)
   fewer (oa): "how many fewer" compare stories          between / expanded (nbt): number between, 57 = 50 + 7
   tally / timeword (md): tally marks, elapsed hours      solid (g): 3-D shapes (sphere, cube, cylinder, cone)
   freshItem() rebuilds a generated question (up to 8 tries) when the same one came up in the last few nights or
   earlier tonight, using state.recentQ (fingerprints of recent questions). */
const MATH_PHRASES3 = ["is","Make a double!","What is the double of","Which one is the same as","What number comes between","and","If","then what is",
  "How many tally marks?","Which shape is like a","ball?","box?","can?","party hat?","What time will it be?"];
const FEWER_STORY = [
  {e:"💎", s:["Wren found","gems. Splash found","gems. How many fewer gems did Splash find?"]},
  {e:"🪔", s:["The miners have","lanterns. The goblins have","lanterns. How many fewer lanterns do the goblins have?"]},
  {e:"🦔", s:["There are","Hedgehog Knights in the hall and","in the kitchen. How many fewer are in the kitchen?"]}
];
const TIME_STORY = [
  {e:"⛏️", s:["Gimble starts digging at","o'clock. He digs for","hours. What time is it when he stops?"]},
  {e:"🛶", s:["Splash starts rowing at","o'clock. She rows for","hours. What time is it when she stops?"]}
];
STORY_ADD.push(
  {e:"🔑", s:["You found","rune keys in the rails and","in the caves. How many rune keys in all?"]},
  {e:"🕯️", s:["The stranger left","candles on Monday and","on Tuesday. How many candles in all?"]},
  {e:"🦔", s:["Dame Bristle has","knights. Then","more knights march in. How many knights now?"]}
);
STORY_SUB.push(
  {e:"🧀", s:["Wren had","bits of cheese. She shared","with Turnip. How many bits does she have now?"]},
  {e:"🐟", s:["Splash caught","fish. She gave","to Ember. How many fish are left?"]},
  {e:"🕷️", s:["There were","crystal spiders on the web.","ran away. How many spiders are left?"]}
);
const SOLIDS = [["sphere","⚽","ball?"],["cube","🎲","box?"],["cylinder","🥫","can?"],["cone","🎉","party hat?"]];
function tallySVG(n){
  let g = "", x = 6;
  for(let i=0;i<n;i+=5){
    const k = Math.min(5, n-i);
    for(let j=0;j<Math.min(4,k);j++) g += `<line x1="${x+j*10}" y1="10" x2="${x+j*10}" y2="54" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>`;
    if(k===5) g += `<line x1="${x-6}" y1="46" x2="${x+36}" y2="18" stroke="var(--oops)" stroke-width="4" stroke-linecap="round"/>`;
    x += 56;
  }
  return `<svg viewBox="0 0 ${Math.max(60, x)} 64" style="width:${Math.min(300, x*1.6)}px;height:auto" aria-label="${n} tally marks">${g}</svg>`;
}
function mathItem3(kind){
  const M = state.settings.mathMax || 10, box = '<span class="q">?</span>';
  if(kind==="doubles"){
    const a = rint(2, M===10 ? 5 : 9), near = Math.random() < .45, b = near ? a+1 : a;
    return {type:"choice", key:"k:doubles", say:["What is", a, "plus", b], three:true,
      display:`<div class="eq">${a} + ${b} = ${box}</div><div class="muted" style="font-size:14px">${near ? `Think: ${a} + ${a}, then one more!` : "A double!"}</div>`, options:numOpts(a+b, 0, 20)};
  }
  if(kind==="family"){
    const a = rint(3, M===10 ? 6 : 9), b = rint(2, M===10 ? 4 : 9), c = a+b;
    return {type:"choice", key:"k:family", say:["If", a, "plus", b, "is", c, "then what is", c, "minus", b], three:true,
      display:`<div style="font-size:20px">If <b>${a} + ${b} = ${c}</b>,</div><div class="eq">${c} − ${b} = ${box}</div>`, options:numOpts(a, 0, 20)};
  }
  if(kind==="fewer"){
    const T = pick(FEWER_STORY), a = rint(5, Math.min(Math.max(M, 10), 15)), b = rint(1, a-2);
    return {type:"choice", key:"k:fewer", say:[T.s[0], a, T.s[1], b, T.s[2]], three:true,
      display:`<div class="storytext">${T.s[0]} <b>${a}</b> ${T.s[1]} <b>${b}</b> ${T.s[2]}</div>`, options:numOpts(a-b, 0, 15)};
  }
  if(kind==="between"){
    const n = rint(12, 118);
    return {type:"choice", key:"k:between", say:["What number comes between", n-1, "and", n+1], three:true,
      display:`<div class="eq">${n-1}, ${box}, ${n+1}</div>`, options:numOpts(n, 0, 120)};
  }
  if(kind==="expanded"){
    const t = rint(2, 9), o = rint(1, 9), n = 10*t+o;
    const opts = shuffle([[`${10*t} + ${o}`, true], [`${t} + ${o}`, false], [`${10*o} + ${t}`, t===o]].filter((x, i, a) => a.findIndex(y => y[0]===x[0])===i));
    return {type:"choice", key:"k:expanded", say:["Which one is the same as", n], three:true,
      display:`<div class="eq">${n} = ${box}</div>`, options:opts.map(([h, ok]) => ({html:h, correct:ok}))};
  }
  if(kind==="tally"){
    const n = rint(6, 19);
    return {type:"choice", key:"k:tally", say:"How many tally marks?", three:true,
      display:`<div style="font-size:19px">How many tally marks?</div><div class="tally">${tallySVG(n)}</div><div class="muted" style="font-size:14px">Each bundle with a line across is 5.</div>`, options:numOpts(n, 0, 25)};
  }
  if(kind==="timeword"){
    const T = pick(TIME_STORY), s = rint(1, 8), d = rint(2, 4), e = s+d;
    return {type:"choice", key:"k:timeword", say:[T.s[0], s, T.s[1], d, T.s[2]], three:true,
      display:`<div class="storytext">${T.s[0]} <b>${s}</b> ${T.s[1]} <b>${d}</b> ${T.s[2]}</div>`,
      options:shuffle([e, ...shuffle([...new Set([e+1, e-1, s+1, s, e+2])].filter(n => n!==e && n>=1 && n<=12)).slice(0, 2)]).map(n => ({html:`${n} o'clock`, correct:n===e}))};
  }
  if(kind==="solid"){
    const [name, e, like] = pick(SOLIDS), others = shuffle(SOLIDS.filter(x => x[0]!==name)).slice(0, 2);
    const opts = shuffle([[name, true], ...others.map(x => [x[0], false])]).map(([h, ok]) => ({html:esc(h), correct:ok, t:h}));
    // the shape names are read aloud in the order shown: this tests shapes, not reading "cylinder"
    return {type:"choice", key:"k:solid", say:["Which shape is like a", like, ...opts.map(o => o.t)], three:true, text:true,
      display:`<div class="factemoji">${e}</div><div style="font-size:20px">Which shape is like a ${esc(like.replace("?", ""))}?</div>`,
      options:opts};
  }
  return null;
}
Object.assign(KIND_STRAND, {doubles:"oa", family:"oa", fewer:"oa", between:"nbt", expanded:"nbt", tally:"md", timeword:"md", solid:"g"});
MATH_STRANDS.oa.kinds.push("doubles","family","fewer"); MATH_STRANDS.nbt.kinds.push("between","expanded");
MATH_STRANDS.md.kinds.push("tally","timeword"); MATH_STRANDS.g.kinds.push("solid");
MATH_REVIEW.push("doubles","family","fewer","between","expanded","tally","timeword","solid");

/* Fresh questions: a fingerprint is the item's key plus what it shows; tonight's are kept in BUILD.fp. */
const BUILD = {used:new Set(), fp:new Set()};
const fingerprint = it => it && it.key ? it.key + "|" + String(it.display || it.text || it.word || [].concat(it.say||"").join(" ")).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").slice(0, 80) : null;
function freshItem(make){
  let it = null;
  for(let t=0;t<8;t++){
    it = make(); const f = fingerprint(it);
    if(!f || (!BUILD.fp.has(f) && !state.recentQ.includes(f))) break;
  }
  const f = fingerprint(it); if(f) BUILD.fp.add(f);
  return it;
}
function rememberRecent(){
  if(!BUILD.fp.size) return;
  state.recentQ = state.recentQ.concat([...BUILD.fp]).slice(-240);
}
