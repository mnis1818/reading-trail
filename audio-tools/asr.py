"""Intelligibility check for recorded clips: a speech recognizer (faster-whisper) listens to each clip
and we compare what it heard with the text. A clip Whisper can't make out is likely to be hard for a
child too. Used by gen_audio.py --verify (pick the clearest take) and by tools/asr_report.py.

    .venv/Scripts/python -m pip install faster-whisper   (model downloads on first use, ~480 MB)
"""
import base64, io, re, subprocess, wave
import numpy as np

MODEL = 'small.en'
HOMOPHONES = [  # pairs a listener can't tell apart without context; either counts as heard right
    'to two too', 'their there theyre', 'for four', 'by buy bye', 'one won', 'would wood', 'here hear',
    'some sum', 'eight ate', 'no know', 'right write', 'see sea', 'be bee', 'i eye', 'new knew', 'hole whole',
    'son sun', 'tail tale', 'deer dear', 'flour flower', 'knight night', 'not knot', 'meat meet', 'pear pair',
    'red read', 'week weak', 'wait weight', 'hour our', 'its its', 'were where', 'tea tee', 'sail sale', 'plane plain',
    'cub cubb', 'bud bud', 'oh o', 'yes yeah', 'mom mum', 'okay ok', 'grey gray', 'whole hole',
]
_SAME = {}
for g in HOMOPHONES:
    ws = g.split()
    for w in ws: _SAME.setdefault(w, set()).update(ws)

_ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
_TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split()
def _num(n):
    n = int(n)
    if n < 20: return _ONES[n]
    if n < 100: return _TENS[n // 10 - 2] + ('' if n % 10 == 0 else ' ' + _ONES[n % 10])
    if n < 1000: return _ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' ' + _num(n % 100))
    return str(n)

def norm(t):
    t = t.lower().replace('’', "'").replace('-', ' ')
    t = re.sub(r"\d+", lambda m: ' ' + _num(m.group(0)) + ' ', t)
    t = re.sub(r"[^a-z' ]+", ' ', t).replace("'", '')
    return t.split()

def same(a, b):
    return a == b or b in _SAME.get(a, ()) or (a.rstrip('s') == b.rstrip('s') and len(a) > 3)

def word_errors(ref, hyp):
    """Levenshtein distance over words, treating homophones as equal."""
    d = list(range(len(hyp) + 1))
    for i, r in enumerate(ref, 1):
        prev, d[0] = d[0], i
        for j, h in enumerate(hyp, 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (0 if same(r, h) else 1))
            prev, d[j] = d[j], cur
    return d[len(hyp)]

_model = None
def _load():
    global _model
    if _model is None:
        from faster_whisper import WhisperModel
        _model = WhisperModel(MODEL, device='cpu', compute_type='int8')
    return _model

def pcm16k(audio_bytes, ffmpeg):
    """Any audio file bytes (mp3/wav) -> float32 mono 16 kHz samples, padded with a little silence."""
    raw = subprocess.run([ffmpeg, '-v', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', '16000', '-f', 's16le', 'pipe:1'],
                         input=audio_bytes, capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype='<i2').astype(np.float32) / 32768
    pad = np.zeros(int(16000 * 0.4), dtype=np.float32)
    return np.concatenate([pad, x, pad])

def hear(audio_bytes, ffmpeg):
    segs, _ = _load().transcribe(pcm16k(audio_bytes, ffmpeg), language='en', beam_size=5, vad_filter=False,
                                 condition_on_previous_text=False, without_timestamps=True)
    return ' '.join(s.text for s in segs).strip()

def judge(audio_bytes, text, ffmpeg):
    """Returns (score 0..1, heard text). 1 = every word heard right."""
    heard = hear(audio_bytes, ffmpeg)
    ref, hyp = norm(text), norm(heard)
    if not ref: return 1.0, heard
    return max(0.0, 1 - word_errors(ref, hyp) / len(ref)), heard
