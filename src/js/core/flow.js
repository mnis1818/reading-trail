/* ---------------- flow ---------------- */
/* type is her choice from the "choose" screen; without one, the choice screen opens (unless a grown-up set the next
   night, or turned choosing off, in which case the rotation decides). */
function startSession(type){
  if(!state.hero){ afterHero = "start"; view = "hero"; render(); speak(HERO_PROMPT); return; }
  if(!type && chooseOn()){ view = "choose"; render(); speak([LINES.choose, LINES.choosePick]); return; }
  clearBattle(); useQuest();
  const pickGem = !!type && type===suggestType();
  session = buildSession(type || nextType());
  session.pickGem = pickGem;
  ({math:[2], words:[2,7], world:[2], stories:[5,2]}[session.type] || [2]).forEach(loadPack);  // tonight's packs, while the story plays
  if(!session.rounds.length){ dialog(`<h3>Nothing to practice</h3><div class="muted">Turn on some rounds in Grown-ups → Settings.</div>`, [{label:"OK"}]); session = null; return; }
  view = "story"; render(); speak(stopIntro(session.stop));
}
function tickTimer(it){
  stopTimer();
  ptimer = setInterval(() => { const el = document.getElementById("ptime"); if(!el || curItemSafe()!==it){ stopTimer(); return; } el.textContent = Math.round((Date.now()-it.t0)/1000) + "s"; }, 250);
}
const curItemSafe = () => session && session.rounds[session.ri] ? curItem() : null;
function hlSentence(i){ document.querySelectorAll(".ps").forEach(e => e.classList.toggle("now", +e.dataset.s===i)); }
function readAlong(it, queue){
  const sents = sentencesOf(it.p).map(plainText);
  speak(LINES.listen, queue).then(() => { if(curItemSafe()===it) hlSentence(0); });
  sents.forEach((x, i) => speak(x, true).then(() => { if(curItemSafe()===it) hlSentence(i+1); }));
}
/* Speak the prompt, then each choice while it lights up (sound detective). */
function speakSeq(it, queue){
  const hl = i => document.querySelectorAll('[data-a="choose"]').forEach((b, j) => b.classList.toggle("hi", j===i));
  speak(it.say[0], queue).then(() => { if(curItemSafe()===it) hl(0); });
  it.say.slice(1).forEach((x, i) => speak(x, true).then(() => { if(curItemSafe()===it) hl(i+1); }));
}
function enterCard(fromIntro){
  view = "card"; render();
  const it = curItem(), q = !!fromIntro;
  if(CARD_ENTER[it.type]){ CARD_ENTER[it.type](it, q); return; }
  if(it.type==="passage"){ speak(it.read===1 ? LINES.readIt : LINES.readAgain, q); return; }
  if(it.type==="listen"){ readAlong(it, q); return; }
  if(it.seq && !it.challenge){ setTimeout(() => speakSeq(it, q), q ? 0 : 250); return; }
  if(it.challenge && !it.announced){
    it.announced = true; sfx("challenge");
    if(it.type==="read") speak(vary("challengeWord"), q);
    else speak([vary("challenge")].concat(it.type==="build" ? it.word : it.say), q);
    return;
  }
  if(it.type==="choice" && !it.noHear) setTimeout(() => speak(it.say, q), q ? 0 : 250);
  if(it.type==="build") speak(it.word, q);
  if(it.type==="fact") speak(it.w.fact, q);
  if(it.type==="vocabLearn") speak(it.v[0], q);
  if(it.type==="vocabUse") speak(`Can you use the word ${it.v[0]} in your own sentence?`, q);
}
function addStar(){ session.stars++; session.hp = Math.max(0, session.hp-1); session.hit = true; }
/* Scores an item's first attempt, exactly once: stats, star, combo and bonus stars.
   Bonus stars (combo every 5, comeback on a word she used to miss, lucky star, perfect round) never hit the enemy,
   so a perfect night still empties the health bar exactly. */
