/* ---------------- state ---------------- */
const LS_KEY = "reading-trail-v1";
/* v4 (Oct 16 2026) added: settings.focus/mathReview, types.stories, stretch phonics groups, scrolls, scrollLevel/scrollUp, lastScrollKind;
   sessions[] entries gain dom {domain:[ok,n]}, wcpm, acc.
   v3 (Oct 2026) added: settings.challenges/powerups/adapt/chapters, gems, gear, inventory, prickles, growLog, bestCombo.
   best is now the best night total (stars + bonus stars); before v3 there were no bonus stars, so old values carry over. */
/* v5 (Nov 2026) added: settings.guide (reading guide on scrolls), equip {slot: gear id}, heroXp, bounties, recentQ
   (fingerprints of recent generated questions, so they don't repeat), bossWins. Old gear ids stay valid. */
const DEFAULTS = () => ({
  v:5, updatedAt:0,
  settings:{name:"", length:"regular", rate:0.85, silly:true, warmup:true, mathMax:10, next:"auto",
    challenges:true, powerups:true, adapt:true, chapters:true, mathReview:true, minuteCheck:true, guide:true,
    choose:true, pointer:"word", lessons:"big",   // Dec 2026: she picks the night; word-by-word clicker on timed reads; Big Ideas lessons
    focus:{comp:true, fluency:true, vocab:true, sounds:true, phonics:false, math:false},
    rounds:{trick:true,match:true,decode:true,bd:true,vocab:true},
    types:{reading:true,stories:true,math:true,words:true,world:true,chess:true},
    groups:{cvc:true,dig:true,blend:true,glued:true,vce:true,team:true,r:true,two:false,end:false,oo:false,ou:false,oi:false,aw:false,y:false,kn:false,tch:false,soft:false},
    tiers:{1:true,2:true,3:false}, custom:""},
  hero:null, stats:{}, sessions:[], best:0, steps:0, vocabIndex:0, rotation:0, questStart:0, questNum:1,
  gems:0, gear:[], inventory:{honeycake:2}, prickles:{xp:0}, growLog:[], bestCombo:0,
  scrolls:{}, scrollLevel:2, scrollUp:0, lastScrollKind:null, fluency:[], minuteForce:false,
  equip:{}, heroXp:0, bounties:{active:[], done:0, seed:0}, recentQ:[], bossWins:0, chTotal:0, scrollSlow:0
});
function merge(o){
  const d = DEFAULTS();
  if(!o || typeof o!=="object") return d;
  const s = Object.assign({}, d, o), os = o.settings || {};
  s.settings = Object.assign({}, d.settings, os);
  ["rounds","types","groups","tiers","focus"].forEach(k => s.settings[k] = Object.assign({}, d.settings[k], os[k]||{}));
  s.scrolls = o.scrolls && typeof o.scrolls==="object" ? o.scrolls : {};
  s.fluency = Array.isArray(o.fluency) ? o.fluency : [];
  s.stats = o.stats || {}; s.sessions = Array.isArray(o.sessions) ? o.sessions : [];
  s.inventory = Object.assign({}, d.inventory, o.inventory||{});
  s.prickles = Object.assign({}, d.prickles, o.prickles||{});
  s.gear = Array.isArray(o.gear) ? o.gear : []; s.growLog = Array.isArray(o.growLog) ? o.growLog : [];
  s.equip = o.equip && typeof o.equip==="object" ? Object.assign({}, o.equip) : {};
  s.bounties = Object.assign({}, d.bounties, o.bounties||{}); if(!Array.isArray(s.bounties.active)) s.bounties.active = [];
  s.recentQ = Array.isArray(o.recentQ) ? o.recentQ.slice(-240) : [];
  /* v5: hero XP starts from the stars she has already earned, so her rank reflects the work she's done. */
  if(o.heroXp===undefined) s.heroXp = s.sessions.reduce((n, x) => n + (x.stars||0), 0);
  /* v5: Sir Prickles was capped at level 10 (450 XP) but kept collecting XP. Start him just past 450, so levels
     11–30 each get their own celebration instead of jumping several at once on the first night. */
  if((o.v||0) < 5 && s.prickles.xp > 450) s.prickles.xp = 450 + Math.min(s.prickles.xp - 450, 60);
  /* v5: questNum used to count Potato Quest runs (2 = replaying the potato road). Now 2 means the Deepfire Jewel, so
     a v4 save that finished the Potato Quest starts the Jewel at stop 1 instead of part-way through it. */
  if((o.v||0) < 5 && (o.questNum||1) > 1){ s.questNum = 2; s.questStart = s.steps; }
  s.v = Math.max(d.v, o.v||0);
  return s;
}
function loadLocal(){ try{ const raw = localStorage.getItem(LS_KEY); return raw ? merge(JSON.parse(raw)) : null; }catch(e){ return null; } }
let state = loadLocal() || DEFAULTS();
let db = null, dbRef = null, writing = Promise.resolve(), saveTimer = null;
function save(){
  state.updatedAt = Date.now();
  try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){}
  if(typeof syncSoon==="function") syncSoon();
  if(dbRef){
    const body = JSON.parse(JSON.stringify(state));
    writing = writing.then(() => dbRef.set(body)).catch(err => { if(err && err.code==="invalid_argument") dbRef = null; });
  }
}
function saveSoon(){ clearTimeout(saveTimer); saveTimer = setTimeout(() => { saveTimer = null; save(); }, 700); }
async function connectDb(){
  try{
    if(!window.claude || !window.claude.use) return;
    db = await window.claude.use("db");
    if(!db) return;
    const ref = db.doc("progress/main");  // not dbRef yet: saves before this load finishes must not reach the database
    const snap = await ref.get();
    const remote = snap.exists ? snap.data() : null;
    /* A device that has never synced (new phone, cleared storage) must not overwrite saved progress just because
       a tap before this load made its blank state look newer: it takes the database copy unless it got further. */
    let synced = false; try{ synced = localStorage.getItem(LS_KEY+"-synced")==="1"; }catch(e){}
    const takeRemote = remote && ((remote.updatedAt||0) > (state.updatedAt||0) || (!synced && (remote.steps||0) >= (state.steps||0)));
    dbRef = ref;
    try{ localStorage.setItem(LS_KEY+"-synced", "1"); }catch(e){}
    if(takeRemote){
      state = merge(JSON.parse(JSON.stringify(remote)));
      try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){}
      if(view==="home" || view==="parent") render();
    } else if(state.updatedAt > 0) save();
  }catch(e){ dbRef = null; }
}

