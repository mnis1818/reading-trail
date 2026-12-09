/* ---------------- Choose your magic, openers and closers, Big Ideas (Dec 2026) ----------------
   - She picks tonight's kind of night herself (view "choose"). Bramblewick suggests the kind she has gone longest
     without (focus areas count extra), and choosing his pick earns a bonus gem, so the less-loved nights still come
     round. A grown-up can still set "Next night" in Settings, which skips the choice. settings.choose turns it off.
   - Openers and closers rotate night by night through trick words, Big Ideas science, chess, advanced vocabulary
     and math, skipping whatever tonight is already about (no chess opener on a chess night).
   - Wizard's Lessons draw mostly from Big Ideas (Einstein, Curie, atoms, space, coins and currencies) when
     settings.lessons is "big" (the default). */
const OPEN_KINDS = ["trick","science","chess","vocab","math"], CLOSE_KINDS = ["math","chess","science","vocab","trick"];
const KIND_CLASH = {reading:["trick"], stories:[], math:["math"], words:["vocab"], world:["science"], chess:["chess"]};
Object.assign(ROUNDS, {
  spark:{title:"Science Spark", mode:"together", kid:"A big idea to start the night!", say:"Science spark! Here's a big idea to start the night.",
    grown:"An opener from Big Ideas: Einstein and relativity, Marie Curie, atoms, space, and money and coins from around the world. Talk about it, then she answers."},
  warmc:{title:"Chess Warm-up", mode:"own", kid:"A quick chess puzzle to wake up your brain!", say:"Chess warm up! A quick puzzle to wake up your brain.",
    grown:"An opener from Chess Academy: one board puzzle and one chess question."},
  words2:{title:"Word Power", mode:"together", kid:"Big words for big thinkers!", say:"Word power! Big words for big thinkers.",
    grown:"Advanced vocabulary in a sentence (hypothesis, meticulous, counterfeit, persevere…). Read the sentence together and talk about the word."},
  warmm:{title:"Number Warm-up", mode:"own", kid:"Two quick number puzzles!", say:"Number warm up! Two quick puzzles.", grown:"An opener with two math review puzzles."},
  closec:{title:"Final Move", mode:"own", kid:"One last chess puzzle!", say:"Final move! One last chess puzzle.", grown:"A closer from Chess Academy: one board puzzle."},
  recall:{title:"Remember This?", mode:"own", kid:"Do you remember these big ideas?", say:"Remember this? Let's see what you remember.",
    grown:"A closer that asks about lessons she learned on earlier nights. Remembering something days later is what makes it stick."},
  closev:{title:"Word Power", mode:"together", kid:"Two more big words!", say:"Word power! Two more big words.", grown:"A closer with two advanced vocabulary words."},
  closet:{title:"Trick Word Finale", mode:"grownup", kid:"Read each word out loud!", say:"Trick word finale! Read each word out loud.",
    grown:ROUNDS.warm.grown}
});
Object.assign(LINES, {choose:"Choose tonight's magic!", choosePick:"Bramblewick's pick gives you a bonus gem.", pickGem:"Bramblewick's pick! Here's a bonus gem."});
EXTRA_PHRASES.push([LINES.choose, 1, "n"], [LINES.choosePick, 1, "n"], [LINES.pickGem, 4, "n"]);
ADV_VOCAB.forEach(v => { EXTRA_PHRASES.push([advVocabSay(v), 2, "n"]); v.o.forEach(o => EXTRA_PHRASES.push([o, 2, "n"])); });

/* ---- item makers ---- */
const bigPool = () => WORLD.filter(w => BIG_IDS.has(w.id));
function lessonCards(w){
  const opts = shuffle(w.o.map((o, j) => ({html:`<span class="oe">${o[0]}</span> ${esc(o[1])}`, correct:j===0, t:o[1]})));
  return [{type:"fact", w}, {type:"choice", key:"e:"+w.id, text:true, say:[w.q, ...opts.map(o => o.t)], fallback:w.q,
    display:`<div class="lessonq">${esc(w.q)}</div>`, options:opts}];
}
function recallItem(w){
  const [, q] = lessonCards(w);
  q.display = `<div class="factemoji" style="font-size:52px">${w.e}</div><div class="lessonq">${esc(w.q)}</div>`;
  return q;
}
function advVocabItem(v){
  const opts = shuffle(v.o.map((t, j) => ({t, correct:j===0})));
  return {type:"choice", key:"vw:adv:" + v.w, text:true, say:[advVocabSay(v), ...opts.map(o => o.t)], fallback:advVocabSay(v),
    display:`<span class="tag" style="background:var(--silly-soft);color:var(--silly)">big word</span><div class="bigword" style="font-size:40px;font-weight:700">${esc(v.w)}</div><div style="font-size:19px;max-width:26ch;line-height:1.4">${esc(v.s)}</div>`,
    options:opts.map(o => ({html:esc(o.t), correct:o.correct, t:o.t}))};
}
const advVocabItems = n => pickWeighted(ADV_VOCAB, n, v => "vw:adv:" + v.w).map(advVocabItem);
/* A lesson she has already been taught, for retrieval practice; a new Big Idea if there are none yet. */
function recallItems(n){
  const taught = WORLD.filter(w => state.stats["e:"+w.id] && (state.settings.lessons==="standard" || BIG_IDS.has(w.id) || MINE_LORE.has(w.id)));
  if(taught.length < n) return pickWeighted(bigPool(), 1, w => "e:"+w.id).flatMap(lessonCards);
  return pickWeighted(taught, n, w => "e:"+w.id).map(recallItem);
}