function judge(it, outcome){
  if(it.judged) return; it.judged = true;
  const r = curRound(), ok = outcome!=="miss", before = state.stats[it.key];
  const struggled = !!before && before.seen>=1 && before.right/before.seen < .6;
  stat(it.key, outcome);
  if(it.skill) stat(it.skill, outcome);
  const dm = domainOf(it.key);
  if(dm){ const t = session.dom[dm] || (session.dom[dm] = [0, 0]); t[1]++; if(ok) t[0]++; }
  if(it.skill && session.scroll){ session.scroll.qn++; if(ok) session.scroll.qok++; }
  session.firstN++; r.scored = (r.scored||0) + 1;
  if(!ok){
    r.missed = true;
    if(session.combo>=3 && session.shields>0){ session.shields--; session.shielded++; session.flash = "🛡️ Combo saved!"; }
    else session.combo = 0;
    return;
  }
  session.firstOk++; addStar();
  session.combo++; session.bestCombo = Math.max(session.bestCombo, session.combo);
  if(it.boss) session.bossHits = (session.bossHits||0) + 1;
  const notes = [], comboEvery = perkOn("combo4") ? 4 : 5;
  if(it.challenge){
    session.chSolved++; session.gems++; notes.push("✦ Gem!");
    state.chTotal = (state.chTotal||0) + 1;   // counted across nights: at most 2 challenges come in one night
    if(perkOn("gem") && state.chTotal % 3 === 0){ session.gems++; notes.push("✦✦ Bonus gem!"); }
  }
  if(struggled){ const c = 1 + perkN("comeback"); session.bonus += c; session.comebacks++; notes.push(`💪 Comeback! +${c}`); }
  if(session.combo%comboEvery===0){ session.bonus++; session.crit = true; session.crits = (session.crits||0) + 1; notes.push(`🔥 ${session.combo} in a row! +1`); }
  if(Math.random() < .06 + .03*perkN("luck")){ session.bonus++; session.lucky++; session.crit = true; notes.push("🍀 Lucky star! +1"); }
  if(session.fire > 0){ session.fire--; session.bonus++; notes.push("🐲 Happy fire! +1"); }
  if(notes.length){ session.flash = notes[0]; sfx(it.challenge ? "gem" : "combo"); }
}
const cakesLeft = () => state.inventory.honeycake - (session ? session.cakes : 0);
function cakeStar(){ addStar(); session.flash = "🍯 Yum! +1"; sfx("chime"); }
function requeue(it){ if(!it.challenge && curRound().id!=="warm" && curRound().id!=="boss") curRound().retry.push(Object.assign({}, it, {retry:true, phase:null, judged:true, cakeLive:false})); }
/* A delayed advance only happens if that card is still the one on screen (no timer can ever skip a card). */
function nextLater(it, ms){ setTimeout(() => { if(curItemSafe()===it && view==="card") next(); }, ms); }
function next(){
  const r = curRound();
  session.ii++;
  if(session.ii >= r.items.length && r.retry.length && !r.retryAdded){ r.items.push(...r.retry); r.retryAdded = true; }
  if(session.ii < r.items.length){ enterCard(); return; }
  if(r.id==="vocab") session.vocabDone = true;
  session.perfectNow = (r.scored||0)>=4 && !r.missed;
  if(session.perfectNow){ session.bonus += 1 + perkN("perfect"); session.perfect.push(r.id); }
  session.ri++; session.ii = 0;
  if(session.ri < session.rounds.length){ view = "intro"; render(); if(session.perfectNow) sfx("gem"); return; }
  finish();
}
/* Grow with her: step content up once she's consistently strong. Only ever steps up; the parent can undo it in Settings. */
const nightAcc = s => s.n ? s.ok/s.n : s.total ? s.right/s.total : null;
function growStatus(){
  const S = state.settings, avg = a => a.reduce((x, s) => x + nightAcc(s), 0) / a.length;
  const last = (type, k) => state.sessions.filter(s => (s.type||"reading")===type && nightAcc(s)!==null).slice(-k);
  const solved = keys => keys.reduce((n, k) => n + ((state.stats[k]||{}).right||0), 0);
  const r = last("reading", 3), t3 = solved(TRICK[3].split(" ").map(w => "t:"+w));
  const m = last("math", 2), m20 = solved(["k:add20","k:sub20"]);
  return [
    {id:"tier3", on:!!S.tiers[3], label:"Stretch trick words (because, friend, laugh…)",
      ready:(r.length===3 && avg(r)>=.9) || t3>=4,
      why:(r.length ? `Reading nights ${Math.round(100*avg(r))}% over the last ${r.length}` : "No Reading nights yet") + (t3 ? `, ${t3} stretch words read` : ""),
      rule:"Turns on after 3 Reading nights averaging 90%+, or once she has read 4 stretch words in challenges.",
      apply:() => { S.tiers[3] = true; }},
    {id:"math20", on:S.mathMax===20, label:"Math within 20",
      ready:(m.length===2 && avg(m)>=.9 && m20>=2) || m20>=4,
      why:(m.length ? `Number Runes nights ${Math.round(100*avg(m))}% over the last ${m.length}` : "No Number Runes nights yet") + `, ${m20} within-20 challenge${m20===1?"":"s"} solved`,
      rule:"Turns on after 2 Number Runes nights averaging 90%+ with 2 within-20 challenges solved, or 4 within-20 challenges solved.",
      apply:() => { S.mathMax = 20; }},
    (() => {
      const next = STRETCH_ORDER.find(g => !S.groups[g]);
      let ph = domainStats("phonics", 21); if(ph.n < 15) ph = domainAllTime("phonics");
      const acc = ph.n ? ph.ok/ph.n : 0;
      return {id:"stretch", on:!next, label: next ? `Next phonics pattern: ${GROUPS[next].label}` : "Stretch phonics patterns (all on)",
        ready: !!next && ph.n >= 15 && acc >= .92,
        why: ph.n ? `phonics ${Math.round(100*acc)}% over ${ph.n} answers` : "no phonics answers yet",
        rule:"Adds one new spelling pattern at a time once phonics accuracy stays at 92% or higher.",
        apply:() => { S.groups[next] = true; }};
    })()
  ];
}
function growCheck(){
  if(!state.settings.adapt) return [];
  const done = [];
  growStatus().forEach(g => { if(!g.on && g.ready){ g.apply(); state.growLog.push({d:todayStr(), msg:`${g.label} turned on (${g.why}).`}); done.push(g.label); } });
  if(state.growLog.length>50) state.growLog = state.growLog.slice(-50);
  return done;
}
function finish(){
  const S = state.settings, stop = session.stop, finale = stop===STOPS.length-1, score = session.stars + session.bonus;
  const newBest = score > state.best;
  if(newBest) state.best = score;
  state.bestCombo = Math.max(state.bestCombo||0, session.bestCombo);
  state.steps++; state.rotation++; S.next = "auto";
  if(session.vocabDone) state.vocabIndex++;
  state.inventory.honeycake = Math.max(0, state.inventory.honeycake - session.cakes);
  const firstToday = !state.sessions.some(s => s.d===todayStr());
  state.sessions.push({d:todayStr(), type:session.type, stars:score, base:session.stars, bonus:session.bonus, gems:session.gems,
    right:session.right, total:session.total, n:session.firstN, ok:session.firstOk, dom:session.dom});
  const sc = session.scroll;
  if(sc && sc.r1){
    const last = state.sessions[state.sessions.length-1];
    if(sc.r1.timed) last.wcpm = sc.r1.wcpm; last.acc = Math.round(sc.r1.acc*100)/100; last.scroll = sc.id; if(sc.r2 && sc.r2.timed) last.wcpm2 = sc.r2.wcpm;
    const rec = state.scrolls[sc.id] || (state.scrolls[sc.id] = {n:0, last:0, best:0});
    rec.n++; rec.last = Date.now(); rec.best = Math.max(rec.best, sc.r2 ? sc.r2.wcpm : sc.r1.wcpm);
    state.lastScrollKind = sc.kind;
    const comp = sc.qn ? sc.qok/sc.qn : 1;
    /* Nov 2026, from her data: at level 3 she read every word right, but her cold first reads slowed to 25 and then
       12 words a minute (her rereads stayed at 52–61). So moving up now also needs a smooth first read
       (SCROLL_UP_WCPM), and two very slow first reads in a row (under SCROLL_SLOW_WCPM) step her back a level. */
    const timed = sc.r1.timed, w = sc.r1.wcpm;
    if(sc.r1.acc >= .97 && comp >= .75 && timed && w >= SCROLL_UP_WCPM){
      state.scrollUp = (state.scrollUp||0) + 1; state.scrollSlow = 0;
      if(state.scrollUp >= 2 && state.scrollLevel < scrollMax()){ state.scrollLevel++; state.scrollUp = 0; state.growLog.push({d:todayStr(), msg:`Story Scrolls moved up to level ${state.scrollLevel} (${Math.round(sc.r1.acc*100)}% accurate at ${w} words a minute, ${Math.round(comp*100)}% of questions right).`}); }
    } else {
      state.scrollUp = 0;
      state.scrollSlow = timed && w < SCROLL_SLOW_WCPM ? (state.scrollSlow||0) + 1 : 0;
      if(sc.r1.acc < .9 && state.scrollLevel > 1){ state.scrollLevel--; state.scrollSlow = 0; state.growLog.push({d:todayStr(), msg:`Story Scrolls moved back to level ${state.scrollLevel} to keep reading smooth (${Math.round(sc.r1.acc*100)}% accurate).`}); }
      else if(state.scrollSlow >= 2 && state.scrollLevel > 1){ state.scrollLevel--; state.scrollSlow = 0; state.growLog.push({d:todayStr(), msg:`Story Scrolls moved back to level ${state.scrollLevel} so first reads can be smoother (two first reads under ${SCROLL_SLOW_WCPM} words a minute).`}); }
    }
  }
  if(state.sessions.length>300) state.sessions = state.sessions.slice(-300);
  state.recentQ = state.recentQ.concat(session.fps||[]).slice(-240);
  const q = session.q!==undefined ? session.q : questIdx();
  const res = {stars:session.stars, bonus:session.bonus, gems:session.gems, right:session.right, total:session.total, newBest, stop, finale, q,
    questNum:state.questNum, night:state.steps, bestCombo:session.bestCombo, rescued:session.rescued, chSolved:session.chSolved,
    flawless:session.firstN>=5 && session.firstOk===session.firstN && !session.rescued, boss:!!session.boss, bossHits:session.bossHits||0,
    phase:"win", chapter:!!S.chapters, chest:null, chestOpen:false, forged:[], drops:[], prk:null, hero:null, grow:[], streakGem:0, bounties:[], dug:session.dug};
  let gems = session.gems + (session.pickGem ? 1 : 0), honey = session.dug==="cake" ? 1 : 0;
  res.pickGem = !!session.pickGem;   // she chose Bramblewick's pick tonight
  if(S.powerups){  // treasure chest (wood, silver, gold or crystal), plus a bonus gem every third night in a row
    const roll = Math.random(), lucky = perkOn("chest");
    const tier = session.boss ? "crystal" : roll < (lucky ? .03 : .02) ? "crystal" : roll < (lucky ? .25 : .15) ? "gold" : roll < (lucky ? .65 : .45) ? "silver" : "wood";
    res.chest = {tier, ...({wood:{honey:1}, silver:{gem:1}, gold:Math.random()<.5 ? {gem:2} : {gem:1, honey:1}, crystal:{gem:2, honey:1}})[tier]};
    if(tier==="wood" && Math.random() < .3) res.chest.honey = 2;
    honey += res.chest.honey||0;
    gems += res.chest.gem||0;
    const streak = streakNights();
    if(firstToday && streak>=3 && streak%3===0){ res.streakGem = streak; gems++; }
    // bosses on the Deepfire Jewel quest drop legendary gear; any boss without a drop pays 2 bonus gems instead
    if(session.boss && q===1) [BOSS_DROPS[stop], BOSS_DROPS2[stop]].filter(Boolean).forEach(id => {
      const g = gearById(id); if(g && !state.gear.includes(id)){ state.gear.push(id); wear(g, true); res.drops.push(g); }
    });
    if(session.boss && !res.drops.length){ gems += 2; res.bossGems = 2; }
  }
  state.inventory.honeycake = Math.min(HONEY_MAX + 3*perkN("cake"), state.inventory.honeycake + honey);
  res.bounties = bountyCheck(session, res);
  res.bounties.forEach(b => { gems += b.reward; });
  state.gems += gems;
  if(joined("prickles")){ const from = prkLevel(); state.prickles.xp += Math.round((score + 3*session.chSolved) * (1 + .15*perkN("xp"))); res.prk = {from, to:prkLevel()}; }
  { const from = heroLevel(); state.heroXp = (state.heroXp||0) + score; res.hero = {from, to:heroLevel(), rankFrom:heroRank(from), rankTo:heroRank()}; }
  if(session.boss) state.bossWins = (state.bossWins||0) + 1;
  res.canForge = !!nextGear() && state.gems >= nextGear().cost;
  res.grow = growCheck();
  if(finale){ state.questStart = state.steps; state.questNum++; }
  FINISH_HOOKS.forEach(f => f(session, state.sessions[state.sessions.length-1]));
  lastResult = res; session = null; clearBattle(); save();
  view = "end"; render();
}
function endNext(){
  const res = lastResult;
  if(res.phase==="win" && res.chest){ res.phase = "chest"; stopAudio(); render(); return; }
  if(res.phase!=="story" && res.chapter){ res.phase = "story"; render(); speak(chapterLines(res.stop, res).concat(chapterQParts(res.stop, res))); return; }
  stopAudio(); view = "home"; render();
}

