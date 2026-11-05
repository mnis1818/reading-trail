/* ---------------- rewards: the forge, gear, honey cakes, Sir Prickles ----------------
   v5 (Nov 2026): gear is no longer forged automatically in a fixed order. She spends gems (✦) at Gimble's forge
   and picks what to make. Each piece goes in a slot; what's worn shows on her hero and on Sir Prickles, and every
   worn piece has one small power (perk). Legendary pieces can't be bought: bosses drop them (BOSS_DROPS).
   who: hero | prickles | a companion id.  slot: where it's worn (companions have one slot each).
   rar: common 3 ✦ · rare 5 ✦ · epic 7 ✦ · legend (boss drop).  The first twelve ids are the original gear, so her
   old pieces keep working, and their spoken lines are unchanged (same clips). */
const RARITY = {common:{label:"Common", cost:3, col:"#8C7B5A"}, rare:{label:"Rare", cost:5, col:"#2F7FC1"},
  epic:{label:"Epic", cost:7, col:"#8A4FC8"}, legend:{label:"Legendary", cost:0, col:"#D18A00"}};
const PERKS = {
  combo4:"Combo bonus every 4 in a row (not 5)", luck:"More lucky stars", cake:"Carry 3 more honey cakes",
  shield:"+1 combo shield each night", sniff:"+1 sniff each night", rescue:"+1 rescue each night",
  comeback:"+1 star for every comeback", perfect:"+1 star for every perfect round", chest:"Better treasure chests",
  xp:"Sir Prickles gets extra XP", gem:"A bonus gem for every 3rd challenge you solve"
};
const HERO_SLOTS = [["hat","Hat"],["robe","Robe"],["cloak","Cloak"],["boots","Boots"],["amulet","Amulet"],["gem","Staff gem"]];
const PRK_SLOTS = [["helm","Helmet"],["armor","Armor"],["sword","Sword"],["shield","Shield"],["cape","Cape"],["medal","Medal"]];
const GEAR = [
  {id:"ruby",     who:"hero",     slot:"gem",   rar:"common", perk:"comeback", e:"🔴", name:"Ruby",                     say:h=>`Bramblewick sets a sparkly ruby into your ${h.tool}!`},
  {id:"armor",    who:"prickles", slot:"armor", rar:"common", perk:"shield",   e:"🛡️", name:"Armor for Sir Prickles",   say:()=>V("p","Ooh, shiny armor! Now I'm extra brave!")},
  {id:"bells",    who:"turnip",   slot:"pet",   rar:"common", perk:"cake",     e:"🔔", name:"Jingle bells for Turnip",  say:()=>"Turnip the pony gets jingly bells. Jingle, jingle!"},
  {id:"sapphire", who:"hero",     slot:"gem",   rar:"common", perk:"shield",   e:"🔷", name:"Sapphire",                 say:h=>`A sapphire for your ${h.tool}! It glows like the deep blue sea.`},
  {id:"sword",    who:"prickles", slot:"sword", rar:"common", perk:"rescue",   e:"🗡️", name:"Magic thorn sword",        say:()=>V("p","A magic thorn sword! It sparkles when I swish it. Swish, swish!")},
  {id:"feather",  who:"skywing",  slot:"pet",   rar:"common", perk:"luck",     e:"🪶", name:"Golden feather for Skywing", say:()=>"Skywing the eagle gets a golden feather. She flies higher than ever!"},
  {id:"emerald",  who:"hero",     slot:"gem",   rar:"common", perk:"cake",     e:"💚", name:"Emerald",                  say:h=>`An emerald for your ${h.tool}! It shines like a summer forest.`},
  {id:"medal",    who:"prickles", slot:"medal", rar:"common", perk:"xp",       e:"🎖️", name:"Medal of bravery",          say:()=>V("p","A medal of bravery, for me? I think I might cry. Happy tears!")},
  {id:"pickaxe",  who:"gimble",   slot:"pet",   rar:"rare",   perk:"chest",    e:"⛏️", name:"Diamond pickaxe for Gimble", say:()=>"Gimble the dwarf gets a diamond pickaxe. He digs a happy little dance."},
  {id:"amethyst", who:"hero",     slot:"gem",   rar:"rare",   perk:"sniff",    e:"💜", name:"Amethyst",                 say:h=>`An amethyst for your ${h.tool}! Purple magic, the strongest kind.`},
  {id:"scarf",    who:"ember",    slot:"pet",   rar:"common", perk:"combo4",   e:"🧣", name:"Cozy scarf for Ember",     say:()=>"Ember the baby dragon gets a cozy scarf. She hiccups a happy spark."},
  {id:"diamond",  who:"hero",     slot:"gem",   rar:"epic",   perk:"luck",     e:"💎", name:"Diamond",                  say:h=>`A dazzling diamond for your ${h.tool}! You are a true champion.`},
  // v5: the forge
  {id:"owlhat",   who:"hero",     slot:"hat",   rar:"common", perk:"luck",     e:"🎩", name:"Owl-Feather Hat",          say:()=>V("d","An owl-feather hat! Very wise. Very fluffy.")},
  {id:"starhat",  who:"hero",     slot:"hat",   rar:"rare",   perk:"combo4",   e:"⭐", name:"Starlight Hat",             say:()=>V("d","A hat full of stars! It twinkles when you think hard.")},
  {id:"travrobe", who:"hero",     slot:"robe",  rar:"common", perk:"cake",     e:"👘", name:"Traveler's Robe",          say:()=>V("d","A traveler's robe, with big pockets for honey cakes.")},
  {id:"moonrobe", who:"hero",     slot:"robe",  rar:"rare",   perk:"shield",   e:"🌙", name:"Moonsilk Robe",            say:()=>V("d","A robe made of moonsilk. It shimmers like the night sky.")},
  {id:"batcloak", who:"hero",     slot:"cloak", rar:"common", perk:"sniff",    e:"🦇", name:"Bat-Wing Cloak",           say:()=>V("d","A bat-wing cloak. Swoosh! Very dramatic.")},
  {id:"sunclk",   who:"hero",     slot:"cloak", rar:"epic",   perk:"perfect",  e:"🌞", name:"Sunrise Cloak",            say:()=>V("d","The Sunrise Cloak! It glows like morning. Shadows hate it!")},
  {id:"bouncy",   who:"hero",     slot:"boots", rar:"common", perk:"combo4",   e:"🥾", name:"Bouncy Boots",             say:()=>V("d","Bouncy boots! Boing, boing! Try not to bonk your head.")},
  {id:"runboots", who:"hero",     slot:"boots", rar:"rare",   perk:"chest",    e:"👢", name:"Mine-Runner Boots",        say:()=>V("d","Mine-runner boots. Dwarf miners wear these to run super fast.")},
  {id:"glowamu",  who:"hero",     slot:"amulet",rar:"rare",   perk:"luck",     e:"📿", name:"Glowstone Amulet",         say:()=>V("d","A glowstone amulet. It glows brighter when you're brave.")},
  {id:"keyamu",   who:"hero",     slot:"amulet",rar:"epic",   perk:"gem",      e:"🗝️", name:"Rune-Key Amulet",          say:()=>V("d","The rune-key amulet. It helps you find hidden treasure.")},
  {id:"knhelm",   who:"prickles", slot:"helm",  rar:"common", perk:"shield",   e:"⛑️", name:"Knight's Helmet",          say:()=>V("p","A real knight's helmet! It only covers my eyes a little bit.")},
  {id:"plumhelm", who:"prickles", slot:"helm",  rar:"epic",   perk:"rescue",   e:"🪖", name:"Golden Plume Helmet",      say:()=>V("p","A golden helmet with a feather on top! Do I look magnificent? I feel magnificent!")},
  {id:"acorn",    who:"prickles", slot:"shield",rar:"common", perk:"cake",     e:"🌰", name:"Acorn Shield",             say:()=>V("p","An acorn shield! Crunchy on the outside, brave on the inside.")},
  {id:"mirror",   who:"prickles", slot:"shield",rar:"rare",   perk:"shield",   e:"🪞", name:"Mirror Shield",            say:()=>V("p","A mirror shield! Ooh, who is that handsome hedgehog? Oh, it's me!")},
  {id:"redcape",  who:"prickles", slot:"cape",  rar:"rare",   perk:"xp",       e:"🟥", name:"Royal Red Cape",           say:()=>V("p","A royal red cape! It goes whoosh when I run!")},
  {id:"thimble",  who:"wren",     slot:"pet",   rar:"common", perk:"sniff",    e:"🪡", name:"Silver thimble for Wren",  say:()=>V("w","A brand-new silver thimble helmet! Now I'm the shiniest mouse in the mine!")},
  {id:"capthat",  who:"splash",   slot:"pet",   rar:"common", perk:"luck",     e:"⚓", name:"Captain's hat for Splash", say:()=>V("o","A real captain's hat! Ahoy! I'm the captain of everything now!")},
  {id:"banner",   who:"knights",  slot:"pet",   rar:"rare",   perk:"shield",   e:"🚩", name:"Mended banner for the Knights", say:()=>"The Hedgehog Knights carry their mended banner high. They march with their heads held proud."},
  // legendary: dropped by bosses on the Deepfire Jewel quest, never sold
  {id:"dfcrown",  who:"hero",     slot:"hat",   rar:"legend", perk:"perfect",  e:"👑", name:"Deepfire Crown",           say:()=>"Legendary treasure! The Deepfire Crown glows on your head like a tiny sunrise."},
  {id:"deeprobe", who:"hero",     slot:"robe",  rar:"legend", perk:"rescue",   e:"🔮", name:"Robe of the Deep",         say:()=>"Legendary treasure! The Robe of the Deep, stitched with real starlight."},
  {id:"starsteel",who:"prickles", slot:"armor", rar:"legend", perk:"shield",   e:"✴️", name:"Starsteel Armor",          say:()=>V("p","Legendary armor! Made of starsteel! I'm shining like a shooting star!")},
  {id:"heartamu", who:"hero",     slot:"amulet",rar:"legend", perk:"chest",    e:"❤️‍🔥", name:"Heart of the Mountain",   say:()=>"Legendary treasure! The Heart of the Mountain. It beats warm against your chest."},
  {id:"sunblade", who:"prickles", slot:"sword", rar:"legend", perk:"comeback", e:"⚔️", name:"Sunblade",                 say:()=>V("p","The Sunblade! A sword made of pure sunlight! Shadows, beware!")},
  {id:"starcape", who:"prickles", slot:"cape",  rar:"legend", perk:"xp",       e:"🌌", name:"Cape of a Thousand Stars", say:()=>V("p","The Cape of a Thousand Stars! I'm the most magnificent hedgehog in the whole world!")},
  {id:"dfshard",  who:"hero",     slot:"gem",   rar:"legend", perk:"gem",      e:"🔥", name:"Deepfire Shard",           say:h=>`Legendary treasure! A shard of the Deepfire Jewel, set right into your ${h.tool}!`}
];
/* Boss nights on the Deepfire Jewel quest (stop index -> legendary gear id). */
const BOSS_DROPS = {4:"dfcrown", 9:"deeprobe", 14:"starsteel", 19:"heartamu", 24:"sunblade", 29:"starcape"};
const BOSS_DROPS2 = {29:"dfshard"};
const gearCost = g => RARITY[g.rar].cost;
const HONEY_MAX = 9;
/* Sir Prickles levels up every 50 XP to level 10 (stars earned with him, plus 3 per challenge solved), then
   every 80 XP to level 30 (v5). Stages 4–7 are new: the Deepfire Jewel quest takes him past Archmage. */
