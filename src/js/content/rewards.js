/* ---------------- rewards: gear, honey cakes, Sir Prickles ---------------- */
/* Gems forge gear in this order (skipping companions who haven't joined yet). Hero gems use the hero's tool. */
const GEAR = [
  {id:"ruby",     who:"hero",     e:"🔴", name:"Ruby",                     say:h=>`Bramblewick sets a sparkly ruby into your ${h.tool}!`},
  {id:"armor",    who:"prickles", e:"🛡️", name:"Armor for Sir Prickles",   say:()=>V("p","Ooh, shiny armor! Now I'm extra brave!")},
  {id:"bells",    who:"turnip",   e:"🔔", name:"Jingle bells for Turnip",  say:()=>"Turnip the pony gets jingly bells. Jingle, jingle!"},
  {id:"sapphire", who:"hero",     e:"🔷", name:"Sapphire",                 say:h=>`A sapphire for your ${h.tool}! It glows like the deep blue sea.`},
  {id:"sword",    who:"prickles", e:"🗡️", name:"Magic thorn sword",        say:()=>V("p","A magic thorn sword! It sparkles when I swish it. Swish, swish!")},
  {id:"feather",  who:"skywing",  e:"🪶", name:"Golden feather for Skywing", say:()=>"Skywing the eagle gets a golden feather. She flies higher than ever!"},
  {id:"emerald",  who:"hero",     e:"💚", name:"Emerald",                  say:h=>`An emerald for your ${h.tool}! It shines like a summer forest.`},
  {id:"medal",    who:"prickles", e:"🎖️", name:"Medal of bravery",          say:()=>V("p","A medal of bravery, for me? I think I might cry. Happy tears!")},
  {id:"pickaxe",  who:"gimble",   e:"💎", name:"Diamond pickaxe for Gimble", say:()=>"Gimble the dwarf gets a diamond pickaxe. He digs a happy little dance."},
  {id:"amethyst", who:"hero",     e:"💜", name:"Amethyst",                 say:h=>`An amethyst for your ${h.tool}! Purple magic, the strongest kind.`},
  {id:"scarf",    who:"ember",    e:"🧣", name:"Cozy scarf for Ember",     say:()=>"Ember the baby dragon gets a cozy scarf. She hiccups a happy spark."},
  {id:"diamond",  who:"hero",     e:"💎", name:"Diamond",                  say:h=>`A dazzling diamond for your ${h.tool}! You are a true champion.`}
];
const gearCost = i => 3 + Math.floor(i/2);
const HONEY_MAX = 9;
/* Sir Prickles levels up every 50 XP (stars earned with him, plus 3 per challenge solved). */
const PRK_XP = 50, PRK_MAX = 10;
const PRK_STAGES = [[1,"Sir Prickles"],[3,"Knight Prickles"],[6,"Prickles the Valiant"],[10,"Archmage Prickles, Super Mighty Magic Hedgehog"]];
const PRK_LEVEL_LINES = {
  2:"I learned a new trick! Tap sniff, and I'll sniff out a wrong answer for you.",
  3:"I'm a real knight now! Knight Prickles, at your service!",
  4:"Look, a magic shield! If you miss one, I'll keep our combo safe.",
  5:"Now I can rescue you two times a night!",
  6:"Prickles the Valiant! That means extra, extra brave!",
  7:"Two sniffs a night! My nose is super strong now.",
  8:"Two shields a night! Nothing can stop us!",
  9:"Three rescues a night! I'm getting so mighty!",
  10:"Archmage Prickles, Super Mighty Magic Hedgehog! Prickle power, maximum!"
};
const PRK_RESCUE = ["Sir Prickles to the rescue! Hiyaa!","Don't worry, I've got this one! Hiyaa!","Prickle power! Take that!"];
const PRK_SNIFF = ["Sniff, sniff! That one is not it.","Sniff, sniff! I smell a wrong answer."];
const LINES = {
  readIt:"Your turn! Read it out loud.", readAgain:"Now read it again. Can you make it even smoother?", listen:"Listen, and follow along.", chq:"Story question!",
  challenge:"Challenge question!", challengeWord:"Challenge word! Read it if you can.", perfect:"Perfect round!",
  cake:"Yum! A honey cake. Try again!", levelUp:"Sir Prickles is now level", streak:"nights in a row! Here is a bonus gem.",
  grow:"Your magic is growing stronger! I have new, harder spells for you.",
  chest:{honey1:"You found a honey cake!", honey2:"You found two honey cakes!", gem1:"You found a shiny gem!", both:"You found a gem and a honey cake!"}
};

