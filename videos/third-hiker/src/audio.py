"""Can You See the THIRD Hiker? 👀 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
The sound follows the test: a strained wobble while his eyes cross, three dings for THREE, a lock-click when the third
hiker slides in, a beam for each eye, a glue squelch, a pop-up whoomp for DEPTH. Then the cinema (a projector, a crowd,
a snowball in the face) and the lab (a hum, a fly on the screen), full silence while the fly floats out, and the
biggest hit of the Short on the mantis's SNAP. A cricket after "thin air". The score is whole bars, so it loops.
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
HUSH = (23.50, c["snap"] - 0.004)                 # full silence: the fly floats out of the screen; "it grabbed..."
assert SHOT["mantis_b"] < HUSH[0] < c["it"] - 0.3, (HUSH, c["it"])


def hi(x, f=5200):
    """only the top of a sound (it can sit under a word)"""
    return filt(x, "highpass", f)


def lo(x, f=340):
    """only the bottom of a sound (it can sit under a word)"""
    return filt(x, "lowpass", f)


def put(x, t, g, pan=0.0):
    """a mono sound on the sfx bus at t (seconds), g dB"""
    sfx.add(pan_st(x, pan), t, db(g))


def swish(t, g=-21, dur=0.26, f1=2200, seed=0, pan=0.0, peak=None):
    """a whoosh that leaves the words alone: under 340 Hz and over 5 kHz; it peaks about 0.6 of the way in"""
    w = whoosh(dur, 380, f1, seed) if peak is None else whoosh(dur, 380, f1, seed, peak=peak)
    put(lo(w) + hi(w, 5000), t, g, pan)


def wobble(t, dur=0.8, g=-22, seed=0, f=430):
    """his eyes crossing: a strained, wobbling note, kept out of the words' band"""
    w = slide(f, f * 1.25, dur, vib=11.0)
    put(lo(w, 520) * 1.4 + 0.5 * hi(w, 4200), t, g)


# ================================================================= ambience: the pass, the cinema, the lab
outside = [(0, SHOT["payoff"]), (SHOT["loop"], DUR)]
cinema = [(SHOT["payoff"], SHOT["mantis"])]
lab = [(SHOT["mantis"], HUSH[0]), (c["snap"], SHOT["loop"])]
wind = filt(pink(N, 4), "lowpass", 330) * (0.65 + 0.35 * np.sin(2 * np.pi * 3 / DUR * tt)) * 1.4 + hi(pink(N, 5), 5600) * (0.5 + 0.5 * np.sin(2 * np.pi * 4 / DUR * tt + 1)) * 0.6
amb.x += pan_st(wind, -0.15) * 0.15 * gate(N, outside, 0.06)
amb.x += pan_st(projector(N, 3), 0.25) * 0.07 * gate(N, cinema, 0.04)
amb.x += pan_st(lo(pink(N, 6), 520), 0) * 0.06 * gate(N, cinema, 0.04)                                                       # a full room
amb.x += pan_st(0.5 * np.sin(2 * np.pi * 100 * tt) + 0.3 * np.sin(2 * np.pi * 200 * tt) + 0.12 * np.sin(2 * np.pi * 300 * tt), 0.1) * 0.07 * gate(N, lab, 0.004)   # the lab lamp's hum
_fly = buzz(N, 205, 11, 0.6)                                                                                                    # the fly on the monitor
amb.x += pan_st(hi(_fly, 900) * 0.6, -0.35) * 0.05 * gate(N, [(SHOT["mantis"] + 0.1, HUSH[0] - 0.05)], 0.03)

# ================================================================= the cuts
for k, sd in (("hook_b", 1), ("answer", 2), ("answer_b", 3), ("finger", 4), ("finger_b", 5), ("finger_c", 6), ("mech", 7),
              ("mech_b", 8), ("mech_c", 9), ("payoff_b", 10), ("mantis_b", 12), ("button", 14), ("loop", 15)):
    swish(SHOT[k] - 0.14, -24, 0.22, 2000, sd)
