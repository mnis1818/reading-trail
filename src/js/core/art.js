/* ---------------- art: OpenMoji pictures instead of the phone's emoji ----------------
   The flat OpenMoji style was picked (Oct 2026). Content keeps plain emoji everywhere; after each render, artify()
   swaps any emoji found in ART (content/art-map.js, made by scripts/fetch-art.mjs) for an <img> of the same size
   (1em), with the emoji's name as alt text. Text inside <option>, <textarea> and SVG is left alone; the map draws its
   pictures with svgArt(). Unknown emoji simply stay as they are. */
const ART_KEYS = Object.keys(ART).sort((a, b) => b.length - a.length);
const ART_RE = ART_KEYS.length ? new RegExp(ART_KEYS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "gu") : null;
const artSrc = e => ART[e] ? "art/openmoji/" + ART[e][0] : null;
const artImg = e => ART[e] ? `<img class="om" src="${artSrc(e)}" alt="${esc(ART[e][1])}" draggable="false">` : esc(e);
/* An emoji inside SVG: an <image> centred on (cx, cy), or the emoji as <text> if there's no picture for it. */
function svgArt(e, cx, cy, size, extra = ""){
  if(ART[e]) return `<image href="${artSrc(e)}" x="${cx - size/2}" y="${cy - size/2}" width="${size}" height="${size}" ${extra}/>`;
  return `<text x="${cx}" y="${cy + size*0.35}" text-anchor="middle" font-size="${size}" ${extra}>${e}</text>`;
}
function artify(root){
  if(!ART_RE || !root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => {
    const p = n.parentNode;
    if(!p || /^(OPTION|TEXTAREA|SCRIPT|STYLE|TITLE)$/.test(p.nodeName) || (p.closest && p.closest("svg"))) return NodeFilter.FILTER_REJECT;
    ART_RE.lastIndex = 0;
    return ART_RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
  }});
  const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const text = n.nodeValue, frag = document.createDocumentFragment(); let last = 0;
    ART_RE.lastIndex = 0;
    for(const m of text.matchAll(ART_RE)){
      if(m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const img = document.createElement("img");
      img.className = "om"; img.src = artSrc(m[0]); img.alt = ART[m[0]][1]; img.draggable = false;
      frag.appendChild(img); last = m.index + m[0].length;
    }
    if(last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    n.parentNode.replaceChild(frag, n);
  });
}
/* Scenery for each land on the quest map, drawn faintly behind the trail. */
const LAND_SCENERY = [["🌳","🌾","🏡","🌻"],["🌲","🍄","🌲","🦉"],["🏔️","❄️","🏔️","☃️"],["⛏️","💎","🪨","🕯️"],["🌿","🐸","🪷","🌫️"],["🔥","🪨","🌋","🔥"]];
