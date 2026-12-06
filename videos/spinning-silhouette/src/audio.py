"""Can You Make Him Spin the OTHER Way? Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

Sundown Spire, a needle of rock above a sea of cloud (wind under 300 Hz, a thin whistle above 5 kHz, the prayer flags'
flutter). His motif is a music box (a ballerina's, for a hiker doing a pirouette): it turns round with him from frame 0 and
comes back for the loop. Each turn of his leg gives a soft high whoosh. The goat bleats in the pause after "Stuck?" and
after the flop. The plot twist: the music stops dead, a whoosh carries the flash-forward in and a soft thud out; the two
rings pop on "ALREADY" (orange left, cyan right) and BOTH! dings after "ways.". The goat's pick and flip (glints). FRONT?
tags pop. The light comes on with a click (reading A); THIS WAY is a marimba run UP, THAT WAY the same run DOWN (the two
readings are mirror tunes). "Same shadow.": lights out (a low shoomp, the music out) and a double ding for =. The crane: a
riser above 5 kHz, a rising pad, FULL SILENCE, then the biggest hit as the eye drops in on "DOWN" (layered, with a bwomp).
The quiz: a cheesy game-show groove; MYTH: a stamp's thud and the hitstop's hit after the word, a wrong-answer buzzer, the
goat's munching. The flop (a low thump, a bleat), the turn under him (a whoosh), lights out on "him." and the dare's pop;
the music box leads back into bar 1.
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
WORDS = TL["words"]


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def soft(x, k=3.0):
    x = norm(x)
    return np.tanh(k * x) / np.tanh(k)


def low(y, f=250.0):
    return filt(y, "lowpass", f)


def high(y, f=5200.0):
    return filt(y, "highpass", f)


def fwip(t, gain, seed=0, pan=0.0, dur=0.16, bus=None):
    """a quick move kept above 5 kHz (it can sit on a word)"""
    y = high(whoosh(dur, 1800, 7000, seed, 0.5), 5200)
    (bus or bed).add(pan_st(fade(y, 0.004, 0.04), pan), t, db(gain))


def cut_whoosh(t, gain, seed=0, pan=0.0):
    """a whoosh into a cut, 0.2 s before it: whole in a pause, only its top (above 4.5 kHz) where it touches a word"""
    y = fade(whoosh(0.26, 500, 3200, seed, 0.85), 0.01, 0.06)
    if not in_pause(t - 0.2, 0.26, 0.12):
        y = high(fade(whoosh(0.26, 2500, 9000, seed, 0.85), 0.01, 0.06), 4500)
        gain += 2
    sfx.add(pan_st(y, pan), t - 0.2, db(gain))


def glints(t, gain, n=5, seed=0, pan=0.0, step=0.045, f0=5600.0, df=380.0):
    for i in range(n):
        bed.add(pan_st(glint(f0 + df * i, 0.08, seed + i), pan - 0.2 + 0.08 * i), t + step * i, db(gain))


def low_thud(t, gain, f=150.0, dur=0.3, tau=0.1):
    bed.add(thump(dur, f, f * 0.3, tau), t, db(gain))


def mar(t, m, gain, seed=0, pan=0.0, dur=0.18):
    sfx.add(pan_st(fade(marimba(L.mtof(m), dur, seed), 0.001, 0.05), pan), t, db(gain))


def mbox(t, m, gain, seed=0, pan=0.0, dur=0.9, bus=None):
    (bus or sfx).add(pan_st(fade(music_box(L.mtof(m), dur, seed), 0.0005, 0.12), pan), t, db(gain))


def pop(t, gain, f=900.0, seed=0, pan=0.0):
    """a round pop (a tag or a ring appearing); speech band: in a pause, or quiet"""
    sfx.add(pan_st(fade(blip(f, f * 1.7, 0.07, seed, 0.02), 0.001, 0.03), pan), t, db(gain))


def bleat(t, dur, gain, f0=420.0, seed=0, pan=-0.3):
    """a goat's bleat: a nasal buzz with a fast wobble ("meh-eh-eh"); speech band, so only in a pause"""
    n = int(dur * SR)
    tn = ar(n)
    vib = 1.0 + 0.07 * np.sin(2 * np.pi * 7.5 * tn) + 0.02 * np.sin(2 * np.pi * 13 * tn + seed)
    f = f0 * vib * (1.0 - 0.12 * tn / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum((0.9 ** k) * np.sin((k + 1) * ph) for k in range(9))
    y = filt(y, "bandpass", [500, 3200]) + 0.3 * filt(y, "bandpass", [900, 1300])
    trem = 0.75 + 0.25 * np.sin(2 * np.pi * 7.5 * tn)
    env = np.minimum(1, tn / 0.03) * np.minimum(1, (dur - tn) / 0.08)
    sfx.add(pan_st(norm(y) * trem * env, pan), t, db(gain))


def munch(t, gain, n=4, seed=0, pan=0.4):
    for i in range(n):
        y = soft(filt(crumple(0.09, seed + i), "highpass", 900), 2.0)
        sfx.add(pan_st(fade(y, 0.002, 0.03), pan), t + 0.13 * i, db(gain - (2 if i % 2 else 0)))


def layered_hit(t, gain=0.0, mid=True):
    """the hitstop's hit (sound.md, "Hitstops")"""
    sfx.add(pan_st(filt(snap(51), "highpass", 1800 if mid else 5200), 0.0), t, db(-20 + gain))
    if mid:
        sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), t + 0.004, db(-17 + gain))
        sfx.add(cymbal(52, 0.35), t + 0.01, db(-31 + gain))
    else:
        sfx.add(pan_st(filt(kick(0.9), "lowpass", 240), 0.0), t + 0.004, db(-13 + gain))


