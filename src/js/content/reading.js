/* ---------------- reading content ---------------- */
const TRICK = {
  1: "the a and is his of to as has was we he she be me I you are for or said they do my by",
  2: "have from one what were where there here who some come your their two does put want again could would should any many people",
  3: "because friend once laugh done only other mother father brother work word eye buy great sure very every break school busy often"
};
const GROUPS = {
  cvc:  {label:"Short vowels (cat, mop)", real:"c.a.t m.o.p s.i.t h.u.g p.i.g r.u.n j.e.t f.o.x l.i.d w.e.b n.a.p t.u.b y.e.s z.i.p h.o.t g.u.m v.a.n k.i.d", silly:"v.o.p z.i.n m.i.b f.a.p j.e.g l.u.b n.e.f"},
  dig:  {label:"Digraphs (sh, ch, th, wh, ck)", real:"sh.i.p ch.i.n th.i.s wh.e.n d.u.ck sh.o.p m.a.th ch.o.p r.i.ch b.a.th l.o.ck f.i.sh th.u.d wh.i.p", silly:"sh.e.p ch.i.m th.o.g wh.u.d j.i.ck f.u.sh"},
  blend:{label:"Blends (stop, jump)", real:"s.t.o.p f.l.a.g t.r.i.p c.l.a.p s.n.a.ck g.r.a.b s.p.i.n f.r.o.g j.u.m.p h.a.n.d b.e.s.t t.e.n.t m.i.l.k s.t.a.m.p c.r.u.s.t", silly:"s.t.o.m f.l.i.g t.r.a.b b.l.e.n g.r.u.p s.l.a.m.p c.l.i.s.t"},
  glued:{label:"Glued sounds (ball, king, pink)", real:"b.all t.all h.am f.an r.ang k.ing s.ong l.ung b.ank p.ink h.onk j.unk th.ing w.ing b.r.ing", silly:"z.ank v.ung j.ing f.onk k.ang n.ink"},
  vce:  {label:"Magic e (cake, bike)", real:"c.a.k._e b.i.k._e h.o.p._e c.u.b._e k.i.t._e n.o.s._e g.a.m._e r.o.p._e m.u.l._e sh.a.p._e p.i.n._e s.m.i.l._e t.u.b._e s.t.o.n._e s.n.a.k._e", silly:"z.a.k._e v.o.p._e b.i.m._e t.a.d._e n.u.l._e f.o.t._e s.l.o.b._e"},
  team: {label:"Vowel teams (rain, feet, boat)", real:"r.ai.n p.l.ay f.ee.t s.ea.t b.oa.t s.n.ow l.igh.t t.r.ai.n g.r.ee.n d.r.ea.m g.oa.t n.igh.t s.t.ay t.r.ee s.oa.p b.ea.ch", silly:"f.ee.p z.oa.t b.r.ai.m v.ay t.ea.b n.oa.f"},
  r:    {label:"Bossy r (car, bird, fork)", real:"c.ar f.or.k h.er b.ir.d t.ur.n s.t.ar c.or.n f.er.n g.ir.l h.ur.t sh.ar.k s.t.or.m f.ir.s.t ch.ur.ch p.ar.k", silly:"z.or.p b.l.ir m.ar.f t.ur.p n.er.p v.ar.n"},
  two:  {label:"Two-part words (sunset, napkin)", real:"s.u.n|s.e.t n.a.p|k.i.n r.a.b|b.i.t m.u.f|f.i.n c.a.t|n.i.p h.o.t|d.o.g b.a.s|k.e.t p.i.c|n.i.c t.a.b|l.e.t d.e.n|t.i.s.t u.p|s.e.t", silly:"z.i.p|l.o.b m.u.n|t.e.g f.a.s|c.o.t"},
  end:  {label:"Endings (-s, -ed, -ing)", real:"j.u.m.p+s j.u.m.p+ed r.e.s.t+ing d.i.sh+es p.l.ay+ed c.a.t+s f.i.sh+ing h.e.l.p+ed b.o.x+es m.i.x+ing s.ing+s", silly:""}
};
const MATCH = [
  ["ship","chip","shop"],["cap","cape","cop"],["kit","kite","kin"],["rain","ran","rip"],["feet","fit","fed"],
  ["boat","bat","but"],["hop","hope","hip"],["thin","then","tin"],["star","stir","stab"],["jump","dump","lump"],
  ["sing","sang","sting"],["pink","pick","pin"],["storm","stem","stop"],["chick","check","chin"],["night","nut","not"],
  ["tub","tube","tug"],["pet","pat","pit"],["bike","bake","bite"],["mop","map","mope"],["cute","cut","cub"],
  ["park","perk","pack"],["coat","cot","cat"],["seat","set","sat"],["light","lit","lot"],["bird","bid","bud"],
  ["shark","sharp","shack"],["clap","clip","flap"],["trip","drip","trap"],["snake","snack","sneak"],["plane","plan","plant"],
  ["sheep","shed","sleep"],["time","tame","dime"]
];
/* b or d (v2, Oct 9 2026): the tested letter is never the first one, so it sits in the middle or at the end;
   some words hold both letters (bird, bedtime, ladybug) so she can't just copy the other one. */
