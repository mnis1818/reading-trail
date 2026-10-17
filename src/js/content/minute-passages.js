/* ---------------- one-minute reads (Acadience-style oral reading fluency check) ----------------
   Longer decodable passages (about 150–190 words) so she doesn't finish inside the minute. Levels match the
   Story Scrolls levels: 1 short vowels/digraphs/blends/glued + trick words, 2 adds magic e, vowel teams and
   endings, 3 adds bossy r, two-part words and some stretch words. Plain text; no audio needed. */
const MINUTE_PASSAGES = [
  {id:"pip", lvl:1, title:"Pip the Bug", e:"🐞", s:[
    "Sir Prickles had a pet bug.","The bug was red with six black spots.","Its name was Pip.","Pip sat on a big log in the sun.",
    "One day, Pip was not on the log.","Sir Prickles ran to the pond.","He did not spot Pip.","He ran to the hill.","No Pip!",
    "He ran to the den, and then to the shed.","Still no Pip.","Sir Prickles sat on a rock.","He was sad.",
    "Then he felt a tap on his back.","Tap, tap, tap!","It was Pip!","Pip had a big, wet frog with him.","The frog had a red hat.",
    "“This is Bop,” said Pip.","“Bop is my best pal.”","Sir Prickles had a big grin.","“Bop can be my pal as well,” he said.",
    "The pals sat on the log in the hot sun.","They had fun, and they had a snack of nuts and figs.","Then Bop got up on the log and did a jig.",
    "Pip and Sir Prickles did a jig with him.","It was the best day!"]},
  {id:"dig", lvl:1, title:"The Big Dig", e:"⛏️", s:[
    "Gimble had a big job.","He had to dig a pit on the hill.","Dig, dig, dig!","Gimble dug and dug.","Then his pick hit a big rock.",
    "Clang!","Gimble did not quit.","He got a long stick and a rope.","He set the stick next to the rock.","Then he hit the stick with his fist.",
    "Bump!","The rock sat still.","Gimble got hot and red.","Then Turnip ran up the hill.","“I can help!” said Turnip.",
    "Gimble put the rope on the rock, and Turnip held the end of the rope.","“Tug!” said Gimble.","Turnip gave a big tug.",
    "The rock slid up and fell on the grass.","“We did it!” said Gimble.","“You are a big help.”","The two pals sat on the grass.",
    "Gimble had a snack and Turnip had a nap.","Then Gimble got his pick and dug the rest of the pit.","Dig, dig, dig!",
    "At the end of the day, the pit was done.","Gimble and Turnip went back to camp, and they slept well."]},
  {id:"kite", lvl:2, title:"The Kite Contest", e:"🪁", s:[
    "It was a day with lots of wind.","Sir Prickles and Ember wanted to fly kites.","Sir Prickles had a green kite with a long tail.",
    "Ember had a red kite shaped like a flame.","“Let's see which kite can go up high,” said Ember.","They ran up the hill and let the kites go.",
    "The wind lifted the kites up, up, up!","Ember's kite went way up high.","Then a gust of wind came.","Sir Prickles' kite dipped and spun.",
    "It got stuck in a tree!","Sir Prickles felt sad.","“I will help,” said Ember.","She flapped her wings and rose up to the tree.",
    "She got the kite and gave it back.","Then they played with both kites until the sun set.","“Thank you, Ember,” said Sir Prickles.",
    "“You are a real pal.”","They raced home to have hot tea and cake.","Ember ate three slices of cake.",
    "Sir Prickles ate a peach and a plum.","Then they made plans to fly kites again the next day."]},
  {id:"lost", lvl:2, title:"Turnip Gets Lost", e:"🐴", s:[
    "Turnip the pony liked to eat green leaves.","One day he saw a tree with sweet, green leaves at the end of the trail.","He ate and ate.",
    "When he lifted his nose, he could not see the camp.","Turnip was lost!","The sun was going down, and the trees made long shapes on the trail.",
    "Turnip felt a chill.","Then he had an idea.","He sniffed the air.","He could smell smoke from the campfire!",
    "He went the way the smell came from.","Step by step, he trotted on the trail.","At last, he saw a glow.","It was the campfire!",
    "Sir Prickles and Gimble were waiting for him.","“We missed you!” said Sir Prickles, and he gave Turnip a big hug.",
    "Turnip was so glad to be home.","Gimble gave him a pail of cool water and a sweet carrot.","That night, he slept by the fire.",
    "He dreamed of sweet green leaves and soft hay.","The next day, he stayed close to the camp."]},
  {id:"roar", lvl:3, title:"Ember's Lost Roar", e:"🐲", s:[
    "Ember the baby dragon woke up one morning and tried to roar.","But instead of a big ROAR, only a tiny squeak came out.","Squeak!",
    "Ember was upset.","“A dragon without a roar is not a real dragon,” she sobbed.","Her friends wanted to help.",
    "Sir Prickles brought warm honey for her throat.","Gimble made her a cup of mint tea.","Skywing told her to rest her voice for the whole day.",
    "So Ember sat quietly under an oak tree.","She did not try to roar, not even once.","She watched the birds and listened to the brook.",
    "In the afternoon, a tiny lost rabbit hopped up to her.","It was shivering and scared.","Ember curled her warm tail around the rabbit to keep it safe.",
    "When the rabbit's mother came looking for it, she thanked Ember with a happy hop.","That night, Ember took a deep breath.","ROAR!",
    "Her roar was back, and it was louder than ever.","“Maybe,” said Sir Prickles, “being kind is the best kind of strong.”"]},
  {id:"owls", lvl:3, title:"All About Owls", e:"🦉", s:[
    "Owls are birds that hunt at night.","Animals that are awake at night are called nocturnal.","An owl has big eyes that help it see in the dark.",
    "Its eyes cannot move from side to side, so an owl turns its whole head to look around.","Owls also have amazing hearing.",
    "Their ears can hear a mouse moving under leaves or snow.","Owls have soft feathers on their wings.",
    "These feathers help them fly without making a sound, so their prey does not hear them coming.","Most owls eat mice, bugs, and other small animals.",
    "They swallow small food whole.","Later, they cough up a little ball of bones and fur called a pellet.","Scientists study pellets to learn what owls eat.",
    "There are many kinds of owls.","The tiny elf owl is as small as a sparrow.","The great horned owl is big and strong.",
    "Next time you hear a hoot at night, you might be hearing an owl!"]}
];
