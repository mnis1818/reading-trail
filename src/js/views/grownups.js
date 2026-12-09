/* ---------------- grown-up area ---------------- */
function storyScrollPanel(){
  const reads = state.sessions.filter(s => s.scroll).slice(-6).reverse();
  return `<div class="panel"><h3>Story Scrolls</h3>
    <div class="muted" style="font-size:13px">Level ${state.scrollLevel} of ${scrollMax()}. It moves up after two nights in a row at 97%+ accuracy with a first read of ${SCROLL_UP_WCPM}+ words a minute and most questions right. It moves back down if accuracy drops below 90%, or after two first reads in a row under ${SCROLL_SLOW_WCPM} words a minute. First reads are “cold reads”, the same as Acadience Oral Reading Fluency.</div>
    ${reads.length ? `<div class="list">${reads.map(s => { const ps = PASSAGES.find(x => x.id===s.scroll); return `<div class="li"><span>${ps ? ps.e+" "+esc(ps.title) : "Story"} <span class="muted" style="font-size:13px">${new Date(s.d+"T12:00").toLocaleDateString(undefined,{month:"short",day:"numeric"})}</span></span><span>${s.wcpm ? `${s.wcpm} wpm${s.wcpm2?` → ${s.wcpm2}`:""} · ` : ""}${Math.round(100*(s.acc||0))}%</span></div>`; }).join("")}</div>` : `<div class="muted">Her words-per-minute and accuracy show up here after her first Story Scrolls night.</div>`}</div>`;
}
const SKILL_NAMES = {add:"Adding", sub:"Taking away", make10:"Making 10", compare:"Bigger number", tens:"Tens and ones", next:"Number patterns", shape:"Shapes", flip:"Number flips", story:"Story problems",
  missing:"Missing numbers", truefalse:"True or false equations", threeadd:"Adding three numbers", morestory:"How many more? stories", changestory:"Missing-part stories",
  placevalue:"Tens and ones", symbols:"Comparing with > < =", plus10:"10 more, 10 less", add2d:"Two-digit adding", count120:"Counting to 120",
  clock:"Reading clocks", clockpick:"Matching clocks", length:"Comparing lengths", measure:"Measuring with units", graph:"Picture graphs", fraction:"Halves and fourths",
  add20:"Adding within 20 (challenge)", sub20:"Taking away within 20 (challenge)", addtens:"Adding tens (challenge)", subtens:"Taking away tens (challenge)"};
