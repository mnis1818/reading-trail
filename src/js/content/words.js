/* ---------------- word magic ---------------- */
const RHYME = [
  ["cat","hat","cup","dog"],["sun","run","sit","bed"],["pig","wig","pot","fan"],["bed","red","bag","pin"],["frog","log","fig","cap"],
  ["cake","lake","kite","cup"],["night","light","nest","map"],["star","car","sun","ten"],["bee","tree","bat","mop"],["boat","goat","bug","net"],
  ["king","ring","rug","pan"],["mouse","house","moon","hat"],["fox","box","fan","sit"],["bug","rug","bag","ten"],["hen","ten","hat","cup"],
  ["snail","tail","sock","pig"],["moon","spoon","map","kite"],["duck","truck","dog","pin"],["cone","bone","cat","bus"],["bell","shell","ball","fish"],
  ["chair","bear","cheese","shoe"],["sock","rock","sack","bike"],["coat","goat","cake","kite"],["fish","dish","fan","frog"]
];
const SYLL = [["cat",1],["sword",1],["tree",1],["frog",1],["king",1],["troll",1],["dragon",2],["wizard",2],["castle",2],["goblin",2],["rabbit",2],["pumpkin",2],["lantern",2],["mountain",2],["potato",3],["volcano",3],["elephant",3],["banana",3],["butterfly",3],["dinosaur",3],["adventure",3],["hedgehog",2],["unicorn",3],["moon",1]];
const SENT = [
  ["A cat can sit on a mat.",true],["The sun is hot.",true],["A fish can swim.",true],["We can see the moon at night.",true],["A frog can hop.",true],
  ["Ships sail on the sea.",true],["A bee can buzz.",true],["Snow is cold and white.",true],["A dog has four legs.",true],["You can sleep in a bed.",true],
  ["Birds have wings.",true],["Rain falls from the sky.",true],["Trees have green leaves.",true],["A goat can eat grass.",true],["The king has a crown.",true],
  ["A pig can fly to the moon.",false],["The sun is cold and wet.",false],["A fish can ride a bike.",false],["A cat can read a book.",false],["We eat soup with a sock.",false],
  ["Snow is hot and pink.",false],["A dog can drive a bus.",false],["A frog has ten legs.",false],["The moon is made of jam.",false],["A duck can bake a cake.",false],
  ["You can sleep in a cup.",false],["Trees can sing and dance.",false],["A hen can play the drum.",false],["My nose is on my foot.",false],["A troll can fit in a shoe.",false]
];

