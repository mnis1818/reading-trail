/* ---------------- Adventure 2 learning content (Nov 2026) ----------------
   Built from her data. Through Oct 16 she was 95%+ almost everywhere. Her few misses were look-alike words with
   vowel teams, bossy r and blends (light, shark, trip), long b/d words (hamburger, sidewalk), -es endings (boxes),
   number flips and within-20 sums. Her fall i-Ready and Acadience results were softer in comprehension, vocabulary,
   phonemic manipulation and the broader math strands. So this adds:
   - harder phonics patterns, unlocked one at a time by Grow with her (3-letter blends, compound words, -le, -er/-est, un-/re-);
   - more look-alike sets for her exact misses, and long b/d words;
   - Sound Detective manipulation games (add a sound, swap the last or middle sound, say it backwards);
   - Word Wizardry with adventure words, plus funny sayings (idioms);
   - 40 Mine Lore lessons (rocks, fossils, light and shadow, sound and echoes, simple machines, maps, communities,
     goods and services, past and present) and 12 harder follow-ups;
   - 14 new Story Scrolls set in the mine, including level 4, with new question kinds (characters, cause and effect,
     predicting, problem and solution).
   Everything is appended to the existing lists, so old stats keys keep working. */

/* phonics: appended to the stretch order, after the soft c/g pattern */
const STRETCH_GROUPS2 = {
  blend3: {label:"3-letter blends (scrub, splash)", real:"s.c.r.u.b s.p.l.a.sh s.t.r.i.p s.t.r.ong s.p.r.ing s.c.r.a.p s.p.l.i.t s.t.r.a.p s.c.r.ea.m s.t.r.ee.t", silly:"s.t.r.i.b s.p.l.o.g s.c.r.e.n"},
  compound:{label:"Compound words (sunlight, cupcake)", real:"s.u.n|l.igh.t c.u.p|c.a.k._e r.ai.n|c.oa.t b.a.ck|p.a.ck s.n.ow|m.a.n m.oo.n|l.igh.t s.t.ar|f.i.sh f.oo.t|b.all h.i.ll|t.o.p b.e.d|r.oo.m", silly:""},
  le:     {label:"-le endings (candle, puddle)", real:"c.a.n|d.le l.i.t|t.le p.u.d|d.le j.u.n|g.le b.u.b|b.le s.i.m|p.le p.e.b|b.le n.i.b|b.le t.a.n|g.le h.a.n|d.le", silly:"m.u.b|b.le z.i.n|d.le"},
  er:     {label:"-er and -est (faster, darkest)", real:"f.a.s.t+er s.o.f.t+est l.ong+er d.ar.k+est c.oo.l+er h.igh+er t.all+est s.m.all+er l.ou.d+est d.ee.p+er", silly:""},
  prefix: {label:"un- and re- (unlock, replay)", real:"u.n|l.o.ck u.n|p.a.ck u.n|z.i.p u.n|l.i.t u.n|p.l.u.g r.e|p.l.ay r.e|f.i.ll r.e|r.u.n r.e|p.ai.n.t r.e|b.oo.t", silly:""}
};
Object.assign(STRETCH_GROUPS, STRETCH_GROUPS2); Object.assign(GROUPS, STRETCH_GROUPS2);
STRETCH_ORDER.push(...Object.keys(STRETCH_GROUPS2));

/* listen & find: look-alikes aimed at her misses (igh, ar/or, tr/dr blends, -es). The stats key is "m:" + the first
   word, so each set starts with a word no older set starts with (the target is picked at random anyway). */
MATCH.push(
  ["lime","light","lit"],["fight","fit","fat"],["shirt","short","shark"],["farm","firm","form"],["barn","born","burn"],
  ["grip","drip","trip"],["trap","tap","strap"],["train","drain","rain"],["truck","tuck","trick"],["boxes","boxed","box"],
  ["crown","crow","clown"],["coin","cone","can"],["nine","night","knit"],["bright","bite","brat"],["stork","stack","stick"]
);
/* b or d: longer words, with the letter deep inside */
BD_WORDS.push(..."skateboard notebook tadpole bulldog handbag cardboard lemonade mailbox toolbox snowboard candy noodle cobweb seaweed bedbug".split(" "));
/* challenge words and claps */
HARD_WORDS.push(..."l.a.n|t.er.n m.u.sh|r.oo.m p.i.ck|a.x._e h.e.dge|h.o.g b.a.n|d.i.t g.o.b|l.i.n r.o.ck|s.l.i.d._e c.o.m|p.a.ss s.t.ar|l.igh.t p.o.p|c.or.n".split(" "));
SYLL_HARD.push(["harmonica",4],["ukulele",4],["thermometer",4],["television",4],["rhinoceros",4],["pepperoni",4],["calculator",4],["tyrannosaurus",5],["stalagmite",3],["avalanche",3]);
RHYME.push(["mine","line","moon","mat"],["cave","wave","cub","kite"],["rock","clock","rake","sun"],["cart","heart","cat","pin"],["gold","cold","goat","bed"],
  ["dark","park","duck","pin"],["deep","sheep","dip","sun"],["light","kite","lake","mop"],["dragon","wagon","drum","fish"],["crown","clown","crab","bed"],
  ["glow","snow","glue","pan"],["drill","hill","doll","cup"]);
SENT.push(["A mole can dig in the dirt.",true],["Bats can fly in the dark.",true],["A rock is hard.",true],["Gold can shine.",true],
  ["You need light to see in a dark cave.",true],["A miner can dig with a pick.",true],["Fish swim in a river.",true],["A lamp can glow.",true],
  ["A rock can sing a song.",false],["Fish can dig a mine with a spoon.",false],["A cave is as small as a bug.",false],["Snails are the fastest animals.",false],
  ["You can eat a rock for lunch.",false],["A dragon can fit in a cup.",false],["Ice is hot.",false],["A mine cart can fly to the moon.",false]);