def lights(t, gain, on=True, seed=0):
    """the light switching on (a click kept high, a low thump) or off (a low shoomp): both can sit on a word"""
    bed.add(pan_st(fade(high(crack(0.03, seed, 0.006, 3000), 5200), 0.0005, 0.02), 0.1), t, db(gain))
    if on:
        low_thud(t + 0.005, gain - 2, 120.0, 0.16, 0.05)
    else:
        bed.add(pan_st(fade(low(whoosh(0.3, 300, 120, seed + 1, 0.4), 240), 0.01, 0.08), 0.0), t - 0.05, db(gain + 6))


def in_pause(t, dur, slack=0.06):
    """True when [t, t + dur] lies in a gap between words (nobody speaking)"""
    for w in WORDS:
        if w["start"] - slack < t + dur and t < w["end"] + slack:
            return False
    return True


# ================================================================= ambience: wind on the spire, the flags
gust = 0.75 + 0.25 * np.sin(2 * np.pi * (2.0 / DUR) * tt) * np.sin(2 * np.pi * (3.0 / DUR) * tt + 1.0)
wind = norm(filt(filt(filt(brown(N, 5), "lowpass", 220), "lowpass", 220), "highpass", 40)) * gust
amb.x += pan_st(wind, 0.0) * 0.24
whistle = norm(filt(white(N, 6), "bandpass", [5600, 7400])) * (0.6 + 0.4 * np.sin(2 * np.pi * (4.0 / DUR) * tt))
bed.x += pan_st(whistle, 0.3) * db(-43)
P = DUR / max(1, round(DUR / 1.62))                       # one turn of his spin (spin3d.js: a whole number in the Short)
# the leg's sweep: a soft high whoosh once a turn, in every silhouette shot (frame 0 and the loop included)
sil_spans = [(0.0, END["nofront"]), (SHOT["under"], END["under"]), (SHOT["loop"], DUR)]
k = 0
while k * P < DUR - 0.05:
    tk = k * P + 0.30
    if any(a <= tk < b for a, b in sil_spans) and tk + 0.3 < DUR:
        fwip(tk, -27, 40 + k, 0.25 * (-1) ** k, 0.28)
    k += 1
# the prayer flags' flutter (high: it can sit on words), in the shots that show them
for i, (a, b) in enumerate([(0.0, SHOT["stuck"]), (SHOT["twist"], END["both"]), (SHOT["nofront"], END["face"]), (SHOT["back"], END["back"]), (SHOT["bet"], END["bet"]), (SHOT["under"], END["under"]), (SHOT["loop"], DUR)]):
    tf = a + 0.4
    while tf < b - 0.4:
        bed.add(pan_st(flutter(0.3, 60 + i * 7 + int(tf * 10), edges=True), -0.5), tf, db(-33))
        tf += 1.3