/* ---- openers and closers ---- */
function bookendKinds(type){
  const S = state.settings, n = state.steps || 0, clash = KIND_CLASH[type] || [];
  const ok = k => !clash.includes(k) && (k!=="chess" || S.types.chess!==false);
  const opens = OPEN_KINDS.filter(ok), op = S.warmup && type!=="reading" && opens.length ? opens[n % opens.length] : null;
  const closes = CLOSE_KINDS.filter(k => ok(k) && k!==op), cl = S.mathReview && closes.length ? closes[(n + 2) % closes.length] : null;
  return {op, cl};
}
function openerRound(kind, short){
  if(kind==="trick") return ["warm", readItems(pickWeighted(trickPool(), short?3:4, w=>"t:"+w), "t:")];
  if(kind==="science") return ["spark", pickWeighted(state.settings.lessons==="standard" ? WORLD : bigPool(), 1, w=>"e:"+w.id).flatMap(lessonCards)];
  if(kind==="chess") return ["warmc", [...chessTacticItems(1), ...chessQItems(1, CHESS_THEORY)]];
  if(kind==="vocab") return ["words2", advVocabItems(2)];
  if(kind==="math") return ["warmm", pickWeighted(MATH_REVIEW, 2, k=>"k:"+k).map(mathItem)];
  return null;
}
function closerRound(kind){
  if(kind==="math") return ["rune", pickWeighted(MATH_REVIEW, 2, k=>"k:"+k).map(mathItem)];
  if(kind==="chess") return ["closec", chessTacticItems(1)];
  if(kind==="science") return ["recall", recallItems(2)];
  if(kind==="vocab") return ["closev", advVocabItems(2)];
  if(kind==="trick") return ["closet", readItems(pickWeighted(trickPool(), 3, w=>"t:"+w), "t:")];
  return null;
}

/* ---- choose tonight's magic ---- */
const KID_BLURB = {reading:"Trick words, sounding out, b and d", stories:"Read a scroll out loud", math:"Number runes and puzzles",
  words:"Sounds, rhymes and word puzzles", world:"Einstein, Curie, space, coins and more", chess:"Puzzles, openings and chess ideas"};
/* Bramblewick's pick: the kind she has gone longest without; focus areas count one and a half times. */
function suggestType(){
  const T = state.settings.types, on = TYPE_ORDER.filter(t => T[t]); if(!on.length) return "reading";
  const last = {}, N = state.sessions.length, focus = new Set();
  state.sessions.forEach((s, i) => { last[s.type || "reading"] = i; });
  Object.entries(state.settings.focus || {}).forEach(([f, v]) => { if(v && FOCUS[f]) FOCUS[f].types.forEach(t => focus.add(t)); });
  const score = t => ((t in last) ? N - last[t] : N + 5) * (focus.has(t) ? 1.5 : 1);
  return on.slice().sort((a, b) => score(b) - score(a) || on.indexOf(a) - on.indexOf(b))[0];
}
const chooseOn = () => state.settings.choose!==false && state.settings.next==="auto";
function renderChoose(){
  const T = state.settings.types, on = TYPE_ORDER.filter(t => T[t]), sug = suggestType();
  app.innerHTML = `<div class="topbar"><button class="iconbtn" data-a="home" aria-label="Back to the map">←</button><div class="title">Tonight's magic</div></div>
    <div class="intro" style="gap:6px"><h2>Choose tonight's magic!</h2><div class="muted">⭐ Bramblewick's pick earns a bonus gem.</div></div>
    <div class="magicgrid">${on.map(t => `<button class="magic${t===sug ? " pick" : ""}" data-a="choosetype" data-v="${t}">
      <span class="me">${TYPES[t].e}</span><b>${esc(TYPES[t].name)}</b><span class="mb">${esc(KID_BLURB[t] || TYPES[t].blurb)}</span>
      ${t===sug ? `<span class="pickbadge">⭐ Bramblewick's pick · +1 <span class="gemc">✦</span></span>` : ""}</button>`).join("")}</div>`;
}
ACTIONS.choosetype = b => { const t = b.dataset.v; if(!state.settings.types[t]) return; startSession(t); };
FINISH_HOOKS.push((sess, entry) => { if(sess.pickGem) entry.pick = 1; });

/* ---- grown-ups ---- */
SETTINGS_PANELS.push(() => `<div class="panel"><h3>Choosing and lessons</h3><div class="checks">
  <label class="check"><input type="checkbox" data-ext="choose" ${state.settings.choose!==false ? "checked" : ""}> Let her choose tonight's kind of night (Bramblewick's pick earns a bonus gem, so every kind still comes round)</label>
  <label class="check"><input type="checkbox" data-ext="lessons" ${state.settings.lessons!=="standard" ? "checked" : ""}> Big Ideas lessons: Einstein, Marie Curie, atoms, space and world currencies (much harder; off = the original lessons)</label></div>
  <div class="muted" style="font-size:13px">Openers and closers rotate through trick words, science, chess, big words and math. Turn them off with "Start nights with an opener" and "End nights with a closer" below.</div></div>`);
CHANGE_HANDLERS.choose = el => { state.settings.choose = el.checked; save(); };
CHANGE_HANDLERS.lessons = el => { state.settings.lessons = el.checked ? "big" : "standard"; save(); };
