/* ---------------- session building ---------------- */
function readItems(words, prefix, extra){ return words.map(w => Object.assign({type:"read", key:prefix+w, text:w, trick:true}, extra||{})); }
function numOpts(ans, lo=0, hi=120){
  const set = new Set([ans]);
  const rev = ans>=10 && ans<100 ? +String(ans).split("").reverse().join("") : null;
  if(rev!==null && rev!==ans && String(ans)[1]!=="0") set.add(rev);
  for(const c of shuffle([ans+1,ans-1,ans+2,ans-2,ans+10,ans-10,ans+3])){ if(set.size>=3) break; if(c>=lo && c<=hi) set.add(c); }
  return shuffle([...set]).map(n => ({html:String(n), correct:n===ans}));
}
function shapeSVG(k){ return `<svg viewBox="0 0 100 100" class="shape" aria-label="${k}">${SHAPES[k].svg}</svg>`; }

/* Every math question goes through freshItem, so the same problem doesn't repeat tonight or in recent nights. */
function mathItem(kind){ return freshItem(() => mathItemRaw(kind)); }
function mathItemRaw(kind){
  const v3 = mathItem3(kind); if(v3) return v3;
  const v2 = mathItem2(kind); if(v2) return v2;
  const M = state.settings.mathMax || 10;
  if(kind==="add20" || kind==="sub20" || kind==="addtens" || kind==="subtens"){  // challenge sums, one step past her level
    let a, b, ans; const add = kind[0]==="a";
    if(kind==="add20"){ do{ a = rint(3, 12); b = rint(2, 9); }while(a+b<11 || a+b>20); ans = a+b; }
    else if(kind==="sub20"){ a = rint(11, 20); b = rint(2, 9); ans = a-b; }
    else if(kind==="addtens"){ a = 10*rint(1, 6); b = 10*rint(1, 9-a/10); ans = a+b; }
    else { a = 10*rint(3, 9); b = 10*rint(1, a/10-1); ans = a-b; }
    return {type:"choice", key:"k:"+kind, say:["What is", a, add?"plus":"minus", b], three:true,
      display:`<div class="eq">${a} ${add?"+":"−"} ${b} = <span class="q">?</span></div>`, options:numOpts(ans, 0, 100)};
  }
  if(kind==="add"){
    let a, b; do{ a = rint(0, M); b = rint(0, M-a); }while(a+b<2 || (a===0||b===0) && Math.random()<.8);
    const ans = a+b;
    return {type:"choice", key:"k:add", say:["What is", a, "plus", b], counts:false, three:true,
      display:`<div class="eq">${a} + ${b} = <span class="q">?</span></div>`,
      options:numOpts(ans, 0, M+3)};
  }
  if(kind==="sub"){
    const a = rint(2, M), b = rint(1, a), ans = a-b;
    return {type:"choice", key:"k:sub", say:["What is", a, "minus", b], three:true,
      display:`<div class="eq">${a} − ${b} = <span class="q">?</span></div>`,
      options:numOpts(ans, 0, M)};
  }
  if(kind==="make10"){
    const a = rint(1, 9);
    return {type:"choice", key:"k:make10", say:["What number goes with", a, "to make 10?"], three:true,
      display:`<div class="eq">${a} + <span class="q">?</span> = 10</div>`, options:numOpts(10-a, 0, 10)};
  }
  if(kind==="compare"){
    const hi = M===10 ? 20 : 100; let a, b; do{ a = rint(1, hi); b = rint(1, hi); }while(a===b);
    if(hi>20 && Math.random()<.5){ let t, o; do{ t = rint(1,9); o = rint(1,9); }while(t===o); a = 10*t+o; b = 10*o+t; }
    return {type:"choice", key:"k:compare", say:"Which number is bigger?", two:true,
      display:`<div class="eq" style="font-size:22px">Which number is bigger?</div>`,
      options:shuffle([{html:String(a), correct:a>b},{html:String(b), correct:b>a}])};
  }
  if(kind==="tens"){
    const top = M===10 ? 4 : 9; let t, o; do{ t = rint(1, top); o = rint(1, 9); }while(t===o);
    let h = '<div class="blocks">';
    for(let i=0;i<t;i++) h += '<span class="ten">'+"<i></i>".repeat(10)+'</span>';
    h += '<span class="ones">'+"<i></i>".repeat(o)+'</span></div>';
    return {type:"choice", key:"k:tens", say:"How many blocks?", three:true,
      display:`<div class="eq" style="font-size:20px">How many blocks?</div>${h}<div class="muted" style="font-size:14px">Each tall stick is 10.</div>`, options:numOpts(t*10+o, 0, 99)};
  }
  if(kind==="next"){
    const steps = M===10 ? [1,1,2,5,10] : [1,2,5,10,10];
    const st = pick(steps); let start;
    if(st===1) start = rint(1, M===10 ? 16 : 90); else if(st===2) start = 2*rint(0, 5); else if(st===5) start = 5*rint(0, 4); else start = 10*rint(0, M===10?3:6);
    const seq = [start, start+st, start+2*st], ans = start+3*st;
    return {type:"choice", key:"k:next", say:["What comes next?", ...seq], three:true,
      display:`<div class="eq">${seq.join(", ")}, <span class="q">?</span></div>`, options:numOpts(ans, 0, 120)};
  }
  if(kind==="shape"){
    const names = Object.keys(SHAPES);
    if(Math.random()<.5){
      const target = pick(names), others = shuffle(names.filter(n => n!==target && !(target==="square"&&n==="rectangle") && !(target==="rectangle"&&n==="square"))).slice(0,2);
      return {type:"choice", key:"k:shape", say:"Which one is a "+target+"?", three:true,
        display:`<div class="eq" style="font-size:22px">Which one is a <b>${target}</b>?</div>`,
        options:shuffle([target, ...others]).map(n => ({html:shapeSVG(n), correct:n===target}))};
    }
    const target = pick(names.filter(n => SHAPES[n].sides)), ans = SHAPES[target].sides;
    const opts = shuffle([...new Set([ans, ...shuffle([3,4,5,6,8].filter(n=>n!==ans)).slice(0,2)])]);
    return {type:"choice", key:"k:shape", say:"How many sides does a "+target+" have?", three:true,
      display:`<div class="shapebig">${shapeSVG(target)}</div><div class="eq" style="font-size:20px">How many sides does a ${target} have?</div>`,
      options:opts.map(n => ({html:String(n), correct:n===ans}))};
  }
  if(kind==="flip"){
    if(Math.random()<.5){
      const d = pick(["2","3","4","5","6","7","9"]);
      return {type:"choice", key:"k:flip", say:"Which "+d+" faces the right way?", two:true,
        options:shuffle([{html:d, correct:true},{html:`<span class="mirror">${d}</span>`, correct:false}])};
    }
    let a, b; do{ a = rint(1,9); b = rint(1,9); }while(a===b);
    const n = ""+a+b, r = ""+b+a;
    return {type:"choice", key:"k:flip", say:n, two:true, options:shuffle([{html:n, correct:true},{html:r, correct:false}])};
  }
  if(kind==="story"){
    const isAdd = Math.random()<.5, T = pick(isAdd ? STORY_ADD : STORY_SUB);
    let a, b; if(isAdd){ a = rint(1, 6); b = rint(1, Math.min(5, 10-a)); } else { a = rint(3, 10); b = rint(1, a-1); }
    const ans = isAdd ? a+b : a-b;
    const txt = `${T.s[0]} <b>${a}</b> ${T.s[1]} <b>${b}</b> ${T.s[2]}`;
    return {type:"choice", key:"k:story", say:[T.s[0], a, T.s[1], b, T.s[2]], three:true,
      display:`<div class="storytext">${txt}</div>`,
      options:numOpts(ans, 0, 12)};
  }
}

