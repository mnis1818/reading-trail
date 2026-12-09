// Checks every chess position in src/js/content/chess.js with chess.js and a small search, and writes the accepted
// answers to src/js/content/chess-solutions.js (CHESS_SOL). Rerun after editing chess.js:
//   node scripts/chess-solve.mjs
// Fails (exit 1) if a puzzle is broken: illegal position, no mate where one is promised, a mate in 1 hiding in a
// "mate in 2", an intended move that isn't among the best moves, a "win" that doesn't actually win material, etc.
import fs from 'node:fs';
import { Chess } from 'chess.js';
const src = fs.readFileSync('src/js/content/chess.js', 'utf8');
const { CHESS_PUZZLES, CHESS_OPENINGS, CHESS_Q } = new Function(src + '; return {CHESS_PUZZLES, CHESS_OPENINGS, CHESS_Q};')();
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const uci = m => m.from + m.to + (m.promotion || '');
const errors = [], out = {};
const fail = (id, msg) => errors.push(`${id}: ${msg}`);

function position(p) {
  const g = new Chess(p.fen || undefined);
  if (p.moves) for (const san of p.moves.split(/\s+/).filter(Boolean)) if (!g.move(san)) throw new Error('illegal move ' + san);
  return g;
}
function material(g, side) {
  let s = 0;
  for (const row of g.board()) for (const sq of row) if (sq) s += (sq.color === side ? 1 : -1) * VAL[sq.type];
  return s;
}
const MATE = 1000;
function quiesce(g, alpha, beta, side, d) {
  const stand = material(g, g.turn());
  if (d === 0) return stand;
  if (stand >= beta) return stand;
  if (stand > alpha) alpha = stand;
  for (const m of g.moves({ verbose: true }).filter(m => m.captured || m.promotion)) {
    g.move(m); const s = -quiesce(g, -beta, -alpha, side, d - 1); g.undo();
    if (s >= beta) return s;
    if (s > alpha) alpha = s;
  }
  return alpha;
}
function negamax(g, depth, alpha, beta, ply) {
  if (g.isCheckmate()) return -MATE + ply;
  if (g.isStalemate() || g.isInsufficientMaterial()) return 0;
  if (depth === 0) return quiesce(g, alpha, beta, g.turn(), 4);
  let best = -Infinity;
  const moves = g.moves({ verbose: true }).sort((a, b) => (b.captured ? VAL[b.captured] : 0) - (a.captured ? VAL[a.captured] : 0));
  for (const m of moves) {
    g.move(m); const s = -negamax(g, depth - 1, -beta, -alpha, ply + 1); g.undo();
    if (s > best) best = s;
    if (s > alpha) alpha = s;
    if (alpha >= beta) break;
  }
  return best;
}
const mates = g => g.moves({ verbose: true }).filter(m => { g.move(m); const x = g.isCheckmate(); g.undo(); return x; });

for (const p of CHESS_PUZZLES) {
  let g;
  try { g = position(p); } catch (e) { fail(p.id, e.message); continue; }
  const fen = g.fen(), side = g.turn();
  if (g.isGameOver()) { fail(p.id, 'game already over'); continue; }
  const rec = { fen, side };
  if (p.kind === 'mate1') {
    const acc = mates(g).map(uci);
    if (!acc.length) fail(p.id, 'no mate in 1');
    rec.acc = acc;
  } else if (p.kind === 'mate2') {
    if (mates(g).length) fail(p.id, 'has a mate in 1, so it is not a mate in 2');
    rec.acc = []; rec.reply = {};
    for (const m of g.moves({ verbose: true })) {
      g.move(m);
      const replies = g.moves({ verbose: true });
      let forced = replies.length > 0, hardest = null, fewest = Infinity;
      for (const r of replies) {
        g.move(r); const n = mates(g).length; g.undo();
        if (!n) { forced = false; break; }
        if (n < fewest) { fewest = n; hardest = r; }
      }
      g.undo();
      if (forced) { rec.acc.push(uci(m)); rec.reply[uci(m)] = uci(hardest); }
    }
    if (!rec.acc.length) fail(p.id, 'no forced mate in 2');
  } else if (p.kind === 'win' || p.kind === 'defend') {
    const base = material(g, side), scored = [];
    for (const m of g.moves({ verbose: true })) { g.move(m); scored.push([m, -negamax(g, 2, -Infinity, Infinity, 1)]); g.undo(); }
    const best = Math.max(...scored.map(x => x[1]));
    if (p.kind === 'win') {
      rec.acc = scored.filter(x => x[1] >= best - 0.5).map(x => uci(x[0]));
      const want = (p.sol || []).map(s => { const m = new Chess(fen).move(s); return m ? uci(m) : null; });
      if (want.some(w => !w)) fail(p.id, 'intended move is illegal: ' + p.sol.join(','));
      else if (!want.every(w => rec.acc.includes(w))) fail(p.id, `intended ${p.sol} not among the best (${rec.acc.join(',')})`);
      if (best - base < 0.9) fail(p.id, `doesn't win material (best ${best}, now ${base})`);
      if (p.strict && !errors.length) rec.acc = want;   // the lesson is this exact move (e.g. promote now, not later)
    } else {
      rec.acc = scored.filter(x => x[1] >= base - 0.5).map(x => uci(x[0]));
      if (!rec.acc.length) fail(p.id, 'no move holds');
      if (rec.acc.length === scored.length) fail(p.id, 'every move holds, so there is nothing to defend');
    }
  } else fail(p.id, 'unknown kind ' + p.kind);
  out['p:' + p.id] = rec;
}
for (const o of CHESS_OPENINGS) {
  let g;
  try { g = position(o); } catch (e) { fail(o.id, e.message); continue; }
  const fen = g.fen(), acc = [];
  for (const s of o.sol) {
    const t = new Chess(fen), m = t.move(s);
    if (!m) { fail(o.id, 'book move is illegal: ' + s); continue; }
    if (o.id === 'stopscholar' && mates(t).length) fail(o.id, s + ' does not stop the mate');
    acc.push(uci(m));
  }
  const words = o.moves.split(/\s+/).filter(Boolean);
  const line = words.map((w, i) => (i % 2 === 0 ? (i / 2 + 1) + '.' : '') + w).join(' ');
  out['o:' + o.id] = { fen, side: g.turn(), acc, line };
}
const ids = new Set();
for (const q of CHESS_Q) {
  if (ids.has(q.id)) fail(q.id, 'duplicate id'); ids.add(q.id);
  if (q.o.length !== 3 || new Set(q.o).size !== 3) fail(q.id, 'needs 3 different options');
}
if (errors.length) { console.error('CHESS CONTENT PROBLEMS:\n  ' + errors.join('\n  ')); process.exit(1); }
fs.writeFileSync('src/js/content/chess-solutions.js', '/* ---------------- chess solutions (generated by scripts/chess-solve.mjs; do not edit) ----------------\n' +
  '   key -> {fen, side, acc: accepted moves (UCI), reply: computer answer for mate-in-2 first moves, line: opening moves}. */\nconst CHESS_SOL = ' + JSON.stringify(out) + ';\n');
const n = Object.values(out);
console.log(`${CHESS_PUZZLES.length} puzzles, ${CHESS_OPENINGS.length} openings, ${CHESS_Q.length} questions: all good`);
for (const [k, v] of Object.entries(out)) console.log(k.padEnd(18), (v.side === 'w' ? 'White' : 'Black').padEnd(6), 'accepts', v.acc.join(' '));
