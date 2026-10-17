// One-time: split reading-quest/reading-trail.html (the single-file artifact) into src/styles.css and ordered
// classic-script parts under src/js/. build.mjs joins the parts back in order, so behaviour is identical.
// Run: node scripts/split.mjs ../reading-quest/reading-trail.html
import fs from 'node:fs';
import path from 'node:path';
const src = fs.readFileSync(process.argv[2], 'utf8').replace(/\r\n/g, '\n');
const css = src.slice(src.indexOf('<style>\n') + 8, src.indexOf('</style>'));
const js = src.slice(src.indexOf('<script>\n') + 9, src.lastIndexOf('</script>'));
const NAMES = {
  'reading content': 'content/reading.js', 'the quest': 'content/quest.js', 'session types': 'content/types.js',
  'word magic': 'content/words.js', 'number runes': 'content/math.js', "wizard's lessons": 'content/world.js',
  'challenge questions': 'content/challenges.js', 'sound detective': 'content/sounds.js', 'word wizardry': 'content/wizardry.js',
  'stretch phonics': 'content/stretch-phonics.js', 'story questions': 'content/chapter-questions.js', 'story scrolls': 'content/passages.js',
  'number runes v2': 'content/math-strands.js', 'number runes v2: item makers': 'core/items-math.js',
  'sound detective and word wizardry items': 'core/items-words.js', 'story scrolls: picking': 'core/items-scrolls.js',
  'skill map': 'core/skillmap.js', 'focus areas': 'core/focus.js', 'rewards': 'content/rewards.js', 'story chapters': 'content/chapters.js',
  'state': 'core/state.js', 'helpers': 'core/schedule.js', 'speech': 'core/audio.js', 'session building': 'core/session.js',
  'views': 'views/base.js', 'battle persistence': 'views/screens.js', 'grown-up area': 'views/grownups.js', 'flow': 'core/flow.js'
};
const lines = js.split('\n'), parts = [{ file: 'core/preamble.js', lines: [] }];
for (const l of lines) {
  const m = l.match(/^\/\* -{8,} (.+?)(?: -{4,}.*)?$/);
  if (m) {
    const title = m[1].replace(/\s*\(.*$/, '').trim();
    const key = Object.keys(NAMES).sort((a, b) => b.length - a.length).find(k => title.toLowerCase().startsWith(k));
    if (!key) throw new Error('no file for banner: ' + title);
    parts.push({ file: NAMES[key], lines: [] });
  }
  parts[parts.length - 1].lines.push(l);
}
const out = path.resolve('src/js'), order = [];
for (const p of parts) {
  const f = path.join(out, p.file); fs.mkdirSync(path.dirname(f), { recursive: true });
  if (order.includes(p.file)) throw new Error('duplicate part ' + p.file);
  fs.writeFileSync(f, p.lines.join('\n') + '\n'); order.push(p.file);
}
fs.writeFileSync('src/js/order.json', JSON.stringify(order, null, 1) + '\n');
fs.writeFileSync('src/styles.css', css);
const joined = order.map(f => fs.readFileSync(path.join(out, f), 'utf8')).join('');
console.log(parts.length, 'parts;', joined === js + '\n' ? 'join check: identical to the original script' : 'JOIN MISMATCH');
