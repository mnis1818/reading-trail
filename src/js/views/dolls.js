/* ---------------- dolls: Sir Prickles and the hero as inline SVG (Nov 2026) ----------------
   Both pictures show what is worn (state.equip) and grow grander with level: Prickles through 8 stages
   (helmet → cape → archmage hat → golden High Knight helm → radiant gold quills → crown → wings of light),
   the hero through ranks (aura colour) and gear (hat, robe, cloak, boots, amulet and the gem on her staff). */
const GEM_COL = {ruby:"#E0245E", sapphire:"#2F6FD6", emerald:"#23A55A", amethyst:"#9B59D0", diamond:"#DDF3FF", dfshard:"#FF8A1F"};
const star4 = (x, y, r, fill, cls="") => `<path class="${cls}" d="M${x} ${y-r} Q${x+r*.18} ${y-r*.18} ${x+r} ${y} Q${x+r*.18} ${y+r*.18} ${x} ${y+r} Q${x-r*.18} ${y+r*.18} ${x-r} ${y} Q${x-r*.18} ${y-r*.18} ${x} ${y-r}Z" fill="${fill}"/>`;
function prkSVG(lvl = prkLevel(), wornIds = worn().map(g => g.id)){
  const st = prkStage(lvl), has = id => wornIds.includes(id);
  const SP = "M18 76 L8 68 L19 63 L10 53 L23 50 L16 38 L30 39 L28 26 L41 31 L43 18 L53 28 L59 16 L64 29 L73 22 L74 35 L84 33 L80 46 L90 48 L82 57 Z";
  let back = "", front = "";
  if(st>=5) back += `<circle cx="58" cy="58" r="${st>=7?66:56}" fill="url(#pkAura)" class="aura"/>`;
  if(st>=7) back += `<g class="wings" opacity=".85"><path d="M44 40 Q10 -8 -8 4 Q8 14 6 26 Q-8 30 -2 42 Q14 40 22 50 Z" fill="#FFF6D6" stroke="#F0C24B" stroke-width="2"/>
      <path d="M58 34 Q50 -14 30 -12 Q38 0 32 12 Q22 14 24 26 Q40 24 48 40 Z" fill="#FFF6D6" stroke="#F0C24B" stroke-width="2"/></g>`;
  const capeCol = has("starcape") ? "#1B2A6B" : has("redcape") ? "#B3262E" : st>=4 ? "#1F4FA8" : st>=3 ? "#6B3FA0" : st>=2 ? "#B3262E" : null;
  if(capeCol) back += `<path d="M34 52 Q14 80 28 98 L68 98 Q56 72 60 50 Z" fill="${capeCol}"/>${st>=4||has("starcape")?`<path d="M28 98 L68 98" stroke="#F0C24B" stroke-width="3"/>`:""}
    ${has("starcape")?[[34,70],[44,84],[30,90],[52,74],[56,90]].map(([x,y]) => star4(x, y, 3, "#FFF6D6")).join(""):""}`;
  const quills = st>=6 ? "url(#pkGold)" : "#6B4423";
  const tips = lvl>=15 ? `<path d="${SP}" fill="none" stroke="#F0C24B" stroke-width="2.4" stroke-linejoin="round"/>` : "";
  let armor = "";
  if(has("starsteel")) armor = `<path d="M56 58 Q60 86 84 86 Q72 72 75 56 Z" fill="#DCEBFF" stroke="#5B8BD6" stroke-width="2"/>${star4(70, 72, 4.5, "#5B8BD6")}`;
  else if(has("armor")) armor = `<path d="M58 60 Q62 84 82 84 Q72 72 74 58 Z" fill="#C8CFD8" stroke="#7C8796" stroke-width="2"/>`;
  const medal = has("medal") ? `<path d="M74 66 l-4 8 h8z" fill="#2F5E46"/><circle cx="74" cy="77" r="5" fill="#F0C24B" stroke="#B8860B" stroke-width="1.5"/>` : "";
  let shield = "";
  if(has("mirror")) shield = `<circle cx="40" cy="76" r="13" fill="#E8EEF4" stroke="#8A97A8" stroke-width="3"/><path d="M33 70 L38 66" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  else if(has("acorn")) shield = `<ellipse cx="40" cy="79" rx="11" ry="13" fill="#B7793A" stroke="#6B4423" stroke-width="2"/><path d="M28 72 Q40 60 52 72 Z" fill="#7A4E22"/>`;
  let sword = "";
  if(has("sunblade")) sword = `<path d="M100 86 L124 46" stroke="#FFE27A" stroke-width="6" stroke-linecap="round" class="glowline"/><path d="M100 86 L124 46" stroke="#FFF" stroke-width="2" stroke-linecap="round"/><path d="M95 80 L106 86" stroke="#B8860B" stroke-width="3.5" stroke-linecap="round"/>`;
  else if(has("sword")) sword = `<path d="M100 84 L120 50" stroke="#DDE3EA" stroke-width="3.5" stroke-linecap="round"/><path d="M97 78 L106 83" stroke="#B8860B" stroke-width="3" stroke-linecap="round"/><circle cx="120" cy="48" r="2.5" fill="#F0C24B"/>`;
  const knightHelm = (body, plume) => `<path d="M70 55 Q87 30 104 55 Z" fill="${body}" stroke="#6E7884" stroke-width="2"/><path d="M86 38 Q78 22 92 17 Q87 28 90 38Z" fill="${plume}"/>`;
  const goldHelm = plume => `<path d="M69 55 Q87 26 105 55 Z" fill="#F0C24B" stroke="#B8860B" stroke-width="2"/><path d="M76 50 L98 50" stroke="#B8860B" stroke-width="2"/><path d="M87 32 Q74 8 96 4 Q84 18 90 32Z" fill="${plume}"/>`;
  const crown = `<path d="M71 54 L73 36 L80 46 L87 30 L94 46 L101 36 L103 54 Z" fill="#F0C24B" stroke="#B8860B" stroke-width="2"/><circle cx="87" cy="45" r="3" fill="#E0245E"/><circle cx="78" cy="49" r="2" fill="#2F6FD6"/><circle cx="96" cy="49" r="2" fill="#23A55A"/>`;
  let head = "";
  if(has("plumhelm")) head = goldHelm("#FFFFFF");
  else if(has("knhelm")) head = knightHelm("#AEB7C2", "#C0392B");
  else if(st>=6) head = crown + (st>=7 ? `<ellipse cx="87" cy="24" rx="16" ry="4" fill="none" stroke="#FFE27A" stroke-width="3" class="glowline"/>` : "");
  else if(st>=4) head = goldHelm("#2F6FD6");
  else if(st>=3) head = `<path d="M70 55 L90 6 L106 55 Z" fill="#5B3B9A"/><ellipse cx="88" cy="55" rx="21" ry="4.5" fill="#46297E"/><path d="M86 30 l2 4 4 .5 -3 3 1 4 -4-2 -4 2 1-4 -3-3 4-.5z" fill="#F0C24B"/><circle cx="96" cy="44" r="2" fill="#F0C24B"/>`;
  else if(st>=1) head = knightHelm("#AEB7C2", "#C0392B");
  const sparkles = st>=5 ? star4(-2, 30, 5, "#FFE27A", "spk") + star4(118, 20, 4, "#FFE27A", "spk s2") + star4(10, 96, 4, "#FFE27A", "spk s3") : "";
  return `<svg viewBox="-12 -16 148 120" role="img" aria-label="${esc(prkName(lvl))}">
    <defs><radialGradient id="pkAura"><stop offset="0" stop-color="#FFE27A" stop-opacity=".75"/><stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient>
      <linearGradient id="pkGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0C24B"/><stop offset="1" stop-color="#8B5A2B"/></linearGradient></defs>
    ${back}
    <path d="${SP}" fill="${quills}"/>${tips}
    <ellipse cx="55" cy="68" rx="36" ry="22" fill="#8B5A2B"/>
    <path d="M68 50 Q98 52 110 68 Q99 82 70 84 Q60 67 68 50Z" fill="#EBCB9B"/>
    ${armor}${medal}
    <circle cx="76" cy="52" r="5" fill="#C9A06A"/>
    <circle cx="110" cy="68" r="4.5" fill="#2A1A0E"/><circle cx="90" cy="61" r="3.4" fill="#2A1A0E"/><circle cx="91.2" cy="59.8" r="1.1" fill="#fff"/>
    <ellipse cx="84" cy="71" rx="4.5" ry="2.6" fill="#F2A0A0" opacity=".75"/>
    <ellipse cx="44" cy="89" rx="7" ry="4" fill="#5A3A1E"/><ellipse cx="72" cy="89" rx="7" ry="4" fill="#5A3A1E"/>
    ${shield}${sword}${head}${sparkles}</svg>`;
}
const HERO_LOOK = {
  wizard:{robe:"#5B3B9A", hat:"#3B4FB8"}, elf:{robe:"#3F7D3A", hat:"#2E5E2B"}, fairy:{robe:"#E58FB8", hat:null},
  knight:{robe:"#B33A3A", hat:null}, dragon:{robe:"#C2662B", hat:"#7C8796"}
};
const RANK_AURA = [null, "#86C9A1", "#7FB2FF", "#C39BFF", "#FFD45A", "#FF9F45", "#FFE27A", "#FFFFFF"];
function heroSVG(h = hero(), wornIds = worn().map(g => g.id), rank = heroRankIdx()){
  const has = id => wornIds.includes(id), L = HERO_LOOK[h.id] || HERO_LOOK.wizard;
  const gemId = ["dfshard","diamond","amethyst","emerald","sapphire","ruby"].find(has);
  const ownedGems = ["ruby","sapphire","emerald","amethyst","diamond","dfshard"].filter(id => state.gear.includes(id));
  let out = `<defs><radialGradient id="hrAura"><stop offset="0" stop-color="${RANK_AURA[Math.min(rank, RANK_AURA.length-1)]||"#fff"}" stop-opacity=".8"/><stop offset="1" stop-color="${RANK_AURA[Math.min(rank, RANK_AURA.length-1)]||"#fff"}" stop-opacity="0"/></radialGradient>
    <linearGradient id="hrSun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD45A"/><stop offset="1" stop-color="#FF7A2F"/></linearGradient></defs>`;
  if(rank>=1) out += `<ellipse cx="50" cy="72" rx="${44 + rank*2}" ry="${62 + rank*2}" fill="url(#hrAura)" class="aura"/>`;
  if(h.id==="fairy") out += `<g opacity=".8"><ellipse cx="30" cy="60" rx="16" ry="24" fill="#CDEBFF" stroke="#7FB2FF" stroke-width="2" transform="rotate(-25 30 60)"/><ellipse cx="70" cy="60" rx="16" ry="24" fill="#CDEBFF" stroke="#7FB2FF" stroke-width="2" transform="rotate(25 70 60)"/></g>`;
  if(has("sunclk")) out += `<path d="M34 54 L12 124 L88 124 L66 54 Z" fill="url(#hrSun)"/>`;
  else if(has("batcloak")) out += `<path d="M34 54 L10 120 Q18 114 24 122 Q30 114 38 122 Q44 114 50 122 Q56 114 62 122 Q70 114 76 122 Q82 114 90 120 L66 54 Z" fill="#3A2350"/>`;
  const robe = has("deeprobe") ? "#2A1745" : has("moonrobe") ? "#22306E" : has("travrobe") ? "#7A5B33" : L.robe;
  out += `<path d="M38 54 Q50 50 62 54 L76 120 Q50 126 24 120 Z" fill="${robe}"/>`;
  if(has("deeprobe")) out += `<path d="M24 120 Q50 126 76 120" stroke="#F0C24B" stroke-width="3" fill="none"/>` + [[40,80],[58,92],[46,106],[62,110],[36,100]].map(([x,y]) => star4(x, y, 2.8, "#FFE27A")).join("");
  if(has("moonrobe")) out += [[42,84],[58,98],[48,110]].map(([x,y]) => star4(x, y, 3, "#DDE6FF")).join("") + `<path d="M60 76 a6 6 0 1 0 4 10 a5 5 0 1 1 -4 -10z" fill="#DDE6FF"/>`;
  if(has("travrobe")) out += `<rect x="34" y="94" width="10" height="9" rx="2" fill="#5E4426"/><rect x="56" y="94" width="10" height="9" rx="2" fill="#5E4426"/>`;
  out += `<path d="M24 120 Q50 126 76 120" stroke="rgba(0,0,0,.2)" stroke-width="2" fill="none"/>`;
  // arms and hands
  out += `<path d="M38 56 Q26 70 28 84" stroke="${robe}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M62 56 Q74 66 78 76" stroke="${robe}" stroke-width="9" stroke-linecap="round" fill="none"/>`;
  out += `<circle cx="28" cy="86" r="4.5" fill="#F2C9A0"/><circle cx="79" cy="78" r="4.5" fill="#F2C9A0"/>`;
  // boots
  const boot = has("runboots") ? `<path d="M37 114 L37 128 L47 128 L46 114Z M54 114 L54 128 L64 128 L63 114Z" fill="#8B5A2B"/><rect x="37" y="119" width="9" height="2.5" fill="#F0C24B"/><rect x="54" y="119" width="9" height="2.5" fill="#F0C24B"/>`
    : has("bouncy") ? `<ellipse cx="42" cy="125" rx="7" ry="4" fill="#D33F3F"/><ellipse cx="59" cy="125" rx="7" ry="4" fill="#D33F3F"/><path d="M38 129 l2 2 l2 -2 l2 2 l2 -2 M55 129 l2 2 l2 -2 l2 2 l2 -2" stroke="#7C8796" stroke-width="1.5" fill="none"/>`
    : `<ellipse cx="42" cy="124" rx="7" ry="4" fill="#4A2E18"/><ellipse cx="59" cy="124" rx="7" ry="4" fill="#4A2E18"/>`;
  out += boot;
  // head
  out += `<path d="M34 40 Q32 20 50 20 Q68 20 66 40 Q68 56 60 58 L40 58 Q32 56 34 40Z" fill="#6B3E1F"/>
    <circle cx="50" cy="38" r="14" fill="#F2C9A0"/><circle cx="45" cy="37" r="1.8" fill="#2A1A0E"/><circle cx="55" cy="37" r="1.8" fill="#2A1A0E"/>
    <path d="M45 43 Q50 47 55 43" stroke="#7A3B2E" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="41" cy="42" rx="3" ry="1.8" fill="#F2A0A0" opacity=".7"/><ellipse cx="59" cy="42" rx="3" ry="1.8" fill="#F2A0A0" opacity=".7"/>`;
  // amulet
  if(has("heartamu")) out += `<path d="M50 70 l-6 -6 a3.5 3.5 0 0 1 6 -4 a3.5 3.5 0 0 1 6 4z" fill="#E0245E" class="glowfill"/><path d="M44 56 Q50 62 56 56" stroke="#F0C24B" stroke-width="1.5" fill="none"/>`;
  else if(has("keyamu")) out += `<path d="M44 56 Q50 62 56 56" stroke="#F0C24B" stroke-width="1.5" fill="none"/><circle cx="50" cy="63" r="3" fill="none" stroke="#F0C24B" stroke-width="2"/><path d="M50 66 L50 73 M50 70 L53 70 M50 73 L53 73" stroke="#F0C24B" stroke-width="2"/>`;
  else if(has("glowamu")) out += `<path d="M44 56 Q50 62 56 56" stroke="#C9A06A" stroke-width="1.5" fill="none"/><circle cx="50" cy="64" r="4" fill="#5BD394" class="glowfill"/>`;
  // hat
  if(has("dfcrown")) out += `<path d="M36 28 L38 14 L44 22 L50 10 L56 22 L62 14 L64 28 Z" fill="#F0C24B" stroke="#B8860B" stroke-width="1.5"/><circle cx="50" cy="22" r="3.2" fill="#FF8A1F" class="glowfill"/>`;
  else if(has("starhat") || has("owlhat") || L.hat){
    const col = has("starhat") ? "#1C2559" : has("owlhat") ? "#7A5B33" : L.hat;
    if(h.id==="elf" && !has("starhat") && !has("owlhat")) out += `<path d="M34 40 Q34 18 50 16 Q66 18 66 40 Q60 26 50 26 Q40 26 34 40Z" fill="${col}"/>`;
    else if(h.id==="dragon" && !has("starhat") && !has("owlhat")) out += `<path d="M35 34 Q36 16 50 16 Q64 16 65 34 Z" fill="${col}" stroke="#4A5568" stroke-width="1.5"/><path d="M50 16 L50 8" stroke="#C0392B" stroke-width="3"/>`;
    else out += `<path d="M30 30 Q46 22 54 0 Q60 18 70 30 Z" fill="${col}"/><ellipse cx="50" cy="30" rx="22" ry="4.5" fill="${col}" stroke="rgba(0,0,0,.25)" stroke-width="1"/>`
      + (has("starhat") ? star4(50, 16, 3.5, "#FFE27A") + star4(58, 24, 2.5, "#FFE27A") + star4(43, 25, 2.5, "#FFE27A") : "")
      + (has("owlhat") ? `<path d="M60 26 Q74 14 70 2 Q66 14 58 22Z" fill="#E7D8B8" stroke="#8C7B5A" stroke-width="1"/>` : "")
      + (!has("owlhat") && !has("starhat") ? star4(52, 14, 3, "#F0C24B") : "");
  } else if(h.id==="knight") out += `<path d="M38 26 L40 16 L45 22 L50 13 L55 22 L60 16 L62 26 Z" fill="#F0C24B" stroke="#B8860B" stroke-width="1.5"/>`;
  else if(h.id==="fairy") out += `<path d="M40 25 Q50 18 60 25" stroke="#F0C24B" stroke-width="2.5" fill="none"/>${star4(50, 19, 3.5, "#F0C24B")}`;
  // tool
  if(h.tool==="staff" || !["bow","wand","sword","saddle"].includes(h.tool)){
    out += `<path d="M81 30 L81 126" stroke="#7A4E22" stroke-width="4" stroke-linecap="round"/>`;
    ownedGems.filter(id => id!==gemId).slice(0, 5).forEach((id, i) => { out += `<circle cx="81" cy="${52 + i*9}" r="2.6" fill="${GEM_COL[id]}" stroke="#4A2E18" stroke-width=".8"/>`; });
    out += `<path d="M75 30 Q81 18 87 30" stroke="#7A4E22" stroke-width="3" fill="none"/><circle cx="81" cy="26" r="6.5" fill="${gemId ? GEM_COL[gemId] : "#B9E1FF"}" stroke="#4A2E18" stroke-width="1.2" class="${gemId?"glowfill":""}"/>`;
  } else if(h.tool==="bow") out += `<path d="M84 44 Q98 78 84 112" stroke="#7A4E22" stroke-width="3.5" fill="none"/><path d="M84 44 L84 112" stroke="#DDD" stroke-width="1"/>${gemId?`<circle cx="91" cy="78" r="4" fill="${GEM_COL[gemId]}" class="glowfill"/>`:""}`;
  else if(h.tool==="wand") out += `<path d="M80 78 L92 50" stroke="#F0C24B" stroke-width="3" stroke-linecap="round"/>${star4(93, 47, 6, gemId ? GEM_COL[gemId] : "#FFE27A", "glowfill")}`;
  else if(h.tool==="sword") out += `<path d="M80 78 L94 34" stroke="#DDE3EA" stroke-width="4" stroke-linecap="round"/><path d="M76 74 L86 80" stroke="#B8860B" stroke-width="3.5" stroke-linecap="round"/>${gemId?`<circle cx="80" cy="79" r="3" fill="${GEM_COL[gemId]}"/>`:""}`;
  else out += `<path d="M80 80 L96 30" stroke="#8B5A2B" stroke-width="3.5" stroke-linecap="round"/><path d="M96 30 L93 22 L100 26Z" fill="#DDE3EA"/>${gemId?`<circle cx="90" cy="48" r="3" fill="${GEM_COL[gemId]}"/>`:""}`;
  return `<svg viewBox="0 -4 100 136" role="img" aria-label="${esc(hero().name)}, ${esc(heroRank())}">${out}</svg>`;
}
const heroBadge = (cls = "") => `<span class="herodoll ${cls}">${heroSVG()}</span>`;
