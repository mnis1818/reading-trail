/* ---------------- quests (Nov 2026) ----------------
   Each adventure is data. state.questNum picks one: 1 = the Potato Quest, 2 = the Deepfire Jewel; later numbers
   replay the last adventure with its "again" intro. useQuest() points the shared globals (STOPS, LANDS, CHAPTERS,
   CHAPTER_Q) at the current adventure; render() and startSession() call it, so every screen sees the right one.
   The end-of-night screens keep the quest index in lastResult.q, because a finale moves questNum on. */
const LAND_SCENERY2 = [["🏘️","⛏️","🌲","🪨"],["🛤️","⛏️","🪨","🕯️"],["💎","🔮","💠","✨"],["🌊","🍄","🛶","💧"],["🔥","⚒️","🔨","⚙️"],["🌑","🕸️","🦇","🌫️"]];
const QUESTS = [
  {id:"potato", title:"The Potato Quest", lands:LANDS, stops:STOPS, chapters:CHAPTERS, chq:CHAPTER_Q, again:QUEST_AGAIN,
    relic:"🥔", relicName:"Potato of Doom", carry:"Still carrying", end:"🌋", down:false, zone:"z", scenery:LAND_SCENERY,
    trophy:["🏆","Potato Slayer"], finaleTitle:"The Potato of Doom is destroyed!", finaleArt:`<span class="vol">🌋</span><span class="tater">🥔</span><span class="boom">💥</span>`,
    qkey:"l:", heroAsk:"Who will carry the Potato of Doom?", book:"Book 1: The Potato of Doom"},
  {id:"jewel", title:"The Deepfire Jewel", lands:LANDS2, stops:STOPS2, chapters:CHAPTERS2, chq:CHAPTER_Q2, again:QUEST2_AGAIN,
    relic:"💎", relicName:"Deepfire Jewel", carry:"Searching for", end:"💎", down:true, zone:"m", scenery:LAND_SCENERY2,
    trophy:["💎","Jewel Keeper"], finaleTitle:"The world is saved!", finaleArt:`<span class="jwl">💎</span><span class="shrink">👿</span><span class="boom">✨</span>`,
    qkey:"l:j", heroAsk:"Who will find the Deepfire Jewel?", book:"Book 2: The Deepfire Jewel"}
];
const questIdx = (n = state.questNum) => Math.max(0, Math.min(n, QUESTS.length) - 1);
const curQuest = () => QUESTS[questIdx()];
function useQuest(){
  const Q = curQuest();
  STOPS = Q.stops; LANDS = Q.lands; CHAPTERS = Q.chapters; CHAPTER_Q = Q.chq;
}
/* Has she finished quest k at least once? (questNum moves past it at the finale.) */
const questDone = k => state.questNum - 1 > k;
/* Times each adventure's trophy was won: the last adventure repeats, so it collects the extra wins. */
function trophies(){
  return QUESTS.map((Q, k) => ({Q, n: k < QUESTS.length-1 ? (questDone(k) ? 1 : 0) : Math.max(0, state.questNum - QUESTS.length)})).filter(t => t.n);
}
