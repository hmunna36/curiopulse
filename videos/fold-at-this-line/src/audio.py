"""Can You Fold Your Fingers at THIS Line? Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

The plan: a sneaky fairground groove in the minor (his motif: a marimba hook; the mole's: three music-box notes that fall), a hush with
a low drone for the crystal ball, a swoon in the major for the heart line. Dead stops: the fold and the HONK, "folded!", the ball
sliding in, the four knuckles, the held breath before the hinge lands, the second HONK. A gag's whole sound plays only where nobody
speaks (`put`): under words only its edges (below 230 Hz and above 5.2 kHz) are let through.
"""
import json
import os
import sys

import numpy as np

import sfxlib as L
from sfxkit import *  # noqa: F401,F403
from mixlib import master

WORK = sys.argv[1]
TL = json.load(open(os.path.join(WORK, "timeline.json")))
c = TL["cues"]
SHOT = {s["id"]: s["start"] for s in TL["shots"]}
END = {s["id"]: s["end"] for s in TL["shots"]}
DUR = TL["duration"]
N = int(round(DUR * SR))
L.set_length(N)
sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()
PAUSE = pause_mask(TL["words"], N, lead=0.02, tail=0.08, ramp=0.025)


def cut(x, dur, fo=0.03):
    """the first `dur` seconds of a sound, faded out"""
    n = min(x.shape[-1], int(dur * SR))
    y = np.array(x[..., :n], dtype=float)
    k = min(n, int(fo * SR))
    y[..., n - k:] *= np.linspace(1, 0, k)
    return y


def put(x, t, gain, pan=0.0, edge=-7.0, bus=None):
    """whole in the pauses, only its edges under words"""
    x = np.asarray(x, dtype=float)
    mono = x.mean(0) if x.ndim > 1 else x
    i0 = int(t * SR)
    m = np.zeros(len(mono))
    seg = PAUSE[max(0, i0):i0 + len(mono)]
    m[:len(seg)] = seg
    e = filt(mono, "highpass", 5200) + filt(mono, "lowpass", 230)
    (bus or sfx).add(pan_st(mono * m + e * (1 - m) * db(edge), pan), t, db(gain))


def fat(x, k=2.4):
    """soft-clipped: the same peak, more body, so a phone plays it"""
    x = np.asarray(x, dtype=float)
    x = x.mean(0) if x.ndim > 1 else x
    x = x / (np.abs(x).max() + 1e-9)
    return np.tanh(k * x) / np.tanh(k)


def hit(t, g=0.0):
    """the layered hit of a hitstop, made for a phone"""
    put(filt(snap(51), "highpass", 1800), t, -20 + g)
    put(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), t + 0.004, -16 + g)
    put(cut(cymbal(52, 0.45), 0.4), t + 0.01, -30 + g)


def rubber(dur, f0, f1, seed=0):
    """something soft being stretched: a squeaky glide with a flutter"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = f0 * (f1 / f0) ** u * (1 + 0.02 * np.sin(2 * np.pi * 23 * u * dur))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)
    y *= 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 17 * u * dur + seed))
    y += 0.25 * filt(white(n, seed), "bandpass", (1500, 3800)) * u
    return y * np.minimum(1, np.minimum(u * 14, (1 - u) * 12))


def horn(dur=0.30, f=300.0, seed=0, puff=True):
    """a rubber-bulb clown horn: a reed that jumps up as the bulb is squeezed and sags as it runs out: HONK (mono)"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    fr = f * (1 + 0.10 * np.exp(-t * 60) * -1 - 0.10 * u ** 3) * (1 + 0.006 * np.sin(2 * np.pi * 27 * t))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    src = sum(np.sin(k * ph + 0.3 * k) / k ** 0.55 for k in range(1, 22))
    y = 0.9 * filt(src, "bandpass", (520, 980)) + 1.0 * filt(src, "bandpass", (1250, 2100)) + 0.28 * src
    env = np.minimum(1, t / 0.007) * np.where(u < 0.72, 1.0 - 0.18 * u, np.clip((1 - u) / 0.28, 0, 1) ** 1.3 * 0.87)
    y = np.tanh(2.2 * y / (np.abs(y).max() + 1e-9)) * env
    if puff:
        y += 0.16 * filt(white(n, seed), "bandpass", (900, 4200)) * np.exp(-t * 26)
    return y / (np.abs(y).max() + 1e-9)


