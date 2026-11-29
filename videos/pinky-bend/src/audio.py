"""Can Your PINKY Bend on Its Own? 🤙 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

The campsite at night (a low room tone under 230 Hz, the fire's crackle above 5.4 kHz, crickets above 5 kHz): the pinky
straining (a low rubbery creak), the grip pressing (a low thud), the raccoon's paw going up (a high fwip), the fail (a
brassy slide down, in the pause after "curl it."); "Stiff?" in a dead stop, then the raccoon's pinky curls: its marimba
ta-DA (its motif, in the pause); the flash-forward's whoosh in and soft thud out; the hand turning to glass (glints), the
charioteer popping in (a low bloop), ONE rope (a zip, high, on "ONE"; a twang in the pause after "rope..."), the yank on
"pinning" (a low thud and a creak) and the charioteer's failed pull (a low boing); the spare ropes (glints), the knot (a
zip and a gold clink), the fray on "missing" (a high snap with the hitstop's hit kept out of the speech band); the whip
back to the table, the glass fading (falling glints), the grip sliding off (a soft fwip), FULL SILENCE, then the curl's
POP (the biggest hit, layered); the whip to the raccoon's concert, its violin flourish (a fast pizzicato run, in the pause
after "violinists?"), the violins lighting up (a run of glints, high), 88 / 90 (a thud), its bow (a marimba arpeggio, in
the pause after "passed."); the shrug and the "?" (a slide up, in the pause after "why."); the whip back, the raccoon's
paw swap and its stuck pinky (an "eep", high, after "hand!"). The score is the loop score: 12 bars at about 100 BPM, a
campfire folk groove with his fiddle-pluck motif, a minor mystery inside the glass, a bright section for the curl, a
pizzicato-and-harpsichord concert for the violinists, the campfire again into bar 1; it stops dead five times.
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


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def low(y, f=250.0):
    return filt(y, "lowpass", f)


def high(y, f=5200.0):
    return filt(y, "highpass", f)


def low_thud(t, gain, f=150.0, dur=0.3, tau=0.1, bus=None):
    """a knock under a word: almost all of it under 200 Hz"""
    (bus or bed).add(thump(dur, f, f * 0.3, tau), t, db(gain))


def strain(t, dur, gain, seed=0):
    """a finger straining: a low rubbery creak (under 240 Hz: it can sit under the words)"""
    y = creak(dur, seed, 50, 120)
    bed.add(pan_st(fade(filt(filt(y, "lowpass", 200), "lowpass", 200), 0.04, 0.05), 0.15), t, db(gain))


def shimmer(t, gain, n=7, seed=0, pan=0.0, step=0.05, f0=5600.0, df=360.0):
    """glass: a run of tiny high glints (all above 5 kHz: it can sit on a word); df < 0 runs down"""
    for i in range(n):
        bed.add(pan_st(glint(f0 + df * i, 0.08, seed + i), pan - 0.2 + 0.07 * i), t + step * i, db(gain))


def fwip(t, gain, seed=0, pan=0.0, dur=0.14):
    """a quick move (a paw up, a hand sliding): a short whoosh kept above 5 kHz (it can sit on a word)"""
    y = high(whoosh(dur, 1800, 7000, seed, 0.5), 5200)
    bed.add(pan_st(fade(y, 0.004, 0.04), pan), t, db(gain))


def mar(t, m, gain, seed=0, pan=0.0, dur=0.16):
    """one marimba note (the raccoon's motif)"""
    sfx.add(pan_st(fade(marimba(L.mtof(m), dur, seed), 0.001, 0.05), pan), t, db(gain))


def layered_hit(t, mid=True, gain=0.0):
    """the hitstop's hit: a crisp transient, a body, a short bright tail (sound.md, "Hitstops"); mid=False keeps the body
    out of the speech band (for a hit that sits on a word)"""
    sfx.add(pan_st(filt(snap(51), "highpass", 1800 if mid else 5200), 0.0), t, db(-20 + gain))
    if mid:
        sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), t + 0.004, db(-17 + gain))
        sfx.add(cymbal(52, 0.35), t + 0.01, db(-31 + gain))
    else:
        sfx.add(pan_st(filt(kick(0.9), "lowpass", 240), 0.0), t + 0.004, db(-13 + gain))


# ================================================================= ambience: the campsite at night (the whole Short)
room = norm(filt(brown(N, 3), "lowpass", 230) * (0.9 + 0.1 * np.sin(2 * np.pi * 0.11 * tt)))
fire = norm(crackle(N, 7.0, 4, 5400, 11000))
amb.x += pan_st(room, 0.0) * 0.3
bed.x += pan_st(fire, 0.35) * db(-35)
crickets(0.3, DUR - 0.3, bed, -33, seed=7, f=5600, rate=0.9)

