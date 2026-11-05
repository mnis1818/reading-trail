"""Builds audio-<n>.json packs (base64 MP3 clips keyed by clipKey() in the page).

Run `node tools/extract_phrases.mjs` first (or just `npm run audio`). A clip is reused when its text,
voice and recording settings are unchanged (tools/clip_meta.json records them); everything else is
synthesized. --force re-records everything; --only key1,key2 re-records specific clips.

Engine: Kokoro-82M via kokoro-onnx (Apache-2.0, offline). Setup, once:
    py -3.12 -m venv .venv
    .venv/Scripts/python -m pip install kokoro-onnx soundfile imageio-ffmpeg "misaki[en]"
Model files are downloaded into tools/voices/ on first run (~350 MB).
Text -> phonemes uses misaki (Kokoro's own G2P, American English). Raw espeak phonemes drop the r in
bird/her/turn, which matters for the bossy-r phonics round.
Character voices: phrases.json rows are [key, text, pack, voice]; VOICES maps the app's voice ids
(n narrator, b Bramblewick, p Sir Prickles, g Gloom King) to a Kokoro voice, speed and pitch factor.
Swapping engines only means replacing synth(); keep the [key, text, pack, voice] -> MP3 contract.

Clarity fixes (Oct 16 2026, measured with tools/asr_report.py, which uses Whisper):
- Kokoro starts every utterance with a faint "uh", so a lone word like "hat" sounded like "a hat" and
  "sit" like "is it". Short texts (3 words or fewer) are now synthesized twice ("hat. hat.") and only
  the second copy is kept; it starts cleanly mid-utterance. On 66 common short words, Whisper's hit rate
  went from 34 to 46 and stray leading vowels went from about 20 to 0.
- Silence trimming used a fixed -45 dB cutoff that clipped quiet first sounds (f, h, th, sh). It now trims
  at -60 dB and keeps a little lead-in. Bitrate is 48 kbps (was 40) for crisper s, f and th.
"""
import argparse, base64, io, json, os, re, shutil, subprocess, sys, urllib.request, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VDIR = os.environ.get('KOKORO_DIR') or os.path.join(ROOT, '..', 'reading-quest', 'tools', 'voices')   # model files (~350 MB) are shared with reading-quest
PACKS = os.path.join(ROOT, 'audio-src')
ENGINE = 'kokoro-v1.0+misaki+clean2'
VOICES = {  # app voice id: (kokoro voice, speed, pitch factor; >1 = higher)
    'n': ('af_heart', 0.8, 1.0),
    'b': ('bm_george', 0.88, 1.0),
    'p': ('am_puck', 0.8, 1.28),
    'g': ('am_fenrir', 0.85, 0.86),
    's': ('af_heart', 0.62, 1.0),   # slow narrator for the "say it slowly" button
    # Adventure 2 (Nov 2026)
    'm': ('am_onyx', 0.8, 0.8),     # the Monster of Death: deep and slow
    'w': ('af_sky', 0.92, 1.22),    # Wren the mouse: small and quick
    'd': ('bm_lewis', 0.86, 0.92),  # Gimble the dwarf: gruff
    'q': ('bf_emma', 0.84, 1.0),    # Queen Garnet
    'o': ('af_bella', 0.92, 1.06),  # Captain Splash the otter
}
BITRATE = '48k'
SHORT = lambda t: len(t.split()) <= 3 and len(t) <= 24
# Single words and short phrases use af_sarah: in Whisper tests on 84 short words, af_heart's short vowels
# drifted (pig heard as peg, bed as bad, net as nat), which matters for phonics. af_sarah's vowels were heard
# right (word recognized in 69/84 vs 62/84). Longer narration keeps the warmer af_heart.
WORD_VOICE = {'n': 'af_sarah', 's': 'af_sarah'}
def voice_for(text, voice):
    kv, speed, pitch = VOICES[voice]
    return (WORD_VOICE.get(voice, kv) if SHORT(text) else kv), speed, pitch
