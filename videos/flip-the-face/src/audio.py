"""This Face Looks FINE. Now Flip Your Phone: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

The places: a room on Christmas Eve (a hush, a far wind in the chimney), the FACE CHECK desk (a low office hum), a lab.
Him: the sleigh-bell groove with a music box. The chimp: hoots, bells on its suit. The brain: a small desk bell and its stamp.
Dead stops (direction.md rule 16): the viewer's flip (a clock, then the chimp's scream), the features clicking round, the turn of
the wheel (ratchet and roll instead of the score), "right?", full silence before FINE! (then the biggest hit), the second before the
chimp's scream, and its "shhh".
A sound that sits under a word is "edges" (only below ~250 Hz and above 5.2 kHz) or very quiet.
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
c = C = TL["cues"]
SHOT = {s["id"]: s["start"] for s in TL["shots"]}
END = {s["id"]: s["end"] for s in TL["shots"]}
DUR = TL["duration"]
N = int(round(DUR * SR))
L.set_length(N)
tt = ar(N)
sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()


def hp(x, f=5200):
    return filt(x, "highpass", f)


def lo(x, f=230):
    return filt(x, "lowpass", f)


def on_shots(ids, smooth=0.12):
    g = np.zeros(N)
    for sid in ids:
        i0, i1 = span(SHOT[sid], END[sid])
        g[max(0, i0):max(0, i1)] = 1
    k = int(smooth * SR)
    return np.convolve(g, np.ones(k) / k, "same")


def bells(t, gain, seed, n=3, step=0.07, pan=0.0):          # the chimp's suit
    for k in range(n):
        sfx.add(sleigh(0.14, seed + k), t + k * step, db(gain - 2 * k))


def swish(t, a, b, seed, gain, dur=0.32, side=1):           # a whip pan
    sfx.add(pan_st(whoosh(dur, a, b, seed, 0.86), np.linspace(-0.8 * side, 0.8 * side, int(dur * SR))), t - dur * 0.72, db(gain))


# ================================================================= ambience
g_room = on_shots(["hook", "flip", "answer", "upside", "stop", "wheel", "side", "right", "button", "loop"])
g_desk, g_lab = on_shots(["why", "alarm", "count", "two", "fine"]), on_shots(["chimp", "chimp2"])
wind = np.stack([filt(pink(N, s), "bandpass", [140, 420]) * (0.55 + 0.45 * np.sin(2 * np.pi * (3 + s) / DUR * tt + s)) for s in (2, 3)])
amb.x += wind * 0.10 * g_room
amb.x += np.stack([hp(pink(N, s), 5200) for s in (4, 5)]) * 0.02 * g_room
amb.x += pan_st(lo(buzz(N, 60, 7, 0.15), 210), 0) * 0.30 * g_desk + np.stack([hp(pink(N, s), 6000) for s in (6, 8)]) * 0.016 * g_desk
amb.x += pan_st(lo(brown(N, 9), 170) * 0.30, 0) * g_lab + np.stack([hp(pink(N, s), 6500) for s in (12, 13)]) * 0.014 * g_lab

# ================================================================= the hook: he has just come down the flue
sfx.add(lo(boing(0.5, 120, 10)), 0.02, db(-17))                                                 # he bounces (low: it sits under "This face")
sfx.add(hp(rustle(0.4, 11), 5200), 0.03, db(-24), pan=0.2)                                      # soot
sfx.add(lo(thump(0.3, 210, 70, 0.07, 12)), c["fine0"] + 0.03, db(-9))                          # the mark: FINE (low + a tick on the word)
sfx.add(slap_hit(13, edges=True), c["fine0"] + 0.03, db(-15), pan=0.3)
sfx.add(ding(88, 0.22, 14, 1.4), c["fine0_end"] + 0.03, db(-22), pan=0.3)
sfx.add(pan_st(hp(whoosh(0.34, 1200, 6000, 20, 0.7), 5000), np.linspace(-0.5, 0.5, int(0.34 * SR))), c["flip"] + 0.02, db(-14))   # the phone turns over
sfx.add(pan_st(whoosh(0.30, 700, 3600, 21, 0.7), np.linspace(0.5, -0.5, int(0.30 * SR))), c["phone_end"] + 0.02, db(-21))
# the viewer's flip: a clock, the chimp dropping in, its card, its scream
for k in range(6):
    if abs(c["phone_end"] + 0.26 + 0.34 * k - c["yell"]) > 0.5 or c["phone_end"] + 0.26 + 0.34 * k < c["yell"]:
        sfx.add(lamp_pip(2300 if k % 2 else 1900, 0.03, 24 + k, 0), c["phone_end"] + 0.26 + 0.34 * k, db(-25))
sfx.add(pan_st(slide_whistle(0.3, 1700, 900), 0.4), c["chimpin"] + 0.02, db(-24))
bells(c["chimpin"] + 0.24, -17, 30, 4)
sfx.add(chimp_hoot(0.16, 300, 420, 33), c["chimpin"] + 0.42, db(-17), pan=0.45)                 # "ook?"
sfx.add(chimp_scream(0.56, 34), c["yell"] + 0.01, db(-11), pan=0.4)
sfx.add(cork_pop(35), c["yell"] + 0.08, db(-20))
sfx.add(cork_pop(36, 820.0), c["roll"] - 0.60, db(-17))                                          # the card turns to FLIP BACK!
# the picture turns over: up to the first word, then only the edges
rl = c["roll"]
sfx.add(pan_st(whoosh(0.42, 260, 2600, 40, 0.8), np.linspace(-0.7, 0.7, int(0.42 * SR))), rl - 0.12, db(-9))
sfx.add(lo(thump(0.8, 170, 42, 0.26, 41)), rl + 0.27, db(-8))
hs = horror_stab(0.5, 42)
sfx.add(hp(hs, 5200) if hs.ndim == 1 else np.stack([hp(h, 5200) for h in hs]), rl + 0.26, db(-14))
sfx.add(lo(buzz(int(1.0 * SR), 55, 43, 0.4), 200) * np.linspace(1, 0, int(1.0 * SR)), rl + 0.3, db(-14))
for k, (cue, pn) in enumerate((("eyes", -0.2), ("mouth", 0.2))):                              # the cuts ring his eyes, his mouth
    sfx.add(hp(snip(44 + k), 5200), c[cue] - 0.03, db(-15), pan=pn)
sfx.add(lo(thump(0.2, 200, 90, 0.05, 47)), rl + 1.05, db(-18), pan=-0.4)                      # the FINE mark hits the floor
sfx.add(chimp_hoot(0.14, 420, 330, 48), c["mouth_end"] + 0.03, db(-24), pan=-0.5)               # a whimper, in the pause
# "upside DOWN": an eye, the other eye, the mouth turn round (edges: she is speaking), and he is right: a chord; then they spring back
sn = c["set"]
sfx.add(lo(thump(0.6, 170, 46, 0.2, 49)), c["down"] + 0.02, db(-7))                            # DOWN! on the awful face
for k, cue in enumerate(("tw1", "tw2", "tw3")):
    sfx.add(ratchet(0.12, 60, 40, 50 + k, edges=True), c[cue], db(-15), pan=(-0.3, 0.3, 0)[k])
    sfx.add(lock_snap(50 + k, edges=True), c[cue] + 0.15, db(-11), pan=(-0.3, 0.3, 0)[k])
    sfx.add(lo(thump(0.16, 220, 110, 0.04, 53 + k)), c[cue] + 0.15, db(-13))
for k, m in enumerate((84, 88, 91, 96)):
    sfx.add(hp(ding(m, 0.4, 56 + k, 1.6), 3400), sn + 0.02 + 0.05 * k, db(-18), pan=-0.3 + 0.2 * k)
sfx.add(ding(88, 0.26, 59, 1.4), c["down_end"] + 0.02, db(-20))
sfx.add(boing(0.24, 230, 60), c["back"], db(-10))

# ================================================================= the wheel
swish(SHOT["stop"], 300, 3400, 70, -12)
sfx.add(hp(whoosh(0.2, 1500, 7000, 170, 0.8), 5200), c["stopw"] - 0.24, db(-13), pan=-0.5)      # up goes the paddle
sfx.add(slap_hit(171, edges=True), c["stopw"] - 0.01, db(-10), pan=-0.5)
bells(c["stopw"] - 0.05, -15, 71, 2)
t0, t1 = c["turn0"], c["turn1"]
gate_full = pause_mask(TL["words"], N)
rat = np.zeros(N); i0 = int(t0 * SR); y = ratchet(t1 - t0, 11, 11, 72); rat[i0:i0 + len(y)] = y[: N - i0]                        # one speed: 11 pegs a second
rat_e = np.zeros(N); y = ratchet(t1 - t0, 11, 11, 72, edges=True); rat_e[i0:i0 + len(y)] = y[: N - i0]
sfx.add(rat * gate_full, 0, db(-17)); sfx.add(rat_e, 0, db(-20))
dr = drumroll(c["just"] - c["creepy_end"] - 0.10, 73)
sfx.add(np.stack([dr, np.roll(dr, 90)]), c["creepy_end"] + 0.02, db(-21))
sfx.add(pan_st(riser(c["just"] - c["creepy_end"] - 0.08, 74, 160, 620), 0), c["creepy_end"], db(-24))
sfx.add(lo(tone(74, 2.6) * np.linspace(0.2, 1, int(2.6 * SR)), 200), c["creepy_end"] - 0.6, db(-19))
sfx.add(hp(pew(0.5, 75, 3000, 7000), 5200), c["just"], db(-20), pan=-0.3)                       # the arc is drawn
sfx.add(np.stack([glint(5800, 0.16, 76), glint(6200, 0.16, 77)]), c["sideways"], db(-14))       # the lab's mark
sfx.add(lamp_pip(1320, 0.12, 78), c["sideways_end"] + 0.03, db(-19), pan=-0.3)
# "right?": two eyelids, coming up from below
sfx.add(squeak(0.13, 900, 1500), c["right"] - 0.20, db(-20)); sfx.add(squeak(0.14, 1500, 1000), c["right_end"] + 0.05, db(-22))
sfx.add(lo(thump(0.6, 150, 48, 0.2, 79)), c["right_end"] + 0.2, db(-14))

# ================================================================= FACE CHECK
swish(SHOT["why"] - 0.05, 3200, 320, 80, -14, dur=0.28, side=-1)
D3 = (END["why"] - SHOT["why"]) / 3
for k in range(3):                                                                             # in, read, tick
    b0 = SHOT["why"] + k * D3
    sfx.add(lo(thump(0.2, 210, 100, 0.05, 81 + k)), b0 + 0.18, db(-16), pan=0.4)
    sfx.add(hp(servo(0.26, 240, 420, 84 + k), 5200), b0 + 0.20, db(-18), pan=0.4)
    sfx.add(np.stack([glint(5600 + 300 * k, 0.12, 87 + k), glint(6100 + 300 * k, 0.12, 187 + k)]), b0 + 0.46, db(-8))
al = SHOT["alarm"]
sfx.add(lo(thump(0.3, 200, 80, 0.08, 196)), al + 0.2, db(-12), pan=0.4)
for k in range(4):                                                                             # the alarm: its edges under her, whole in the pause
    sfx.add(hp(alarm_bell(0.3, 90 + k), 5200), al + 0.28 + 0.36 * k, db(-17), pan=-0.4)
sfx.add(lo(buzz(int(1.4 * SR), 98, 94, 0.3), 230) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 3 * ar(int(1.4 * SR))))), al + 0.28, db(-17))
sfx.add(alarm_bell(0.2, 95), c["up_end"] + 0.02, db(-18), pan=-0.4)
sfx.add(lo(slide_whistle(0.3, 420, 160), 240), c["ups2"], db(-17), pan=0.4)                     # down he goes, and in from the top
sfx.add(lo(thump(0.3, 200, 80, 0.08, 96)), c["ups2"] + 0.44, db(-12), pan=0.4)
sfx.add(boing(0.2, 260, 97), c["down2_end"] + 0.02, db(-18), pan=0.4)
for k in range(2):
    sfx.add(lamp_pip(1180 + 300 * k, 0.09, 98 + k), c["counts_end"] - 0.02 + 0.13 * k, db(-15), pan=-0.3)   # one finger, two fingers
for k, (cue, m) in enumerate((("two", 72), ("eyes2", 76), ("one", 79))):                      # 1, 2, 1
    sfx.add(np.stack([glint(5400 + 500 * k, 0.12, 100 + k), glint(5700 + 500 * k, 0.12, 103 + k)]), c[cue] - 0.01, db(-8))
    sfx.add(marimba(mtof(m), 0.3, 106 + k), c[cue] + 0.09, db(-34), pan=(-0.4, 0.4, 0.3)[k])
# FINE! (full silence before it; the biggest hit of the Short)
st = c["stampin"]
sfx.add(lo(thump(0.9, 170, 40, 0.30, 110)), st, db(-3))
sfx.add(slap_hit(111), st, db(-13))
sfx.add(hp(crack(0.12, 112), 3000), st, db(-15))
sfx.add(np.stack([lo(kick(1.0), 260)] * 2), st + 0.004, db(-7))
sfx.add(ding(91, 0.5, 113, 1.6), c["fine_end"] + 0.01, db(-17), pan=-0.35)                      # the desk bell: next!

# ================================================================= the chimp at the touch screen
swish(SHOT["chimp"], 320, 3200, 120, -14)
bells(c["one2"] + 0.12, -21, 121, 2)
sfx.add(slap_hit(122, edges=True), c["chimps"] + 0.12, db(-10), pan=0.4)                        # it marks him FINE too
sfx.add(lo(thump(0.25, 200, 80, 0.06, 123)), c["chimps"] + 0.12, db(-13), pan=0.4)
sfx.add(pan_st(hp(whoosh(0.3, 1500, 6000, 124, 0.7), 4800), np.linspace(-0.3, 0.6, int(0.3 * SR))), c["turned"] - 0.02, db(-17))   # the screen turns him over
sfx.add(lo(thump(0.3, 190, 70, 0.08, 125)), c["turned"] + 0.24, db(-13), pan=0.3)
sfx.add(chimp_scream(0.52, 126, 820), c["scream"], db(-7), pan=-0.25)
bells(c["scream"] + 0.03, -13, 127, 4, 0.05)
sfx.add(lo(thump(0.3, 200, 60, 0.08, 131)), c["scream"] + 0.50, db(-13), pan=-0.3)

# ================================================================= the button: the phone, "shhh", and in
sfx.add(pan_st(whoosh(0.34, 300, 1800, 140, 0.7), 0.4), c["now2"] - 0.22, db(-17))
sfx.add(lo(thump(0.2, 210, 110, 0.05, 141)), c["now2"] + 0.40, db(-17), pan=0.3)
sfx.add(shush(0.44, 142), c["someone_end"] + 0.07, db(-17), pan=-0.25)
bells(c["someone_end"] + 0.04, -24, 143, 2)
go = SHOT["loop"] - c["and"]
sfx.add(pan_st(hp(whoosh(go + 0.1, 900, 7000, 145, 0.92), 4600), 0), c["and"] - 0.05, db(-20))
sfx.add(lo(glide(60, 150, go) * np.linspace(0, 1, int(round(go * SR))) ** 2, 220), c["and"], db(-17))

# ================================================================= the hitstops
for th_, g_ in ((c["down"] + 0.03, 0), (st + 0.02, 3)):
    sfx.add(pan_st(filt(snap(150 + g_), "highpass", 1800), 0.0), th_, db(-20 + g_))
    sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), th_ + 0.004, db(-18 + g_))
    sfx.add(cymbal(160 + g_, 0.45), th_ + 0.01, db(-30 + g_))

# ================================================================= the score, fitted to whole bars
BPM, BEAT, BARS = loop_groove(mus, DUR, ["C", "Am", "F", "G"], gain=-6, seed=11, bars=14, cutoff=2600)
k = 0
while k * BEAT < DUR - 0.05:                                                                   # sleigh bells on the beat, a lighter shake off it
    mus.add(sleigh(0.14, 200 + k), k * BEAT, db(-24 if k % 2 == 0 else -27)); mus.add(sleigh(0.10, 400 + k), (k + 0.5) * BEAT, db(-31)); k += 1
riff(mus, [(0, 84), (0.5, 83), (1, 84), (2, 79), (3, 76), (4, 81), (4.5, 79), (5, 81), (6, 76), (7, 72)], BEAT, every=8.0,
     inst=lambda m, d, s: music_box(mtof(m), d * 2.0, s), gain=-25, octave=None, width=0.35)
drone(mus, SHOT["answer"] + 0.34, c["down"], [38, 45, 50, 51], 520, -22, 300, 0.5)              # the awful face: a low minor second
drone(mus, SHOT["alarm"], c["up_end"], [41, 47, 53], 620, -22, 301, 0.4)
crash(mus, st, -17, 302)
env = np.ones(N)
a, b = span(0.0, 1.6); env[a:b] = np.linspace(0.55, 1.0, b - a)
a, b = span(DUR - 0.6, DUR); env[a:b] = np.linspace(1.0, 0.55, b - a)
a, b = span(c["roll"] + 0.3, c["down_end"]); env[a:b] *= 0.35
a, b = span(SHOT["alarm"], c["up_end"]); env[a:b] *= 0.6
a, b = span(SHOT["count"], c["mouth2_end"]); env[a:b] *= 0.7
mus.x *= env
silence(mus, [(c["phone_end"] + 0.05, c["roll"] + 0.30), (c["down"], SHOT["stop"] - 0.02), (c["creepy_end"] + 0.02, c["just"] - 0.04), (c["sideways_end"], SHOT["why"] - 0.02),
              (c["mouth2_end"], c["stampin"] - 0.01), (c["fell"] + 0.2, c["now2"] - 0.05), (c["someone_end"], c["sayl"] + 0.24)])
silence(amb, [(c["mouth2_end"] + 0.04, c["stampin"])])
master(WORK, sfx, bed, mus, amb)