def clang(dur=0.5, f=410.0, seed=0, tau=0.10):
    """a heavy brass plate slammed onto a table: an anvil's inharmonic ring over a thud, short enough to leave the next word alone (mono)"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for r, a, k in [(1.0, 1.0, 1.0), (1.47, 0.7, 0.9), (2.09, 0.8, 0.8), (2.56, 0.55, 0.7), (3.61, 0.5, 0.55), (4.72, 0.35, 0.45), (6.1, 0.25, 0.35)]:
        y += a * np.sin(2 * np.pi * f * r * t + seed + r) * np.exp(-t / (tau * k))
    y += 0.9 * np.sin(2 * np.pi * (150 * t + 9 * (1 - np.exp(-t * 34)))) * np.exp(-t * 15)
    y += 0.8 * filt(white(n, seed + 5), "bandpass", (1400, 6200)) * np.exp(-t * 85)
    y = np.tanh(1.9 * y / (np.abs(y).max() + 1e-9))
    return y * np.clip((dur - t) / 0.05, 0, 1)


def shimmer(dur, seed=0, rate=26.0, lo=5400.0, hi=8400.0, up=True):
    """magic dust: a run of tiny glass notes, all above 5 kHz, so it can run under a line (mono)"""
    n = int(dur * SR)
    y = np.zeros(n + int(0.1 * SR))
    k = int(dur * rate)
    r = np.random.RandomState(seed)
    for i in range(k):
        u = i / max(1, k - 1)
        f = lo + (hi - lo) * (u if up else 1 - u) + r.uniform(-260, 260)
        g = glint(f, 0.08, seed + i)
        i0 = int(u * (n - len(g))) if n > len(g) else 0
        y[i0:i0 + len(g)] += g[:len(y) - i0] * r.uniform(0.5, 1.0)
    return y[:n]


def zipp(dur, f0, f1, seed=0):
    """a marker pulled across skin, or a zip: a rasp that speeds up, all of it above 5 kHz, so it can run under a line (mono)"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    ph = np.cumsum(70 + 90 * u) / SR
    y = filt(white(n, seed), "highpass", 5200) * (0.25 + 0.75 * (np.abs(np.sin(np.pi * ph)) ** 3))
    y += 0.5 * np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * u ** 1.4) / SR) * (0.4 + 0.6 * np.abs(np.sin(np.pi * ph)))
    return y / (np.abs(y).max() + 1e-9) * np.minimum(1, np.minimum(u * 20, (1 - u) * 9))


def harp(notes, step, seed=0):
    """a harp sweep (mono)"""
    out = np.zeros(int((len(notes) * step + 0.7) * SR))
    for i, m in enumerate(notes):
        g = pizz(mtof(m), 0.6, seed + i) + 0.5 * music_box(mtof(m), 0.6, seed + i)[:int(0.6 * SR)]
        i0 = int(i * step * SR)
        out[i0:i0 + len(g)] += g[:len(out) - i0]
    return out


# ================================================================= ambience: a fairground outside the tent; a hush inside the crystal ball
ball = [(SHOT["ball"], SHOT["flip"])]
tent = [(0, SHOT["ball"]), (SHOT["flip"], c["heart_end"] + 0.16), (c["clang"] + 0.30, DUR)]   # the hole: nothing at all before the hinge
slow = 0.6 + 0.4 * np.sin(2 * np.pi * round(0.21 * DUR) / DUR * ar(N))
crowd = filt(pink(N, 4), "bandpass", (180, 420)) * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * round(1.3 * DUR) / DUR * ar(N)))) * 0.20
amb.x += pan_st(crowd * slow + filt(white(N, 5), "highpass", 7000) * 0.006, 0) * gate(N, tent, 0.08)
amb.x += pan_st(filt(brown(N, 6), "lowpass", 160) * 0.40 + filt(pink(N, 7), "bandpass", (110, 230)) * 0.12, 0) * gate(N, ball, 0.06)

