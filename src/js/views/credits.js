/* ---------------- credits ----------------
   Every outside asset and its license (CC BY assets require attribution). Add new art sources here. */
const CREDITS = [
  ["Andika font", "SIL International", "SIL Open Font License 1.1"],
  ["Cinzel font", "Natanael Gama", "SIL Open Font License 1.1"],
  ["Chess pieces font", "Noto Sans Symbols 2, The Symbols Project Authors (Google Fonts)", "SIL Open Font License 1.1"],
  ["Chess rules engine", "chess.js by Jeff Hlywa", "BSD 2-Clause License"],
  ["Voices", "Kokoro-82M by hexgrad (af_heart, af_sarah, af_sky, af_bella, bf_emma, bm_george, bm_lewis, am_puck, am_fenrir, am_onyx)", "Apache License 2.0"],
  ["Pictures", "OpenMoji, the open-source emoji and icon project (openmoji.org)", "CC BY-SA 4.0"],
  ["Offline support", "Workbox by Google", "MIT License"]
];
SETTINGS_PANELS.push(() => `<div class="panel"><h3>Credits</h3><div class="list">${CREDITS.map(c => `<div class="li"><span><b>${esc(c[0])}</b><br><span class="muted" style="font-size:13px">${esc(c[1])}</span></span><span class="muted" style="font-size:13px;text-align:right">${esc(c[2])}</span></div>`).join("")}</div></div>`);
