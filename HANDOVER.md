# Reading Trail home-screen app: handover

This is the installable, offline version of the Reading Trail artifact (`../reading-quest`, live at
https://claude.ai/artifact/Wgq2FTMC4cUPGqCmJc2yB4). The artifact keeps working and stays the source of her current
progress until the switch-over. Read `../reading-quest/HANDOVER.md` (local only, not in this repo) for the curriculum, audio pipeline, state schema
and design rules. Everything there still applies here.

## Dec 2026: her choice, a word clicker, Chess Academy, Big Ideas, rotating openers and closers

The parent's requests:
- She picks the night herself. She avoids the timed Story Scrolls, so nights got stuck.
- A clicker on timed reads that lights the word she's on.
- A chess element: puzzles, openings, defenses and theory. She's a solid player for 6.
- Much harder science and social studies: Einstein and relativity, Marie Curie, and world currencies (she collects coins).
- Openers and closers that rotate through more than trick words and math.

**Choose your magic** (`core/bookends.js`, view `choose`):
- "Begin the battle" opens a screen with a card for each enabled kind of night.
- **Bramblewick's pick** (`suggestType()`) is the kind she has gone longest without; focus areas count 1.5×. Picking it
  earns +1 gem (`session.pickGem`, shown and spoken at the chest). That way Story Scrolls still come round without being forced.
- A grown-up's "Next night" setting skips the choice for one night. `settings.choose` (default on) turns choosing off,
  and the old rotation returns.

**Word clicker** (`core/clicker.js`, `settings.pointer`: "word" default, "line" or "off"):
- On Story Scrolls and one-minute reads, the current word is boxed, words already read fade, and the sentence is lightly lit.
- While the timer runs, she taps 👉 Next word (◀ goes back). The light moves without redrawing the card, so the
  timer, the scroll position and the grown-up's miss marks stay put.
- When a one-minute read times out, the clicker position becomes the suggested "last word read".
- `settings.guide` is kept in step for old saves.

**Chess Academy** (new night type `chess`):
- **Files:**
  - `content/chess.js` holds the puzzles, opening drills and questions.
  - `content/chess-solutions.js` is generated.
  - `core/chessboard.js` holds the board cards.
  - `vendor/chess.js` is chess.js 1.4.0 (BSD-2), wrapped as a classic script by `scripts/vendor-chess.mjs`.
  - Pieces use a 6.7 KB subset of Noto Sans Symbols 2 (OFL), `public/fonts/noto-symbols2-chess.woff2`.
- **Content:**
  - 28 board puzzles: mate in 1 and in 2, forks, pins, skewers, discovered attacks, defense, promotion, en passant.
  - 16 opening drills: play the book move of the Italian, Ruy Lopez, Scotch, both Gambits, English, London,
    Sicilian, French, Caro-Kann, Scandinavian, King's Indian, QGD, Fried Liver, castling, and stopping Scholar's Mate.
  - 48 questions: openings, tactics, strategy, values, rules, notation, endgames, history.
- **The verifier: `node scripts/chess-solve.mjs`.** It checks every position with chess.js plus a small alpha-beta
  search, writes the accepted moves, and fails on broken puzzles. Rerun it after editing chess content.
  - mate1: any mating move counts.
  - mate2: forcing first moves only; the computer plays the hardest reply.
  - win: the best moves, or exactly the intended move with `strict`.
  - defend: any move that holds.
- **On the board:** she taps a piece, then a square, with legal-move dots and a last-move highlight. A wrong move
  shows briefly, then resets. Sniff lights the piece to move; honey cakes and rescue work as usual.
- **Stats keys** are `ch:p:`, `ch:o:` and `ch:q:`; there's a skill map domain "chess".
- **A night:** opener → tactics → opening → theory → closer, with mate-in-2 challenges.
- The voice never reads chess notation (squares like "a4" are unreliable in TTS). Questions with notation have a
  spoken `sq`, and `sayOpts:false` keeps notation options from being read aloud.

**Big Ideas** (`content/big-ideas.js`, `settings.lessons` "big" by default):
- 50 harder lessons, pushed into WORLD (`BIG_IDS`):
  - light and relativity (speed of light, light-years, time dilation, E=mc², the 1919 eclipse, GPS clocks, the 1921 Nobel, black holes, gravitational waves);
  - Marie Curie (both Nobels, polonium and radium, radioactivity, her notebooks, the "little Curies", Irene);
  - atoms (structure, elements, H2O, half-life, X-rays);
  - scientists (Newton, Galileo, Lovelace, Franklin, Darwin, Katherine Johnson);
  - space;
  - money (barter, the first paper money, yen coins with holes, the euro, exchange rates, the dong, numismatists,
    polymer notes, the loonie, peso and krona, watermarks, mints).
- 10 harder challenge follow-ups.
- Wizard's Lessons draw Big Ideas first, with one Mine Lore lesson while Adventure 2 still has new ones.
- `ADV_VOCAB` holds 40 advanced words in context sentences (`vw:adv:`).

**Openers and closers** (`bookendKinds`):
- Openers rotate night by night through trick words, a Science Spark (a new Big Idea), a chess warm-up, Word Power
  (advanced words) and math.
- Closers rotate through math, a chess puzzle, Remember This? (questions on lessons from earlier nights, for
  retrieval practice), Word Power and trick words.
- Neither repeats tonight's own subject, and the opener and closer always differ. Reading nights get only a closer.
- `settings.warmup` and `settings.mathReview` switch them off.
- Challenge slots include the opener rounds (`OPENER_SLOTS`).

**Supabase keep-alive:**
- Free projects pause after about 7 days without real database requests. Data is kept, and a paused project can be
  restored from the dashboard for up to a year. Normal use (sync on launch and save) keeps it awake.
- `.github/workflows/keepalive.yml` pings `rt_get` daily with a fake code once the repo secrets `SUPABASE_URL` and
  `SUPABASE_ANON_KEY` are added.

**State:** new settings only (`choose`, `pointer`, `lessons`, `types.chess`), filled in by `merge()` from DEFAULTS.

**App updates** (`core/update.js`, test `tests/update_test.mjs`):
- The service worker took over new versions as soon as they downloaded, but the open page kept running the old
  code, so a quick close and reopen still showed the old version. A big update (hundreds of new clips) downloads one
  file at a time and can take a few minutes on a phone.
- Now, when a new version takes control, the page reloads at a calm moment: home screen, no battle, no dialog,
  nothing being typed. Otherwise it waits until she gets home. A paused battle is saved and survives it. At most one
  reload a minute.
- The app also checks for a new version whenever it comes back to the front.
- Grown-ups → Settings → App version shows the build date (the commit date, stamped by `scripts/build.mjs`) and id.
- This only helps from the update after the one that installs it.

## Nov 2026: Adventure 2, "The Deepfire Jewel" (branch `adventure-2-deepfire-jewel`)

The parent's brief: she is nearly done with the Potato Quest, and she asked for a mine adventure: defeat the Monster of Death
and win the magic jewel he wants to use to destroy the world. Keep it goofy, with a bit more excitement (she has read
The Hobbit and is reading Redwall). Also: build new challenges from her data, cut down repetition, make Story Scroll
text bigger (she loses her place), and improve rewards and levelling with gear, better visuals, a stronger
Sir Prickles and new RPG elements.

**Her data used:** `data/progress-export.json` (Oct 16, 15 nights, the newest copy on this PC; the live artifact DB
holds the same). She's 95%+ almost everywhere. Misses: look-alikes with igh, ar and tr (light, shark, trip), long b/d
words (hamburger, sidewalk), -es (boxes), number flips and within-20 sums. Her fall i-Ready and Acadience results were
softer in comprehension, vocabulary, phonemic manipulation and the wider math strands. Her later nights are on her
phone or in Supabase; the app adapts from them at runtime (spaced repetition, Grow with her, the quest board's weak-skill bounty).

**Quests are data now** (`core/quests.js`). `QUESTS[k]` = {lands, stops, chapters, chq, again, relic, trophy, finale…}.
`useQuest()` points the old globals (`STOPS`, `LANDS`, `CHAPTERS`, `CHAPTER_Q`, now `let`) at the current one.
`render()` and `startSession()` call it. `questNum` 1 is the Potato Quest, 2 is the Deepfire Jewel, and 3+ replays the
Jewel. `lastResult.q` keeps the quest on end screens, because a finale moves `questNum` on. Chapter-question stats
keys are `l:<i>` (book 1) and `l:j<i>` (book 2). `joined()` checks every quest's companions.
- Story: `content/quest2.js`. 30 stops in 6 lands going DOWN into Mount Hollowdeep (the map is drawn top to bottom
  and gets darker, with the glowing jewel at the bottom). There are 30 chapters with listening questions, and enemy
  `fact`s for the Monster Book. Threads:
  - five rune keys spelling LIGHT;
  - the Song of the Deep;
  - the Hooded Stranger, revealed as Queen Garnet, Gimble's grandmother (stop 25);
  - Sir Prickles finding (15) and freeing (23) the lost Hedgehog Knights;
  - the finale: the Monster shrinks into a grumpy shadow the size of a sock, in a jar.
- New companions: Wren the mouse (3), Captain Splash the otter (19), the Hedgehog Knights (23).
- New voices: m Monster (am_onyx, pitched down), w Wren (af_sky, up), d Gimble (bm_lewis), q Queen Garnet (bf_emma),
  o Splash (af_bella). See `VOICES` in `audio-tools/gen_audio.py`.

**Learning content** (`content/deep-content.js`, `core/items-deep.js`). Everything is appended to the existing banks,
so old stats keys keep working.
- Phonics stretch groups after soft c/g: 3-letter blends, compound words, -le, -er/-est, un-/re-.
- Listen & find: 15 look-alike sets aimed at her misses. b/d: 15 longer words.
- Sound Detective: 47 items, adding new kinds `add1`, `swaplast`, `swapmid` and `rev` (phonemic manipulation).
- Word Wizardry: 36 items, plus `idiom`.
- Mine Lore: 40 Wizard's Lessons (rocks, fossils, erosion, light and shadow, mirrors, sound and echoes, simple
  machines, maps, communities, goods and services, needs and wants, past and present, rules, leaders, resources),
  plus 12 harder follow-ups.
- 14 Story Scrolls set in the mine, levels 2–4. Level 4 is new; `scrollMax()` lets her climb to it. New question
  kinds: `char`, `cause`, `pred`, `prob`.
- Math kinds: `doubles`, `family`, `fewer` (oa); `between`, `expanded` (nbt); `tally`, `timeword` (md); `solid` (g).
- More story-problem templates and rhymes, and 16 mine sentences.

**Less repetition:**
- `weightOf()`: never-seen items 2.4. Items answered right are rested ×0.12 for 20 h and ×0.45 for 3 days.
  (Before, a week-old right answer, weighted 2.0, could beat an unseen item at 1.6.)
- `pickWeighted()` never repeats an item within a night (`BUILD.used`).
- Generated math goes through `freshItem()`. It re-rolls a question that matches a fingerprint from tonight or from
  `state.recentQ` (the last 240).
- Round intros rotate through 3 spoken variants (`ROUND_ALT`).

**Story Scrolls reading:**
- Type is 27–32px (was 19–24), one sentence per line.
- A reading guide (`settings.guide`, on by default) lights the current line, fades the rest, and scrolls it to the
  middle. ▲ / ▼ Next line move it. It turns off after Done, so every word can be checked.
- Read-along highlights the line being spoken. The one-minute read is now 23–25px (no guide, to keep the Acadience format).

**RPG layer** (`core/rpg.js`, `views/dolls.js`, `content/rewards.js`, `src/adventure2.css`):
- **Hero rank and level.** `heroXp` = all-time stars, starting from her past sessions. A level every 60 XP; a new title
  every 5 levels (Apprentice → Adept → Mage → Battlemage → Archmage → …).
- **Hero doll** (`heroSVG`). It shows the worn hat, robe, cloak, boots, amulet and staff gem, with any other owned gems
  as sockets down the staff. The aura colour follows her rank. It's on the home screen (tap it to open the forge), in
  the battle bar, the satchel and the forge.
- **Gimble's forge** (view `forge`). She picks what to forge with gems (common 3, rare 5, epic 7) and what each slot
  wears. Every worn piece has one small perk (`PERKS`: combo every 4, more luck, +shield, +sniff, +rescue, comeback ×2,
  perfect ×2, better chests, more Prickles XP, bonus gem every 3rd challenge, +3 honey cake cap). Gear is no longer
  auto-forged. Her original 12 ids are kept and auto-equipped (`autoEquip`).
- **Legendary gear** drops from Deepfire Jewel bosses (`BOSS_DROPS`: stops 5, 10, 15, 20, 25 and 30).
- **Sir Prickles** to level 30 (every 80 XP past level 10), in 8 stages: High Knight (13), Radiant (17, gold quills
  and glow), Legendary (22, crown), Magnificent (30, wings of light). There's a spoken line for every level. The
  v5 migration starts him just past 450 XP, so each new level gets its own celebration.
- **Boss phase.** Every 5th stop ends with a 3-card mixed review round (`bossItems`), with its own intro line,
  red styling and a crystal chest.
- **Chests have tiers:** wood, silver, gold, crystal.
- **Party powers,** once a night each: Ember's happy fire (the next 3 right answers +1 star) and Gimble's dig (a gem
  or a honey cake). The Hedgehog Knights add a passive +1 shield.
- **Damage numbers and CRIT!** on combos and lucky stars.
- **Quest board.** Three bounties at a time, worth gems. One always targets her weakest domain over the last 3 weeks
  (`weakDomain()`, from per-night `dom` tallies).
- **Monster Book** in the satchel: a tappable grid of every beaten enemy, with a fact to read.
- **Story list** has a Book 1 / Book 2 section for each quest.

**State v5** (`merge()`): `settings.guide`, `equip`, `heroXp`, `bounties`, `recentQ`, `bossWins`, `chTotal`,
`scrollSlow`. Nothing is renamed or dropped. One-time v5 migrations, guarded by `o.v < 5`:
- Prickles' XP rebase.
- `heroXp` computed from her past sessions.
- A v4 save replaying the Potato Quest (`questNum` ≥ 2) starts the Jewel at stop 1.

Two flags are kept per device in localStorage and are **not** saved to the synced state:
- "bounty seen" (`-bounties-seen`);
- the what's-new card (`-v5note`).

The reason: `save()` stamps `updatedAt`, and a device that only looked at the board could then win a sync.

**Her data on Nov 4** (`data/progress-export.json`, which is git-ignored; the Oct 16 copy is kept next to it):
- 29 nights, at the Potato Quest finale.
- Weak spots:
  - Sound Detective (4 of 9 on Nov 2);
  - look-alikes (trip, shark, snake, light);
  - build-a-word (nap, spin, sunset, crawl);
  - clocks (her weakest recent domain).
- Story Scrolls level 3: every word right, but cold first reads slowed to 25 and then 12 words a minute (rereads 52–61). So:
  - moving up a level now needs a first read of 40+ words a minute (`SCROLL_UP_WCPM`);
  - two first reads in a row under 20 (`SCROLL_SLOW_WCPM`) step her back down.

**Review fixes, Nov 4.** A multi-agent review covered 7 of 11 areas before it was stopped to save usage. Fixed:
- **Mine scrolls** unlock with the story (`SCROLL_GATE`), so none spoils a later chapter.
- **Scroll levels:**
  - when her level is used up, she gets an unread scroll from the level below before any reread;
  - the one-minute read clamps to level 3, since there are no level-4 minute passages yet.
- **Content:**
  - replaced duplicated lessons, word puzzles and look-alike sets (unique stats keys);
  - replaced a homophone set (cord/cored);
  - fixed missing Sound Detective pictures and two vowel-cue problems in the un-/re- tiles;
  - fixed glued -ong/-ing tiles;
  - made the 3-D shape options spoken.
- **Rewards:**
  - perks stack (`perkN`), so every forged piece adds something;
  - the gem perk counts challenges across nights (`chTotal`);
  - a boss without a drop always pays +2 gems, shown on the chest;
  - accurate chest lines.
- **Smaller fixes:**
  - the victory heading grammar;
  - the "comes back at the end" hint in boss rounds;
  - chapter questions count toward a "story questions" bounty.

`tests/content_test.mjs` (first in `npm test`) renders about 7,400 generated cards and checks content-bank invariants:
- one right option per question;
- no "undefined" on any card;
- unique ids and keys;
- picture coverage;
- testable b/d words;
- scroll gating.

**Not reviewed by agents:** session building, screens, story continuity and math generators. These were checked by hand and by the content test.

**Not done / ideas:**
- More consumables (potions).
- Perks for Turnip, Skywing, Wren and Splash beyond their gear.
- A Book 3.
- Stepping difficulty back down.
- A kid-chosen look for the hero doll (hair/skin are fixed cartoon colours).

## Status (Oct 16 2026)

- **Phase 0 (swipe-back progress loss):** done in both apps. The battle is saved on every render, offered as "Keep going", flushed on pagehide, and back stays inside the app. The artifact got it as version 7.
- **Phase 1 (home-screen app):** done locally, not hosted yet; the parent chose "build locally for now".
  - Offline service worker (Workbox), self-hosted fonts, and one MP3 per clip with a manifest.
  - Export/Import, a first-run import card, `navigator.storage.persist()`.
  - Supabase sync. The family uses more than one device; the parent creates the Supabase project (README → "Sync setup").
  - New feature: the weekly **one-minute read** (Acadience ORF style), `core/minute.js`.
- **Phase 2 (art):** done with **OpenMoji (flat)**, which the parent picked from the mock-up at https://claude.ai/artifact/ThtLLEYrTtLoiHBXLH4VNK.
  - `scripts/fetch-art.mjs` finds every emoji in the code (296 at the moment), downloads the OpenMoji SVGs to `public/art/openmoji/` (about 0.8 MB), and writes `content/art-map.js`. Rerun it after adding content that uses new emoji.
  - `core/art.js` `artify()` swaps emoji for `<img class="om">` after every render and every dialog, at 1em with the name as alt text.
  - The map draws its pictures with `svgArt()` and adds faint OpenMoji scenery for each land (`LAND_SCENERY`). The Kenney/Tiled tile map from the old plan suits a pixel style and would clash with flat art, so the map stays SVG.
  - The credits list OpenMoji (CC BY-SA 4.0). Dark mode adds a faint glow so the black outlines read on navy.
- **Phase 3 (animation):** not started (optional, after phase 2).

## How the code is organised

- **Source:** `src/js/**` holds the old single file split at its section banners. `src/js/order.json` gives the order, and `scripts/build.mjs` joins the parts into one classic script (the same global scope as before), so behaviour matched the artifact exactly at the split. `scripts/split.mjs` was the one-time splitter; don't rerun it, because the source now lives here.
- **Extension points** (`core/ext.js`) keep new features out of the big shared files:

  | Hook | Use |
  |---|---|
  | `ACTIONS` | new `data-a` taps |
  | `CHANGE_HANDLERS` | inputs with `data-ext` |
  | `SETTINGS_PANELS`, `PROGRESS_PANELS`, `HOME_NOTES` | HTML for those screens |
  | `CARD_RENDERERS`, `CARD_ENTER` | new card types |
  | `FINISH_HOOKS` | end of night |
  | `EXTRA_PHRASES` | new spoken lines |
  | `APP_START` | run once after the first render |

- **New files:**

  | File | What it does |
  |---|---|
  | `core/minute.js` + `content/minute-passages.js` | one-minute read |
  | `core/backup.js` | export/import, first run, persist |
  | `core/sync.js` | Supabase sync |
  | `views/credits.js` | licenses |
| `core/art.js` + `content/art-map.js` | OpenMoji art |

- **Audio:**
  - `audio-src/audio-*.json` are the base64 packs, the same format as reading-quest.
  - `scripts/convert-audio.mjs` turns them into `public/audio/<hash>.mp3` plus `manifest.json` ({clipKey: [file, pack]}).
  - `core/audio.js` fetches clips one file at a time.
  - New lines: add them through `allPhrases()` / `EXTRA_PHRASES`, then `npm run build && npm run record`. This reuses `../reading-quest/.venv` and the Kokoro model in `../reading-quest/tools/voices`.
- **State:** the same `reading-trail-v1` localStorage key and `state` shape, plus `fluency[]`, `minuteForce` and `settings.minuteCheck` (filled by `merge()`). Stat key formats are unchanged. `data/progress-export.json` is her latest progress (live database, Oct 16), and it's git-ignored on purpose.
- **Sync:**
  - `supabase/setup.sql` creates a locked table and two security-definer functions, `rt_get` and `rt_put`, keyed by a long family code.
  - Rules: newer `updatedAt` wins, the server refuses older copies, a never-synced device defers to the server unless it got further, and there are no pulls mid-battle.
  - Connect link: `#sync=<base64url {u,k,c}>` (made by `scripts/connect-link.mjs`, kept private). Opening it on a fresh device, or pasting it into the first-run card or Settings, connects. Nothing secret is in the public repo or build.

## Tests (`npm test`)

| Test | What it checks |
|---|---|
| `playtest.mjs` | Full nights of every type plus the finale, from her real progress and from fresh, including the one-minute read. No page errors, no unlisted lines, no voice fallbacks. Pass `--webkit` for Safari's engine. |
| `offline_test.mjs` | Chromium: precache, offline reload, clips and fonts. WebKit: worker in control and cache answers (Playwright's Windows WebKit can't navigate offline). |
| `sync_test.mjs` | A stand-in Supabase server: upload, blank-device protection, B→A changes, older-copy refusal, no mid-battle pulls, connect link (opened and pasted), bad link refused. |
| `backup_test.mjs` | First-run import of her file, reload, export. |
| `resume_test.mjs` | Swipe/kill/reload/back/pause/instant-reload, in Chromium and WebKit. |
| `android_test.mjs` | Chrome's installability check (the "Install app" criteria), plus back button, swipe-away resume, voice and layout on an emulated Pixel 7. The app must work on both iPhone and Android (requested Oct 17). |

## Still open

1. **Hosting:** Cloudflare Pages (+ Access for a login) or GitHub Pages. See the README; it needs the parent's account.
2. **Supabase:** create the project and run `supabase/setup.sql`.
3. **Switching over:** when to move over from the artifact. Export her progress first; the import card on the new app takes it.
