/* ---------------- number runes ---------------- */
const SHAPES = {
  triangle:{sides:3, svg:'<polygon points="50,10 92,88 8,88"/>'},
  square:{sides:4, svg:'<rect x="14" y="14" width="72" height="72"/>'},
  rectangle:{sides:4, svg:'<rect x="4" y="26" width="92" height="50"/>'},
  circle:{sides:0, svg:'<circle cx="50" cy="50" r="40"/>'},
  hexagon:{sides:6, svg:'<polygon points="28,12 72,12 94,50 72,88 28,88 6,50"/>'}
};
const STORY_ADD = [
  {e:"🍯", s:["Bramblewick baked","honey cakes. Then he baked","more. How many honey cakes now?"]},
  {e:"🌰", s:["Sir Prickles found","acorns. Then he found","more. How many acorns in all?"]},
  {e:"👺", s:["You saw","goblins on the hill and","goblins in the trees. How many goblins in all?"]},
  {e:"💎", s:["Gimble dug up","gems. Then he dug up","more. How many gems in all?"]}
];
const STORY_SUB = [
  {e:"🥕", s:["Turnip the pony had","carrots. He ate","of them. How many carrots are left?"]},
  {e:"🦇", s:["There were","bats in the cave.","flew away. How many bats are left?"]},
  {e:"🪨", s:["The troll had","rocks. He threw","into the river. How many rocks are left?"]},
  {e:"🔥", s:["Ember the dragon lit","candles. The wind blew out","of them. How many candles are still lit?"]}
];
const MATH_PHRASES = ["What is","plus","minus","What number goes with","to make 10?","Which number is bigger?","How many blocks?","What comes next?"];