# ================================================================= 1. the hook: Make him spin the other way. Just with your EYES.
fwip(0.0, -18, 1, 0.0, 0.24)                                                       # frame 0: picture and sound together
low_thud(0.0, -16, 110.0, 0.2, 0.06)
cut_whoosh(SHOT["eyes"], -21, 2, -0.2)                                             # the spire opens up
fwip(c["cut_goat"], -24, 3, -0.4)                                                  # cut to the goat, closer
glints(c["strain"], -27, 4, 4, -0.3, 0.04, 6400.0, -300.0)                         # its eyes strain (high, on the word)
# ================================================================= 2. Stuck? (the goat's eyes cross; a strained bleat in the pause)
cut_whoosh(SHOT["stuck"], -22, 5, 0.2)
bed.add(pan_st(fade(filt(creak(0.4, 6, 60, 150), "lowpass", 220), 0.03, 0.06), -0.2), c["pop_stuck"], db(-17))
_b = c["stuck_end"] + 0.06
bleat(_b, min(0.36, c["plot"] - _b - 0.1), -17, 470.0, 7, -0.3)
# ================================================================= 3. Plot twist... (dead stop; the flash-forward) he's ALREADY spinning both ways.
cut_whoosh(SHOT["twist"], -21, 8, -0.2)
sfx.add(pan_st(fade(whoosh(0.22, 700, 5200, 9, 0.6), 0.004, 0.05), -0.4), c["ff"] - 0.03, db(-19))   # the window pops in
low_thud(c["ff"] + 0.5, -18, 140.0, 0.16, 0.05)                                                     # and out
cut_whoosh(SHOT["both"], -22, 10, 0.4)                                                              # the whip
# reverse-cymbal swell into "ALREADY" (high, so it can run under "he's")
rc = cymbal(11, 0.55)[:, ::-1] if cymbal(11, 0.55).ndim == 2 else cymbal(11, 0.55)[::-1]
sfx.add(filt(rc, "highpass", 4800) if rc.ndim == 1 else np.vstack([filt(rc[0], "highpass", 4800), filt(rc[1], "highpass", 4800)]), c["rings"] - 0.55, db(-24))
glints(c["rings"], -24, 3, 12, -0.6, 0.05, 6000.0, 400.0)                          # the orange ring pops (left)...
glints(c["rings"] + 0.06, -24, 3, 15, 0.6, 0.05, 7200.0, -400.0)                   # ...and the cyan one (right)
layered_hit(c["hit_both"], -2.0, mid=False)                                         # the answer's hitstop (edges: it sits on "ALREADY")
fwip(c["cut_both"], -25, 16, 0.0)                                                  # the cut inside "both"
glints(c["both_tag"], -23, 4, 17, 0.0)                                             # BOTH! (high, on the word)
_d = c["ways_end"] + 0.04
if in_pause(_d, 0.2):
    sfx.add(pan_st(ding(84, 0.16, 18), 0.0), _d, db(-12))                          # ding, in the pause after "ways."
# ================================================================= 4. You just picked one. (the goat picks, and flips him)
cut_whoosh(SHOT["picked"], -22, 19, -0.3)
bed.add(pan_st(glint(7000, 0.1, 20), -0.3), c["goat_pick"], db(-17))
fwip(c["goat_flip"], -22, 21, -0.3, 0.14)
bed.add(pan_st(glint(5600, 0.12, 22), -0.3), c["goat_flip"] + 0.03, db(-20))
# ================================================================= 5. A shadow has no front. (FRONT? tags pop either side)
cut_whoosh(SHOT["nofront"], -22, 23, 0.2)
for i, sd in enumerate((-0.5, 0.5)):
    bed.add(pan_st(glint(6100 + 500 * i, 0.09, 24 + i), sd), c["tags"] + 0.08 * i, db(-22))
    low_thud(c["tags"] + 0.08 * i, -22, 170.0, 0.12, 0.04)
# ================================================================= 6. See his face? (CLICK: the light on) He turns THIS way.
cut_whoosh(SHOT["face"], -22, 26, -0.2)
lights(c["click_a"], -16, True, 27)
glints(c["click_a"] + 0.12, -27, 4, 28, -0.2)                                      # the orange ring opens
cut_whoosh(SHOT["this"], -23, 29, 0.3)
_u = c["this_end"] + 0.03                                                          # THIS WAY: a marimba run UP (reading A)
for i, m in enumerate((72, 76, 79, 84)):
    mar(_u + 0.045 * i, m, -22, 30 + i, -0.3 + 0.2 * i, 0.16)