const BD_WORDS = ("robot robin cabin habit tablet zebra number lobster goblin umbrella problem crab scrub club crib knob grab web tube cube tuba " +
  "rainbow football basketball hamburger alphabet spider window under wonder garden pedal medal model salad lizard wizard candle cradle " +
  "panda sandal pond wand sword cloud friend glad goldfish sidewalk bird bread band bend beard blind board badge bedtime sandbox ladybug birthday blackbird").split(" ");
const BD_LETTERS = ["b","d","p","q","h"];
const BD_SPOT = "Is it spelled right?";
const VOCAB = [
  ["enormous","Really, really big.","The whale was enormous.","Which one is enormous?","an elephant","a ladybug"],
  ["curious","Wanting to know or find out about something.","The curious kitten sniffed the box.","Who is being curious?","someone asking lots of questions","someone fast asleep"],
  ["fragile","Easy to break.","Be gentle, the glass is fragile.","Which one is fragile?","an egg","a rock"],
  ["drowsy","Sleepy.","After the big lunch, I felt drowsy.","When might you feel drowsy?","at bedtime","at a dance party"],
  ["cautious","Careful, trying to stay safe.","The cautious cat stepped slowly onto the ice.","Who is being cautious?","someone looking both ways","someone running into the street"],
  ["peculiar","Strange or unusual.","A dog wearing sunglasses is peculiar.","Which one is peculiar?","a fish riding a bike","a fish swimming"],
  ["timid","Shy and a little bit scared.","The timid bunny hid behind the bush.","Which one is timid?","a bunny hiding","a lion roaring"],
  ["soggy","Wet and squishy.","My cereal got soggy in the milk.","Which one is soggy?","cereal left in milk","a dry cracker"],
  ["dazzling","So bright and shiny it's amazing.","The fireworks were dazzling.","Which one is dazzling?","fireworks at night","a mud puddle"],
  ["exhausted","So tired you can barely move.","After the long hike, we were exhausted.","When might you be exhausted?","after running all day","right after a nap"],
  ["ancient","Very, very old.","The museum had ancient dinosaur bones.","Which one is ancient?","dinosaur bones","a brand-new toy"],
  ["nimble","Quick and light when you move.","The nimble squirrel jumped from branch to branch.","Which animal is nimble?","a jumping squirrel","a sleepy turtle"],
  ["furious","Very, very angry.","The king was furious when his crown went missing.","Who might feel furious?","someone whose tower got knocked down on purpose","someone eating ice cream"],
  ["delicate","Soft and easy to hurt or break.","A butterfly's wings are delicate.","Which one is delicate?","a butterfly's wing","a big brick"],
  ["murky","Dark and cloudy, hard to see through.","We couldn't see the fish in the murky pond.","Which one is murky?","a muddy pond","a glass of clean water"],
  ["ferocious","Wild, fierce and scary.","The ferocious tiger let out a roar.","Which one is ferocious?","a growling tiger","a sleeping puppy"],
  ["generous","Happy to share and give.","It was generous of you to share your snack.","Who is being generous?","someone sharing a snack","someone hiding all the toys"],
  ["astonished","Very, very surprised.","I was astonished to see a rainbow at night.","When would you be astonished?","an elephant in your kitchen","your toothbrush in the bathroom"],
  ["companion","A friend who spends time with you.","My dog is my best companion.","Which one is a companion?","a friend who plays with you","a lamp"],
  ["stubborn","Not wanting to change your mind.","The stubborn mule would not move.","Who is being stubborn?","a mule that won't move","a friend who says okay, let's try it"],
  ["habitat","The place where an animal lives.","The ocean is a fish's habitat.","What is a fish's habitat?","water","a desert"],
  ["predict","To guess what will happen next.","I predict it will rain tomorrow.","Which one is a prediction?","I think it will snow tomorrow","I had eggs for breakfast"],
  ["disguise","Clothes or a costume that hide who you are.","The spy wore a disguise.","Which one is a disguise?","a fake mustache and glasses","your pajamas"],
  ["scurry","To move fast with little steps.","The mouse scurried under the couch.","What scurries?","a mouse","a mountain"],
  ["frigid","Freezing cold.","The water at the North Pole is frigid.","Which one is frigid?","an icy lake","a warm bath"],
  ["reluctant","Not wanting to do something.","He was reluctant to jump into the cold pool.","Who is reluctant?","someone slowly getting into a cold pool","someone racing to the ice cream truck"],
  ["plump","Round and a little bit fat.","The plump blueberries were ready to eat.","Which one is plump?","a juicy blueberry","a skinny stick"],
  ["marvelous","Wonderful, really great.","We had a marvelous day at the beach.","Which one is marvelous?","a rainbow over the park","a stubbed toe"],
  ["clumsy","Often bumping into or dropping things.","The clumsy giant knocked over the fence.","Who is clumsy?","someone who trips over their own feet","a dancer spinning perfectly"],
  ["sturdy","Strong and hard to break.","We built the fort with sturdy boxes.","Which one is sturdy?","a wooden table","a paper cup"],
  ["vanish","To disappear all of a sudden.","The bubble popped and vanished.","What can vanish?","a soap bubble","a mountain"],
  ["bellow","To shout in a big, deep voice.","The giant bellowed across the valley.","Who might bellow?","a giant calling across a mountain","a mouse whispering"],
  ["trudge","To walk slowly with heavy steps.","We trudged home through the deep snow.","When might you trudge?","walking through deep snow","skipping to the playground"],
  ["hesitate","To stop for a moment because you're not sure.","She hesitated before jumping off the diving board.","When might you hesitate?","before jumping off the high dive","when eating your favorite dessert"],
  ["mischievous","Likes to cause trouble in a playful way.","The mischievous puppy hid my socks.","Who is mischievous?","a puppy that hides your socks","a sleeping baby"],
  ["gleeful","Full of happy joy.","The kids were gleeful on the first day of summer.","Who is gleeful?","a kid on the first day of summer","someone who lost their balloon"],
  ["serene","Calm and peaceful.","The lake was serene at sunset.","Which one is serene?","a quiet lake at sunset","a noisy fire truck"],
  ["rummage","To dig around looking for something.","I rummaged in the toy box for my ball.","When might you rummage?","looking for a toy in a messy box","sitting very still"],
  ["investigate","To look closely to find out what happened.","The detective investigated the missing cookies.","Who investigates?","a detective looking for clues","someone taking a nap"],
  ["weary","Very tired.","The weary hiker sat down on a rock.","Who is weary?","a hiker at the end of a long trail","a puppy that just woke up"]
];

