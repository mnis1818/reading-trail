/* ---------------- battle persistence (Oct 2026) ----------------
   Tonight's battle lives in `session`. It is written to localStorage on every render during a battle, so a
   swipe-back, app switch, reload or crash resumes on the same card with the same stars and health. */
const SKEY = LS_KEY + "-session", BATTLE_VIEWS = ["story","intro","card"];
const setReplacer = (k, v) => v instanceof Set ? {__set:[...v]} : v;
const setReviver = (k, v) => v && typeof v==="object" && Array.isArray(v.__set) ? new Set(v.__set) : v;
function persistSession(){
  try{
    if(session && BATTLE_VIEWS.includes(view)) localStorage.setItem(SKEY, JSON.stringify({session, view, savedAt:Date.now(), date:todayStr()}, setReplacer));
  }catch(e){}
}
function savedBattle(){
  try{
    const raw = localStorage.getItem(SKEY); if(!raw) return null;
    const o = JSON.parse(raw, setReviver);
    if(!o || !o.session || !o.session.rounds || (o.date!==todayStr() && Date.now() - (o.savedAt||0) > 12*3600e3)){ localStorage.removeItem(SKEY); return null; }
    return o;
  }catch(e){ return null; }
}
function clearBattle(){ try{ localStorage.removeItem(SKEY); }catch(e){} }
function resumeBattle(){
  const o = savedBattle(); if(!o) return;
  session = o.session;
  const it = session.rounds[session.ri] && session.rounds[session.ri].items[session.ii];
  if(it){ it.rescuing = false; if(it.type==="passage" && it.phase==="reading"){ it.phase = "ready"; it.t0 = it.t1 = null; it.wi = 0; } }
  if(o.view==="card" && it){ if(it.done) next(); else enterCard(); }
  else { view = o.view==="story" ? "story" : "intro"; render(); }
}
/* Write everything now when the page is being hidden or unloaded (the 700 ms save debounce could lose the last tap). */
function flushNow(){ if(saveTimer){ clearTimeout(saveTimer); saveTimer = null; save(); } persistSession(); }
document.addEventListener("visibilitychange", () => { if(document.visibilityState==="hidden") flushNow(); });
window.addEventListener("pagehide", flushNow);
/* Back gesture moves inside the app: every view change adds a history entry; during a battle, back asks first. */
let histView = null;
function trackHistory(){
  if(view===histView) return;
  try{ if(histView===null) history.replaceState({rt:view}, ""); else history.pushState({rt:view}, ""); }catch(e){}
  histView = view;
}
window.addEventListener("popstate", () => {
  if(document.querySelector(".overlay")){ document.querySelector(".overlay").remove(); }
  if(session && BATTLE_VIEWS.includes(view)){
    try{ history.pushState({rt:view}, ""); }catch(e){}
    if(view==="story"){ stopAudio(); session = null; clearBattle(); histView = null; view = "home"; render(); return; }
    askLeave(); return;
  }
  if(view==="end"){ try{ history.pushState({rt:view}, ""); }catch(e){} endNext(); return; }
  if(view==="forge"){ ACTIONS.forgeback(); return; }   // back from the forge returns to the chest if she came from there
  if(view!=="home"){ stopAudio(); histView = "home"; view = "home"; render(); }
});
function askLeave(){
  dialog(`<h3>Leave the battle?</h3><div class="muted">You can pick up right here later tonight. Or end it now and lose tonight's stars.</div>`,
    [{label:"Keep going", cls:"primary"},{label:"Pause for later", cls:"soft", fn:()=>{ stopAudio(); flushNow(); session = null; view = "home"; render(); }},
     {label:"End it", cls:"oops", fn:()=>{ stopAudio(); session = null; clearBattle(); view = "home"; render(); }}]);
}
function render(){
  useQuest(); autoEquip();
  ({home:renderHome, choose:renderChoose, hero:renderHero, story:renderStory, intro:renderIntro, card:renderCard, end:renderEnd, parent:renderParent, forge:renderForge, chapter:() => renderChapter(chapterView, null, chapterBook)})[view]();
  artify(app); persistSession(); trackHistory();
  if(view==="card") guideScroll();
  if(updateWaiting) setTimeout(maybeApplyUpdate, 0);   // a new version arrived during the battle: load it now she is home
}

/* The quest map. Quest 1 climbs up to the volcano; the Deepfire Jewel quest goes DOWN into the mountain, getting
   darker with every land, with the glowing jewel at the very bottom. */
