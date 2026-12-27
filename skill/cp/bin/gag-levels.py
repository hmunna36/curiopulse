#!/usr/bin/env python3
"""How loud does each gag land next to the voice? (fold-at-this-line, 27 Dec 2026)

Usage: $PYTHON ~/.claude/skills/cp/bin/gag-levels.py <work_dir> "clap+0.03,pop,kn[0]:0.11,clang" [--hush heart_end,clang]
  cue            a name in timeline.json's cues; name[i] for a list; +0.03 = that much later; :0.11 = the window (0.2 s by default)
  --hush a,b     how much of the time between two cues is really silent (the mix under -45 dB): the hush before the payoff
Reads the stems and mix.wav audio.py wrote. Levels are RMS above 120 Hz in dB. Read it like this: a gag lands 0 to +3 dB over the
median word of the mix, the payoff's hit is the loudest of all, a filler (a harp, a whoosh) stays 2 to 8 dB under the voice.
"""
import json
import re
import sys

import numpy as np
import soundfile as sf
from scipy import signal

if len(sys.argv) < 3:
    sys.exit(__doc__)
W, spec = sys.argv[1], sys.argv[2]
hush = sys.argv[sys.argv.index("--hush") + 1].split(",") if "--hush" in sys.argv else None
T = json.load(open(f"{W}/timeline.json"))
cues = T["cues"]
mix, SR = sf.read(f"{W}/mix.wav")
sos = signal.butter(2, 120, "high", fs=SR, output="sos")
load = lambda p: signal.sosfilt(sos, sf.read(p)[0].mean(1))  # noqa: E731
st = {k: load(f"{W}/stems/{k}.wav") for k in ("voice", "sfx", "music")}
mix = signal.sosfilt(sos, mix.mean(1))


def level(x, t, d=0.2):
    y = x[max(0, int(t * SR)):int((t + d) * SR)]
    return 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9) if len(y) else -180.0


def cue(name):
    m = re.fullmatch(r"(\w+)(?:\[(\d+)\])?", name)
    if not m or m.group(1) not in cues:
        sys.exit(f"no cue {name!r}; the timeline has: {', '.join(sorted(cues))}")
    v = cues[m.group(1)]
    return v[int(m.group(2) or 0)] if isinstance(v, list) else v


words = [level(mix, w["start"], max(0.12, w["end"] - w["start"])) for w in T["words"]]
mid = float(np.median(words))
print(f"the voice in the mix: median word {mid:.1f} dB, loudest {max(words):.1f} dB")
rows = []
for part in spec.split(","):
    m = re.fullmatch(r"([\w\[\]]+)(?:\+([\d.]+))?(?::([\d.]+))?", part.strip())
    if not m:
        sys.exit(f"can't read {part!r}")
    t, d = cue(m.group(1)) + float(m.group(2) or 0), float(m.group(3) or 0.2)
    rows.append((m.group(1), t, level(mix, t, d), level(st["sfx"], t, d), level(st["voice"], t, d), level(st["music"], t, d)))
top = max(r[2] for r in rows)
for n, t, a, s, v, mu in rows:
    print(f"{n:14s} {t:6.2f} s   mix {a:6.1f} ({a - mid:+5.1f} to the voice)   sfx {s:6.1f}  voice {v:6.1f}  music {mu:6.1f}" + ("   <- the loudest" if a == top else ""))
if hush:
    a, b = cue(hush[0]), cue(hush[1])
    n = int((b - a) / 0.02)
    q = sum(level(mix, a + 0.02 * i, 0.02) < -45 for i in range(n)) * 0.02
    print(f"the hush {hush[0]} -> {hush[1]}: {b - a:.2f} s, of which {q:.2f} s under -45 dB")