/* 8.4 voice check: shows whether the recordings actually loaded on this device. */
function voiceDiag(){
  const st = Array.from({length:PACK_COUNT}, (_, i) => packStatus[i+1]);
  const ok = st.filter(x => typeof x==="number"), clips = ok.reduce((a, b) => a + b, 0), failed = st.some(x => typeof x==="string");
  const tail = fallbackCount ? ` ${fallbackCount} line${fallbackCount===1?"":"s"} fell back to the phone's voice this visit.` : "";
  if(failed) return `⚠️ Some recordings didn't load (${st.map((x,i) => `pack ${i+1}: ${x===undefined?"not loaded yet":typeof x==="number"?x+" clips":x}`).join(", ")}). Missing lines use the phone's voice, which is silent in some apps.${tail}`;
  return `Voice: recorded clips (Kokoro), ${ok.length} of ${PACK_COUNT} packs loaded, ${clips} clips${ok.length<PACK_COUNT?" so far":""}. Audio ${actx ? actx.state : "not started yet"}.${tail}`;
}
function renderParent(){
  const S = state.settings;
  let body = "";
  if(parentTab==="progress"){
    const pool = trickPool();
    const mastered = pool.filter(w => (state.stats["t:"+w]||{}).streak>=3).length;
    const trouble = Object.entries(state.stats)
      .filter(([k,s]) => /^[tdbw]:/.test(k) && s.seen>=2 && s.right<s.seen)
      .map(([k,s]) => ({w:k.slice(2), kind:{t:"trick",d:"sound out",b:"b/d",w:"spelling"}[k[0]], s, acc:s.right/s.seen}))
      .sort((a,b) => a.acc-b.acc || b.s.seen-a.s.seen).slice(0,12);
    const skills = Object.keys(SKILL_NAMES).map(k => [k, state.stats["k:"+k]]).filter(x => x[1]);
    const lessons = WORLD.filter(w => state.stats["e:"+w.id]).length;
    const recent = state.sessions.slice(-10).reverse();
    body = `
      ${skillMapHTML()}
      ${storyScrollPanel()}
      ${PROGRESS_PANELS.map(f => f()).join("")}
      <div class="panel"><div class="kpis">
        <div class="kpi"><div class="n">${state.sessions.length}</div><div class="l">practice nights</div></div>
        <div class="kpi"><div class="n">${streakNights()}</div><div class="l">nights in a row</div></div>
        <div class="kpi"><div class="n">${mastered}<span class="muted" style="font-size:16px"> / ${pool.length}</span></div><div class="l">trick words read instantly 3 times running</div></div>
        <div class="kpi"><div class="n">${lessons}<span class="muted" style="font-size:16px"> / ${WORLD.length}</span></div><div class="l">science and social studies lessons done</div></div>
      </div></div>
      <div class="panel"><h3>Words to watch</h3>
        ${trouble.length?`<div class="list">${trouble.map(x=>`<div class="li"><span><b class="bigword" style="font-size:18px">${esc(x.w)}</b> <span class="muted" style="font-size:13px">${x.kind}</span></span><span class="pill ${x.acc<.5?"bad":"ok"}">${x.s.right} of ${x.s.seen}</span></div>`).join("")}</div>
          <div class="muted" style="font-size:13px">These come up more often until she gets them right.</div>`
        :`<div class="muted">Words she misses more than once will show up here. Missed words come up more often in practice.</div>`}
      </div>
      <div class="panel"><h3>Math skills</h3>
        ${skills.length?Object.entries(MATH_STRANDS).map(([sid, st]) => { const ks = skills.filter(([k]) => KIND_STRAND[k]===sid); return ks.length ? `<div class="label" style="font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-soft);margin-top:6px">${st.label}</div><div class="list">${ks.map(([k,s])=>`<div class="li"><span>${SKILL_NAMES[k]||k}</span><span class="pill ${s.right/s.seen<.6?"bad":s.right/s.seen<.85?"ok":""}">${s.right} of ${s.seen} right</span></div>`).join("")}</div>` : ""; }).join("")
        :`<div class="muted">Math results show up here after her first Number Runes night.</div>`}
      </div>
      <div class="panel"><h3>Growing with her</h3>
        ${growStatus().map(g => `<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><span><b>${esc(g.label)}</b><br><span class="muted" style="font-size:13px">${g.on ? "On." : esc(g.rule)} ${esc(g.why)}.</span></span><span class="pill ${g.on?"":g.ready?"ok":"bad"}" style="${g.on||g.ready?"":"background:var(--surface-2);color:var(--ink-soft)"}">${g.on?"on":g.ready?"ready":"not yet"}</span></div>`).join("")}
        ${state.growLog.length?`<div class="list">${state.growLog.slice(-5).reverse().map(l => `<div class="li"><span style="font-size:14px">${esc(l.msg)}</span><span class="muted" style="font-size:13px;white-space:nowrap">${new Date(l.d+"T12:00").toLocaleDateString(undefined,{month:"short",day:"numeric"})}</span></div>`).join("")}</div>`:""}
        <div class="muted" style="font-size:13px">${state.settings.adapt ? "Checked after every night. It only steps up; switch anything back in Settings." : "Off. Turn on “Grow with her” in Settings to let these switch on automatically."}</div>
      </div>
      <div class="panel"><h3>Rewards</h3>
        <div class="row" style="align-items:center;gap:12px">${prkBadge("mid")}<div><b>${esc(prkName())}</b> · level ${prkLevel()}<br><span class="muted" style="font-size:13px">${state.prickles.xp} XP${prkLevel()<PRK_MAX?`, next level at ${prkXpFor(prkLevel()+1)}`:""}. ${(() => { const p = prkPerks(); return `Each night: ${p.rescue} rescue${p.rescue>1?"s":""}${p.sniff?`, ${p.sniff} sniff${p.sniff>1?"s":""}`:""}${p.shield?`, ${p.shield} shield${p.shield>1?"s":""}`:""}.`; })()}</span></div></div>
        <div class="kpis">
          <div class="kpi"><div class="n">${state.gems}</div><div class="l">gems saved${nextGear()?` (next gear at ${nextGear().cost})`:""}</div></div>
          <div class="kpi"><div class="n">${state.gear.length}<span class="muted" style="font-size:16px"> / ${GEAR.length}</span></div><div class="l">gear forged</div></div>
          <div class="kpi"><div class="n">${state.inventory.honeycake}</div><div class="l">honey cakes</div></div>
          <div class="kpi"><div class="n">${state.bestCombo||0}</div><div class="l">longest combo (right in a row)</div></div>
        </div></div>
      <div class="panel"><h3>Recent nights</h3>
        ${recent.length?`<div class="list">${recent.map(s=>`<div class="li"><span>${(TYPES[s.type]||TYPES.reading).e} ${new Date(s.d+"T12:00").toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</span><span><span style="color:var(--sun)">★</span> ${s.stars}${s.bonus?` <span class="muted">(+${s.bonus})</span>`:""}${s.gems?` · <span class="gemc">✦</span>${s.gems}`:""}${s.n?` · ${s.ok}/${s.n} first try`:s.total?` · ${s.right}/${s.total} read`:""}</span></div>`).join("")}</div>`
        :`<div class="muted">Finished practice nights will show up here.</div>`}
      </div>
      <div class="panel"><h3>How it works</h3>
        <div class="muted" style="font-size:14px;line-height:1.5">Each night is one battle on the quest map, and the kind of practice rotates: Reading Spells, Number Runes, Word Magic, then Wizard's Lessons. Every right answer hits the enemy, and every night ends in a win. In the read-aloud rounds, “Read it!” means instant recognition and “Sounded out” means she decoded it. Both earn a star, but only instant reads count toward mastering a word. If she guesses, tap “Needs help”.</div>
        <div class="muted" style="font-size:14px;line-height:1.5"><b>Bonus stars:</b> every 5 right in a row (🔥 combo), getting a word she used to miss (💪 comeback), a random lucky star, and a perfect round. Bonus stars count toward her score but don't hit the enemy. <b>Challenge questions</b> (glowing card, 1–2 a night) are a step above her settings and earn a ✦ gem. Gems forge gear for her hero and companions.</div>
        <div class="muted" style="font-size:14px;line-height:1.5"><b>Power-ups:</b> after a miss, a 🍯 honey cake lets her try again for the star (the miss still counts for practice). Sir Prickles can <b>rescue</b> her from a question (it comes back on a later night), <b>sniff</b> out a wrong answer, and with his <b>shield</b> keep her combo after a miss. He earns XP from her stars and levels up. Every night ends with a treasure chest and a story chapter.</div>
      </div>`;
  } else {
    const typeChecks = TYPE_ORDER.map(t => `<label class="check"><input type="checkbox" id="ty-${t}" data-set="type" data-k="${t}" ${S.types[t]?"checked":""}> ${TYPES[t].e} ${TYPES[t].name} <span class="muted" style="font-size:13px">· ${TYPES[t].blurb}</span></label>`).join("");
    const roundChecks = READING_ROUNDS.map(id => `<label class="check"><input type="checkbox" id="r-${id}" data-set="round" data-k="${id}" ${S.rounds[id]?"checked":""}> ${ROUNDS[id].title}</label>`).join("");
    const groupChecks = Object.keys(GROUPS).map(g => `<label class="check"><input type="checkbox" id="g-${g}" data-set="group" data-k="${g}" ${S.groups[g]?"checked":""}> ${GROUPS[g].label}</label>`).join("");
    const tierLbl = {1:"Starter (the, said, was, you…)",2:"Middle (where, could, people…)",3:"Stretch (because, friend, laugh…)"};
    const tierChecks = [1,2,3].map(t => `<label class="check"><input type="checkbox" id="t-${t}" data-set="tier" data-k="${t}" ${S.tiers[t]?"checked":""}> ${tierLbl[t]}</label>`).join("");
    body = `
      <div class="panel"><div class="field"><label for="s-name">Child's name</label><input type="text" id="s-name" data-set="name" value="${esc(S.name)}" placeholder="Shown on the home screen" autocomplete="off"></div>
        <div class="field"><label>Hero</label><div class="seg">${HEROES.map(h => `<button data-a="sethero" data-v="${h.id}" aria-pressed="${state.hero===h.id}" title="${h.name}" style="font-size:22px">${h.e}</button>`).join("")}</div></div>
        <div class="field"><label>Practice length</label><div class="seg">
          <button data-a="len" data-v="short" aria-pressed="${S.length==="short"}">Short · ~4 min</button>
          <button data-a="len" data-v="regular" aria-pressed="${S.length==="regular"}">Regular · ~8 min</button></div></div>
        <div class="field"><label>Voice speed</label><div class="seg">
          <button data-a="rate" data-v="0.7" aria-pressed="${S.rate<=0.7}">Slow</button>
          <button data-a="rate" data-v="0.85" aria-pressed="${S.rate>0.7&&S.rate<0.95}">Medium</button>
          <button data-a="rate" data-v="1" aria-pressed="${S.rate>=0.95}">Normal</button></div>
          <button class="link" style="align-self:flex-start;padding-left:0" data-a="testvoice">Test the voice</button>
          <div class="muted" style="font-size:13px" id="voicediag">${voiceDiag()}</div></div>
      </div>
      <div class="panel"><h3>Focus areas</h3><div class="muted" style="font-size:13px">Checked areas get extra nights in the rotation. Set from her Acadience and i-Ready results, and change anytime.</div>
        <div class="checks">${Object.entries(FOCUS).map(([k, f]) => `<label class="check"><input type="checkbox" id="f-${k}" data-set="focus" data-k="${k}" ${S.focus[k]?"checked":""}> ${f.label}</label>`).join("")}</div>
        <div class="muted" style="font-size:13px">Rotation now: ${rotationPlan().map(t => TYPES[t].e).join(" ")}</div>
        <label class="check"><input type="checkbox" id="s-mr" data-set="mathReview" ${S.mathReview?"checked":""}> End nights with a short closer (rotates: math, chess, science recall, big words, trick words)</label></div>
      <div class="panel"><h3>Rewards and challenges</h3><div class="checks">
        <label class="check"><input type="checkbox" id="s-ch" data-set="challenges" ${S.challenges?"checked":""}> Challenge questions (1–2 a night, a step harder, earn gems)</label>
        <label class="check"><input type="checkbox" id="s-pu" data-set="powerups" ${S.powerups?"checked":""}> Power-ups and treasure chest (honey cakes, Sir Prickles' rescues, sniffs and shields)</label>
        <label class="check"><input type="checkbox" id="s-ad" data-set="adapt" ${S.adapt?"checked":""}> Grow with her (turns on stretch trick words and within-20 math when she's ready)</label>
        <label class="check"><input type="checkbox" id="s-cp" data-set="chapters" ${S.chapters?"checked":""}> Story chapter after each battle</label></div>
      </div>
      <div class="panel"><h3>Kinds of nights</h3><div class="muted" style="font-size:13px">She chooses from the checked kinds each night (or they take turns, if choosing is off in "Choosing and lessons"). Picking a "Next night" here skips her choice for one night.</div>
        <div class="checks">${typeChecks}</div>
        <div class="field"><label for="s-next">Next night</label><select id="s-next" data-set="next">
          <option value="auto" ${S.next==="auto"?"selected":""}>${S.choose!==false ? "Her choice (Bramblewick suggests " + TYPES[suggestType()].name + ")" : "Next in rotation (" + TYPES[rotationPlan()[state.rotation % Math.max(1, rotationPlan().length)]||"reading"].name + ")"}</option>
          ${TYPE_ORDER.map(t => `<option value="${t}" ${S.next===t?"selected":""}>${TYPES[t].name}</option>`).join("")}</select></div>
        <label class="check"><input type="checkbox" id="s-warm" data-set="warmup" ${S.warmup?"checked":""}> Start nights with a short opener (rotates: trick words, science, chess, big words, math)</label>
      </div>
      <div class="panel"><h3>Math level</h3><div class="seg">
          <button data-a="math" data-v="10" aria-pressed="${S.mathMax===10}">Within 10</button>
          <button data-a="math" data-v="20" aria-pressed="${S.mathMax===20}">Within 20</button></div>
        <div class="muted" style="font-size:13px">Within 20 also uses bigger numbers for tens and ones and patterns.</div></div>
      <div class="panel"><h3>Reading Spells rounds</h3><div class="checks">${roundChecks}</div></div>
      <div class="panel"><h3>Phonics patterns</h3><div class="muted" style="font-size:13px">Match these to what her class has covered. Sounding out and Build a Word use the checked patterns.</div>
        <div class="checks">${groupChecks}<label class="check"><input type="checkbox" id="s-silly" data-set="silly" ${S.silly?"checked":""}> Include silly (made-up) words</label></div></div>
      <div class="panel"><h3>Trick words</h3><div class="checks">${tierChecks}</div>
        <div class="field"><label for="s-custom">Her class's trick words</label>
          <textarea id="s-custom" data-set="custom" rows="3" placeholder="Type words from her homework, separated by spaces or commas">${esc(S.custom)}</textarea>
          <div class="muted" style="font-size:13px">These are added to the list above.</div></div></div>
      ${SETTINGS_PANELS.map(f => f()).join("")}
      <div class="panel"><h3>Start over</h3>
        <div class="muted" style="font-size:14px">Clears stars, the quest map and word history. Settings stay.</div>
        <button class="btn oops" data-a="reset">Reset progress</button></div>`;
  }
  app.innerHTML = `<div class="topbar"><button class="iconbtn" data-a="home" aria-label="Back">←</button><div class="title">Grown-ups</div></div>
    <div class="tabs" role="tablist"><button role="tab" aria-selected="${parentTab==="progress"}" data-a="tab" data-v="progress">Progress</button><button role="tab" aria-selected="${parentTab==="settings"}" data-a="tab" data-v="settings">Settings</button></div>
    <div class="scroll" id="pscroll">${body}</div>`;
}

function dialog(html, buttons){
  const o = document.createElement("div"); o.className = "overlay";
  o.innerHTML = `<div class="dialog" role="dialog" aria-modal="true">${html}<div class="row">${buttons.map((b,i)=>`<button class="btn ${b.cls||""}" style="flex:1" data-i="${i}">${b.label}</button>`).join("")}</div></div>`;
  o.addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if(b){ o.remove(); const f = buttons[+b.dataset.i].fn; if(f) f(); } else if(e.target===o) o.remove(); });
  document.body.appendChild(o); artify(o);
  o.querySelector("button").focus();
}