# ================================================================= 1. the hook: Can your pinky bend alone? Hold three fingers flat... now curl it.
strain(0.0, c["it1_end"] + 0.05, -17, 1)                                                     # frame 0: the pinky straining (low)
fwip(c["hold"] + 0.1, -23, 3, -0.4)                                                          # the raccoon's paw goes up
low_thud(c["flat"] + 0.05, -18, 170.0, 0.18, 0.04)                                           # the grip presses the three fingers flat
strain(c["curl1"] - 0.05, c["it1_end"] - c["curl1"] + 0.1, -16, 2)                           # the hardest try (low)
fail = slide(330.0, 196.0, 0.24, vib=0.0, harm=6)                                            # the fail: a brassy slide down
sfx.add(pan_st(fade(fail, 0.01, 0.06), 0.15), c["it1_end"] + 0.03, db(-18))                  # (in the pause after "curl it.")

# ================================================================= 2. the answer: Stiff? ... the raccoon's pinky curls; the flash-forward
mar(c["rcurl"] - 0.01, 79, -16, 10, -0.35, 0.12)                                             # ta-
mar(c["rcurl"] + 0.06, 86, -15, 11, -0.35, 0.14)                                             # -DA (its motif, in the pause)
bed.add(pan_st(fade(high(whoosh(0.16, 900, 6000, 12, 0.6), 4800), 0.004, 0.04), -0.35), c["ff"] - 0.02, db(-21))   # the window pops in
low_thud(c["ff"] + 0.6, -21, 130.0, 0.14, 0.04)                                              # and out
shimmer(c["your2"] + 0.14, -25, 7, 20, 0.15)                                                 # the hand turns to glass
sfx.add(pan_st(fade(bloop(240.0, 120.0, 0.18), 0.002, 0.04), 0.15), c["share"] - 0.12, db(-21))   # the charioteer pops in (low)
bed.add(pan_st(fade(ratchet(0.24, 26.0, 60.0, 21, True), 0.004, 0.04), 0.0), c["one"] - 0.02, db(-21))   # ONE rope draws on (high)
sfx.add(pan_st(fade(twang(196.0, 0.27, 22, -0.03), 0.002, 0.05), 0.1), c["rope_end"] + 0.02, db(-18))   # it splits (in the pause)
low_thud(c["yank"] + 0.02, -14, 140.0, 0.22, 0.06)                                           # the yank (low, on "pinning")
strain(c["yank"], c["it2_end"] - c["yank"] + 0.05, -15, 23)
sfx.add(pan_st(fade(boing(0.3, 150.0, 24), 0.002, 0.06), 0.05), c["it2_end"] + 0.04, db(-16))   # the failed pull (low boing, in the pause)

# ================================================================= 3. the spare ropes: tied to the ring finger's... or missing
shimmer(c["spare"] - 0.05, -22, 8, 30, 0.2, 0.045, 6000.0, 300.0)                             # the cyan spare ropes draw on
bed.add(pan_st(glint(7600, 0.1, 31), 0.35), c["pinkys"] + 0.02, db(-21))                     # the pinky's lights up
bed.add(pan_st(fade(ratchet(0.22, 30.0, 60.0, 32, True), 0.004, 0.04), -0.1), c["knot"] - 0.02, db(-21))   # the knot pulled tight
bed.add(pan_st(glint(6900, 0.12, 33), -0.15), c["knot"] + 0.18, db(-19))                     # the gold knot: clink (high)
sn = high(crack(0.07, 34, 0.012, 3000), 4200)
sn = norm(sn); sn = np.tanh(3.0 * sn) / np.tanh(3.0)
bed.add(pan_st(fade(sn, 0.0005, 0.03), 0.3), c["poof"], db(-14))                              # the spare rope snaps off (high, on "missing")
layered_hit(c["poof"] + 0.1, mid=False, gain=-1.0)                                           # the hitstop's hit (kept out of the speech band)
bed.add(pan_st(fade(high(whoosh(0.3, 2000, 8000, 35, 0.4), 5200), 0.01, 0.08), 0.3), c["poof"] + 0.05, db(-24))   # fibres puff away