/* sound detective: manipulation games (her softer area), plus new sounds to match */
Object.assign(PIC, {mouse:"🐭", rock:"🪨", rose:"🌹", lock:"🔒", leaf:"🍃", knife:"🔪", broom:"🧹", ring:"💍", rain:"🌧️", plant:"🌱", nest:"🪺", clock:"⏰", lamp:"🪔", crown:"👑"});
SOUNDS.push(
  {k:"first", w:"rock", o:["rose","lock","sock"]}, {k:"first", w:"mouse", o:["moon","nose","house"]}, {k:"first", w:"crown", o:["cake","frog","drum"]},
  {k:"first", w:"lock", o:["leaf","rock","sock"]},
  {k:"last", w:"drum", o:["broom","dog","cup"]}, {k:"last", w:"leaf", o:["knife","sheep","peach"]}, {k:"last", w:"ring", o:["king","rain","rock"]},
  {k:"last", w:"rock", o:["duck","rose","rain"]},
  {k:"mid", w:"rock", o:["box","cake","duck"]}, {k:"mid", w:"lock", o:["sock","duck","snake"]}, {k:"mid", w:"web", o:["bed","bag","bus"]},
  {k:"count", w:"stamp", n:5}, {k:"count", w:"plant", n:5}, {k:"count", w:"chest", n:4}, {k:"count", w:"lamp", n:4}, {k:"count", w:"nest", n:4},
  {k:"count", w:"snail", n:4}, {k:"count", w:"twist", n:5}, {k:"count", w:"clock", n:4},
  {k:"del1", w:"snap", o:["nap","sap","snip"]}, {k:"del1", w:"grow", o:["row","go","glow"]}, {k:"del1", w:"trip", o:["rip","tip","drip"]},
  {k:"del1", w:"place", o:["lace","pace","plate"]}, {k:"del1", w:"swing", o:["wing","sing","sting"]},
  {k:"dellast", w:"beach", o:["bee","beat","each"]}, {k:"dellast", w:"team", o:["tea","me","ten"]}, {k:"dellast", w:"plant", o:["plan","pant","plane"]},
  {k:"swap", w:"rock", x:"sun", o:["sock","rack","run"]}, {k:"swap", w:"gold", x:"hat", o:["hold","goal","hot"]},
  {k:"swap", w:"mine", x:"lip", o:["line","lime","mind"]}, {k:"swap", w:"cave", x:"wing", o:["wave","cove","wing"]},
  {k:"swaplast", w:"bat", x:"dog", o:["bag","dot","bad"]}, {k:"swaplast", w:"cup", x:"bat", o:["cut","cap","cub"]},
  {k:"swaplast", w:"pig", x:"ten", o:["pin","peg","big"]}, {k:"swaplast", w:"sun", x:"cub", o:["sub","sum","bun"]},
  {k:"swapmid", w:"pin", x:"sun", o:["pun","pan","pen"]}, {k:"swapmid", w:"hot", x:"cat", o:["hat","hit","hop"]},
  {k:"swapmid", w:"bed", x:"pig", o:["bid","bad","bud"]}, {k:"swapmid", w:"rock", x:"sack", o:["rack","rick","sock"]},
  {k:"add1", w:"top", x:"snake", o:["stop","spot","pot"]}, {k:"add1", w:"lip", x:"fish", o:["flip","slip","lap"]},
  {k:"add1", w:"rain", x:"tree", o:["train","brain","ran"]}, {k:"add1", w:"lock", x:"bike", o:["block","clock","lick"]},
  {k:"add1", w:"nap", x:"sun", o:["snap","map","sap"]},
  {k:"rev", w:"pot", o:["top","pit","tip"]}, {k:"rev", w:"tub", o:["but","bit","tab"]}, {k:"rev", w:"net", o:["ten","nut","tan"]},
  {k:"rev", w:"pit", o:["tip","top","pat"]}, {k:"rev", w:"gum", o:["mug","gem","map"]}
);
const SOUND_PROMPT2 = {
  add1: s => `Add the first sound of ${s.x} to the start of ${s.w}. What is the new word?`,
  swaplast: s => `Change the last sound in ${s.w} to the last sound in ${s.x}. What is the new word?`,
  swapmid: s => `Change the middle sound in ${s.w} to the middle sound in ${s.x}. What is the new word?`,
  rev: s => `Say the sounds in ${s.w} backwards. What word do you get?`
};

