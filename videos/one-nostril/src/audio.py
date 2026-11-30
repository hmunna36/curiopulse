"""Can You Flare Just ONE Nostril? Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
The place: Sniff School, a training yard on a bright morning (birds, a light breeze). The score: a bouncy little march in F
fitted to whole bars (the loop score); his motif a pizzicato hop, the doormen's a toy steel-pan "ting-ting", the bloodhound's
a low brassy slide ("bwop-bwip"). The bell: one brass desk bell. Rule of the house: say it on the word, do it in the pause:
every gag's full sound sits in the gap after its word; under words only sounds under 250 Hz or above 5.2 kHz.
"""
import json
import os
import sys

import numpy as np  # noqa: F401

import sfxlib as L
from sfxkit import *  # noqa: F401,F403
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

sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()
c = C


def hi(x, f=5200):
    """only what is above f: it can sit under a word"""
    return filt(x, "highpass", f)


def lo(x, f=250):
    """only what is under f: it can sit under a word"""
    return filt(x, "lowpass", f)


def layered_hit(t, seed, g=0.0):
    """the hitstop's layered hit (sound.md, "Hitstops"): a crisp transient, a body a phone can play, a short bright tail"""
    sfx.add(pan_st(filt(snap(seed), "highpass", 1800), 0.0), t, db(-20 + g))
    sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), t + 0.004, db(-17 + g))
    sfx.add(cymbal(seed + 1, 0.3), t + 0.01, db(-33 + g))


