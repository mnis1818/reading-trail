/* ---------------- challenge questions ----------------
   1–2 a night, glowing card, worth a gem. Harder than her current settings: stretch trick words,
   longer words, within-20 math, 4-syllable claps and follow-up science questions. */
const HARD_WORDS = "f.a.n|t.a.s|t.i.c w.i.n.d|m.i.ll s.u.n|sh.i.n._e c.u.p|c.a.k._e r.ai.n|b.ow s.n.ow|m.a.n b.a.ck|p.a.ck s.a.n.d|b.o.x m.a.g|n.e.t i.n|s.e.c.t c.o.b|w.e.b z.i.g|z.a.g t.r.u.m|p.e.t h.i.ll|t.o.p".split(" ");
const SYLL_HARD = [["caterpillar",4],["watermelon",4],["alligator",4],["helicopter",4],["macaroni",4],["salamander",4],["avocado",4],["kindergarten",4],["hippopotamus",5],["refrigerator",5]];
const WORLD_HARD = [
  {id:"whale", e:"🐋", q:"A whale lives in the ocean, but it is a mammal, not a fish. How can you tell?", o:[["🍼","its babies drink milk"],["🏊","it can swim"],["💧","it lives in water"]]},
  {id:"bat", e:"🦇", q:"Which of these is a mammal that can fly?", o:[["🦇","a bat"],["🦅","an eagle"],["🐝","a bee"]]},
  {id:"penguin", e:"🐧", q:"A penguin can't fly, but it is still a bird. What shows it's a bird?", o:[["🪶","it has feathers"],["🏊","it swims"],["❄️","it lives where it's cold"]]},
  {id:"decompose", e:"🍂", q:"Leaves fall to the ground in autumn. What happens to them over a long time?", o:[["🪱","they rot and turn into soil"],["🧱","they turn into bricks"],["🍁","they grow back onto the tree"]]},
  {id:"gas", e:"♨️", q:"Which one is a gas?", o:[["💨","steam from a hot kettle"],["🧊","an ice cube"],["🥛","a glass of milk"]]},
  {id:"nightchina", e:"🌏", q:"When it is daytime here, it is nighttime in China. Why?", o:[["🌍","the Earth spins, so China faces away from the sun"],["😴","the sun goes to sleep there"],["☁️","clouds cover China"]]},
  {id:"phases", e:"🌗", q:"Over a month, the moon seems to change from a thin sliver to a full circle. What are these shapes called?", o:[["🌗","phases"],["🍕","slices"],["🎭","costumes"]]},
  {id:"sunstar", e:"☀️", q:"The sun is a star. Why does it look so much bigger than the stars at night?", o:[["📏","it is much closer to us"],["🎈","it is puffed up like a balloon"],["🌟","the other stars are tiny dots"]]},
  {id:"iron", e:"🧲", q:"Which one would a magnet pick up?", o:[["🔩","an iron nail"],["🪵","a wooden block"],["🧻","a paper towel"]]},
  {id:"space", e:"🚀", q:"Sound needs air or water to travel. In outer space there is no air. What would you hear in space?", o:[["🔇","nothing at all"],["📢","loud echoes"],["🎵","only music"]]},
  {id:"rainbow", e:"🌈", q:"Sunlight looks white, but it is really many colors mixed together. What splits it into a rainbow?", o:[["💧","raindrops"],["🌑","the dark"],["🪨","rocks"]]},
  {id:"muscles", e:"💪", q:"What makes your arm bend when you pick up a cup?", o:[["💪","muscles pulling on your bones"],["🩸","your blood pushing it"],["💇","your hair"]]},
  {id:"north", e:"🗺️", q:"On a map, north is at the top. You walk toward the bottom of the map. Which way are you going?", o:[["⬇️","south"],["⬆️","north"],["➡️","east"]]},
  {id:"president", e:"🗳️", q:"In the United States, who chooses the president?", o:[["🗳️","grown-ups, by voting"],["👑","a king"],["🎲","rolling dice"]]},
  {id:"ponyexpress", e:"🐎", q:"Long ago, before phones, cars, or airplanes, how did a letter travel across the country?", o:[["🐎","riders on fast horses"],["📱","by text message"],["✈️","on a jet plane"]]},
  {id:"washington", e:"🇺🇸", q:"Who was the first president of the United States?", o:[["🇺🇸","George Washington"],["🎩","Abraham Lincoln"],["✈️","Orville Wright"]]},
  {id:"coins", e:"🪙", q:"Sir Prickles has 10 coins. A shield costs 7 coins. How many coins does he have left after he buys it?", o:[["3️⃣","three"],["7️⃣","seven"],["➕","seventeen"]]},
  {id:"living", e:"🍄", q:"Which one is NOT a living thing?", o:[["🪨","a rock"],["🍄","a mushroom"],["🦠","a germ"]]}
];


