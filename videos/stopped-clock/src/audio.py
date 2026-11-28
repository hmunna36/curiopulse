"""Look at This Clock. Did It FREEZE? 🕐 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
Worked example: the skill's reference/examples/audio.finger-wrinkles.py.
"""
import json
import os
import sys

import numpy as np  # noqa: F401

import sfxlib as L
from sfxkit import *  # noqa: F401,F403  (atoms, groove/drone/crash/bwomp/silence, span/gate, Bus, db, pan_st...)
from mixlib import master

WORK = sys.argv[1]
TL = json.load(open(os.path.join(WORK, "timeline.json")))
C = TL["cues"]
SHOT = {s["id"]: s["start"] for s in TL["shots"]}
END = {s["id"]: s["end"] for s in TL["shots"]}
DUR = TL["duration"]
N = int(round(DUR * SR))
L.set_length(N)
tt = ar(N)

sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()   # bed = SFX that duck harder under the voice
c = C

# ================================================================= helpers
def edges(y, lo=220, hi=5200):
    """keep only what is under lo Hz and above hi Hz: a sound that can sit on a spoken word"""
    y = np.asarray(y, dtype=float)
    return filt(y, "lowpass", lo) + filt(y, "highpass", hi)


def coo(seed=0, f=560.0):
    """the pigeon's voice: a soft breathy "hoo-OO" (two hoots, mono, 0.3 s). Speech band: only in a pause."""
    n = int(0.30 * SR)
    t = ar(n)
    env1 = np.exp(-((t - 0.06) / 0.035) ** 2)
    env2 = np.exp(-((t - 0.19) / 0.06) ** 2)
    f0 = np.where(t < 0.12, f * 0.92, f * (1.08 - 0.12 * np.clip((t - 0.12) / 0.18, 0, 1)))
    ph = 2 * np.pi * np.cumsum(f0) / SR
    y = (np.sin(ph) + 0.25 * np.sin(2 * ph)) * (0.7 * env1 + env2)
    y += 0.08 * filt(white(n, seed), "bandpass", (400, 1600)) * (env1 + env2)
    return fade(y / (np.abs(y).max() + 1e-9), 0.005, 0.03)


def snip(seed=0):
    """scissors closing: two crisp metal clicks and a ring, all above 5 kHz (it can sit on a word)"""
    a = filt(snap(seed), "highpass", 5200)
    out = np.zeros(int(0.12 * SR))
    out[:len(a)] += a
    b = filt(snap(seed + 1), "highpass", 6000) * 0.7
    out[int(0.035 * SR):int(0.035 * SR) + len(b)] += b[:len(out) - int(0.035 * SR)]
    g = glint(7400, 0.09, seed)
    out[:len(g)] += 0.6 * g
    return out


def layered_hit(t, word=False, g=0.0):
    """the hitstop's layered hit (sound.md, "Hitstops"); on a word only its edges (a click and a sub thump)"""
    if word:
        sfx.add(pan_st(filt(snap(51), "highpass", 5200), 0.0), t, db(-19 + g))
        sfx.add(pan_st(filt(kick(1.0), "lowpass", 200), 0.0), t + 0.004, db(-12 + g))
    else:
        sfx.add(pan_st(filt(snap(51), "highpass", 1800), 0.0), t, db(-20 + g))
        sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), t + 0.004, db(-17 + g))
        sfx.add(cymbal(52, 0.45), t + 0.01, db(-31 + g))


HIT = [h[0] for h in TL["camera"]["hit"]]          # [EDITED stamp, STUCK]

# ================================================================= ambience: the meadow (wind, far birds in the pauses)
amb.x += pan_st(filt(brown(N, 1), "lowpass", 260), 0) * 0.32
amb.x += pan_st(filt(pink(N, 2), "bandpass", (5200, 9000)), 0.2) * 0.010
for i, tb in enumerate([c["dot_end"] + 0.04, c["right_end"] + 0.05, c["nope_end"] + 0.04, c["looked_end"] + 0.06]):
    bed.add(pan_st(tweet(40 + i, 3300 + 180 * i), 0.5 * (-1) ** i), tb, db(-27))

# ================================================================= the hook: the test (the clock itself is SILENT on purpose:
# an audible tick would give the ears the true time and spoil the stopped clock; the illusion is "a silently ticking
# clock", Yarrow et al. 2001)
sfx.add(pan_st(ding(84, 0.22, 1), -0.3), 0.0, db(-17))                    # frame 0: the ring on the dot
sfx.add(pan_st(glint(6800, 0.12, 2), -0.4), 0.0, db(-18))
sfx.add(pan_st(edges(glint(7600, 0.08, 3)), 0.0), c["now"] - 0.02, db(-20))   # NOW...
sfx.add(pan_st(edges(whoosh(0.26, 1800, 9000, 21, 0.9)), 0.3), c["ring_hop"], db(-12))   # the ring hops to the clock
sfx.add(pan_st(filt(boing(0.42, 120, 3), "lowpass", 300), -0.3), c["rise"], db(-11))    # he pops up into the frame
sfx.add(pan_st(edges(whoosh(0.2, 2000, 8000, 22)), -0.2), c["rise"], db(-20))