def desk_bell(t, seed, g=0.0, full=True, pan=0.0, f=2093.0, dur=0.5):
    """the brass desk bell. full (in a pause): a bright struck dome with its inharmonic partials; else only its tick and shimmer"""
    n = int(dur * SR)
    x = np.zeros(n)
    k = np.arange(n) / SR
    for m, a, tau in ((1.0, 1.0, 0.26), (2.76, 0.55, 0.16), (5.4, 0.35, 0.09)):
        x += a * np.sin(2 * np.pi * f * m * k) * np.exp(-k / tau)
    x *= np.minimum(1.0, k / 0.002)
    x /= np.max(np.abs(x))
    x[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
    if full:
        sfx.add(pan_st(x, pan), t, db(-20 + g))
        sfx.add(pan_st(filt(crack(0.03, seed, 0.008, 2600), "lowpass", 9000), pan), t, db(-25 + g))
    else:
        sfx.add(pan_st(hi(x, 5400), pan), t, db(-19 + g))
        sfx.add(pan_st(hi(crack(0.03, seed, 0.01, 5600)), pan), t, db(-23 + g))
    sfx.add(pan_st(lo(thump(0.08, 230, 120, 0.02, seed + 1), 250), pan), t, db(-24 + g))


def fwup(t, seed, g=0.0, full=False):
    """both nostrils pop open: two quick puffs of air and a soft thud (full in a pause; lows and highs only on a word)"""
    for i, p in enumerate((-0.35, 0.35)):
        sfx.add(pan_st(hi(whoosh(0.13, 3000, 7400, seed + i, peak=0.25), 5200), p), t + 0.018 * i, db(-22 + g))
        sfx.add(pan_st(lo(thump(0.12, 240, 90, 0.04, seed + 3 + i), 250), p), t + 0.018 * i, db(-16 + g))
    if full:
        sfx.add(pan_st(cork_pop(seed + 7, 520.0), 0.0), t, db(-21 + g))


def hound_motif(t, g=0.0, up=True):
    a, b = (98.0, 147.0) if up else (147.0, 82.0)
    sfx.add(pan_st(slide(a * 2, b * 2, 0.16, top=1400), 0.35), t, db(-20 + g))
    sfx.add(pan_st(slide(b * 2, b * 2.5 if up else b * 1.6, 0.16, top=1400), 0.35), t + 0.17, db(-20 + g))


# ================================================================= ambience: the yard in the morning
breeze = np.stack([filt(brown(N, 2), "lowpass", 200), filt(brown(N, 3), "lowpass", 200)]) * 0.22
amb.x += breeze
for i, (t0, p) in enumerate(((2.72, -0.7), (3.06, -0.4), (5.12, 0.7), (16.46, -0.6), (23.95, 0.6))):
    amb.add(pan_st(tweet(60 + i, 4300.0), p), t0, db(-27))

# ================================================================= the hook (DEMO): frame 1, the strain, BOTH pop
sfx.add(pan_st(lo(thump(0.2, 190, 60, 0.07, 2), 240), 0), 0.02, db(-16))              # a soft low hit on frame 1
sfx.add(pan_st(hi(glint(6900, 0.1, 1)), 0.2), 0.04, db(-23))                           # the ring glints
sfx.add(pan_st(hi(glide(5300, 7600, c["pop0"] - c["strain0"]) * 0.5), 0.1), c["strain0"], db(-30))    # he strains
fwup(c["pop0"], 10, g=1.0)
sfx.add(pan_st(hi(glide(7200, 5400, 0.18) * 0.6), 0.2), c["pop0"] + 0.03, db(-29))     # the ring goes red

# ================================================================= cuts: a whoosh into each (the whips louder)
WHIPS = {SHOT["doors"], SHOT["dogs"], SHOT["button"]}
for i, s in enumerate(TL["shots"][1:]):
    g = -19 if s["start"] in WHIPS else -30
    sfx.add(pan_st(whoosh(0.24, 500 + 150 * (i % 4), 2600, 500 + i), 0.0), s["start"] - 0.27, db(g))

# ================================================================= the yard: fwup, fwup; the hound does ONE, with ease
fwup(c["flap1"], 20, g=7.5)
fwup(c["flap2"], 26, g=7.5)
sfx.add(pan_st(cork_pop(31, 640.0), 0.4), c["hound1"] + 0.02, db(-21))                # (the pause after "nostrils.")
hound_motif(c["hound1"] + 0.08, g=-1.0)

# ================================================================= Both went? Or nothing?
fwup(c["pop1"], 34, g=0.0)
sfx.add(pan_st(hi(gas_hiss(0.22, 36) * np.linspace(1, 0.1, len(gas_hiss(0.22, 36)))), 0), c["fall"], db(-28))   # the nose goes flat
sfx.add(pan_st(hi(squeak(0.07, 5600, 7200), 5200), 0.3), c["brow1"], db(-24))          # only the eyebrows jump
sfx.add(pan_st(hi(squeak(0.07, 6000, 7800), 5200), -0.3), c["brow1"] + 0.1, db(-25))
sfx.add(pan_st(hi(squeak(0.08, 6400, 8200), 5200), 0.0), c["brow2"], db(-23))
sfx.add(pan_st(hi(whoosh(0.18, 2600, 7000, 40), 5200), 0.3), c["ff"], db(-22))         # the flash-forward window pops open...
sfx.add(pan_st(filt(alarm_bell(0.3, 41, 28.0, 2300.0), "highpass", 1500), 0.3), c["ff"] + 0.06, db(-31))
sfx.add(pan_st(lo(thump(0.1, 200, 80, 0.03, 42), 240), 0.3), c["ff"] + 0.48, db(-20))  # ...and shuts

# ================================================================= BREATHING: a breath in, the doormen fling both open
for p, d in ((-0.25, 0.0), (0.25, 0.05)):                                              # somebody blinks in there: two tiny plinks
    sfx.add(pan_st(hi(glint(6300 + 500 * (p > 0), 0.07, 48)), p), c["orders"] + d, db(-22))
    sfx.add(pan_st(hi(glint(5900 + 400 * (p > 0), 0.05, 49)), p), c["from"] + 0.12 + d * 0.5, db(-24))
sfx.add(pan_st(hi(breath(0.3, 50)), 0), c["gasp"] - 0.1, db(-24))
fwup(c["open1"], 52, g=0.0)
sfx.add(pan_st(lo(kick(1.0), 260), 0), c["open1"] + 0.02, db(-16))
layered_hit(c["open1"] + 0.07, 54, g=-6.0)                                             # (under the long vowel: kept low)
for i, m in enumerate((84, 88, 91)):                                                   # the salute, in the pause after the word
    sfx.add(pan_st(steel_pan(m, 0.2, 56 + i), -0.4 + 0.4 * i), c["breathing_end"] + 0.0 + 0.075 * i, db(-21))

# ================================================================= the doormen: a tip of the hat each
sfx.add(pan_st(hi(glint(6600, 0.09, 60)), -0.4), c["tipL"], db(-24))
sfx.add(pan_st(hi(glint(7100, 0.09, 61)), 0.4), c["tipR"], db(-24))
sfx.add(pan_st(steel_pan(84, 0.10, 62), -0.3), c["doorman_end"] - 0.02, db(-27))
for p, d in ((-0.35, 0.0), (0.35, 0.05)):                                              # the doors shut: two soft thuds
    sfx.add(pan_st(lo(thump(0.12, 200, 80, 0.035, 64), 240), p), c["close1"] + 0.16 + d, db(-11))

# ================================================================= ONE bell: it drops in, DING
sfx.add(pan_st(hi(whoosh(0.2, 2600, 7200, 70), 5200), 0), c["bell_in"] - 0.14, db(-23))
for d, g in ((0.12, -20), (0.23, -25), (0.30, -29)):                                   # it lands and bounces (highs and lows: on the word)
    sfx.add(pan_st(hi(glass_tink(72, 5900.0, 0.1)), 0), c["bell_in"] + d, db(g))
    sfx.add(pan_st(lo(thump(0.06, 220, 110, 0.02, 73), 250), 0), c["bell_in"] + d, db(g + 2))
desk_bell(c["ding1"], 75, g=-1.5)
fwup(c["ding1"] + 0.05, 77, g=0.0)

# ================================================================= the fingertips, SNIFF!, both jump
for p, d in ((-0.4, 0.0), (0.4, 0.03)):
    sfx.add(pan_st(lo(thump(0.07, 190, 90, 0.025, 80), 230), p), c["press"] + d, db(-19))
sfx.add(pan_st(filt(drumroll(0.34, 82), "lowpass", 900), 0), c["and"] + 0.40, db(-22))  # the wait before SNIFF!
sfx.add(pan_st(sniff(0.30, 84, 0.0, edges=True, rise=1.2), 0), c["sniff"] - 0.02, db(-19))
desk_bell(c["ding2"], 86, g=0.5, full=False)
fwup(c["ding2"] + 0.03, 88, g=1.0)
sfx.add(pan_st(sniff(0.26, 90, 0.0, rise=1.0), 0), c["sniff_end"] + 0.0, db(-24))       # (the pause after "SNIFF!")
desk_bell(c["ding3"], 92, g=0.0, full=False)
fwup(c["ding3"] + 0.03, 94, g=7.5)
sfx.add(pan_st(boing(0.28, 180.0, 96), 0), c["jump_end"] + 0.02, db(-23))

# ================================================================= the payoff: the bell, the doors, 0.1 s early, then the air
for i in range(8):                                                                      # the guests hop in and queue (a patter, highs only)
    bed.add(pan_st(hi(crack(0.02, 300 + i, 0.007, 5800)), 0.5 * (-1) ** i), SHOT["rings"] + 0.06 + 0.045 * i, db(-27))
desk_bell(c["ding4"], 100, g=0.0)
for p, d in ((-0.35, 0.0), (0.35, 0.02)):
    sfx.add(pan_st(lo(thump(0.14, 230, 80, 0.045, 102), 250), p), c["open4"] + d, db(-17))
sfx.add(pan_st(hi(pen_tick(104)), 0), c["tenth"], db(-22))      # 0.1 s
sfx.add(pan_st(lo(kick(0.9), 240), 0), c["slam4"], db(-15))                             # EARLY
sfx.add(pan_st(hi(glint(6200, 0.1, 106)), 0), c["slam4"] + 0.01, db(-23))
rush = int(0.95 * SR)
sfx.add(pan_st(hi(L.white(rush, 108) * np.sin(np.linspace(0, np.pi, rush)) ** 0.7, 5600), 0), c["rush"], db(-27))   # the guests rush in
sfx.add(pan_st(lo(L.brown(rush, 109) * np.sin(np.linspace(0, np.pi, rush)), 220), 0), c["rush"], db(-20))
for i in range(7):                                                                      # their suitcases: a patter of tiny taps
    bed.add(pan_st(hi(crack(0.02, 110 + i, 0.008, 5600)), -0.4 + 0.13 * i), c["rush"] + 0.1 + 0.09 * i, db(-30))
for i, m in enumerate((88, 84)):
    sfx.add(pan_st(steel_pan(m, 0.16, 120 + i), 0.3 * (-1) ** i), c["in_end"] + 0.02 + 0.09 * i, db(-24))

# ================================================================= Dogs? ding, dong. Two bells.
for p in (-0.5, 0.5):
    sfx.add(pan_st(hi(glass_tink(130, 6100.0, 0.1)), p), c["bells_in"] + 0.14 + 0.02 * (p > 0), db(-23))
desk_bell(c["dingR"], 132, g=-0.5, pan=-0.45, f=1975.0, dur=0.16)
desk_bell(c["dingL"], 134, g=-1.5, pan=0.45, f=1568.0, dur=0.13)
for t0, p, f0 in ((c["bells"] + 0.05, -0.45, 1975.0), (c["bells"] + 0.30, 0.45, 1568.0)):
    desk_bell(t0, 136, g=-4.0, full=False, pan=p, f=f0, dur=0.25)

# ================================================================= the study: the swab, the scent, the right one
sfx.add(pan_st(hi(whoosh(0.22, 3200, 7600, 140), 6200), 0.5), c["swab"], db(-27))
sfx.add(pan_st(hi(glint(6500, 0.08, 141)), 0), c["in_one"] + 0.1, db(-25))              # ONE STUDY: 30 DOGS
for i in range(15):                                                                     # thirty little dogs pop in
    bed.add(pan_st(hi(glint(5800 + 90 * i, 0.035, 320 + i)), -0.5 + 0.04 * i), c["in_one"] + 0.14 + 0.032 * i, db(-29))
for i in range(5):
    bed.add(pan_st(hi(glint(5600 + 420 * i, 0.06, 142 + i)), 0.4 - 0.2 * i), c["scent"] + 0.08 * i, db(-27))
sfx.add(pan_st(hi(whoosh(0.14, 3000, 7400, 148, peak=0.3), 5200), -0.4), c["dingR2"], db(-14))
sfx.add(pan_st(lo(thump(0.1, 240, 100, 0.03, 149), 250), -0.4), c["dingR2"], db(-12))
desk_bell(c["ringR2"], 150, g=0.0, pan=-0.4, f=1975.0, dur=0.26)
sfx.add(pan_st(hi(whoosh(0.12, 3000, 7400, 151, peak=0.3), 5200), 0.4), c["dongL2"] - 0.02, db(-20))
sfx.add(pan_st(lo(thump(0.1, 240, 100, 0.03, 152), 250), 0.4), c["dongL2"], db(-13))
desk_bell(c["dongL2"], 153, g=0.0, pan=0.4, f=1568.0, dur=0.26)

# ================================================================= the vet: a low dread, then FULL SILENCE, then the biggest hit
sfx.add(pan_st(lo(thump(0.5, 120, 45, 0.18, 160), 220), 0), c["badge"] + 0.02, db(-13))
sfx.add(pan_st(hi(glint(5600, 0.12, 161)), 0.4), c["badge"] + 0.03, db(-25))
sfx.add(pan_st(filt(heartbeat(162), "lowpass", 260), 0), c["vet_end"] + 0.16, db(-17))   # one heartbeat in the silence
n_sw = int((c["always_end"] - c["swell"]) * SR)
bed.add(pan_st(hi(balloon_inflate(0.9, 164)), -0.3), c["swell"] + 0.1, db(-22))          # ALWAYS...: it swells like a balloon
sfx.add(pan_st(hi(glide(5300, 8200, 1.0) * np.linspace(0.2, 1.0, int(1.0 * SR))[: len(glide(5300, 8200, 1.0))]), -0.2), c["swell"] + 0.05, db(-31))
sfx.add(pan_st(lo(kick(1.0), 400), 0), c["boom"], db(-11))
sfx.add(cymbal(170, 0.8), c["boom"] + 0.01, db(-23))
fwup(c["boom"], 171, g=4.0)
layered_hit(c["boom"] + 0.07, 172, g=0.5)
sfx.add(pan_st(hi(alarm_bell(0.7, 174, 26.0, 2600.0)), -0.4), c["boom"] + 0.02, db(-23))
sfx.add(pan_st(alarm_bell(0.30, 176, 26.0, 2300.0), -0.4), c["right2_end"] + 0.01, db(-24))   # the alarm, in the pause after "right!"
hound_motif(c["right2_end"] + 0.04, g=-5.0, up=False)

# ================================================================= the button: the cone; the loop
sfx.add(pan_st(lo(bonk(), 400), 0.4), c["cone"] + 0.20, db(-11))
for d, g in ((0.20, -18), (0.31, -23), (0.39, -27)):
    sfx.add(pan_st(hi(crack(0.04, 180, 0.012, 5200)), 0.4), c["cone"] + d, db(g))
sfx.add(pan_st(hi(glint(6900, 0.1, 190)), 0.2), SHOT["loop"] + 0.5, db(-24))             # the ring is back

# ================================================================= the score: a bouncy march in F, fitted to whole bars
BPM, BEAT, BARS = loop_groove(mus, DUR, ["F", "F", "Bb", "F", "C", "Bb", "F", "C"], gain=-5, seed=31, lo=104, hi=128, want=116)
hop = [(0, 65), (0.5, 69), (1.0, 72), (1.5, 69), (2.0, 74), (2.5, 72), (3.0, 69)]       # his motif: a pizzicato hop every two bars
riff(mus, hop, BEAT, t0=bar_at(SHOT["both"], BEAT), every=8, inst=lambda m, d, s: pizz(mtof(m), d, s), gain=-21, octave=None)
shaker(mus, bar_at(SHOT["doors"], BEAT), c["in_end"], BEAT, gain=-33)
claps(mus, bar_at(SHOT["newsmell"], BEAT), c["right1_end"], BEAT, gain=-33)
for k, m in enumerate((69, 72)):                                                         # the last beat leads back into bar 1
    mus.add(pan_st(pizz(mtof(m), 0.2, 200 + k), 0.2 * (-1) ** k), DUR - BEAT + k * BEAT / 2, db(-21))
# the dead stops (direction rule 16): the dare's first words; both pop; BREATHING; ONE bell... DING; the wait before SNIFF!; the vet's
# silence through to the biggest hit; the button's first words
STOPS = [(0.0, c["flare"] + 0.14),
         (c["bells_end"] - 0.02, c["in_one"] + 0.30),
         (c["went"] - 0.04, c["or"] + 0.10),
         (c["breathing"] - 0.06, c["open1"] + 0.62),
         (c["one2"] - 0.05, c["ding1"] + 0.34),
         (c["and"] + 0.34, c["sniff"] + 0.10),
         (c["rings"] - 0.04, c["just2"] + 0.05),
         (c["right1_end"] - 0.02, c["boom"] + 0.02),
         (c["right2_end"] + 0.02, c["your"] + 0.14)]
silence(mus, STOPS)
print("stops:", ", ".join(f"{a:.2f}-{b:.2f} ({b - a:.2f} s)" for a, b in STOPS))
print(f"loop score: {BARS} bars at {BPM:.1f} BPM, beat {BEAT:.3f} s, bars x 4 x beat = {BARS * 4 * BEAT:.3f} s vs {DUR:.3f} s")

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -14})