# ================================================================= 7. See his back? THAT way. (reading B)
cut_whoosh(SHOT["back"], -22, 34, -0.4)                                            # the whip
lights(c["click_b"], -18, True, 35)
glints(c["click_b"] + 0.1, -27, 4, 36, 0.2, 0.05, 7400.0, -380.0)                  # the cyan ring
cut_whoosh(SHOT["that"], -23, 37, -0.3)
_v = c["that_end"] + 0.04                                                          # THAT WAY: the same run DOWN (the mirror)
for i, m in enumerate((84, 79, 76, 72)):
    mar(_v + 0.05 * i, m, -22, 38 + i, 0.3 - 0.2 * i, 0.16)
# ================================================================= 8. Same shadow. (both go black at once; =)
cut_whoosh(SHOT["same"], -22, 42, 0.0)
pop(c["pair_in"], -26, 800.0, 43, 0.0)
lights(c["go_black"], -16, False, 44)
_e = c["shadow2_end"] + 0.04
for i, m in enumerate((88, 88)):
    sfx.add(pan_st(ding(m, 0.12, 45 + i), 0.0), _e + 0.12 * i, db(-20))          # = : ding-ding, in the pause
# ================================================================= 9. Your brain bets you're looking... (the crane; FULL SILENCE) DOWN on him.
cut_whoosh(SHOT["bet"], -23, 47, 0.0)
lights(c["crane0"], -19, True, 48)
_r = high(riser(c["crane1"] - c["crane0"] + 0.1, 49, 2600, 9000), 5000)           # the crane: a riser kept above 5 kHz
sfx.add(pan_st(fade(_r, 0.1, 0.05), 0.0), c["crane0"], db(-22))
cut_whoosh(SHOT["down"], -20, 50, 0.0)
_h = c["eye_in"] + 0.0                                                             # the eye drops in: the biggest hit
sfx.add(pan_st(fade(soft(thump(0.4, 180.0, 50.0, 0.14, 51), 2.6), 0.001, 0.1), 0.0), _h, db(-12))
bed.add(pan_st(fade(whoosh(0.2, 6000, 1200, 52, 0.7), 0.004, 0.04), 0.0), _h - 0.18, db(-20))
layered_hit(c["eye_in"] + 0.17, 1.0, mid=False)                                    # the hitstop's hit (under "DOWN": edges)
bwomp(mus, c["down_end"] + 0.03, 36, -9.0)                                         # after the word
glints(c["him1_end"] + 0.03, -24, 4, 53, 0.0)
# ================================================================= 10. Left brain, right brain test? Total myth.
cut_whoosh(SHOT["quiz"], -22, 54, 0.4)                                             # the whip
low_thud(c["card_in"], -18, 160.0, 0.14, 0.05)
glints(c["card_in"], -24, 3, 55, 0.0)
cut_whoosh(SHOT["myth"], -22, 56, -0.2)
sfx.add(pan_st(fade(soft(thump(0.22, 220.0, 70.0, 0.06, 57), 2.8), 0.001, 0.06), 0.0), c["stamp"] + 0.02, db(-13))   # the stamp
layered_hit(c["stamp"] + 0.14, 0.0, mid=True)
_z = c["stamp"] + 0.22
sfx.add(pan_st(fade(buzzer(0.32), 0.01, 0.05), 0.0), _z, db(-27))                  # wrong answer (in the pause after "myth.")
munch(c["chomp"] + 0.05, -27, 2, 58, 0.45)
# ================================================================= 11. Now picture yourself lying UNDER him.
cut_whoosh(SHOT["under"], -22, 59, 0.0)
low_thud(c["flop"] + 0.18, -10, 120.0, 0.28, 0.08)                                 # the goat flops (low: under the word)
_g = [w for w in WORDS if w["word"].lower().startswith("yourself")][0]["end"] + 0.03
if in_pause(_g, 0.2, 0.03):
    bleat(_g, 0.22, -16, 520.0, 60, -0.4)
cut_whoosh(SHOT["under2"], -20, 61, 0.0)
glints(SHOT["under2"] + 0.1, -26, 4, 62, 0.0, 0.05, 7400.0, -380.0)
lights(c["drain"], -14, False, 63)                                                 # black again, on "him."
low_thud(c["dare_back"], -14, 180.0, 0.12, 0.04)                                   # the dare pops back
bed.add(pan_st(glint(6600, 0.1, 64), 0.0), c["dare_back"], db(-18))
pop(c["dare_back"] + 0.01, -19, 1100.0, 65, 0.0)                                  # (in the tail: nobody speaks)

