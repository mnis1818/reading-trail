/* ---------------- number runes v2: item makers ---------------- */
const TF = [{html:"👍 True", t:true},{html:"👎 False", t:false}];
function mathItem2(kind){
  const M = state.settings.mathMax || 10, box = '<span class="q">?</span>';
  if(kind==="missing"){
    const c = rint(4, M), a = rint(1, c-1), b = c-a, form = rint(0, 3);
    const eq = [`${a} + ${box} = ${c}`, `${box} + ${b} = ${c}`, `${c} − ${box} = ${a}`, `${c} = ${a} + ${box}`][form];
    return {type:"choice", key:"k:missing", say:"What number is missing?", three:true, display:`<div style="font-size:19px">What number is missing?</div><div class="eq">${eq}</div>`, options:numOpts([b, a, b, b][form], 0, M)};
  }
  if(kind==="truefalse"){
    const a = rint(1, Math.min(9, M-1)), b = rint(1, Math.min(9, M-a)), s = a+b, tru = Math.random() < .5;
    let right, val;
    if(Math.random() < .4){ val = tru ? s : s + pick([-1, 1, 2]); right = String(val); }
    else { const c = rint(0, s); let d = s-c; if(!tru) d = d===0 ? 1 : d + pick([-1, 1]); val = c+d; right = `${c} + ${d}`; }
    const isTrue = val === s;
    return {type:"choice", key:"k:truefalse", say:"Is this true or false?", two:true, display:`<div style="font-size:19px">True or false?</div><div class="eq">${a} + ${b} = ${right}</div>`,
      options:TF.map(o => ({html:o.html, correct:o.t===isTrue}))};
  }
  if(kind==="threeadd"){
    const cap = Math.min(M, 18); let a, b, c; do{ a = rint(1, 7); b = rint(1, 7); c = rint(1, 7); }while(a+b+c > cap);
    return {type:"choice", key:"k:threeadd", say:["What is", a, "plus", b, "plus", c], three:true,
      display:`<div class="eq">${a} + ${b} + ${c} = ${box}</div><div class="muted" style="font-size:14px">Tip: look for two numbers that make 10!</div>`, options:numOpts(a+b+c, 0, 20)};
  }
  if(kind==="morestory"){
    const T = pick(MORE_STORY), a = rint(4, Math.min(M, 15)), b = rint(1, a-1);
    return {type:"choice", key:"k:morestory", say:[T.s[0], a, T.s[1], b, T.s[2]], three:true,
      display:`<div class="storytext">${T.s[0]} <b>${a}</b> ${T.s[1]} <b>${b}</b> ${T.s[2]}</div>`, options:numOpts(a-b, 0, 15)};
  }
  if(kind==="changestory"){
    const T = pick(CHANGE_STORY), a = rint(2, 8), tot = rint(a+1, Math.min(Math.max(M, 10), a+9));
    return {type:"choice", key:"k:changestory", say:[T.s[0], a, T.s[1], tot, T.s[2]], three:true,
      display:`<div class="storytext">${T.s[0]} <b>${a}</b> ${T.s[1]} <b>${tot}</b> ${T.s[2]}</div>`, options:numOpts(tot-a, 0, 20)};
  }
  if(kind==="placevalue"){
    const t = rint(1, 9), o = rint(0, 9);
    if(Math.random() < .5) return {type:"choice", key:"k:placevalue", say:["What number is", t, "tens and", o, "ones?"], three:true,
      display:`<div class="eq" style="font-size:24px">${t} tens and ${o} ones = ${box}</div>`, options:numOpts(10*t+o, 0, 99)};
    const n = 10*t+o, opts = [...new Set([t, o===t ? (t+1)%10 : o, 10*t])];
    return {type:"choice", key:"k:placevalue", say:["How many tens are in", n], three:true,
      display:`<div class="eq">${n}</div><div style="font-size:20px">How many tens?</div>`, options:shuffle(opts).map(x => ({html:String(x), correct:x===t}))};
  }
  if(kind==="symbols"){
    let a = rint(10, 99), b = Math.random() < .2 ? a : rint(10, 99);
    if(a!==b && Math.random() < .4){ const s = String(a); if(s[0]!==s[1]) b = +(s[1]+s[0]); }
    const right = a>b ? ">" : a<b ? "<" : "=";
    return {type:"choice", key:"k:symbols", say:"Which sign makes it true?", three:true, gt:true,
      display:`<div class="eq">${a} <span class="q">☐</span> ${b}</div>`, options:shuffle([">","<","="]).map(s => ({html:esc(s), correct:s===right}))};
  }
  if(kind==="plus10"){
    const more = Math.random() < .5, n = more ? rint(5, 89) : rint(15, 99), ans = more ? n+10 : n-10;
    return {type:"choice", key:"k:plus10", say:[more ? "What is 10 more than" : "What is 10 less than", n], three:true,
      display:`<div class="eq" style="font-size:30px">10 ${more?"more":"less"} than ${n} = ${box}</div>`, options:numOpts(ans, 0, 110)};
  }
  if(kind==="add2d"){
    const a = 10*rint(1, 8) + rint(0, 8), tensOnly = Math.random() < .4;
    const b = tensOnly ? 10*rint(1, 9 - Math.floor(a/10)) : rint(1, 9 - a%10);
    return {type:"choice", key:"k:add2d", say:["What is", a, "plus", b], three:true, display:`<div class="eq">${a} + ${b} = ${box}</div>`, options:numOpts(a+b, 0, 120)};
  }
  if(kind==="count120"){
    const s = rint(96, 117), seq = [s, s+1, s+2];
    return {type:"choice", key:"k:count120", say:["What comes next?", ...seq], three:true, display:`<div class="eq">${seq.join(", ")}, ${box}</div>`, options:numOpts(s+3, 90, 120)};
  }
  if(kind==="clock" || kind==="clockpick"){
    const h = rint(1, 12), m = Math.random() < .5 ? 30 : 0, fmt = (h, m) => `${h}:${m ? "30" : "00"}`;
    const near = [[h, m ? 0 : 30], [m ? (h%12)+1 : (h+10)%12+1, 30]];
    const opts = [[h, m], ...near];
    if(kind==="clock") return {type:"choice", key:"k:clock", say:"What time does the clock show?", three:true,
      display:clockSVG(h, m, 150) + `<div style="font-size:19px">What time is it?</div>`, options:shuffle(opts).map(([a, b]) => ({html:fmt(a, b), correct:a===h && b===m}))};
    return {type:"choice", key:"k:clockpick", say:["Which clock shows", h, m ? "thirty?" : "o'clock?"], three:true,
      display:`<div class="eq" style="font-size:28px">Which clock shows ${fmt(h, m)}?</div>`, options:shuffle(opts).map(([a, b]) => ({html:clockSVG(a, b, 84), correct:a===h && b===m}))};
  }
  if(kind==="length"){
    const lens = shuffle([150, 185, 220, 255, 290]).slice(0, 3), longest = Math.random() < .5, target = longest ? Math.max(...lens) : Math.min(...lens);
    const colors = shuffle(["#E0B44A","#7FB3D5","#E89AA5","#9BC98B"]);
    return {type:"choice", key:"k:length", say:longest ? "Which one is the longest?" : "Which one is the shortest?", text:true,
      display:`<div class="eq" style="font-size:24px">Which pencil is the ${longest ? "longest" : "shortest"}?</div>`,
      options:lens.map((l, i) => ({html:pencilSVG(l - 0, rint(0, 300-l), colors[i]), correct:l===target}))};
  }
  if(kind==="measure"){
    const n = rint(3, 8), u = 34, W = n*u + 8;
    let clips = ""; for(let i=0;i<n;i++) clips += `<rect x="${4+i*u+2}" y="36" width="${u-4}" height="12" rx="6" fill="none" stroke="#7C8796" stroke-width="2.5"/><rect x="${4+i*u+7}" y="39" width="${u-14}" height="6" rx="3" fill="none" stroke="#7C8796" stroke-width="2"/>`;
    const pencil = `<g transform="translate(4,6)"><rect x="0" y="4" width="${n*u-22}" height="16" rx="3" fill="#E0B44A" stroke="#5E3415" stroke-width="2"/><rect x="0" y="4" width="10" height="16" rx="3" fill="#E89AA5" stroke="#5E3415" stroke-width="2"/><path d="M${n*u-22} 4 L${n*u} 12 L${n*u-22} 20 Z" fill="#F2D3A0" stroke="#5E3415" stroke-width="2"/></g>`;
    return {type:"choice", key:"k:measure", say:"How many paper clips long is the pencil?", three:true,
      display:`<svg viewBox="0 0 ${W} 54" style="width:100%;max-width:320px" aria-label="a pencil measured with paper clips">${pencil}${clips}</svg><div style="font-size:18px">How many paper clips long?</div>`, options:numOpts(n, 1, 10)};
  }
  if(kind==="graph"){
    const g = pick(GRAPHS), counts = shuffle([1,2,3,4,5,6,7]).slice(0, 3), names = g.cats.map(c => c[1]);
    const rows = g.cats.map((c, i) => `<div class="grow"><span class="gl">${c[0]}</span><span class="gi">${c[0].repeat(counts[i])}</span></div>`).join("");
    const graph = `<div class="graph"><div class="gt">${esc(g.title)}</div>${rows}</div>`, D = q => graph + `<div style="font-size:19px;font-weight:700">${esc(q)}</div>`;
    const qt = pick(["count","most","fewest","total","more","more"]);
    if(qt==="count"){ const i = rint(0, 2); return {type:"choice", key:"k:graph", say:`How many ${names[i]} are there?`, three:true, display:D(`How many ${names[i]} are there?`), options:numOpts(counts[i], 0, 9)}; }
    if(qt==="most" || qt==="fewest"){ const v = qt==="most" ? Math.max(...counts) : Math.min(...counts);
      return {type:"choice", key:"k:graph", say:`Which one has the ${qt}?`, three:true, display:D(`Which one has the ${qt}?`), options:g.cats.map((c, i) => ({html:c[0], correct:counts[i]===v}))}; }
    if(qt==="total") return {type:"choice", key:"k:graph", say:"How many are there in all?", three:true, display:D("How many are there in all?"), options:numOpts(counts[0]+counts[1]+counts[2], 0, 21)};
    let i = rint(0, 2), j = rint(0, 2); while(j===i || counts[i]<=counts[j]){ i = rint(0, 2); j = rint(0, 2); }
    return {type:"choice", key:"k:graph", say:`How many more ${names[i]} than ${names[j]}?`, three:true, display:D(`How many more ${names[i]} than ${names[j]}?`), options:numOpts(counts[i]-counts[j], 0, 7)};
  }
  if(kind==="fraction"){
    const q = pick(["halves","fourths","equal"]), sh = () => pick(["circle","square"]);
    const sets = {halves:[[2,true,1],[2,false,0],[4,true,0]], fourths:[[4,true,1],[4,false,0],[2,true,0]], equal:[[pick([2,4]),true,1],[2,false,0],[4,false,0]]}[q];
    const say = {halves:"Which shape is cut into halves?", fourths:"Which shape is cut into fourths?", equal:"Which shape is cut into equal parts?"}[q];
    return {type:"choice", key:"k:fraction", say, three:true, display:`<div class="eq" style="font-size:22px">${esc(say)}</div>`,
      options:shuffle(sets).map(([p, eq, ok]) => ({html:fractionSVG(sh(), p, eq), correct:!!ok}))};
  }
  return null;
}
const MATH_REVIEW = ["missing","truefalse","placevalue","symbols","plus10","clock","measure","graph","fraction","morestory","add2d","count120","changestory"];

