/* ---------------- helpers ---------------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random()*a.length)];
const rint = (lo, hi) => lo + Math.floor(Math.random()*(hi-lo+1));
function todayStr(d=new Date()){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function weightOf(key){
  const s = state.stats[key];
  if(!s) return 1.6;
  const acc = s.right/Math.max(1,s.seen);
  let w = 1 + 2.5*(1-acc);
  if(s.streak>=3) w *= 0.3;
  const days = (Date.now()-(s.last||0))/864e5;
  return w * (1 + Math.min(days,7)/7);
}
function pickWeighted(items, n, keyFn){
  const pool = items.slice(), out = [];
  while(out.length<n && pool.length){
    const ws = pool.map(x => weightOf(keyFn(x)));
    let r = Math.random()*ws.reduce((a,b)=>a+b,0), i = 0;
    while(i<ws.length-1 && (r -= ws[i]) > 0) i++;
    out.push(pool.splice(i,1)[0]);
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
function stopIntro(i){ return i===0 && state.questNum>1 ? QUEST_AGAIN : STOPS[i].intro; }
/* Companions stay in the party once a quest is finished. */
function joined(id){ return state.questNum>1 || STOPS.findIndex(s => s.loot[3]===id) < stopIdx(); }
const prkLevel = (xp = state.prickles.xp) => Math.min(PRK_MAX, 1 + Math.floor(xp/PRK_XP));
const prkStage = (lvl = prkLevel()) => PRK_STAGES.filter(s => lvl >= s[0]).length - 1;
const prkName = (lvl = prkLevel()) => PRK_STAGES[prkStage(lvl)][1];
const prkPerks = (lvl = prkLevel()) => ({rescue: lvl>=9?3 : lvl>=5?2 : 1, sniff: lvl>=7?2 : lvl>=2?1 : 0, shield: lvl>=8?2 : lvl>=4?1 : 0});
const powersOn = () => state.settings.powerups && joined("prickles");
function nextGear(){
  for(let i=0;i<GEAR.length;i++){ const g = GEAR[i]; if(!state.gear.includes(g.id) && (g.who==="hero" || joined(g.who))) return {g, cost:gearCost(state.gear.length)}; }
  return null;
}
const gearSay = g => g.say(hero());
/* Sir Prickles as inline SVG: stage 0 plain, 1 knight helmet, 2 + red cape, 3 archmage hat and purple cape. Gear adds armor, sword, medal. */
function prkSVG(lvl = prkLevel(), gear = state.gear){
  const st = prkStage(lvl), has = id => gear.includes(id);
  const cape = st>=2 ? `<path d="M34 52 Q18 78 30 94 L66 94 Q56 72 60 50 Z" fill="${st>=3?"#6B3FA0":"#B3262E"}"/>` : "";
  const hat = st>=3 ? `<path d="M70 55 L90 6 L106 55 Z" fill="#5B3B9A"/><ellipse cx="88" cy="55" rx="21" ry="4.5" fill="#46297E"/><path d="M86 30 l2 4 4 .5 -3 3 1 4 -4-2 -4 2 1-4 -3-3 4-.5z" fill="#F0C24B"/><circle cx="96" cy="44" r="2" fill="#F0C24B"/>`
    : st>=1 ? `<path d="M70 55 Q87 30 104 55 Z" fill="#AEB7C2" stroke="#6E7884" stroke-width="2"/><path d="M86 38 Q78 22 92 17 Q87 28 90 38Z" fill="#C0392B"/>` : "";
  return `<svg viewBox="0 0 124 100" role="img" aria-label="${esc(prkName(lvl))}">${cape}
    <path d="M18 76 L8 68 L19 63 L10 53 L23 50 L16 38 L30 39 L28 26 L41 31 L43 18 L53 28 L59 16 L64 29 L73 22 L74 35 L84 33 L80 46 L90 48 L82 57 Z" fill="#6B4423"/>
    <ellipse cx="55" cy="68" rx="36" ry="22" fill="#8B5A2B"/>
    <path d="M68 50 Q98 52 110 68 Q99 82 70 84 Q60 67 68 50Z" fill="#EBCB9B"/>
    ${has("armor")?`<path d="M58 60 Q62 84 82 84 Q72 72 74 58 Z" fill="#C8CFD8" stroke="#7C8796" stroke-width="2"/>`:""}
    ${has("medal")?`<path d="M74 66 l-4 8 h8z" fill="#2F5E46"/><circle cx="74" cy="77" r="5" fill="#F0C24B" stroke="#B8860B" stroke-width="1.5"/>`:""}
    <circle cx="76" cy="52" r="5" fill="#C9A06A"/>
    <circle cx="110" cy="68" r="4.5" fill="#2A1A0E"/><circle cx="90" cy="61" r="3.4" fill="#2A1A0E"/><circle cx="91.2" cy="59.8" r="1.1" fill="#fff"/>
    <ellipse cx="84" cy="71" rx="4.5" ry="2.6" fill="#F2A0A0" opacity=".75"/>
    <ellipse cx="44" cy="89" rx="7" ry="4" fill="#5A3A1E"/><ellipse cx="72" cy="89" rx="7" ry="4" fill="#5A3A1E"/>
    ${has("sword")?`<path d="M100 84 L120 50" stroke="#DDE3EA" stroke-width="3.5" stroke-linecap="round"/><path d="M97 78 L106 83" stroke="#B8860B" stroke-width="3" stroke-linecap="round"/><circle cx="120" cy="48" r="2.5" fill="#F0C24B"/>`:""}
    ${hat}</svg>`;
}
const prkBadge = (cls = "") => `<span class="prk ${cls}${prkStage()>=3?" glow":""}">${prkSVG()}</span>`;