/* word wizardry: adventure words, plus funny sayings */
WIZ_KIND.idiom = "funny sayings";
WIZ.push(
  {k:"shade", q:"Which word means the MOST scared?", o:["terrified","nervous","worried"]},
  {k:"shade", q:"Which word means the darkest?", o:["pitch-black","dim","shady"]},
  {k:"shade", q:"Which word means the MOST shiny?", o:["dazzling","shiny","dull"]},
  {k:"shade", q:"Which word means the MOST tasty?", o:["delicious","good","okay"]},
  {k:"shade", q:"Which word means the MOST angry?", o:["furious","grumpy","annoyed"]},
  {k:"opp", q:"What is the opposite of float?", o:["sink","swim","bob"]},
  {k:"opp", q:"What is the opposite of empty?", o:["full","open","clean"]},
  {k:"opp", q:"What is the opposite of arrive?", o:["leave","come","stay"]},
  {k:"opp", q:"What is the opposite of victory?", o:["defeat","win","party"]},
  {k:"opp", q:"What is the opposite of narrow?", o:["wide","thin","long"]},
  {k:"syn", q:"Which word means the same as glimmer?", o:["sparkle","shout","sleep"]},
  {k:"syn", q:"Which word means the same as tunnel?", o:["passage","tower","river"]},
  {k:"syn", q:"Which word means the same as treasure?", o:["riches","rocks","rules"]},
  {k:"syn", q:"Which word means the same as courage?", o:["bravery","hunger","laughter"]},
  {k:"syn", q:"Which word means the same as clever?", o:["smart","silly","sleepy"]},
  {k:"odd", q:"Which one does NOT belong with ruby, sapphire and emerald?", o:["🥕 carrot","💎 diamond","💜 amethyst"]},
  {k:"odd", q:"Which one does NOT belong? Hammer, pickaxe, shovel, or...", o:["🧸 teddy bear","🪓 axe","🔨 mallet"]},
  {k:"odd", q:"Which one is NOT a kind of rock?", o:["🌲 pine tree","🪨 granite","⚪ chalk"]},
  {k:"odd", q:"Which animal does NOT live underground?", o:["🦅 eagle","🪱 worm","🐜 ant"]},
  {k:"odd", q:"Which one does NOT give off light?", o:["🪨 a rock","🕯️ a candle","☀️ the sun"]},
  {k:"multi", q:"Sir Prickles found a key under a rock. Rock can also mean...", o:["to swing back and forth","a kind of cheese","to whisper"]},
  {k:"multi", q:"Gimble wants to light the lantern. Light can also mean...", o:["not heavy","very loud","very wet"]},
  {k:"multi", q:"Gimble checked his watch to see the time. Watch can also mean...", o:["to look at something carefully","a kind of shoe","to fall asleep"]},
  {k:"multi", q:"Wren tied a bow on her tail. A bow is also...", o:["something that shoots arrows","a kind of boat","a loud noise"]},
  {k:"ctx", q:"The dragon's roar was deafening, so everyone covered their ears. What does deafening mean?", o:["very, very loud","very quiet","very funny"]},
  {k:"ctx", q:"The troll was ravenous, so he ate three whole pies. What does ravenous mean?", o:["very, very hungry","very sleepy","very kind"]},
  {k:"ctx", q:"The crystals were luminous, glowing softly in the dark cave. What does luminous mean?", o:["giving off light","very heavy","very cold"]},
  {k:"ctx", q:"Splash was jubilant when she won the boat race. She danced and cheered! What does jubilant mean?", o:["very, very happy","very tired","very cold"]},
  {k:"ctx", q:"The old bridge was rickety, and it shook with every step. What does rickety mean?", o:["wobbly and weak","strong and new","made of gold"]},
  {k:"affix", q:"What does unafraid mean?", o:["not afraid","very afraid","afraid again"]},
  {k:"affix", q:"What does rebuild mean?", o:["build again","not build","build fast"]},
  {k:"affix", q:"What does careless mean?", o:["without care","full of care","care again"]},
  {k:"affix", q:"What does joyful mean?", o:["full of joy","without joy","joy again"]},
  {k:"idiom", q:"Gimble says, I'm all ears! What does he mean?", o:["he is listening carefully","his ears are huge","he has no face"]},
  {k:"idiom", q:"Splash says, It's raining cats and dogs! What does she mean?", o:["it is raining very hard","pets are falling from the sky","it is sunny"]},
  {k:"idiom", q:"Wren says, Hold your horses! What does she mean?", o:["wait a minute","grab a horse","ride very fast"]},
  {k:"idiom", q:"Sir Prickles says, Piece of cake! What does he mean?", o:["that was easy","he wants dessert","the cake is broken"]}
);

