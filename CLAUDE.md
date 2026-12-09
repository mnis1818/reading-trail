# Reading Trail: notes for Claude

A nightly 5–8 minute reading and math quest for a first grader. It's an installable, offline web app.
- **Live:** https://mnis1818.github.io/reading-trail/
- **Deploys:** GitHub Pages rebuilds and redeploys on every push to `main`. Her phone runs that live version.

**Read first:**
1. `HANDOVER.md`: what was built and why, the state schema, her latest data, the review fixes, open ideas.
2. `README.md`.
3. The original handover, which has the family context and the design rules. It is private and **not** in this repo:
   `../reading-quest/HANDOVER.md`, in a sibling folder next to this one. Ask the parent for it if it's missing.

## Setting up on a new PC

1. **Install.** Node 20+, then `npm install` and `npx playwright install chromium webkit`.
2. **Audio.** Run `npm run audio`. It turns the committed voice packs (`audio-src/audio-*.json`) into
   `public/audio/*.mp3` plus a manifest. Do this before building or testing; `public/audio` is git-ignored.
3. **Her progress.** Put her export at `data/progress-export.json`. The tests read it.
   - `data/` is git-ignored on purpose.
   - Get the file from Grown-ups → Settings → Export progress on her device, or from the parent's private copy.
4. **Test.** Run `npm test`. It must pass. It runs:
   - the content check;
   - two full playthroughs (her save and a fresh install);
   - offline in Chromium and WebKit;
   - sync, backup, resume (Chromium and WebKit), app updates, and the Android checks.
5. **Recording voice lines.** Only needed when spoken text changes.
   - **Python:** a 3.12 virtualenv at `../reading-quest/.venv` with
     `pip install kokoro-onnx soundfile imageio-ffmpeg "misaki[en]"`. Add `faster-whisper` for the
     intelligibility check (`audio-tools/asr_report.py`).
   - **Voice model:** the Kokoro model (~350 MB) downloads itself into `../reading-quest/tools/voices` on the first
     run. Set `KOKORO_DIR` to put it elsewhere.
   - **Record:** `npm run build && npm run record`, then `npm run build`. Unchanged clips are reused; only new or
     changed lines are synthesized.
6. **Chess content.** After editing `content/chess.js`, run `node scripts/chess-solve.mjs`. It verifies every
   position with chess.js and a small search and regenerates `content/chess-solutions.js`; it fails on a broken puzzle.
7. **New emoji in content.** Run `node scripts/fetch-art.mjs`. It needs `art/openmoji.json`, which is git-ignored.
   Download it from https://raw.githubusercontent.com/hfg-gmuend/openmoji/master/data/openmoji.json

On Windows, Node may be a portable install. Put its folder on PATH first.

## House rules

- **Code layout.** Source is classic scripts in `src/js/**`. They are concatenated, in the order listed in
  `src/js/order.json`, into one global scope (`dist/app.js`). Add every new file to `order.json`.
- **Spoken text.** Every string passed to `speak()` must be listed in `allPhrases()` (`core/audio.js`) or in
  `EXTRA_PHRASES` ([text, pack, voice]), with the same voice id.
  - Character lines are `V(voice, text)`.
  - Unlisted lines are silent on Android.
  - `npm test` fails on unlisted lines and on phone-voice fallbacks.
- **Scoring.** `judge()` scores an item's first attempt exactly once.
- **Saved state.** Never reset or reshape saved state without a migration in `merge()` (`core/state.js`).
  - Guard one-time migrations with the old version (`(o.v||0) < N`), so re-merging synced state is safe.
  - Progress syncs between devices, and the newer `updatedAt` wins. So never call `save()` just for a view-only
    flag; keep those per device in localStorage.
- **Content.**
  - `o[0]` is the right answer.
  - Stats keys (`e:`, `m:`, `vw:`, `pa:`, `q:`, `l:`/`l:j`…) must stay unique and stable. Renaming one orphans her
    history.
  - `tests/content_test.mjs` checks these.
- **Kids' UI.**
  - Kid-read text uses Andika.
  - Phone-first at 390px wide, with light and dark tokens; respect `prefers-reduced-motion`.
  - Every night ends in a win, with mild peril only.
- **Public repo.** No family names and no progress data. Write "the child" and "the parent"; `data/` stays
  git-ignored. Check before committing.
- **Before pushing to `main`.** Run `npm test`. A push redeploys the app she uses.

## Where things are

| Area | Files |
|---|---|
| Quests and story | `content/quest.js` and `content/chapters.js` (book 1); `content/quest2.js` (book 2); `core/quests.js` (engine) |
| Learning content | `content/*.js`; adventure 2 additions in `content/deep-content.js` |
| Building a night, variety | `core/session.js`, `core/schedule.js` (`weightOf`, `pickWeighted`), `core/items-*.js` |
| Scoring and end of night | `core/flow.js` (`judge`, `next`, `finish`) |
| Forge, quest board, boss, party powers | `core/rpg.js`, `content/rewards.js`, `views/dolls.js` |
| Choosing the night, openers and closers, Big Ideas | `core/bookends.js`, `content/big-ideas.js` |
| Chess Academy | `content/chess.js` (edit), `content/chess-solutions.js` (generated by `node scripts/chess-solve.mjs`), `core/chessboard.js`, `vendor/chess.js` |
| Word clicker on timed reads | `core/clicker.js`, `core/items-scrolls.js` (`passageHTML`), `core/minute.js` |
| Screens and styles | `views/screens.js`, `views/grownups.js`; `src/styles.css`, `src/adventure2.css` |
| Voice | `core/audio.js`, `audio-tools/gen_audio.py` (voices per character), `scripts/convert-audio.mjs` |
| Tests | `tests/` (`npm test`); `tests/_dolls.mjs` renders every hero and Sir Prickles stage for a visual check |
