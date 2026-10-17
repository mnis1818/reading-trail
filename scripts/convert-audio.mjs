// Turns the base64 JSON clip packs (audio-src/audio-1.json …, made by audio-tools/gen_audio.py)
// into one MP3 per clip plus public/audio/manifest.json: {clipKey: [file, pack]}.
// Source folder: AUDIO_SRC env var, default audio-src/ (made by audio-tools/gen_audio.py). File names are content hashes, so an
// unchanged clip keeps its name (and its cached copy) across rebuilds.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const SRC = path.resolve(process.env.AUDIO_SRC || 'audio-src'), OUT = path.resolve('public/audio');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const manifest = {}; let bytes = 0;
for (const f of fs.readdirSync(SRC).filter(f => /^audio-\d+\.json$/.test(f)).sort()) {
  const pack = +f.match(/\d+/)[0], clips = JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'));
  for (const [key, b64] of Object.entries(clips)) {
    const buf = Buffer.from(b64, 'base64'), name = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 14) + '.mp3';
    if (!fs.existsSync(path.join(OUT, name))) { fs.writeFileSync(path.join(OUT, name), buf); bytes += buf.length; }
    manifest[key] = [name, pack];
  }
}
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest));
console.log(`${Object.keys(manifest).length} clips -> public/audio (${(bytes / 1e6).toFixed(1)} MB of MP3)`);