/* Mine Lore: Wizard's Lessons for the Deepfire Jewel quest. Each question applies the idea to a new case. */
WORLD.push(
  {id:"rockhard", t:"Rocks", e:"🪨", fact:"Rocks can be hard or soft. A hard rock can scratch a softer rock, but a soft rock can't scratch a harder one.", q:"A diamond scratches a piece of chalk. Which one is harder?", o:[["💎","the diamond"],["⚪","the chalk"],["🤷","they are the same"]]},
  {id:"lava", t:"Rocks", e:"🌋", fact:"Some rocks start as hot, melted rock called lava. When lava cools down, it turns hard and becomes rock.", q:"What happens to lava when it cools down?", o:[["🪨","it turns into hard rock"],["💧","it turns into water"],["🔥","it gets hotter"]]},
  {id:"crystals", t:"Rocks", e:"💎", fact:"The giant crystals in rocks and caves grow very, very slowly, over many years, as tiny bits of minerals stick together in neat shapes.", q:"How long does a giant crystal in a cave take to grow?", o:[["⏳","many, many years"],["⏱️","one minute"],["🌙","one night"]]},
  {id:"deepwarm", t:"Earth", e:"🌡️", fact:"The deeper you go under the ground, the warmer it gets, because the very middle of the Earth is super hot.", q:"Gimble climbs down a very deep mine. What happens to the air as he goes deeper?", o:[["🌡️","it gets warmer"],["🧊","it turns to ice"],["🌬️","it gets windy"]]},
  {id:"freshair", t:"Mines", e:"🌬️", fact:"Miners need fresh air to breathe. Deep mines have big fans and pipes that push fresh air down into the tunnels.", q:"Why do deep mines have big fans?", o:[["🌬️","to bring fresh air down to breathe"],["🎵","to play music"],["❄️","to make snow"]]},
  {id:"cavemade", t:"Earth", e:"🕳️", fact:"Many caves are made when water slowly dissolves rock underground, leaving a hollow space behind.", q:"What made most caves?", o:[["💧","water dissolving rock"],["🐻","bears digging"],["🌬️","strong wind"]]},
  {id:"stalac", t:"Earth", e:"🧊", fact:"In caves, dripping water leaves behind minerals. Stalactites hang down from the ceiling. Stalagmites grow up from the floor.", q:"A rock spike hangs down from a cave ceiling. What is it?", o:[["⬇️","a stalactite"],["⬆️","a stalagmite"],["🦇","a bat"]]},
  {id:"soil", t:"Earth", e:"🪱", fact:"Soil is made of tiny bits of rock, plus old leaves and plants that have rotted. Worms help mix it.", q:"Why are worms good for a garden?", o:[["🪱","they mix and loosen the soil"],["🍎","they grow apples"],["🐦","they scare away birds"]]},
  {id:"mineral", t:"Earth", e:"🪙", fact:"Gold, silver, iron and copper are metals. People dig them out of the ground in mines.", q:"Where does iron for a hammer come from?", o:[["⛏️","dug out of the ground"],["🌳","picked from trees"],["🌊","scooped from the sea"]]},
  {id:"needlight", t:"Light", e:"🔦", fact:"We need light to see. Light bounces off things and goes into our eyes. With no light at all, we can't see anything.", q:"Deep in a mine with no lantern, what could you see?", o:[["⬛","nothing at all"],["🌈","bright colors"],["🐱","only cats"]]},
  {id:"shadowsize", t:"Light", e:"👤", fact:"Hold something close to a lantern and its shadow grows big. Move it far away and its shadow shrinks.", q:"Wren holds her paw right up close to the lantern. What happens to its shadow on the wall?", o:[["🔍","it gets much bigger"],["🤏","it gets tiny"],["🌈","it turns colors"]]},
  {id:"opaque", t:"Light", e:"🪟", fact:"Light goes right through clear glass. Some light gets through wax paper, but you can't see clearly through it. That is called translucent. No light at all gets through a rock or a wooden door.", q:"Which one would block all the light from a lantern?", o:[["🚪","a wooden door"],["🪟","a clear window"],["💧","a glass of water"]]},
  {id:"mirror", t:"Light", e:"🪞", fact:"A mirror is smooth and shiny, so light bounces off it. You can use a mirror to send light around a corner.", q:"How could you get lantern light around a corner in a tunnel?", o:[["🪞","bounce it off a mirror"],["🧱","put a brick in front"],["🫥","close your eyes"]]},
  {id:"lightsource", t:"Light", e:"🕯️", fact:"Some things make their own light, like the sun, a candle flame and fireflies. Other things, like a mirror or a white wall, only bounce light back.", q:"Which one makes its own light?", o:[["🕯️","a candle flame"],["🪞","a mirror"],["⬜","a white wall"]]},
  {id:"soundsolid", t:"Sound", e:"🛤️", fact:"Sound can travel through solid things, like wood, stone and metal. Put your ear on a table and tap it, and you'll hear it loud and clear!", q:"Gimble presses his ear to the metal rail. Why can he hear a mine cart coming from far away?", o:[["🛤️","the sound travels through the metal rail"],["👀","he can see it"],["👃","he can smell it"]]},
  {id:"echo", t:"Sound", e:"🗣️", fact:"An echo is a sound that bounces off hard walls and comes back to you. Big caves have great echoes.", q:"Where would you hear the biggest echo?", o:[["🕳️","in a big empty cave"],["🛏️","under soft blankets"],["🌾","in a field of grass"]]},
  {id:"loudsoft", t:"Sound", e:"📢", fact:"Big vibrations make loud sounds, and small vibrations make soft sounds. Things far away sound softer.", q:"A miner is hammering far, far away. How will it sound?", o:[["🤫","soft and quiet"],["📢","super loud"],["🎵","like a song"]]},
  {id:"pulley", t:"Machines", e:"🏗️", fact:"A pulley is a wheel with a rope around it. Pulling down on the rope lifts a load up.", q:"How could Gimble lift a heavy bucket out of a deep hole?", o:[["🛞","with a pulley and rope"],["👋","by waving at it"],["🎵","by singing to it"]]},
  {id:"wheel", t:"Machines", e:"🛞", fact:"Wheels make it easier to move heavy things, because they roll instead of dragging.", q:"Why do miners put rocks in carts with wheels?", o:[["🛞","wheels make heavy loads easier to move"],["🎨","wheels look pretty"],["🔇","wheels are quiet"]]},
  {id:"ramp", t:"Machines", e:"📐", fact:"A ramp is a slope. It is easier to push something up a ramp than to lift it straight up.", q:"Turnip's cart is too heavy to lift into the wagon. What can help?", o:[["📐","a ramp"],["🪶","a feather"],["🧊","an ice cube"]]},
  {id:"lever", t:"Machines", e:"⛏️", fact:"A lever is a bar that turns on a point. Pushing down on one end can lift something heavy on the other end, like a seesaw.", q:"Which one works like a lever?", o:[["⚖️","a seesaw"],["⚽","a ball"],["🧦","a sock"]]},
  {id:"magnetthru", t:"Machines", e:"🧲", fact:"A magnet's pull can go right through paper, cloth, and even water.", q:"A paper clip is under a sheet of paper. Can a magnet on top of the paper still move it?", o:[["✅","yes, the pull goes through paper"],["❌","no, paper stops magnets"],["🔥","only if the paper is hot"]]},
  {id:"mole", t:"Animals", e:"🕳️", fact:"Moles live underground. They have strong, wide front paws for digging, and tiny eyes because it's dark down there.", q:"Why does a mole have strong, wide front paws?", o:[["⛏️","to dig tunnels"],["🏊","to swim"],["🎨","to paint"]]},
  {id:"cavefish", t:"Animals", e:"🐟", fact:"Some fish live in pitch-dark caves their whole lives. Many of them have no eyes, but they feel movement in the water.", q:"Why don't some cave fish need eyes?", o:[["⬛","there is no light to see in the cave"],["😴","they sleep all day"],["👓","they wear glasses"]]},
  {id:"fungi", t:"Living things", e:"🍄", fact:"Mushrooms are not plants. They don't need sunlight. They grow in dark, damp places and feed on old, rotting things.", q:"Where would mushrooms grow best?", o:[["🪵","on a damp, rotting log in the shade"],["🏜️","on hot, dry sand"],["🧊","on an ice cube"]]},
  {id:"roots", t:"Plants", e:"🌱", fact:"A plant's roots grow down into the soil. They hold the plant in place and drink up water.", q:"What would happen to a plant with no roots?", o:[["🥀","it would fall over and dry out"],["🌳","it would grow taller"],["🌸","it would grow more flowers"]]},
  {id:"birdseye", t:"Maps", e:"🗺️", fact:"A map shows a place as if you were a bird, looking down from high in the sky. It draws big places small, so they fit on paper.", q:"How does a map show the mine?", o:[["🐦","from above, like a bird would see it"],["🔍","bigger than it really is"],["🎨","with colors but no shapes"]]},
  {id:"compass", t:"Maps", e:"🧭", fact:"A compass needle is a tiny magnet. It always points north, so travelers can find their way, even in the dark.", q:"Splash is lost in a dark cave. What can help her find which way is north?", o:[["🧭","a compass"],["🕯️","a candle"],["🥾","her boots"]]},
  {id:"landform", t:"Maps", e:"🏔️", fact:"Mountains are very high land. Valleys are low land between mountains. Rivers flow downhill into valleys.", q:"Where does a river usually flow?", o:[["⬇️","downhill, into a valley"],["⬆️","up to the mountaintop"],["🔁","in a circle forever"]]},
  {id:"workers", t:"Community", e:"👷", fact:"In a community, people do different jobs to help each other. Miners dig, blacksmiths make tools, bakers make bread.", q:"Who would make a new hammer for the miners?", o:[["⚒️","a blacksmith"],["🍞","a baker"],["📮","a mail carrier"]]},
  {id:"tools", t:"Community", e:"🧰", fact:"Tools help people do work. A pickaxe breaks rock, a shovel moves dirt, and a wheelbarrow carries heavy loads.", q:"Gimble needs to break a big rock. Which tool should he use?", o:[["⛏️","a pickaxe"],["🖌️","a paintbrush"],["🥄","a teaspoon"]]},
  {id:"needswants", t:"Community", e:"🎒", fact:"Needs are things we must have to live: food, water, shelter and clothes. Wants are things that are nice to have.", q:"Which one is a NEED on a long trip into the mine?", o:[["💧","water to drink"],["🎮","a toy"],["🍭","a lollipop"]]},
  {id:"trade", t:"Community", e:"🤝", fact:"Long ago, people often traded. They swapped things they had for things they needed, without using money.", q:"Gimble has extra hammers but needs bread. What could he do?", o:[["🤝","trade a hammer for bread"],["😡","take the bread"],["🙈","hide the hammers"]]},
  {id:"pastnow", t:"History", e:"🕯️", fact:"Long ago, miners used candles and lanterns to see. Today, miners use bright electric lights on their helmets.", q:"What did miners use to see LONG AGO?", o:[["🕯️","candles and lanterns"],["🔦","flashlights"],["📱","phones"]]},
  {id:"questline", t:"History", e:"📅", fact:"A timeline shows events in the order they happened, from first to last.", q:"On a timeline of your Potato Quest, which came first?", o:[["🧌","crossing the troll's bridge"],["🦹","beating the Gloom King"],["🌋","tossing the potato into the volcano"]]},
  {id:"rulesafe", t:"Rules", e:"⛑️", fact:"Rules help keep people safe. In a mine, everyone wears a hard hat to protect their head from falling rocks.", q:"Why is there a rule to wear a hard hat in a mine?", o:[["⛑️","to protect your head"],["🎉","to look fancy"],["☀️","to block the sun"]]},
  {id:"fair", t:"Rules", e:"⚖️", fact:"Being fair means the same rules for everyone. Taking turns and sharing are fair ways to solve a problem.", q:"Wren and Splash both want to ride in the little boat. What is a fair way to decide?", o:[["🔁","take turns"],["😤","the biggest one wins"],["🏃","whoever grabs it first"]]},
  {id:"resource", t:"Earth", e:"🌲", fact:"Natural resources come from nature, like water, trees, rocks and sunlight. People use them to make things.", q:"Which one is a natural resource?", o:[["🌲","trees"],["🧸","a teddy bear"],["🚗","a car"]]},
  {id:"compost", t:"Earth", e:"🍂", fact:"Food scraps and old leaves can be turned into compost: dark, rich soil that helps new plants grow.", q:"What can banana peels and apple cores become?", o:[["🌱","compost to help plants grow"],["🧱","bricks"],["💎","gems"]]},
  {id:"teamwork", t:"Community", e:"🤝", fact:"When people work together, they can do big jobs that nobody could do alone. That is cooperation.", q:"Which one shows cooperation?", o:[["🪣","everyone passing buckets in a line"],["🙅","everyone doing their own thing"],["😴","everyone taking a nap"]]}
);
WORLD_HARD.push(
  {id:"rockcycle", e:"🔄", q:"A big rock breaks into sand over many years. What made it break?", o:[["🌧️","wind and water wearing it down"],["🐜","ants eating it"],["🎵","loud music"]]},
  {id:"shadowlong", e:"🌅", q:"Late in the day, the sun is low in the sky. What happens to your shadow?", o:[["📏","it gets long"],["🔍","it disappears"],["🟢","it turns green"]]},
  {id:"translucent", e:"🧻", q:"Light shines through tissue paper, but you can't see clearly through it. What word means that?", o:[["🌫️","translucent"],["🪟","clear"],["🧱","solid"]]},
  {id:"sounddark", e:"🦇", q:"Bats find bugs in the dark using echoes. What sense are they mostly using?", o:[["👂","hearing"],["👀","seeing"],["👃","smelling"]]},
  {id:"stringpitch", e:"🎸", q:"A short, tight string makes a high sound. What kind of sound does a long, loose string make?", o:[["🐻","a low sound, like a growl"],["🐦","a higher sound, like a tweet"],["🔇","no sound"]]},
  {id:"simplepush", e:"🛒", q:"Why is it easier to push a full mine cart on smooth rails than on bumpy rocks?", o:[["🛤️","smooth rails make less rubbing"],["🪨","rocks are slippery"],["💤","the cart likes rails"]]},
  {id:"fossilage", e:"🦕", q:"Rock layers are like a stack of pancakes, oldest on the bottom. Where are the oldest fossils?", o:[["⬇️","in the bottom layers"],["⬆️","in the top layers"],["🔀","anywhere at all"]]},
  {id:"gemprice", e:"💎", q:"Diamonds are very rare, and lots of people want them. Why do they cost so much?", o:[["💰","they are rare and lots of people want them"],["🪶","they are light"],["🧊","they are cold"]]},
  {id:"specialize", e:"⚒️", q:"In Pickaxe Hollow, the blacksmith makes tools and the miner digs. Why is that good for the town?", o:[["🤝","each person gets very good at one job, and they help each other"],["😴","nobody has to work"],["🏃","everyone moves away"]]},
  {id:"evaporate", e:"☀️", q:"Splash leaves wet footprints on a warm, sunny rock. Later they are gone. Where did the water go?", o:[["💨","it dried up into the air"],["🪨","it soaked into the rock forever"],["🐸","a frog drank it"]]},
  {id:"eastwest", e:"🌅", q:"The sun rises in the east. Early in the morning, Splash rows straight toward the rising sun. Which way is she going?", o:[["➡️","east"],["⬅️","west"],["⬇️","south"]]},
  {id:"reflectmoon", e:"🌙", q:"If the sun stopped shining, what would happen to the moon at night?", o:[["⬛","we couldn't see it, because it only reflects sunlight"],["🌕","it would shine brighter"],["🌈","it would turn rainbow"]]}
);