const PRK_XP = 50, PRK_XP2 = 80, PRK_MAX = 30;
const PRK_STAGES = [[1,"Sir Prickles"],[3,"Knight Prickles"],[6,"Prickles the Valiant"],[10,"Archmage Prickles, Super Mighty Magic Hedgehog"],
  [13,"High Knight Prickles"],[17,"Prickles the Radiant"],[22,"Prickles the Legendary"],[30,"Prickles the Magnificent, Super Ultra Mighty Magic Hedgehog"]];
const PRK_LEVEL_LINES = {
  2:"I learned a new trick! Tap sniff, and I'll sniff out a wrong answer for you.",
  3:"I'm a real knight now! Knight Prickles, at your service!",
  4:"Look, a magic shield! If you miss one, I'll keep our combo safe.",
  5:"Now I can rescue you two times a night!",
  6:"Prickles the Valiant! That means extra, extra brave!",
  7:"Two sniffs a night! My nose is super strong now.",
  8:"Two shields a night! Nothing can stop us!",
  9:"Three rescues a night! I'm getting so mighty!",
  10:"Archmage Prickles, Super Mighty Magic Hedgehog! Prickle power, maximum!",
  11:"Wait, there's MORE prickle power? Level eleven! My quills are tingling!",
  12:"Three sniffs a night! I can smell a wrong answer from the other side of the mountain!",
  13:"High Knight Prickles! A golden helmet, just like the Hedgehog Knights of old!",
  14:"Four rescues a night! I'm a rescuing machine!",
  15:"Level fifteen! My quills shine like gold now. Look! Shiny!",
  16:"Three shields a night! I'm basically a walking castle!",
  17:"Prickles the Radiant! I glow in the dark now. Very handy in a mine!",
  18:"Level eighteen! I did one hundred push-ups. Well, three. But they were big ones.",
  19:"My sniffs are so strong now, I can sniff out two wrong answers at once! Well, one at a time, but really fast.",
  20:"Level twenty! Twenty! That's as many as all my fingers AND all my toes!",
  21:"Five rescues a night! Nobody gets left behind!",
  22:"Prickles the Legendary! They're going to write songs about me. And about you!",
  23:"Level twenty-three! I can do the Spiky Ball of Doom with a triple spin now!",
  24:"Level twenty-four! Even Dame Bristle bows to me now. Well, she nods. A big nod.",
  25:"Level twenty-five! I'm a quarter of a hundred! Wait, that's not how levels work.",
  26:"Level twenty-six! The crystals in the caves hum my name now!",
  27:"Level twenty-seven! My wings of light are almost ready. Wait, I'm getting wings?",
  28:"Level twenty-eight! I can see in the dark, smell in the dark, and be brave in the dark!",
  29:"Level twenty-nine! One more! One more! I can feel it!",
  30:"Prickles the Magnificent, Super Ultra Mighty Magic Hedgehog! I have wings of light! Thank you, my best friend!"
};
const PRK_RESCUE = ["Sir Prickles to the rescue! Hiyaa!","Don't worry, I've got this one! Hiyaa!","Prickle power! Take that!"];
const PRK_SNIFF = ["Sniff, sniff! That one is not it.","Sniff, sniff! I smell a wrong answer."];
/* Hero rank: hero XP is every star she earns (all time). Level every 60 XP; a new title every 5 levels. */
const HERO_XP = 60;
const HERO_RANKS = [[1,"Apprentice"],[5,"Adept"],[10,"Mage"],[15,"Battlemage"],[20,"Archmage"],[25,"Grand Archmage"],[30,"Legendary Archmage"],[40,"Mythic Archmage"]];
const RANK_LINES = {Adept:"New rank! You are now an Adept!", Mage:"New rank! You are now a Mage!", Battlemage:"New rank! You are now a Battlemage!",
  Archmage:"New rank! You are now an Archmage!", "Grand Archmage":"New rank! You are now a Grand Archmage!",
  "Legendary Archmage":"New rank! You are now a Legendary Archmage!", "Mythic Archmage":"New rank! You are now a Mythic Archmage! The whole kingdom bows to you!"};
