"""Before Trees, Earth Grew 8-Metre MUSHROOMS 🍄 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
The place: a Devonian river plain (wind over an empty land, a far river, no birds: nothing flew yet), the mud under it
(a low rumble), the tree of life signpost. The score: a sunny marimba groove fitted to whole bars, so it is on bar 1 again
when the picture loops; his motif is the marimba riff, the column's is a music box, the millipede plucks (pizz).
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


def shimmer(t0, t1, bus, gain, seed=0, rate=26.0, lo=5600, hi=8600):
    """a run of glints (all above 5 kHz): a sparkle that can sit on words"""
    r = np.random.default_rng(seed)
    k = 0
    t = t0
    while t < t1:
        bus.add(glint(float(r.uniform(lo, hi)), 0.08, seed + k), t, gain * float(r.uniform(0.6, 1.0)), pan=float(r.uniform(-0.6, 0.6)))
        t += float(r.exponential(1.0 / rate))
        k += 1


def wood_hit(t, gain, pan=0.0, seed=0, on_word=False):
    """the mallet on the board: a dry wooden knock and a low thud (edges only when it lands on a word)"""
    k = pan_st(chop(seed, 1.0), pan)
    if on_word:
        k = edges(k)
    sfx.add(k, t, gain)
    sfx.add(pan_st(filt(thump(0.18, 150, 60, 0.07, seed), "lowpass", 230), pan), t, gain * 0.8)


# ================================================================= ambience
plain = [(0, SHOT["mud"]), (SHOT["twist"], DUR)]
under = [(c["open"], END["mud"])]
wide = [(SHOT["tall"], END["giraffe"]), (SHOT["everywhere"], END["everywhere"]), (SHOT["twist"], END["gone"])]
amb.x += pan_st(filt(brown(N, 3), "lowpass", 260), 0.1) * 0.55 * gate(N, plain + under)     # wind over an empty land
amb.x += pan_st(hi_only(pink(N, 9), 6200), -0.2) * 0.09 * gate(N, plain)                  # open air
amb.x += pan_st(hi_only(rustle(DUR, 11), 5600), 0.3) * 0.22 * gate(N, wide)               # the far river's glitter
amb.x += pan_st(filt(brown(N, 5), "lowpass", 140), 0) * 0.95 * gate(N, under)               # the mud: a low rumble
quiet = gate(N, [(c["just_end"] - 0.05, c["thud"] - 0.02)], smooth=0.08)                  # full silence before the payoff
amb.x *= (1 - 0.9 * quiet)

# ================================================================= the hook: he nails his TREE sign onto the column
sfx.add(pan_st(hi_only(whoosh(0.22, 2500, 9000, 2), 4000), 0.3), 0.0, db(-24))          # the mallet already on its way down
wood_hit(c["bang1"], db(-15), 0.3, 3, on_word=True)                                       # (on "Tree")
wood_hit(c["bang2"], db(-14), 0.3, 4)                                                     # in the gap after "MUSHROOM?"
mus.add(pan_st(pizz(mtof(79), 0.2, 5), 0.4), c["peek"], db(-27))                          # the millipede peeks (its pluck)
bed.add(glint(6900, 0.1, 6), c["peek"] + 0.05, db(-19), pan=0.4)

# ================================================================= the guess: the clock, two seconds
sfx.add(pan_st(whoosh(0.3, 400, 2400, 21), 0), SHOT["guess"] - 0.24, db(-21))
for k, t_ in enumerate((c["tick2"], c["tick1"])):
    sfx.add(pan_st(hi_only(pen_tick(22 + k), 4000), 0.4), t_, db(-14))                    # the clock flips its number
clock_ticks(c["tick2"] + 0.25, c["tick0"] - 0.05, bed, db(-21))                           # tick... tock
sfx.add(pan_st(buzzer(0.32), 0.3), c["tick0"], db(-19))                                   # 0: the buzzer, before the answer
sfx.add(pan_st(whoosh(0.22, 500, 2600, 23), 0), SHOT["top"] - 0.15, db(-24))
# "Mushroom.": the reveal of the cap (edges on the word), then the hitstop's hit in the pause after it
shimmer(c["ding"], c["ding"] + 0.5, bed, db(-15), seed=24, rate=50)
sfx.add(pan_st(filt(thump(0.4, 90, 40, 0.2), "lowpass", 170), 0), c["ding"], db(-12))
_th = c["mush1_end"] + 0.02
sfx.add(pan_st(filt(snap(25), "highpass", 1800), 0.0), _th, db(-19))
sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), _th + 0.004, db(-17))
sfx.add(cymbal(26, 0.5), _th + 0.01, db(-30))
for k, m in enumerate((84, 88, 91)):                                                     # the column's motif: a music box
    mus.add(pan_st(music_box(mtof(m), 0.4, 27 + k), 0.2 * (k - 1)), _th + 0.04 + 0.05 * k, db(-24))

# ================================================================= tall: the sign flips, the 8 M bracket, the flash-forward
sfx.add(pan_st(whoosh(0.22, 500, 2600, 31), 0), SHOT["tall"] - 0.15, db(-25))
sfx.add(pan_st(hi_only(whoosh(0.18, 3000, 9000, 32), 5000), 0.2), c["flip"], db(-17))   # fwip (on "Eight": edges)
sfx.add(pan_st(filt(thump(0.12, 160, 70, 0.05, 33), "lowpass", 220), 0.2), c["flip"] + 0.28, db(-19))
sfx.add(pan_st(edges(riser(c["bracket_end"] - c["bracket"], 34, 300, 2600)), 0.3), c["bracket"], db(-19))
bed.add(glint(7400, 0.1, 35), c["bracket_end"], db(-15), pan=0.3)
sfx.add(pan_st(hi_only(whoosh(0.22, 2000, 9000, 36), 3000), 0), c["ff"] - 0.08, db(-19))   # the flash-forward in...
sfx.add(pan_st(filt(crack(0.25, 37), "highpass", 4800), -0.3), c["ff"] + 0.12, db(-22))   # (the branch's crack, far off)
sfx.add(pan_st(filt(thump(0.16, 130, 60, 0.07), "lowpass", 220), 0), SHOT["giraffe"] - 0.01, db(-20))   # ...and out

# ================================================================= the giraffe
for k in range(4):                                                                        # hooves, walking in (edges)
    sfx.add(pan_st(edges(chop(40 + k, 0.6), lo=220), 0.5), SHOT["giraffe"] + 0.02 + 0.09 * k, db(-24))
sfx.add(pan_st(edges(slide(300, 900, c["short"] - c["neck"], 0.0, None, 6), lo=200, hi=5400), 0.4), c["neck"], db(-22))   # the neck stretches
sfx.add(pan_st(edges(creak(0.3, 41, 60, 130)), 0.4), c["short"] - 0.1, db(-20))
sfx.add(pan_st(boing(0.45, 210, 42), 0.3), c["double"], db(-17))                         # the double take, in the pause
bed.add(glint(6200, 0.08, 43), c["double"] + 0.02, db(-17), pan=0.3)

# ================================================================= knees: 400 million years ago
sfx.add(pan_st(whoosh(0.26, 400, 2400, 51), 0), SHOT["knees"] - 0.18, db(-22))
bed.add(glint(7000, 0.1, 52), c["label"], db(-16), pan=0)                                 # the label pops
sfx.add(pan_st(hi_only(rustle(2.0, 53), 5400), -0.2), SHOT["knees"] + 0.2, db(-19))        # the plants round his knees
sfx.add(pan_st(hi_only(whoosh(0.2, 2500, 8000, 54), 4000), 0), c["cut_knee"] - 0.08, db(-23))
mus.add(pan_st(pizz(mtof(76), 0.18, 55), -0.2), c["cut_knee"] + 0.15, db(-27))            # the millipede on the stem
mus.add(pan_st(pizz(mtof(79), 0.18, 56), -0.2), c["cut_knee"] + 0.4, db(-28))
sfx.add(pan_st(edges(boing(0.4, 180, 57), lo=240), -0.1), c["touch"], db(-18))           # the tip taps his knee (on the word)
sfx.add(pan_st(boing(0.3, 260, 58), -0.1), c["knees_end"] + 0.03, db(-24))                # ...and again, in the pause
bed.add(glint(6600, 0.1, 59), c["touch"] + 0.05, db(-17), pan=-0.1)                       # KNEE HIGH

# ================================================================= everywhere: the plain from above
sfx.add(pan_st(np.tanh(2.5 * whoosh(0.42, 300, 3600, 61, peak=0.3)) / np.tanh(2.5), 0), SHOT["everywhere"] - 0.3, db(-14))   # the whip
sfx.add(pan_st(filt(pink(int(3.2 * SR), 62), "lowpass", 220) * np.sin(np.pi * np.linspace(0, 1, int(3.2 * SR))), 0), SHOT["everywhere"], db(-20))   # wind swell
sfx.add(pan_st(hi_only(whoosh(0.3, 2000, 8000, 63), 4000), 0), c["cut_every"] - 0.1, db(-21))
r = np.random.default_rng(64)
for k in range(28):                                                                       # the columns pop up: low pops + glints
    t_ = c["pop"] + 0.02 + k * 0.03 + float(r.uniform(0, 0.02))
    sfx.add(pan_st(filt(thump(0.1, 200, 90, 0.04, k), "lowpass", 240), float(r.uniform(-0.7, 0.7))), t_, db(-23))
    bed.add(glint(float(r.uniform(5600, 8200)), 0.06, 65 + k), t_, db(-24), pan=float(r.uniform(-0.7, 0.7)))

# ================================================================= trees: COMING SOON
sfx.add(pan_st(whoosh(0.24, 500, 2600, 71), 0), SHOT["trees"] - 0.16, db(-23))
sfx.add(pan_st(edges(boing(0.35, 140, 72), lo=230), -0.2), c["soon"], db(-19))            # the sign springs up (on "Trees?")
sfx.add(pan_st(edges(ratchet(c["away"] - c["count"], 8, 34, 73, edges=True)), -0.2), c["count"], db(-21))   # the ETA counts up
for k in range(4):                                                                        # he taps his watch: tik tik tik
    bed.add(glint(6000 + 300 * k, 0.05, 74 + k), c["watch"] + 0.15 * k, db(-18), pan=0.3)
sfx.add(pan_st(fade(slide(520, 380, 0.35, 0.0, None, 4) * 0.7, 0.01, 0.06), 0.3), c["away_end"] + 0.05, db(-27))   # a sigh-ish slide, in the gap

# ================================================================= sun: plants eat sunlight
sfx.add(pan_st(whoosh(0.22, 600, 2600, 81), 0), SHOT["sun"] - 0.15, db(-24))
shimmer(SHOT["sun"] + 0.05, END["sun"], bed, db(-21), seed=82, rate=14)
bed.add(glint(7800, 0.12, 83), c["shades"], db(-14), pan=0.2)                              # the sunglasses glint (in the pause)
for k, m in enumerate((81, 84, 88)):
    mus.add(pan_st(music_box(mtof(m), 0.3, 84 + k), 0.2), c["sunlight_end"] + 0.02 + 0.06 * k, db(-27))

# ================================================================= mud: the threads drink the rot
sfx.add(pan_st(whoosh(0.22, 500, 2400, 91), 0), SHOT["mud"] - 0.15, db(-24))
sfx.add(pan_st(filt(L.thunder(1.1, 92), "lowpass", 200), 0), c["open"], db(-12))           # the ground slices open
sfx.add(pan_st(hi_only(crumple(0.5, 93), 5200), -0.3), c["open"], db(-21))
shimmer(c["threads"], c["threads"] + 0.7, bed, db(-21), seed=94, rate=30)                 # the threads reach out
sfx.add(pan_st(edges(gurgle(c["mud_end"] - c["slurp"], 95, 16), lo=240, hi=5300), 0), c["slurp"], db(-18))   # gloop gloop (edges)
sfx.add(pan_st(edges(squelch(0.4, 96)), 0.2), c["foot"], db(-19))                         # his foot off the mud
sfx.add(pan_st(fade(slurp(0.45, 97, 16.0), 0.01, 0.08), 0), c["mud_end"] + 0.03, db(-16))   # SLURP, in the pause
sfx.add(pan_st(gulp(98), 0), c["mud_end"] + 0.36, db(-21))

# ================================================================= the tree of life: the shove, the lob
sfx.add(pan_st(np.tanh(2.0 * whoosh(0.3, 400, 3200, 101, peak=0.3)) / np.tanh(2.0), 0), SHOT["twist"] - 0.22, db(-18))   # the whip
sfx.add(pan_st(hi_only(whoosh(0.2, 2500, 8000, 102), 4000), 0), c["cut_wasnt"] - 0.08, db(-22))
sfx.add(pan_st(edges(bonk(), lo=230), 0.2), c["shove"], db(-18))                          # the mushroom's hip-bump
shimmer(c["shove"] + 0.1, c["branch"] + 0.15, bed, db(-24), seed=103, rate=12, lo=6200, hi=8400)   # the column icon tumbling
# ================================================================= gone: the new branch, the creak, silence, SNAP, the crash
sfx.add(pan_st(whoosh(0.22, 500, 2400, 111), 0), SHOT["gone"] - 0.15, db(-24))
sfx.add(pan_st(edges(creak(0.3, 112, 60, 150)), -0.3), SHOT["gone"] + 0.02, db(-20))      # the branch shoots out
sfx.add(pan_st(edges(chop(113, 0.7), lo=230), -0.3), c["branch"] + 0.15, db(-19))         # ...and catches it
bed.add(glint(7200, 0.1, 114), c["tip"], db(-15), pan=-0.3)                                # ??? pops
sfx.add(pan_st(creak(0.45, 115, 50, 120), -0.3), c["creak"] - 0.02, db(-21))             # the creak, after "just..."
# on "GONE": only the edges (a crack above 5 kHz, a sub drop); the crash, the biggest hit, right after the word
sfx.add(pan_st(filt(crack(0.3, 116), "highpass", 5000), -0.3), c["snap"], db(-12))
sfx.add(pan_st(filt(thump(0.5, 80, 34, 0.25), "lowpass", 160), -0.2), c["snap"] + 0.01, db(-11))
_tb = c["thud"]
sfx.add(pan_st(filt(thump(0.6, 110, 38, 0.3), "lowpass", 260), -0.1), _tb, db(-7))
sfx.add(pan_st(crumple(0.6, 117), -0.2), _tb + 0.01, db(-15))
sfx.add(pan_st(np.tanh(3.0 * whoosh(0.4, 300, 4200, 118, peak=0.2)) / np.tanh(3.0), 0), _tb + 0.02, db(-14))   # the dust
sfx.add(cymbal(119, 0.6), _tb, db(-25))
sfx.add(pan_st(hi_only(whoosh(0.16, 3000, 9000, 120), 5000), 0.3), c["qq"], db(-19))      # his sign: ???

# ================================================================= the button: Neither. Probably.
sfx.add(pan_st(whoosh(0.24, 500, 2400, 131), 0), SHOT["button"] - 0.16, db(-24))
sfx.add(pan_st(hi_only(whoosh(0.2, 2500, 8000, 132), 4000), 0), c["cut_neither"] - 0.08, db(-23))
sfx.add(pan_st(edges(creak(0.2, 133, 80, 180)), 0.3), c["neither"] - 0.02, db(-19))       # he yanks the sign off (on the word)
sfx.add(pan_st(hi_only(whoosh(0.3, 2500, 9000, 134), 4000), -0.4), c["toss"], db(-18))    # the toss
sfx.add(pan_st(edges(chop(135, 0.5), lo=230), -0.8), c["neither_end"] + 0.08, db(-27))    # ...it lands far off, in the pause
for k, m in enumerate((79, 76)):                                                          # the millipede shrugs: two plucks
    mus.add(pan_st(pizz(mtof(m), 0.2, 136 + k), 0.4), c["shrug"] + 0.02 + 0.12 * k, db(-25))
bed.add(glint(6800, 0.1, 138), c["shrug"] + 0.05, db(-18), pan=0.4)
sfx.add(pan_st(hi_only(whoosh(0.3, 2500, 9000, 139), 4000), 0.3), DUR - 0.3, db(-24))     # the mallet on its way down again

# ================================================================= the score: the loop grid
BPM, BEAT, BARS = fit_loop(DUR, bars=None, want=112.0)
CH = ["F", "C", "Dm", "Bb"]
b = lambda t: bar_at(t, BEAT)                                     # noqa: E731
s_main, s_wide, s_mud, s_post, s_btn = b(c["mush1_end"] + 0.4), b(SHOT["everywhere"]), b(c["open"]), b(SHOT["twist"]), b(SHOT["button"])
# A: the hook and the guess: light (no kick), a tick-tock feel under the clock
groove(mus, 0.0, s_main, BPM, ["F", "C"], gain=-8, seed=10, kick_on=False, snaps=True, padv=False)
# B: the main groove (the giraffe, the knees): his marimba riff
groove(mus, s_main, s_wide, BPM, CH, gain=-5, seed=12)
riff(mus, [(0, 72), (0.5, 76), (1, 79), (2, 77), (2.5, 76), (3, 72), (4, 74), (4.5, 77), (5, 81), (6, 79), (7, 76)],
     BEAT, t0=s_main, t1=s_wide, every=8, inst=lambda m, d, s_: marimba(mtof(m), d, s_), gain=-20)
shaker(mus, s_main, s_wide, BEAT)
# C: everywhere: the big reveal, a pad swell and claps, into trees and the sun
groove(mus, s_wide, s_mud, BPM, ["Bb", "F", "C", "F"], gain=-4, seed=14)
drone(mus, s_wide, b(SHOT["trees"]) + 2 * 4 * BEAT, [53, 57, 60, 65], cutoff=900, gain=-22, seed=15, swell=0.5)
claps(mus, s_wide, s_mud, BEAT, gain=-27)
# D: the mud: half time, darker, a low drone
groove(mus, s_mud, s_post, BPM, ["Dm", "Bb"], gain=-8, seed=16, half=True, cutoff=900)
drone(mus, s_mud, s_post, [38, 45, 50], cutoff=420, gain=-20, seed=17, swell=0.4)
# E: the tree of life: a curious minor groove into full silence before the payoff
groove(mus, s_post, s_btn, BPM, ["Dm", "Bb", "Gm", "A"], gain=-7, seed=18, cutoff=1100)
for k, m in enumerate((84, 81, 77, 76)):                                                  # the column's motif, asking
    mus.add(pan_st(music_box(mtof(m), 0.4, 190 + k), 0.3), c["tip"] + 0.05 + k * BEAT / 2, db(-27))
# F: the button: the hook's light groove again, and a pickup into bar 1
groove(mus, s_btn, DUR - 1e-4, BPM, ["F", "C"], gain=-8, seed=20, kick_on=False, padv=False)
for k, m in enumerate((72, 76)):
    mus.add(pan_st(marimba(mtof(m), 0.2, 200 + k), 0.2), DUR - BEAT + k * BEAT / 2, db(-21))
# the dead stops (each 0.25 s or more): the answer's punch word and its hitstop, the giraffe's double take, full silence
# before the payoff (and its crash), the button
silence(mus, [(c["mush1"] - 0.05, c["mush1_end"] + 0.32),
              (c["giraffe_end"] - 0.02, c["double"] + 0.32),
              (c["just_end"] - 0.05, c["thud"] + 0.25),
              (c["neither"] - 0.05, c["neither_end"] + 0.3)])
# the score dips under the flash-forward
_i0, _i1 = span(c["ff"] - 0.02, SHOT["giraffe"])
mus.x[:, _i0:_i1] *= 0.35

print(f"score: {BARS} bars at {BPM:.1f} BPM, beat {BEAT:.4f} s, bars x 4 x beat = {BARS * 4 * BEAT:.3f} s (duration {DUR:.3f})")

# ================================================================= words that sit low in her voice: everything else steps back
# (Jessica's chesty endings, "KNEES." and "just...", read 8-11 dB under her median in the speech band: the listening pass)
def duck(spans, amt_db, buses=(mus, amb, sfx, bed)):
    g = gate(N, spans, smooth=0.05)
    k = 1 - (1 - 10 ** (amt_db / 20)) * g
    for bus in buses:
        bus.x *= k


W_ = {w["word"].strip(".,?!").lower() + "@" + f'{w["start"]:.2f}': (w["start"], w["end"]) for w in TL["words"]}
def wspan(word, pad0=0.04, pad1=0.06):
    hits = [v for k, v in W_.items() if k.startswith(word.lower() + "@")]
    return [(a_ - pad0, b_ + pad1) for a_, b_ in hits]


duck(wspan("knees"), -16)
duck(wspan("you've") + wspan("eight") + wspan("reached") + wspan("your") + wspan("that's") + wspan("just"), -9)
duck(wspan("everywhere") + wspan("were") + wspan("this") + wspan("and"), -6)

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb)
