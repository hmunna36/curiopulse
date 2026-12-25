"""Can You Pinch the Skin on Your PALM? Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

The plan: a sunny camp groove (his motif: a marimba hook; the camper's: three music-box notes), the same groove muffled and
in the minor under the skin, a drive over the gorge. Dead stops: the slips after PALM and "Can't?", DOWN, GONE, the hang
time over the gorge, the held breath before the back blows up. A gag's whole sound plays only where nobody speaks (`put`):
under words only its edges (below 230 Hz and above 5.2 kHz) are let through.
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
    """skin or wool being stretched: a squeaky glide with a flutter"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = f0 * (f1 / f0) ** u * (1 + 0.02 * np.sin(2 * np.pi * 23 * u * dur))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)
    y *= 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 17 * u * dur + seed))
    y += 0.25 * filt(white(n, seed), "bandpass", (1500, 3800)) * u
    return y * np.minimum(1, np.minimum(u * 14, (1 - u) * 12))


def drum(f=150.0, dur=0.34, seed=0):
    """a tight skin struck like a drum"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 26)) / 26 * 4)) * np.exp(-t * 11) + 0.6 * np.sin(2 * np.pi * f * 1.59 * t) * np.exp(-t * 18)
    y += 0.5 * filt(white(n, seed), "bandpass", (700, 2600)) * np.exp(-t * 60)
    return fat(y, 1.8)


# ================================================================= ambience: a breezy meadow, the inside of a hand, a gorge
under = [(SHOT["ropes"], SHOT["fist"])]
gorge = [(SHOT["cliff"], SHOT["hurt"])]
meadow = [(0, SHOT["ropes"]), (SHOT["fist"], SHOT["cliff"]), (SHOT["hurt"], DUR)]
slow = 0.6 + 0.4 * np.sin(2 * np.pi * round(0.21 * DUR) / DUR * ar(N))
amb.x += pan_st(filt(pink(N, 4), "bandpass", (170, 420)) * 0.16 * slow + filt(white(N, 5), "highpass", 6800) * 0.010 * slow, 0) * gate(N, meadow, 0.06)
amb.x += pan_st(filt(brown(N, 6), "lowpass", 150) * 0.42 + filt(pink(N, 7), "bandpass", (110, 230)) * 0.10, 0) * gate(N, under, 0.05)
howl = filt(pink(N, 8), "bandpass", (240, 420)) * (0.35 + 0.30 * np.sin(2 * np.pi * 0.7 * ar(N))) + filt(white(N, 9), "highpass", 6200) * 0.02
amb.x += pan_st(howl, 0) * gate(N, gorge, 0.06)
gust = filt(pink(N, 12), "bandpass", (300, 420)) * 0.5 + filt(white(N, 13), "highpass", 5600) * 0.05
amb.x += pan_st(gust, 0.1) * gate(N, [(c["gust"], c["tent"])], 0.16)
for t0, f in [(c["easy"] - 0.26, 3700.0), (c["hurt_end"] + 0.18, 3300.0), (c["usually_end"] + 0.62, 4100.0)]:
    put(tweet(int(t0 * 10), f), t0, -33, 0.55)

# ================================================================= the test: the skin comes up like a tent
put(cut(rubber(0.34, 420, 760, 2), 0.34), 0.0, -27, 0.0, edge=-3)
put(fat(cork_pop(4, 760.0), 3.0), c["hand_end"] + 0.10, -9, -0.05)                                    # the camper looks out: pop, hello
for i, m in enumerate([84, 88, 91]):                                                         # its three notes
    put(cut(music_box(mtof(m), 0.5, 3 + i), 0.22, 0.12), c["easy_end"] + 0.03 + 0.075 * i, -13 - (i == 0), 0.1, edge=-14)

# ================================================================= the palm: it turns, the camper flips, the fingers slip: squeak, squeak, squeak
put(cut(whoosh(0.30, 240, 1300, 20, 0.6), 0.3), c["flip"] - 0.02, -21)
put(slide_whistle(0.34, 900, 2300), c["flip"], -30, -0.3, edge=-2)
put(fat(squeak(0.12, 1500, 2500)), c["slips"][0], -15, 0.1, edge=-4)
put(fat(squeak(0.13, 1700, 2900)), c["slips"][1], -13, 0.1)
put(fat(filt(snap(8), "highpass", 700)), c["slips"][1] + 0.12, -15, 0.12)
put(fat(squeak(0.15, 1900, 3300)), c["slips"][2], -12, 0.1)
put(fat(filt(snap(9), "highpass", 700)), c["slips"][2] + 0.13, -14, 0.12)
put(cut(rubber(0.55, 240, 420, 9), 0.55), c["pull"], -22, 0.0, edge=-2)
put(fat(cut(creak(0.24, 6, 110, 220), 0.22, 0.05), 2.0), c["cant_end"] + 0.03, -10, 0.0)

# ================================================================= the flap rolls up, the ropes go tight, everything slams down
put(ratchet(0.34, 22, 48, 4, edges=True), SHOT["ropes"] + 0.03, -17, -0.1, edge=0)
put(cut(whoosh(0.26, 300, 1500, 25, 0.8), 0.26), SHOT["ropes"] - 0.10, -20)
for i, t0 in enumerate([c["tug"] - 0.12, c["tug"] + 0.06, c["tug"] + 0.24]):
    put(cut(creak(0.18, 30 + i, 90 + 20 * i, 190 + 30 * i), 0.18), t0, -21, 0.1 * (-1) ** i, edge=2)
hit(c["land"], 2)
put(thump(0.40, 150, 44, 0.12, 3), c["land"], -7, 0, edge=0)
put(fat(twang(98.0, 0.30, 5, -0.04)), c["down_end"] + 0.01, -11, 0.0)                         # the ropes hum after the word
put(fat(twang(131.0, 0.24, 6, -0.03)), c["down_end"] + 0.09, -14, 0.3)

# ================================================================= the fist pulls the loose skin flat: TWANG
put(cut(rustle(0.22, 3), 0.22), c["make"], -30, 0.0, edge=0)
put(drum(170.0, 0.26, 2), c["twang"], -7, 0.0)
put(fat(twang(220.0, 0.26, 7, 0.10)), c["twang"] + 0.01, -10, 0.1)
put(fat(boop(0.10, 4)), c["twang"] + 0.21, -14, 0.15, edge=-3)                                 # the camper lands on its feet
put(fat(squeak(0.12, 1600, 2700)), c["slips2"][0], -18, 0.1, edge=-3)
put(fat(squeak(0.12, 1800, 3000)), c["slips2"][1], -17, 0.1, edge=-3)
put(fat(filt(snap(12), "highpass", 500), 3.4), c["again_end"] + 0.09, -6, 0.12)
for i, (t0, f) in enumerate(zip(c["drums"], [150.0, 190.0, 150.0, 215.0])):                   # tight as a drum: tom, tom, TOM TOM
    put(drum(f, 0.22, 4 + i), t0, -9, 0.1 * (-1) ** i, edge=0)

# ================================================================= the spare skin: it stretches under the camper's feet; the helmet; launched
for i in range(7):                                                                            # the picnic rattles along
    put(cut(glass_tink(40 + i, 2500 + 260 * (i % 3), 0.10), 0.09), c["spare"] + 0.04 + 0.135 * i, -20, 0.12 * (-1) ** i, edge=-2)
put(cut(rubber(0.95, 300, 620, 33), 0.93), c["spare"], -26, -0.1, edge=0)
put(fat(squeak(0.16, 2500, 3500), 2.0), c["skin_end"] + 0.05, -17, -0.1)                     # eek
put(fat(glass_tink(9, 1900, 0.18)), c["launch"] + 0.17, -16, 0.1, edge=-3)                    # the bowl lands on its head
put(drum(170.0, 0.30, 7), c["launch"], -10, 0.0, edge=1)
put(slide_whistle(0.55, 600, 3000), c["launch"] + 0.02, -24, 0.3, edge=-2)
put(fat(cut(filt(white(int(0.16 * SR), 31), "bandpass", (260, 1700)) * expdecay(int(0.16 * SR), 0.05), 0.16)), c["chute"], -4, 0.35)   # fwump

# ================================================================= a loose palm: the wool stretches a mile
put(cut(rubber(0.42, 260, 700, 21), 0.42), c["stretch"], -24, 0.0, edge=0)
put(fat(twang(262.0, 0.30, 9, 0.14)), c["palm2_end"] + 0.06, -6, 0.0)

# ================================================================= the gorge
put(cut(whoosh(0.36, 200, 1500, 41, 0.8), 0.36), SHOT["cliff"] - 0.20, -17, -0.2)
put(fat(gulp(3)), c["cliff_end"] + 0.05, -11, 0.0)
for i, t0 in enumerate([c["baggy"], c["baggy"] + 0.2, c["out1"], c["out1"] + 0.2]):
    put(cut(rustle(0.16, 50 + i), 0.16), t0, -27, 0.2 * (-1) ** i, edge=0)
put(fat(cork_pop(8, 560.0)), c["free"], -9, -0.3)                                             # one hand out, the other hand out
put(fat(cork_pop(9, 720.0)), c["free"] + 0.10, -9, 0.3)
for i, m in enumerate([79, 76]):                                                              # blink, blink
    put(cut(marimba(mtof(m), 0.16, 3 + i, 1.6), 0.13), c["look"] + 0.10 + 0.13 * i, -12, 0.0)
put(slide_whistle(0.44, 2700, 420), c["fall"], -15, 0.0, edge=-4)
put(cut(rustle(0.5, 61), 0.45, 0.2), SHOT["hurt"] - 0.02, -13, 0.0, edge=2)                   # into the bush
put(thump(0.30, 160, 50, 0.10, 8), SHOT["hurt"] + 0.0, -9, 0.0, edge=0)

# ================================================================= the hurt palm, the question, the held breath, the biggest hit
for t0 in np.arange(c["palm3"], c["guess"] + 0.02, 0.70):
    put(heartbeat(3, 1.0), float(t0), -17, 0.0, edge=2)
put(cut(whimper(4), 0.26, 0.08), c["hurt_end"] + 0.10, -15, 0.2)
for i, t0 in enumerate([c["which"], c["side"]]):
    put(cork_pop(20 + i, [840.0, 620.0][i]), t0, -22, [-0.1, 0.1][i], edge=0)
hit(c["poof"], 6)
put(thump(0.46, 170, 40, 0.16, 3), c["poof"], -2, 0.0, edge=0)
n = int(0.40 * SR)
puff = filt(white(n, 71), "bandpass", (220, 2400)) * expdecay(n, 0.09) + 0.7 * filt(white(n, 72), "lowpass", 700) * expdecay(n, 0.14)
put(fat(puff, 2.8), c["poof"], -5, 0.0)
put(fat(cut(boing(0.4, 120.0, 5), 0.30, 0.1)), c["poof"] + 0.03, -7, 0.0)
for i, (t0, f, g) in enumerate([(c["bounce"][0], 210.0, -6), (c["bounce"][1], 190.0, -10), (c["bounce"][2], 235.0, -14)]):
    put(fat(cut(boing(0.34, f, 10 + i), 0.24 if i else 0.15, 0.08)), t0, g, 0.25)
for i, m in enumerate([88, 91, 96]):                                                          # its three notes again, higher: a bed!
    put(cut(music_box(mtof(m), 0.6, 13 + i), 0.24, 0.12), c["bounce"][2] + 0.09 + 0.075 * i, -13, 0.25, edge=-14)

# ================================================================= the airbed leaks, the wind gets up, the camper has no tent
n = int(0.62 * SR)
leak = filt(white(n, 81), "bandpass", (900, 5200)) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * np.linspace(34, 15, n) * np.arange(n) / SR))) * np.linspace(1, 0.1, n)
put(fat(leak, 1.4), c["deflate"], -17, 0.0, edge=-2)
for i in range(7):                                                                            # the door cloth flaps
    put(cut(filt(white(int(0.05 * SR), 90 + i), "highpass", 5200), 0.05), c["gust"] + 0.02 + 0.105 * i, -33, 0.3, edge=0)
put(cut(whimper(7), 0.24, 0.08), c["needs"] + 0.33, -15, 0.0)
for i, m in enumerate([91, 88]):                                                              # two of the three notes, slower
    put(cut(music_box(mtof(m), 0.6, 23 + i), 0.13, 0.05), c["needs"] + 0.34 + 0.14 * i, -17, 0.0, edge=-14)
put(cut(whoosh(0.4, 500, 2400, 96, 0.8), 0.4), c["lose"], -20, 0.4, edge=0)                   # the tent is gone
put(fat(cork_pop(31, 980.0)), c["tent"] - 0.10, -20, -0.1, edge=0)                            # the wish pops up
put(cut(whoosh(0.5, 200, 700, 95, 0.8), 0.5), c["needs"] + 0.05, -27, 0.2)
put(cut(rubber(0.36, 260, 420 * 1.0, 2), 0.36), c["loop"] + 0.14, -19, 0.0, edge=-3)           # the skin comes up again, into frame 0
for i, s in enumerate(TL["shots"][1:]):
    if s["id"] not in ("ropes", "cliff", "drop", "hurt", "back", "loop", "gone", "loose"):
        put(cut(whoosh(0.24, 380 + 90 * (i % 4), 2200, 500 + i, 0.7), 0.24), s["start"] - 0.16, -25 if s["id"] != "fist" else -20)

SFX_LEVEL = -3.0
# ================================================================= the score, on a grid of whole bars
BPM, BEAT, BARS = fit_loop(DUR)
bar = 4 * BEAT
print(f"score: {BARS} bars at {BPM:.1f} BPM, a bar is {bar:.3f} s")
B = lambda k: k * bar  # noqa: E731
near = lambda t: B(round(t / bar))  # noqa: E731
b1, b2, b3, b4 = near(SHOT["ropes"]), near(SHOT["fist"]), near(SHOT["cliff"]), near(SHOT["hurt"])
print("sections:", [round(x, 2) for x in (b1, b2, b3, b4)])
groove(mus, 0.0, b1, BPM, ["F", "C"], gain=-5, seed=10, kick_on=True, snaps=True, arp=True, bass=True, padv=False, cutoff=900)
groove(mus, b1, b2, BPM, ["Dm"], gain=-4, seed=11, half=True, padv=False, snaps=False, cutoff=420)
groove(mus, b2, b3, BPM, ["F", "Bb", "C"], gain=-4, seed=12, padv=False, cutoff=900)
groove(mus, b3, b4, BPM, ["Dm", "A"], gain=-3, seed=13, padv=False, sixteen=True)
groove(mus, b4, DUR, BPM, ["Gm", "C", "F", "C"], gain=-5, seed=14, padv=False, cutoff=900)
hook = [(0, 77), (0.5, 81), (1.0, 84), (1.75, 82), (2.5, 81), (3.0, 79), (3.5, 77)]
riff(mus, hook, BEAT, t0=0.0, t1=b1, every=8.0, inst=lambda m, d, s: marimba(mtof(m), d, s), gain=-21.0)      # his hook
riff(mus, hook, BEAT, t0=b2, t1=b3, every=8.0, inst=lambda m, d, s: marimba(mtof(m), d, s), gain=-21.0)
shaker(mus, b2, b3, BEAT, gain=-31); shaker(mus, near(c["so"]), DUR, BEAT, gain=-32)
claps(mus, b2, b3, BEAT, gain=-27)
for i, m in enumerate([72, 76, 79]):                                                         # the last bar leads into the first
    mus.add(pan_st(marimba(mtof(m), 0.2, 70 + i), 0), DUR - BEAT * (0.75 - 0.25 * i), db(-20))
silence(mus, [(0.0, 0.10), (c["hand_end"] - 0.42, c["easy"] - 0.02), (c["slips"][0] - 0.04, c["tiny"] + 0.02), (c["down"] - 0.02, c["make"] - 0.02), (c["twang"] - 0.03, c["pinch2"] - 0.02), (c["again_end"] - 0.04, c["spare"] + 0.02),
              (c["palm2_end"] - 0.02, c["hanging"] - 0.02), (c["mit"] + 0.30, c["palm3"] + 0.02), (c["swells"] + 0.10, c["so"] + 0.05), (c["tent"] - 0.02, c["loop"] + 0.12)])



def lift(v):
    """the soft ends of two lines come up (hand. +4 dB, But +3 dB)"""
    g = np.zeros(len(v))
    for a, b, d in [(c["hand_end"] - 0.40, c["hand_end"] + 0.04, 4.5), (c["loose"] - 0.22, c["loose"] - 0.02, 4.0), (c["pinch2"] - 0.02, c["pinch2"] + 0.05, 3.0)]:
        i0, i1, k = int(a * SR), int(b * SR), int(0.03 * SR)
        w = np.ones(i1 - i0); w[:k] = np.linspace(0, 1, k); w[-k:] = np.linspace(1, 0, k)
        g[i0:i1] = np.maximum(g[i0:i1], d * w)
    return v * 10 ** (g / 20)


master(WORK, sfx, bed, mus, amb, voice_fx=lift, levels={"music": -14, "amb": -20, "sfx": SFX_LEVEL}, duck={"music": 0.72})