# ================================================================= the score: the loop score (12 bars), his music box
BPM, BEAT, BARS = fit_loop(DUR, 96, 126, want=108)
bA = 0.0
bB = bar_at(SHOT["twist"], BEAT)                    # the plot twist: a mystery
bC = bar_at(SHOT["face"], BEAT)                     # the light on: the readings (bright)
bD = bar_at(SHOT["bet"], BEAT)                      # the crane: a rise
bE = bar_at(SHOT["down"], BEAT)                     # after the eye: triumphant
bF = bar_at(SHOT["quiz"], BEAT)                     # the quiz: cheesy
bG = bar_at(SHOT["under"], BEAT)                    # the music box again, into bar 1
groove(mus, bA, bB, BPM, ["Am", "F"], gain=-19.5, seed=10, kick_on=False, snaps=False, arp=False, padv=True, cutoff=700)
groove(mus, bB, bC, BPM, ["Dm", "Am", "E", "Am"], gain=-15.5, seed=11, kick_on=False, snaps=False, padv=True, arp=True, cutoff=1000)
groove(mus, bC, bD, BPM, ["C", "G", "Am", "F"], gain=-15.0, seed=12, kick_on=True, snaps=True, arp=True)
groove(mus, bD, bE, BPM, ["F", "G"], gain=-17.0, seed=13, kick_on=False, snaps=False, arp=False, padv=True, cutoff=1500)
groove(mus, bE, bF, BPM, ["C", "F", "G", "C"], gain=-13.5, seed=14, kick_on=True, sixteen=True)
groove(mus, bF, bG, BPM, ["F", "G", "Em", "Am"], gain=-14.5, seed=15, kick_on=True, snaps=True, arp=True, sixteen=True)
groove(mus, bG, DUR - 1e-4, BPM, ["Am", "F"], gain=-19.5, seed=16, kick_on=False, snaps=False, arp=False, padv=True, cutoff=700)
shaker(mus, bE, bG, BEAT)
claps(mus, bF, bG, BEAT)
# his motif: a ballerina's music box going round (two bars), from frame 0 and again into the loop
# (two octaves up, a tinkly box: its notes sit at 3.5-6.3 kHz, over the narrator's band, so it can turn under her words)
SPIN = [(0, 81), (0.5, 84), (1, 88), (1.5, 84), (2, 81), (2.5, 84), (3, 88), (3.5, 91),
        (4, 89), (4.5, 84), (5, 81), (5.5, 84), (6, 89), (6.5, 88), (7, 84), (7.5, 83)]
SPIN = [(b, m + 24) for b, m in SPIN]
mb = lambda m, d, s: high(music_box(L.mtof(m), 0.7, s), 3000)
riff(mus, SPIN, BEAT, bA, bB - 0.05, every=8, inst=mb, gain=-17, octave=None)
riff(mus, SPIN, BEAT, bG, DUR - 0.05, every=8, inst=mb, gain=-17, octave=None)
riff(mus, SPIN[:8], BEAT, bD, bE - 0.05, every=8, inst=mb, gain=-19, octave=None)   # a hint of it in the crane
mus.add(low(pad([L.mtof(m) for m in (53, 57, 60, 65)], bE - bD, 1.2, 900, 70), 420), bD, db(-22))   # the crane's rising pad (low)
# the dead stops (direction.md rule 16): the music cuts out, the grid runs on
silence(mus, [
    (0.0, c["make"] + 0.12),                                     # the groove enters just after the first word
    (c["stuck"] - 0.03, c["plot"] - 0.02),                       # 1. "Stuck?" and the bleat
    (c["twist_end"] - 0.06, c["already"] + 0.10),                # 2. the plot twist's pause (the flash-forward)
    (c["same"] - 0.03, c["shadow2_end"] + 0.30),                 # 3. "Same shadow." (lights out, =)
    (c["looking"] + 0.35, c["eye_in"] + 0.02),                   # 4. FULL SILENCE before "DOWN", then the biggest hit
    (c["total"] - 0.03, c["stamp"] + 0.55),                      # 5. "Total myth." (the stamp, the buzzer)
    (c["under"] - 0.02, c["under_end"] + 0.15),                  # 6. "UNDER"
])

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -13.0}, duck={"music": 0.70})
print(f"score: {BARS} bars at {BPM:.1f} BPM (beat {BEAT:.3f} s); bars x 4 x beat = {BARS * 4 * BEAT:.3f} s (DUR {DUR:.3f})")
