"""Can You Flip Your Hand WITHOUT Moving Your Arm? Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

The plan: a sneaky pizzicato groove for the test (his motif: a marimba hook), a scratch beat while the bone spins, jungle
drums outside (her motif: a low brass blat and a coo). Dead stops: the crash and "Can't?", LEGS, the door (mom, the scream,
the SLAM), the long hold before CLAP, the doorbell. A gag's whole sound plays only where nobody speaks (`put`): under words
only its edges (below 230 Hz and above 5.2 kHz) are let through.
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


def hit(t, g=0.0):
    """the layered hit of a hitstop, made for a phone"""
    put(filt(snap(51), "highpass", 1800), t, -20 + g)
    put(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), t + 0.004, -16 + g)
    put(cut(cymbal(52, 0.45), 0.4), t + 0.01, -30 + g)


def one_clap(seed, size=1.0):
    """two big scaly palms: three slaps a few ms apart over a soft thud, soft-clipped so a phone plays it"""
    n = int(0.26 * SR)
    y = np.zeros(n)
    for i, (d, g) in enumerate([(0.0, 1.0), (0.007, 0.8), (0.015, 0.7)]):
        s = np.asarray(slap_hit(seed + i), dtype=float)
        s = s.mean(0) if s.ndim > 1 else s
        k = int(d * SR)
        m = min(len(s), n - k)
        y[k:k + m] += g * s[:m]
    b = filt(filt(white(n, seed + 9), "highpass", 500), "lowpass", 1500) * expdecay(n, 0.035)
    y = y / (np.abs(y).max() + 1e-9) + 0.8 * size * b / (np.abs(b).max() + 1e-9)
    y = np.tanh(2.6 * y) / np.tanh(2.6)
    return y / (np.abs(y).max() + 1e-9)


# ================================================================= ambience: the hut, the jungle outside
inside = [(0, SHOT["real"]), (SHOT["safe"], DUR)]
outside = [(SHOT["real"], c["only_end"]), (c["claps"][0], SHOT["safe"])]
amb.x += pan_st(filt(brown(N, 1), "lowpass", 210), 0) * 0.30 * gate(N, inside)
jungle = filt(pink(N, 4), "bandpass", (180, 420)) * 0.18 + filt(white(N, 5), "highpass", 6500) * 0.012 * (1 + 0.6 * np.sin(2 * np.pi * 7.0 * ar(N)))
amb.x += pan_st(jungle, 0) * gate(N, outside, 0.05)
for t0, f in [(15.05, 3900.0), (16.86, 3500.0), (19.02, 4200.0)]:
    if SHOT["real"] < t0 < c["only_end"]:
        put(tweet(int(t0 * 10), f), t0, -33, 0.5)

# ================================================================= the hook: an egg on an arm
put(cut(whoosh(0.30, 260, 1500, 20, 0.6), 0.28), 0.0, -20)
for i, t0 in enumerate([c["over_end"] + 0.03, c["over_end"] + 0.15, c["over_end"] + 0.25]):       # it rocks on the arm: tok, tok, tok
    put(cut(marimba([330, 294, 262][i], 0.14, 3 + i, 1.4), 0.11), t0, -11 - i, 0.15)
put(slide_whistle(0.62, 2600, 700), c["leave"], -27, -0.1, edge=-2)
put(cut(pot_smash(7), 0.38, 0.12), c["crash"], -8, -0.1)
put(cut(ice_crack(0.4, 3), 0.3, 0.1), c["crash"] + 0.02, -13, 0.1)
put(np.tanh(3 * filt(cut(chop(9, 1.0), 0.14, 0.05), "bandpass", (500, 3200))) * 1.6, c["crash"], -9)

# ================================================================= the hatching
put(cork_pop(3, 760.0), c["hatch"], -15, 0.2, edge=-3)
put(tweet(11, 2500.0), c["cant_end"] + 0.05, -7, 0.25)
put(cut(whoosh(0.2, 500, 2600, 23, 0.6), 0.2), SHOT["oops"] - 0.12, -24)

# ================================================================= his arm turns to glass; shoes; legs
for i, f in enumerate([5400, 6100, 6900, 7800]):
    put(glint(f, 0.09, 30 + i), c["glass"] + 0.045 * i, -27, -0.2, edge=0, bus=bed)
for i, t0 in enumerate([c["two"], c["two"] + 0.09]):
    put(glint([5600, 7100][i], 0.12, 40 + i), t0, -25, -0.2, edge=0, bus=bed)
for i, t0 in enumerate([c["shoes"] + 0.02, c["shoes"] + 0.14]):
    put(cork_pop(8 + i, 900.0 + 160 * i), t0, -19, -0.2, edge=-1)
put(cut(whoosh(0.34, 180, 900, 25, 0.6), 0.34), c["cross"], -22, -0.1)
hit(c["land"], -4)
put(cut(squeak(0.16, 1500, 2300), 0.16), c["ahem"] + 0.02, -14, -0.15)                             # sneaker on sneaker
put(cut(squeak(0.09, 1900, 1500), 0.09), c["ahem"] + 0.19, -18, -0.15)

# ================================================================= grab your elbow; the baby copies: clap, clap
put(slap_hit(3), c["grip"], -20, -0.2)
for i, t0 in enumerate([c["flip2"], c["flip2"] + 0.38]):
    put(cut(whoosh(0.22, 240, 1000, 60 + i, 0.6), 0.22), t0, -26, -0.2)
for i, t0 in enumerate(c["bclap"]):
    s = filt(one_clap(70 + i, 0.3), "highpass", 1100)
    put(np.tanh(2.2 * cut(s, 0.11, 0.05)), t0, -7, 0.4)

# ================================================================= the wheel in the elbow: he scratches his own arm bone
for i, t0 in enumerate(c["scr"]):
    s = scratch(0.23, 80 + i)
    s = s if i % 2 == 0 else s[::-1].copy()
    put(cut(s, 0.23, 0.04), t0, -15, 0.12 * (-1) ** i, edge=-1.5)
put(cut(scratch(0.15, 95), 0.15), c["there_end"] + 0.02, -10, -0.1)
put(cut(scratch(0.13, 96)[::-1].copy(), 0.13), c["there_end"] + 0.15, -11, 0.1)
put(lamp_pip(1318.0, 0.09, 5), c["spin"] + 0.14, -28, 0.2, edge=-2)
put(cut(chop(21, 0.8), 0.12, 0.05), SHOT["real"] + 0.34, -24, -0.4)                                   # the sign swings in on its ropes

# ================================================================= the doorknob, mom, the slam
put(ratchet(0.52, 16, 30, 4, edges=True), c["turn"], -20, 0.3, edge=0)
put(lock_snap(5), c["click"], -7, 0.35, edge=5)
put(cut(creak(0.62, 6, 90, 210), 0.60, 0.1), c["open"] + 0.03, -7, 0.1, edge=-8)
n = int(0.36 * SR)
raaah = np.asarray(growl(0.36, 5, 96.0))[:n] * 1.0
for x, g in [(honk(0.34, 640.0, 420.0, 3), 0.8), (scream(0.34, 9, 860.0), 0.55)]:
    x = np.asarray(x, dtype=float); x = x.mean(0) if x.ndim > 1 else x
    m = min(len(x), len(raaah)); raaah[:m] = raaah[:m] / (np.abs(raaah).max() + 1e-9) + g * x[:m] / (np.abs(x).max() + 1e-9)
raaah = np.tanh(1.8 * raaah / (np.abs(raaah).max() + 1e-9))
put(cut(raaah, 0.24, 0.05), c["scream"], -9, 0.0)
put(thump(0.40, 170, 46, 0.12, 3), c["slam"], -4)
put(cut(chop(4, 1.0), 0.2), c["slam"], -6)
put(np.tanh(3.0 * filt(cut(chop(14, 1.0), 0.26, 0.12), "bandpass", (280, 1500))), c["slam"], -8)
put(cut(filt(crack(0.22, 5, 0.05, 700), "lowpass", 5200), 0.2), c["slam"], -8)
put(cut(ratchet(0.26, 40, 14, 8), 0.24), c["slam"] + 0.07, -24, 0.3)                                  # the knob rattles after it

# ================================================================= outside: the raptor and the knob
put(cut(hum_voice(0.26, 210.0, 4) * np.linspace(0.4, 1, int(0.26 * SR))[: int(0.26 * SR)] if False else slide(250, 430, 0.24, 0.0, 2400, 5), 0.24), c["couldnt_end"] + 0.06, -9, -0.1)   # hm?
for i, f in enumerate([5600, 6600]):
    put(glint(f, 0.1, 50 + i), c["its"] + 0.05 * i, -27, 0, edge=0, bus=bed)
put(creak(0.42, 11, 160, 260), c["never"], -24, 0.0, edge=2)
put(np.tanh(2.0 * filt(cut(buzzer(0.26), 0.24, 0.05), "highpass", 320)), c["crossed_end"] + 0.02, -10)
put(glint(6800, 0.2, 60), c["knob2"] + 0.16, -22, 0.4, edge=0, bus=bed)
put(np.tanh(2.2 * twang(196.0, 0.42, 3, -0.05)), c["knob2_end"] + 0.02, -9, 0.0)                                      # the stand-off

# ================================================================= CLAP
for i, t0 in enumerate(c["claps"]):
    s = one_clap(20 + 3 * i, 1.0)
    if t0 < SHOT["safe"]:
        put(s, t0, [-1.5, -5.0][min(i, 1)], [0.0, 0.05][min(i, 1)])
    else:                                                                                              # heard through the door
        put(filt(s, "lowpass", 900), t0, -9 - 2 * (i - 2), 0.2)
        put(cut(filt(one_clap(90 + i, 0.3), "highpass", 1100), 0.1, 0.05), t0 + 0.02, -17, 0.45)       # and the baby joins in
hit(c["claps"][0], 1)

# ================================================================= inside again: phew, the doorbell, mama?
for i, (f, t0, d) in enumerate([(659.3, c["bell"], 0.30), (523.3, c["bell"] + 0.22, 0.34)]):
    b = bell(f, d + 0.1, 0.35) + 0.5 * chime(f * 2, d + 0.1)[: int((d + 0.1) * SR)] if False else bell(f, d + 0.1, 0.35)
    put(cut(b, d, 0.10), t0, -11, 0.15)
put(cut(whimper(4), 0.26, 0.08), c["do1_end"] + 0.03, -15, 0.2)
put(cut(whoosh(0.3, 260, 900, 77, 0.8), 0.3), c["cut_melt"], -27, 0.0)
for i, s in enumerate(TL["shots"][1:]):
    if s["id"] not in ("oops", "slam", "clap", "loop", "mom"):
        put(cut(whoosh(0.24, 380 + 90 * (i % 4), 2200, 500 + i, 0.7), 0.24), s["start"] - 0.16, -25 if s["id"] not in ("grab", "real", "safe") else -20)

SFX_LEVEL = -3.0
# ================================================================= the score, on a grid of whole bars
BPM, BEAT, BARS = fit_loop(DUR)
bar = 4 * BEAT
print(f"score: {BARS} bars at {BPM:.1f} BPM, a bar is {bar:.3f} s")
B = lambda k: k * bar  # noqa: E731
groove(mus, 0.0, B(3), BPM, ["Dm", "Gm", "A"], gain=-5, seed=10, kick_on=True, snaps=True, arp=True, bass=True, padv=False, cutoff=900)
groove(mus, B(3), B(5), BPM, ["F", "C"], gain=-4, seed=11, padv=False, cutoff=900)
groove(mus, B(5), B(6), BPM, ["Dm"], gain=-3, seed=12, padv=False, sixteen=True)
groove(mus, B(6), B(8), BPM, ["Gm", "Dm"], gain=-4, seed=13, half=False, padv=False)
groove(mus, B(8), B(10), BPM, ["Gm", "A"], gain=-5, seed=14, half=True, padv=False, snaps=False)
groove(mus, B(10), DUR, BPM, ["F", "A"], gain=-4, seed=15, padv=False, cutoff=900)
riff(mus, [(0, 74), (0.5, 77), (1.0, 76), (1.75, 74), (2.5, 69), (3.0, 72), (3.5, 74)], BEAT, t0=0.0, t1=B(6), every=8.0, inst=lambda m, d, s: marimba(mtof(m), d, s), gain=-21.0)   # his hook
claps(mus, B(4), B(5), BEAT, gain=-27)
shaker(mus, B(6), B(8), BEAT, gain=-30); shaker(mus, B(10), DUR, BEAT, gain=-32)
for t0 in (SHOT["real"] + 0.02, B(8)):                                                                  # hers: a low blat
    bwomp(mus, t0, 34, -15.0)
for i, m in enumerate([69, 73, 76]):                                                                   # the last bar leads into the first
    mus.add(pan_st(marimba(mtof(m), 0.2, 70 + i), 0), DUR - BEAT * (0.75 - 0.25 * i), db(-20))
silence(mus, [(0.0, 0.10), (c["over_end"] + 0.0, c["without"] + 0.05), (c["crash"] - 0.05, c["cant_end"] + 0.42), (c["legs_w"] - 0.02, c["grab"] + 0.02),
              (c["again_end"] - 0.02, SHOT["spin"]), (c["knob_end"] - 0.30, SHOT["real"] - 0.02), (c["crossed_end"] - 0.02, c["against"] - 0.02),
              (c["knob2_end"] - 0.02, c["safe_w"] - 0.02), (c["bell"] - 0.05, c["whatever"] + 0.02)])

master(WORK, sfx, bed, mus, amb, levels={"music": -14, "amb": -20, "sfx": SFX_LEVEL}, duck={"music": 0.72})
