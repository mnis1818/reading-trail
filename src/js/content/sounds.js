/* ---------------- sound detective (phonemic awareness, Heggerty-style) ----------------
   Oral first: she hears the word and the choices, and the choices are pictures, so letters don't give the answer away.
   k: first | last | mid (same first/last/middle sound), count (how many sounds), del1/dellast (delete a sound), swap (change the first sound).
   o[0] is right. Picture items: [word, emoji]; the others use plain words. */
const PIC = {ship:"🚢",shell:"🐚",chair:"🪑",sun:"☀️",chick:"🐤",cheese:"🧀",sheep:"🐑",kite:"🪁",thumb:"👍",three:"3️⃣",tree:"🌳",fish:"🐟",
  bed:"🛏️",bus:"🚌",duck:"🦆",pig:"🐷",door:"🚪",bone:"🦴",tent:"⛺",goat:"🐐",gift:"🎁",coat:"🧥",dog:"🐶",van:"🚐",vest:"🦺",bat:"🦇",
  sock:"🧦",shoe:"👟",zebra:"🦓",pen:"🖊️",bike:"🚲",bell:"🔔",key:"🔑",king:"🤴",bird:"🐦",cat:"🐱",crab:"🦀",cup:"☕",brush:"🪥",
  peach:"🍑",house:"🏠",nose:"👃",frog:"🐸",drum:"🥁",moon:"🌙",web:"🕸️",map:"🗺️",box:"📦",cake:"🎂",snake:"🐍",boat:"⛵",book:"📕",
  dish:"🍽️",ten:"🔟",bag:"👜",hat:"🎩",bread:"🍞",spoon:"🥄",truck:"🚚",car:"🚗"};
const SOUNDS = [
  {k:"first", w:"ship", o:["shell","chair","sun"]}, {k:"first", w:"chick", o:["cheese","sheep","kite"]},
  {k:"first", w:"thumb", o:["three","tree","fish"]}, {k:"first", w:"bed", o:["bus","duck","pig"]},
  {k:"first", w:"duck", o:["door","bone","tent"]}, {k:"first", w:"goat", o:["gift","coat","dog"]},
  {k:"first", w:"van", o:["vest","fish","bat"]}, {k:"first", w:"sock", o:["sun","shoe","zebra"]},
  {k:"first", w:"pig", o:["pen","bike","dog"]}, {k:"first", w:"king", o:["key","gift","tree"]},
  {k:"last", w:"bed", o:["bird","bat","bell"]}, {k:"last", w:"cat", o:["tent","crab","cup"]},
  {k:"last", w:"fish", o:["brush","peach","bus"]}, {k:"last", w:"bus", o:["house","nose","cup"]},
  {k:"last", w:"frog", o:["pig","duck","drum"]}, {k:"last", w:"sun", o:["moon","drum","bell"]},
  {k:"last", w:"crab", o:["web","map","bed"]}, {k:"last", w:"duck", o:["book","dog","nose"]},
  {k:"mid", w:"cat", o:["map","cup","pig"]}, {k:"mid", w:"pig", o:["fish","bed","sock"]},
  {k:"mid", w:"bed", o:["ten","bag","bus"]}, {k:"mid", w:"sock", o:["box","duck","bed"]},
  {k:"mid", w:"duck", o:["bus","dog","bag"]}, {k:"mid", w:"cake", o:["snake","cat","kite"]},
  {k:"mid", w:"kite", o:["bike","pig","cake"]}, {k:"mid", w:"boat", o:["bone","box","book"]},
  {k:"count", w:"ship", n:3}, {k:"count", w:"frog", n:4}, {k:"count", w:"cake", n:3}, {k:"count", w:"fish", n:3},
  {k:"count", w:"snake", n:4}, {k:"count", w:"tent", n:4}, {k:"count", w:"three", n:3}, {k:"count", w:"sheep", n:3},
  {k:"count", w:"crab", n:4}, {k:"count", w:"bed", n:3}, {k:"count", w:"spoon", n:4}, {k:"count", w:"truck", n:4},
  {k:"count", w:"bike", n:3}, {k:"count", w:"bread", n:4},
  {k:"del1", w:"stop", o:["top","pot","spot"]}, {k:"del1", w:"scar", o:["car","star","scare"]},
  {k:"del1", w:"spin", o:["pin","sip","spit"]}, {k:"del1", w:"slip", o:["lip","sip","slap"]},
  {k:"del1", w:"bring", o:["ring","bin","wing"]}, {k:"del1", w:"plate", o:["late","plane","lake"]},
  {k:"del1", w:"meat", o:["eat","me","mat"]}, {k:"del1", w:"farm", o:["arm","far","harm"]},
  {k:"dellast", w:"bean", o:["bee","bin","ban"]}, {k:"dellast", w:"seat", o:["sea","eat","set"]},
  {k:"dellast", w:"goat", o:["go","got","coat"]}, {k:"dellast", w:"cart", o:["car","cat","art"]},
  {k:"dellast", w:"tent", o:["ten","net","tea"]}, {k:"dellast", w:"bike", o:["buy","bite","like"]},
  {k:"swap", w:"cat", x:"hen", o:["hat","hen","cut"]}, {k:"swap", w:"mop", x:"ten", o:["top","ten","map"]},
  {k:"swap", w:"pig", x:"wing", o:["wig","pin","big"]}, {k:"swap", w:"sun", x:"fan", o:["fun","fan","sung"]},
  {k:"swap", w:"bed", x:"rat", o:["red","rat","bad"]}, {k:"swap", w:"ship", x:"chin", o:["chip","shin","sip"]},
  {k:"swap", w:"duck", x:"lip", o:["luck","lick","dock"]}, {k:"swap", w:"rain", x:"pig", o:["pain","pig","ran"]}
];
const soundPrompt = s => ({
  first:`Which one starts with the same sound as ${s.w}?`, last:`Which one ends with the same sound as ${s.w}?`,
  mid:`Which one has the same middle sound as ${s.w}?`, count:`How many sounds do you hear in ${s.w}?`,
  del1:`Say ${s.w} without its first sound. What word is left?`, dellast:`Say ${s.w} without its last sound. What word is left?`,
  swap:`Change the first sound in ${s.w} to the first sound in ${s.x}. What is the new word?`})[s.k] || SOUND_PROMPT2[s.k](s);