# ================================================================= the test: the line glows, the wand taps it
put(shimmer(0.55, 3, 22, up=True), 0.0, -23, 0.0, edge=0)
put(cut(whoosh(0.2, 300, 900, 2, 0.6), 0.2), 0.0, -26)
put(fat(glass_tink(5, 5600.0, 0.12)), c["this_w"] - 0.01, -24, -0.1, edge=0)
put(shimmer(0.42, 9, 30, up=False), c["this_w"], -20, 0.0, edge=2)
# the fold: down they come... HONK
put(cut(whoosh(0.18, 500, 1900, 21, 0.85), 0.17), c["clap"] - 0.15, -14, 0.0)
put(slap_hit(3), c["clap"], -10, 0.0)
hit(c["clap"] + 0.01, 3)
put(fat(horn(0.30, 311.0, 2), 1.6), c["clap"] + 0.035, -4.5, -0.15)
put(cut(rubber(0.40, 380, 760, 4), 0.38), c["nope_w"] + 0.02, -23, -0.2, edge=0)                # it pulls
put(fat(cork_pop(6, 640.0), 3.0), c["pop"], -10, -0.25, edge=-2)                                 # and comes out
put(thump(0.30, 170, 52, 0.10, 3), c["palm_w"], -10, 0.0, edge=1)                               # the fold lights up, low down in the palm
put(fat(cut(boing(0.30, 150.0, 4), 0.24, 0.08)), c["folded_end"] + 0.02, -9.5, 0.0)

# ================================================================= the crystal ball: it slides in; the light runs down his bones
put(cut(whoosh(0.34, 260, 1500, 31, 0.8), 0.34), SHOT["ball"] - 0.14, -15, -0.3)
put(fat(glass_tink(12, 1900.0, 0.18)), c["ball_in"] + 0.12, -15, -0.1)
put(shimmer(0.5, 21, 24, up=False), c["ball_in"] + 0.16, -20, 0.0, edge=1)
for i, m in enumerate([88, 84, 81]):                                                             # the mole's three notes, falling: ooh
    put(cut(music_box(mtof(m), 0.5, 23 + i), 0.13, 0.05), c["ball_in"] + 0.20 + 0.08 * i, -14, -0.3, edge=-14)
for i in range(7):                                                                               # the light runs down the bones
    put(cut(music_box(mtof(93 - 2 * i), 0.3, 40 + i), 0.12, 0.05), c["your_w"] + 0.04 + 0.13 * i, -22, 0.2 * (-1) ** i, edge=2)
put(slide(520, 240, 0.34, 0.0, 260), c["start_w"], -20, 0.0, edge=1)                             # past the line, on down
for i, t0 in enumerate(c["joints"]):                                                             # four joints: tick tick tick TOCK
    put(fat(lamp_pip([880.0, 988.0, 1175.0, 1480.0][i], 0.09, 60 + i)), t0, -19, 0.15 * (-1) ** i, edge=3)
put(fat(ding(93, 0.22, 7)), c["inside_end"] + 0.03, -17, 0.0, edge=-10)

# ================================================================= the back of the hand: it turns, the mole ducks; the knuckles, one note each
put(cut(whoosh(0.32, 300, 1700, 41, 0.7), 0.32), c["flip_w"] + 0.02, -17, 0.1)
put(fat(squeak(0.12, 1500, 2300)), c["flip_w"] + 0.30, -20, -0.4, edge=-2)
for i, (t0, m) in enumerate(zip(c["kn"], [76, 81, 84, 88])):
    put(fat(marimba(mtof(m), 0.22, 70 + i, 1.8), 1.8), t0, -9.0 + (0.5 if i == 3 else 0), 0.25 * (i - 1.5) / 1.5, edge=-1)
    put(filt(snap(80 + i), "highpass", 2200), t0, -27, 0.0, edge=0)
    put(fat(glass_tink(33 + i, 5400.0 + 500 * i, 0.16)), t0, -11, 0.25 * (i - 1.5) / 1.5, edge=2)
    if i < 3:
        put(cut(whoosh(0.16, 700, 2100, 77 + i, 0.8), 0.15), t0 + 0.05, -26, 0.0, edge=1)      # hop
put(cut(whoosh(0.22, 900, 300, 35, 0.4), 0.2), c["thats_w"], -20, 0.0, edge=1)                   # the hand shuts on the four lights...
put(shimmer(0.55, 33, 30, up=True), c["they_w"] + 0.02, -19, 0.0, edge=2)                        # ...and opens: the colour runs up the fingers
put(fat(ding(96, 0.20, 9)), c["start_end"] + 0.03, -17, 0.0, edge=-10)

