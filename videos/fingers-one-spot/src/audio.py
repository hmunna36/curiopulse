"""Do Your Fingers All Point at ONE Spot? 🎯 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

The place: a Christmas market at night (a murmur, far sleigh bells), and inside his hand (a glassy hum).
Him: the market groove. The bone: a music box and tiptoe plucks. The doctor's stall: a little bell.
Comedy stops (direction.md rule 16): before "money" (the moth lands in silence), before "Nope", FULL silence before the
payoff "Your fingers can't." (then the biggest hit, BUSTED), and in the pause after "Other hand?" (beep beep: found).
Every sound that has to sit under a word is "edges" (only below ~250 Hz and above 5.2 kHz) or very quiet.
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


def hp(x, f=5200):
    """keep only the top of a sound (it can sit under a word)"""
    return filt(x, "highpass", f)


def lo(x, f=230):
    """keep only the bottom of a sound (felt more than heard; it can sit under a word)"""
    return filt(x, "lowpass", f)


def on_shots(ids, smooth=0.12):
    g = np.zeros(N)
    for sid in ids:
        i0, i1 = span(SHOT[sid], END[sid])
        g[max(0, i0):max(0, i1)] = 1
    k = int(smooth * SR)
    return np.convolve(g, np.ones(k) / k, "same")


# ================================================================= ambience (one bed per place, gated to its shots)
MARKET = ["hook", "all", "steer", "strain", "doctors", "xray", "other", "loop"]
INSIDE = ["bone", "money", "nope", "disguise"]
SOLO = ["tight2", "thumb", "tracks", "slant", "cant", "twisted"]
g_mk, g_in, g_so = on_shots(MARKET), on_shots(INSIDE), on_shots(SOLO)
# the market: a low murmur (ducks hard under the voice), a cold airy wash, far sleigh bells in the pauses
murmur = np.stack([filt(pink(N, s), "bandpass", [180, 700]) * (0.7 + 0.3 * np.sin(2 * np.pi * (0.21 + 0.05 * s) * tt + s)) for s in (2, 3)])
bed.x += murmur * 0.05 * g_mk
air = np.stack([filt(pink(N, s), "bandpass", [3500, 9000]) for s in (4, 5)]) * 0.028
amb.x += air * (0.6 * g_mk + 0.4 * g_so)
amb.x += pan_st(lo(brown(N, 6), 160) * 0.35, 0) * g_mk
for tb, pn in ((1.6, -0.6), (12.6, 0.5), (17.25, -0.4), (25.3, 0.6)):          # far bells, in pauses only
    amb.add(hp(jingle(0.9, int(tb * 10), 30), 4000), tb, db(-24), pan=pn)
# inside the hand: a glassy hum, a slow shimmer
hum = lo(buzz(N, 62, 7, 0.2), 200) * 0.35 + hp(filt(pink(N, 8), "bandpass", [5200, 11000]), 5200) * 0.4 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * tt))
amb.x += pan_st(hum, 0) * g_in
# bokeh close-ups: just the air and a soft low room
amb.x += pan_st(lo(brown(N, 9), 140) * 0.25, 0) * g_so

# ================================================================= the hook: four fingers curl, four lines light up
# (no whoosh on frame 0: the loop runs straight into it; the motion on frame 1 is the pinky already curling)
for k, (cue, pn) in enumerate((("cL", -0.3), ("cR", -0.1), ("cM", 0.1), ("cI", 0.3))):
    t0 = max(0.0, c[cue])
    sfx.add(servo(0.3, 170 + 20 * k, 250 + 25 * k, 20 + k, edges=True), t0, db(-17), pan=pn)        # the knuckle folds
    land, light = (0.3, 0.36) if cue == "cL" else (0.17, 0.11)      # the other three SNAP in (snapRamp): they land sooner
    sfx.add(lo(thump(0.25, 200, 90, 0.06, 30 + k)), c[cue] + land, db(-14), pan=pn)                   # the finger lands
    sfx.add(glint(5600 + 400 * k, 0.12, 40 + k), max(0.02, c[cue] + light), db(-17), pan=pn)          # its line lights
# the four lines meet on ONE: a bright glint on the word, a deep bloom under it, a ding in the pause after it
sfx.add(np.stack([glint(7000, 0.2, 50), glint(7400, 0.2, 51)]), c["meet"], db(-13))
sfx.add(lo(thump(0.9, 160, 45, 0.35, 52)), c["meet"], db(-9))
sfx.add(pan_st(hp(whoosh(0.5, 2000, 9000, 53, 0.4), 4500), 0), c["meet"] - 0.35, db(-20))
sfx.add(ding(88, 0.5, 54, 1.4), c["one_end"] + 0.01, db(-19))

# ================================================================= the bone (the X-ray: glass, a tiny bone, a gulp)
sfx.add(glass_tink(60, 3100, 0.2), SHOT["bone"] + 0.02, db(-19), pan=-0.2)
sfx.add(pan_st(hp(whoosh(0.6, 3000, 9000, 61, 0.5), 4800), np.linspace(-0.5, 0.5, int(0.6 * SR))), c["glass"], db(-18))
sfx.add(np.stack([glint(6400, 0.1, 62), glint(6900, 0.1, 63)]), c["pop"], db(-15))                 # it pops up
sfx.add(lo(thump(0.2, 220, 120, 0.05, 64)), c["pop"], db(-16))
sfx.add(gulp(65), c["gulp"], db(-11), pan=0.15)                                                      # gulp (in the pause)
# "...like it owes them money."  The wallet on the word (only a rustle up top), the moth just after it, in silence
sfx.add(hp(crumple(0.35, 70), 4500), c["wallet"] - 0.05, db(-19), pan=0.1)
sfx.add(flutter(0.36, 71), c["moth"] + 0.02, db(-12), pan=0.25)
sfx.add(lo(thump(0.3, 180, 70, 0.08, 72)), c["moth"], db(-12))

# ================================================================= the tracks: each finger on its own slanted rail
for k in range(4):
    sfx.add(ratchet(0.4, 22, 30, 80 + k, edges=True), c["trk"] + 0.12 * k, db(-20), pan=-0.4 + 0.27 * k)
sfx.add(servo(0.5, 200, 300, 85, edges=True), c["ride"], db(-19), pan=0.1)
for k in range(4):
    sfx.add(lo(thump(0.2, 200, 100, 0.05, 86 + k)), c["ride"] + 0.25 + 0.08 * k, db(-18), pan=-0.3 + 0.2 * k)
sfx.add(hp(scribble(0.4, 90, 9.0), 4500), c["slanted"], db(-18), pan=0.2)                           # the slant is drawn
# "Now try pointing one somewhere else." The finger strains: a shaky servo, a creak on top, one bead of sweat
sfx.add(pan_st(hp(whoosh(0.3, 600, 3000, 95, 0.8), 3000), 0), c["try"] - 0.05, db(-22))
sfx.add(servo(0.9, 260, 330, 96, edges=True), c["try"], db(-17), pan=-0.2)
sfx.add(hp(shiver(0.9, 97), 5000), c["shake"], db(-15))
sfx.add(drip(98, 1500), c["else_end"] + 0.1, db(-16), pan=0.3)                                     # in the stop

# ================================================================= "Nope. Locked on."
for k in range(3):                                   # the bone tiptoes off (in the pause after "Nope.")
    sfx.add(pizz(mtof(84 + (0, 3, 7)[k]), 0.18, 100 + k), c["nope_end"] + 0.04 + 0.14 * k, db(-17), pan=0.1 + 0.15 * k)
sfx.add(lock_snap(105, edges=True), c["lock"], db(-12))                                             # the beams swing after it
sfx.add(lo(thump(0.3, 200, 80, 0.08, 106)), c["lock"], db(-13))
for k in range(2):                                   # lock-on beeps, after "on."
    sfx.add(lamp_pip(1760 + 220 * k, 0.07, 107 + k), c["on_end"] + 0.02 + 0.11 * k, db(-17))

# ================================================================= the doctor's stall (whip in)
sfx.add(pan_st(whoosh(0.32, 300, 3200, 110, 0.9), np.linspace(0.8, -0.8, int(0.32 * SR))), SHOT["doctors"] - 0.24, db(-12))
sfx.add(ding(91, 0.35, 111, 1.5), SHOT["doctors"] + 0.01, db(-21), pan=0.35)                        # the stall's bell
sfx.add(hp(ding(100, 0.2, 112, 1.6), 3500), c["checkok"], db(-17), pan=-0.2)                        # tick
sfx.add(hp(pew(0.16, 113, 5200, 3200), 3000), c["veer"], db(-21), pan=0.3)                          # one line veers off
sfx.add(np.stack([glint(5800, 0.12, 114), glint(6100, 0.12, 115)]), c["cross"], db(-16))            # the X
sfx.add(pan_st(buzzer(0.15), 0), c["off_end"] + 0.01, db(-18))                                      # ...wrong (after "off?")

# ================================================================= "A break healed twisted." (the film)
sfx.add(knuckle_crack(121, n=2, spread=0.05, edges=True), c["break"] + 0.02, db(-11))              # snap (on "break": top only)
sfx.add(lo(thump(0.35, 200, 60, 0.1, 122)), c["break"] + 0.02, db(-11))
BREAK_END = next(w["end"] for w in TL["words"] if w["word"].strip(".,?!").lower() == "break")
sfx.add(ice_crack(0.24, 123), BREAK_END + 0.01, db(-17))                                           # the crack, in the pause
for k in range(4):                                   # it heals: a little sparkle
    sfx.add(glint(6200 + 300 * k, 0.08, 124 + k), c["healed"] + 0.05 + 0.07 * k, db(-21), pan=-0.3 + 0.2 * k)
sfx.add(ratchet(1.1, 14, 34, 128, edges=True), c["wring"], db(-17), pan=-0.15)                     # wrung round
sfx.add(pan_st(creak(0.32, 129, 80, 160, (420, 950, 1800)), 0), c["twisted_end"] + 0.01, db(-16))  # the sting, after "twisted."

# ================================================================= "X-rays can miss that." (FINE)
sfx.add(pan_st(whoosh(0.28, 2400, 400, 130, 0.8), 0), SHOT["xray"] - 0.2, db(-19))
sfx.add(lo(buzz(int(1.3 * SR), 120, 131, 0.2), 260), SHOT["xray"] + 0.05, db(-24), pan=0)           # the lightbox
sfx.add(lo(thump(0.35, 200, 70, 0.08, 132)), c["fine"], db(-10))                                   # FINE stamp (low only)
sfx.add(slap_hit(133, edges=True), c["fine"], db(-14))

# ================================================================= FULL SILENCE, then "Your fingers can't." BUSTED
# (no whoosh on the cut to the curled hand: the silence is the setup)
bt = c["bust"]
sfx.add(lo(thump(0.7, 170, 42, 0.28, 140)), bt, db(-5))
sfx.add(slap_hit(141), bt, db(-9))
sfx.add(pan_st(filt(snap(142), "highpass", 1800), 0), bt, db(-15))
sfx.add(np.stack([hp(crumple(0.4, 143), 3000), hp(crumple(0.4, 144), 3000)]), bt + 0.03, db(-20))

# ================================================================= "Other hand?" (whip) ... beep beep ... "Still owes them money."
sfx.add(pan_st(whoosh(0.32, 3200, 300, 150, 0.9), np.linspace(-0.8, 0.8, int(0.32 * SR))), SHOT["other"] - 0.24, db(-12))
sfx.add(servo(0.4, 210, 320, 151, edges=True), c["swap"] + 0.1, db(-18), pan=0.3)                 # the other hand comes up
sfx.add(pan_st(hp(whoosh(0.22, 800, 3000, 152, 0.8), 2500), 0), SHOT["disguise"] - 0.15, db(-23))
for k in range(2):                                   # found (in the pause)
    sfx.add(lamp_pip(1980 + 260 * k, 0.08, 153 + k), c["found"] + 0.02 + 0.12 * k, db(-14))
sfx.add(lock_snap(155), c["found"] + 0.3, db(-17))
sfx.add(hp(crumple(0.3, 156), 4500), c["wallet2"] - 0.05, db(-20), pan=0.1)                       # the wallet again
sfx.add(flutter(0.3, 157, edges=True), c["wallet2"] + 0.12, db(-15), pan=0.25)                    # the moth (top only)
sfx.add(pan_st(hp(whoosh(0.3, 400, 2400, 158, 0.8), 1500), 0), SHOT["loop"] - 0.2, db(-21))       # back to the hook

# ================================================================= the hitstops (CAMERA["hit"]): a layered hit each
for th_, g_ in ((c["moth"] + 0.03, 0), (c["bust"] + 0.03, 2)):
    sfx.add(pan_st(filt(snap(160 + g_), "highpass", 1800), 0.0), th_, db(-20 + g_))
    sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), th_ + 0.004, db(-17 + g_))
    sfx.add(cymbal(170 + g_, 0.45), th_ + 0.01, db(-31 + g_))

# ================================================================= score: the market groove, fitted to whole bars
# The loop score (reference/sound.md): 14 bars fill the Short exactly, so the music is on bar 1 again when it loops.
BPM, BEAT, BARS = loop_groove(mus, DUR, ["F", "Dm", "Bb", "C"], gain=-6, seed=10, bars=14, cutoff=2600)
shaker(mus, 0, DUR, BEAT, gain=-33, seed=200)                                                      # sleigh-bell shaker
riff(mus, [(0, 77), (0.75, 81), (1.5, 84), (3, 81), (4, 79), (4.75, 82), (5.5, 86), (7, 84)], BEAT, t0=0.0, every=8.0,
     inst=lambda m, d, s: music_box(mtof(m), d * 2.2, s), gain=-27, octave=None, width=0.3)
drone(mus, SHOT["strain"], c["else_end"], [50, 57, 62], 700, -27, 300, 0.5)                        # the strain
crash(mus, c["bust"], -18, 301)                                                                    # the biggest hit
bwomp(mus, c["twisted_end"] + 0.02, 31, -15)                                                       # the twist's sting
for j, m in enumerate((65, 69, 72)):                                                               # the doctor's chord
    mus.add(pad([mtof(m)], 1.6, 0.02, 2400, 310 + j), SHOT["doctors"] + 0.05, db(-27), pan=(j - 1) * 0.3)

# keep the groove low under the hook's first words and at the end, so the loop join matches
env = np.ones(N)
i_a, i_b = span(0.0, 1.7)
env[i_a:i_b] = np.linspace(0.5, 1.0, i_b - i_a)
i_c, i_d = span(DUR - 0.7, DUR)
env[i_c:i_d] = np.linspace(1.0, 0.5, i_d - i_c)
# and a little lower under the answer's last words and the mechanism (small words: "it", "Each", "on its own")
i_e, i_f = span(c["like"] - 0.1, c["track_end"])
env[i_e:i_f] *= 0.55
i_g, i_h = span(c["they"] - 0.1, c["one_end"])          # the answer's first line, crisp
env[i_g:i_h] *= 0.6
mus.x *= env

# the comedy stops (each 0.25 s or more): before "money" (the moth lands in silence), before "Nope" (until the lock),
# full silence before "Your fingers can't" (until BUSTED), and the pause after "Other hand?" (beep beep)
STOPS = [(c["owes"] + 0.25, SHOT["tracks"]), (c["else_end"] + 0.05, c["lock"] - 0.02),
         (c["that_end"] + 0.01, c["bust"]), (c["hand2_end"] + 0.03, c["still"] - 0.03),
         (c["off_end"], c["break"] + 0.03)]       # and a short one: the buzzer, then "A break" -> crack
silence(mus, STOPS)
silence(amb, [(c["that_end"] + 0.05, c["bust"])])          # the full silence: no air, no hum, just her
silence(bed, [(c["that_end"] + 0.05, c["bust"])])

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb)