for k, sd, pn in (("payoff", 20, 0.4), ("mantis", 21, -0.4)):                                                                    # the two whip pans
    swish(SHOT[k] - 0.22, -12, 0.32, 3800, sd, pn, peak=0.6)

# ================================================================= 1 the test: his eyes cross; THREE
wobble(0.0, 0.9, -21, 1)
for i, (m, pn) in enumerate(((84, -0.5), (88, 0.0), (91, 0.5))):                                                                # one, two, THREE
    put(ding(m, 0.22, 30 + i), c["three"] + 0.06 + 0.11 * i, -17, pn)

# ================================================================= 2 "The middle one's three-D... and he's not on your screen."
put(lo(thump(0.08, 260, 110, 0.03, 40), 300), c["middle"] - 0.02, -16)                                                          # the jolt
put(boop(0.14, 41, 380, 760), c["threed"] + 0.04, -17)                                                                          # it pops out
swish(c["ff"] - 0.08, -17, 0.24, 4200, 42, 0.5)                                                                                 # the flash-forward
put(hi(snap(43), 2500), c["ff"] + 0.27, -21, 0.5)
for k, t0 in enumerate((c["screen_end"] + 0.03, c["screen_end"] + 0.23)):                                                       # knock, knock: in here (after the word)
    put(key_click(45 + k), t0, -15, 0.2)

# ================================================================= 3 "Stuck? Look at your fingertip... he slides right in."
put(lo(slide(330, 300, 0.85, vib=15.0), 600) * 1.3, c["stuck"] - 0.02, -19)                                                     # his eyes swim
put(twang(147, 0.5, 47, -0.08), c["stuck"] + 0.42, -21, -0.3)
put(lo(slide_whistle(0.45, 700, 1500), 900) + 0.4 * hi(slide_whistle(0.45, 700, 1500), 4500), c["look"], -21, 0.15)          # the finger comes up
put(glint(6400, 0.1, 48), c["tip"] + 0.08, -18, 0.0)
put(ding(96, 0.14, 49), c["tip"] + 0.55, -24)                                                                                   # the eyes lock on
put(lo(slide(220, 520, 0.5), 700) * 1.2, c["slides"] - 0.02, -19)                                                               # he slides...
put(lock_snap(50), c["in"] + 0.02, -13)                                                                                         # ...in: click
put(chime(1760, 0.6), c["in"] + 0.06, -25, 0.3)

# ================================================================= 4 the mechanism: one eye each; glued; DEPTH
put(lamp_pip(1320, 0.14, 51, 0.08), c["each"] + 0.02, -21, 0.45)                                                                # the screen-left eye's beam
put(lamp_pip(1480, 0.14, 52, 0.08), c["sees"] - 0.04, -21, -0.45)                                                               # the other eye's
put(ding(84, 0.2, 53), c["own"] - 0.01, -22, -0.5)
put(ding(88, 0.2, 54), c["own"] + 0.08, -22, 0.5)
put(boop(0.1, 55, 520, 700), SHOT["mech_b"] + 0.02, -20, 0.3)                                                                   # the bubble
put(lo(whoosh(0.5, 300, 1200, 56), 500) * 1.3, c["them"] - 0.42, -18, 0.3)                                                      # the two pictures slide together...
put(key_click(57), c["them"] + 0.06, -15, 0.3)                                                                                  # ...clack
put(squelch(0.45, 58), c["glues"] + 0.04, -16, 0.35)                                                                            # the glue
put(drip(59, 900), c["glues"] + 0.3, -20, 0.35)
put(riser(c["depth"] - c["into"] + 0.05, 60, 220, 1400) * 0.7, c["into"] - 0.05, -24, 0.2)
put(hi(flutter(0.32, 61), 2500), c["depth"] + 0.1, -21, 0.3)                                                                             # the pop-up's paper
bwomp(mus, c["depth"], 36, -11)

