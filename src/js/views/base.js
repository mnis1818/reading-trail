/* ---------------- views ---------------- */
let view = "home", parentTab = "progress", session = null, lastResult = null, afterHero = null, chapterView = 0;
const app = document.getElementById("app");
const SPEAKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const SMALL_SPK = SPEAKER.replace('<svg','<svg style="width:22px;height:22px;vertical-align:-5px"');

