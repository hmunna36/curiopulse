"""Can You Smile With Just ONE Side? Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
The place: a Wild West photographer's studio in the afternoon. The score: a cowboy shuffle in G fitted to whole bars (the
loop score); his motif a twangy guitar lick (twang), the bulldog's a low pizzicato "bum-bum", the tiny brain's a marimba
blip. Each photo: a magnesium FOOMP (a charge fizz, a burst, a low thump, a smoke hiss). The smile cords: plucked strings
(twang) that go taut, and one let go (a slide whistle down). Rule of the house: say it on the word, do it in the pause:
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


def foomp(t, seed, g=0.0):
    """the flash pan goes off (in a pause): a short fizz before, the burst of light, a low thump, the smoke's hiss after"""
    sfx.add(pan_st(hi(L.white(int(0.16 * SR), seed) * np.linspace(0.2, 1.0, int(0.16 * SR)), 5600), 0.25), t - 0.16, db(-30 + g))
    sfx.add(pan_st(whoosh(0.22, 900, 3800, seed + 1, peak=0.25), 0.2), t - 0.01, db(-21 + g))
    sfx.add(pan_st(lo(thump(0.22, 220, 60, 0.07, seed + 2), 260), 0.0), t, db(-14 + g))
    sfx.add(pan_st(hi(L.white(int(0.5 * SR), seed + 3) * np.exp(-np.arange(int(0.5 * SR)) / (0.14 * SR)), 6000), 0.3), t + 0.04, db(-27 + g))


def foomp_edges(t, seed, g=0.0):
    """the same FOOMP where a word is near: only its low thump and its high fizz"""
    sfx.add(pan_st(lo(thump(0.22, 220, 60, 0.07, seed + 2), 240), 0.0), t, db(-14 + g))
    sfx.add(pan_st(hi(L.white(int(0.4 * SR), seed + 3) * np.exp(-np.arange(int(0.4 * SR)) / (0.12 * SR)), 6000), 0.3), t + 0.02, db(-26 + g))


def slap(t, seed, full=False, g=0.0):
    """a poster slapped onto the wood: a flat paper smack (full in a pause; lows and highs only on a word)"""
    if full:
        sfx.add(pan_st(filt(crack(0.08, seed, 0.03, 1200), "lowpass", 7000), 0.15), t, db(-17 + g))
    sfx.add(pan_st(lo(thump(0.12, 260, 90, 0.04, seed + 1), 250), 0.1), t, db(-15 + g))
    sfx.add(pan_st(hi(crack(0.06, seed + 2, 0.02, 5200)), 0.15), t, db(-21 + g))


def stamp_thunk(t, seed, full=False, g=0.0):
    """a rubber stamp coming down: a dull wooden thunk"""
    sfx.add(pan_st(lo(kick(0.8), 240), 0.0), t, db(-14 + g))
    if full:
        sfx.add(pan_st(filt(thump(0.1, 700, 300, 0.03, seed), "bandpass", [380, 950]), 0.1), t + 0.003, db(-18 + g))
    sfx.add(pan_st(hi(crack(0.04, seed + 1, 0.015, 5400)), 0.1), t + 0.002, db(-24 + g))


def dog_motif(t0, gain=-17, up=False):
    a, b = (38, 45) if up else (45, 38)
    sfx.add(pan_st(lo(pizz(mtof(a), 0.3, 21), 320), 0.35), t0, db(gain))
    sfx.add(pan_st(lo(pizz(mtof(b), 0.3, 22), 320), 0.35), t0 + 0.15, db(gain))


# ================================================================= ambience: the studio (warm room tone, the street outside)
room = pan_st(filt(brown(N, 1), "lowpass", 180), 0) * 0.28
street = np.stack([filt(brown(N, 2), "lowpass", 240), filt(brown(N, 3), "lowpass", 240)]) * 0.18
amb.x += room + street
# far off, outside: a horse's clip-clop passing in the hook's quiet stretch (highs only: it never covers a word)
for i in range(6):
    sfx.add(pan_st(hi(crack(0.03, 900 + i, 0.012, 5400)), -0.6 + 0.2 * i), c["side1_end"] + 0.02 + 0.11 * i, db(-36))

# ================================================================= the hook (frame 1): the smirk is on; the other side creeps up
sfx.add(pan_st(lo(thump(0.2, 190, 60, 0.07, 2), 240), 0), 0.02, db(-17))             # a soft low hit on frame 1
sfx.add(pan_st(hi(glint(7200, 0.1, 1)), 0.3), 0.05, db(-25))                          # the smirk glints
sfx.add(pan_st(hi(glide(5400, 7200, 0.7) * 0.5), -0.3), c["creep"], db(-31))          # the right corner creeps up (a thin rising squeak)
sfx.add(pan_st(lo(thump(0.2, 170, 55, 0.07, 4), 230), -0.2), c["fight"], db(-16))     # "Keep": he forces it down: a thud...
sfx.add(pan_st(hi(squeak(0.1, 6800, 5400), 5200), -0.3), c["fight"] + 0.01, db(-25))  # ...and a squeak down
sfx.add(pan_st(hi(squeak(0.08, 5600, 7400), 5200), -0.35), c["twitch"], db(-23))      # "still.": it twitches back up
sfx.add(pan_st(lo(kick(0.6), 220), -0.2), c["twitch"], db(-19))

