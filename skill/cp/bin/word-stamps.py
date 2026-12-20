#!/usr/bin/env python3
"""Do the word stamps of the narration sit where the words are? (stare-and-vanish, 21 Dec 2026)

ElevenLabs v3 sometimes stamps a word 0.1 to 0.35 s early or late: its caption and everything cued on it then miss the
voice (qa.py "voice clear of the mix" measures silence there). This lists the words that look wrong and draws the voice's
spectrogram with every stamp on it, so the real places can be read off and corrected with T.stamp(...) in make_timeline.py
(free: no new take).

Usage: $PYTHON ~/.claude/skills/cp/bin/word-stamps.py <work_dir> <out.jpg> [--raw] [t0 t1 ...]
  --raw      the take's own stamps (words.json); default: timeline.json, with the corrections made so far
  t0 t1 ...  only these stretches (seconds), 7 s or shorter each; default: the whole narration in rows of 7 s
Red line = a word starts here, green line = it ends here, blue ticks = 0.1 s. A short list of suspects is a place to look,
not a verdict: in connected speech a word may really start inside the last one.
"""
import json
import sys

import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFont
from scipy import signal

args = [a for a in sys.argv[1:] if a != "--raw"]
raw = "--raw" in sys.argv
if len(args) < 2 or len(args) % 2:
    sys.exit(__doc__)
W, out, pairs = args[0], args[1], [float(x) for x in args[2:]]
v, sr = sf.read(f"{W}/narration.wav" if raw else f"{W}/voice.wav")
v = v if v.ndim == 1 else v.mean(1)
v = signal.resample_poly(v, 16000, sr)
sr = 16000
words = json.load(open(f"{W}/words.json" if raw else f"{W}/timeline.json"))["words"]

hop = sr // 100                                                                     # 10 ms levels; an S hisses above 5 kHz
band = signal.sosfilt(signal.butter(4, 200, "high", fs=sr, output="sos"), v)
lev = np.array([10 * np.log10((band[i:i + hop] ** 2).mean() + 1e-12) for i in range(0, len(band) - hop, hop)])
ref = np.percentile(lev, 95)
at = lambda a, b: lev[max(0, int(round(a * 100))):max(int(round(a * 100)) + 1, int(round(b * 100)))]
print(f"{len(words)} words, {'the take\'s own stamps' if raw else 'stamps as used in the edit'}; loud voice {ref:.0f} dB")
bad = 0
for i, w in enumerate(words):
    s, e = w["start"], w["end"]
    prev = words[i - 1]["end"] if i else 0
    quiet = int((at(s, min(e, s + 0.5)) < ref - 32).argmin()) / 100                  # silence at the start of the word
    before = at(max(prev + 0.03, s - 0.4), s - 0.02) if s - prev > 0.09 else np.array([-99.0])
    early = (before > ref - 22).sum() / 100                                          # voice sounding between the words
    why = []
    if quiet >= 0.07 or (at(s, e) < ref - 32).all():
        why.append(f"starts in {max(quiet, 0.01):.2f} s of silence: the word is later")
    if early >= 0.06:
        why.append(f"{early:.2f} s of voice before its stamp: the word is earlier")
    if e - s < 0.045 and len(w["word"].strip(".,?!…")) > 2:
        why.append(f"only {e - s:.2f} s long")
    if why:
        bad += 1
        print(f"  look: {w['word']!r:14} {s:6.2f}-{e:.2f}  " + "; ".join(why))
print("no suspects" if not bad else f"{bad} suspects; read them off {out}")

if not pairs:
    for a in np.arange(0, max(0.5, len(v) / sr - 0.5), 7.0):
        pairs += [a, min(a + 7.0, len(v) / sr)]
PX, H = 260, 230
font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 17)
rows = []
for a, b in zip(pairs[::2], pairs[1::2]):
    _, _, P = signal.spectrogram(v[int(a * sr):int(b * sr)], sr, nperseg=256, noverlap=216, nfft=512)
    D = np.clip((10 * np.log10(P + 1e-12) + 95) / 60, 0, 1)[::-1]
    row = Image.new("RGB", (1840, H), "white")
    row.paste(Image.fromarray((255 * (1 - D)).astype("uint8")).resize((max(1, int((b - a) * PX)), H - 44)).convert("RGB"), (0, 44))
    d = ImageDraw.Draw(row)
    for k in range(int(np.ceil(a * 10)), int(b * 10) + 1):
        x = (k / 10 - a) * PX
        d.line([(x, H - (18 if k % 5 == 0 else 8)), (x, H)], fill="blue")
        if k % 5 == 0:
            d.text((x + 2, H - 20), f"{k / 10:.1f}", fill="blue", font=font)
    for i, w in enumerate(words):
        if a <= w["start"] < b:
            x, x2, y = (w["start"] - a) * PX, (w["end"] - a) * PX, 22 if i % 2 else 2
            d.line([(x, y), (x, H)], fill="red", width=2)
            d.line([(x2, 44), (x2, H)], fill=(0, 150, 0), width=1)
            d.text((x + 3, y), f"{w['word']} {w['start']:.2f}", fill="red", font=font)
    rows.append(row)
sheet = Image.new("RGB", (1840, H * len(rows)), "white")
for i, r in enumerate(rows):
    sheet.paste(r, (0, i * H))
sheet.save(out, quality=88)
print(f"{out}: {len(rows)} row(s)")
