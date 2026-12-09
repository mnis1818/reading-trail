/* ---------------- Chess Academy: board cards, chess questions, the chess night (Dec 2026) ----------------
   A "board" card shows a position (CHESS_SOL[cid].fen). She taps a piece, then a square; chess.js (vendor/chess.js)
   checks the move is legal. A move counts as right when:
   - mate1: it gives checkmate (any mate counts);
   - mate2: the first move is a forcing one (CHESS_SOL acc). The computer answers, then her second move must mate;
   - win / defend / openings: it's one of the accepted moves the solver found (CHESS_SOL acc, UCI).
   A wrong move shows briefly, then the position resets so she can try again. judge() scores the first attempt
   only. Honey cakes, Sir Prickles' rescue and sniff (shows which piece to move) all work on board cards.
   Stats keys: ch:p:<puzzle>, ch:o:<opening>, ch:q:<question> (skill map domain "chess"). */
const CHESS_THEME = {mate1:"Checkmate in 1", mate2:"Checkmate in 2", win:"Tactics", defend:"Defense"};
Object.assign(LINES, {chessMate:"Checkmate!", chessGood:"Great move!", chessBook:"That's the book move!", chessTry:"Not quite. Try again!",
  chessYourMove:"Your move. Finish it!"});
EXTRA_PHRASES.push(...["chessMate","chessGood","chessBook","chessTry","chessYourMove"].map(k => [LINES[k], 1, "n"]));
Object.assign(ROUNDS, {
  tactics:{title:"Tactics", mode:"own", kid:"Find the best move! Tap a piece, then tap where it goes.", say:"Tactics! Tap a piece, then tap where it goes.",
    grown:"Board puzzles checked by a chess engine: checkmates, forks, pins, skewers, discovered attacks, defense, promotion and en passant. Any move that is just as good also counts. A wrong move resets the board so she can try again."},
  opening:{title:"Opening Lore", mode:"own", kid:"Play the famous opening moves!", say:"Opening lore! Play the famous opening moves.",
    grown:"Openings by name and idea: Italian, Ruy Lopez, Scotch, Queen's and King's Gambits, London, English, Sicilian, French, Caro-Kann, Scandinavian, King's Indian and a few traps. She plays the book move on the board, then answers a question."},
  theory:{title:"Chess Wisdom", mode:"together", kid:"Big chess ideas!", say:"Chess wisdom! Let's think about big chess ideas.",
    grown:"Strategy, endgames, rules, notation, piece values and a little chess history. Talk about the idea together after she answers."}
});
TYPES.chess = {name:"Chess Academy", e:"♟️", blurb:"Board puzzles, famous openings and big chess ideas"};
if(!TYPE_ORDER.includes("chess")) TYPE_ORDER.push("chess");
DOMAINS.push({id:"chess", label:"Chess", src:"Tactics, openings, strategy and rules (not part of school testing)", re:/^ch:/});
COACH.chess = "Play a game together and pause on a move: “What is my piece attacking? What is yours?” Solve one puzzle a day, and name the openings you play.";

const chessKeys = kinds => CHESS_PUZZLES.filter(p => kinds.includes(p.kind)).map(p => "p:" + p.id);
function chessBoardItem(cid){
  const S = CHESS_SOL[cid], id = cid.slice(2), isO = cid[0]==="o";
  const src = isO ? CHESS_OPENINGS.find(o => o.id===id) : CHESS_PUZZLES.find(p => p.id===id);
  const who = S.side==="w" ? "White" : "Black";
  const prompt = isO ? src.prompt : src.kind==="mate1" ? `${who} to move. Find checkmate in one!` : src.kind==="mate2" ? `${who} to move. Find checkmate in two moves!` : (src.prompt || `${who} to move.`);
  return {type:"board", key:"ch:" + cid, cid, goal: isO ? "book" : src.kind, fen:S.fen, flip:S.side==="b", say:prompt, prompt,
    theme: isO ? "Opening" : CHESS_THEME[src.kind], ex:src.ex, line: isO ? (S.line || "Starting position") : null, step:0, sel:null, last:null, hint:null};
}
const chessTacticItems = n => pickWeighted(chessKeys(["mate1","win","defend"]), n, k => "ch:" + k).map(chessBoardItem);
const chessMate2Item = () => { const k = pickWeighted(chessKeys(["mate2"]), 1, k => "ch:" + k)[0]; return k ? chessBoardItem(k) : null; };
const chessOpeningItems = n => pickWeighted(CHESS_OPENINGS.map(o => "o:" + o.id), n, k => "ch:" + k).map(chessBoardItem);
function chessQItem(q){
  const opts = shuffle(q.o.map((t, j) => ({t, correct:j===0})));
  return {type:"choice", key:"ch:q:" + q.id, text:true, say:[q.sq || q.q, ...(q.sayOpts===false ? [] : opts.map(o => o.t))], fallback:q.sq || q.q,
    display:`<span class="tag" style="background:var(--accent-soft);color:var(--accent)">♟️ ${esc(q.k)}</span><div class="lessonq">${esc(q.q)}</div>`,
    options:opts.map(o => ({html:esc(o.t), correct:o.correct, t:o.t}))};
}
const chessQItems = (n, cats) => pickWeighted(CHESS_Q.filter(q => !cats || cats.includes(q.k)), n, q => "ch:q:" + q.id).map(chessQItem);
const CHESS_THEORY = ["Tactics","Strategy","Values","Rules","Notation","Endgames","History"];
/* Spoken lines: every question (and its options unless sayOpts is false) and every board prompt. */
CHESS_Q.forEach(q => { EXTRA_PHRASES.push([q.sq || q.q, 2, "n"]); if(q.sayOpts!==false) q.o.forEach(o => EXTRA_PHRASES.push([o, 2, "n"])); });
Object.keys(CHESS_SOL).forEach(cid => EXTRA_PHRASES.push([chessBoardItem(cid).say, 2, "n"]));

