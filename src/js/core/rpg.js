/* ---------------- RPG layer (Nov 2026): forge, quest board, monster book, party powers, boss phase ----------------
   - Forge (view "forge"): spend gems on gear she picks, and choose what each slot wears. Every worn piece has one perk.
   - Quest board: three bounties at a time. One always targets her weakest recent skill (from the per-night domain
     tallies), so the data about what she finds hard turns into goals she wants to finish. Rewards are gems.
   - Monster book: every enemy she has beaten, with a fact to read (her own reading practice).
   - Party powers in battle: Ember's happy fire (next 3 right answers +1 star) and Gimble's dig (a gem or a honey cake), once a night each.
   - Boss phase: on every 5th stop, a final 3-card round with its own intro and a crystal chest. */
ROUNDS.boss = {title:"Boss Phase!", mode:"together", kid:"The boss is powering up! Three final hits to win!", say:LINES.boss[0],
  grown:"Every 5th stop ends with a short boss phase: three mixed review cards from tonight's skills. Boss nights always open a crystal chest, and on the Deepfire Jewel quest each boss drops a piece of legendary gear."};
function roundSay(id){
  if(id==="boss") return LINES.boss[(state.steps + (session ? session.ri : 0)) % LINES.boss.length];
  const v = [ROUNDS[id].say, ...(ROUND_ALT[id]||[])];
  return v[(state.steps + (session ? session.ri : 0)) % v.length];
}
const scrollMax = () => Math.max(...PASSAGES.map(p => p.lvl));

/* ---- quest board ---- */
const DOMAIN_KID = {sounds:["🔎","Sound Detective questions"], vocab:["🪄","word puzzle questions"], comp:["📜","story questions"], phonics:["🔤","sound-it-out words"],
  sight:["✨","trick words"], world:["⛏️","Mine Lore questions"], oa:["🔢","math runes"], nbt:["🔢","big-number runes"], md:["⏰","clock and graph runes"], g:["🔷","shape runes"]};
function weakDomain(){
  const ids = Object.keys(DOMAIN_KID).filter(d => state.settings.types && (d!=="comp" || state.settings.types.stories || state.settings.types.reading));
  const scored = ids.map(id => { const s = domainStats(id, 21); return {id, n:s.n, acc:s.n ? s.ok/s.n : 1}; }).filter(x => x.n >= 3);
  if(!scored.length) return pick(["sounds","vocab","comp","md"]);
  scored.sort((a, b) => a.acc - b.acc || b.n - a.n);
  return scored[0].id;
}
const BOUNTY_KINDS = {
  combo:   {e:"🔥", label:b => `Get ${b.target} right in a row in one night`, targets:[8,10,12], reward:3, best:true},
  challenge:{e:"✦", label:b => `Solve ${b.target} challenge questions`, targets:[3,4], reward:3, need:"challenges"},
  perfect: {e:"🌟", label:b => `Finish ${b.target} perfect rounds`, targets:[2,3], reward:2},
  domain:  {e:"🎯", label:b => `Get ${b.target} ${(DOMAIN_KID[b.dom]||["",""])[1]} right`, targets:[8,10], reward:3},
  scroll:  {e:"📜", label:() => "Read a Story Scroll with no missed words", targets:[1], reward:3, need:"stories"},
  faster:  {e:"⚡", label:() => "Read a Story Scroll faster the second time", targets:[1], reward:2, need:"stories"},
  boss:    {e:"⚔️", label:() => "Win a boss battle", targets:[1], reward:2},
  comeback:{e:"💪", label:b => `Beat ${b.target} words or questions you used to miss`, targets:[2,3], reward:3},
  nights:  {e:"🌙", label:b => `Practice ${b.target} nights`, targets:[3,4], reward:2},
  sentence:{e:"🗣️", label:b => `Use the word of the day in a sentence ${b.target} times`, targets:[2], reward:2, need:"vocab"}
};
/* A bounty needs its activity switched on: Story Scrolls, the vocab round, or challenge questions. */
const bountyPossible = k => { const n = BOUNTY_KINDS[k] && BOUNTY_KINDS[k].need, S = state.settings;
  return !!BOUNTY_KINDS[k] && (!n || (n==="stories" ? S.types.stories : n==="vocab" ? S.rounds.vocab && (S.types.reading || S.types.world) : S.challenges)); };