/* Story Scrolls set in the mine. lvl 2–3 as before; lvl 4 adds longer, multi-syllable sentences.
   New question kinds: char (characters), cause (cause and effect), pred (predict), prob (problem and solution). */
Object.assign(Q_KIND, {char:"characters", cause:"cause and effect", pred:"predict", prob:"problem and solution"});
PASSAGES.push(
  {id:"cheese", lvl:2, kind:"story", title:"Wren and the Big Cheese", e:"🧀",
    s:["Wren the mouse found a big wheel of cheese in the mine.","It was much too big for her to lift.","She pushed it, but it did not move.","Then she had an idea.","She tied her silk rope to the cheese.","Turnip gave the rope a tug, and the cheese rolled away.","Wren rode on top of it, all the way to camp!","That night, everyone had cheese for dinner."],
    q:[{k:"prob", q:"What was Wren's problem?", o:["the cheese was too big to lift","she lost her rope","she did not like cheese"]},
       {k:"seq", q:"What did Wren do right after she had an idea?", o:["she tied her rope to the cheese","she ate the cheese","she went to sleep"]},
       {k:"char", q:"Which word best tells about Wren?", o:["clever","lazy","mean"]},
       {k:"lit", q:"How did the cheese get to camp?", o:["Turnip pulled the rope","Wren carried it","it flew"]}]},
  {id:"cart", lvl:3, kind:"story", title:"The Runaway Cart", e:"🛒",
    s:["Gimble and Sir Prickles got into a mine cart.","Gimble gave it a push, and off they went!","The cart went faster and faster down the track.","“How do we stop?” yelled Sir Prickles.","Gimble pulled a long stick, but it broke!","At last the cart rolled up a hill and slowed down.","It stopped next to a pile of soft hay.","They both jumped out and fell in the hay, laughing."],
    q:[{k:"cause", q:"Why couldn't they stop the cart at first?", o:["the stick broke","the cart was too small","Gimble fell asleep"]},
       {k:"lit", q:"What made the cart slow down?", o:["it rolled up a hill","Ember blew on it","it hit a wall"]},
       {k:"voc", q:"The cart went faster and faster. What does faster mean?", o:["more quick","more slow","more quiet"]},
       {k:"inf", q:"How did they feel at the end?", o:["happy and silly","mad","sad"]}]},
  {id:"glowworm", lvl:3, kind:"info", title:"Glowworms", e:"✨",
    sections:[{h:"Lights in the Dark", s:["Some caves have tiny lights on the ceiling.","They look like stars, but they are *glowworms*."]},
              {h:"How They Eat", s:["A glowworm hangs down sticky threads.","Its light pulls in little bugs.","The bugs get stuck, and the glowworm eats them."]}],
    gloss:["glowworm","a tiny bug that makes its own light"], cap:["🪱","Glowworms hang from a cave ceiling."],
    q:[{k:"main", q:"What is this page mostly about?", o:["glowworms and how they live","how to dig a cave","stars in the sky"]},
       {k:"feat", q:"Look at the headings. Which part tells how glowworms eat?", o:["How They Eat","Lights in the Dark","the word box"]},
       {k:"lit", q:"What does a glowworm hang down?", o:["sticky threads","a ladder","leaves"]},
       {k:"inf", q:"Why do bugs fly to the glowworms?", o:["they like the light","they are cold","they want to play"]}]},
  {id:"fishing", lvl:2, kind:"story", title:"Captain Splash Goes Fishing", e:"🎣",
    s:["Captain Splash sat on the dock with her fishing pole.","She waited and waited.","Ember came by and splashed in the water.","“Shh!” said Splash. “You will scare the fish!”","Ember sat still as a stone.","Then the pole gave a big tug.","Splash pulled up a huge fish!","“Thank you for being so quiet,” she said, and she gave Ember the first bite."],
    q:[{k:"prob", q:"What was the problem when Ember splashed?", o:["she might scare the fish","she fell in","she was hungry"]},
       {k:"char", q:"How did Ember help?", o:["she sat very still","she caught the fish","she sang a song"]},
       {k:"voc", q:"Ember sat still as a stone. What does that mean?", o:["she did not move at all","she was hard","she was gray"]},
       {k:"pred", q:"What do you think Splash and Ember will do next time?", o:["go fishing together again","never talk again","fly to the moon"]}]},
  {id:"rocks", lvl:2, kind:"info", title:"Rocks Are Everywhere", e:"🪨",
    sections:[{h:"Big and Small", s:["Some rocks are as big as a hill.","Some are as small as a *grain* of sand."]},
              {h:"Hard and Soft", s:["Some rocks are very hard.","Chalk is a soft rock.","You can draw on the street with it!"]}],
    gloss:["grain","one tiny bit"], cap:["🪨","A smooth gray rock from a river."],
    q:[{k:"lit", q:"What is chalk?", o:["a soft rock","a hard rock","a kind of sand"]},
       {k:"feat", q:"Look at the word box. What is a grain?", o:["one tiny bit","a big hill","a soft rock"]},
       {k:"main", q:"What is this page mostly about?", o:["rocks can be big or small, hard or soft","how to draw with chalk","how hills are made"]},
       {k:"cause", q:"Why can you draw with chalk?", o:["it is soft, so it rubs off","it is wet","it is very big"]}]},
  {id:"feast", lvl:2, kind:"story", title:"The Hedgehog Feast", e:"🥧",
    s:["The Hedgehog Knights made a feast.","Dame Bristle made a pie.","Sir Prickles made bread.","The little knights picked the beans.","When it was time to eat, they had too much food!","So they asked the dwarves and the mice to come too.","Soon the hall was full of friends.","They ate and sang until the moon came up."],
    q:[{k:"lit", q:"What did Sir Prickles make?", o:["bread","pie","beans"]},
       {k:"prob", q:"What did they do when they had too much food?", o:["asked friends to share it","threw it away","ate it all alone"]},
       {k:"main", q:"What is the lesson of this story?", o:["sharing makes things better","never cook","pie is the best"]},
       {k:"seq", q:"When did they stop eating and singing?", o:["when the moon came up","at breakfast","before the feast"]}]},
  {id:"riddledoor", lvl:3, kind:"story", title:"The Riddle Door", e:"🚪",
    s:["Deep in the mine, the friends found a stone door with words carved on it.","“I have keys but open no locks. What am I?” asked Wren.","Gimble scratched his beard.","Sir Prickles tried every key in his pocket, but nothing worked.","Then Ember tapped a big stone shape on the wall.","It had black and white keys, like a giant piano!","Wren shouted, “A piano!” and the door slid open with a rumble.","Inside was a room full of shining treasure."],
    q:[{k:"prob", q:"What problem did the friends have?", o:["the door was locked with a riddle","they were lost","they were hungry"]},
       {k:"cause", q:"What happened when Wren said the answer?", o:["the door slid open","the cave got dark","Ember fell asleep"]},
       {k:"inf", q:"Why didn't Sir Prickles' keys work?", o:["the door needed the answer, not a key","his keys were broken","he dropped them"]},
       {k:"voc", q:"The door slid open with a rumble. What is a rumble?", o:["a deep, low sound","a bright light","a soft whisper"]}]},
  {id:"smallbrave", lvl:3, kind:"story", title:"Small but Brave", e:"🐭",
    s:["The friends came to a crack in the rock that was far too thin for them.","On the other side, they could hear a lost baby bat crying.","“I can fit,” said Wren, tucking in her tail.","She squeezed through the crack and found the little bat stuck in a web.","Wren cut the web with her needle sword.","The baby bat flapped back to its mother, squeaking with joy.","When Wren came back, everyone cheered.","“See?” said Wren. “Being small is a superpower!”"],
    q:[{k:"prob", q:"Why couldn't the others help the bat?", o:["the crack was too thin for them","they were scared of bats","they did not hear it"]},
       {k:"char", q:"Which word tells about Wren?", o:["brave","grumpy","sleepy"]},
       {k:"main", q:"What is the lesson?", o:["everyone can help in their own way","bats are scary","never go in a cave"]},
       {k:"seq", q:"What did Wren do right after she found the bat?", o:["cut the web","flew away","went to sleep"]}]},
  {id:"echoes", lvl:3, kind:"info", title:"Echoes", e:"🗣️",
    sections:[{h:"What Is an Echo?", s:["When you shout in a big cave, you may hear your voice again.","That is an *echo*.","The sound bounces off the hard walls and comes back to you."]},
              {h:"Animals That Use Echoes", s:["Bats make tiny squeaks as they fly.","They listen for the echoes to find bugs and to keep from bumping into rocks."]}],
    gloss:["echo","a sound that bounces back"], cap:["🦇","A bat uses echoes to fly in the dark."],
    q:[{k:"cause", q:"Why do you hear an echo in a cave?", o:["sound bounces off the walls","the cave talks","the wind copies you"]},
       {k:"feat", q:"Look at the headings. Where would you read about bats?", o:["Animals That Use Echoes","What Is an Echo?","the word box"]},
       {k:"inf", q:"Would you hear a big echo in a field of soft grass?", o:["no, there are no hard walls","yes, a very loud one","only at night"]},
       {k:"main", q:"What is this page mostly about?", o:["how echoes work and how bats use them","how to catch bugs","why caves are dark"]}]},
  {id:"gift", lvl:3, kind:"story", title:"A Bell for the Queen", e:"🎁",
    s:["It was Queen Garnet's birthday, and Gimble wanted to give her a gift.","He had no money, and the shops were far away.","So he went to the forge and made something himself.","He worked all night, hammering and polishing.","In the morning, he gave her a tiny silver bell for her braid.","Queen Garnet's eyes filled with happy tears.","“This is the best gift of all,” she said, “because you made it with love.”"],
    q:[{k:"prob", q:"What was Gimble's problem?", o:["he had no money to buy a gift","he lost the bell","the queen was sick"]},
       {k:"prob", q:"How did Gimble solve his problem?", o:["he made a gift himself","he borrowed money","he gave up"]},
       {k:"char", q:"How did Queen Garnet feel?", o:["happy and thankful","angry","bored"]},
       {k:"voc", q:"He worked all night, polishing. What does polishing mean?", o:["rubbing to make it shine","breaking it","painting it"]}]},
  {id:"fossils", lvl:3, kind:"info", title:"Fossils", e:"🦴",
    sections:[{h:"Old Clues in Rocks", s:["A *fossil* is what is left of a plant or animal from long, long ago.","It can be a bone, a shell, or a footprint in stone."]},
              {h:"How Fossils Form", s:["First, an animal dies and gets covered by mud.","Over a very long time, the mud turns into rock.","Later, people dig up the rock and find the fossil."]}],
    gloss:["fossil","what is left of a living thing from long ago"], cap:["🦕","Fossil bones show us what dinosaurs looked like."],
    q:[{k:"seq", q:"What happens first when a fossil forms?", o:["an animal gets covered by mud","people dig it up","the mud turns into rock"]},
       {k:"feat", q:"Look at the word box. What is a fossil?", o:["what is left of a living thing from long ago","a new kind of rock","a baby dinosaur"]},
       {k:"lit", q:"What is one kind of fossil?", o:["a footprint in stone","a cloud","a new leaf"]},
       {k:"inf", q:"How do we know what dinosaurs looked like?", o:["from their fossil bones","from photos","from their songs"]}]},
  {id:"mirrorplan", lvl:4, kind:"story", title:"The Mirror Plan", e:"🪞",
    s:["The friends crouched behind a boulder, watching the shadow monster's cave.","“He's too enormous to fight,” whispered Splash.","Sir Prickles held up the crystal mirror, and a beam of lantern light bounced across the tunnel.","Wherever the light landed, the shadows shriveled up.","“That's it!” said Wren. “We don't need to fight him. We need to bounce the light at him!”","They practiced all evening, passing the light from mirror to shield to helmet.","By bedtime, they could aim the beam at a single pebble.","Tomorrow, they would be ready."],
    q:[{k:"inf", q:"Why didn't the friends want to fight the monster?", o:["he was too enormous","they were sleepy","he was their friend"]},
       {k:"voc", q:"The shadows shriveled up. What does shriveled mean?", o:["got smaller and dried up","got bigger","started to dance"]},
       {k:"pred", q:"What do you think will happen tomorrow?", o:["they will use the mirror to beat the monster","they will go home","they will lose the mirror"]},
       {k:"main", q:"What lesson does Wren's idea teach?", o:["a clever idea can beat being big and strong","always fight","mirrors are for faces"]}]},
  {id:"pulleys", lvl:4, kind:"info", title:"The Pulley", e:"🏗️",
    sections:[{h:"A Simple Machine", s:["A *pulley* is a wheel with a rope wrapped around it.","When you pull down on one end of the rope, the other end goes up."]},
              {h:"Pulleys Help Us Lift", s:["Miners used pulleys to lift heavy buckets of rock out of deep holes.","Today, pulleys raise flags, open curtains, and lift building supplies high into the sky."]}],
    gloss:["pulley","a wheel and rope that help lift things"], cap:["🏗️","A crane uses pulleys to lift heavy things."],
    q:[{k:"lit", q:"What is a pulley made of?", o:["a wheel and a rope","a box and a lid","two rocks"]},
       {k:"cause", q:"If you pull down on the rope, which way does the bucket go?", o:["up","down","sideways"]},
       {k:"feat", q:"Read the words under the picture. What uses pulleys to lift heavy things?", o:["a crane","a bike","a bird"]},
       {k:"main", q:"What is this page mostly about?", o:["how pulleys help people lift things","how to fly a flag","what miners eat"]}]},
  {id:"queen", lvl:4, kind:"story", title:"The Queen Who Waited", e:"👑",
    s:["Long ago, when the Monster of Death came creeping into the mountain, Queen Garnet had a difficult choice.","She could run away with her people, or she could stay and protect the Deepfire Jewel.","She sent everyone safely to the surface, but she stayed behind.","She hid the jewel in the deepest vault and locked it with five rune keys.","Then she scattered the keys through the mine, where only a true hero could find them.","For many years she waited in the shadows, leaving candles to guide the way.","When at last a brave young hero arrived, the queen smiled.","“I knew you would come,” she said."],
    q:[{k:"prob", q:"What difficult choice did the queen have?", o:["run away, or stay and protect the jewel","which crown to wear","what to eat"]},
       {k:"seq", q:"What did she do right after she hid the jewel?", o:["locked it with five rune keys","ran away","went to sleep"]},
       {k:"char", q:"Which words best describe Queen Garnet?", o:["loyal and brave","lazy and silly","greedy and mean"]},
       {k:"cause", q:"Why did she leave candles in the mine?", o:["to guide the hero","to cook food","to scare the monster"]}]}
);
const MINE_SCROLLS = new Set(["cheese","cart","glowworm","fishing","rocks","feast","riddledoor","smallbrave","echoes","gift","fossils","mirrorplan","pulleys","queen"]);

