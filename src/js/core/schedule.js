/* ---------------- helpers ---------------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random()*a.length)];
const rint = (lo, hi) => lo + Math.floor(Math.random()*(hi-lo+1));
function todayStr(d=new Date()){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
/* Spaced repetition with variety (v5, Nov 2026). Before, an item answered right a week ago (weight up to 2.0)
   could beat one she had never seen (1.6), so the same questions kept coming back. Now:
   - never seen: 2.4, so new things come first;
   - missed: comes back soon (up to 3.5);
   - right last time: rested hard for a day (×0.12) and lightly for 3 days (×0.45);
   - mastered (3 right in a row): ×0.3, then slowly comes back as the days pass. */
function weightOf(key){
  const s = state.stats[key];
  if(!s) return 2.4;
  const acc = s.right/Math.max(1,s.seen);
  let w = 1 + 2.5*(1-acc);
  if(s.streak>=3) w *= 0.3;
  const hrs = (Date.now()-(s.last||0))/36e5;
  if(s.streak>0){ if(hrs < 20) w *= 0.12; else if(hrs < 72) w *= 0.45; }
  return w * (1 + Math.min(hrs/24, 7)/7);
}
/* Never picks the same item twice in one night (BUILD.used is cleared when a night is built), unless the pool runs out. */
function pickWeighted(items, n, keyFn){
  let pool = items.slice(); const out = [];
  const fresh = pool.filter(x => !BUILD.used.has(keyFn(x)));
  if(fresh.length >= Math.min(n, pool.length)) pool = fresh;
  while(out.length<n && pool.length){
    const ws = pool.map(x => weightOf(keyFn(x)));
    let r = Math.random()*ws.reduce((a,b)=>a+b,0), i = 0;
    while(i<ws.length-1 && (r -= ws[i]) > 0) i++;
    const x = pool.splice(i,1)[0]; out.push(x); BUILD.used.add(keyFn(x));
  }
  return out;
}
function stat(key, outcome){
  if(!key) return;
  const s = state.stats[key] || (state.stats[key] = {seen:0,right:0,fluent:0,streak:0,last:0});
  if(outcome==="skip"){ s.streak = 0; s.skips = (s.skips||0)+1; s.last = Date.now(); return; }  // Prickles' rescue: not seen, so it comes back soon
  s.seen++; s.last = Date.now();
  if(outcome==="fluent"){ s.right++; s.fluent++; s.streak++; }
  else if(outcome==="sounded"||outcome==="right"){ s.right++; if(outcome==="right") s.streak++; }
  else s.streak = 0;
}
function parseWord(spec){
  const syls = spec.split("|").map(syl => {
    let suffix = null;
    if(syl.includes("+")){ [syl, suffix] = syl.split("+"); }
    const toks = syl.split(".").map(t => t.startsWith("_") ? {t:t.slice(1), silent:true} : {t});
    return {toks, suffix};
  });
  const text = syls.map(s => s.toks.map(t=>t.t).join("") + (s.suffix||"")).join("");
  return {syls, text};
}
function trickPool(){
  const S = state.settings, set = new Set();
  [1,2,3].forEach(t => { if(S.tiers[t]) TRICK[t].split(" ").forEach(w => set.add(w)); });
  (S.custom||"").split(/[\s,]+/).map(w=>w.trim()).filter(Boolean).forEach(w => set.add(w));
  return [...set];
}
function enabledWords(){
  const S = state.settings, real = [], silly = [];
  Object.keys(GROUPS).forEach(g => { if(S.groups[g]){
    GROUPS[g].real.split(" ").filter(Boolean).forEach(x => real.push(x));
    GROUPS[g].silly.split(" ").filter(Boolean).forEach(x => silly.push(x));
  }});
  return {real, silly};
}
function streakNights(){
  const days = new Set(state.sessions.map(s=>s.d));
  let n = 0, d = new Date();
  if(!days.has(todayStr(d))) d.setDate(d.getDate()-1);
  while(days.has(todayStr(d))){ n++; d.setDate(d.getDate()-1); }
  return n;
}
const hero = () => HEROES.find(h => h.id===state.hero) || HEROES[0];
const stopIdx = () => Math.min(STOPS.length-1, Math.max(0, state.steps - state.questStart));
function nextType(){
  const T = state.settings.types, on = TYPE_ORDER.filter(t => T[t]);
  if(!on.length) return "reading";
  if(state.settings.next!=="auto" && T[state.settings.next]) return state.settings.next;
  const plan = rotationPlan();
  return plan[state.rotation % plan.length];
}
function stopIntro(i){ return i===0 && questDone(questIdx()) ? curQuest().again : STOPS[i].intro; }
/* Companions stay in the party once the quest they joined in is finished. */
function joined(id){
  for(let k=0;k<QUESTS.length;k++){
    const j = QUESTS[k].stops.findIndex(s => s.loot[3]===id); if(j<0) continue;
    return questDone(k) || (questIdx()===k && j < stopIdx());
  }
  return false;
}
const COMPANIONS = () => QUESTS.flatMap(Q => Q.stops.map(s => s.loot).filter(l => l[2]));
/* Levels 1–10 every 50 XP (unchanged), then every 80 XP up to 30. */
const prkLevel = (xp = state.prickles.xp) => Math.min(PRK_MAX, xp < 9*PRK_XP ? 1 + Math.floor(xp/PRK_XP) : 10 + Math.floor((xp - 9*PRK_XP)/PRK_XP2));
const prkXpFor = lvl => lvl <= 10 ? (lvl-1)*PRK_XP : 9*PRK_XP + (lvl-10)*PRK_XP2;
const prkStage = (lvl = prkLevel()) => PRK_STAGES.filter(s => lvl >= s[0]).length - 1;
const prkName = (lvl = prkLevel()) => PRK_STAGES[prkStage(lvl)][1];
const prkPerks = (lvl = prkLevel()) => {
  const p = {rescue: lvl>=21?5 : lvl>=14?4 : lvl>=9?3 : lvl>=5?2 : 1, sniff: lvl>=19?4 : lvl>=12?3 : lvl>=7?2 : lvl>=2?1 : 0, shield: lvl>=16?3 : lvl>=8?2 : lvl>=4?1 : 0};
  p.rescue += perkN("rescue"); p.sniff += perkN("sniff"); p.shield += perkN("shield");
  if(joined("knights")) p.shield++;   // the Hedgehog Knights' shield wall
  return p;
};
const powersOn = () => state.settings.powerups && joined("prickles");
/* Hero level and rank, from all-time stars (heroXp). */
const heroLevel = (xp = state.heroXp) => 1 + Math.floor(xp/HERO_XP);
const heroRank = (lvl = heroLevel()) => HERO_RANKS.filter(r => lvl >= r[0]).pop()[1];
const heroRankIdx = (lvl = heroLevel()) => HERO_RANKS.filter(r => lvl >= r[0]).length - 1;
/* Gear: owned pieces live in state.gear; worn pieces in state.equip {slot: id}. Companion pieces are always worn. */
const gearById = id => GEAR.find(g => g.id===id);
const slotKey = g => g.who==="hero" ? "h:"+g.slot : g.who==="prickles" ? "p:"+g.slot : "c:"+g.who;
const worn = () => GEAR.filter(g => state.gear.includes(g.id) && (g.slot==="pet" ? joined(g.who) : state.equip[slotKey(g)]===g.id));
const perkOn = k => worn().some(g => g.perk===k);
/* Perks stack: two worn pieces with the same perk count twice (luck, shields, comebacks…), so every piece she
   forges adds something. combo4, chest and gem are on/off. */
const perkN = k => worn().filter(g => g.perk===k).length;
const canOwn = g => g.who==="hero" || g.who==="prickles" || joined(g.who);
/* The forge sells what she can wear now (not legendary). */
const forgeStock = () => GEAR.filter(g => g.rar!=="legend" && !state.gear.includes(g.id) && canOwn(g));
function nextGear(){ const s = forgeStock().sort((a, b) => gearCost(a) - gearCost(b))[0]; return s ? {g:s, cost:gearCost(s)} : null; }
/* Put a new piece on if its slot is empty (or always, when asked). */
function wear(g, force){ if(g.slot==="pet") return; const k = slotKey(g); if(force || !state.equip[k]) state.equip[k] = g.id; }
/* Old saves: anything owned but not yet in a slot gets worn (her original ruby, armor, sword...). */
function autoEquip(){ state.gear.forEach(id => { const g = gearById(id); if(g) wear(g); }); }
const gearSay = g => g.say(hero());
/* Sir Prickles' and the hero's pictures (prkSVG, heroSVG) live in views/dolls.js. */
const prkBadge = (cls = "") => `<span class="prk ${cls}${prkStage()>=3?" glow":""}${prkStage()>=5?" radiant":""}">${prkSVG()}</span>`;