function newBounty(taken){
  const kinds = Object.keys(BOUNTY_KINDS).filter(k => !taken.includes(k) && bountyPossible(k));
  const kind = !taken.includes("domain") ? "domain" : pick(kinds.filter(k => k!=="domain"));
  const K = BOUNTY_KINDS[kind], b = {id:Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind, target:pick(K.targets), prog:0, reward:K.reward};
  if(kind==="domain") b.dom = weakDomain();
  return b;
}
/* Keeps three bounties; drops one whose activity was switched off in Settings so it can't block a slot forever. */
function fillBounties(){
  const B = state.bounties;
  B.active = B.active.filter(b => bountyPossible(b.kind));
  while(B.active.length < 3) B.active.push(newBounty(B.active.map(b => b.kind)));
}
/* "New" is per device and never saved to the synced state: a save would stamp updatedAt, and a device that only
   looked at the board could then win a sync against a device that actually played. */
const SEEN_KEY = LS_KEY + "-bounties-seen";
function seenBounties(){ try{ return JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"); }catch(e){ return []; } }
const bountyNew = b => !seenBounties().includes(b.id);
function markBountiesSeen(){ try{ localStorage.setItem(SEEN_KEY, JSON.stringify(state.bounties.active.map(b => b.id))); }catch(e){} }
const bountyLabel = b => BOUNTY_KINDS[b.kind].label(b);
const bountyEmoji = b => b.kind==="domain" ? (DOMAIN_KID[b.dom]||["🎯"])[0] : BOUNTY_KINDS[b.kind].e;
/* Called from finish(): adds tonight's progress, returns the bounties finished tonight (and replaces them). */
function bountyCheck(se, res){
  if(!state.settings.powerups) return [];
  fillBounties();
  const done = [], sc = se.scroll;
  state.bounties.active.forEach(b => {
    delete b.isNew;   // older builds kept this flag in the synced state
    const add = {
      combo: () => { b.prog = Math.max(b.prog, se.bestCombo); },
      challenge: () => { b.prog += se.chSolved; },
      perfect: () => { b.prog += se.perfect.length; },
      domain: () => { b.prog += ((se.dom||{})[b.dom]||[0])[0]; },
      scroll: () => { if(sc && sc.r1 && sc.r1.acc===1) b.prog = 1; },
      faster: () => { if(sc && sc.r1 && sc.r2 && sc.r1.timed && sc.r2.timed && sc.r2.secs < sc.r1.secs) b.prog = 1; },
      boss: () => { if(se.boss) b.prog = 1; },
      comeback: () => { b.prog += se.comebacks; },
      nights: () => { b.prog += 1; },
      sentence: () => { b.prog += se.usedWord||0; }
    }[b.kind];
    if(add) add();
    b.prog = Math.min(b.prog, b.target);
    if(b.prog >= b.target) done.push(b);
  });
  if(done.length){
    state.bounties.active = state.bounties.active.filter(b => !done.includes(b));
    state.bounties.done = (state.bounties.done||0) + done.length;
    fillBounties();
  }
  return done.map(b => ({e:bountyEmoji(b), label:bountyLabel(b), reward:b.reward}));
}
function bountyHTML(){
  fillBounties();
  return `<div class="bounties">${state.bounties.active.map(b => `<div class="bounty${bountyNew(b)?" new":""}"><span class="be2">${bountyEmoji(b)}</span>
    <div style="flex:1;min-width:0"><div class="bl">${esc(bountyLabel(b))}</div>
    <div class="bbar"><i style="width:${Math.round(100*b.prog/b.target)}%"></i></div><div class="muted" style="font-size:13px">${b.prog} of ${b.target} · reward ${b.reward} <span class="gemc">✦</span></div></div></div>`).join("")}</div>`;
}
function showBoard(){
  dialog(`<h3>📋 Quest board</h3><div class="muted" style="font-size:14px">Finish a bounty to win gems for the forge. One bounty always practices something tricky.</div>${bountyHTML()}
    <div class="muted" style="font-size:13px">${state.bounties.done||0} bount${(state.bounties.done||0)===1?"y":"ies"} finished so far</div>`, [{label:"Close", cls:"primary"}]);
  markBountiesSeen();   // the home chip stops pulsing (per device, no save: see SEEN_KEY)
  if(view==="home") render();
}

/* ---- monster book ---- */
function bestiaryHTML(){
  const rows = [];
  QUESTS.forEach((Q, k) => {
    const n = questDone(k) ? Q.stops.length : questIdx()===k ? stopIdx() : 0;
    Q.stops.slice(0, n).forEach((s, i) => rows.push({s, boss:i%5===4}));
  });
  if(!rows.length) return `<div class="muted">Beat an enemy to add it to your Monster Book!</div>`;
  BEASTS = rows;
  return `<div class="beastgrid">${rows.map(({s, boss}, i) => `<button class="mon${boss?" boss":""}" data-mon="${i}" aria-label="${esc(s.name)}">${s.e}</button>`).join("")}</div>
    <div class="monfact" id="monfact">Tap a monster to read about it! <span class="muted">(${rows.length} beaten)</span></div>`;
}
let BEASTS = [];
/* Dialog content isn't inside #app, so the monster grid wires its own taps. */
function wireBestiary(root){
  (root || document).querySelectorAll("[data-mon]").forEach(b => b.addEventListener("click", () => {
    const r = BEASTS[+b.dataset.mon], box = document.getElementById("monfact"); if(!r || !box) return;
    box.innerHTML = `<b>${r.s.e} ${esc(r.s.name)}</b>${r.boss?` <span class="pill" style="background:var(--oops-soft);color:var(--oops)">boss</span>`:""}<br>${r.s.fact ? esc(r.s.fact) : esc(r.s.win)}`;
    artify(box);
    (root || document).querySelectorAll("[data-mon]").forEach(x => x.classList.toggle("on", x===b));
  }));
}

/* ---- forge ---- */
let forgeTab = "forge", forgeBack = "home";
function openForge(back){ forgeBack = back || "home"; forgeTab = "forge"; view = "forge"; render(); speak(V("d", LINES.forge)); }
function gearCard(g, mode){
  const R = RARITY[g.rar], own = state.gear.includes(g.id), on = worn().some(x => x.id===g.id), cost = gearCost(g), afford = state.gems >= cost;
  const who = g.who==="hero" ? "You" : g.who==="prickles" ? "Sir Prickles" : (COMPANIONS().find(l => l[3]===g.who)||["","Friend"])[1].split(" the ")[0];
  const btn = mode==="forge"
    ? `<button class="btn ${afford?"good":"soft"} sm" data-a="forgebuy" data-id="${g.id}" ${afford?"":"disabled"}>Forge · ${cost} <span class="gemc">✦</span></button>`
    : g.slot==="pet" ? `<span class="pill">Always worn</span>` : on ? `<span class="pill">Wearing ✓</span>` : `<button class="btn soft sm" data-a="forgewear" data-id="${g.id}">Wear it</button>`;
  return `<div class="gear r-${g.rar}${on?" on":""}" style="--rc:${R.col}"><span class="ge">${g.e}</span><div style="flex:1;min-width:0">
    <div class="gn">${esc(g.who==="hero" && g.slot==="gem" ? g.name + " for your " + hero().tool : g.name)}</div>
    <div class="muted" style="font-size:12px"><b style="color:${R.col}">${R.label}</b> · ${esc(who)}</div>
    <div class="perk">⚡ ${esc(PERKS[g.perk])}</div></div>${own && mode==="forge" ? "" : btn}</div>`;
}
function renderForge(){
  const stock = forgeStock().sort((a, b) => gearCost(a) - gearCost(b)), owned = GEAR.filter(g => state.gear.includes(g.id));
  const legend = GEAR.filter(g => g.rar==="legend" && !state.gear.includes(g.id));
  const body = forgeTab==="forge"
    ? (stock.length ? stock.map(g => gearCard(g, "forge")).join("") : `<div class="muted">You own everything the forge can make. Bosses still guard legendary gear!</div>`)
      + (legend.length ? `<div class="label" style="margin-top:8px">Legendary · dropped by bosses on the Deepfire Jewel quest</div><div class="legendrow">${legend.map(g => `<span class="lg" title="${esc(g.name)}">${g.e}</span>`).join("")}</div>` : "")
    : [["Your gear", HERO_SLOTS, "hero"], ["Sir Prickles' gear", PRK_SLOTS, "prickles"]].map(([t, slots, who]) => `<div class="label">${t}</div>` +
        slots.map(([s, name]) => { const list = owned.filter(g => g.who===who && g.slot===s); return list.length ? `<div class="slotname">${name}</div>${list.map(g => gearCard(g, "wear")).join("")}` : ""; }).join("")).join("")
      + (owned.some(g => g.slot==="pet") ? `<div class="label">Friends' gear</div>${owned.filter(g => g.slot==="pet").map(g => gearCard(g, "wear")).join("")}` : "");
  app.innerHTML = `<div class="topbar"><button class="iconbtn" data-a="forgeback" aria-label="Back">←</button><div class="title">⚒️ Gimble's Forge</div><span class="starcount"><span class="gemc">✦</span>${state.gems}</span></div>
    <div class="dolls"><div class="doll">${heroBadge("big")}<div class="muted" style="font-size:13px">${esc(heroRank())} · level ${heroLevel()}</div></div>
      <div class="doll">${joined("prickles") ? prkBadge("big") + `<div class="muted" style="font-size:13px">${esc(prkName().split(",")[0])} · level ${prkLevel()}</div>` : ""}</div></div>
    <div class="seg" role="tablist"><button data-a="forgetab" data-v="forge" aria-pressed="${forgeTab==="forge"}">Make new gear</button><button data-a="forgetab" data-v="wear" aria-pressed="${forgeTab==="wear"}">Wear gear</button></div>
    <div class="gearlist">${body}</div>`;
}
Object.assign(ACTIONS, {
  forge: () => openForge(view==="end" ? "end" : "home"),
  forgeback: () => { stopAudio(); view = forgeBack==="end" && lastResult ? "end" : "home"; render(); },
  forgetab: b => { forgeTab = b.dataset.v; render(); },
  forgebuy: b => {
    const g = gearById(b.dataset.id); if(!g || state.gear.includes(g.id) || state.gems < gearCost(g)) return;
    state.gems -= gearCost(g); state.gear.push(g.id); wear(g, true); save();
    if(lastResult) lastResult.canForge = !!nextGear() && state.gems >= nextGear().cost;
    render(); confetti(); sfx("gem"); speak(gearSay(g));
  },
  forgewear: b => { const g = gearById(b.dataset.id); if(!g) return; wear(g, true); save(); render(); sfx("chime"); },
  board: () => showBoard(),
  ember: () => {
    const it = curItem(); if(!session || session.ember<=0 || !openItem(it)) return;
    session.ember--; session.embered++; session.fire = 3; session.flash = "🐲 Happy fire!"; render(); sfx("combo"); speak(LINES.ember);
  },
  dig: () => {
    const it = curItem(); if(!session || session.dig<=0 || !openItem(it)) return;
    session.dig--; const gem = Math.random() < .55; session.dug = gem ? "gem" : "cake";
    if(gem) session.gems++;
    session.flash = gem ? "⛏️ Gimble found ✦!" : "⛏️ Gimble found 🍯!"; render(); sfx(gem ? "gem" : "chime"); speak(LINES.dig[gem ? 0 : 1]);
  }
});
/* Every new spoken line: forge, chest tiers, ranks, bounties, boss, party powers, round variants, quest 2 story. */
(function(){
  const L = (t, p=4, v="n") => EXTRA_PHRASES.push([t, p, v]), Lv = (x, p=4) => typeof x==="string" ? L(x, p) : L(x.t, p, x.v);
  Lv(V("d", LINES.forge)); L(LINES.forgeMore); L(LINES.heroLevel); L(LINES.bounty); L(LINES.bountyNew); L(LINES.bossWin); L(LINES.ember, 1); L(LINES.crit, 1);
  LINES.boss.forEach(t => L(t, 1)); LINES.dig.forEach(x => Lv(x, 1));
  ["gem2","silver","gold","crystal"].forEach(k => L(LINES.chest[k]));
  Object.values(RANK_LINES).forEach(t => L(t));
  Object.values(ROUND_ALT).forEach(v => v.forEach(t => L(t, 1)));
  QUESTS.slice(1).forEach(Q => {
    Q.stops.forEach(s => { L(s.intro, 3); L(s.win, 3); });
    L(Q.again, 3);
    Q.chapters.forEach(c => c.lines.forEach(l => Lv(l)));
    Q.chq.forEach(x => { L(x.q); x.o.forEach(o => L(o)); });
  });
  MATH_PHRASES3.forEach(t => L(t, 2)); FEWER_STORY.concat(TIME_STORY).forEach(T => T.s.forEach(x => L(x, 2)));
  SOLIDS.forEach(([n]) => L(n, 2));
})();

/* ---- grown-ups: names, settings and progress for the new pieces ---- */
Object.assign(SKILL_NAMES, {doubles:"Doubles and near doubles", family:"Fact families", fewer:"How many fewer? stories", between:"Number between",
  expanded:"Tens + ones (57 = 50 + 7)", tally:"Tally marks", timeword:"Time story problems", solid:"3-D shapes"});
SETTINGS_PANELS.push(() => `<div class="panel"><h3>Keeping her place</h3>
  <div class="seg">${[["word","Word clicker"],["line","Line guide"],["off","Off"]].map(([v, l]) => `<button data-a="pointer" data-v="${v}" aria-pressed="${pointerMode()===v}">${l}</button>`).join("")}</div>
  <div class="muted" style="font-size:13px">On Story Scrolls and one-minute reads. <b>Word clicker</b>: the word she is on lights up, and she taps 👉 Next word as she reads each one (you still tap any word to mark a miss; at the end of a one-minute read the clicker shows where she got to). <b>Line guide</b>: one sentence lit at a time, with ▲ ▼. The text is big and one sentence per line either way.</div></div>`);
CHANGE_HANDLERS.guide = el => { state.settings.guide = el.checked; save(); };
PROGRESS_PANELS.push(() => {
  const wd = weakDomain(), d = DOMAINS.find(x => x.id===wd), lvl = heroLevel();
  return `<div class="panel"><h3>Adventure 2 and rewards</h3>
    <div class="row" style="gap:12px;align-items:center">${heroBadge("mid")}<div><b>${esc(heroRank())}</b> · hero level ${lvl}<br><span class="muted" style="font-size:13px">${state.heroXp} XP (every star counts), next level at ${lvl*HERO_XP}. New rank every 5 levels.</span></div></div>
    <div class="muted" style="font-size:14px;line-height:1.5"><b>Quest board:</b> three bounties at a time, worth gems. One always targets her weakest recent area${d ? `, right now <b>${esc(d.label)}</b>` : ""}. ${state.bounties.done||0} finished.</div>
    ${bountyHTML()}
    <div class="muted" style="font-size:14px;line-height:1.5"><b>Forge:</b> she picks what to make with gems. Each worn piece has one small perk (more lucky stars, an extra shield, a combo bonus every 4…). Bosses on the Deepfire Jewel quest drop legendary pieces. Worn now: ${worn().map(g => esc(g.name)).join(", ") || "nothing yet"}.</div>
    <div class="muted" style="font-size:14px;line-height:1.5"><b>Boss phase:</b> every 5th stop ends with three mixed review cards and a crystal chest. <b>Party powers:</b> Ember's happy fire (the next 3 right answers +1 star) and Gimble's dig (a gem or honey cake), once a night each.</div>
    <div class="muted" style="font-size:14px;line-height:1.5"><b>Less repetition:</b> new items come first, anything she got right rests for a day (lightly for 3 days), nothing repeats within a night, and math problems she saw in the last few nights are re-rolled. ${state.recentQ.length} recent questions remembered.</div></div>`;
});
APP_START.push(() => { fillBounties(); });
/* One-time "what's new" card on the home screen (kid-facing, short words she can read). */
HOME_NOTES.push(() => seenV5() || !state.hero ? "" : `<div class="newnote"><b>✨ New magic!</b>
  <div>⚒️ Make gear at Gimble's forge. · 📋 Do bounties for gems. · ⚔️ Beat bosses for big loot. · 📖 Read about monsters in your satchel. · 🦔 Sir Prickles can grow to level 30!</div>
  <button class="btn soft sm" data-a="seenv5">Got it!</button></div>`);
ACTIONS.seenv5 = () => { try{ localStorage.setItem(LS_KEY + "-v5note", "1"); }catch(e){} render(); };   // per device, no save (see SEEN_KEY)
function seenV5(){ try{ return localStorage.getItem(LS_KEY + "-v5note")==="1"; }catch(e){ return true; } }
/* Spoken feedback heard most often gets variants too, so the same sentence doesn't play every time. */
const VARY = {
  challenge:[LINES.challenge, "Here comes a challenge! This one is extra tricky.", "Challenge time! Let's see what you've got."],
  challengeWord:[LINES.challengeWord, "A super tricky challenge word! Give it a try."],
  cake:[LINES.cake, "Munch, munch! A honey cake. Have another try!", "Honey cake power! Try again."],
  perfect:[LINES.perfect, "A perfect round! Not one miss!", "Perfect! Every single one right!"]
};
let varyN = 0;
const vary = k => VARY[k][(varyN++ + state.steps) % VARY[k].length];
Object.values(VARY).forEach(v => v.slice(1).forEach(t => EXTRA_PHRASES.push([t, 1, "n"])));
/* Story Scrolls level rule thresholds (words correct per minute on the cold first read; see finish()). Acadience's
   first-grade oral reading benchmarks are about 34 mid-year and 67 at the end of the year. */
const SCROLL_UP_WCPM = 40, SCROLL_SLOW_WCPM = 20;
