/* ---------------- the quest ---------------- */
const HEROES = [
  {id:"wizard", e:"🧙‍♀️", name:"Wizard", zap:"Zap!", tool:"staff"},
  {id:"elf",    e:"🧝‍♀️", name:"Elf Archer", zap:"Thwip!", tool:"bow"},
  {id:"fairy",  e:"🧚‍♀️", name:"Fairy", zap:"Sparkle!", tool:"wand"},
  {id:"knight", e:"👸",   name:"Warrior Princess", zap:"Swish!", tool:"sword"},
  {id:"dragon", e:"🐉",   name:"Dragon Rider", zap:"Whoosh!", tool:"saddle"}
];
const LANDS = ["Puddlebrook Hills","Whisperwood Forest","Frostfang Peaks","Deepdelve Mines","Murkmire Swamp","Mount Smolder"];
/* e = enemy, loot = [emoji, name, isCompanion, companionId] */
const STOPS = [
  {e:"🦟", name:"Grumble Gnats", intro:"Old Wizard Bramblewick knocks on your door, holding a glowing purple potato. This is the Potato of Doom, he says. It makes everyone grumpy, and only the fire of Mount Smolder can destroy it. Will you carry it? But look out! A cloud of Grumble Gnats buzzes in!", win:"The gnats buzz away. Bramblewick gives you a honey cake for the road.", loot:["🍯","Honey cake"]},
  {e:"👺", name:"Sneaky Goblin", intro:"On the hill path, a Sneaky Goblin jumps out and tries to snatch the potato!", win:"The goblin runs off and drops an elven cloak. It makes you very hard to see!", loot:["🧥","Elven cloak"]},
  {e:"🐗", name:"Wild Boar", intro:"A wild boar snorts and charges out of the bushes!", win:"The boar trots away. A little hedgehog peeks out. I am Sir Prickles, he squeaks. I will join your quest!", loot:["🦔","Sir Prickles the hedgehog",true,"prickles"]},
  {e:"👻", name:"Wobbly Wisp", intro:"As night falls, a sneaky wisp tries to lead you off the path.", win:"The wisp fizzles out. You find a glow lantern to light your way.", loot:["🏮","Glow lantern"]},
  {e:"🧌", name:"Bridge Troll", intro:"A grumpy troll blocks the bridge. Nobody crosses my bridge, he grumbles!", win:"The troll gives up and lets you cross. He even gives you a shiny riddle stone.", loot:["💎","Riddle stone"]},
  {e:"🕷️", name:"Sticky Spider", intro:"In Whisperwood Forest, a giant spider spins sticky webs across the trail.", win:"You slip through the webs and find a coil of silver rope.", loot:["🪢","Silver rope"]},
  {e:"🐺", name:"Howling Wolves", intro:"Wolves howl in the dark trees. Stay brave, hero!", win:"The wolves slink away. Under a log, you find a piece of an old map.", loot:["🗺️","Map piece"]},
  {e:"🌳", name:"Grumpy Oak", intro:"An old oak tree wakes up grumpy and swings its branches at you!", win:"The oak yawns and goes back to sleep. A pony named Turnip trots up to carry your bags.", loot:["🐴","Turnip the pony",true,"turnip"]},
  {e:"🐍", name:"Shadow Snake", intro:"A shadow snake hisses from the ferns.", win:"The snake slithers away and leaves behind a lucky acorn.", loot:["🌰","Lucky acorn"]},
  {e:"👹", name:"Goblin Chief Snagtooth", intro:"Goblin Chief Snagtooth and his goblin gang want the Potato of Doom!", win:"Snagtooth runs away crying for his mommy. He drops the key to the mountain gate.", loot:["🗝️","Mountain key"]},
  {e:"🦇", name:"Ice Bats", intro:"High in the snowy Frostfang Peaks, ice bats swoop down at you!", win:"The bats flap away. Bramblewick hands you a pair of warm mittens.", loot:["🧤","Warm mittens"]},
  {e:"⛄", name:"Snow Monster", intro:"A snow monster rolls down the hill, getting bigger and bigger!", win:"The snow monster melts into a puddle, leaving an ice crystal.", loot:["🔷","Ice crystal"]},
  {e:"🌪️", name:"Wind Spirit", intro:"A wind spirit tries to blow you right off the mountain!", win:"The wind calms down. A great eagle named Skywing lands beside you and joins the quest.", loot:["🦅","Skywing the eagle",true,"skywing"]},
  {e:"🐻‍❄️", name:"Giant Snow Bear", intro:"A giant snow bear guards the mountain pass.", win:"The bear lets you by and gives you a horn to call for help.", loot:["📯","Snow bear horn"]},
  {e:"🐉", name:"Glacira the Frost Dragon", intro:"Glacira the Frost Dragon blows icy breath at you!", win:"Glacira flies far away. One of her shiny scales becomes your shield.", loot:["🛡️","Dragon scale shield"]},
  {e:"🐀", name:"Tunnel Rats", intro:"Deep in the dark mines, tunnel rats scurry everywhere.", win:"The rats scamper off. You find a torch that never goes out.", loot:["🔥","Forever torch"]},
  {e:"🐛", name:"Giant Cave Worm", intro:"A giant cave worm wiggles out of the wall!", win:"The worm burrows away and uncovers a glowing gem.", loot:["💠","Glowing gem"]},
  {e:"🧌", name:"Cave Troll", intro:"A cave troll stomps through the tunnel. Stomp, stomp, stomp!", win:"The troll runs off. A dwarf named Gimble steps out of the shadows. I know the way out, he says!", loot:["⛏️","Gimble the dwarf",true,"gimble"]},
  {e:"🦎", name:"Fire Lizards", intro:"Fire lizards flick their tongues and block the tunnel.", win:"The lizards scatter, and you find a golden helmet.", loot:["⛑️","Golden helmet"]},
  {e:"🗿", name:"Stone Golem", intro:"The Stone Golem guards the last door of the mines.", win:"The golem crumbles into pebbles. Inside is a warm heartstone.", loot:["🪨","Heartstone"]},
  {e:"🐊", name:"Bog Crocodile", intro:"In Murkmire Swamp, a crocodile snaps up out of the mud!", win:"The crocodile sinks away. You find a pair of swamp boots.", loot:["🥾","Swamp boots"]},
  {e:"🐸", name:"Giant Toad", intro:"A giant toad blocks the path and croaks very, very loudly.", win:"The toad hops off. Fireflies fill a jar to light your way.", loot:["✨","Firefly jar"]},
  {e:"👻", name:"Swamp Ghost", intro:"A misty swamp ghost floats over the water. Boo!", win:"The ghost poofs away. Where it was, a moonflower blooms.", loot:["🌼","Moonflower"]},
  {e:"🦟", name:"Mosquito Swarm", intro:"A swarm of mosquitoes buzzes around your ears!", win:"Buzz off! The swarm leaves, and you find a magic mushroom.", loot:["🍄","Magic mushroom"]},
  {e:"🧙", name:"Grizelda the Swamp Witch", intro:"Grizelda the Swamp Witch wants the potato for her soup!", win:"Grizelda's spell bounces back and turns her into a frog. She leaves her broom behind.", loot:["🧹","Witch's broom"]},
  {e:"😈", name:"Lava Imps", intro:"In the smoky Ashlands, lava imps throw hot pebbles at you!", win:"The imps scurry away. You find a fireproof cloak.", loot:["🧣","Fireproof cloak"]},
  {e:"🪲", name:"Fire Beetles", intro:"Fire beetles march toward you, clicking their pincers.", win:"The beetles hide in the rocks. You fill a bucket with cool water.", loot:["🪣","Bucket of water"]},
  {e:"🤺", name:"Gloom Knights", intro:"The Gloom King's knights block the road to the volcano.", win:"The knights run away. A baby dragon named Ember hatches from an egg and joins you!", loot:["🐲","Ember the baby dragon",true,"ember"]},
  {e:"🦹", name:"The Gloom King", intro:"The Gloom King himself appears! Give me the Potato of Doom, he roars!", win:"The Gloom King is defeated! His crown rolls down the hill. Now, up to the top of Mount Smolder!", loot:["👑","Gloom King's crown"]},
  {e:"🔥", name:"Fire Guardian", intro:"At the top of Mount Smolder, a fire spirit guards the edge of the volcano. This is your last battle!", win:"You did it! You hold up the Potato of Doom and toss it into the volcano. Fizz, pop, boom! The potato melts away, and the whole land cheers. You are a true hero!", loot:["🏆","Potato Slayer trophy"]}
];
const QUEST_AGAIN = "Oh no! Bramblewick has found another Potato of Doom! Back to the road, brave hero. A cloud of Grumble Gnats buzzes in!";
const HERO_PROMPT = "Choose your hero!";

