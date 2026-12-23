"""Can Your INDEX Knuckle Dip Like Your Pinky's? ✊ Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

An ice floe at sunset: a soft low wind, water lapping under 300 Hz, sleigh bells above 6 kHz in the score. The two motifs: a
SQUEAKY HINGE every time the ring and pinky knuckles sink (its edges under the words, the whole squeak in the pauses) with a tiny
"wheee"; a dead wooden TOK every time the index penguin lands on a knuckle that does not move. CLANK: two bolts driven home by an
impact wrench; the hand turning to glass; the bones lighting; SQUEAK alone in the pause after "HINGES."; the cup, four small feet
sliding, a SPLASH in the silence after "folding." and a steel-pan pool party; two gloves, a boxing bell in the pause after "two?";
the wind-up, silence, then the heavy bag on "THOSE" (the biggest hit), its chain, a tiny cheer; three penguins landing on
the index one, a step higher each time; the hard hat; the loop. The score is the loop score: 12 bars at about 112 BPM.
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
DUR = TL["duration"]
N = int(round(DUR * SR))
L.set_length(N)
tt = ar(N)
sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()   # bed = SFX that duck harder under the voice
c = C


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def high(y, f=5200.0):
    return filt(y, "highpass", f)


def edges(y, lo=240.0, hi=5200.0):
    """what is under lo and above hi: a sound that can sit ON a spoken word"""
    return filt(y, "lowpass", lo) + filt(y, "highpass", hi)


def low_thud(t, gain, f=150.0, dur=0.3, tau=0.1):
    bed.add(thump(dur, f, f * 0.3, tau), t, db(gain))


def fwip(t, gain, seed=0, pan=0.0, dur=0.14):
    bed.add(pan_st(fade(high(whoosh(dur, 1800, 7000, seed, 0.5)), 0.004, 0.04), pan), t, db(gain))


def shimmer(t, gain, n=7, seed=0, pan=0.0, step=0.05, f0=5600.0, df=360.0):
    for i in range(n):
        bed.add(pan_st(glint(f0 + df * i, 0.08, seed + i), pan - 0.2 + 0.07 * i), t + step * i, db(gain))


def hinge(t, gain, seed=0, dur=0.26, whole=False, up=False, pan=-0.25):
    """the squeaky hinge: stick-slip with a rising (or falling) whine. whole=True: for a pause"""
    a, b = (1500, 1050) if up else (1050, 1720)
    n = int(dur * SR)
    x = ar(n)
    f = np.linspace(a, b, n) * (1 + 0.05 * np.sin(2 * np.pi * 27 * x))
    y = 0.75 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 27 * x))) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 2.02) / SR)
    y = norm(y * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.5) + 0.7 * norm(creak(dur, seed, 60, 150))
    if whole:
        sfx.add(pan_st(fade(norm(y), 0.004, 0.03), pan), t, db(gain))
    else:
        top = np.sin(2 * np.pi * np.cumsum(f * 4.3) / SR) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.6
        bed.add(pan_st(fade(1.0 * top + 0.8 * norm(filt(y, "lowpass", 230)), 0.004, 0.03), pan), t, db(gain + 3.5))


def wheee(t, dur, gain, seed=0, whole=False):
    sfx_or = sfx if whole else bed
    sfx_or.add(pan_st(fade(tiny_crowd(dur, seed, not whole), 0.004, 0.05), -0.3), t, db(gain))


def tok(t, gain, seed=0, whole=False, f=620.0, pan=0.25):
    """a dead wooden knock: the knuckle that does not move"""
    n = int(0.1 * SR)
    x = ar(n)
    y = np.sin(2 * np.pi * f * x) * np.exp(-x / 0.016) + 0.5 * np.sin(2 * np.pi * f * 2.7 * x) * np.exp(-x / 0.006) + 0.25 * L.white(n, seed) * np.exp(-x / 0.003)
    if whole:
        sfx.add(pan_st(fade(norm(y), 0.0005, 0.02), pan), t, db(gain))
    else:
        bed.add(pan_st(fade(norm(edges(L.white(n, seed) * np.exp(-x / 0.006), 300.0, 4600.0)), 0.0005, 0.02), pan), t, db(gain))
    low_thud(t, gain - 1, 170.0, 0.16, 0.04)


def layered_hit(t, mid=True, gain=0.0):
    sfx.add(pan_st(filt(snap(51), "highpass", 1800 if mid else 5200), 0.0), t, db(-20 + gain))
    if mid:
        sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), t + 0.004, db(-17 + gain))
        sfx.add(cymbal(52, 0.35), t + 0.01, db(-31 + gain))
    else:
        sfx.add(pan_st(filt(kick(0.9), "lowpass", 240), 0.0), t + 0.004, db(-13 + gain))


# ================================================================= ambience: wind and water (the whole Short)
wind = norm(filt(pink(N, 3), "lowpass", 420) * (0.75 + 0.25 * np.sin(2 * np.pi * tt / DUR * 3)))
lap = norm(filt(brown(N, 5), "lowpass", 260) * (0.5 + 0.5 * np.maximum(0, np.sin(2 * np.pi * tt / DUR * 11))) ** 1.5)
amb.x += pan_st(wind, 0.1) * 0.26 + pan_st(lap, -0.2) * 0.2

# ================================================================= 1. the hook: Loose fist, now squeeze. Your pinky knuckle dips.
bed.add(pan_st(fade(filt(creak(0.4, 2, 50, 90), "lowpass", 220), 0.03, 0.08), 0.0), 0.02, db(-22))
low_thud(c["sink"] - 0.02, -11, 120.0, 0.3, 0.09)                                            # the fist closes (low)
fwip(c["sink"] - 0.06, -13, 3, 0.0, 0.18)
hinge(c["sink"], -12, 4, 0.26)                                                               # two knuckles sink: the hinge (its edges)
wheee(c["squeeze_end"] - 0.07, 0.19, -14, 5, True)                                           # "wheee" (in the pause after "squeeze.")
sfx.add(pan_st(fade(high(whoosh(0.12, 900, 6000, 6, 0.6), 4600), 0.004, 0.04), 0.1), SHOT["dips"] - 0.1, db(-24))
hinge(c["up1"] + 0.02, -17, 7, 0.22, up=True)                                                # up again
low_thud(c["sink2"], -13, 125.0, 0.24, 0.07)
fwip(c["sink2"] - 0.05, -15, 8, -0.2, 0.12)                                                  # the arrow
hinge(c["sink2"], -12, 9, 0.3)                                                               # and down on "dips"
hinge(c["dips_end"] + 0.02, -14.5, 10, 0.17, whole=True)                                       # its squeak (in the pause)

# ================================================================= 2. Now your index!
tok(c["hop1"], -10, 11)                                                                      # it lands: nothing
tok(c["hop2"], -9, 12)
tok(c["hop3"], -8, 13)
for h, d in ((c["hop1"], 0.2), (c["hop2"], 0.24), (c["hop3"], 0.28)):
    fwip(h - d, -21, int(h * 10), 0.3, 0.1)
tok(c["index_end"] + 0.03, -8, 14, True)                                                    # one last tok, alone (in the pause)

# ================================================================= 3. the answer: Can't? It's BOLTED to your wrist.
y = creak(0.55, 20, 55, 110)
bed.add(pan_st(fade(filt(y, "lowpass", 210), 0.03, 0.06), 0.0), c["cant"], db(-12))           # his fist straining (low)
sfx.add(pan_st(fade(creak(0.2, 21, 120, 210), 0.01, 0.04), 0.1), c["cant_end"] + 0.02, db(-24))   # (in the pause)
sfx.add(pan_st(whoosh(0.2, 300, 2400, 22), -0.2), SHOT["bolted"] - 0.12, db(-26))           # the whip down to the back of his hand
bed.add(pan_st(fade(ratchet(0.36, 60.0, 90.0, 23, True), 0.01, 0.02), 0.2), c["slam"] - 0.36, db(-15))   # the first bolt spins in (high)
cl = norm(bell(410.0, 0.5, 0.16) + 0.8 * bell(1180.0, 0.5, 0.1) + 0.6 * bell(2730.0, 0.5, 0.06))
bed.add(pan_st(fade(norm(edges(cl, 230.0, 5000.0)), 0.0005, 0.05), 0.15), c["slam"], db(-9))
bed.add(pan_st(fade(high(lock_snap(24)), 0.0005, 0.02), 0.15), c["slam"], db(-7))
layered_hit(c["slam"] + 0.03, mid=False, gain=0.0)                                           # CLANK (its edges: on the word)
low_thud(c["slam"], -9.5, 95.0, 0.36, 0.1)
for i in range(5):                                                                           # sparks
    bed.add(pan_st(glint(5600 + 430 * ((i * 3) % 5), 0.06, 25 + i), 0.4 * ((-1) ** i)), c["slam"] + 0.05 + 0.035 * i, db(-17))
bed.add(pan_st(fade(ratchet(0.3, 60.0, 95.0, 31, True), 0.01, 0.02), -0.1), c["slam2"] - 0.3, db(-17))
bed.add(pan_st(fade(high(lock_snap(32)), 0.0005, 0.02), -0.1), c["slam2"], db(-9))            # the second one
low_thud(c["slam2"], -9, 105.0, 0.3, 0.08)
sfx.add(pan_st(fade(glass_tink(33, 1900.0, 0.18), 0.001, 0.04), 0.1), c["wrist_end"] + 0.02, db(-20))   # ting (in the pause after "wrist.")
sfx.add(pan_st(fade(glass_tink(34, 2500.0, 0.14), 0.001, 0.04), -0.1), c["wrist_end"] + 0.13, db(-23))

# ================================================================= 4. Squeeze again. Two bones are bolted. Two are on HINGES.
low_thud(c["sink3"] - 0.02, -15, 125.0, 0.26, 0.08)
hinge(c["sink3"], -13, 40, 0.26)
shimmer(c["glass"], -17, 8, 41, 0.0)                                                         # the hand turns to glass
wheee(c["again_end"] + 0.0, 0.2, -17, 42, True)
for i, t_ in enumerate((c["bol_i"], c["bol_i"] + 0.12)):                                     # the two bones light up
    bed.add(pan_st(glint(6100 + 700 * i, 0.12, 50 + i), 0.2), t_, db(-12))
bed.add(pan_st(fade(high(lock_snap(52)), 0.0005, 0.02), 0.1), c["bolted2"], db(-11))          # the BOLTED label
low_thud(c["bolted2"], -13, 110.0, 0.2, 0.05)
sfx.add(pan_st(whoosh(0.18, 300, 2400, 53), 0.2), SHOT["hinge"] - 0.14, db(-26))
hinge(c["sw1"], -13, 54, 0.26)                                                               # the hinges swing: edges under "Two are"
hinge(c["sw1"] + 0.5, -17, 55, 0.24, up=True)
fwip(c["cut_hinge"] - 0.05, -17, 56, -0.2, 0.12)
hinge(c["sw2"], -14, 57, 0.28)                                                               # HINGES (its edges)
low_thud(c["sw2"] + 0.16, -14, 120.0, 0.2, 0.05)
hinge(c["hinges_end"] - 0.0, -9.5, 58, 0.27, whole=True)                                     # SQUEAK (alone, in the pause)

# ================================================================= 5. Now cup your hand. The hinges do the folding. (splash)
low_thud(c["bowl"] + 0.02, -17, 130.0, 0.24, 0.07)
fwip(c["bowl"], -18, 60, 0.1, 0.2)
hinge(c["fold1"], -14, 61, 0.3)
bed.add(pan_st(fade(high(whoosh(0.8, 700, 4000, 62, 0.4), 5200), 0.1, 0.1), 0.0), c["fold1"] + 0.3, db(-20))   # they slide
bed.add(pan_st(fade(high(patter(0.7, 13.0, 63)), 0.02, 0.05), 0.0), c["fold1"] + 0.35, db(-19))
sp = splash(0.62, 64, 0.9)
sfx.add(pan_st(fade(norm(sp), 0.002, 0.12), 0.0), c["pool"], db(-13.5))                       # SPLASH (alone in the 1 s pause)
low_thud(c["pool"], -9, 90.0, 0.34, 0.1)
for i, (dt, m) in enumerate(((0.14, 84), (0.26, 88), (0.38, 91), (0.5, 96))):                 # a steel-pan pool party
    sfx.add(pan_st(steel_pan(m, 0.22, 65 + i), 0.3 * ((-1) ** i)), c["pool"] + dt, db(-22))
wheee(c["pool"] + 0.16, 0.4, -20, 70, True)

# ================================================================= 6. And the bolted two? Boxers are taught to land on THOSE.
bed.add(pan_st(fade(high(whoosh(0.2, 900, 6000, 80)), 0.01, 0.05), 0.3), SHOT["glove"] - 0.18, db(-18))
for i, k in enumerate(("gl_i", "gl_m")):                                                      # two gloves
    bed.add(pan_st(fade(edges(slap_hit(81 + i)), 0.0005, 0.03), 0.2 - 0.3 * i), c[k], db(-9))
    low_thud(c[k], -12, 150.0, 0.16, 0.04)
bl = norm(bell(1240.0, 0.34, 0.2) + 0.5 * bell(1865.0, 0.34, 0.14))
sfx.add(pan_st(fade(bl, 0.0005, 0.08), 0.0), c["two3_end"] + 0.02, db(-13.5))                   # the boxing bell: ding ding (in the pause)
sfx.add(pan_st(fade(bl[: int(0.22 * SR)], 0.0005, 0.08), 0.0), c["two3_end"] + 0.18, db(-13.5))
bed.add(pan_st(fade(filt(riser(c["those"] - c["wind"] - 0.35, 82, 60, 190), "lowpass", 230), 0.05, 0.03), 0.0), c["wind"], db(-15))   # he winds up (low)
fwip(c["hitp"] - 0.12, -11, 83, 0.0, 0.14)
bed.add(pan_st(fade(norm(edges(slap_hit(84), 240.0, 4600.0)), 0.0005, 0.03), -0.15), c["hitp"], db(-8))    # the BAG (its edges: on the word)
bed.add(pan_st(fade(high(crack(0.16, 85, 0.03), 4600), 0.0003, 0.05), -0.1), c["hitp"], db(-13))
layered_hit(c["hitp"] + 0.03, mid=False, gain=1.5)                                            # the hitstop's hit: the biggest of the Short
low_thud(c["hitp"], -6, 74.0, 0.5, 0.14)
low_thud(c["hitp"] + 0.05, -10, 120.0, 0.3, 0.09)
bed.add(pan_st(fade(chain_jingle(0.42, 86, True), 0.002, 0.08), -0.4), c["hitp"] + 0.07, db(-12))   # its chain (high)
sfx.add(pan_st(fade(chain_jingle(0.3, 87, False), 0.004, 0.06), -0.4), c["those_end"] + 0.03, db(-15))   # it swings back (in the pause after "THOSE.")
sfx.add(pan_st(fade(filt(creak(0.3, 88, 60, 110), "bandpass", (250, 1500)), 0.02, 0.06), -0.35), c["those_end"] + 0.06, db(-19))
wheee(c["those_end"] + 0.05, 0.44, -17, 115, True)

# ================================================================= 7. So your index isn't lazy. It's LOAD-BEARING.
fwip(SHOT["lazy"] - 0.05, -16, 120, -0.3, 0.14)
for i, k in enumerate(("clim1", "clim2")):                                                    # they land on it, a step higher each time
    fwip(c[k] - 0.18, -19, 121 + i, 0.2, 0.16)
    low_thud(c[k], -10 - i, 150.0 + 35 * i, 0.2, 0.05)
    bed.add(pan_st(glint(5600 + 600 * i, 0.08, 123 + i), 0.2), c[k], db(-13))
low_thud(c["clim3"], -11, 230.0, 0.18, 0.05)
sfx.add(pan_st(fade(blip(900, 1500, 0.09, 125, 0.03), 0.001, 0.03), 0.25), c["clim3"], db(-15))   # the chick (in the pause after "lazy.")
sfx.add(pan_st(fade(filt(creak(0.18, 126, 90, 160), "bandpass", (250, 1600)), 0.01, 0.04), 0.2), c["clim3"] + 0.1, db(-26))
bed.add(pan_st(fade(norm(edges(bonk(), 240.0, 4200.0)), 0.0005, 0.03), 0.2), c["hat"] + 0.12, db(-8))   # the hard hat
low_thud(c["hat"] + 0.12, -8, 135.0, 0.24, 0.07)
shimmer(c["sign"] + 0.1, -18, 5, 130, 0.2, 0.05, 6000.0, 420.0)
sfx.add(pan_st(fade(ding(88, 0.16, 131), 0.001, 0.05), 0.15), c["load_end"] + 0.03, db(-19))   # (after the last word: gone before the loop)

# ================================================================= score: the loop score (12 bars), stopping dead eight times
BPM, BEAT, BARS = fit_loop(DUR, 104, 120, bars=12)
bB, bC, bD, bE = (bar_at(c[k], BEAT, p) for k, p in (("glass", 4), ("now2", 4), ("and", 4), ("so", 4)))
print(f"loop score: {BARS} bars at {BPM:.1f} BPM (beat {BEAT:.3f} s; bars x 4 x beat = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s); sections at {bB:.2f}, {bC:.2f}, {bD:.2f}, {bE:.2f} s")
groove(mus, 0.0, bB, BPM, ["F", "Bb", "C", "F"], gain=-15.0, seed=10, kick_on=True, snaps=True, arp=True)          # a waddle
groove(mus, bB, bC, BPM, ["Dm", "Bb", "Gm", "A"], gain=-15.5, seed=12, kick_on=False, snaps=False, arp=False, cutoff=1100)   # inside the glass
k = 0
while bB + k * BEAT / 2 < bC - 0.05:
    m = [62, 65, 69, 74, 69, 65, 62, 57][k % 8]
    mus.add(pan_st(fade(harpsi(L.mtof(m), 0.24, 300 + k), 0.002, 0.05), 0.2 * ((-1) ** k)), bB + k * BEAT / 2, db(-28))
    k += 1
groove(mus, bC, bD, BPM, ["Bb", "F", "C", "F"], gain=-14.5, seed=13, kick_on=False, snaps=True, arp=True)          # the bowl: sunny
riff(mus, [(0, 77), (0.75, 81), (1.5, 84), (2.5, 82), (3, 81), (3.5, 77)], BEAT, bC, bD, every=4, gain=-29)
groove(mus, bD, bE, BPM, ["Dm", "Dm", "Bb", "C"], gain=-14.0, seed=14, kick_on=True, snaps=True, arp=False, sixteen=True)   # the ring: a march
groove(mus, bE, DUR - 1e-4, BPM, ["F", "Bb", "C", "F"], gain=-14.5, seed=15, kick_on=True, snaps=True, arp=True)   # the waddle again, into bar 1
claps(mus, bE, DUR, BEAT, gain=-28)
shaker(mus, 0.0, bB, BEAT, gain=-35)
shaker(mus, bC, DUR, BEAT, gain=-35)
for i in range(int(DUR / BEAT)):                                                             # sleigh bells on the beat (above 6 kHz)
    if bB <= i * BEAT < bC:
        continue
    n = int(0.09 * SR)
    mus.add(filt(L.white(n, 700 + i), "bandpass", (6800, 12000)) * expdecay(n, 0.03), i * BEAT, db(-33), pan=0.3 * ((-1) ** i))
mus.add(pan_st(fade(marimba(L.mtof(72), 0.2, 500), 0.002, 0.05), 0.2), DUR - BEAT, db(-28))   # two pickup notes into bar 1
mus.add(pan_st(fade(marimba(L.mtof(76), 0.18, 501), 0.002, 0.06), -0.2), DUR - BEAT / 2, db(-29))
silence(mus, [(0.0, c["loose"] + 0.24),
              (c["sink"] - 0.04, c["your1"] + 0.14),            # the squeeze
              (c["index_end"] - 0.04, c["its"] + 0.02),         # tok ... "Can't?"
              (c["slam"] - 0.04, c["to"] + 0.02),               # CLANK
              (c["sw2"] - 0.05, c["now2"] + 0.05),              # HINGES. SQUEAK
              (c["folding_end"] - 0.06, c["pool"] + 0.5),       # the splash
              (c["and"] - 0.08, c["and"] + 0.14),
              (c["two3_end"] - 0.02, c["boxers"] + 0.1),        # the bell
              (c["on3"] - 0.06, c["those_end"] + 0.1),          # full silence, then the bag
              (c["lazy_end"] - 0.02, c["load"] + 0.12)])        # the tower stands

master(WORK, sfx, bed, mus, amb, levels={"music": -13.5, "sfx": -9.0}, duck={"music": 0.74})