/* round intros: two extra spoken variants each, so the same line doesn't open every night (rotated by night). */
const ROUND_ALT = {
  warm:["Warm up your magic! Read each word out loud.","Time to stretch your spell muscles! Read each word."],
  trick:["Trick words! These sneaky words don't follow the rules. Read each one.","Here come the trick words. Read them as fast as you can!"],
  match:["Listen closely, then tap the word you hear. Watch out for look-alikes!","Ears ready? Tap the word you hear."],
  decode:["Sound it out! Tap the boxes, say each sound, then blend them together.","Code breaker time! Say each sound, then read the whole word."],
  bd:["b or d? These letters love to trick us. Listen, then pick!","b or d? Remember the bed trick!"],
  vocab:["A brand new word for your spell book!","Word of the day! A big, juicy word is coming."],
  sounds:["Sound detective! Put on your listening ears.","Calling all sound detectives! Listen to the sounds inside each word."],
  build:["Build a word! Tap the letters in the right order.","Word builder time! Listen to the word, then spell it."],
  wiz:["Word wizardry! Let's play with word meanings.","Word puzzles! Think about what each word really means."],
  sent:["Silly or true? You read it, you decide!","Read the sentence. Is it true, or is it totally silly?"],
  rhyme:["Rhyme time! Which words sound alike at the end?","Listen for the rhyme!"],
  facts:["Quick runes! How fast can you solve them?","Number runes! Add them up and take them away."],
  nbt:["Big numbers! Tens and ones, coming up.","Number sense! Let's think about tens and ones."],
  oa:["Rune puzzles! Some numbers are hiding.","Puzzle time! Find the missing numbers."],
  md:["Clocks, measuring and graphs! Let's go.","Time to measure and count!"],
  geo:["Shapes and parts!","Let's look at shapes."],
  story:["Story problems! Picture it in your head.","Listen to the story, then solve the problem."],
  rune:["Two quick math runes before you go!","A little bit of math magic!"],
  scroll:["A new scroll! Read it out loud, nice and smooth.","Unroll the scroll! Read it out loud."],
  scrollq:["Questions about the scroll! You can look back if you need to.","Let's see what you remember! Looking back is allowed."],
  lesson:["Mine lore! Learn something new, then answer the question.","Lesson time! Listen, think, and answer."],
  boss:["Boss phase! The boss is powering up. Three final hits!"]
};
const MINE_LORE = new Set(WORLD.slice(-40).map(w => w.id));
/* Mine scrolls unlock with the story, so none gives away a later chapter (Wren, Splash, the Knights, the queen's secret, the mirror plan). */
const q2at = n => questDone(1) || (questIdx()===1 && stopIdx() >= n);
const SCROLL_GATE = {
  cheese:() => joined("wren"), smallbrave:() => joined("wren"), riddledoor:() => joined("wren"),
  fishing:() => joined("splash"), feast:() => joined("knights"),
  cart:() => questIdx() >= 1, glowworm:() => questIdx() >= 1,
  gift:() => q2at(25), queen:() => q2at(25), mirrorplan:() => q2at(29)
};
const scrollOpen = p => !SCROLL_GATE[p.id] || SCROLL_GATE[p.id]();