# Pronunciation fixes: word (regex, case-insensitive) -> misaki phonemes. misaki guesses part of speech
# from context and reads "Perfect round!" as the verb (per-FECT); every use in the app is the adjective.
PRONOUNCE = {
    r'\bperfect\b': 'pˈɜɹfəkt',
    r'\buse\b': 'jˈuz',            # always the verb here ("What did Sir Prickles use…" came out as the noun)
    r'\bGrizelda\b': 'ɡɹɪzˈɛldə',  # misaki said "GRYZ-l-da"
}
def spoken(text):
    """Text as sent to misaki, with PRONOUNCE overrides as inline [word](/phonemes/) markup."""
    for pat, ph in PRONOUNCE.items():
        text = re.sub(pat, lambda m: f'[{m.group(0)}](/{ph}/)', text, flags=re.I)
    return text

ap = argparse.ArgumentParser()
ap.add_argument('--force', action='store_true')
ap.add_argument('--only', help='comma-separated clip keys to re-record')
args = ap.parse_args()

def model_files():
    os.makedirs(VDIR, exist_ok=True)
    base = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
    for f in ('kokoro-v1.0.onnx', 'voices-v1.0.bin'):
        p = os.path.join(VDIR, f)
        if not os.path.exists(p):
            print('downloading', f, flush=True); urllib.request.urlretrieve(base + f, p)
    return os.path.join(VDIR, 'kokoro-v1.0.onnx'), os.path.join(VDIR, 'voices-v1.0.bin')

def ffmpeg_exe():
    exe = shutil.which('ffmpeg')
    if exe: return exe
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()

FFMPEG = ffmpeg_exe()
_kokoro = _g2p = None
def phonemes(text):
    global _g2p
    if _g2p is None:
        from misaki import en, espeak
        _g2p = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
    return _g2p(text)[0]

def synth(text, voice):
    """Returns (wav_bytes, sample_rate) for text spoken in the given app voice."""
    global _kokoro
    import numpy as np
    if _kokoro is None:
        from kokoro_onnx import Kokoro
        _kokoro = Kokoro(*model_files())
    kv, speed, _ = voice_for(text, voice)
    short = SHORT(text)
    text = spoken(text)
    if short and WORD_ENGINE == 'torch':  # say it twice; cut exactly where the model says copy 2 starts
        samples, sr = synth_twice_timed(text, kv, speed), 24000
    elif short:  # say it twice, keep the clean second copy (see the note at the top)
        ph = phonemes(text).strip().rstrip('.!?')
        samples, sr = _kokoro.create(f'{ph}. {ph}.', voice=kv, speed=speed, is_phonemes=True, trim=False)  # keep the copies close: a long pause brings the "uh" back
        samples = second_copy(samples, sr)
    else:
        chunks = [text] if len(text) < 300 else [c for c in re.split(r'(?<=[.!?])\s+', text) if c]
        parts = []
        for c in chunks:
            s_, sr = _kokoro.create(phonemes(c), voice=kv, speed=speed, is_phonemes=True)
            parts += [s_, np.zeros(int(sr * 0.25), dtype=s_.dtype)]
        samples = np.concatenate(parts[:-1])
    pcm = (np.clip(samples, -1, 1) * 32767).astype('<i2').tobytes()
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm)
    return buf.getvalue(), sr

WORD_ENGINE = 'onnx'    # 'onnx' = energy-based cut (best in tests); 'torch' = PyTorch Kokoro word timings (worse: the "uh" came back)
_pipe = None
def synth_twice_timed(text, kv, speed):
    """Short text said twice by PyTorch Kokoro (same weights as the ONNX model); the model's own word
    timings give the exact start of the second copy, so no scrap of the first copy leaks in."""
    global _pipe
    import numpy as np, warnings
    warnings.filterwarnings('ignore')
    if _pipe is None:
        from kokoro import KPipeline
        _pipe = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M')
    t = text.strip().rstrip('.!?')
    r = list(_pipe(f'{t}. {t}.', voice=kv, speed=speed))[0]
    audio, toks = r.audio.numpy(), r.tokens
    cut = next((toks[i+1].start_ts for i, tk in enumerate(toks[:-1]) if tk.text in ('.', '!', '?') and toks[i+1].start_ts is not None), None)
    return audio[max(0, int(((cut if cut is not None else len(audio) / 48000)) * 24000) - 720):]