function vocabItems(short){
  const items = [], idx = state.vocabIndex % VOCAB.length;
  const learned = VOCAB.slice(0, Math.min(state.vocabIndex, VOCAB.length)).filter((_,i)=>i!==idx);
  if(learned.length && !short) items.push(vocabQ(pickWeighted(learned, 1, v=>"v:"+v[0])[0], true));
  const v = VOCAB[idx];
  items.push({type:"vocabLearn", v}, vocabQ(v, false), {type:"vocabUse", v});
  return items;
}
function vocabQ(v, review){
  const opts = shuffle([{html:esc(v[4]), correct:true, t:v[4]},{html:esc(v[5]), correct:false, t:v[5]}]);
  return {type:"choice", key:"v:"+v[0], review, text:true,
    say:[(review?"Remember the word "+v[0]+"? ":"")+v[3], ...opts.map(o => o.t)],
    display:`${review?'<div class="muted" style="font-size:16px">Remember this word?</div>':''}<div class="bigword" style="font-size:44px;font-weight:700">${esc(v[0])}</div><div style="font-size:20px">${esc(v[3])}</div>`,
    options:opts};
}

function buildSession(type){
  BUILD.used.clear(); BUILD.fp.clear();
  const S = state.settings, short = S.length==="short";
  const rounds = [], push = (id, items) => { if(items && items.length) rounds.push({id, items, retry:[], retryAdded:false}); };
  /* Openers and closers rotate (core/bookends.js): trick words, science, chess, big words or math. */
  const ends = bookendKinds(type);
  const warm = () => { const r = ends.op && openerRound(ends.op, short); if(r) push(r[0], r[1]); };
  if(type==="chess"){
    warm();
    push("tactics", chessTacticItems(short ? 3 : 4));
    push("opening", [...chessOpeningItems(1), ...(short ? [] : chessQItems(1, ["Openings"]))]);
    push("theory", chessQItems(short ? 2 : 3, CHESS_THEORY));
  }
  if(type==="reading"){
    const N = short ? {trick:5,match:3,decode:5,bd:4} : {trick:8,match:5,decode:8,bd:6};
    if(S.rounds.trick) push("trick", readItems(pickWeighted(trickPool(), N.trick, w=>"t:"+w), "t:"));
    if(S.rounds.match) push("match", pickWeighted(MATCH, N.match, set=>"m:"+set[0]).map(set => {
      const target = pick(set);
      return {type:"choice", key:"m:"+set[0], say:target, fallback:target, counts:true, options:shuffle(set).map(w => ({html:esc(w), correct:w===target}))};
    }));
    if(S.rounds.decode){
      const {real, silly} = enabledWords(), nS = S.silly && silly.length ? Math.round(N.decode/3) : 0, k = x => "d:"+parseWord(x).text;
      const chosen = pickWeighted(real, N.decode-nS, k).map(x => ({spec:x, silly:false})).concat(pickWeighted(silly, nS, k).map(x => ({spec:x, silly:true})));
      push("decode", shuffle(chosen).map(c => { const p = parseWord(c.spec); return {type:"read", key:"d:"+p.text, text:p.text, parsed:p, silly:c.silly}; }));
    }
    if(S.rounds.bd) push("bd", pickWeighted(BD_WORDS, N.bd, w=>"b:"+w).map((w, i) => bdItem(w, i % 3 === 2)));
    if(S.rounds.vocab) push("vocab", vocabItems(short));
  }
  if(type==="words"){
    warm();
    const n = short ? 3 : 5;
    push("rhyme", pickWeighted(RHYME, short ? 2 : 3, r=>"r:"+r[0]).map(r => {
      const opts = shuffle(r.slice(1));
      return {type:"choice", key:"r:"+r[0], say:["Which word rhymes with "+r[0]+"?", ...opts], fallback:"Which word rhymes with "+r[0]+"?", three:true,
        display:`<div style="font-size:18px">Which word rhymes with</div><div class="bigword" style="font-size:56px">${esc(r[0])}</div>`,
        options:opts.map(w => ({html:esc(w), correct:w===r[1]}))};
    }));
    const pool = enabledWords().real.filter(x => !x.includes("|") && !x.includes("+")).map(parseWord).filter(p => p.syls[0].toks.length<=5);
    push("sounds", pickWeighted(SOUNDS, short ? 3 : 5, x=>`pa:${x.k}:${x.w}`).map(soundItem));
    push("build", pickWeighted(pool, short ? 3 : 4, p=>"w:"+p.text).map(buildItem));
    push("wiz", pickWeighted(WIZ.map((z, i) => [z, i]), short ? 2 : 4, ([z, i])=>`vw:${z.k}:${i}`).map(([z, i]) => wizItem(z, i)));
    push("sent", pickWeighted(SENT, short ? 3 : 4, s=>"n:"+s[0]).map(s => ({type:"choice", key:"n:"+s[0], sentence:s[0], noHear:true, two:true, text:true, counts:true,
      display:`<div class="sentencebig">${esc(s[0])}</div>`,
      options:[{html:"👍 True", correct:s[1]},{html:"🤪 Silly", correct:!s[1]}]})));
  }
  if(type==="math"){
    warm();
    const pk = (kinds, n) => pickWeighted(kinds, n, k=>"k:"+k).map(mathItem);
    push("facts", Array.from({length: short?3:5}, (_, i) => mathItem(i%3===2 ? "make10" : i%2 ? "sub" : "add")));
    push("nbt", pk(["placevalue","symbols","plus10","add2d","count120","tens","compare","next","flip","between","expanded"], short?2:4));
    push("oa", pk(["missing","truefalse","threeadd","make10","doubles","family"], short?2:3));
    push("md", pk(["clock","clockpick","length","measure","graph","tally","timeword"], short?2:3));
    push("geo", pk(["shape","fraction","solid"], short?1:2));
    push("story", pk(["story","morestory","changestory","fewer"], short?1:2));
  }
  if(type==="world"){
    warm();
    const k = w => "e:"+w.id, n = short ? 3 : 4;
    // Adventure 2: Mine Lore lessons first while some are still new
    const lore = WORLD.filter(w => MINE_LORE.has(w.id)), freshLore = questIdx()===1 && lore.filter(w => !state.stats[k(w)]).length >= 4;
    // Dec 2026: Big Ideas (Einstein, Curie, atoms, space, world money) by default, with one Mine Lore lesson during Adventure 2
    const picks = S.lessons==="standard" ? pickWeighted(freshLore ? lore : WORLD, n, k)
      : pickWeighted(bigPool(), freshLore ? n-1 : n, k).concat(freshLore ? pickWeighted(lore, 1, k) : []);
    push("lesson", picks.flatMap(lessonCards));
    if(S.rounds.vocab) push("vocab", vocabItems(short));
  }
  if(type==="stories"){
    warm();
    const mi = minuteItem(); if(mi) push("minute", [mi]);
    const ps = pickPassage();
    const items = [{type:"passage", p:ps, read:1, err:new Set(), phase:"ready", key:"p:"+ps.id}];
    if(!short) items.push({type:"listen", p:ps}, {type:"passage", p:ps, read:2, err:new Set(), phase:"ready"});
    push("scroll", items);
    push("scrollq", passageQuestions(ps, short ? 3 : 4));
  }
  { const r = ends.cl && closerRound(ends.cl); if(r) push(r[0], r[1]); }
  if(S.challenges) addChallenges(type, rounds, short ? 1 : 2);
  const boss = isBossStop(stopIdx());
  if(boss) push("boss", bossItems(type));
  const maxHp = rounds.reduce((n, r) => n + r.items.filter(it => it.type!=="fact" && it.type!=="vocabLearn" && it.type!=="listen").length, 0);
  const perks = powersOn() ? prkPerks() : {rescue:0, sniff:0, shield:0};
  const P = state.settings.powerups;
  return {type, rounds, ri:0, ii:0, stars:0, right:0, total:0, vocabDone:false, hp:maxHp, maxHp, stop:stopIdx(), q:questIdx(), boss,
    bonus:0, gems:0, combo:0, bestCombo:0, firstN:0, firstOk:0, chTried:0, chSolved:0, perfect:[], comebacks:0, lucky:0,
    rescues:perks.rescue, sniffs:perks.sniff, shields:perks.shield, rescued:0, sniffed:0, shielded:0, cakes:0, flash:null, dom:{}, scroll:null,
    ember: P && joined("ember") ? 1 : 0, fire:0, embered:0, dig: P && joined("gimble") ? 1 : 0, dug:null, crits:0, bossHits:0,
    fps:[...BUILD.fp]};
}
/* Boss nights (every 5th stop): a final three-card "boss phase" mixing tonight's skills with review. */
const isBossStop = i => i % 5 === 4;
function bossItems(type){
  const out = [], tw = pickWeighted(trickPool(), 1, w=>"t:"+w)[0];
  const mk = {
    trick: () => tw && readItems([tw], "t:")[0],
    decode: () => { const {real} = enabledWords(); const x = pickWeighted(real, 1, x=>"d:"+parseWord(x).text)[0]; if(!x) return null; const p = parseWord(x); return {type:"read", key:"d:"+p.text, text:p.text, parsed:p}; },
    math: () => mathItem(pickWeighted(MATH_REVIEW, 1, k=>"k:"+k)[0]),
    sound: () => soundItem(pickWeighted(SOUNDS, 1, x=>`pa:${x.k}:${x.w}`)[0]),
    wiz: () => { const [z, i] = pickWeighted(WIZ.map((z, i) => [z, i]), 1, ([z, i])=>`vw:${z.k}:${i}`)[0]; return wizItem(z, i); },
    bd: () => bdItem(pickWeighted(BD_WORDS, 1, w=>"b:"+w)[0], Math.random() < .4),
    chess: () => chessTacticItems(1)[0],
    // review only: a lesson she has already been taught (the boss card shows no fact)
    world: () => { const taught = WORLD.filter(w => state.stats["e:"+w.id]); if(!taught.length) return mk.trick();
      const w = pickWeighted(taught, 1, w=>"e:"+w.id)[0], opts = shuffle(w.o.map((o,j) => ({html:`<span class="oe">${o[0]}</span> ${esc(o[1])}`, correct:j===0, t:o[1]})));
      return {type:"choice", key:"e:"+w.id, text:true, say:[w.q, ...opts.map(o=>o.t)], fallback:w.q, display:`<div class="factemoji" style="font-size:52px">${w.e}</div><div class="lessonq">${esc(w.q)}</div>`, options:opts}; }
  };
  const plan = {reading:["decode","math","wiz"], stories:["trick","sound","math"], math:["math","math","trick"], words:["sound","bd","math"], world:["world","decode","math"], chess:["chess","sound","math"]}[type] || ["trick","math","wiz"];
  plan.forEach(k => { const it = mk[k](); if(it){ it.boss = true; out.push(it); } });
  return out;
}
/* b or d: fill the blank from b d p q h (b and d never side by side), or judge a whole word that may have b/d swapped. */
function bdItem(w, spot){
  const at = [...w].map((c, i) => i).filter(i => i>0 && "bd".includes(w[i]) && w[i-1]!==w[i] && w[i+1]!==w[i]);
  const pos = pick(at), letter = w[pos], size = Math.min(88, Math.floor(500/w.length));
  const word = (mid, cls="") => `<span class="bigword${cls}" style="font-size:${size}px;white-space:nowrap">${esc(w.slice(0,pos))}${mid}${esc(w.slice(pos+1))}</span>`;
  const reveal = word(`<span style="color:var(--good);text-decoration:underline">${letter}</span>`, " filled pop");
  if(spot){
    const wrong = Math.random() < .5, shown = wrong ? (letter==="b" ? "d" : "b") : letter;
    return {type:"choice", key:"b:"+w, say:[w, BD_SPOT], fallback:w, counts:true, bd:true, word:w, text:true,
      display:`<div style="font-size:18px">${BD_SPOT}</div>${word(esc(shown))}`, reveal,
      options:[{html:"👍 Spelled right", correct:!wrong},{html:"✏️ Has a mistake", correct:wrong}]};
  }
  let order; do{ order = shuffle(BD_LETTERS); }while(Math.abs(order.indexOf("b") - order.indexOf("d")) < 2);
  return {type:"choice", key:"b:"+w, say:w, fallback:w, counts:true, bd:true, word:w, five:true,
    display:word('<span class="blank"></span>'), reveal, options:order.map(c => ({html:c, correct:c===letter}))};
}
/* Spelling from tiles; two-part words spell straight through both parts. Two extra tiles, b/d when relevant. */
function buildItem(p){
  const g = p.syls.flatMap(s => s.toks.map(t => t.t)), have = new Set(g.join(""));
  const extras = [];
  if(have.has("b") && !have.has("d")) extras.push("d"); else if(have.has("d") && !have.has("b")) extras.push("b");
  for(const c of shuffle("acegimnoprstu".split(""))){ if(extras.length>=2) break; if(!have.has(c) && !extras.includes(c)) extras.push(c); }
  return {type:"build", key:"w:"+p.text, word:p.text, g, splits:p.syls.slice(0, -1).map((_, k) => p.syls.slice(0, k+1).reduce((n, s) => n + s.toks.length, 0)), filled:0, mistakes:0, tiles:shuffle(g.map((t,i)=>({t, i})).concat(extras.map(t=>({t, i:-1}))))};
}
/* Challenge questions: each slot is [round id, maker]; makers return null when nothing fits her settings. */
function challengeItem(kind){
  const S = state.settings;
  if(kind==="mate2") return chessMate2Item();
  if(kind==="trick"){
    if(S.tiers[3]) return null;
    const w = pickWeighted(TRICK[3].split(" "), 1, w=>"t:"+w)[0];
    return {type:"read", key:"t:"+w, text:w, trick:true};
  }
  if(kind==="decode"){
    const p = parseWord(pickWeighted(HARD_WORDS, 1, x=>"d:"+parseWord(x).text)[0]);
    return {type:"read", key:"d:"+p.text, text:p.text, parsed:p};
  }
  if(kind==="build"){
    const pool = HARD_WORDS.concat(GROUPS.two.real.split(" ")).map(parseWord);
    return buildItem(pickWeighted(pool, 1, p=>"w:"+p.text)[0]);
  }
  if(kind==="syll"){
    const s = pickWeighted(SYLL_HARD, 1, s=>"s:"+s[0])[0];
    return {type:"choice", key:"s:"+s[0], say:s[0], fallback:s[0], three:true, display:`<div style="font-size:20px">👏 Clap this big word!</div>`,
      options:[3,4,5].map(n => ({html:`<span class="claps">${"👏".repeat(n)}</span><span>${n}</span>`, correct:n===s[1]}))};
  }
  if(kind==="world"){
    const w = pickWeighted(WORLD_HARD, 1, w=>"x:"+w.id)[0];
    const opts = shuffle(w.o.map((o,j) => ({html:`<span class="oe">${o[0]}</span> ${esc(o[1])}`, correct:j===0, t:o[1]})));
    return {type:"choice", key:"x:"+w.id, text:true, say:[w.q, ...opts.map(o=>o.t)], fallback:w.q,
      display:`<div class="factemoji" style="font-size:56px">${w.e}</div><div class="lessonq">${esc(w.q)}</div>`, options:opts};
  }
  const M = S.mathMax || 10;
  if(kind==="add") return mathItem(M===10 ? "add20" : "addtens");
  if(kind==="sub") return mathItem(M===10 ? "sub20" : "subtens");
  return null;
}
const CHALLENGE_SLOTS = {
  reading:[["trick","trick"],["decode","decode"]],
  math:[["facts","add"],["facts","sub"]],
  words:[["build","build"],["sounds","syll"]],
  stories:[["scrollq","world"]],
  world:[["lesson","world"]],
  chess:[["tactics","mate2"],["opening","mate2"]]
};
/* Openers rotate (core/bookends.js), so a challenge can also land in whichever opener ran tonight. */
const OPENER_SLOTS = [["warm","trick"],["spark","world"],["warmc","mate2"],["words2","trick"],["warmm","add"]];
function addChallenges(type, rounds, want){
  let made = 0;
  for(const [rid, kind] of shuffle((CHALLENGE_SLOTS[type] || []).concat(OPENER_SLOTS))){
    if(made >= want) break;
    const r = rounds.find(x => x.id===rid), it = r && challengeItem(kind);
    if(!it) continue;
    it.challenge = true;
    // never first in its round; lesson questions go at the end so fact cards stay next to their questions
    const at = rid==="lesson" ? r.items.length : rint(1, r.items.length);
    r.items.splice(at, 0, it); made++;
  }
}

