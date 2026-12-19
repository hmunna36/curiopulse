"""The Top of EVEREST Is the Bottom of a SEA 🌊 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
One sound per character: the sea bug is a steel-pan calypso (it goes under water with the mud, plays on from inside the
rock like a tiny radio, and wins at the end), he is brass and marimba, INDIA is a low march, the elevator is muzak.
The muzak's last note is the car's DING. The score is fitted to whole bars, so it is on bar 1 again when the picture loops.
Rule: a sound that lives in the speech band goes in a pause; on a word only what is under 250 Hz or above 5.2 kHz.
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

sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()   # bed = SFX that duck harder under the voice
c = C


def edges(y, lo=250, hi=5200):
    """only what is under `lo` Hz and above `hi` Hz: a sound that can sit on a spoken word"""
    return filt(y, "lowpass", lo) + filt(y, "highpass", hi)


def hi_only(y, f=5200):
    return filt(y, "highpass", f)


def low(y, f=230):
    return filt(y, "lowpass", f)


def shimmer(t0, t1, bus, gain, seed=0, rate=26.0, lo=5600, hi=8600):
    """a run of glints (all above 5 kHz): a sparkle that can sit on words"""
    r = np.random.default_rng(seed)
    k, t = 0, t0
    while t < t1:
        bus.add(glint(float(r.uniform(lo, hi)), 0.08, seed + k), t, gain * float(r.uniform(0.6, 1.0)), pan=float(r.uniform(-0.6, 0.6)))
        t += float(r.exponential(1.0 / rate))
        k += 1


def bubbles(t0, t1, gain, seed=0, rate=16.0, on_word=True, pan=0.0):
    g = gurgle(t1 - t0, seed, rate)
    sfx.add(pan_st(hi_only(g, 5000) * 2.2 + low(g, 260) if on_word else g, pan), t0, gain)
    if on_word:
        shimmer(t0, t1, bed, gain * 0.9, seed + 500, rate * 0.9, 5400, 7600)


def sub(t, gain, f0=95, f1=36, dur=0.5, tau=0.24, seed=0, pan=0.0):
    sfx.add(pan_st(low(thump(dur, f0, f1, tau, seed), 190), pan), t, gain)


def cut(t, seed, gain=-23.0, f1=2500, on_word=True):
    w = whoosh(0.24, 500, f1, seed)
    sfx.add(pan_st(hi_only(w * 2.0, 4200) if on_word else w, 0), t - 0.16, db(gain))


def muffle(bus, spans):
    """[(t0, t1, cutoff Hz, gain)]: what is in the bus between t0 and t1, heard through water, mud or a wall"""
    src = bus.x.copy()
    for a, b_, f, g in spans:
        w = gate(N, [(a, b_)], smooth=0.025)
        y = np.stack([filt(src[k], "lowpass", f, 4) for k in range(src.shape[0])])
        bus.x[:] = bus.x * (1 - w) + y * g * w


# ================================================================= the grid
BPM, BEAT, BARS = fit_loop(DUR, bars=None, want=112.0)
b = lambda t: bar_at(t, BEAT, 1)                                  # noqa: E731  the nearest beat
print(f"score: {BARS} bars at {BPM:.2f} bpm")

# ================================================================= ambience: one bed per place
summit = [(0, SHOT["flood"] + 0.5), (SHOT["rock"], END["rock"]), (SHOT["ding"], c["sea4_end"] + 0.02), (c["bug_end"], DUR)]
water = [(c["over"] - 0.1, SHOT["trees"]), (SHOT["bugs"], c["lay4"])]
shore = [(SHOT["trees"], END["trees"]), (SHOT["crash"], c["cut_face"]), (SHOT["up"], c["cut_btn"])]
howl = filt(filt(pink(N, 3), "bandpass", [180, 620]) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.31 * tt) * np.sin(2 * np.pi * 0.17 * tt + 1)), "lowpass", 260)
amb.x += pan_st(howl, 0.15) * 2.2 * gate(N, summit)                                         # wind round the summit
amb.x += pan_st(hi_only(pink(N, 4), 6000), -0.25) * 0.10 * gate(N, summit)                 # blown snow
amb.x += pan_st(filt(brown(N, 5), "lowpass", 170), 0) * 1.0 * gate(N, water)               # under water: a low hum
amb.x += pan_st(filt(brown(N, 6), "lowpass", 240), 0) * 0.5 * gate(N, shore)               # the open shore
amb.x += pan_st(hi_only(pink(N, 7), 6200), 0.3) * 0.12 * (0.55 + 0.45 * np.sin(2 * np.pi * 0.42 * tt)) * gate(N, shore)   # its surf
amb.x += pan_st(filt(brown(N, 8), "lowpass", 200), 0) * 0.5 * gate(N, [(SHOT["still"], END["nails"]), (c["cut_btn"], END["ride"])])
amb.x *= 1 - 0.97 * gate(N, [(c["sea4_end"] + 0.02, c["bug"] - 0.01)], smooth=0.03)        # full silence before the payoff

# ================================================================= 1. the hook: he hauls himself up
sfx.add(pan_st(edges(creak(0.34, 11, 60, 130), lo=200, hi=5600), -0.3), 0.24, db(-22))            # the rope takes his weight
sfx.add(pan_st(low(thump(0.16, 130, 60, 0.06, 12)), -0.4), c["heave"], db(-14))            # a mitten digs in
bed.add(pan_st(hi_only(breath(0.5, 13, True), 5000), -0.2), 0.02, db(-13))                 # his breath
sfx.add(pan_st(hi_only(slurp(0.36, 14, 15.0) * 2.0, 5000), 0.5), c["sip0"], db(-17))      # the bug's straw, on the word: edges
bed.add(glint(6900, 0.1, 15), c["spot"], db(-17), pan=0.4)

# ================================================================= 2. the flood
_r = c["over"] - c["rise"]
sfx.add(pan_st(low(filt(brown(int((_r + 0.2) * SR), 21), "lowpass", 210) * np.linspace(0.05, 1, int((_r + 0.2) * SR)) ** 1.6, 220), 0), c["rise"], db(-9))   # the water rises: a rumble...
_h = hi_only(white(int(_r * SR), 22), 5600) * np.linspace(0, 1, int(_r * SR)) ** 1.8
sfx.add(pan_st(fade(_h, 0.02, 0.05), 0), c["rise"], db(-20))                              # ...and a hiss
sfx.add(pan_st(edges(splash(0.8, 23, 1.3)), 0), c["over"] - 0.04, db(-11))                # over his head
sub(c["over"], db(-12), 80, 34, 0.5, 0.2, 24)

# ================================================================= 3. the sea floor
sub(c["land"], db(-11), 110, 45, 0.32, 0.12, 31, -0.2)
sfx.add(pan_st(hi_only(rustle(0.4, 32), 5400), -0.2), c["land"], db(-20))                  # sand
bubbles(c["land"] - 0.2, c["floor0_end"], db(-17), 33, 18, True, -0.2)
sfx.add(pan_st(glass_tink(34, 2500, 0.3), 0.35), c["floor0_end"] + 0.02, db(-15))          # cheers: the glass, in the pause
sfx.add(pan_st(gurgle(0.26, 35, 24), -0.2), c["floor0_end"] + 0.06, db(-21))               # he glugs
sfx.add(pan_st(squeak(0.12, 1500, 2400), 0.1), c["peek"] - 0.05, db(-25))                  # the sunglasses slip down

# ================================================================= 4-5. "Yep!", and the warm sea
for k, m in enumerate((84, 79)):                                                          # two nods
    mus.add(pan_st(steel_pan(m, 0.3, 41 + k), 0.1), c["nod"] + 0.11 + 0.2 * k, db(-19))
cut(SHOT["sea"], 51, -17)
_m = low(slide(95, 62, 1.5, 0.02, None, 5), 240)
sfx.add(pan_st(fade(_m, 0.25, 0.4), 0.5), c["glide"] + 0.05, db(-15))                      # the long thing glides in: a low hum
bubbles(SHOT["sea"], c["sunny"], db(-22), 52, 10, True, -0.3)
bed.add(glint(7000, 0.1, 53), c["label"], db(-15))                                         # the label pops
shimmer(c["sunny"], c["sea1"], bed, db(-21), 54, 16)                                       # the sun through the water

# ================================================================= the flash-forward: a slice of the ride (muzak below)
sfx.add(pan_st(hi_only(whoosh(0.2, 2000, 9000, 56), 2500), 0), c["ff"] - 0.08, db(-15))
sfx.add(pan_st(whoosh(0.2, 2600, 500, 57), 0), SHOT["trees"] - 0.15, db(-10))

# ================================================================= 6. before TREES: the palms blink out; a beat; he drops
sub(c["vanish"], db(-13), 190, 80, 0.09, 0.03, 65)                                         # ...with a soft pop under the word
shimmer(c["vanish"], c["vanish"] + 0.26, bed, db(-8), 61, 60)                             # pff: they're gone (on the word)
sfx.add(pan_st(hi_only(whoosh(0.14, 5000, 9000, 62), 5000), 0), c["vanish"], db(-13))
sfx.add(pan_st(hi_only(slide(7600, 5300, c["thud"] - c["drop"], 0.0, None, 1), 5000), 0), c["drop"], db(-19))   # he falls
sub(c["thud"], db(-9), 105, 42, 0.36, 0.14, 63)
sfx.add(pan_st(hi_only(rustle(0.4, 64), 5400), 0), c["thud"], db(-18))
for k, f in enumerate((392.0, 294.0)):                                                     # LOADING 0%: bee-boop, in the pause
    sfx.add(pan_st(beep(f, 0.10), 0), c["existed_end"] + 0.03 + 0.13 * k, db(-25))

# ================================================================= 7. the mud: five layers, each one a thump and a splat
for i, (a, word) in enumerate(((c["lay1"], True), (c["lay2"], True), (c["lay3"], False), (c["lay4"], False), (c["lay5"], False))):
    sub(a, db(-11 + 0.8 * i), 120 - 8 * i, 44 - 2 * i, 0.34, 0.13, 71 + i)
    q = squelch(0.26, 76 + i)
    sfx.add(pan_st(edges(q) if word else q, 0.3 * (-1) ** i), a, db(-18 if word else -19))
sfx.add(pan_st(filt(slurp(0.34, 82, 15.0), "lowpass", 900), 0), c["lay5"] + 0.1, db(-16))  # ...it sips on under there

# ================================================================= 8. still in the rock
cut(SHOT["rock"], 83, -24, on_word=False)
bed.add(glint(6400, 0.12, 84), SHOT["rock"] + 0.12, db(-15), pan=0.3)                       # the glass
sfx.add(pan_st(hi_only(slurp(0.3, 85, 15.0) * 2.0, 5000), 0.3), c["rock"] - 0.3, db(-20))
sfx.add(pan_st(gulp(86), -0.3), c["rock_end"] + 0.06, db(-15))                              # he swallows, in the pause

# ================================================================= 9. INDIA: the march, the crash, the glass
sfx.add(pan_st(np.tanh(2.5 * whoosh(0.4, 300, 3600, 91, peak=0.3)) / np.tanh(2.5), 0), SHOT["crash"] - 0.28, db(-15))   # the whip
_bow = hi_only(pink(int((c["impact"] - SHOT["crash"]) * SR), 92), 5600)
sfx.add(pan_st(fade(_bow * np.linspace(0.4, 1, len(_bow)), 0.05, 0.02), 0), SHOT["crash"], db(-24))   # its bow wave
sub(c["impact"], db(-5), 120, 30, 0.9, 0.4, 93)                                             # CRASH (on the word: the edges only)
sfx.add(pan_st(low(L.thunder(1.0, 94), 230), 0), c["impact"] + 0.02, db(-8))
sfx.add(pan_st(filt(crack(0.4, 95), "highpass", 5000), 0), c["impact"], db(-12))
sfx.add(pan_st(hi_only(crumple(0.6, 96), 5200), 0.2), c["impact"] + 0.03, db(-16))
for k in range(9):                                                                         # the peaks pop up, one by one
    sfx.add(pan_st(low(thump(0.1, 190 + 12 * k, 90, 0.04, k), 250), 0.6 * (-1) ** k), c["impact"] + 0.06 + 0.035 * k, db(-18))
    bed.add(glint(5600 + 320 * k, 0.06, 97 + k), c["impact"] + 0.06 + 0.035 * k, db(-19), pan=0.6 * (-1) ** k)
sfx.add(pan_st(hi_only(slide(5400, 8200, c["splat"] - c["cut_face"], 0.0, None, 1), 5000), 0), c["cut_face"], db(-24))   # he flies at us
sub(c["splat"], db(-8), 130, 50, 0.3, 0.1, 106)                                             # SPLAT on the glass (on "Asia")
sfx.add(pan_st(hi_only(slap_hit(107), 5000), 0), c["splat"], db(-12))
sfx.add(pan_st(hi_only(squelch(0.3, 108), 5000) * 2, 0), c["splat"], db(-17))
for k, (f0, f1) in enumerate(((900, 1350), (1300, 760))):                                  # ...and he squeaks down it
    _q = slide(f0, f1, 0.19, 0.0, 3600, 5)
    sfx.add(pan_st(fade(_q * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 46 * ar(len(_q))))), 0.01, 0.03), 0.1), c["asia_end"] + 0.02 + 0.21 * k, db(-21))

# ================================================================= 10. it's STILL crashing
sfx.add(pan_st(low(snore(0.55, 111), 240), 0), SHOT["still"] + 0.05, db(-14))              # he is asleep (under the words)
sfx.add(pan_st(edges(creak(0.5, 112, 45, 95)), -0.3), c["krrk"], db(-13))                  # krrrk: they move a centimetre
sub(c["krrk"], db(-12), 80, 38, 0.4, 0.18, 113)
sfx.add(pan_st(hi_only(crumple(0.5, 114), 5400), 0.4), c["krrk"] + 0.08, db(-21))          # pebbles
bed.add(glint(6200, 0.1, 115), c["eye"], db(-13))                                          # one eye opens
sfx.add(pan_st(boing(0.32, 250, 116), 0.3), c["crashing_end"] + 0.03, db(-17))              # the spider, in the pause

# ================================================================= 11. the fingernail race
cut(SHOT["nails"], 121, -19, on_word=False)
sfx.add(pan_st(edges(ratchet(c["tie"] - c["race"], 12, 30, 122, edges=True)), 0.4), c["race"], db(-19))   # the months fly by
sfx.add(pan_st(hi_only(flutter(0.3, 123), 5000), 0.4), c["race"] + 0.1, db(-23))
bed.add(glint(5900, 0.1, 124), c["fast"] + 0.2, db(-17), pan=-0.2)                          # the snail goes past
_dr = drumroll(c["tie"] - c["nails"], 125)
sfx.add(pan_st(low(_dr, 240) if getattr(_dr, "ndim", 1) == 1 else low(_dr.mean(axis=0), 240), 0), c["nails"], db(-13))
sfx.add(pan_st(hi_only(tiny_crowd(0.8, 126), 5200) * 2.0, 0), c["tie"] + 0.02, db(-20))    # a tie!
sfx.add(pan_st(fade(bell(1568.0, 0.32, 0.09), 0.001, 0.05), 0.3), c["grow_end"] + 0.02, db(-21))                # the bell, in the pause

# ================================================================= 12. nowhere to go ... the button ... UP
cut(SHOT["up"], 131, -22)
for k in range(5):                                                                         # the squeeze: creaks that climb
    t_ = c["push"] + 0.14 + k * (c["jam"] - c["push"] - 0.1) / 5
    sfx.add(pan_st(edges(creak(0.34, 132 + k, 45 + 12 * k, 100 + 26 * k)), 0.35 * (-1) ** k), t_, db(-19 + k))
sfx.add(pan_st(low(filt(brown(int((c["jam"] - c["push"]) * SR), 138), "lowpass", 160) * np.linspace(0.1, 1, int((c["jam"] - c["push"]) * SR)), 200), 0), c["push"], db(-11))
sub(c["nowhere"], db(-10), 110, 46, 0.26, 0.1, 148)                                            # crunch...
sfx.add(pan_st(hi_only(crumple(0.3, 149), 5200), 0), c["nowhere"], db(-15))
sub(c["jam"], db(-9), 100, 40, 0.34, 0.12, 139)                                               # ...CRUNCH
sfx.add(pan_st(hi_only(crumple(0.34, 140), 5200), 0), c["jam"], db(-13))
sfx.add(pan_st(squeak(0.14, 1100, 1700), 0), c["go_end"] - 0.02, db(-23))                   # stuck
sfx.add(pan_st(whoosh(0.18, 700, 2600, 141), -0.3), c["cut_btn"] + 0.02, db(-23))           # its leg reaches...
sfx.add(pan_st(filt(chop(142, 0.5), "lowpass", 2400), 0.05), c["press"], db(-14))           # ...click
sfx.add(pan_st(ding(84, 0.28, 143, 1.0), 0.05), c["press"] + 0.03, db(-17))                 # ...and the light comes on
sub(c["shoot"], db(-6), 70, 120, 0.7, 0.35, 144)                                            # UP!
sfx.add(pan_st(low(L.thunder(0.9, 145), 230), 0), c["shoot"] - 0.02, db(-9))
sfx.add(pan_st(hi_only(riser(0.5, 146, 2000, 9000), 5200), 0), c["shoot"] - 0.05, db(-15))
sfx.add(pan_st(np.tanh(2.2 * whoosh(0.5, 300, 4200, 147, peak=0.35)) / np.tanh(2.2), 0), c["up_end"] - 0.06, db(-14))

# ================================================================= 13. the ride (no words: the muzak has the stage)
sfx.add(pan_st(filt(white(int((c["ding"] - c["ride"]) * SR), 151), "bandpass", [300, 900]) * 0.5, 0.3), c["ride"], db(-33))   # the car hums
for k in range(6):                                                                         # his ice axes: tk ... tk ... tk
    t_ = c["pass"] - 0.28 + 0.2 * k
    if t_ < c["pass_end"] + 0.1:
        sfx.add(pan_st(filt(chop(152 + k, 0.4), "highpass", 900), -0.5), t_, db(-8.5 if k % 2 else -6.5))
        sfx.add(pan_st(glass_tink(160 + k, 3300 + 200 * (k % 2), 0.08), -0.5), t_, db(-14))
for k, (f0, f1) in enumerate(((150, 205), (165, 130))):                                    # hnng
    _g = gibber(0.34, 170 + k, f0, False) if k == 0 else None
    if _g is not None:
        sfx.add(pan_st(fade(filt(_g, "lowpass", 1100), 0.03, 0.08), -0.45), c["pass"] - 0.42, db(-20))
sfx.add(pan_st(whoosh(0.5, 400, 1800, 172, 0.5), 0.2), c["pass_end"] - 0.02, db(-19))       # the car speeds up again

# ================================================================= 14. DING
_dg = bell(1396.9, 1.1, 0.42) + 0.45 * bell(2793.8, 1.1, 0.25)
_dg = _dg * np.where(ar(len(_dg)) < 0.5, 1.0, np.exp(-(ar(len(_dg)) - 0.5) / 0.07))             # it has stopped ringing by "So"
sfx.add(pan_st(fade(_dg, 0.001, 0.2), 0), c["ding"], db(-11))                              # the muzak's last note
sfx.add(pan_st(whoosh(0.26, 400, 1500, 181), 0), c["open"], db(-22))                        # the doors
sfx.add(pan_st(fade(filt(pink(int(0.6 * SR), 182), "bandpass", [350, 1500]) * np.sin(np.pi * np.linspace(0, 1, int(0.6 * SR))) ** 0.6, 0.02, 0.15)[: int(0.46 * SR)] * np.linspace(1, 0, int(0.46 * SR)) ** 0.5, 0.2), c["open"] + 0.02, db(-20))   # the wind rushes in
sfx.add(pan_st(fade(ice_crack(0.27, 183), 0.0005, 0.06), 0.2), c["freeze"], db(-16))                             # its drink freezes
sfx.add(pan_st(np.tanh(2.2 * whoosh(0.34, 400, 3400, 184, peak=0.3)) / np.tanh(2.2), 0), SHOT["first"] - 0.28, db(-18))   # the whip

# ================================================================= 15. 1ST!
sfx.add(pan_st(hi_only(whoosh(0.2, 2500, 9000, 191), 4500), 0), c["plant"] - 0.18, db(-21))
sub(c["plant"], db(-10), 130, 55, 0.3, 0.1, 192)
sfx.add(pan_st(hi_only(chop(193, 0.8), 5000), 0.1), c["plant"], db(-15))
sfx.add(pan_st(hi_only(flutter(1.4, 194), 5200), 0.2), c["plant"] + 0.05, db(-23))          # the flag
shimmer(c["pose"] + 0.1, c["pose"] + 0.5, bed, db(-11), 195, 24)                            # his teeth
sub(c["party"], db(-8), 150, 60, 0.16, 0.05, 196)                                          # his party popper (on the word: edges)
sfx.add(pan_st(filt(crack(0.2, 197), "highpass", 5200), 0), c["party"], db(-9))
sfx.add(pan_st(hi_only(crumple(0.9, 198), 5400), 0), c["party"] + 0.03, db(-15))             # paper, still falling when the slurp comes

# ================================================================= 16. SLUUURP ... his eyes ... A sea ... BUG
cut(SHOT["bug"], 201, -27, on_word=False)
sfx.add(pan_st(fade(slurp(c["a"] - c["slurp"] - 0.02, 202, 13.0), 0.01, 0.05), 0.45), c["slurp"], db(-12))
sfx.add(pan_st(hi_only(slide(6000, 7000, 0.12, 0.0, None, 1), 5000), 0.1), c["slide"], db(-17))   # his eyes slide over
# the biggest hit of the Short, on the punch word: the sub and the air (the words keep the middle), then the middle in its tail
sub(c["medal"], db(-3.5), 110, 30, 0.9, 0.42, 211)
sfx.add(pan_st(low(kick(1.4), 240), 0), c["medal"], db(-6))
sfx.add(pan_st(filt(crack(0.3, 212), "highpass", 5200), 0), c["medal"], db(-11))
_cy = cymbal(213, 1.4)
sfx.add(np.stack([hi_only(_cy[k], 5200) for k in range(2)]) if getattr(_cy, "ndim", 1) == 2 else hi_only(_cy, 5200), c["medal"], db(-15))
shimmer(c["medal"] + 0.02, c["medal"] + 0.55, bed, db(-12), 214, 46)                        # the medal
sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0), c["bug_end"] + 0.02, db(-18))
sfx.add(pan_st(hi_only(whoosh(0.2, 2500, 8000, 215), 4500), -0.5), c["bug_end"] - 0.2, db(-20))   # his face comes in

# ================================================================= 17. it took the elevator
sfx.add(pan_st(whoosh(0.2, 500, 2000, 221), 0), SHOT["lift"] - 0.12, db(-25))
_d = int((c["shut_end"] - c["shut"]) * SR)
sfx.add(pan_st(fade(hi_only(white(_d, 222), 6000) * 0.6, 0.04, 0.02), 0.3), c["shut"], db(-27))   # the doors slide
sub(c["shut_end"], db(-9), 120, 60, 0.16, 0.06, 223, 0.3)
sfx.add(pan_st(hi_only(chop(224, 0.5), 5200), 0.3), c["shut_end"], db(-15))                                  # ...and meet
sfx.add(pan_st(hi_only(slide(8200, 5300, 0.42, 0.0, None, 1), 5000), -0.5), c["fall"], db(-25))   # he goes over
sfx.add(pan_st(slide_whistle(0.17, 1500, 700), -0.5), c["elev_end"] + 0.01, db(-25))

# ================================================================= 18. the loop: two mittens, a heave
for k, dt in enumerate((0.0, 0.045)):
    sfx.add(pan_st(filt(slap_hit(231 + k), "lowpass", 4200), -0.45 + 0.35 * k), c["slap"] + dt, db(-13 - 2 * k))
    sub(c["slap"] + dt, db(-14), 120, 60, 0.16, 0.06, 233 + k, -0.4 + 0.3 * k)
sfx.add(pan_st(hi_only(crumple(0.25, 235), 5200), -0.3), c["slap"], db(-20))                 # snow
sfx.add(pan_st(creak(0.26, 236, 60, 130), -0.3), c["slap"] + 0.16, db(-24))

# ================================================================= the score
CAL = ["F", "Bb", "C", "F"]
PAN = [(0, 77), (0.75, 81), (1.5, 84), (2.5, 82), (3, 81), (3.5, 77), (4, 79), (4.75, 82), (5.5, 86), (6.5, 84), (7, 82), (7.5, 79)]


def brass(m, d, seed=0, cutoff=1900):
    y = note(mtof(m), d, 0.03, 0.9, cutoff, voices=2, seed=seed)
    return fade(y / (np.abs(y).max() + 1e-9), 0.006, 0.05)


def wood(m, d, s_):
    return marimba(mtof(m), d, s_)


# A: the hook: his climb (marimba and a light beat, brass on the peak), then it goes under water with him
s_yep = b(SHOT["yep"])
groove(mus, 0.0, s_yep, BPM, ["F", "Bb"], gain=-5, seed=10)
for bt, m in ((0.5, 69), (1, 72), (2, 77)):
    mus.add(pan_st(brass(m, 0.42 if bt < 2 else 0.9, 300 + m), -0.15), bt * BEAT, db(-24))
# B: the bug's calypso: the warm sea and the shore, dead for the missing trees
s_stop = c["vanish"] + 0.02                                       # the calypso stops with the trees
groove(mus, s_yep, s_stop, BPM, CAL, gain=-4, seed=12)
riff(mus, PAN, BEAT, t0=s_yep, t1=c["ff"] - 0.05, every=8, gain=-18)
shaker(mus, s_yep, s_stop, BEAT)
# C: ...and again, buried layer by layer; from inside the rock it is a tiny radio
s_bug = c["existed_end"] + 0.02
groove(mus, s_bug, SHOT["rock"], BPM, ["F", "C"], gain=-4, seed=14)
riff(mus, [(0, 77), (0.5, 81), (1, 84), (1.5, 82), (2, 81), (2.5, 77), (3, 79), (3.5, 82)], BEAT, t0=s_bug, t1=SHOT["rock"], every=4, gain=-17)
radio = Bus()
riff(radio, [(0, 77), (0.5, 81), (1, 84), (1.5, 82)], BEAT, t0=SHOT["rock"] + 0.04, t1=c["rock"] - 0.06, every=4, gain=-14, octave=None, width=0.0)
mus.x += np.stack([filt(filt(radio.x[k], "highpass", 900), "lowpass", 2600) for k in range(2)]) * 0.55
# D: INDIA: a low march to the crash
s_mar = SHOT["crash"] + 0.01
for k in range(5):
    t_ = s_mar + k * BEAT / 2
    if t_ < c["impact"] - 0.05:
        mus.add(pan_st(brass([41, 48, 41, 48, 53][k], 0.22, 310 + k, 700), 0), t_, db(-13))
        mus.add(kick(), t_, db(-15))
        mus.add(filt(snare(320 + k, 0.1), "highpass", 1200), t_ + BEAT / 4, db(-25), pan=0.2)
mus.add(pan_st(riser(c["impact"] - s_mar, 330, 150, 700), 0), s_mar, db(-27))
# E: still: a lullaby
for k, m in enumerate((81, 77, 72, 79, 76, 72)):
    mus.add(pan_st(music_box(mtof(m), 0.8, 340 + k), 0.25 * (-1) ** k), SHOT["still"] + 0.10 + k * BEAT * 0.62, db(-20))
drone(mus, SHOT["still"], END["still"] - 0.05, [53, 57, 60], cutoff=600, gain=-27, seed=350, swell=0.4)
# F: the race: the marimba runs
s_race = b(SHOT["nails"])
groove(mus, s_race, c["tie"], BPM, ["Bb", "C"], gain=-4, seed=16, sixteen=True)
claps(mus, s_race, c["tie"], BEAT, gain=-25)
for k, m in enumerate((77, 81, 84)):
    mus.add(pan_st(steel_pan(m, 0.3, 360 + k), 0.2 * (k - 1)), c["grow_end"] + 0.01, db(-20))
# G: nowhere to go: the same four notes, each time a step higher, under a pad that tightens
s_up = SHOT["up"]
for k in range(8):
    t_ = s_up + 0.04 + k * BEAT / 2
    if t_ < c["jam"]:
        mus.add(pan_st(pizz(mtof(53 + k), 0.3, 370 + k), 0.2 * (-1) ** k), t_, db(-13))
        mus.add(pan_st(wood(77 + k, 0.2, 380 + k), -0.2 * (-1) ** k), t_, db(-21))
drone(mus, s_up, c["go_end"], [50, 53, 56, 59], cutoff=700, gain=-21, seed=390, swell=1.2)
mus.add(pan_st(brass(77, 0.5, 391, 2600), 0), c["shoot"], db(-18))                          # UP!
mus.add(pan_st(brass(72, 0.5, 392, 2600), 0.2), c["shoot"], db(-20))


# I: the muzak: a small bossa for an elevator, six beats long; the car's bell is its last note
def muzak(t0, t1, gain=0.0, whole=None):
    """plays from t0; `whole` = the length the six beats are fitted to"""
    out, q = Bus(), (whole or (t1 - t0)) / 6.0
    for bt, m, d in ((0, 41, 1.2), (1.5, 48, .5), (2, 41, 1.2), (3.5, 48, .5), (4, 43, 1.2), (5.5, 48, .5)):
        out.add(pan_st(pizz(mtof(m), 0.5, 400 + m) * 1.3, 0), t0 + bt * q, db(-12))
    for bt, ch, d in ((0, (65, 69, 72, 76), 4), (4, (65, 70, 74, 77), 1.5), (5.5, (64, 70, 74), .6)):
        out.add(pad([mtof(m) for m in ch], d * q, 0.05, 1500, 410 + int(bt)), t0 + bt * q, db(-21))
        for h in (0.0, 1.5, 3.0):
            if h < d:
                for j, m in enumerate(ch):
                    out.add(pan_st(marimba(mtof(m), 0.25, 420 + j, 0.6), 0.2 * (j - 1.5)), t0 + (bt + h) * q, db(-26))
    for bt, m, d in ((0, 84, .5), (.5, 81, .5), (1, 88, 1.4), (2.5, 86, .5), (3, 84, .9), (4, 82, .5), (4.5, 86, .5), (5, 84, .5), (5.5, 88, .5)):
        n_ = int(1.1 * SR)
        v = bell(mtof(m), 1.1, 0.34) * (1 + 0.28 * np.sin(2 * np.pi * 6.2 * ar(n_)))[: len(bell(mtof(m), 1.1, 0.34))]
        out.add(pan_st(fade(v, 0.002, 0.1), 0.12), t0 + bt * q, db(-15))
    for k in range(12):
        n_ = int(0.04 * SR)
        out.add(filt(white(n_, 430 + k), "highpass", 6000) * expdecay(n_, 0.013), t0 + k * q / 2, db(-25 + (3 if k % 2 else 0)), pan=0.4)
    for bt in (0, 1.5, 3, 4, 5.5):
        out.add(pan_st(filt(chop(440 + int(bt * 2), 0.4), "highpass", 700), -0.3), t0 + bt * q, db(-23))
    y = np.stack([filt(filt(out.x[k], "highpass", 150), "lowpass", 6500) for k in range(2)])
    i0, i1 = span(t0, t1)
    w = np.zeros(N)
    w[max(0, i0):min(N, i1)] = 1.0
    f_ = int(0.012 * SR)
    w = np.convolve(w, np.ones(f_) / f_, "same")
    return y * w * db(gain)


ride_len = c["ding"] - c["ride"]
mz = muzak(c["ride"], c["ding"], -1.0)
mus.x += mz
# the flash-forward is half a second of it, the button line its first bar again
_a, _b = span(c["pass"], c["pass"] + (SHOT["trees"] - c["ff"]))
_o = int(round(c["ff"] * SR))
_seg = mz[:, _a:_b] * np.hanning(2 * int(0.02 * SR))[:int(0.02 * SR)].mean() * 2
mus.x[:, _o:_o + _seg.shape[1]] += _seg
# J: his fanfare
s_fan = c["who"] - 0.06
for bt, ms, d in ((0, (65, 69, 72), .3), (.5, (65, 69, 72), .2), (.75, (65, 69, 72), .2), (1, (67, 70, 74), .5), (2, (69, 72, 77), 1.9)):
    t_ = s_fan + bt * BEAT * 0.98
    for j, m in enumerate(ms):
        mus.add(pan_st(brass(m, d * BEAT * 1.02, 450 + j + int(bt * 4), 2300), 0.25 * (j - 1)), t_, db(-18))
    mus.add(kick(), t_, db(-16))
    mus.add(snare(460 + int(bt * 4), 0.12), t_, db(-25), pan=0.2)
mus.add(pan_st(filt(drumroll(0.9, 470), "lowpass", 900) if getattr(drumroll(0.9, 470), "ndim", 1) == 1 else filt(drumroll(0.9, 470).mean(axis=0), "lowpass", 900), 0), c["pose"], db(-25))
# K: the winner: the bug's calypso in one bar, then its elevator
for k, (bt, m) in enumerate(((0, 84), (0.25, 84), (0.5, 89))):
    mus.add(pan_st(steel_pan(m, 0.5, 480 + k), 0.1), c["bug_end"] + 0.03 + bt * BEAT, db(-15))
    mus.add(pan_st(steel_pan(m - 5, 0.4, 484 + k), -0.2), c["bug_end"] + 0.03 + bt * BEAT, db(-20))
mus.x += muzak(SHOT["lift"], c["fall"] + 0.04, -5.0, whole=ride_len)
# the pickup into bar 1
for k, m in enumerate((72, 76)):
    mus.add(pan_st(wood(m, 0.2, 490 + k), 0.2), DUR - BEAT / 2 + k * BEAT / 4, db(-20))

# ================================================================= the smallest words get room: the score bows for them
for a_, b_, g_ in ((0.05, 0.27, 0.12), (c["and0"] - 0.04, c["youre"], 0.7), (c["and1"] - 0.06, c["sea3"], 0.35),
                   (c["took"] + 0.12, c["elev"], 0.45)):
    mus.x *= 1 - (1 - g_) * gate(N, [(a_, b_)], smooth=0.03)

# ================================================================= the dead stops (each 0.25 s or more), and what muffles it
silence(mus, [(s_stop, c["existed_end"]),                          # the trees are gone
              (c["rock"] - 0.04, SHOT["crash"]),                  # "ROCK."
              (c["impact"] - 0.01, SHOT["still"] + 0.05),         # the crash and the glass
              (c["go_end"] + 0.04, c["shoot"] - 0.02),            # the button
              (c["ding"] - 0.02, c["so"] - 0.02),                 # DING
              (c["first_end"] + 0.06, c["bug_end"] + 0.01)])      # his eyes, "A sea ... BUG."
muffle(mus, [(c["over"], s_yep - 0.02, 520, 1.5),                 # under water
             (c["lay1"], c["lay2"], 2600, 1.0), (c["lay2"], c["lay3"], 1300, 1.1), (c["lay3"], c["lay4"], 720, 1.25),
             (c["lay4"], c["lay5"], 430, 1.35), (c["lay5"], SHOT["rock"], 260, 1.4)])   # the mud
master(WORK, sfx, bed, mus, amb, levels={"music": -8.5, "sfx": -5.0, "voice": -3.0, "amb": -17.0})
