# Reading Trail: home-screen app

A nightly reading and math quest for a first grader, as an installable, offline web app. It's the same app as the
claude.ai artifact (`../reading-quest`), split into source files, plus a one-minute fluency check, backup, and
sync between devices. Read `HANDOVER.md` first if you're a Claude session picking this up.

## What's in it (Nov 2026)

- Two adventures: **The Potato Quest**, then **The Deepfire Jewel**. The second goes down into a mine to beat the
  Monster of Death, with 30 new stops, 30 chapters and new friends.
- Five kinds of nights:
  - Reading Spells;
  - Story Scrolls, with big text and a line-by-line reading guide;
  - Number Runes;
  - Word Magic;
  - Wizard's Lessons, which become Mine Lore in Adventure 2.
- Rewards:
  - stars, gems and honey cakes;
  - Gimble's forge, where she chooses gear and every piece has a small power;
  - hero ranks;
  - Sir Prickles to level 30;
  - boss phases and treasure chests in four tiers;
  - a quest board of bounties aimed at her weakest skill;
  - a Monster Book.
- Less repetition: new items come first, and recent right answers rest. Nothing repeats within a night, and math
  problems from recent nights are re-rolled.

See `HANDOVER.md` for the details.

## Run it locally

```
npm install            # once
npm run audio          # once, and after re-recording: audio-src/*.json -> public/audio/*.mp3 + manifest
npm start              # build to dist/ and serve at http://localhost:5173
npm test               # full playthroughs, offline, sync, backup and swipe/kill/reload tests (Chromium + WebKit)
```

Node is portable on the build PC: put `C:\Users\maxni\dev\tools\node` on PATH first.

## Put it on her phone

The app has to be served over https from somewhere. It holds no personal data in the code. Her progress stays on the device and in your sync project.

1. **Host `dist/`** on any static host:
   - **Cloudflare Pages:** `npx wrangler pages deploy dist --project-name reading-trail`. To put it behind a login, add Cloudflare Access (Zero Trust → Access → Applications) for the pages.dev URL.
   - **GitHub Pages:** push the repo and publish `dist/` (for example with an Actions workflow that runs `npm ci && npm run audio && npm run build`). **Don't commit `data/`**, which holds her progress.
2. **On the iPhone:** open the URL in Safari → Share → **Add to Home Screen**. Open it from the icon. It runs full screen, with no Safari bars and no swipe-back.
   **On Android:** open the URL in Chrome → ⋮ menu → **Install app** (or **Add to Home screen**). It installs like a regular app, with its own icon, full screen, working offline. Android's back button and back gesture stay inside the app, and during a battle back asks before leaving.
3. **First open:** tap **Import** on the "Moving from the old app?" card and pick her progress file. Get one from Grown-ups → Settings → **Export progress**, or use `data/progress-export.json`. Alternatively, connect sync and let it pull her progress.
4. **Tip: lock the phone to the app during practice.**
   - iPhone: **Guided Access** (Settings → Accessibility → Guided Access, then triple-click the side button in the app).
   - Android: **App pinning** (Settings → Security → App pinning, or "Pin app"; then open Recents, tap the app's icon and choose Pin).

## Sync setup (several devices)

1. Create a free project at supabase.com.
2. Open **SQL Editor** → New query, paste `supabase/setup.sql`, and Run. This makes one locked table and two functions.
3. Copy the **Project URL** and the **anon public** key from Project Settings → API.
4. In the app on the first device, go to Grown-ups → Settings → **Sync between devices**. Paste the URL and key, tap **Make a new code**, then **Connect**. Her progress uploads.
5. Make a **connect link** with all three in it, and keep it in your private notes (not in this repo):
   `node scripts/connect-link.mjs <project-url> <anon-key> <sync-code>`
6. On every other device, install the app, open it, tap **Connect** on the "Moving from the old app?" card, and paste the link. You can also paste it in Grown-ups → Settings → Sync, or type the three things there. It downloads her progress.
   On Android, tapping the link may open the installed app directly. On iPhone, a link always opens Safari, and Safari's storage is separate from the home-screen app, so paste the link inside the app.
   A blank device never overwrites real progress: the newer copy wins, and a device that has never synced defers to the server copy unless it got further.

The anon key is safe to put in the app. The table is locked, and the two functions only work with the long sync code. Treat the code like a password.

## Phone checks (each release, on an iPhone and an Android phone)

`npm test` runs these in WebKit (Safari's engine) and on an emulated Pixel 7 (`tests/android_test.mjs`, which also asks Chrome whether the app is installable), but the real devices are the final word:

- **Persistence:** start a battle and answer 3 cards. Then try each of these: swipe back, switch apps, swipe the app away, reopen. Each time it should offer **Keep going** on the same card with the same stars.
- **Audio:** sound plays after the first tap.
- **Offline:** airplane mode, then open from the home screen. It should work, with voices.
- **Display:** light and dark mode look right, and there's no sideways scrolling.

## Art

Pictures are OpenMoji (CC BY-SA 4.0, credited in Grown-ups → Settings → Credits). If you add content with a new emoji, run `node scripts/fetch-art.mjs`, which downloads its SVG and updates `src/js/content/art-map.js`. Anything not in the map just shows as the phone's emoji.

## Re-recording audio

Spoken lines live in the code (`allPhrases()` plus `EXTRA_PHRASES` for new features). After adding any:

```
npm run build && npm run record
npm run build
```

It reuses every unchanged clip, and the Kokoro model files are shared with `../reading-quest/tools/voices`.
