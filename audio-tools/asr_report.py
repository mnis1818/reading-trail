"""Runs every recorded clip through the speech recognizer and lists the ones it couldn't make out.
    .venv/Scripts/python tools/asr_report.py [--limit N] [--voice n] [--only-words]
Writes tools/asr_report.json ({key: [score, heard, text]}). Silly words are skipped (not real words).
"""
import argparse, base64, json, os, sys, time
sys.path.insert(0, os.path.dirname(__file__))
import asr
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import shutil, imageio_ffmpeg
FFMPEG = shutil.which('ffmpeg') or imageio_ffmpeg.get_ffmpeg_exe()

ap = argparse.ArgumentParser()
ap.add_argument('--limit', type=int, default=0)
ap.add_argument('--voice')
ap.add_argument('--only-words', action='store_true')
args = ap.parse_args()

rows = json.load(open(os.path.join(ROOT, 'audio-src', 'phrases.json'), encoding='utf-8'))
silly = set(json.load(open(os.path.join(ROOT, 'audio-src', 'silly.json'), encoding='utf-8')))
packs = {}
for f in os.listdir(os.path.join(ROOT, 'audio-src')):
    if f.startswith('audio-') and f.endswith('.json'): packs.update(json.load(open(os.path.join(ROOT, 'audio-src', f))))
todo = [r for r in rows if r[1] not in silly and (not args.voice or r[3] == args.voice) and (not args.only_words or ' ' not in r[1].strip())]
if args.limit: todo = todo[:args.limit]
out, bad, t0 = {}, [], time.time()
for i, (key, text, pk, voice) in enumerate(todo):
    score, heard = asr.judge(base64.b64decode(packs[key]), text, FFMPEG)
    out[key] = [round(score, 3), heard, text]
    if score < 1: bad.append((score, text, heard))
    if (i + 1) % 100 == 0: print(i + 1, 'checked', round(time.time() - t0), 's', flush=True)
json.dump(out, open(os.path.join(ROOT, 'audio-src', 'asr_report.json'), 'w', encoding='utf-8'), indent=0)
words = [k for k in out if ' ' not in out[k][2].strip()]
print(f'{len(todo)} clips; perfect {sum(1 for v in out.values() if v[0] == 1)}; single words heard right {sum(1 for k in words if out[k][0] == 1)}/{len(words)}')
for s, t, h in sorted(bad)[:80]: print(f'  {s:.2f}  {t!r:45} heard {h!r}')
