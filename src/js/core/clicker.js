/* ---------------- word clicker for timed reads (Dec 2026) ----------------
   On Story Scrolls and the one-minute read she was losing her place. With the clicker (settings.pointer "word", the
   default) the word she's on is lit up. While the timer runs, she taps 👉 Next word as she reads each word, and the
   light moves on. The grown-up still taps any word to mark a miss. In the one-minute read, the clicker's position
   is offered as the last word read when time is up. Other modes: "line" (light the line, ▲ ▼) and "off". */
const pointerMode = () => state.settings.pointer || (state.settings.guide===false ? "off" : "word");
const clickerOn = it => pointerMode()==="word" && !!it && (it.type==="passage" || it.type==="minute") && it.phase==="reading";
const clickerBar = () => `<div class="clicker"><button class="btn soft" data-a="wprev" aria-label="Back one word">◀</button><button class="btn primary clickbig" data-a="wnext">👉 Next word</button></div>`;
const pointerWords = it => it.type==="minute" ? minuteWords(it.p).length : wordsOf(it.p).length;
/* Moves the light without redrawing the card, so the timer, scroll position and miss marks stay put. */
function movePointer(d){
  const it = session && view==="card" ? curItem() : null; if(!clickerOn(it)) return;
  it.wi = Math.max(0, Math.min(pointerWords(it) - 1, (it.wi||0) + d));
  const card = document.getElementById("card"); if(!card) return;
  card.querySelectorAll(".pw").forEach(el => { const i = +el.dataset.i; el.classList.toggle("cur", i===it.wi); el.classList.toggle("rd", i < it.wi); });
  const cur = card.querySelector(".pw.cur");
  card.querySelectorAll(".ps").forEach(ps => ps.classList.toggle("lit", !!cur && ps.contains(cur)));
  guideScroll(); persistSession();
}
ACTIONS.wnext = () => movePointer(1);
ACTIONS.wprev = () => movePointer(-1);
ACTIONS.pointer = b => { state.settings.pointer = b.dataset.v; state.settings.guide = b.dataset.v==="line"; save(); render(); };
