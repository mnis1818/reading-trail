/* ---------------- number runes v2 (Oct 2026): all four first-grade math strands ----------------
   oa operations & algebraic thinking · nbt number & place value · md measurement & data · g geometry.
   Each night draws kinds by spaced repetition on "k:<kind>". */
const MATH_STRANDS = {
  oa:{label:"Operations & algebra", kinds:["add","sub","make10","missing","truefalse","threeadd","story","morestory","changestory","add20","sub20"]},
  nbt:{label:"Number & place value", kinds:["compare","tens","next","placevalue","symbols","plus10","add2d","count120","flip","addtens","subtens"]},
  md:{label:"Measurement & data", kinds:["clock","clockpick","length","measure","graph"]},
  g:{label:"Geometry", kinds:["shape","fraction"]}
};
const KIND_STRAND = {}; Object.entries(MATH_STRANDS).forEach(([s, v]) => v.kinds.forEach(k => KIND_STRAND[k] = s));
const MATH_PHRASES2 = ["What number is missing?","Is this true or false?","What time does the clock show?","Which clock shows","o'clock?","thirty?",
  "Which one is the longest?","Which one is the shortest?","How many paper clips long is the pencil?","What is 10 more than","What is 10 less than",
  "Which sign makes it true?","What number is","tens and","ones?","How many tens are in","What comes next?",
  "Which shape is cut into halves?","Which shape is cut into fourths?","Which shape is cut into equal parts?"];
const GRAPHS = [
  {cats:[["🍎","apples"],["🍌","bananas"],["🍇","grapes"]], title:"Snacks we picked"},
  {cats:[["🐶","dogs"],["🐱","cats"],["🐟","fish"]], title:"Our class pets"},
  {cats:[["🐞","ladybugs"],["🐝","bees"],["🐜","ants"]], title:"Bugs we spotted"},
  {cats:[["💎","gems"],["🪙","coins"],["🔑","keys"]], title:"Treasure Gimble found"}
];
const graphQs = g => {
  const out = [], n = g.cats.map(c => c[1]);
  n.forEach(a => out.push(`How many ${a} are there?`));
  out.push("Which one has the most?", "Which one has the fewest?", "How many are there in all?");
  n.forEach(a => n.forEach(b => { if(a!==b) out.push(`How many more ${a} than ${b}?`); }));
  return out;
};
const MORE_STORY = [
  {e:"🥕", s:["Turnip has","carrots. Gimble has","carrots. How many more carrots does Turnip have?"]},
  {e:"💎", s:["Gimble found","gems. Ember found","gems. How many more gems did Gimble find?"]},
  {e:"🌰", s:["Sir Prickles has","acorns. Skywing has","acorns. How many more acorns does Sir Prickles have?"]}
];
const CHANGE_STORY = [
  {e:"🌰", s:["Sir Prickles had","acorns. He found some more. Now he has","acorns. How many did he find?"]},
  {e:"🍯", s:["Bramblewick baked","honey cakes. He baked some more. Now there are","honey cakes. How many more did he bake?"]}
];
function clockSVG(h, m, size=120){
  let nums = "";
  for(let i=1;i<=12;i++){ const a = i*Math.PI/6; nums += `<text x="${50+36*Math.sin(a)}" y="${54-36*Math.cos(a)}" text-anchor="middle" font-size="11" font-family="Andika, sans-serif" fill="var(--ink)">${i}</text>`; }
  const ha = ((h%12) + m/60)*30*Math.PI/180, ma = m*6*Math.PI/180;
  return `<svg viewBox="0 0 100 100" style="width:${size}px;height:${size}px" aria-label="clock"><circle cx="50" cy="50" r="46" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>${nums}
    <line x1="50" y1="50" x2="${50+22*Math.sin(ha)}" y2="${50-22*Math.cos(ha)}" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
    <line x1="50" y1="50" x2="${50+33*Math.sin(ma)}" y2="${50-33*Math.cos(ma)}" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3" fill="var(--ink)"/></svg>`;
}
const pencilSVG = (len, off=0, color="#E0B44A") => `<svg viewBox="0 0 300 24" style="width:100%;max-width:300px;height:24px" aria-hidden="true"><g transform="translate(${off},0)">
  <rect x="0" y="4" width="${len-22}" height="16" rx="3" fill="${color}" stroke="#5E3415" stroke-width="2"/><rect x="0" y="4" width="10" height="16" rx="3" fill="#E89AA5" stroke="#5E3415" stroke-width="2"/>
  <path d="M${len-22} 4 L${len} 12 L${len-22} 20 Z" fill="#F2D3A0" stroke="#5E3415" stroke-width="2"/><path d="M${len-6} 10 L${len} 12 L${len-6} 14Z" fill="#333"/></g></svg>`;
function fractionSVG(shape, parts, equal){
  const s = 'fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="4"';
  let body = shape==="circle" ? `<circle cx="50" cy="50" r="40" ${s}/>` : `<rect x="12" y="12" width="76" height="76" ${s}/>`;
  const L = (x1,y1,x2,y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--accent)" stroke-width="4"/>`;
  if(shape==="circle"){
    if(parts===2) body += equal ? L(50,10,50,90) : L(30,15,30,85);
    else body += equal ? L(50,10,50,90)+L(10,50,90,50) : L(35,12,35,88)+L(12,40,88,40);
  } else {
    if(parts===2) body += equal ? L(50,12,50,88) : L(34,12,34,88);
    else body += equal ? L(50,12,50,88)+L(12,50,88,50) : L(30,12,30,88)+L(12,64,88,64);
  }
  return `<svg viewBox="0 0 100 100" class="shape" aria-hidden="true">${body}</svg>`;
}