# ================================================================= cuts: a whoosh into each (the whips louder)
WHIPS = {SHOT["poster"], SHOT["real"], SHOT["button"]}
for i, s in enumerate(TL["shots"][1:]):
    g = -19 if s["start"] in WHIPS else -29
    sfx.add(pan_st(whoosh(0.24, 500 + 150 * (i % 4), 2600, 500 + i), 0.0), s["start"] - 0.27, db(g))

# ================================================================= the answer: "joined in?" the flash-forward window; ALONE + FOOMP 1
sfx.add(pan_st(hi(whoosh(0.18, 2600, 7000, 30), 5200), 0.3), c["ff"], db(-24))        # the window pops open...
sfx.add(pan_st(lo(thump(0.1, 200, 80, 0.03, 31), 240), 0.3), c["ff"] + 0.53, db(-22))  # ...and shuts
sfx.add(pan_st(hi(glide(5300, 6900, 0.5) * 0.5), -0.3), c["joined"], db(-30))         # it slides up the rest of the way
sfx.add(pan_st(hi(glint(6800, 0.08, 33)), -0.2), c["give_up"], db(-23))               # "ALONE.": the corner hops up all the way
sfx.add(pan_st(hi(ratchet(0.5, 14.0, 30.0, 34, edges=True)), 0.4), c["smiling"] + 0.1, db(-30))   # the pan winds up
foomp(c["flash1"], 40)
layered_hit(c["flash1"] + 0.04, 43)
dog_motif(c["flash1"] + 0.3, gain=-19)

# ================================================================= Again: poster 1 slapped on, TOO NICE; he tries again, slowly
slap(c["pin1"], 50)
stamp_thunk(c["stamp1"], 52)
sfx.add(pan_st(hi(glide(5300, 6400, 0.9) * 0.35), 0.2), c["redo"], db(-32))          # the slow smile, again

# ================================================================= the strings: glass, two cords, a tug
sfx.add(pan_st(hi(glint(6200, 0.1, 60)), -0.2), c["glass"], db(-24))                 # the cheeks turn to glass
sfx.add(pan_st(hi(twang(392.0, 0.3, 61, 0.0), 5200), 0.3), c["strL"], db(-21))       # the left cord shows (highs only: a word)
sfx.add(pan_st(hi(twang(440.0, 0.3, 62, 0.0), 5200), -0.3), c["strR"], db(-21))      # the right cord
sfx.add(pan_st(twang(196.0, 0.32, 63, 0.05), 0.3), c["string_end"] + 0.0, db(-18))  # the tug, in the gap after "string..."

# ================================================================= the bar: the brain lifts; BOTH pop; FOOMP 2 (off screen), poster 2
sfx.add(pan_st(hi(marimba(mtof(91), 0.2, 70)), 0.0), c["but1"] + 0.05, db(-24))      # the brain's blip as the bar shows
sfx.add(pan_st(creak(0.45, 71, 70, 160), 0.0), c["lift"], db(-26))                    # the bar tilts and rises (low creak)
sfx.add(pan_st(lo(kick(0.9), 240), -0.3), c["pop"], db(-15))                          # BOTH: the right corner pops too
sfx.add(pan_st(hi(twang(523.0, 0.25, 72, 0.0), 5200), -0.3), c["pop"] + 0.01, db(-20))
foomp_edges(c["flash2"], 74, g=-1)                                                    # (on "BOTH.": lows and highs only)
slap(c["flash2"] + 0.1, 76, g=-2)
stamp_thunk(c["flash2"] + 0.22, 78, g=-2)                                           # (edges only: "A REAL" follows)

# ================================================================= the gold JOKE bar drops in; the labels; the gold strings
sfx.add(pan_st(lo(boing(0.4, 120.0, 80), 250), 0.0), c["gold_in"] + 0.25, db(-17))   # it drops and bounces on its spring
sfx.add(pan_st(hi(glint(7600, 0.14, 81)), 0.2), c["gold_in"] + 0.05, db(-21))
sfx.add(pan_st(hi(glint(6400, 0.08, 82)), -0.3), c["labels"], db(-25))
sfx.add(pan_st(hi(glint(6900, 0.08, 83)), 0.3), c["labels"] + 0.18, db(-25))
for i in range(5):                                                                    # the gold strings run down: a twinkle
    bed.add(pan_st(hi(glint(5600 + 380 * i, 0.06, 84 + i)), 0.3 * (-1) ** i), c["goldk"] + 0.07 * i, db(-29))

# ================================================================= strokes: the right cord comes loose and goes slack
sfx.add(pan_st(hi(glint(7800, 0.06, 90)), -0.4), c["loose"], db(-22))                # the spark (on the word: highs only)
sfx.add(pan_st(lo(thump(0.16, 160, 60, 0.05, 91), 230), -0.3), c["loose"], db(-19))
sfx.add(pan_st(slide_whistle(0.28, 1300, 420), -0.3), c["strokes"] + 0.62, db(-25))   # "bwoo" down, in the gap after "strokes,"

