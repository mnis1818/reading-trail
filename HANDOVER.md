# Reading Trail home-screen app: handover

This is the installable, offline version of the Reading Trail artifact (`../reading-quest`, live at
https://claude.ai/artifact/Wgq2FTMC4cUPGqCmJc2yB4). The artifact keeps working and stays the source of her current
progress until the switch-over. Read `../reading-quest/HANDOVER.md` (local only, not in this repo) for the curriculum, audio pipeline, state schema
and design rules. Everything there still applies here.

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
