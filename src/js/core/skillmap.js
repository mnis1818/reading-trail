/* ---------------- skill map: domains line up with Acadience and i-Ready reports ---------------- */
const DOMAINS = [
  {id:"sounds", label:"Sounds in words", src:"Phonemic awareness · Acadience PSF · i-Ready Phonological Awareness", re:/^(pa|r|s):/},
  {id:"phonics", label:"Phonics & decoding", src:"Acadience NWF · i-Ready Phonics", re:/^(d|w|b|m):/},
  {id:"sight", label:"Trick words", src:"i-Ready High-Frequency Words", re:/^t:/},
  {id:"fluency", label:"Reading fluency", src:"Story Scrolls, words correct per minute · Acadience ORF (from mid-year)", re:/^p:/},
  {id:"vocab", label:"Vocabulary", src:"i-Ready Vocabulary", re:/^(v|vw):/},
  {id:"comp", label:"Comprehension", src:"i-Ready Literature & Informational Text", re:/^(q|l|n):/},
  {id:"world", label:"Science & social studies", src:"Background knowledge for informational text", re:/^(e|x):/},
  {id:"oa", label:"Math: operations & algebra", src:"i-Ready Algebra and Algebraic Thinking", re:null},
  {id:"nbt", label:"Math: number & place value", src:"i-Ready Number and Operations", re:null},
  {id:"md", label:"Math: measurement & data", src:"i-Ready Measurement and Data", re:null},
  {id:"g", label:"Math: geometry", src:"i-Ready Geometry", re:null}
];
function domainOf(key){
  if(!key) return null;
  if(key.startsWith("k:")) return KIND_STRAND[key.slice(2)] || null;
  const d = DOMAINS.find(d => d.re && d.re.test(key));
  return d ? d.id : null;
}
const COACH = {
  sounds:"Two-minute oral games, no letters: “Say stop without the /s/.” “Change the /m/ in mop to /t/.” “How many sounds in ship?” (3: sh-i-p). Car rides and bath time work well.",
  phonics:"When she reads, point to a tricky pattern (ai, igh, ar, oo) and have her tap the sounds. Dictate a few words for her to spell sound by sound.",
  sight:"A strength. Keep adding words from school to the custom trick-word list in Settings.",
  fluency:"Repeated reading builds fluency: the same short page 3 times over a few days. You read a sentence with expression, she echoes it. Praise smooth, expressive reading, not just speed.",
  vocab:"During read-alouds, stop on one or two juicy words, explain them in kid language, and use them again that week. Ask “What's another word for…?” and “What's the opposite?”",
  comp:"Before reading, predict from the cover. During, ask why characters act as they do. After, retell with first, next, then, last, and name the characters, setting, problem and solution. With nonfiction, look at headings, captions and bold words together.",
  world:"Nonfiction read-alouds about what she loves (animals, space, volcanoes) build the background knowledge that comprehension depends on.",
  oa:"Number talks at dinner: “I have 8 grapes and you have 5. How many more do I have?” “What plus 3 makes 10?” “Is 4 + 4 the same as 5 + 3?”",
  nbt:"Count past 100 together (99, 100, 101…). Bundle sticks or LEGO into tens. Ask “What's 10 more than 47?”",
  md:"Read the kitchen clock at o'clock and half past. Measure things with paper clips or LEGO bricks. Make a tally chart (cars by color) and ask how many more.",
  g:"On grade level. Fold paper and sandwiches into halves and fourths, and name shapes around the house."
};
/* Accuracy for one domain over a window of days, from per-night tallies (falls back to all-time stats). */
function domainStats(id, fromDays, toDays=0){
  const now = new Date(), inWin = s => { const age = (now - new Date(s.d+"T12:00"))/864e5; return age < fromDays && age >= toDays; };
  let ok = 0, n = 0;
  state.sessions.filter(inWin).forEach(s => { const d = s.dom && s.dom[id]; if(d){ ok += d[0]; n += d[1]; } });
  return {ok, n};
}
function domainAllTime(id){
  let ok = 0, n = 0;
  Object.entries(state.stats).forEach(([k, s]) => { if(domainOf(k)===id && !k.startsWith("c:")){ ok += s.right; n += s.seen; } });
  return {ok, n};
}
function sparkSVG(vals){
  if(vals.length < 2) return "";
  const w = 220, h = 44, mx = Math.max(...vals), mn = Math.min(...vals), r = Math.max(1, mx-mn);
  const pts = vals.map((v, i) => `${(i*(w-8)/(vals.length-1)+4).toFixed(1)},${(h-6-(v-mn)/r*(h-14)).toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${w}px;height:${h}px" aria-label="words per minute trend"><polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${vals.map((v, i) => `<circle cx="${(i*(w-8)/(vals.length-1)+4).toFixed(1)}" cy="${(h-6-(v-mn)/r*(h-14)).toFixed(1)}" r="3" fill="var(--accent)"/>`).join("")}</svg>`;
}
function skillMapHTML(){
  const rows = DOMAINS.map(d => {
    let recent = domainStats(d.id, 14), basis = "last 2 weeks";
    if(recent.n < 3){ recent = domainAllTime(d.id); basis = "all time"; }
    if(d.id==="fluency"){
      const probes = (state.fluency || []).slice(-8), reads = probes.length ? probes : state.sessions.filter(s => s.wcpm).slice(-8);
      const last = reads[reads.length-1];
      return `<div class="skrow"><div class="skh"><b>${d.label}</b><span class="muted">${last ? `${last.wcpm} words/min · ${Math.round(100*(last.acc||0))}% accurate` : "after her first Story Scroll"}</span></div>
        ${reads.length>1 ? sparkSVG(reads.map(s => s.wcpm)) : ""}<div class="sksrc">${d.src}</div><details><summary>Ideas for home</summary><div>${COACH[d.id]}</div></details></div>`;
    }
    const pct = recent.n ? Math.round(100*recent.ok/recent.n) : null;
    const a = domainStats(d.id, 7), b = domainStats(d.id, 14, 7);
    const trend = a.n>=5 && b.n>=5 ? (a.ok/a.n - b.ok/b.n > .05 ? " ↗" : b.ok/b.n - a.ok/a.n > .05 ? " ↘" : " →") : "";
    const cls = pct===null ? "" : pct>=90 ? "good" : pct>=75 ? "ok" : "bad";
    return `<div class="skrow"><div class="skh"><b>${d.label}</b><span class="muted">${pct===null ? "not practiced yet" : `${pct}%${trend} · ${recent.n} answers, ${basis}`}</span></div>
      <div class="skbar"><i class="${cls}" style="width:${pct||0}%"></i></div><div class="sksrc">${d.src}</div>
      <details><summary>Ideas for home</summary><div>${COACH[d.id]}</div></details></div>`;
  }).join("");
  return `<div class="panel"><h3>Skill map</h3><div class="muted" style="font-size:13px">First-try accuracy by skill, grouped the way Acadience and i-Ready report. Under 75% is red, 75–89% yellow, 90%+ green.</div>${rows}</div>`;
}