function mapSVG(){
  const Q = curQuest(), N = STOPS.length, gap = 82, top = 110, H = N*gap + top, W = 320, cur = stopIdx();
  const fy = y => Q.down ? H - y : y;
  const pts = [];
  for(let i=0;i<N;i++) pts.push([160 + 92*Math.sin(i*0.9), fy(H - 46 - i*gap)]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for(let i=0;i<N-1;i++){
    const p0 = pts[i-1]||pts[i], p1 = pts[i], p2 = pts[i+1], p3 = pts[i+2]||p2;
    d += ` C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)},${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)},${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  let g = "";
  for(let z=0;z<6;z++){
    const yBot0 = z===0 ? H : H - 46 - z*5*gap + gap/2, yTop0 = z===5 ? 0 : H - 46 - (z*5+4)*gap - gap/2;
    const yTop = Q.down ? H - yBot0 : yTop0, yBot = Q.down ? H - yTop0 : yBot0, endZone = z===5;
    g += `<rect x="0" y="${yTop}" width="${W}" height="${yBot-yTop}" fill="var(--${Q.zone}${z+1})"/>`;
    g += `<text class="land-label${Q.down && z>=3 ? " lit" : ""}" x="12" y="${yTop + (endZone && !Q.down ? 96 : 24)}">${LANDS[z]}</text>`;
    const off = endZone && !Q.down ? 150 : 70, span = yBot - yTop - (endZone ? 170 : 100);
    Q.scenery[z].forEach((e, k) => { const y = yTop + off + k*span/3, x = k%2 ? 296 : 24; g += svgArt(e, x, y, 24, 'opacity=".45"'); });
  }
  if(Q.down){
    g += `<defs><radialGradient id="jwGlow"><stop offset="0" stop-color="#FFB347" stop-opacity=".9"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient></defs>`;
    g += `<circle cx="${W/2}" cy="${H-56}" r="70" fill="url(#jwGlow)" class="jewelglow"/>` + svgArt("💎", W/2, H - 56, 64);
    g += svgArt("🏔️", W - 40, 34, 44, 'opacity=".7"');
  } else g += svgArt(Q.end, W/2, 50, 72);
  g += `<path d="${d}" fill="none" stroke="var(--trail)" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 12"/>`;
  pts.forEach((p,i) => {
    const s = STOPS[i], boss = i%5===4;
    if(i<cur){
      g += `<circle cx="${p[0]}" cy="${p[1]}" r="22" fill="var(--surface)" stroke="var(--sun)" stroke-width="3"/>${svgArt(s.e, p[0], p[1], 26, 'opacity=".4"')}`;
      g += `<circle cx="${p[0]+16}" cy="${p[1]-16}" r="9" fill="var(--sun)"/><path d="M${p[0]+11.5},${p[1]-16} l3,3 l5.5,-6" fill="none" stroke="var(--surface)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else if(i===cur){
      g += `<g class="stop-next"><circle cx="${p[0]}" cy="${p[1]}" r="27" fill="var(--oops-soft)" stroke="var(--oops)" stroke-width="3" stroke-dasharray="6 4"/>${svgArt(s.e, p[0], p[1], 34)}</g>`;
      const hx = p[0] + (p[0]>160 ? -46 : 46);
      g += `<circle cx="${hx}" cy="${p[1]+10}" r="19" fill="var(--surface)" stroke="var(--accent)" stroke-width="3"/>${svgArt(hero().e, hx, p[1]+10, 28)}`;
    } else {
      g += `<circle cx="${p[0]}" cy="${p[1]}" r="${boss?13:9}" fill="var(--surface)" stroke="var(--trail)" stroke-width="2" ${boss?'stroke-dasharray="3 3"':''} opacity=".85"/>`;
    }
  });
  return {svg:`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Quest map, stop ${cur+1} of ${N}">${g}</svg>`, focusY: pts[cur][1]};
}

function renderHome(){
  const m = mapSVG(), cur = stopIdx(), s = STOPS[cur], name = state.settings.name.trim(), t = TYPES[nextType()], Q = curQuest();
  const title = state.hero ? `${esc(name || "Hero")} the ${esc(heroRank())}` : (name ? `${esc(name)}'s Quest` : Q.title);
  const nights = streakNights(), lvl = heroLevel(), into = state.heroXp - (lvl-1)*HERO_XP;
  app.innerHTML = `
    <div class="hello">${state.hero ? `<button class="herochip" data-a="forge" aria-label="Your hero and gear">${heroBadge()}</button>` : ""}<div style="flex:1;min-width:0"><h1>${title}</h1>
      <div class="muted" style="font-size:14px">${esc(Q.title)} · Stop ${cur+1} of ${STOPS.length} · ${LANDS[Math.floor(cur/5)]}</div>
      ${state.hero ? `<div class="xpbar" title="Level ${lvl}: ${into} of ${HERO_XP} XP"><i style="width:${Math.round(100*into/HERO_XP)}%"></i><span>Lv ${lvl}</span></div>` : ""}</div>
      <span class="relic ${Q.id}" title="The ${esc(Q.relicName)}">${Q.relic}</span></div>
    <div class="map-wrap${Q.down?" deep":""}" id="map">${m.svg}</div>
    <div class="tonight${isBossStop(cur)?" bossnight":""}"><span class="te">${chooseOn() ? "🪄" : t.e}</span><div style="flex:1;min-width:0"><div class="tl">${chooseOn() ? "Tonight: you choose!" : "Tonight: " + t.name}</div><div class="muted" style="font-size:13px">vs ${s.e} ${esc(s.name)}${isBossStop(cur)?" · ⚔️ BOSS":""}${chooseOn() ? ` · ⭐ ${esc(TYPES[suggestType()].name)} +1 ✦` : ""}</div></div></div>
    ${savedBattle() ? `<div class="tonight" style="border:2px solid var(--sun)"><span class="te">⚔️</span><div style="flex:1;min-width:0"><div class="tl">Tonight's battle is waiting!</div><div class="muted" style="font-size:13px">★ ${(() => { const b = savedBattle().session; return b.stars + (b.bonus||0); })()} stars so far</div></div></div>
    <div class="row"><button class="btn soft" style="flex:1" data-a="discardbattle">Start over</button><button class="btn primary big" style="flex:2" data-a="resume">Keep going</button></div>`
    : `<button class="btn primary big block" data-a="start">Begin the battle</button>`}
    <div class="stats">
      <span class="chip"><span class="star">★</span> Best: ${state.best}</span>
      <span class="chip">${nights} night${nights===1?"":"s"} in a row</span>
      <button class="chip" data-a="satchel">🎒 Satchel</button>
      ${state.settings.powerups && state.hero ? `<button class="chip${nextGear() && state.gems >= nextGear().cost ? " ready" : ""}" data-a="forge">⚒️ Forge <span class="gemc">✦</span>${state.gems}</button>` : ""}
      ${state.settings.powerups && state.hero ? `<button class="chip${state.bounties.active.some(bountyNew) ? " ready" : ""}" data-a="board">📋 Quests</button>` : ""}
      ${state.settings.chapters && storyUnlocked() ? `<button class="chip" data-a="story">📖 Story</button>` : ""}
    </div>
    ${HOME_NOTES.map(f => f()).join("")}
    <div class="row" style="justify-content:center">
      <button class="link hold" id="grownups" aria-label="Grown-ups: press and hold"><span class="fill"></span><span>Grown-ups (press and hold)</span></button>
    </div>`;
  const mp = document.getElementById("map");
  requestAnimationFrame(() => { const scale = mp.clientWidth/320; mp.scrollTop = m.focusY*scale - mp.clientHeight/2; });
  wireHold(document.getElementById("grownups"), () => { view="parent"; render(); });
}
function wireHold(el, fn){
  let timer = null; const fill = el.querySelector(".fill");
  const start = e => { e.preventDefault(); fill.style.transition="transform 1.1s linear"; fill.style.transform="scaleX(1)"; timer = setTimeout(() => { cancel(); fn(); }, 1100); };
  const cancel = () => { clearTimeout(timer); fill.style.transition="none"; fill.style.transform="scaleX(0)"; };
  el.addEventListener("pointerdown", start); ["pointerup","pointerleave","pointercancel"].forEach(ev => el.addEventListener(ev, cancel));
  el.addEventListener("keydown", e => { if(e.key==="Enter"||e.key===" ") fn(); });
  el.addEventListener("contextmenu", e => e.preventDefault());
}

function renderHero(){
  app.innerHTML = `<div class="intro"><h2>Choose your hero!</h2><div class="kid">${esc(curQuest().heroAsk)}</div>
    <div class="heroes">${HEROES.map(h => `<button class="herobtn${state.hero===h.id?" on":""}" data-a="pickhero" data-v="${h.id}"><span class="he">${h.e}</span><span>${h.name}</span></button>`).join("")}</div></div>`;
}

function renderStory(){
  const s = STOPS[session.stop], t = TYPES[session.type];
  app.innerHTML = `<div class="topbar"><button class="iconbtn" data-a="quit" aria-label="Back to map">✕</button><div class="title">${LANDS[Math.floor(session.stop/5)]}</div></div>
    <div class="intro story">
      <div class="enemybig">${s.e}</div>
      <h2>${esc(s.name)}</h2>
      <div class="storytext">${esc(stopIntro(session.stop))}</div>
      <span class="pill-magic">${t.e} Tonight's magic: ${t.name}</span>
    </div>
    <div class="row"><button class="btn soft" data-a="sayintro" aria-label="Hear the story">${SMALL_SPK}</button><button class="btn primary big" style="flex:1" data-a="fight">To battle!</button></div>`;
}

function curRound(){ return session.rounds[session.ri]; }
function curItem(){ return curRound().items[session.ii]; }
function battleBar(){
  const s = STOPS[session.stop], pct = session.maxHp ? 100*session.hp/session.maxHp : 0, hit = session.hit, fl = session.flash, crit = session.crit;
  session.hit = false; session.flash = null; session.crit = false;
  const zap = fl ? `<span class="zap bonus">${esc(fl)}</span>` : hit ? `<span class="zap">${hero().zap}</span>` : "";
  const dmg = hit ? `<span class="dmg${crit?" crit":""}">${crit?"CRIT!":"−1"}</span>` : "";
  const bossR = session.boss && curRound() && curRound().id==="boss";
  return `<div class="battle${bossR?" bossphase":""}"><span class="party">${heroBadge("mini")}${joined("prickles")?prkBadge():""}</span>
    <div class="hpwrap" aria-label="${esc(s.name)} health"><div class="hp" style="width:${pct}%"></div>${session.fire>0?`<span class="firebadge">🐲×${session.fire}</span>`:""}</div>
    <span class="be enemy${hit?" hit":""}${session.boss?" boss":""}">${s.e}${zap}${dmg}</span></div>`;
}
function topbar(){
  const r = curRound(), meta = ROUNDS[r.id];
  const dots = view==="card" ? r.items.map((it,i)=>`<i class="${i<session.ii?"done":i===session.ii?"now":""}"${it.challenge?' style="outline:2px solid var(--sun)"':""}></i>`).join("") : "";
  const combo = session.combo>=2 ? `<span class="combo${session.combo%5===0?" pop":""}" title="Right answers in a row">🔥${session.combo}</span>` : "";
  return `<div class="topbar"><button class="iconbtn" data-a="quit" aria-label="Stop practice">✕</button>
    <div class="title">${meta.title}</div>${combo}<span class="starcount"><span class="s">★</span>${session.stars+session.bonus}</span>${session.gems?`<span class="starcount"><span class="gemc">✦</span>${session.gems}</span>`:""}</div>
    ${battleBar()}${dots?`<div class="dots" aria-hidden="true">${dots}</div>`:""}`;
}
function renderIntro(){
  const r = curRound(), meta = ROUNDS[r.id];
  app.innerHTML = `${topbar()}
    <div class="intro${r.id==="boss"?" bossintro":""}">
      ${session.perfectNow?`<div class="banner pop">Perfect round! +${1 + perkN("perfect")} <span style="color:var(--sun)">★</span></div>`:""}
      ${r.id==="boss"?`<div class="bossart" aria-hidden="true">${STOPS[session.stop].e}</div>`:""}
      <div class="muted">Part ${session.ri+1} of ${session.rounds.length}</div>
      <span class="mode ${meta.mode}" style="align-self:center">${MODE_LABEL[meta.mode]}</span>
      <h2>${meta.title}</h2>
      <div class="kid">${meta.kid}</div>
      <div class="note">${meta.grown}</div>
    </div>
    <button class="btn primary big block" data-a="go">Let's go!</button>`;
}
function tileSize(len){ return Math.max(30, Math.min(60, Math.floor(230/Math.max(3,len)))); }
function renderCard(){
  const r = curRound(), meta = ROUNDS[r.id], it = curItem();
  let body = "", foot = "";
  if(CARD_RENDERERS[it.type]) ({body, foot} = CARD_RENDERERS[it.type](it, r));
  if(it.type==="read"){
    const tag = it.challenge ? `<span class="tag challenge">✦ Challenge!</span>` : it.retry ? `<span class="tag retry">Try again</span>` : it.silly ?`<span class="tag silly">Silly word</span>` : it.trick ? `<span class="tag trick">Trick word</span>` : "";
    let word;
    if(it.parsed){
      word = `<div class="tiles" style="font-size:${tileSize(it.text.length)}px">${it.parsed.syls.map(s => `<span class="syl">${s.toks.map(t=>`<button class="tile${t.silent?" silent":""}" data-a="tap">${esc(t.t)}</button>`).join("")}${s.suffix?`<button class="tile suffix" data-a="tap">${esc(s.suffix)}</button>`:""}</span>`).join("")}</div>`;
    } else word = `<div class="bigword" style="font-size:${Math.min(120, Math.floor(560/Math.max(2,it.text.length)))}px">${esc(it.text)}</div>`;
    body = tag + word;
    if(it.phase==="helped"){
      body += `<div class="hint pop">Say it together: <b>${esc(it.text)}</b>${it.retry||it.challenge||r.id==="warm"||r.id==="boss"?"":". It comes back at the end."}</div><button class="btn soft" data-a="sayword">${SMALL_SPK} Hear it again</button>`;
      foot = `<button class="btn primary big block" data-a="next">Next</button>`;
    } else {
      foot = `<div class="grown"><div class="label">Grown-up taps</div><div class="btns">
        <button class="btn oops" data-a="read" data-o="miss">Needs help</button>
        <button class="btn soft" data-a="read" data-o="sounded">Sounded out</button>
        <button class="btn good" data-a="read" data-o="fluent">Read it!</button></div></div>`;
    }
  }
  if(it.type==="choice"){
    const disp = it.done && it.reveal ? it.reveal : (it.display||"");
    const cls = it.text ? "" : it.two ? "two" : it.three ? "three" : it.five ? "five" : "";
    body = `${disp?`<div class="disp">${disp}</div>`:""}
      ${it.noHear?"":`<button class="hear${disp?" sm":""}" data-a="hear" aria-label="Hear it">${SPEAKER}</button>`}
      ${it.challenge?`<span class="tag challenge">✦ Challenge!</span>`:""}
      <div class="choices ${cls}">${it.options.map((o,i)=>`<button class="choice${it.text?" text":""}${o.state?" "+o.state:""}" data-a="choose" data-i="${i}" ${o.state==="wrong"||o.state==="sniffed"||it.done?"disabled":""}>${o.html}</button>`).join("")}</div>
      ${it.noHear||!it.fallback?"":`<button class="link fallback" data-a="fallback">${it.showFallback?`Grown-up, say: “${esc(it.fallback)}”`:"Can't hear it?"}</button>`}`;
    if(it.bd && !it.done) foot = `<button class="btn soft block" data-a="bedtrick">bed trick</button>`;
  }
  if(it.type==="build"){
    const sw = Math.min(52, Math.floor(290/it.g.length) - 6), sst = it.g.length>5 ? ` style="min-width:${sw}px;font-size:${Math.max(28, sw)}px"` : "";
    const slots = it.g.map((t,i) => `${it.splits && it.splits.includes(i) ? '<span style="width:12px"></span>' : ""}<span class="slot${i<it.filled?" full":""}"${sst}>${i<it.filled?esc(t):""}</span>`).join("");
    const hintAt = it.hintPos===it.filled && !it.done ? it.tiles.findIndex(t => !t.used && t.t===it.g[it.filled]) : -1;
    body = `${it.challenge?`<span class="tag challenge">✦ Challenge!</span>`:""}<button class="hear sm" data-a="hear" aria-label="Hear the word">${SPEAKER}</button>
      <div class="slots">${slots}</div>
      <div class="btiles">${it.tiles.map((t,i) => `<button class="btile${i===hintAt?" hinted":""}" data-a="btile" data-i="${i}" ${t.used||it.done?"disabled":""}>${esc(t.t)}</button>`).join("")}</div>
      ${it.done?`<div class="bigword filled pop" style="font-size:44px">${esc(it.word)}</div>`:`<button class="link fallback" data-a="fallback">${it.showFallback?`Grown-up, say: “${esc(it.word)}”`:"Can't hear it?"}</button>`}`;
  }
  if(it.type==="passage"){
    const r1 = session.scroll && session.scroll.r1, res = it.phase==="done" ? passageResult(it) : null;
    body = `<span class="tag" style="background:var(--sun-soft);color:var(--ink)">${it.read===1 ? "First read" : "Read it again"}</span>${passageHTML(it.p, it)}`;
    const gb = guideOn(it) ? guideBar(it) : clickerOn(it) ? clickerBar() : "";
    if(it.phase==="ready") foot = `${gb}<div class="hint" style="text-align:center;max-width:none">${it.read===1 ? "Grown-up: tap Start as she begins. Tap any word she misses or needs help with." : "Can she read it even more smoothly this time?"}</div><button class="btn primary big block" data-a="pstart">▶ Start reading</button>`;
    else if(it.phase==="reading") foot = `${gb}<div class="row"><span class="ptime" id="ptime">0s</span><button class="btn good big" style="flex:1" data-a="pdone">✓ Done</button></div>`;
    else {
      const cmp = it.read===2 && r1 ? (res.secs < r1.secs ? ` · <b>${r1.secs - res.secs}s faster!</b>` : res.secs===r1.secs ? " · same time" : "") : "";
      foot = `<div class="presult">${res.timed ? `${res.n} words in ${res.secs}s, ${res.e} missed → <b>${res.wcpm} words a minute</b>, ${Math.round(res.acc*100)}% right${cmp}` : `${res.e} missed, ${Math.round(res.acc*100)}% right. <b>Timing looked too quick</b>, so words per minute won't be saved this time.`}<br><span class="muted">Tap a word to fix a mark.</span></div><button class="btn primary big block" data-a="pnext">Next</button>`;
    }
  }
  if(it.type==="listen"){
    body = `<span class="tag" style="background:var(--accent-soft);color:var(--accent)">Listen and follow along</span>${passageHTML(it.p, it)}`;
    foot = `<div class="row"><button class="btn soft" data-a="listenagain" aria-label="Hear it again">${SMALL_SPK} Again</button><button class="btn primary big" style="flex:1" data-a="next">Next</button></div>`;
  }
  if(it.type==="fact"){
    const w = it.w;
    body = `<span class="tag" style="background:var(--accent-soft);color:var(--accent)">${esc(w.t)}</span>
      <div class="factemoji">${w.e}</div><div class="def">${esc(w.fact)}</div>
      <button class="btn soft" data-a="sayfact">${SMALL_SPK} Hear it again</button>`;
    foot = `<button class="btn primary big block" data-a="next">Got it!</button>`;
  }
  if(it.type==="vocabLearn"){
    const v = it.v;
    body = `<span class="tag" style="background:var(--good-soft);color:var(--good)">New word</span>
      <div class="bigword" style="font-size:${Math.min(64, Math.floor(520/v[0].length))}px;font-weight:700">${esc(v[0])}</div>
      <button class="btn soft" data-a="sayv">${SMALL_SPK} Hear what it means</button>
      <div class="def">${esc(v[1])}</div><div class="sentence">“${esc(v[2])}”</div>`;
    foot = `<button class="btn primary big block" data-a="next">Quiz me</button>`;
  }
  if(it.type==="vocabUse"){
    body = `<div style="font-size:22px;max-width:22ch;line-height:1.35">Can you use <b class="bigword">${esc(it.v[0])}</b> in your own sentence?</div>
      <div class="hint">Grown-up: a silly sentence counts. Tap the star if she used the word.</div>`;
    foot = `<div class="row"><button class="btn soft" style="flex:1" data-a="use" data-o="0">Skip</button><button class="btn good" style="flex:2" data-a="use" data-o="1">She used it! ★</button></div>`;
  }
  if(it.rescuing) body += `<div class="rescue">${prkBadge("big")}</div>`;
  const slow = (it.type==="choice" || it.type==="build") && !it.done ? slowWordOf(it) : null;
  if(slow) body += `<button class="link" data-a="slow" style="padding:2px 8px">🐢 Say it slowly</button>`;
  if(it.gt && !it.done) foot = `<button class="btn soft block" data-a="gttip">🐊 alligator trick</button>`;
  if(it.boss && !it.challenge) body = `<span class="tag boss">⚔️ Boss hit!</span>` + body.replace(/^<span class="tag[^"]*"[^>]*>[^<]*<\/span>/, "");
  app.innerHTML = `${topbar()}<span class="mode ${meta.mode}">${MODE_LABEL[meta.mode]}</span><div class="card${it.challenge?" challenge":""}${it.boss?" boss":""}${it.type==="passage"||it.type==="listen"||it.type==="minute"?" read":""}" id="card">${body}</div>${powersRow(it)}${foot}`;
  if(it.type==="passage" && it.phase==="reading") tickTimer(it);
}
/* Reading guide (Nov 2026): on Story Scrolls the text is big, one sentence per line, and the line she's on is
   lit up while the rest fades, so she doesn't lose her place. ▼ moves the light down a line (the grown-up or she
   taps it); tapping words still marks misses. It turns off once she's done, so every word can be checked. */
const guideOn = it => pointerMode()==="line" && it && it.type==="passage" && it.phase!=="done";
function guideBar(it){
  const n = sentencesOf(it.p).length, gi = it.gi||0;
  return `<div class="guidebar"><button class="btn soft" data-a="gprev" aria-label="Back one line" ${gi<=0?"disabled":""}>▲</button>
    <span class="muted">Line ${gi+1} of ${n}</span><button class="btn primary" data-a="gnext" aria-label="Next line" ${gi>=n-1?"disabled":""}>▼ Next line</button></div>`;
}
function guideScroll(){
  const c = document.getElementById("card"), el = c && c.querySelector(".pw.cur, .ps.cur, .ps.now"); if(!el) return;
  const top = el.offsetTop - c.clientHeight/2 + el.offsetHeight/2;
  try{ c.scrollTo({top:Math.max(0, top), behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); }catch(e){ c.scrollTop = Math.max(0, top); }
}
Object.assign(ACTIONS, {
  gnext: () => { const it = curItem(); if(it.type!=="passage") return; it.gi = Math.min(sentencesOf(it.p).length-1, (it.gi||0)+1); render(); },
  gprev: () => { const it = curItem(); if(it.type!=="passage") return; it.gi = Math.max(0, (it.gi||0)-1); render(); }
});
/* Item states the power-ups care about. */
const scorable = it => it.type==="read" || it.type==="choice" || it.type==="build" || it.type==="board";
const openItem = it => scorable(it) && !it.done && !it.rescuing && it.phase!=="helped" && !it.retry;
function cakeReady(it){
  if(!state.settings.powerups || cakesLeft()<=0 || it.cakeUsed || it.retry || it.done || it.rescuing) return false;
  if(it.type==="read") return it.phase==="helped";
  if(it.type==="choice") return it.tries===1 && it.options.length>=3;
  if(it.type==="build") return it.mistakes>0;
  if(it.type==="board") return it.tries===1 && !it.busy;
  return false;
}
const canSniff = it => (it.type==="choice" && it.options.length>=3 && it.options.some(o => !o.correct && !o.state)) || (it.type==="build" && it.hintPos===undefined) || (it.type==="board" && !it.hint && !it.busy);
function powersRow(it){
  if(!scorable(it) || !state.settings.powerups) return "";
  const b = [], P = powersOn();
  if(cakeReady(it)) b.push(`<button class="pbtn live" data-a="cake">🍯 Honey cake: try again for the star</button>`);
  else {
    if(P && session.rescues+session.rescued>0) b.push(`<button class="pbtn" data-a="rescue" ${openItem(it)&&session.rescues>0?"":"disabled"} aria-label="Sir Prickles rescue, ${session.rescues} left">${prkBadge()} Rescue ×${session.rescues}</button>`);
    if(P && session.sniffs+session.sniffed>0) b.push(`<button class="pbtn" data-a="sniff" ${openItem(it)&&canSniff(it)&&session.sniffs>0?"":"disabled"} aria-label="Sniff out a wrong answer, ${session.sniffs} left">👃 Sniff ×${session.sniffs}</button>`);
    if(P && session.shields+session.shielded>0) b.push(`<span class="pbtn" style="border-style:dashed" title="Keeps your combo safe after a miss">🛡️ ×${session.shields}</span>`);
    if(session.ember+session.embered>0) b.push(`<button class="pbtn ember" data-a="ember" ${openItem(it)&&session.ember>0?"":"disabled"} aria-label="Ember's happy fire: the next 3 right answers get a bonus star">🐲 Fire ×${session.ember}</button>`);
    if(session.dig>0 || session.dug) b.push(`<button class="pbtn" data-a="dig" ${openItem(it)&&session.dig>0?"":"disabled"} aria-label="Gimble digs for treasure">⛏️ Dig ×${session.dig}</button>`);
    if(cakesLeft()>0) b.push(`<span class="pbtn" style="border-style:dashed" title="Honey cakes: after a miss, try again for the star">🍯 ×${cakesLeft()}</span>`);
  }
  return b.length ? `<div class="powers">${b.join("")}</div>` : "";
}

/* End of night: lastResult.phase goes win → chest → story (each a tap), then back to the map.
   lastResult.q is the quest the battle belonged to (a finale moves questNum on before these screens show). */
const resQuest = res => QUESTS[res && res.q!==undefined ? res.q : questIdx()];
function endNextLabel(res){ return res.phase==="win" && res.chest ? "Open the treasure chest" : (res.phase!=="story" && res.chapter ? "Story time 📖" : (res.finale ? "Start a new quest" : "Back to the map")); }
function renderEnd(){
  const res = lastResult, Q = resQuest(res);
  if(res.phase==="chest") return renderChest(res);
  if(res.phase==="story") return renderChapter(res.stop, res, res.q);
  const s = Q.stops[res.stop], L = s.loot, score = res.stars + res.bonus;
  const sum = `<div class="sumrow">
      <span class="chip"><span class="star">★</span> ${score} stars${res.bonus?` <span class="muted" style="font-weight:400">(${res.bonus} bonus)</span>`:""}</span>
      ${res.gems?`<span class="chip"><span class="gemc">✦</span> ${res.gems} gem${res.gems===1?"":"s"}</span>`:""}
      ${res.bestCombo>=3?`<span class="chip">🔥 ${res.bestCombo} in a row</span>`:""}
    </div>${res.total?`<div class="muted">Read ${res.right} of ${res.total} right</div>`:""}`;
  const btn = `<button class="btn primary big block" data-a="endnext">${endNextLabel(res)}</button>`;
  if(res.finale){
    app.innerHTML = `<div class="intro">
      <div class="finale ${Q.id}" aria-hidden="true">${Q.finaleArt}</div>
      <h2>${esc(Q.finaleTitle)}</h2>
      <div class="storytext">${esc(s.win)}</div>
      <div class="banner">${Q.trophy[0]} ${esc(Q.trophy[1])}</div>
      ${sum}</div>${btn}`;
    confetti(); speak([s.win, starsPhrase(Math.min(90, score))]); return;
  }
  app.innerHTML = `<div class="intro">
      ${res.newBest?`<div class="banner pop">New personal best!</div>`:""}
      ${res.boss?`<div class="banner pop" style="background:var(--oops-soft);color:var(--oops)">⚔️ Boss defeated!</div>`:""}
      <div class="enemybig defeated" aria-hidden="true">${s.e}</div>
      <h2>You defeated ${esc(/^The /.test(s.name) ? s.name.replace(/^The /, "the ") : /^[A-Z][a-z]+ the /.test(s.name) ? s.name : "the " + s.name)}!</h2>
      <div class="storytext">${esc(s.win)}</div>
      <div class="loot pop"><span class="le">${L[0]}</span><span>${esc(L[1])}<br><span class="muted" style="font-size:13px">${L[2]?"joined your party!":"added to your satchel"}</span></span></div>
      ${sum}
    </div>${btn}`;
  if(res.newBest || res.boss) confetti();
  speak([s.win, starsPhrase(Math.min(90, score))]);
}
/* Chest tiers: wood, silver, gold, crystal (boss nights). */
const CHEST_COL = {wood:["#B86E38","#9C5B2E","#E0B44A"], silver:["#AEB7C2","#8A97A8","#F4F7FA"], gold:["#E8B83A","#C9962A","#FFF1B8"], crystal:["#7FD3F7","#5AA9E6","#E9FBFF"]};
function chestSVG(tier = "wood"){
  const [body, lid, band] = CHEST_COL[tier] || CHEST_COL.wood;
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
  <rect x="14" y="46" width="92" height="46" rx="5" fill="${body}" stroke="#5E3415" stroke-width="3"/>
  <rect x="26" y="46" width="8" height="46" fill="${band}"/><rect x="86" y="46" width="8" height="46" fill="${band}"/>
  <g class="lid"><path d="M14 48 Q14 20 60 20 Q106 20 106 48 Z" fill="${lid}" stroke="#5E3415" stroke-width="3"/>
    <path d="M26 46 Q26 26 30 24 L38 23 Q34 30 34 46Z M86 46 Q86 30 82 23 L90 24 Q94 26 94 46Z" fill="${band}"/></g>
  <rect x="52" y="42" width="16" height="18" rx="3" fill="${band}" stroke="#5E3415" stroke-width="2.5"/><circle cx="60" cy="50" r="2.6" fill="#5E3415"/>
  ${tier==="crystal" ? star4(18, 18, 7, "#E9FBFF", "spk") + star4(104, 26, 6, "#E9FBFF", "spk s2") : tier==="gold" ? star4(104, 24, 5, "#FFF1B8", "spk") : ""}
</svg>`;
}
const CHEST_SVG = chestSVG("wood");
const CHEST_NAME = {wood:"A treasure chest!", silver:"A silver chest!", gold:"A golden chest!", crystal:"A crystal chest!"};
function chestRewards(res){
  const out = [], c = res.chest;
  if(c.honey) out.push(["🍯", c.honey===1 ? "A honey cake" : c.honey+" honey cakes", "After a miss, eat one to try again for the star"]);
  if(c.gem) out.push(["✦", c.gem===1 ? "A shiny gem" : c.gem+" shiny gems", "Spend gems at Gimble's forge"]);
  if(res.dug) out.push([res.dug==="gem" ? "⛏️" : "🍯", res.dug==="gem" ? "Gimble dug up a gem" : "Gimble dug up a honey cake", ""]);
  if(res.pickGem) out.push(["⭐", "Bramblewick's pick: a bonus gem", "For choosing the night he suggested"]);
  if(res.streakGem) out.push(["✦", `Bonus gem: ${res.streakGem} nights in a row!`, ""]);
  res.drops.forEach(g => out.push([g.e, g.name, "Legendary! " + PERKS[g.perk], "legend"]));
  if(res.bossGems) out.push(["⚔️", `Boss bonus: ${res.bossGems} gems`, "For beating the boss"]);
  res.bounties.forEach(b => out.push([b.e, "Bounty done: " + b.label, `+${b.reward} gems`]));
  if(res.hero && res.hero.to > res.hero.from) out.push([heroBadge("mid"), res.hero.rankTo!==res.hero.rankFrom ? `New rank: ${res.hero.rankTo}!` : `You reached level ${res.hero.to}!`, res.hero.rankTo!==res.hero.rankFrom ? "Your magic glows brighter" : "Hero level up"]);
  if(res.prk && res.prk.to > res.prk.from) out.push([prkBadge("mid"), `${prkName(res.prk.to)} · level ${res.prk.to}`, "Sir Prickles leveled up!"]);
  if(res.grow.length) out.push(["🌱", "New magic unlocked!", "Harder spells from now on"]);
  return out;
}
function renderChest(res){
  const open = res.chestOpen, tier = res.chest.tier || "wood";
  app.innerHTML = `<div class="intro">
      <h2>${open?"Treasure!":esc(CHEST_NAME[tier])}</h2>
      <button class="chest ${tier}${open?" open":""}" data-a="openchest" aria-label="Open the treasure chest">${chestSVG(tier)}</button>
      ${open?`<div class="rewards">${chestRewards(res).map(r => `<div class="loot pop${r[3]?" "+r[3]:""}"><span class="le">${r[0]}</span><span>${esc(r[1])}${r[2]?`<br><span class="muted" style="font-size:13px">${esc(r[2])}</span>`:""}</span></div>`).join("")}</div>
        <div class="muted">${state.inventory.honeycake} honey cake${state.inventory.honeycake===1?"":"s"} · ${state.gems} gem${state.gems===1?"":"s"}${nextGear()?` · cheapest gear ${nextGear().cost} ✦`:""}</div>`
      :`<div class="kid">Tap to open it!</div>`}
    </div>${open?`${res.canForge?`<button class="btn good block" data-a="forge">⚒️ Visit the forge (${state.gems} ✦)</button>`:""}<button class="btn primary big block" data-a="endnext">${endNextLabel(res)}</button>`:""}`;
}
function chestSpeech(res){
  const c = res.chest, tier = c.tier || "wood", parts = [];
  if(tier!=="wood") parts.push(tier==="crystal" && !res.drops.length ? LINES.chest.crystalPlain : LINES.chest[tier]);
  parts.push(c.gem===2 ? (c.honey ? LINES.chest.gem2honey : LINES.chest.gem2) : c.gem && c.honey ? LINES.chest.both : c.gem ? LINES.chest.gem1 : c.honey===2 ? LINES.chest.honey2 : LINES.chest.honey1);
  if(res.pickGem) parts.push(LINES.pickGem);
  if(res.streakGem) parts.push(res.streakGem, LINES.streak);
  if(res.drops.length) parts.push(LINES.bossWin);
  res.drops.forEach(g => parts.push(gearSay(g)));
  if(res.bounties.length) parts.push(LINES.bounty);
  if(res.hero && res.hero.to > res.hero.from){ if(res.hero.rankTo!==res.hero.rankFrom && RANK_LINES[res.hero.rankTo]) parts.push(RANK_LINES[res.hero.rankTo]); else if(res.hero.to <= 120) parts.push(LINES.heroLevel, res.hero.to); else parts.push(LINES.heroLevelUp); }
  if(res.prk && res.prk.to > res.prk.from) parts.push(LINES.levelUp, res.prk.to, V("p", PRK_LEVEL_LINES[res.prk.to]));
  if(res.grow.length) parts.push(V("b", LINES.grow));
  if(res.canForge) parts.push(LINES.forgeMore);
  return parts;
}
/* Chapter i of quest q, plus (after a battle, every other night) one line about what happened tonight. */
function chapterLines(i, res, q){
  const qi = q!==undefined && q!==null ? q : res && res.q!==undefined ? res.q : questIdx(), Q = QUESTS[qi] || curQuest();
  const c = Q.chapters[i], lines = c.lines.slice(), n = res ? res.night||0 : 0;
  if(res && !res.finale && n % 2 === 0){
    const tail = res.rescued ? "rescue" : res.flawless ? "perfect" : res.bestCombo>=8 ? "combo" : res.chSolved ? "challenge" : null;
    if(tail){ const v = CHAPTER_TAILS[tail]; lines.push(v[Math.floor(n/2) % v.length]); }
  }
  return lines;
}
const WHO = {b:"Bramblewick", p:"Sir Prickles", g:"The Gloom King", m:"The Monster of Death", w:"Wren", d:"Gimble", q:"Queen Garnet", o:"Captain Splash"};
let chapterBook = 0;
function renderChapter(i, res, q){
  q = q!==undefined && q!==null ? q : res ? res.q : questIdx();
  const Q = QUESTS[q] || curQuest(), c = Q.chapters[i], lines = chapterLines(i, res, q), s = Q.stops[i];
  const who = l => l.v==="q" && q===1 && i < 24 ? "The hooded stranger" : WHO[l.v];
  const html = lines.map(l => typeof l==="string" ? `<p>${esc(l)}</p>` : `<p><span class="who ${l.v}">${who(l)}:</span> “${esc(l.t)}”</p>`).join("");
  app.innerHTML = `<div class="topbar">${res?"":`<button class="iconbtn" data-a="home" aria-label="Back to the map">←</button>`}<div class="title">${q>0?"Book "+(q+1)+" · ":""}Chapter ${i+1}</div></div>
    <div class="intro chapter">
      <div class="chapart" aria-hidden="true">${i===2 && q===0 ? prkBadge("mid") : s.loot[0]}</div>
      <h2>${esc(c.t)}</h2>
      <div class="chtext">${html}</div>
      ${c.clue?`<div class="loot clue"><span class="le">${c.clue[0]}</span><span><span class="muted" style="font-size:13px">Mystery clue</span><br>${esc(c.clue[1])}</span></div>`:""}
      ${chapterQHTML(i, res, q)}
    </div>
    <div class="row"><button class="btn soft" data-a="saychapter" aria-label="Hear the chapter">${SMALL_SPK}</button>
      <button class="btn primary big" style="flex:1" data-a="${res?"endnext":"home"}">${res&&res.finale?"Start a new quest":"Back to the map"}</button></div>`;
}
/* One listening-comprehension question under each chapter. Counts toward stats only after a real battle. */
let chq = null;
function chapterQ(i, res, q){
  q = q!==undefined && q!==null ? q : res ? res.q : questIdx();
  const Q = QUESTS[q] || curQuest(); if(!Q.chq[i]) return null;
  if(!chq || chq.i!==i || chq.res!==res || chq.q!==q) chq = {i, res, q, Q:Q.chq[i], key:Q.qkey+i, opts:shuffle(Q.chq[i].o.map((t, j) => ({t, ok:j===0}))), picked:null};
  return chq;
}
function chapterQHTML(i, res, q){
  const C = chapterQ(i, res, q); if(!C) return "";
  return `<div class="panel chq"><div class="muted" style="font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase">Story question</div>
    <div style="font-size:19px;font-weight:700">${esc(C.Q.q)}</div>
    ${C.opts.map((o, j) => { const done = C.picked!==null && C.opts[C.picked].ok, cls = done && o.ok ? " right" : C.picked===j && !o.ok ? " wrong" : "";
      return `<button class="choice text${cls}" data-a="chq" data-i="${j}" ${done || (C.picked===j && !o.ok) ? "disabled" : ""}>${esc(o.t)}</button>`; }).join("")}</div>`;
}
const chapterQParts = (i, res, q) => { const C = chapterQ(i, res, q); return C ? [LINES.chq, C.Q.q, ...C.opts.map(o => o.t)] : []; };
/* Unlocked chapters per book: finished quests are whole; the current one is up to tonight's stop. */
const bookUnlocked = k => questDone(k) ? QUESTS[k].chapters.length : questIdx()===k ? stopIdx() : 0;
function showStoryList(){
  const books = QUESTS.map((Q, k) => ({Q, k, n:bookUnlocked(k)})).filter(b => b.n);
  dialog(`<h3>📖 The story so far</h3>${books.reverse().map(({Q, k, n}) => `<div class="label" style="text-align:left">${esc(Q.book)}</div><div class="chlist">${Q.chapters.slice(0, n).map((c,i) => `<button data-ch="${i}" data-bk="${k}"><span style="font-size:24px">${Q.stops[i].loot[0]}</span><span>${i+1}. ${esc(c.t)}</span></button>`).join("")}</div>`).join("")}`, [{label:"Close", cls:"primary"}]);
  document.querySelectorAll("[data-ch]").forEach(b => b.addEventListener("click", () => { b.closest(".overlay").remove(); chapterView = +b.dataset.ch; chapterBook = +b.dataset.bk; view = "chapter"; render(); speak(chapterLines(chapterView, null, chapterBook).concat(chapterQParts(chapterView, null, chapterBook))); }));
  artify(document.querySelector(".overlay"));
}
const storyUnlocked = () => QUESTS.some((Q, k) => bookUnlocked(k) > 0);
function confetti(){
  const c = document.createElement("div"); c.className = "confetti";
  for(let i=0;i<26;i++){ const s = document.createElement("span"); s.textContent = pick(["★","✦","✧"]); s.style.left = Math.random()*100+"%"; s.style.animationDelay = (Math.random()*0.8)+"s"; s.style.fontSize = (16+Math.random()*20)+"px"; c.appendChild(s); }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3400);
}
function showSatchel(){
  const Q = curQuest(), cur = stopIdx(), got = STOPS.slice(0, cur).map(s => s.loot);
  const party = COMPANIONS().filter(l => joined(l[3])), items = got.filter(l => !l[2]);
  const partyHtml = [["you", "You!"]].concat(party).map(l => l[0]==="you"
    ? `<div class="satitem">${heroBadge("mid")}${esc(heroRank())}<br><span class="muted">Level ${heroLevel()}</span></div>`
    : l[3]==="prickles" ? `<div class="satitem">${prkBadge("mid")}${esc(prkName().split(",")[0])}<br><span class="muted">Level ${prkLevel()}</span></div>`
    : `<div class="satitem"><span>${l[0]}</span>${esc(l[1].split(" the ")[0])}</div>`).join("");
  const gear = worn(), ng = nextGear();
  const clues = Q.chapters.slice(0, storyUnlocked() ? bookUnlocked(questIdx()) : 0).filter(c => c.clue);
  const tro = trophies();
  dialog(`<h3>🎒 Your satchel</h3>
    <div class="satsec"><div class="label">Your party</div><div class="satgrid">${partyHtml}</div></div>
    <div class="satsec"><div class="label">Supplies</div><div class="satgrid">
      <div class="satitem"><span>🍯</span>${state.inventory.honeycake} honey cake${state.inventory.honeycake===1?"":"s"}</div>
      <div class="satitem"><span class="gemc">✦</span>${state.gems} gem${state.gems===1?"":"s"}</div>
      ${ng?`<div class="satitem"><span style="opacity:.5">${ng.g.e}</span>Forge from ${ng.cost} gems</div>`:""}</div></div>
    ${gear.length?`<div class="satsec"><div class="label">Gear you're wearing</div><div class="satgrid">${gear.map(g => `<div class="satitem r-${g.rar}"><span>${g.e}</span>${esc(g.who==="hero" && g.slot==="gem" ? g.name+" for your "+hero().tool : g.name)}</div>`).join("")}</div></div>`:""}
    <div class="satsec"><div class="label">Quest board</div>${bountyHTML()}</div>
    <div class="satsec"><div class="label">Treasures</div>${items.length?`<div class="satgrid">${items.map(l => `<div class="satitem"><span>${l[0]}</span>${esc(l[1])}</div>`).join("")}</div>`:`<div class="muted">Defeat enemies to find treasures!</div>`}</div>
    ${clues.length?`<div class="satsec"><div class="label">Mysteries</div>${clues.map(c => `<div class="loot clue" style="font-size:14px;padding:8px 12px"><span class="le" style="font-size:26px">${c.clue[0]}</span><span>${esc(c.clue[1])}</span></div>`).join("")}</div>`:""}
    <div class="satsec"><div class="label">Monster book</div>${bestiaryHTML()}</div>
    ${tro.length?`<div class="satsec"><div class="label">Trophies</div><div class="satgrid">${tro.map(t => `<div class="satitem"><span>${t.Q.trophy[0]}</span>${esc(t.Q.trophy[1])}${t.n>1?" × "+t.n:""}</div>`).join("")}</div></div>`:""}
    <div class="satsec"><div class="label">${esc(Q.carry)}</div><div class="satgrid"><div class="satitem"><span class="relic ${Q.id}">${Q.relic}</span>${esc(Q.relicName)}</div></div></div>`, [{label:"Close", cls:"primary"}]);
  wireBestiary(document.querySelector(".overlay"));
}
