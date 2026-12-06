"""Can Your PINKY Touch Your Thumb ALONE? 🤙 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

The campsite at night (a low room tone under 230 Hz, the fire's crackle above 5.4 kHz, crickets above 5 kHz): the pinky
reaching (a low rubbery creak), the tap as it meets the thumb (a tiny high tick), the ring finger bowing (a high bwip right
after "ALONE?"), the strain to keep it straight (low creak) and its droop (a brassy slide down, in the pause after
"STRAIGHT."); "too?" in a dead stop; the flash-forward's whoosh in and soft thud out; the bandana whipping in (a cloth
flutter and a snap, high); the two hops of the three-legged race (low boings); the raccoon's whistle (in the pause after
"race..."); the knot cinching (a zip, high); the glass (glints), the one muscle popping in (a low bloop), the cords drawing
on (a ratchet, high), the pull on "pulls" (a low thud and creak), their twang (in the pause after "cords."); the whip back,
the squeeze (low creaks, a rattle of shaking above 5 kHz), HARD (a low thud); then FULL SILENCE through the held shot; the
crinkle (a paper crumple kept above 4.5 kHz on the word, the hitstop's hit with its body under 240 Hz) and a bright
sparkle in the pause after "CRINKLE?"; the skin glass (glints) and the skin muscle's tug (a drawstring zip, high); the
whip to the raccoon, its squeeze (low creak), its jumping up on "SKIN" (a low fwoomp and a high frizz); the whip to
the button, its ring finger bowing (a low doink), its bandana (a high snap). The score is the loop score: 12 bars at about
98 BPM, a campfire folk groove with his fiddle-pluck motif, a minor mystery inside the glass, a tense pedal for the
squeeze, a bright section after the crinkle, the campfire again into bar 1; it stops dead six times.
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
    """a quick move (a paw up, a cloth): a short whoosh kept above 5 kHz (it can sit on a word)"""
    y = high(whoosh(dur, 1800, 7000, seed, 0.5), 5200)
    bed.add(pan_st(fade(y, 0.004, 0.04), pan), t, db(gain))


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

# ================================================================= 1. the hook: Can your pinky touch your thumb... ALONE? Keep three fingers STRAIGHT.
strain(0.0, c["touchK"] + 0.1, -18, 1)                                                       # frame 0: the pinky reaching (low)
bed.add(pan_st(glint(6800, 0.07, 2), 0.2), c["touchK"], db(-12))                             # tap: it meets the thumb (high)
bw = high(whoosh(0.12, 2500, 8000, 3, 0.6), 4600)
bed.add(pan_st(fade(bw, 0.003, 0.04), 0.25), c["alone_end"] + 0.01, db(-11))                 # the ring finger bows (right after "ALONE?")
low_thud(c["bow"] + 0.02, -19, 130.0, 0.16, 0.04)                                            # (its weight, low, under the word)
fwip(c["keep"] - 0.12, -23, 4, -0.4)                                                         # the raccoon's paw goes up
strain(c["keep"], c["straight_end"] - c["keep"], -16, 5)                                     # he forces three fingers straight (low)
fail = slide(330.0, 196.0, 0.24, vib=0.0, harm=6)                                            # the ring finger droops back: a brassy slide down
sfx.add(pan_st(fade(fail, 0.01, 0.06), 0.15), c["straight_end"] + 0.02, db(-18))             # (in the pause after "STRAIGHT.")

# ================================================================= 2. the answer: Ring finger bowing too? ... a three-legged race
bed.add(pan_st(fade(high(whoosh(0.16, 900, 6000, 12, 0.6), 4800), 0.004, 0.04), -0.35), c["ff"] - 0.02, db(-21))   # the window pops in
low_thud(c["ff"] + 0.6, -17, 130.0, 0.14, 0.04)                                              # and out
fl = high(flutter(0.3, 13, True), 3800)
bed.add(pan_st(fade(fl, 0.004, 0.05), 0.4), c["tie"] - 0.12, db(-18))                        # the bandana flies in (cloth flutter, high)
sn0 = norm(high(crack(0.05, 14, 0.01, 3000), 4200)); sn0 = np.tanh(3.0 * sn0) / np.tanh(3.0)
bed.add(pan_st(fade(sn0, 0.0005, 0.02), 0.3), c["tie"] + 0.2, db(-11))                       # and snaps round the two fingers
sfx.add(pan_st(fade(boing(0.26, 160.0, 15), 0.002, 0.06), 0.2), c["hop"], db(-11))           # hop
sfx.add(pan_st(fade(boing(0.22, 180.0, 16), 0.002, 0.06), 0.25), c["hop"] + 0.34, db(-17))   # hop (under "race...", low)
wh = pea_whistle(0.18, 17, 2900.0)
sfx.add(pan_st(fade(wh, 0.005, 0.05), -0.4), c["race_end"] + 0.02, db(-21))                  # the raccoon's whistle (in the pause)
bed.add(pan_st(fade(ratchet(0.2, 28.0, 60.0, 18, True), 0.004, 0.04), 0.1), c["cinch"], db(-21))   # the knot cinches (high)

# ================================================================= 3. the mechanism: Slowly now. ONE muscle pulls both their cords.
shimmer(c["glass"] + 0.02, -19, 7, 20, 0.15)                                                 # the hand turns to glass
strain(c["slowk"], c["now1"] + 0.4 - c["slowk"], -20, 21)                                    # the pinky lets go, slowly (low)
sfx.add(pan_st(fade(bloop(240.0, 120.0, 0.18), 0.002, 0.04), 0.15), c["one"] - 0.1, db(-20))   # the one muscle pops in (low)
bed.add(pan_st(fade(ratchet(0.3, 24.0, 56.0, 22, True), 0.004, 0.04), 0.0), c["muscle"] + 0.05, db(-22))   # its two cords draw on (high)
low_thud(c["yank"] + 0.02, -11, 140.0, 0.22, 0.06)                                           # the pull (low, on "pulls")
strain(c["yank"], c["cords"] - c["yank"], -16, 23)
sfx.add(pan_st(fade(twang(196.0, 0.25, 24, -0.03), 0.002, 0.05), 0.1), c["cords_end"] + 0.02, db(-18))   # both cords: twang (in the pause)

# ================================================================= 4. the second test: Now squeeze pinky and thumb HARD.
sfx.add(pan_st(whoosh(0.2, 300, 2200, 40), -0.1), SHOT["squeeze"] - 0.18, db(-23))          # the whip back to the table
shimmer(SHOT["squeeze"] - 0.12, -26, 5, 41, 0.1, 0.05, 7400.0, -300.0)                       # the glass fades (glints falling)
fwip(c["press"] - 0.05, -24, 42, -0.35)                                                      # the raccoon squeezes too
strain(c["press"], c["hard"] - c["press"], -15, 43)                                          # the squeeze (low)
k = 0
t_ = c["press"] + 0.1
while t_ < c["hard_end"]:                                                                    # the shaking: a rattle above 5 kHz
    bed.add(pan_st(glint(5400 + 220 * (k % 5), 0.04, 44 + k), 0.3 * ((-1) ** k)), t_, db(-30))
    t_ += 0.09
    k += 1
low_thud(c["presshard"] - 0.01, -13, 120.0, 0.26, 0.07)                                      # HARD (low)
strain(c["presshard"], 0.6, -14, 45)

# ================================================================= 5. the payoff: (silence) See your palm's edge... CRINKLE?
# FULL SILENCE from the end of "HARD." to the crinkle (the music is out: see the dead stops); only the fire and crickets
strain(c["dimple"], c["pop"] - c["dimple"], -24, 50)                                         # the skin tightening (very low, faint)
cr = norm(high(crumple(0.34, 51), 4500)); cr = np.tanh(2.5 * cr) / np.tanh(2.5)
bed.add(pan_st(fade(cr, 0.001, 0.05), 0.2), c["pop"] - 0.02, db(-7))                         # the crinkle (a crumple kept above 4.5 kHz, on the word)
layered_hit(c["pop"] + 0.08, mid=False, gain=2.0)                                            # the hitstop's hit: the biggest of the Short (body under 240 Hz)
for i, m in enumerate((84, 88, 91, 96)):                                                    # a bright sparkle sting in the pause after "CRINKLE?"
    tn = c["crinkle_end"] + 0.02 + 0.045 * i
    if tn + 0.08 < c["thats"] - 0.02:
        sfx.add(pan_st(fade(marimba(L.mtof(m), 0.12, 52 + i), 0.001, 0.04), -0.2 + 0.13 * i), tn, db(-16))

# ================================================================= 6. the skin muscle: That's a tiny muscle... that only moves your SKIN.
shimmer(c["skinglass"] + 0.02, -24, 6, 60, -0.1)                                             # the palm turns to glass
bed.add(pan_st(fade(hair_zip(0.22, True, 61, 14), 0.004, 0.04), 0.2), c["tug"], db(-22))      # the skin muscle tugs (a drawstring zip, high)
low_thud(SHOT["skinb"] + 0.02, -20, 110.0, 0.12, 0.03)                                    # the cut to the raccoon (a soft low knock)
strain(c["racsq"], c["skin"] - c["racsq"], -19, 63)                                          # the raccoon squeezes (low)
crr = norm(high(crumple(0.25, 64), 4800))
bed.add(pan_st(fade(crr, 0.001, 0.05), -0.35), c["racsq"] + 0.25, db(-19))                   # its paw crinkles (high)
sfx.add(pan_st(fade(bloop(170.0, 60.0, 0.3), 0.002, 0.06), -0.3), c["puff"], db(-12))         # it jumps: fwoomp (low)
layered_hit(c["puff"] + 0.06, mid=False, gain=-1.5)                                          # its hitstop

# ================================================================= 7. the button: Your pinky never goes anywhere... ALONE.
sfx.add(pan_st(whoosh(0.2, 300, 2200, 70), -0.1), SHOT["button"] - 0.18, db(-19))           # the whip to the button
sfx.add(pan_st(fade(boing(0.24, 120.0, 71), 0.002, 0.06), -0.3), c["racbow"] + 0.04, db(-11))   # its ring finger bows: doink (low)
fl2 = high(flutter(0.22, 72, True), 4200)
bed.add(pan_st(fade(fl2, 0.004, 0.04), -0.3), c["ractie"] - 0.05, db(-14))                   # it ties its own bandana (high)
bed.add(pan_st(fade(sn0, 0.0005, 0.02), -0.3), c["ractie"] + 0.22, db(-19))

YOUR_SKIN = next(w["start"] for w in TL["words"] if c["moves"] < w["start"] < c["skin"])
# ================================================================= score: the loop score (12 bars), stopping dead six times
BPM, BEAT, BARS = fit_loop(DUR, 92, 112, bars=12)       # 12 bars at about 98 BPM: an easy campfire tempo
bB = bar_at(c["glass"], BEAT)                           # inside the glass: a mystery
bC = bar_at(SHOT["squeeze"], BEAT, 1)                   # the squeeze: a tense pedal (on the beat nearest its cut)
bD = bar_at(c["pop"], BEAT, 1)                          # the bright section (silent until the crinkle)
bE = bar_at(SHOT["button"], BEAT)                       # the campfire again, on a BAR line: whole bars to the loop
print(f"loop score: {BARS} bars at {BPM:.1f} BPM (beat {BEAT:.3f} s; bars x 4 x beat = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s); "
      f"sections at {bB:.2f}, {bC:.2f}, {bD:.2f}, {bE:.2f} s")
fiddle = lambda m, d, s: pizz(L.mtof(m), 0.32, s)                                            # his motif: fiddle plucks
HOOK = [(0, 67), (0.5, 71), (1, 74), (2, 72), (2.5, 71), (3, 67), (4, 69), (4.5, 72), (5, 76), (6, 74), (6.5, 72), (7, 71)]
groove(mus, 0.0, bB, BPM, ["G", "C"], gain=-15.0, seed=10, kick_on=False, snaps=False, arp=False)   # the campfire: soft under the hook
mus.add(pan_st(fade(pizz(L.mtof(76), 0.25, 91), 0.002, 0.05), 0.2), c["pinky1_end"] + 0.03, db(-22))   # his fiddle motif, in the gap after "pinky."
groove(mus, bB, bC, BPM, ["Em", "C", "Am", "B"], gain=-15.5, seed=11, kick_on=False, snaps=False, padv=True, arp=False, cutoff=1100)   # inside: a mystery
k = 0
while bB + k * BEAT / 2 < bC - 0.05:                                                          # harpsichord ticks inside the glass
    m = [64, 67, 71, 76, 71, 67, 64, 59][k % 8]
    mus.add(pan_st(fade(harpsi(L.mtof(m), 0.24, 300 + k), 0.002, 0.05), 0.2 * ((-1) ** k)), bB + k * BEAT / 2, db(-29))
    k += 1
groove(mus, bC, bD, BPM, ["Am", "Am", "E", "E"], gain=-15.0, seed=12, kick_on=True, snaps=False, arp=False, padv=True, cutoff=900)   # the squeeze: tense
groove(mus, bD, bE, BPM, ["G", "D", "Em", "C"], gain=-14.0, seed=13, kick_on=True, sixteen=True)   # after the crinkle: bright
claps(mus, c["pop"] + 0.6, bE, BEAT)
groove(mus, bE, DUR - 1e-4, BPM, ["G", "C"], gain=-15.5, seed=14, kick_on=False, snaps=False)   # the campfire again
riff(mus, HOOK, BEAT, bE, DUR - 0.05, every=8, inst=fiddle, gain=-28, octave=None)
# the last beat leads into bar 1 (two pickup plucks, gone before the loop)
mus.add(pan_st(fade(pizz(L.mtof(74), 0.2, 500), 0.002, 0.05), 0.2), DUR - BEAT, db(-21))
mus.add(pan_st(fade(pizz(L.mtof(71), 0.18, 501), 0.002, 0.06), -0.2), DUR - BEAT / 2, db(-22))
# the dead stops (direction.md rule 16): the droop after "STRAIGHT.", the answer's "too?" (the flash and the bandana), the
# twang after "cords.", full silence from HARD to the crinkle (the payoff), the jump on "SKIN", the button's last word
silence(mus, [(0.0, c["can"] + 0.22),                            # the music enters after the first word
              (c["straight_end"] - 0.02, c["ring"] + 0.05),
              (c["too_end"] - 0.02, c["its"] + 0.08),
              (c["cords_end"] - 0.04, SHOT["squeeze"] + 0.05),
              (c["hard_end"] - 0.02, c["pop"] + 0.5),
              (YOUR_SKIN - 0.06, c["skin_end"] + 0.1),          # a stop from "your" through the jump on "SKIN"
              (c["alone2"] - 0.05, c["alone2_end"] + 0.06)])               # a stop on the button's last word; two plucks into bar 1

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -13.0, "sfx": -11.5}, duck={"music": 0.72})
