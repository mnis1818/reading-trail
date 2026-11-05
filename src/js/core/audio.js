/* ---------------- speech ----------------
   Recorded clips play through Web Audio, which works everywhere, including in-app viewers with no built-in
   speech. The phone's own voice is only a fallback for a missing clip. */
const normKey = t => String(t).toLowerCase().replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim();
const partText = p => p && typeof p==="object" ? p.t : String(p);
const clipKey = p => p && typeof p==="object" && p.v && p.v!=="n" ? p.v+":"+normKey(p.t) : normKey(partText(p));
/* Clips are individual MP3 files under audio/, listed in audio/manifest.json as {clipKey: [file, pack]}
   (built by scripts/convert-audio.mjs). The service worker precaches them all, so after the first visit
   every line plays offline. Pack numbers are kept for the Grown-ups voice check. */
const PACK_COUNT = 7;
let manifest = null, manifestJob = null, packStatus = {}, actx = null, bufCache = {}, playToken = 0, curSrc = null, chain = Promise.resolve(), fallbackCount = 0;
function loadManifest(){
  if(!manifestJob) manifestJob = fetch("audio/manifest.json").then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(m => { manifest = m; Object.values(m).forEach(([f, n]) => { packStatus[n] = (packStatus[n]||0) + 1; }); })
    .catch(e => { manifest = {}; for(let n=1; n<=PACK_COUNT; n++) packStatus[n] = "failed (" + e + ")"; });
  return manifestJob;
}
const loadPack = () => loadManifest(), loadPacks = () => loadManifest();   // callers unchanged; clips load one file at a time
function audioCtx(){
  if(!actx){ const C = window.AudioContext || window.webkitAudioContext; if(C){ try{ actx = new C(); }catch(e){} } }
  return actx;
}
function unlockAudio(){
  const c = audioCtx(); if(!c) return;
  try{ if(c.state!=="running") c.resume().catch(()=>{}); const b = c.createBuffer(1,1,22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); }catch(e){}
}
document.addEventListener("pointerdown", unlockAudio, true);
document.addEventListener("keydown", unlockAudio, true);
function getBuf(key){
  if(bufCache[key]) return bufCache[key];
  bufCache[key] = loadManifest().then(() => {
    const e = manifest[key], c = audioCtx(); if(!e || !c) return null;
    return fetch("audio/" + e[0]).then(r => r.ok ? r.arrayBuffer() : null)
      .then(ab => ab && new Promise(res => { try{ const pr = c.decodeAudioData(ab, res, () => res(null)); if(pr && pr.catch) pr.catch(() => res(null)); }catch(err){ res(null); } }))
      .catch(() => null);
  });
  return bufCache[key];
}
const rateFactor = () => 1 + ((state.settings.rate || 0.85) - 0.85) * 0.8;
let voice = null;
function chooseVoice(){
  try{
    const vs = speechSynthesis.getVoices().filter(v => /^en[-_]US/i.test(v.lang));
    const pref = ["Samantha","Google US English","Microsoft Aria","Microsoft Jenny","Ava","Allison"];
    voice = vs.find(v => pref.some(p => v.name.includes(p))) || vs.find(v=>v.localService) || vs[0] || null;
  }catch(e){}
}
try{ chooseVoice(); speechSynthesis.addEventListener("voiceschanged", chooseVoice); }catch(e){}
function phoneVoice(text){
  return new Promise(res => {
    try{
      if(!("speechSynthesis" in window)) return res();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = state.settings.rate || 0.85; u.lang = "en-US"; if(voice) u.voice = voice;
      u.onend = res; u.onerror = res; setTimeout(res, 800 + text.length*120);
      speechSynthesis.speak(u);
    }catch(e){ res(); }
  });
}
async function playOne(part, token){
  const buf = await getBuf(clipKey(part));
  if(token !== playToken) return;
  if(!buf){ fallbackCount++; return phoneVoice(partText(part)); }
  const c = audioCtx();
  try{ if(c.state !== "running") await c.resume(); }catch(e){}
  if(token !== playToken) return;
  return new Promise(res => {
    try{
      const src = c.createBufferSource(), rate = rateFactor();
      src.buffer = buf; src.playbackRate.value = rate; src.connect(c.destination);
      src.onended = res; curSrc = src; src.start(0);
      setTimeout(res, buf.duration*1000/rate + 400);
    }catch(e){ res(); }
  });
}
function stopAudio(){
  playToken++;
  if(curSrc){ try{ curSrc.stop(); }catch(e){} curSrc = null; }
  try{ speechSynthesis.cancel(); }catch(e){}
}
function speak(parts, queue){
  parts = (Array.isArray(parts) ? parts : [parts]).map(p => p && typeof p==="object" ? p : String(p));
  if(!queue){ stopAudio(); chain = Promise.resolve(); }
  const token = playToken;
  chain = chain.then(async () => { for(const p of parts){ if(token !== playToken) return; await playOne(p, token); } }).catch(() => {});
  return chain;
}
const starsPhrase = n => n===1 ? "1 star!" : n+" stars!";