const LINES = {
  readIt:"Your turn! Read it out loud.", readAgain:"Now read it again. Can you make it even smoother?", listen:"Listen, and follow along.", chq:"Story question!",
  challenge:"Challenge question!", challengeWord:"Challenge word! Read it if you can.", perfect:"Perfect round!",
  cake:"Yum! A honey cake. Try again!", levelUp:"Sir Prickles is now level", streak:"nights in a row! Here is a bonus gem.",
  grow:"Your magic is growing stronger! I have new, harder spells for you.",
  chest:{honey1:"You found a honey cake!", honey2:"You found two honey cakes!", gem1:"You found a shiny gem!", both:"You found a gem and a honey cake!",
    gem2:"You found two shiny gems!", gem2honey:"You found two shiny gems and a honey cake!", silver:"A silver chest!", gold:"A golden chest! Ooh, lucky!",
    crystal:"A crystal chest! Legendary treasure inside!", crystalPlain:"A crystal chest! It sparkles like ice."},
  heroLevel:"You are now level", heroLevelUp:"You leveled up! Your magic grows stronger.", forge:"Welcome to the forge! What shall we make today?", forgeMore:"You have enough gems to forge something new!",
  bounty:"Quest board! You finished a bounty!", bountyNew:"New bounties are on the quest board.",
  boss:["Boss phase! The boss is powering up. Three final hits!","Watch out! The boss is getting angry. Finish it with three more hits!","Here comes the boss's last stand! Three big hits to win!"],
  bossWin:"Boss defeated! Legendary loot!",
  ember:"Ember breathes happy fire! Your next three right answers get a bonus star!",
  dig:[V("d","Dig, dig, dig. Ooh, a shiny gem!"), V("d","Dig, dig, dig. Ooh, a honey cake! Still warm!")],
  crit:"Critical hit!"
};