app.addEventListener("click", e => {
  const b = e.target.closest("[data-a]"); if(!b) return;
  const a = b.dataset.a;
  if(ACTIONS[a]){ ACTIONS[a](b, e); return; }
  if(a==="start") startSession();
  else if(a==="resume") resumeBattle();
  else if(a==="discardbattle") dialog(`<h3>Start over?</h3><div class="muted">Tonight's battle so far will be lost.</div>`, [{label:"Keep it", cls:"primary"},{label:"Start over", cls:"oops", fn:()=>{ clearBattle(); render(); }}]);
  else if(a==="pickhero"){ state.hero = b.dataset.v; save(); if(afterHero==="start"){ afterHero = null; startSession(); } else { view = "home"; render(); } }
  else if(a==="sethero"){ state.hero = b.dataset.v; save(); render(); }
  else if(a==="satchel") showSatchel();
  else if(a==="sayintro") speak(stopIntro(session.stop));
  else if(a==="fight"){ view = "intro"; render(); stopAudio(); loadPack(4); }
  else if(a==="go"){ const say = roundSay(curRound().id); if(curRound().id==="boss") sfx("challenge"); speak(session.perfectNow ? [vary("perfect"), say] : say); session.perfectNow = false; enterCard(true); }
  else if(a==="endnext") endNext();
  else if(a==="pstart"){ const it = curItem(); it.phase = "reading"; it.t0 = Date.now(); stopAudio(); render(); }
  else if(a==="pdone"){ const it = curItem(); it.t1 = Date.now(); it.phase = "done"; stopTimer(); render(); }
  else if(a==="pw"){ const it = curItem(); if(it.type!=="passage" || it.phase==="ready") return; const i = +b.dataset.i; it.err.has(i) ? it.err.delete(i) : it.err.add(i); if(it.phase==="done") render(); else b.classList.toggle("err"); }
  else if(a==="pnext"){
    const it = curItem(), res = passageResult(it); it.result = res; stopTimer();
    if(it.read===1){
      session.scroll = {id:it.p.id, kind:it.p.kind, r1:res, qn:0, qok:0};
      judge(it, res.acc >= .9 ? "fluent" : "miss");
      if(res.acc===1){ session.bonus++; session.flash = "💯 Every word!"; }
    } else {
      const r1 = session.scroll && session.scroll.r1; if(session.scroll) session.scroll.r2 = res;
      if(res.acc >= .9) addStar();
      if(r1 && res.timed && r1.timed && res.secs < r1.secs){ session.bonus++; session.flash = `⚡ ${r1.secs - res.secs}s faster! +1`; sfx("combo"); }
    }
    next();
  }
  else if(a==="listenagain") readAlong(curItem(), false);
  else if(a==="lookback"){ const it = curItem(); dialog(passageHTML(it.lookback, null), [{label:"Back to the question", cls:"primary"}]); }
  else if(a==="slow"){ const w = slowWordOf(curItem()); if(w) speak(V("s", w)); }
  else if(a==="gttip") dialog(`<div style="font-size:64px">🐊</div><div style="font-size:18px">The alligator's mouth always opens toward the <b>bigger</b> number. He's hungry!<br><br><b>9 &gt; 4</b> means 9 is greater than 4.<br><b>4 &lt; 9</b> means 4 is less than 9.</div>`, [{label:"Got it", cls:"primary"}]);
  else if(a==="chq"){
    const res = view==="end" ? lastResult : null, i = view==="end" ? lastResult.stop : chapterView, Q = chapterQ(i, res, res ? res.q : chapterBook); if(!Q || Q.picked!==null && Q.opts[Q.picked].ok) return;
    const j = +b.dataset.i, first = !Q.tried; Q.tried = true; Q.picked = j;
    if(first && res){
      stat(Q.key, Q.opts[j].ok ? "right" : "miss");
      const last = state.sessions[state.sessions.length-1];
      if(last){ last.dom = last.dom || {}; const t = last.dom.comp || (last.dom.comp = [0, 0]); t[1]++; if(Q.opts[j].ok) t[0]++; }
      if(Q.opts[j].ok) state.bounties.active.forEach(bt => { if(bt.kind==="domain" && bt.dom==="comp") bt.prog = Math.min(bt.target, bt.prog + 1); });   // counts toward a "story questions" bounty (paid out at the next night's end)
      save();
    }
    render(); if(Q.opts[j].ok) sfx("chime");
  }
  else if(a==="openchest"){
    const res = lastResult; if(res.chestOpen) return;
    res.chestOpen = true; render(); sfx("chest");
    if(res.drops.length || res.bounties.length || (res.hero && res.hero.to>res.hero.from) || (res.prk && res.prk.to>res.prk.from)) confetti();
    setTimeout(() => speak(chestSpeech(res)), 500);
  }
  else if(a==="saychapter") speak(view==="end" ? chapterLines(lastResult.stop, lastResult) : chapterLines(chapterView, null, chapterBook));
  else if(a==="story") showStoryList();
  else if(a==="rescue"){
    const it = curItem(); if(!openItem(it) || session.rescues<=0) return;
    session.rescues--; session.rescued++;
    if(!it.judged){ it.judged = true; stat(it.key, "skip"); curRound().missed = true; }  // a skip, not a miss: it comes back soon and the combo is safe
    it.rescuing = true; it.done = true;
    session.hp = Math.max(0, session.hp-1); session.hit = true; session.flash = "🦔 Hiyaa!";
    render(); sfx("combo"); speak(V("p", pick(PRK_RESCUE)));
    nextLater(it, 2300);
  }
  else if(a==="sniff"){
    const it = curItem(); if(!openItem(it) || !canSniff(it) || session.sniffs<=0) return;
    session.sniffs--; session.sniffed++;
    if(it.type==="choice") pick(it.options.filter(o => !o.correct && !o.state)).state = "sniffed";
    else if(it.type==="board") it.hint = boardHint(it);
    else it.hintPos = it.filled;
    render(); speak(V("p", pick(PRK_SNIFF)));
  }
  else if(a==="cake"){
    const it = curItem(); if(!cakeReady(it)) return;
    session.cakes++; it.cakeUsed = true; it.cakeLive = true; sfx("chime");
    if(it.type==="read"){ it.phase = null; const r = curRound(), k = r.retry.findIndex(x => x.key===it.key); if(k>=0) r.retry.splice(k, 1); render(); speak(vary("cake")); }
    else if(it.type==="choice"){ render(); speak(it.noHear ? vary("cake") : [vary("cake")].concat(it.say)); }
    else if(it.type==="board"){ render(); speak(vary("cake")); }
    else { it.cakeAt = it.mistakes; render(); speak([vary("cake"), it.word]); }
  }
  else if(a==="quit"){
    if(view==="story"){ stopAudio(); session = null; clearBattle(); view = "home"; render(); return; }
    askLeave();
  }
  else if(a==="home"){ stopAudio(); view="home"; render(); }
  else if(a==="tap") b.classList.toggle("tapped");
  else if(a==="read"){
    const it = curItem(), o = b.dataset.o;
    if(it.rescuing) return;
    if(it.cakeLive){  // second try after a honey cake: the star comes back, stats keep the first miss
      it.cakeLive = false;
      if(o!=="miss"){ cakeStar(); next(); } else { it.phase = "helped"; requeue(it); render(); speak(it.text); }
      return;
    }
    if(!it.retry){ session.total++; if(o!=="miss") session.right++; judge(it, o); }
    if(o==="miss"){ it.phase = "helped"; if(!it.retry) requeue(it); render(); speak(it.text); }
    else next();
  }
  else if(a==="sayword") speak(curItem().text);
  else if(a==="next") next();
  else if(a==="hear"){ const it = curItem(); if(it.seq) speakSeq(it, false); else speak(it.type==="build" ? it.word : it.say); }
  else if(a==="sayfact") speak(curItem().w.fact);
  else if(a==="fallback"){ curItem().showFallback = true; render(); }
  else if(a==="bedtrick") dialog(`<svg viewBox="0 0 220 110" style="width:100%;max-width:260px;margin:0 auto" aria-label="The word bed drawn as a bed: b is the headboard, d is the footboard"><rect x="30" y="58" width="160" height="16" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3"/><text x="110" y="92" text-anchor="middle" font-family="Andika, sans-serif" font-size="76" fill="var(--ink)">bed</text></svg><div style="font-size:18px">Make a bed with your hands! Thumbs up, fists together. <b>b</b> is the start of the bed, <b>d</b> is the end.</div>`, [{label:"Got it", cls:"primary"}]);
  else if(a==="choose"){
    const it = curItem(), o = it.options[+b.dataset.i];
    if(it.done || o.state || it.rescuing) return;
    if(o.correct){
      if(!it.tries) judge(it, "right");
      else if(it.cakeLive) cakeStar();
      if(it.counts){ session.total++; if(!it.tries) session.right++; }
      o.state = "right"; it.done = true; render();
      if(it.bd) speak(it.word);
      if(it.sentence) speak(it.sentence);
      nextLater(it, it.sentence ? 2200 : it.bd ? 1300 : it.challenge ? 1300 : 900);
    } else {
      if(!it.tries) judge(it, "miss");
      it.cakeLive = false;
      it.tries = (it.tries||0)+1; o.state = "wrong"; render();
      document.getElementById("card").classList.add("shake");
      setTimeout(() => speak(it.sentence || it.say), 250);
    }
  }
  else if(a==="btile"){
    const it = curItem(), t = it.tiles[+b.dataset.i];
    if(it.done || t.used || it.rescuing) return;
    if(t.t === it.g[it.filled]){
      t.used = true; it.filled++;
      if(it.filled >= it.g.length){
        it.done = true;
        if(!it.mistakes) judge(it, "right");
        else if(it.cakeLive && it.mistakes===it.cakeAt) cakeStar();
        render(); speak(it.word); nextLater(it, 1500);
      } else render();
    } else {
      if(!it.mistakes) judge(it, "miss");
      it.mistakes++; render();
      document.getElementById("card").classList.add("shake");
      speak(it.word);
    }
  }
  else if(a==="sayv"){ const v = curItem().v; speak(`${v[0]}. ${v[1]} ${v[2]}`); }
  else if(a==="use"){ if(b.dataset.o==="1"){ addStar(); session.usedWord = (session.usedWord||0) + 1; } next(); }
  else if(a==="tab"){ parentTab = b.dataset.v; render(); }
  else if(a==="len"){ state.settings.length = b.dataset.v; save(); render(); }
  else if(a==="math"){ state.settings.mathMax = +b.dataset.v; save(); render(); }
  else if(a==="rate"){ state.settings.rate = +b.dataset.v; save(); render(); speak("Ready to read!"); }
  else if(a==="testvoice") speak("Let's read! The enormous frog sat on a log.");
  else if(a==="reset") dialog(`<h3>Reset all progress?</h3><div class="muted">Stars, the quest map and word history will be cleared. This can't be undone.</div>`, [{label:"Cancel", cls:"soft"},{label:"Reset", cls:"oops", fn:()=>{ const s = state.settings, h = state.hero; state = DEFAULTS(); state.settings = s; state.hero = h; save(); render(); }}]);
});
app.addEventListener("change", e => {
  if(e.target.dataset.ext && CHANGE_HANDLERS[e.target.dataset.ext]){ CHANGE_HANDLERS[e.target.dataset.ext](e.target); return; }
  const el = e.target, k = el.dataset.set; if(!k) return;
  const S = state.settings;
  if(k==="round") S.rounds[el.dataset.k] = el.checked;
  else if(k==="type") S.types[el.dataset.k] = el.checked;
  else if(k==="group") S.groups[el.dataset.k] = el.checked;
  else if(k==="tier") S.tiers[el.dataset.k] = el.checked;
  else if(k==="silly") S.silly = el.checked;
  else if(k==="warmup") S.warmup = el.checked;
  else if(k==="challenges" || k==="powerups" || k==="adapt" || k==="chapters" || k==="mathReview") S[k] = el.checked;
  else if(k==="focus") S.focus[el.dataset.k] = el.checked;
  else if(k==="next") S.next = el.value;
  else return;
  save();
  if(k==="type") render();
});
app.addEventListener("input", e => {
  const el = e.target, k = el.dataset.set;
  if(k==="name"){ state.settings.name = el.value.slice(0,30); saveSoon(); }
  if(k==="custom"){ state.settings.custom = el.value.slice(0,2000); saveSoon(); }
});

render();
connectDb();
APP_START.forEach(f => { try{ f(); }catch(e){} });
/* Stop intros and core first (the story screen speaks first), then tonight's practice pack; the end-of-night pack loads when the battle starts. */
loadPack(3); loadPack(1); if(nextType()!=="reading") loadPack(2);