# ================================================================= 5 the cinema: "Same trick as three-D glasses."
_sb = whoosh(0.32, 200, 2600, 62, peak=0.9)
put(filt(_sb, "lowpass", 280, 4) * 1.8 + filt(_sb, "highpass", 5200, 4), c["glasses"] - 0.24, -12, 0.3)   # the snowball, at you
put(filt(hiss(0.3, 63, 0.08) + 0.6 * crumple(0.3, 64), "highpass", 4200, 4), c["glasses"] + 0.31, -17, 0.1)                                                 # poof
put(tiny_crowd(0.7, 65, False, 0.03, 0.25), c["glasses"] + 0.72, -19, -0.2)                                                       # the room jumps
_pc = Bus(); pops([c["glasses"] + 0.06 + 0.035 * k for k in range(7)], _pc, -21, 66); sfx.x += filt(_pc.x, "highpass", 4200, 4)   # the popcorn goes up
crash(mus, c["glasses"] + 0.73, -21, 67)

# ================================================================= 6 the lab: tiny glasses; the fly floats out; SNAP; thin air
put(glass_tink(68, 3300, 0.14), c["tiny"] + 0.45, -16, 0.25)                                                                    # the glasses go on
put(hi(snip(69), 3000), c["tiny"] + 0.5, -22, 0.3)                                                                              # the tweezers let go
put(snap(70) * 1.0, c["snap"], -7, 0.15)                                                                                        # SNAP: the biggest hit
put(lo(thump(0.14, 200, 60, 0.06, 71), 260), c["snap"], -8)
put(hi(whoosh(0.14, 900, 5200, 72, peak=0.9), 2400), c["snap"] - 0.11, -14, -0.2)                                                # the strike
jolt_hit(sfx, bed, c["snap"], 1.3, 73)
crash(mus, c["snap"] + 0.01, -15, 74)
bwomp(mus, c["snap"], 33, -8)
put(bloop(200, 70, 0.45), c["thin"] + 0.02, -17, 0.15)                                                                          # the claws open on nothing
put(boop(0.12, 75, 640, 520), c["thin"] + 0.14, -20, 0.1)                                                                       # ?
put(cricket(76, 3), c["air_end"] + 0.12, -19, 0.5)                                                                              # ... a cricket

# ================================================================= 7 "Beaten by a bug? Again."
put(glint(7000, 0.1, 77), c["bug"] - 0.06, -16, 0.2)                                                                            # the glasses go up
wobble(c["again"] + 0.08, 0.9, -21, 78)                                                                                         # and his eyes cross again

# ================================================================= score: whole bars, so bar 1 comes round with frame 0
BPM, BEAT, BARS = fit_loop(DUR)
BAR = 4 * BEAT
print(f"score: {BARS} bars at {BPM:.1f} BPM (bar {BAR:.3f} s), {BARS} x 4 x {BEAT:.4f} = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f}")
b = [i * BAR for i in range(BARS + 1)]
mb = lambda m, d, s: marimba(mtof(m), 0.45, s)
piz = lambda m, d, s: pizz(mtof(m), 0.3, s)
PUZZLE = [(0, 72), (0.5, 76), (1, 79), (2, 77), (2.5, 74), (3, 76)]                                                             # a puzzle being worked out
SLY = [(0, 69), (0.75, 72), (1.5, 71), (2, 68), (2.75, 69), (3.5, 64)]                                                         # the mantis's tune
groove(mus, 0.0, c["stuck"] - 0.06, BPM, ["C", "Am", "F", "G"], gain=-6, seed=21)
riff(mus, PUZZLE, BEAT, 0.0, c["till"] - 0.12, every=4, inst=mb, gain=-18, octave=None)                                       # quiet under "till there are THREE"
riff(mus, PUZZLE, BEAT, b[2], c["stuck"] - 0.06, every=4, inst=mb, gain=-18, octave=None)
drone(mus, c["stuck"] - 0.04, c["slides"] - 0.02, [36, 43, 51], 480, -19, 22, 0.3)                                              # stuck: cold
groove(mus, c["slides"] - 0.02, SHOT["mech"], BPM, ["F", "C"], gain=-5.5, seed=23, cutoff=1500)
groove(mus, SHOT["mech"], c["into"] - 0.05, BPM, ["Am", "F", "C", "G"], gain=-6, seed=24, kick_on=False)
riff(mus, [(0, 84), (1, 88), (2, 91), (3, 88)], BEAT, SHOT["mech"], c["into"] - 0.05, every=4, inst=lambda m, d, s: music_box(mtof(m), 0.6, s), gain=-21, octave=None)
for i, m in enumerate((53, 60, 65, 69, 72, 77, 81)):                                                                            # DEPTH: F major, spread upward
    mus.add(pan_st(marimba(mtof(m), 1.0, 80 + i) + 0.5 * music_box(mtof(m + 12), 1.0, i)[: int(1.0 * SR)], -0.4 + 0.13 * i), c["depth"] + 0.12 + 0.04 * i, db(-20.5 if i < 4 else -18.5))