# ================================================================= Relax: the whip; the pigeon's tippy steps; the freeze
sfx.add(pan_st(whoosh(0.3, 400, 3000, 31, 0.9), -0.4), SHOT["answer"] - 0.22, db(-13))
tstep = c["walk0"]
k = 0
while tstep < c["freeze1"] - 0.05:
    bed.add(pan_st(glint(5600 + 700 * (k % 3), 0.06, 60 + k), 0.4), tstep, db(-24))
    tstep += 0.16
    k += 1
sfx.add(pan_st(edges(scratch(0.22, 4)), 0.4), c["freeze1"], db(-17))      # statues! (only its top: it is on "brain")
sfx.add(pan_st(glint(8000, 0.12, 5), 0.4), c["freeze1"] + 0.02, db(-18))
# the flash-forward: a whoosh in, a soft thud out
_ff = TL["camera"]["flash"][0][0]
sfx.add(pan_st(edges(whoosh(0.18, 2500, 9000, 33)), -0.5), _ff - 0.05, db(-18))
sfx.add(pan_st(filt(thump(0.16, 160, 50, 0.04, 7), "lowpass", 220), -0.5), _ff + 0.6, db(-16))

# ================================================================= edited time: the snip on "edited", the stamp after "time."
sfx.add(pan_st(snip(9), 0.4), c["edited"] + 0.02, db(-15))
sfx.add(pan_st(thump(0.2, 220, 60, 0.05, 8), 0.0), c["stamp"] + 0.1, db(-9))     # the stamp slams on (in the pause)
sfx.add(pan_st(crack(0.06, 8, 0.03, 1800), 0.0), c["stamp"] + 0.1, db(-17))
layered_hit(HIT[0])

# ================================================================= jump again: the cut, the ring hop, his eyes hopping, the box
sfx.add(pan_st(whoosh(0.26, 500, 2600, 41, 0.9), 0.3), SHOT["again"] - 0.2, db(-15))
sfx.add(pan_st(edges(whoosh(0.2, 1800, 9000, 42)), 0.3), c["hop_a"], db(-15))
for i, th in enumerate([c["hop_a"], c["hop_b"], c["hop_c"]]):
    bed.add(pan_st(glint(6400 + 500 * i, 0.07, 70 + i), 0.3 * (-1) ** i), th + 0.02, db(-19))
sfx.add(pan_st(edges(whoosh(0.18, 2000, 9000, 43)), 0.0), c["cut_see"] - 0.08, db(-19))
sfx.add(pan_st(bloop(260, 90, 0.22), 0.0), c["blur1"] - 0.05, db(-15))
sfx.add(pan_st(glint(7000, 0.1, 44), 0.2), c["blur1"] - 0.04, db(-20))

# ================================================================= Nope: the pigeon shakes its head, then coos (after the word)
sfx.add(pan_st(flutter(0.22, 45, edges=True), 0.2), c["shake"] + 0.02, db(-17))
sfx.add(pan_st(coo(46, 600), 0.25), c["nope_end"] + 0.03, db(-15))

# ================================================================= the strip: in, snip, snip, the blur falls out
sfx.add(pan_st(whoosh(0.24, 600, 3000, 51, 0.9), 0.0), SHOT["cut"] - 0.2, db(-16))
sfx.add(pan_st(snip(52), 0.35), c["snip1"], db(-13))
sfx.add(pan_st(snip(53), 0.45), c["snip2"], db(-13))
sfx.add(pan_st(edges(whoosh(0.5, 3000, 600, 54)), 0.2), c["drop"], db(-15))
sfx.add(pan_st(filt(thump(0.2, 140, 45, 0.06, 55), "lowpass", 220), 0.2), c["drop"] + 0.42, db(-13))

# ================================================================= the paste: ka-CHUNK, three times (only the edges: on words)
for i, tp in enumerate([c["paste1"], c["paste2"], c["paste3"]]):
    sfx.add(pan_st(filt(thump(0.16, 200, 55, 0.04, 60 + i), "lowpass", 220), 0.25 - 0.25 * i), tp + 0.06, db(-10))
    sfx.add(pan_st(filt(snap(61 + i), "highpass", 5200), 0.25 - 0.25 * i), tp + 0.06, db(-19))
# "Extra": the copies twinkle (all above 5 kHz)
for i in range(7):
    bed.add(pan_st(glint(5600 + 380 * i, 0.08, 80 + i), (-1) ** i * 0.4), c["extra"] + 0.05 * i, db(-24))

# ================================================================= the payoff: full silence, then STUCK lands
sfx.add(pan_st(whoosh(0.22, 500, 2400, 71, 0.9), 0.0), SHOT["payoff"] - 0.18, db(-18))
sfx.add(pan_st(filt(slide(180, 260, 0.5, top=280), "lowpass", 280), 0.0), c["grow"], db(-13))   # the copy grows onto the bar
layered_hit(HIT[1], word=True)                                              # the burst lands on "STUCK" (edges only)
sfx.add(pan_st(filt(boing(0.34, 160, 9), "lowpass", 900), 0.3), c["stuck_end"] + 0.02, db(-12))  # the glued hand, sproing
sfx.add(cymbal(72, 0.5), c["stuck_end"] + 0.03, db(-28))

