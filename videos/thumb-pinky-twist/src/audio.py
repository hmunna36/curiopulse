"""Can Your Thumb Touch Your Pinky Without TWISTING? 👍 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

The campsite at night (a low room tone under 230 Hz, the fire's crackle above 5.4 kHz, crickets above 5 kHz): the thumb
crossing (a low rubbery creak) and its tap on the pinky (a tiny high tick); the nail's eyes snapping to us (a high bwip),
its guilty look away (two high ticks) and its gulp (in the pause after "turn."); "Too late." in a dead stop, then a
cheeky ding; the thumb going back out on "bend..." (low creak), the flash-forward's whoosh in and soft thud out; the
TWIST (a ratchet above 5 kHz and a low thud as it lands); the key turning (a ratchet) and its CLICK (a padlock snap kept
to its edges on the word, the hitstop's hit, the key's clunk in the pause); the slow try (a long low strain, the dial's
ticks rising above 5 kHz), the dial hitting 90 on "STILL" (a low thud and a high alarm glint), the nail spinning dizzy
(glints whirling round, a slide whistle down in the pause after "turns."); the glass (glints), the saddle popping in
(a leather thump) and its clip-clop (two hollow knocks in the pause after "saddle."); the swing across (a low whoosh, the
stripe's ratchet), the saddle rocking and turning it (a leather creak, glints on its arrows); then FULL SILENCE in the
music from "turns it." to the squish: the padlock and strap snapping on (in the pause), the thumb straining against them
(low creak, the padlock rattling above 5 kHz); the SQUISH (a squelch kept to its edges, the hitstop's hit: the biggest
of the Short) and the marshmallow's flight (a high whoosh); the BONK on the doctor's head mirror (a low knock and a
bright ping), the dazed birds in the pause after "SIDEWAYS."; the cut to the doctor (a soft low knock), the tap on the
pinky's tip, the card flying up (a high fwip) and a deflated two-note ding in the pause after "Six..."; the badges 7, 8,
9 popping (rising glints), the 10 glowing (a shimmer, a soft chime in the pause after "TEN."); the dive toward the 10
on "here" (a high whoosh, a low creak); the loop's creak back into frame 0. The score is the loop score: 12 bars at
about 101 BPM, the campfire folk groove with his fiddle-pluck motif, a livelier groove from the twist, a minor mystery
inside the glass, silence for the payoff, a bright section with claps from the squish, the campfire again into bar 1;
it stops dead seven times.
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


def edges(y, lo=240.0, hi=5200.0):
    """what is under lo and above hi: a sound that can sit ON a spoken word"""
    return filt(y, "lowpass", lo) + filt(y, "highpass", hi)


def low_thud(t, gain, f=150.0, dur=0.3, tau=0.1, bus=None):
    """a knock under a word: almost all of it under 200 Hz"""
    (bus or bed).add(thump(dur, f, f * 0.3, tau), t, db(gain))


def strain(t, dur, gain, seed=0, pan=0.15):
    """a thumb straining: a low rubbery creak (under 240 Hz: it can sit under the words)"""
    if dur <= 0.05:
        return
    y = creak(dur, seed, 50, 120)
    bed.add(pan_st(fade(filt(filt(y, "lowpass", 200), "lowpass", 200), 0.04, 0.05), pan), t, db(gain))


def shimmer(t, gain, n=7, seed=0, pan=0.0, step=0.05, f0=5600.0, df=360.0):
    """glass: a run of tiny high glints (all above 5 kHz: it can sit on a word); df < 0 runs down"""
    for i in range(n):
        bed.add(pan_st(glint(f0 + df * i, 0.08, seed + i), pan - 0.2 + 0.07 * i), t + step * i, db(gain))


def fwip(t, gain, seed=0, pan=0.0, dur=0.14):
    """a quick move: a short whoosh kept above 5 kHz (it can sit on a word)"""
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


def knock(t, f, gain, pan=0.0, seed=0):
    """a hollow knock (a coconut shell, a hoof on a board): a short pitched bonk (speech band: in a pause)"""
    n = int(0.09 * SR)
    x = ar(n)
    y = np.sin(2 * np.pi * f * x) * np.exp(-x / 0.022) + 0.45 * np.sin(2 * np.pi * f * 2.6 * x) * np.exp(-x / 0.008)
    y = y + 0.25 * filt(L.white(n, seed), "bandpass", (f * 2.0, f * 4.5)) * np.exp(-x / 0.004)
    sfx.add(pan_st(fade(norm(y), 0.0005, 0.02), pan), t, db(gain))


# ================================================================= ambience: the campsite at night (the whole Short)
room = norm(filt(brown(N, 3), "lowpass", 230) * (0.9 + 0.1 * np.sin(2 * np.pi * 0.11 * tt)))
fire = norm(crackle(N, 7.0, 4, 5400, 11000))
amb.x += pan_st(room, 0.0) * 0.3
bed.x += pan_st(fire, 0.35) * db(-35)
crickets(0.3, DUR - 0.3, bed, -33, seed=7, f=5600, rate=0.9)

# ================================================================= 1. the hook: Palm to your face. Thumb to pinky... DON'T let the nail turn.
strain(0.0, c["touch0"] + 0.05, -18, 1)                                                      # frame 0: the thumb crossing (low)
bed.add(pan_st(glint(6800, 0.07, 2), 0.2), c["touch0"], db(-12))                            # tap: it meets the pinky (high)
fwip(c["stare"] - 0.02, -15, 3, 0.1, 0.1)                                                    # the nail's eyes snap to us
bed.add(pan_st(glint(7200, 0.06, 4), 0.25), c["nail"] + 0.02, db(-17))                      # the ring on "nail"
for i, dt in enumerate((0.0, 0.16)):                                                         # its guilty look away: two quick ticks
    bed.add(pan_st(glint(6100 - 500 * i, 0.05, 5 + i), -0.3 + 0.2 * i), c["turn0"] + 0.05 + dt, db(-17))
sfx.add(pan_st(fade(gulp(6), 0.002, 0.05), 0.15), c["turn0_end"] + 0.0, db(-19))             # and it gulps (in the pause after "turn.")

# ================================================================= 2. the answer: Too late. Your thumb doesn't just bend... it TWISTS. Like a key.
sfx.add(pan_st(ding(84, 0.14, 7), 0.2), c["late_end"] + 0.03, db(-20))                       # a cheeky ding after "Too late." (in the pause)
strain(c["bend"] - 0.05, c["bend_end"] + 0.15 - c["bend"], -17, 8)                            # the thumb goes back out (low)
bed.add(pan_st(fade(high(whoosh(0.16, 900, 6000, 12, 0.6), 4800), 0.004, 0.04), -0.35), c["ff"] - 0.02, db(-21))   # the window pops in
low_thud(c["ff"] + 0.55, -17, 130.0, 0.14, 0.04)                                             # and out
bed.add(pan_st(fade(ratchet(0.44, 30.0, 70.0, 13, True), 0.004, 0.04), 0.1), c["twistk"], db(-15))   # the TWIST: the roll (high)
fwip(c["twistk"] + 0.02, -17, 14, -0.2, 0.3)
low_thud(c["twistk"] + 0.42, -13, 140.0, 0.22, 0.06)                                         # it lands on the pinky (low)
sfx.add(pan_st(whoosh(0.2, 300, 2200, 15), -0.1), SHOT["key"] - 0.18, db(-24))              # the cut to the key (in the pause)
bed.add(pan_st(fade(ratchet(0.22, 20.0, 46.0, 16, True), 0.004, 0.03), 0.3), c["key"] - 0.08, db(-17))   # the key turning (high)
sfx.add(pan_st(fade(edges(lock_snap(17)), 0.0005, 0.02), 0.25), c["click"], db(-9))          # CLICK (its edges: on the word)
layered_hit(c["click"] + 0.04, mid=False, gain=-1.0)                                         # the hitstop's hit
sfx.add(pan_st(fade(key_click(18), 0.001, 0.03), 0.3), c["key_end"] + 0.02, db(-17))         # the key's clunk (in the pause after "key.")

# ================================================================= 3. the second try: Try it slower. It STILL turns.
sfx.add(pan_st(fade(low(whoosh(0.22, 200, 900, 20, 0.6), 400), 0.01, 0.05), -0.2), c["slow0"], db(-20))   # out again (low)
strain(c["slow0"] + 0.36, c["roll"] - c["slow0"] - 0.36, -15, 21)                            # the slow swing across (low)
k, t_ = 0, c["slow0"] + 0.45
while t_ < c["roll"] - 0.05:                                                                 # the dial's ticks, rising (high)
    bed.add(pan_st(glint(5400 + 140 * k, 0.04, 22 + k), -0.25), t_, db(-27 + 0.5 * k))
    t_ += 0.11
    k += 1
low_thud(c["roll"] - 0.01, -12, 120.0, 0.26, 0.07)                                           # 90 on "STILL" (low)
for i in range(3):                                                                           # its alarm (high glints)
    bed.add(pan_st(glint(7600, 0.07, 40 + i), 0.3 * ((-1) ** i)), c["roll"] + 0.02 + 0.09 * i, db(-15))
k = 0
while c["turns2"] + 0.07 * k < c["turns2_end"] - 0.05:                                        # the nail spins: glints whirling round
    bed.add(pan_st(glint(6000 + 900 * np.sin(k * 0.9), 0.05, 50 + k), 0.6 * np.sin(k * 1.3)), c["turns2"] + 0.07 * k, db(-23))
    k += 1
sw = slide_whistle(0.24, 1500, 520)
sfx.add(pan_st(fade(sw, 0.004, 0.04), -0.15), c["turns2_end"] + 0.01, db(-24))              # dizzy: a slide whistle down (in the pause)

# ================================================================= 4. the mechanism: Its root sits on a saddle. Swing across... and the saddle turns it.
shimmer(c["glass"] + 0.02, -19, 7, 60, 0.15)                                                 # the hand turns to glass
bed.add(pan_st(fade(high(whoosh(0.1, 1200, 7000, 61, 0.5), 5000), 0.003, 0.03), 0.0), c["sad"] - 0.03, db(-16))   # the saddle pops in (high)
low_thud(c["sad"] + 0.02, -15, 110.0, 0.2, 0.05)                                             # (a leather thump, low)
knock(c["saddle_end"] + 0.02, 760.0, -19, -0.2, 62)                                          # clip-
knock(c["saddle_end"] + 0.16, 590.0, -20, 0.2, 63)                                           # clop (in the pause after "saddle.")
sfx.add(pan_st(fade(low(whoosh(0.5, 150, 700, 64, 0.6), 380), 0.02, 0.08), 0.1), c["swingk"], db(-19))   # the swing across (low)
bed.add(pan_st(fade(ratchet(0.9, 16.0, 30.0, 65, True), 0.01, 0.05), -0.1), c["swingk"] + 0.1, db(-22))   # the stripe rolling (high)
sfx.add(pan_st(whoosh(0.16, 300, 2200, 66), 0.1), c["across_end"] - 0.01, db(-27))     # the cut (in the pause after "across...")
strain(c["turnk"] - 0.12, 0.6, -14, 67, -0.1)                                                # the saddle rocks: leather creak (low)
bed.add(pan_st(fade(ratchet(0.4, 26.0, 60.0, 68, True), 0.004, 0.04), 0.15), c["turnk"], db(-17))   # and turns it (high)
shimmer(c["turnk"] + 0.05, -24, 5, 69, -0.1, 0.06, 6400.0, 300.0)                             # its arrows

# ================================================================= 5. the payoff: (silence) No twist? You'd pinch... SIDEWAYS.
# FULL SILENCE in the music from the end of "turns it." to the squish (see the dead stops); only the fire and crickets
sfx.add(pan_st(fade(lock_snap(70), 0.0005, 0.02), -0.15), c["lock"] - 0.08, db(-13))          # the strap and padlock snap on (in the pause)
bed.add(pan_st(fade(chain_jingle(0.22, 71, True), 0.002, 0.03), -0.2), c["lock"] + 0.02, db(-17))
strain(c["youd"], c["squish"] - c["youd"], -13, 72)                                          # the thumb strains against the strap (low)
k, t_ = 0, c["pinch"] + 0.05
while t_ < c["squish"] - 0.05:                                                               # the padlock rattling (above 5 kHz)
    bed.add(pan_st(glint(5400 + 220 * (k % 5), 0.04, 73 + k), 0.3 * ((-1) ** k)), t_, db(-27))
    t_ += 0.085
    k += 1
sq = norm(edges(squelch(0.34, 80), 250.0, 4800.0))
bed.add(pan_st(fade(sq, 0.002, 0.05), -0.1), c["squish"] - 0.01, db(-8))                     # the SQUISH (its edges: on the word)
layered_hit(c["squish"] + 0.04, mid=False, gain=2.5)                                         # the hitstop's hit: the biggest of the Short
bed.add(pan_st(fade(high(whoosh(0.42, 1500, 8000, 81, 0.5), 4800), 0.01, 0.05), -0.5), c["squish"] + 0.06, db(-14))   # it flies off SIDEWAYS (high)
low_thud(c["bonk"], -9, 105.0, 0.22, 0.05)                                                   # BONK on the head mirror (low)
for i, f in enumerate((7800.0, 6400.0)):                                                     # and its ping (high)
    bed.add(pan_st(glint(f, 0.12, 82 + i), -0.45), c["bonk"] + 0.01 + 0.03 * i, db(-10))
sfx.add(pan_st(fade(tweet(83, 3600.0), 0.003, 0.04), -0.4), c["sideways_end"] + 0.02, db(-24))   # dazed birds (in the pause after "SIDEWAYS.")

# ================================================================= 6. the score: Doctors score this. Pinky tip? Six... out of TEN.
low_thud(SHOT["score"] + 0.02, -21, 110.0, 0.12, 0.03)                                       # the cut to the doctor (a soft low knock)
bed.add(pan_st(glint(6800, 0.07, 90), 0.2), c["tip"], db(-13))                              # tap: the pinky's tip (high)
bed.add(pan_st(glint(7400, 0.07, 91), 0.25), c["tip"] + 0.08, db(-18))                      # its ring
fwip(c["card"] - 0.03, -14, 92, -0.3, 0.18)                                                  # the card flies up (high)
sfx.add(pan_st(ding(76, 0.12, 93), -0.2), c["six_end"] + 0.03, db(-21))                     # a deflated two-note ding (in the pause after "Six...")
sfx.add(pan_st(ding(71, 0.16, 94), -0.2), c["six_end"] + 0.15, db(-22))
for i in range(3):                                                                           # the badges 7, 8, 9 pop (rising, high)
    bed.add(pan_st(glint(5600 + 600 * i, 0.07, 95 + i), 0.25), c["dots"] + 0.11 * i, db(-14))
shimmer(c["tenk"], -20, 6, 98, 0.1, 0.045, 6000.0, 320.0)                                     # the 10 glows
sfx.add(pan_st(fade(chime(1568.0, 0.35), 0.002, 0.08), 0.1), c["ten_end"] + 0.03, db(-25))   # a soft chime (in the pause after "TEN.")

# ================================================================= 7. the button: Ten's down here. Go.
sfx.add(pan_st(whoosh(0.2, 300, 2200, 100), -0.1), SHOT["button"] - 0.18, db(-22))          # the whip to the button
fwip(c["here"] - 0.12, -16, 101, 0.2, 0.2)                                                   # the thumb dives toward the 10 (high)
strain(c["here"] - 0.1, 0.5, -19, 102)                                                       # (low)
bed.add(pan_st(glint(6600, 0.05, 103), 0.15), c["nod"] + 0.05, db(-20))                     # the nod on "Go."
strain(DUR - 0.75, 0.75, -19, 1)                                                             # back to frame 0: the creak runs into the loop

# ================================================================= score: the loop score (12 bars), stopping dead seven times
BPM, BEAT, BARS = fit_loop(DUR, 92, 112, bars=12)       # 12 bars at about 101 BPM: an easy campfire tempo
bB = bar_at(c["twistk"], BEAT)                          # the twist: a livelier groove
bC = bar_at(c["glass"], BEAT)                           # inside the glass: a mystery
bD = bar_at(c["squish"], BEAT, 1)                       # the bright section (silent until the squish)
bE = bar_at(SHOT["button"], BEAT)                       # the campfire again, on a BAR line: whole bars to the loop
print(f"loop score: {BARS} bars at {BPM:.1f} BPM (beat {BEAT:.3f} s; bars x 4 x beat = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s); "
      f"sections at {bB:.2f}, {bC:.2f}, {bD:.2f}, {bE:.2f} s")
fiddle = lambda m, d, s: pizz(L.mtof(m), 0.32, s)                                            # his motif: fiddle plucks
HOOK = [(0, 67), (0.5, 71), (1, 74), (2, 72), (2.5, 71), (3, 67), (4, 69), (4.5, 72), (5, 76), (6, 74), (6.5, 72), (7, 71)]
groove(mus, 0.0, bB, BPM, ["G", "C"], gain=-15.5, seed=10, kick_on=False, snaps=False, arp=False)   # the campfire: soft under the hook
mus.add(pan_st(fade(pizz(L.mtof(74), 0.22, 91), 0.002, 0.05), 0.2), c["face_end"] + 0.03, db(-22))   # his fiddle motif, in the gap after "face."
mus.add(pan_st(fade(pizz(L.mtof(79), 0.2, 92), 0.002, 0.05), -0.2), c["face_end"] + 0.12, db(-23))
groove(mus, bB, bC, BPM, ["G", "D", "Em", "C"], gain=-15.0, seed=11, kick_on=True, snaps=True, arp=True)   # the twist: livelier
groove(mus, bC, bD, BPM, ["Em", "C", "Am", "B"], gain=-15.5, seed=12, kick_on=False, snaps=False, padv=True, arp=False, cutoff=1100)   # inside: a mystery
k = 0
while bC + k * BEAT / 2 < bD - 0.05:                                                          # harpsichord ticks inside the glass
    m = [64, 67, 71, 76, 71, 67, 64, 59][k % 8]
    mus.add(pan_st(fade(harpsi(L.mtof(m), 0.24, 300 + k), 0.002, 0.05), 0.2 * ((-1) ** k)), bC + k * BEAT / 2, db(-29))
    k += 1
groove(mus, bD, bE, BPM, ["G", "D", "Em", "C"], gain=-14.0, seed=13, kick_on=True, sixteen=True)   # after the squish: bright
claps(mus, c["squish"] + 0.6, bE, BEAT)
groove(mus, bE, DUR - 1e-4, BPM, ["G", "C"], gain=-15.5, seed=14, kick_on=False, snaps=False)   # the campfire again
riff(mus, HOOK, BEAT, bE, DUR - 0.05, every=8, inst=fiddle, gain=-28, octave=None)
# the last beat leads into bar 1 (two pickup plucks, gone before the loop)
mus.add(pan_st(fade(pizz(L.mtof(74), 0.2, 500), 0.002, 0.05), 0.2), DUR - BEAT, db(-21))
mus.add(pan_st(fade(pizz(L.mtof(71), 0.18, 501), 0.002, 0.06), -0.2), DUR - BEAT / 2, db(-22))
# the dead stops (direction.md rule 16): "Too late.", the CLICK, "It STILL turns." (the dizzy spin), full silence from
# "turns it." to the squish (the payoff), "Six...", the button's "Go."; the music enters after the first word
silence(mus, [(0.0, c["palm"] + 0.22),
              (c["too"] - 0.04, c["your1"] + 0.04),
              (c["click"] - 0.03, c["key_end"] + 0.1),
              (c["still"] - 0.04, c["glass"] + 0.04),
              (c["it3_end"] - 0.02, c["squish"] + 0.02),
              (c["six"] - 0.04, c["out"] - 0.02),
              (c["go"] - 0.05, c["go_end"] + 0.06)])

# the narrator's "and" (before "the saddle turns it") is barely voiced: the music dips 8 dB round it (a smooth dip)
_a, _b = int((c["and3"] - 0.16) * SR), int((c["and3"] + 0.26) * SR)
mus.x[:, _a:_b] *= 1.0 - (1.0 - db(-8)) * np.sin(np.linspace(0.0, np.pi, _b - _a)) ** 2

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -13.0, "sfx": -11.5}, duck={"music": 0.72})