mus.add(pan_st(pad([mtof(x) for x in (53, 60, 65, 69)], 1.2, 0.05, 1800, 81), 0), c["depth"] + 0.1, db(-22))
groove(mus, SHOT["payoff"], SHOT["mantis"], BPM, ["Am", "F", "C", "E"], gain=-5, seed=25, cutoff=1700, sixteen=True)      # the cinema
shaker(mus, SHOT["payoff"], SHOT["mantis"], BEAT)
drone(mus, SHOT["mantis"] + 0.05, HUSH[0], [40, 47, 52], 520, -19, 26, 0.4)                                                     # the lab: held
riff(mus, [(0, 76), (2, 75)], BEAT, SHOT["mantis"], HUSH[0], every=4, inst=lambda m, d, s: music_box(mtof(m), 0.5, s), gain=-23, octave=None)
groove(mus, c["beaten"] + 0.3, DUR, BPM, ["Am", "E"], gain=-5.5, seed=27)
riff(mus, SLY, BEAT, c["beaten"] + 0.3, DUR - 0.1, every=4, inst=piz, gain=-15, octave=-25)
_stops = [
    (0.0, 0.20),                                             # "Cross" alone
    (c["threed_end"] - 0.02, c["and"] + 0.12),               # "three-D..." and the flash: "and he's not on your screen."
    (c["stuck"] - 0.06, c["look"] - 0.08),                   # "Stuck?": only his swimming eyes
    (c["into"] - 0.05, c["depth"] - 0.005),                  # a breath, then DEPTH
    (c["glasses"] - 0.36, c["glasses"] + 0.70),              # the snowball comes out of the screen, on "glasses."
    (HUSH[0], c["snap"] - 0.004),                            # full silence: the fly floats out... SNAP
    (c["air_end"] + 0.04, c["beaten"] + 0.3),                # thin air. A cricket. "Beaten" alone
]
silence(mus, _stops)
silence(sfx, [HUSH])
silence(amb, [HUSH])
mus.add(pan_st(lo(pizz(mtof(48), 0.45, 9), 260) * 1.3, 0.0), 0.0, db(-15))                                                      # bar 1 lands on frame 0, so the loop has no seam
print("dead stops:", ", ".join(f"{x:.2f}-{y:.2f}" for x, y in _stops))

# ================================================================= voice + mix
# the softest words of the take, lifted a few dB (qc_inband: more than 7 dB under the median word)
WT = {}
for w in TL["words"]:
    WT.setdefault(w["word"].strip(".,?!…").lower(), []).append((w["start"], w["end"]))
LIFT = [("two", 0, 3.0), ("till", 0, 6.0), ("and", 0, 5.0), ("in", 0, 3.0), ("on", 1, 3.0)]


def lift_words(vo):
    g = np.ones(len(vo))
    r = int(0.015 * SR)
    for wd, k, dbv in LIFT:
        a, e = WT[wd][k]
        i0, i1 = int((a - 0.02) * SR), min(len(vo), int((e + 0.03) * SR))
        env = np.full(i1 - i0, db(dbv))
        env[:r] = np.linspace(1, db(dbv), r)
        env[-r:] = np.linspace(db(dbv), 1, r)
        g[i0:i1] = np.maximum(g[i0:i1], env)
    return vo * g


master(WORK, sfx, bed, mus, amb, levels={"music": -15.0}, duck={"music": 0.74}, voice_fx=lift_words)