def second_copy(x, sr):
    """x holds the same short text twice; return the second copy, cut at the pause nearest the middle."""
    import numpy as np
    fr = int(sr * 0.01)
    e = np.array([np.sqrt((x[i:i+fr]**2).mean()) for i in range(0, len(x) - fr, fr)])
    db = 20 * np.log10(e + 1e-9)
    loud = np.where(db > db.max() - 25)[0]
    a, b = loud[0], loud[-1]                 # voiced span; the long silences around it would skew "the middle"
    lo, hi = a + (b - a) * 0.25, a + (b - a) * 0.75
    def runs(th):
        q, out, i = db < db.max() - th, [], a
        while i < b:
            if q[i]:
                j = i
                while j < b and q[j]: j += 1
                if lo <= (i + j) / 2 <= hi: out.append((i, j))
                i = j
            else: i += 1
        return out
    # the pause between the copies: the quiet run nearest the middle (a stop closure inside a copy sits off-centre)
    mid = (a + b) / 2
    r = runs(38) or runs(25)
    if not r: return x[int(mid) * fr:]
    i, j = min(r, key=lambda t: abs((t[0] + t[1]) / 2 - mid) - 0.5 * (t[1] - t[0]))
    y = x[max(0, j * fr - int(0.03 * sr)):]
    # drop a stray consonant release from the first copy: a short burst followed by a gap right at the start
    ey = np.array([np.sqrt((y[k:k+fr]**2).mean()) for k in range(0, min(len(y), 20 * fr) - fr, fr)])
    if len(ey):
        dy = 20 * np.log10(ey + 1e-9); top = db.max()
        for k in range(1, len(dy) - 3):
            if dy[k] < top - 38 and dy[:k].max() > top - 30 and k <= 8 and dy[k+1:k+4].max() < top - 30:
                return y[(k + 1) * fr:]
    return y

def to_mp3(wav_bytes, sr, pitch):
    trim = 'silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.08,areverse'
    af = trim if pitch == 1 else f'asetrate={int(sr * pitch)},aresample={sr},atempo={1 / pitch:.4f},' + trim
    return subprocess.run([FFMPEG, '-v', 'error', '-i', 'pipe:0', '-af', af, '-ac', '1', '-ar', '24000', '-b:a', BITRATE, '-f', 'mp3', 'pipe:1'],
                          input=wav_bytes, capture_output=True, check=True).stdout

def signature(text, voice):
    kv, speed, pitch = voice_for(text, voice)
    return f'{ENGINE}|{kv}|{speed}|{pitch}|{BITRATE}|{spoken(text)}'

phrases = json.load(open(os.path.join(PACKS, 'phrases.json'), encoding='utf-8'))
meta_path = os.path.join(PACKS, 'clip_meta.json')
cache_path = os.path.join(PACKS, 'clip_cache.json')  # signature -> clip; checkpoint for long runs
meta = {} if args.force or not os.path.exists(meta_path) else json.load(open(meta_path, encoding='utf-8'))
cache = {} if args.force or not os.path.exists(cache_path) else json.load(open(cache_path))
for f in os.listdir(PACKS):  # clips already in the packs count as cached when their signature matches
    if f.startswith('audio-') and f.endswith('.json'):
        for k, b64 in json.load(open(os.path.join(PACKS, f))).items():
            if k in meta: cache.setdefault(meta[k], b64)
only = set(args.only.split(',')) if args.only else set()
packs, new_meta, made = {}, {}, 0
for key, text, pk, voice in phrases:
    sig = signature(text, voice)
    if sig not in cache or key in only:
        wav, sr = synth(text, voice)
        mp3 = to_mp3(wav, sr, VOICES[voice][2])
        if len(mp3) < 400: sys.exit(f'empty clip for: {text!r}')
        cache[sig] = base64.b64encode(mp3).decode(); made += 1
        if made % 50 == 0:
            print(made, 'new clips', flush=True)
            json.dump(cache, open(cache_path, 'w'), separators=(',', ':'))
    packs.setdefault(pk, {})[key] = cache[sig]; new_meta[key] = sig
json.dump(cache, open(cache_path, 'w'), separators=(',', ':'))
for n, p in packs.items():
    json.dump(p, open(os.path.join(PACKS, f'audio-{n}.json'), 'w'), separators=(',', ':'))
for f in os.listdir(PACKS):  # drop packs that no longer hold any phrases
    if f.startswith('audio-') and f.endswith('.json') and int(f[6:-5]) not in packs: os.remove(os.path.join(PACKS, f))
json.dump(new_meta, open(meta_path, 'w', encoding='utf-8'), indent=0, sort_keys=True)
print(f'done: {made} new, {len(phrases) - made} reused; clips per pack', {n: len(p) for n, p in sorted(packs.items())})