# ================================================================= one stripe: the mole slides down his finger like a fireman, the hand turns, and the pole gets longer
put(slide_whistle(max(0.3, c["slid"] - c["so_w"] - 0.02), 2500, 800), c["so_w"] + 0.02, -21, -0.2, edge=2)
put(thump(0.18, 180, 70, 0.06, 5), c["slid"], -7, -0.3, edge=2)
put(fat(glass_tink(44, 5200.0, 0.12)), c["slid"], -14, -0.3, edge=2)                                 # it stops at the line
put(slide(900, 420, 0.16, 0.0, 290), c["kl_w"] - 0.02, -16, -0.3, edge=1)
put(shimmer(0.22, 57, 34, 5400, 7000, up=False), c["kl_w"], -15, -0.3, edge=3)
for i in range(3):                                                                               # the other three fingers show theirs
    put(fat(lamp_pip([784.0, 988.0, 1175.0][i], 0.09, 90 + i)), c["longer_w"] + 0.02 + 0.13 * i, -17, 0.15 * i, edge=3)
    put(fat(glass_tink(60 + i, 5600.0 + 600 * i, 0.12)), c["longer_w"] + 0.02 + 0.13 * i, -20, 0.15 * i, edge=2)
put(fat(cut(boing(0.42, 175.0, 8), 0.34, 0.1)), c["longer_end"] + 0.02, -9, -0.35)
put(fat(ding(88, 0.26, 3)), c["longer_end"] + 0.02, -15, 0.1)

# ================================================================= the heart line: a swoon
for i, t0 in enumerate(c["shut"]):                                                              # it shuts on the hat, twice
    put(cut(creak(0.24, 9 + i, 90, 170), 0.18, 0.05), t0 - 0.16, -21, 0.0, edge=2)
    put(thump(0.16, 200, 85, 0.05, 12 + i), t0, -12, -0.1, edge=1)
    put(fat(glass_tink(70 + i, 5300.0, 0.08)), t0, -23, -0.1, edge=0)
put(cut(harp([65, 69, 72, 77, 81, 84, 89], 0.034, 4), 0.34, 0.12), c["fold2_end"] + 0.01, -16, 0.1, edge=-12)
for i in range(9):                                                                               # hearts
    put(fat(boop(0.09, 20 + i, 500 + 60 * (i % 4), 760 + 70 * (i % 4))), c["palmr_w"] + 0.10 + 0.16 * i, -25, 0.3 * (-1) ** i, edge=2)
put(cut(music_box(mtof(89), 0.5, 5), 0.13, 0.08), c["heart_end"] + 0.02, -17, 0.2, edge=-12)

# ================================================================= nothing at all... then the hinge lands: the biggest hit of the Short
hit(c["clang"] + 0.01, 7)
put(thump(0.40, 165, 42, 0.13, 3), c["clang"], 0, 0.0, edge=0)
put(fat(clang(0.34, 392.0, 2, 0.085), 1.9), c["clang"], 2.5, 0.0)
for i, d in enumerate([0.40, 0.47, 0.56, 0.62, 0.71]):                                           # the hearts land like stones
    put(fat(filt(thump(0.09, 420, 210, 0.02, 11 + i), "highpass", 180)), c["clang"] + d, -22, 0.35 * (-1) ** i, edge=4)
put(fat(creak(0.56, 5, 74, 190, (520, 1150, 2100)), 2.2), c["creak"], -3.5, 0.0)                 # it needs oil
put(cricket(4, 3), c["creak"] + 0.60, -25, 0.5, edge=-6)

# ================================================================= new lines for sale
put(cut(whoosh(0.30, 300, 1600, 61, 0.8), 0.30), SHOT["gear"] - 0.16, -17, 0.3)
put(shimmer(0.30, 51, 30, 5400, 7600), c["paid_w"] - 0.02, -19, 0.4, edge=3)                     # the sign: ting
put(fat(slap_hit(9)), c["surg_w"] - 0.03, -15, -0.2, edge=2)                                     # the mask snaps on
_t0 = SHOT["draw"] - 0.04                                                                       # four gold lines: zip, zip, zip, zip (scenes.js SC.draw)
_st = (c["boop"] - 0.22 - _t0) / 4
for i in range(4):
    put(zipp(_st * 0.82, 5400 + 300 * i, 7600 + 500 * i, 90 + i), _t0 + i * _st, -11, -0.35 + 0.1 * i, edge=0)
    put(squeak(min(0.16, _st * 0.8), 1500 + 260 * i, 2500 + 300 * i), _t0 + i * _st, -19, -0.35 + 0.1 * i, edge=2)
    put(shimmer(0.16, 71 + i, 36, 5400 + 500 * i, 7400 + 500 * i), _t0 + (i + 0.84) * _st, -18, -0.3, edge=3)
put(fat(horn(0.34, 392.0, 5), 1.6), c["boop"] + 0.03, -4.0, 0.0)                                 # his turn: HONK
hit(c["boop"] + 0.02, 0)

put(fat(slap_hit(23)), c["stick"], -8, 0.15, edge=-6)                                           # and the plaster: pat