/* ---- the board ---- */
const CHESS_GLYPH = {k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟"};
const uciOf = m => m.from + m.to + (m.promotion || "");
function boardSVG(it){
  const g = new ChessLib.Chess(it.fen), files = "abcdefgh", Z = 40;
  const targets = it.sel ? g.moves({square:it.sel, verbose:true}) : [];
  let kingSq = null;
  if(g.inCheck()) g.board().forEach(row => row.forEach(p => { if(p && p.type==="k" && p.color===g.turn()) kingSq = p.square; }));
  let out = "";
  for(let r=0;r<8;r++) for(let c=0;c<8;c++){
    const f = it.flip ? 7-c : c, rank = it.flip ? r+1 : 8-r, sq = files[f] + rank, x = c*Z, y = r*Z, light = (f + rank) % 2 === 0;
    let s = `<rect x="${x}" y="${y}" width="${Z}" height="${Z}" fill="${light ? "#EED8B0" : "#B58863"}"/>`;
    if(it.last && it.last.includes(sq)) s += `<rect x="${x}" y="${y}" width="${Z}" height="${Z}" fill="rgba(240,200,60,.45)"/>`;
    if(sq===it.sel) s += `<rect x="${x}" y="${y}" width="${Z}" height="${Z}" fill="rgba(46,125,79,.5)"/>`;
    if(sq===kingSq) s += `<rect x="${x}" y="${y}" width="${Z}" height="${Z}" fill="rgba(200,40,30,.45)"/>`;
    if(sq===it.hint) s += `<rect x="${x+2}" y="${y+2}" width="${Z-4}" height="${Z-4}" fill="none" stroke="#F0C24B" stroke-width="4" class="hintsq"/>`;
    if(c===0) s += `<text x="${x+3}" y="${y+10}" class="coord ${light ? "dk" : "lt"}">${rank}</text>`;
    if(r===7) s += `<text x="${x+Z-8}" y="${y+Z-3}" class="coord ${light ? "dk" : "lt"}">${files[f]}</text>`;
    const p = g.get(sq);
    if(p) s += `<text x="${x+Z/2}" y="${y+32}" text-anchor="middle" class="pc ${p.color}">${CHESS_GLYPH[p.type]}</text>`;
    const t = targets.find(m => m.to===sq);
    if(t) s += t.captured ? `<circle cx="${x+Z/2}" cy="${y+Z/2}" r="17" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="4"/>` : `<circle cx="${x+Z/2}" cy="${y+Z/2}" r="6" fill="rgba(0,0,0,.3)"/>`;
    out += `<g data-a="sq" data-s="${sq}">${s}</g>`;
  }
  return `<svg viewBox="0 0 ${8*Z} ${8*Z}" class="board" role="img" aria-label="Chess board">${out}</svg>`;
}
CARD_RENDERERS.board = it => {
  const tag = it.challenge ? `<span class="tag challenge">✦ Challenge!</span>` : `<span class="tag" style="background:var(--accent-soft);color:var(--accent)">♟️ ${esc(it.theme)}</span>`;
  const status = it.done && !it.rescuing ? `<div class="chessok pop">${esc(it.okText || "")}</div>${it.ex ? `<div class="chessex">${esc(it.ex)}</div>` : ""}`
    : `<div class="muted" style="font-size:14px">${it.busy ? "…" : `You are ${it.flip ? "Black" : "White"}. Tap a piece, then tap where it goes.`}</div>`;
  const body = `${tag}<div class="chessq">${esc(it.prompt)}</div>${it.line ? `<div class="chessline">${esc(it.line)}</div>` : ""}
    <div class="boardwrap">${boardSVG(it)}</div>${status}<button class="hear sm" data-a="hear" aria-label="Hear it">${SPEAKER}</button>`;
  const foot = it.done && !it.rescuing ? `<button class="btn primary big block" data-a="next">Next</button>` : "";
  return {body, foot};
};
CARD_ENTER.board = (it, q) => {
  it.sel = null; it.busy = false;
  // closed while the computer was answering (or while a wrong move was showing): start the puzzle over
  if(!it.done && (it.step===1 && !it.stepFen || it.fen!==(it.step===1 ? it.stepFen : CHESS_SOL[it.cid].fen))){ it.step = 0; it.stepFen = null; it.fen = CHESS_SOL[it.cid].fen; it.last = null; }
  if(it.challenge && !it.announced){ it.announced = true; sfx("challenge"); speak([vary("challenge"), it.say], q); return; }
  speak(it.say, q);
};
function boardAccepts(it, uci){ return (CHESS_SOL[it.cid].acc || []).includes(uci); }
function boardMove(it, from, to){
  const g = new ChessLib.Chess(it.fen), m = g.move({from, to, promotion:"q"});
  if(!m) return;
  const u = uciOf(m); it.sel = null; it.hint = null; it.last = [from, to];
  const ok = it.goal==="mate1" || (it.goal==="mate2" && it.step===1) ? g.isCheckmate() : boardAccepts(it, u);
  if(ok && it.goal==="mate2" && it.step===0){
    it.fen = g.fen(); it.step = 1; it.busy = true; render(); sfx("chime");
    setTimeout(() => {
      if(curItemSafe()!==it) return;
      const g2 = new ChessLib.Chess(it.fen), r = CHESS_SOL[it.cid].reply[u], rm = g2.move({from:r.slice(0,2), to:r.slice(2,4), promotion:r[4]});
      it.fen = g2.fen(); it.stepFen = it.fen; it.last = rm ? [rm.from, rm.to] : null; it.busy = false; render(); speak(LINES.chessYourMove);
    }, 800);
    return;
  }
  if(ok){
    it.fen = g.fen(); it.done = true;
    if(!it.tries) judge(it, "right"); else if(it.cakeLive) cakeStar();
    it.okText = g.isCheckmate() ? "Checkmate! ♛" : it.goal==="book" ? "Book move! 📖" : "Great move! ⭐";
    render(); sfx(g.isCheckmate() ? "gem" : "chime");
    speak(g.isCheckmate() ? LINES.chessMate : it.goal==="book" ? LINES.chessBook : LINES.chessGood);
    return;
  }
  if(!it.tries) judge(it, "miss");
  it.cakeLive = false; it.tries = (it.tries||0) + 1;
  it.fen = g.fen(); it.busy = true; render();
  const card = document.getElementById("card"); if(card) card.classList.add("shake");
  setTimeout(() => {
    if(curItemSafe()!==it) return;
    it.fen = it.step===1 ? it.stepFen : CHESS_SOL[it.cid].fen; it.last = null; it.busy = false; render(); speak(LINES.chessTry);
  }, 900);
}
ACTIONS.sq = b => {
  if(!session || view!=="card") return;
  const it = curItem(); if(!it || it.type!=="board" || it.done || it.rescuing || it.busy) return;
  const s = b.dataset.s, g = new ChessLib.Chess(it.fen), p = g.get(s);
  if(it.sel && it.sel!==s && g.moves({square:it.sel, verbose:true}).some(m => m.to===s)){ boardMove(it, it.sel, s); return; }
  it.sel = p && p.color===g.turn() && it.sel!==s ? s : null;
  render();
};
/* Sniff: light up the piece to move. */
function boardHint(it){
  const g = new ChessLib.Chess(it.fen);
  if(it.goal==="mate1" || (it.goal==="mate2" && it.step===1)){
    const m = g.moves({verbose:true}).find(m => { g.move(m); const x = g.isCheckmate(); g.undo(); return x; });
    return m ? m.from : null;
  }
  const a = (CHESS_SOL[it.cid].acc || [])[0];
  return a ? a.slice(0, 2) : null;
}