# ================================================================= 4. the payoff: Let go of your ring finger... NOW it curls.
sfx.add(pan_st(whoosh(0.2, 300, 2200, 40), -0.1), SHOT["letgo"] - 0.18, db(-23))            # the whip back to the table
shimmer(c["let"] - 0.02, -24, 6, 41, 0.1, 0.05, 7400.0, -300.0)                              # the glass fades (glints falling)
fwip(c["slide"], -22, 42, -0.2, 0.2)                                                         # the grip slides off the ring finger
# FULL SILENCE from the end of "finger." to the curl (the music is out: see the dead stops); then the POP
pop = norm(cork_pop(43, 620.0)); pop = np.tanh(3.0 * pop) / np.tanh(3.0)                  # soft-clipped for body
sfx.add(pan_st(fade(pop, 0.0005, 0.04), 0.1), c["pop"], db(-10))                             # POP (just after "NOW")
pc = norm(high(crack(0.06, 45, 0.01, 3000), 4200)); pc = np.tanh(3.0 * pc) / np.tanh(3.0)
bed.add(pan_st(fade(pc, 0.0005, 0.02), 0.1), c["pop"] + 0.004, db(-13))                      # its crack (high: it cuts through)
layered_hit(c["pop"] + 0.08, mid=True, gain=1.5)                                             # the biggest hit of the Short
shimmer(c["curls"] + 0.04, -21, 8, 44, 0.25, 0.04, 5800.0, 380.0)                             # sparkles round the curled fingers

# ================================================================= 5. the violinists: Pro violinists? Eighty-eight out of ninety passed.
sfx.add(pan_st(whoosh(0.22, 260, 2000, 50), 0.1), SHOT["violin"] - 0.2, db(-23))            # the whip to the concert
words = [(w["start"], w["end"]) for w in TL["words"]]
for i, m in enumerate((79, 83, 86, 91, 88, 95)):                                            # its flourish (in the pause after "violinists?")
    tn = c["violinists_end"] + 0.02 + 0.036 * i
    if tn + 0.06 < c["n88"] - 0.03:
        sfx.add(pan_st(fade(pizz(L.mtof(m), 0.08, 51 + i), 0.001, 0.03), -0.3 + 0.08 * i), tn, db(-17))
k = 0
t_ = c["n88"] + 0.06
while t_ < c["passed"] - 0.05:                                                              # the violins light up (a run of glints, high)
    bed.add(pan_st(glint(5600 + 160 * (k % 12), 0.05, 60 + k), -0.4 + 0.07 * (k % 12)), t_, db(-27))
    t_ += 0.085
    k += 1
low_thud(c["ninety"] + 0.04, -17, 160.0, 0.2, 0.05)                                          # 88 / 90 slams in
bed.add(pan_st(glint(7200, 0.12, 69), 0.0), c["ninety"] - 0.02, db(-18))                     # its shine (high: it can sit on the word)
for i, m in enumerate((67, 71, 74, 79)):                                                    # its bow: a marimba arpeggio (in the pause)
    tn = c["passed_end"] + 0.02 + 0.07 * i
    if tn + 0.12 < c["nobody"] - 0.02:
        mar(tn, m, -16 + (1 if i == 3 else 0), 70 + i, 0.3, 0.14)

# ================================================================= 6. Nobody's sure why. (the shrug, the "?")
low_thud(c["shrug"] - 0.02, -21, 120.0, 0.18, 0.05)                                          # the shrug (low)
q = slide(300.0, 520.0, 0.28, vib=0.0, harm=5)                                               # huh? (a slide up, in the pause after "why.")
sfx.add(pan_st(fade(q, 0.01, 0.06), -0.2), c["why_end"] + 0.04, db(-16))

# ================================================================= 7. the button: Now try your OTHER hand! (the raccoon swaps paws: stuck)
sfx.add(pan_st(whoosh(0.2, 300, 2200, 80), -0.1), SHOT["button"] - 0.18, db(-24))           # the whip back
fwip(c["swap"], -22, 81, -0.35)                                                              # the raccoon swaps paws
strain(c["swap"] + 0.1, c["hand_end"] - c["swap"], -19, 82)                                  # its other pinky won't go (low)
ep = squeak(0.12, 2600, 3500)
sfx.add(pan_st(fade(ep, 0.004, 0.04), -0.35), c["hand_end"] + 0.05, db(-19))                 # its "eep!" (after "hand!")