# ================================================================= he offers the palm again
put(fat(cork_pop(9, 980.0), 2.6), c["reads_w"] - 0.02, -7, 0.2, edge=3)                          # the plaster pops off: he has an idea
put(fat(glass_tink(47, 6200.0, 0.16)), c["reads_w"] - 0.02, -10, 0.2, edge=2)
put(cut(whoosh(0.34, 260, 1100, 81, 0.7), 0.34), c["your3_w"] - 0.10, -23, 0.0, edge=0)
for i, m in enumerate([88, 84, 81]):                                                             # the mole's three notes, falling
    put(cut(music_box(mtof(m), 0.5, 13 + i), 0.13, 0.05), c["palm3_end"] + 0.05 + 0.09 * i, -15, -0.3, edge=-14)
put(cut(whoosh(0.36, 280, 1300, 91, 0.75), 0.36), c["loop"] - 0.02, -21, 0.0)
for i, s in enumerate(TL["shots"][1:]):
    if s["id"] not in ("clap", "ball", "gear", "hinge", "loop", "nope", "fold", "button", "longer", "draw", "knuck"):
        put(cut(whoosh(0.24, 380 + 90 * (i % 4), 2200, 500 + i, 0.7), 0.24), s["start"] - 0.16, -26)

# ================================================================= the score, on a grid of whole bars
BPM, BEAT, BARS = fit_loop(DUR)
bar = 4 * BEAT
print(f"score: {BARS} bars at {BPM:.1f} BPM, a bar is {bar:.3f} s")
near = lambda t: round(t / bar) * bar  # noqa: E731
b1, b2, b3, b4 = near(SHOT["ball"]), near(SHOT["flip"]), near(SHOT["fold"]), near(SHOT["gear"])
print("sections:", [round(x, 2) for x in (b1, b2, b3, b4)])
groove(mus, 0.0, b1, BPM, ["Am", "E"], gain=-5, seed=10, padv=False, cutoff=900)
groove(mus, b1, b2, BPM, ["Dm", "E"], gain=-5, seed=11, half=True, padv=False, snaps=False, kick_on=False, cutoff=420)
drone(mus, b1, b2, [38, 45, 53], cutoff=360, gain=-27, seed=3)
groove(mus, b2, b3, BPM, ["Am", "Dm", "E", "Am"], gain=-4, seed=12, padv=False, cutoff=900)
groove(mus, b3, b4, BPM, ["F", "C"], gain=-5, seed=13, half=True, padv=True, snaps=False, cutoff=520)
groove(mus, b4, DUR, BPM, ["Am", "Dm", "E", "E"], gain=-4, seed=14, padv=False, cutoff=900)
hook = [(0, 81), (0.5, 80), (1.0, 81), (1.75, 84), (2.5, 83), (3.0, 80), (3.5, 76)]              # a sneaky turn round A
riff(mus, hook, BEAT, t0=0.0, t1=b1, every=8.0, inst=lambda m, d, s: marimba(mtof(m), d, s), gain=-21.0)
riff(mus, hook, BEAT, t0=b2, t1=b3, every=8.0, inst=lambda m, d, s: marimba(mtof(m), d, s), gain=-21.0)
riff(mus, hook, BEAT, t0=b4, t1=DUR, every=8.0, inst=lambda m, d, s: marimba(mtof(m), d, s), gain=-21.0)
shaker(mus, b2, b3, BEAT, gain=-32); shaker(mus, b4, DUR, BEAT, gain=-32)
claps(mus, b2, b3, BEAT, gain=-28)
for i, m in enumerate([76, 80, 83]):                                                            # the last bar leads into the first
    mus.add(pan_st(marimba(mtof(m), 0.2, 70 + i), 0), DUR - BEAT * (0.75 - 0.25 * i), db(-20))
silence(mus, [(0.0, 0.10), (c["line_end"] - 0.10, c["palm_w"] - 0.02), (c["folded_end"] - 0.02, c["your_w"] + 0.02), (c["inside_end"] - 0.03, c["flip_w"] + 0.04), (c["kn"][0] - 0.05, c["thats_w"] + 0.02),
              (c["longer_end"] - 0.02, c["fold2"] - 0.03), (c["heart_end"] - 0.02, c["people_w"] + 0.05), (c["boop"] - 0.04, c["someone_w"] - 0.02), (c["palm3_end"] - 0.02, c["loop"] + 0.02)])

master(WORK, sfx, bed, mus, amb, levels={"music": -14, "amb": -20, "sfx": -3.0}, duck={"music": 0.72})