# ================================================================= the weirdest fact: the whip, the brain pops up, the oath
sfx.add(pan_st(whoosh(0.3, 400, 3200, 81, 0.9), 0.4), SHOT["weird"] - 0.24, db(-13))
sfx.add(pan_st(bloop(200, 70, 0.3), 0.0), c["brain_up"] - 0.06, db(-15))
sfx.add(pan_st(glint(7800, 0.12, 82), 0.2), c["oath"], db(-19))
sfx.add(pan_st(glint(6600, 0.1, 83), -0.2), c["oath"] + 0.06, db(-21))
# the board: in, then the flag is dragged back (a ratchet above 5.2 kHz, under the words)
sfx.add(pan_st(edges(whoosh(0.2, 2000, 8000, 84)), 0.0), SHOT["before"] - 0.12, db(-18))
sfx.add(pan_st(ratchet(c["drag_end"] - c["drag"], 30, 14, 85, edges=True), -0.2), c["drag"], db(-18))

# ================================================================= the sting: the pigeon freezes BEFORE he looks; then coo
sfx.add(pan_st(edges(scratch(0.2, 91)), 0.4), c["freeze3"], db(-18))
sfx.add(pan_st(glint(8200, 0.14, 92), 0.4), c["freeze3"] + 0.02, db(-17))
sfx.add(pan_st(edges(whoosh(0.16, 2500, 9000, 93)), 0.3), c["hop_d"], db(-17))
sfx.add(pan_st(coo(94, 540), 0.35), c["looked_end"] + 0.01, db(-15))

# ================================================================= the button: the whip back, he sinks, the dare pops back
sfx.add(pan_st(edges(whoosh(0.2, 1500, 9000, 101)), -0.3), SHOT["button"] - 0.2, db(-21))
sfx.add(pan_st(bloop(240, 60, 0.28), -0.3), c["sink"], db(-16))
sfx.add(pan_st(edges(glint(7200, 0.1, 102)), 0.0), c["dare_back"], db(-21))

# ================================================================= score: the loop score, built on one grid
# The hook keeps only a soft pad (nothing that ticks or thumps while the viewer times the clock); the groove comes in on a
# bar line after "Relax." and runs to the end, so the bar line falls on the loop. The dead stops (direction.md rule 16):
# the stamp, "Nope.", the full silence before STUCK and its sting, and the beat after LOOKED.
BPM, BEAT, BARS = fit_loop(DUR, 100, 128)
print(f"loop score: {BARS} bars at {BPM:.1f} BPM (bar {4 * BEAT:.3f} s), {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s")
g_in = bar_at(c["relax_end"], BEAT)
if g_in < c["relax_end"]:
    g_in += 4 * BEAT
mus.add(pad([mtof(m) for m in (53, 57, 60)], g_in + 0.3, 0.6, 900, 3), 0.0, db(-24))      # the hook's pad (F)
seq_a = ["F", "Bb", "C", "F"]
groove(mus, g_in, bar_at(c["your_c"], BEAT), BPM, seq_a, gain=-3, seed=10)
g_mid = bar_at(c["your_c"], BEAT)
groove(mus, g_mid, bar_at(SHOT["weird"], BEAT), BPM, ["Dm", "Bb", "C", "A"], gain=-4, seed=20, half=False, cutoff=1100)
g_w = bar_at(SHOT["weird"], BEAT)
groove(mus, g_w, bar_at(SHOT["button"], BEAT), BPM, ["Dm", "Gm", "Bb", "A"], gain=-5, seed=30, kick_on=False, cutoff=1000)
g_b = bar_at(SHOT["button"], BEAT)
groove(mus, g_b, DUR - 1e-4, BPM, seq_a, gain=-6, seed=40, cutoff=1000, arp=False)
# the pigeon's motif: two pizzicato notes ("coo-coo") on the off-beat in the walking shots
riff(mus, [(1.5, 81), (2.0, 77)], BEAT, t0=bar_at(c["walk0"], BEAT), t1=c["freeze1"], every=4, inst=lambda m, d, s: pizz(mtof(m), d, s), gain=-22, octave=None)
# the last bar leads into the first: two pickup notes in the last beat
mus.add(steel_pan(84, 0.25, 7), DUR - BEAT, db(-22), pan=0.3)
mus.add(steel_pan(88, 0.2, 8), DUR - BEAT / 2, db(-22), pan=-0.3)
silence(mus, [
    (c["time"] - 0.05, SHOT["again"] + 0.05),            # EDITED: the music drops for the stamp
    (c["nope"] - 0.08, SHOT["cut"] + 0.1),               # Nope.
    (c["looks"] + 0.12, c["stuck_end"] + 0.3),           # full silence before STUCK, then its sting
    (c["looked"] - 0.05, c["on_end"] + 0.06),            # LOOKED: the sting, the coo alone, and "Go on."
])

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb)