# ================================================================= asked: SMILE! (only one side); the joke glasses
stamp_thunk(c["sign_in"] + 0.2, 100, g=-4)                                            # the sign's pole knocks on the floor
sfx.add(pan_st(creak(0.35, 101, 70, 150), 0.1), c["try_lift"], db(-27))               # the brain heaves the bar...
sfx.add(pan_st(hi(twang(587.0, 0.25, 102, 0.0), 5200), 0.3), c["try_lift"] + 0.05, db(-22))   # ...one cord goes taut
sfx.add(pan_st(hi(squeak(0.12, 6200, 5300), 5200), -0.3), c["asked"] + 0.2, db(-27))   # the slack side: nothing (a sad squeak)
sfx.add(pan_st(hi(glint(7000, 0.07, 104)), 0.35), c["groucho"], db(-23))              # the glasses go on (on "crack": highs)
sfx.add(pan_st(honk(0.18, 540.0, 470.0, 105), 0.35), c["joke_end"] + 0.03, db(-22))   # a squeeze-horn HONK in the gap after "joke..."

# ================================================================= the payoff: FULL SILENCE, then the yank: the biggest hit
sfx.add(pan_st(lo(kick(1.0), 400), 0), c["yank"], db(-12))
sfx.add(cymbal(110, 0.9), c["yank"] + 0.01, db(-21))
sfx.add(pan_st(hi(twang(784.0, 0.4, 111, 0.0), 5200), 0.0), c["yank"] + 0.005, db(-18))
layered_hit(c["yank"] + 0.04, 112, g=1.0)
bed.add(pan_st(lo(boing(0.5, 110.0, 113), 240), 0.0), c["yank"] + 0.1, db(-18))      # the gold spring bounces
bed.add(pan_st(hi(glint(8200, 0.18, 115)), 0.2), c["ting"], db(-18))                 # "grin.": the tooth sparkle TING (highs only: on the word)
foomp(c["flash3"], 114)
dog_motif(c["flash3"] + 0.32, gain=-17, up=True)

# ================================================================= the button: poster 3, TOO NICE x3; the bite; the settle
slap(c["pin3"], 120)
stamp_thunk(c["stamp3a"], 122)
stamp_thunk(c["stamp3b"], 124)
stamp_thunk(c["stamp3c"], 126, full=True)
sfx.add(pan_st(hi(squeak(0.1, 5600, 7200), 5200), -0.3), c["bite"] + 0.02, db(-25))  # he bites it back
sfx.add(pan_st(hi(glint(6600, 0.08, 130)), 0.3), c["settle"] + 0.05, db(-26))         # and settles into frame 0's smirk

# ================================================================= the score: a cowboy shuffle in G, fitted to whole bars
BPM, BEAT, BARS = loop_groove(mus, DUR, ["G", "G", "C", "G", "D", "C", "G", "D"], gain=-5, seed=21, lo=104, hi=128, want=116)
# his motif: a twangy guitar lick every two bars (G major pentatonic)
lick = [(0, 67), (0.5, 71), (1.0, 74), (1.5, 76), (2.5, 74), (3.0, 71), (3.5, 67)]
riff(mus, lick, BEAT, t0=bar_at(SHOT["joined"], BEAT), every=8, inst=lambda m, d, s: twang(mtof(m), d, s, 0.02), gain=-22, octave=None)
shaker(mus, bar_at(SHOT["alone"], BEAT), c["asked_end"], BEAT, gain=-33)
claps(mus, bar_at(SHOT["grin"], BEAT), DUR - BEAT, BEAT, gain=-30)
# the last beat leads back into bar 1: two pickup notes (nothing rings past the end)
for k, m in enumerate((71, 74)):
    mus.add(pan_st(twang(mtof(m), 0.18, 170 + k, 0.0), 0.2 * (-1) ** k), DUR - BEAT + k * BEAT / 2, db(-21))
# the dead stops (direction rule 16): the hook's first word; "Keep" (the fight); ALONE's sting and FOOMP 1; BOTH's pop and FOOMP 2; full
# silence from "joke..." to the yank (the biggest hit); the button's first words
STOPS = [(0.0, c["smile"] + 0.12),
         (c["keep"] - 0.05, c["keep"] + 0.3),
         (c["alone"] - 0.06, c["flash1"] + 0.35),
         (c["both1"] - 0.05, c["real"] + 0.12),
         (c["joke_end"] - 0.05, c["yank"] + 0.02),
         (c["now"] - 0.05, c["now"] + 0.3)]
silence(mus, STOPS)
print("stops:", ", ".join(f"{a:.2f}-{b:.2f} ({b - a:.2f} s)" for a, b in STOPS))
print(f"loop score: {BARS} bars at {BPM:.1f} BPM, beat {BEAT:.3f} s, bars x 4 x beat = {BARS * 4 * BEAT:.3f} s vs {DUR:.3f} s")

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -14})