# ================================================================= score: the loop score (12 bars), stopping dead five times
BPM, BEAT, BARS = fit_loop(DUR, 96, 128, bars=12)       # 12 bars at about 100 BPM: an easy campfire tempo
bB = bar_at(SHOT["answer"], BEAT)                       # inside the glass (the answer starts on a bar line)
bC = bar_at(c["let"], BEAT)                             # the payoff section (silent until the POP)
bD = bar_at(SHOT["violin"], BEAT, 1)                    # the concert (on the beat nearest its cut)
bE = bar_at(SHOT["why"], BEAT)                          # the campfire again, on a BAR line: whole bars to the loop
print(f"loop score: {BARS} bars at {BPM:.1f} BPM (beat {BEAT:.3f} s; bars x 4 x beat = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s); "
      f"sections at {bB:.2f}, {bC:.2f}, {bD:.2f}, {bE:.2f} s")
fiddle = lambda m, d, s: pizz(L.mtof(m), 0.32, s)                                            # his motif: fiddle plucks
HOOK = [(0, 67), (0.5, 71), (1, 74), (2, 72), (2.5, 71), (3, 67), (4, 69), (4.5, 72), (5, 76), (6, 74), (6.5, 72), (7, 71)]
groove(mus, 0.0, bB, BPM, ["G", "C"], gain=-15.0, seed=10, kick_on=False, snaps=False, arp=False)   # the campfire: soft under the hook
for bt, m in ((0.5, 71), (5.5, 76)):                                                           # his fiddle motif, in the hook's gaps only
    mus.add(pan_st(fade(pizz(L.mtof(m), 0.3, 90 + int(bt * 10)), 0.002, 0.05), 0.2), c["alone_end"] + 0.03 if bt < 1 else c["flat_end"] + 0.02, db(-22))
groove(mus, bB, bC, BPM, ["Em", "C", "Am", "B"], gain=-15.5, seed=11, kick_on=False, snaps=False, padv=True, arp=False, cutoff=1100)   # inside: a mystery
k = 0
while bB + k * BEAT / 2 < bC - 0.05:                                                          # harpsichord ticks inside the glass
    m = [64, 67, 71, 76, 71, 67, 64, 59][k % 8]
    mus.add(pan_st(fade(harpsi(L.mtof(m), 0.24, 300 + k), 0.002, 0.05), 0.2 * ((-1) ** k)), bB + k * BEAT / 2, db(-29))
    k += 1
groove(mus, bC, bD, BPM, ["G", "D", "Em", "C"], gain=-12.5, seed=12, kick_on=True, sixteen=True)   # the curl: bright
claps(mus, c["pop"] + 0.2, bD, BEAT)
groove(mus, bD, bE, BPM, ["Am", "Dm", "E", "Am"], gain=-14.0, seed=13, kick_on=False, snaps=False, padv=True, arp=False)   # the concert
k = 0
while bD + k * BEAT / 2 < bE - 0.05:                                                          # pizzicato and harpsichord eighths
    m = [69, 72, 76, 81, 76, 72, 69, 64][k % 8]
    mus.add(pan_st(fade(harpsi(L.mtof(m), 0.26, 400 + k), 0.002, 0.05), 0.25 * ((-1) ** k)), bD + k * BEAT / 2, db(-23))
    k += 1
groove(mus, bE, DUR - 1e-4, BPM, ["G", "C"], gain=-14.0, seed=14, kick_on=False, snaps=False)   # the campfire again
riff(mus, HOOK, BEAT, bE, DUR - 0.05, every=8, inst=fiddle, gain=-22, octave=None)
# the last beat leads into bar 1 (two pickup plucks, gone before the loop)
mus.add(pan_st(fade(pizz(L.mtof(74), 0.2, 500), 0.002, 0.05), 0.2), DUR - BEAT, db(-21))
mus.add(pan_st(fade(pizz(L.mtof(71), 0.18, 501), 0.002, 0.06), -0.2), DUR - BEAT / 2, db(-22))
# the dead stops (direction.md rule 16): the fail and "Stiff?", the twang after "rope...", full silence before the POP (the
# payoff), the bow after "passed.", the "?" after "why.", the button's last word
silence(mus, [(0.0, c["can"] + 0.22),                            # the music enters after the first word
              (c["it1_end"] - 0.02, c["your2"] + 0.16),
              (c["rope_end"] - 0.04, c["and1"] + 0.05),
              (c["finger4_end"] - 0.05, c["pop"] + 0.05),
              (c["passed_end"] - 0.04, c["nobody"] + 0.1),
              (c["why_end"] - 0.02, c["now3"] + 0.12),
              (c["hand"] - 0.05, c["hand_end"] + 0.06)])                   # a stop on the button's last word; two plucks into bar 1

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -13.0, "sfx": -11.5}, duck={"music": 0.72})