/* Every phrase the app can say; used to build the audio packs. Returns [phrase, packNumber, voice]. */
function allPhrases(){
  const out = new Map(), add = (t, p=1, v="n") => { const k = clipKey(V(v, t)); if(!out.has(k)) out.set(k, [t, p, v]); };
  Object.values(ROUNDS).forEach(r => add(r.say));
  Object.values(TRICK).forEach(l => l.split(" ").forEach(w => add(w)));
  Object.values(GROUPS).forEach(g => (g.real+" "+g.silly).split(" ").filter(Boolean).forEach(x => add(parseWord(x).text)));
  MATCH.forEach(set => set.forEach(w => add(w)));
  BD_WORDS.forEach(w => add(w)); add(BD_SPOT); add(ROUNDS.bd.say);
  VOCAB.forEach(v => { add(v[0]); add(v[3]); add(`${v[0]}. ${v[1]} ${v[2]}`); add("Remember the word "+v[0]+"? "+v[3]); add(`Can you use the word ${v[0]} in your own sentence?`); v.slice(4,6).forEach(o => add(o)); });
  for(let n=0;n<=90;n++) add(starsPhrase(n));
  QUESTS[0].stops.forEach(s => { add(s.intro, 3); add(s.win, 3); });
  add(QUEST_AGAIN, 3); add(HERO_PROMPT); add("Ready to read!"); add("Let's read! The enormous frog sat on a log.");
  RHYME.forEach(r => { add("Which word rhymes with "+r[0]+"?", 2); r.slice(1).forEach(w => add(w, 2)); });
  SYLL.forEach(s => add(s[0], 2));
  SENT.forEach(s => add(s[0], 2));
  MATH_PHRASES.forEach(p => add(p, 2));
  for(let n=0;n<=120;n++) add(String(n), 2);
  ["2","3","4","5","6","7","9"].forEach(d => add("Which "+d+" faces the right way?", 2));
  Object.keys(SHAPES).forEach(k => { add("Which one is a "+k+"?", 2); if(SHAPES[k].sides) add("How many sides does a "+k+" have?", 2); });
  STORY_ADD.concat(STORY_SUB).forEach(t => t.s.forEach(p => add(p, 2)));
  WORLD.forEach(w => { add(w.fact, 2); add(w.q, 2); w.o.forEach(o => add(o[1], 2)); });
  // challenges
  add(LINES.challenge); add(LINES.challengeWord); add(LINES.perfect); add(LINES.cake);
  HARD_WORDS.forEach(x => add(parseWord(x).text));
  SYLL_HARD.forEach(s => add(s[0], 2));
  WORLD_HARD.forEach(w => { add(w.q, 2); w.o.forEach(o => add(o[1], 2)); });
  // end of night: chest, gear, Sir Prickles' levels, chapters
  const addV = (p, pk=4) => typeof p==="string" ? add(p, pk) : add(p.t, pk, p.v);
  PRK_RESCUE.concat(PRK_SNIFF).forEach(t => add(t, 1, "p"));
  Object.values(PRK_LEVEL_LINES).forEach(t => add(t, 4, "p"));
  add(LINES.levelUp, 4); add(LINES.streak, 4); add(LINES.grow, 4, "b");
  Object.values(LINES.chest).forEach(t => add(t, 4));
  GEAR.forEach(g => HEROES.forEach(h => addV(g.say(h))));
  QUESTS[0].chapters.forEach(c => c.lines.forEach(l => addV(l)));
  Object.values(CHAPTER_TAILS).forEach(v => v.forEach(l => addV(l)));
  // v4: math strands, sound detective, word wizardry, story scrolls, chapter questions, slow words
  MATH_PHRASES2.forEach(t => add(t, 2));
  GRAPHS.forEach(g => graphQs(g).forEach(t => add(t, 2)));
  MORE_STORY.concat(CHANGE_STORY).forEach(t => t.s.forEach(x => add(x, 2)));
  SOUNDS.forEach(x => { add(soundPrompt(x), 7); (x.o||[]).forEach(w => add(w, 7)); });
  WIZ.forEach(z => { add(z.q, 7); z.o.forEach(o => add(wizSpoken(o), 7)); });
  PASSAGES.forEach(ps => { sentencesOf(ps).forEach(x => add(plainText(x), 5)); ps.q.forEach(x => { add(x.q, 5); x.o.forEach(o => add(o, 5)); }); });
  [LINES.readIt, LINES.readAgain, LINES.listen].forEach(t => add(t, 5));
  QUESTS[0].chq.forEach(x => { add(x.q, 4); x.o.forEach(o => add(o, 4)); }); add(LINES.chq, 4);
  slowWords().forEach(w => add(w, 6, "s"));
  EXTRA_PHRASES.forEach(([t, p, v]) => add(t, p, v));
  return [...out.values()];
}
/* Words with a pre-recorded slow version (the 🐢 button on listening cards). */
let _slow = null;
function slowWords(){
  if(_slow) return _slow;
  const set = new Set();
  MATCH.forEach(m => m.forEach(w => set.add(w))); BD_WORDS.forEach(w => set.add(w));
  Object.values(GROUPS).forEach(g => g.real.split(" ").filter(Boolean).forEach(x => set.add(parseWord(x).text)));
  HARD_WORDS.forEach(x => set.add(parseWord(x).text)); SYLL.concat(SYLL_HARD).forEach(x => set.add(x[0]));
  SOUNDS.forEach(x => { set.add(x.w); if(x.x) set.add(x.x); (x.o||[]).forEach(w => set.add(w)); });
  RHYME.forEach(r => r.forEach(w => set.add(w)));
  return _slow = [...set];
}
const slowWordOf = it => { const w = it.type==="build" || it.bd || it.word ? it.word : typeof it.say==="string" && !/\s/.test(it.say) ? it.say : null; return w && slowWords().includes(w) ? w : null; };
/* Short chimes made with oscillators (no clips needed). */
const SFX = {chime:[880,1320], combo:[660,880,1175], gem:[988,1319,1760,2093], challenge:[523,659,784,1047], chest:[392,523,659,784,1047,1319], oops:[330,262]};
function sfx(kind){
  const c = audioCtx(); if(!c || c.state!=="running") return;
  try{
    SFX[kind].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i*0.085;
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kind==="oops"?0.06:0.12, t+0.02); g.gain.exponentialRampToValueAtTime(0.0001, t+0.32);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+0.35);
    });
  }catch(e){}
}

