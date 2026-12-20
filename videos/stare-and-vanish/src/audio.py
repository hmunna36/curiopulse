"""Stare at the X and He'll VANISH 👻 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
One sound carries the story: a light switch. CLICK: he goes. CLICK: the washroom goes dark. CLICK: the blood vessels go.
Everything stops dead after each one. The marker has its squeak, the raccoon a sly pizzicato in A minor; the score is
12 whole bars, so it loops with the picture, and the stare itself has no tune: a low note and five ticks, true seconds.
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


def hi(x, f=5200):
    """only the top of a sound (it can sit under a word)"""
    return filt(x, "highpass", f)


def lo(x, f=340):
    """only the bottom of a sound (it can sit under a word)"""
    return filt(x, "lowpass", f)


def cut(x, dur, tail=0.02):
    """the first `dur` seconds of a sound, faded out (for a short pause)"""
    return fade(np.array(x[..., :int(dur * SR)]), 0.0005, tail)


def put(x, t, g, pan=0.0):
    """a mono sound on the sfx bus at t (seconds), g dB"""
    sfx.add(pan_st(x, pan), t, db(g))


def swish(t, g=-21, dur=0.26, f1=2200, seed=0, pan=0.0, peak=None):
    """a whoosh that leaves the words alone: under 340 Hz and over 5 kHz; it peaks about 0.6 of the way in"""
    w = whoosh(dur, 380, f1, seed) if peak is None else whoosh(dur, 380, f1, seed, peak=peak)
    put(lo(w) + hi(w, 5000), t, g, pan)


def switch(seed=0):
    """a light switch, thrown: the lever's tick, then the plate's clack 18 ms later, and the wall behind it (mono, 0.16 s)"""
    n = int(0.16 * SR)
    t = ar(n)
    y = np.zeros(n)
    for i0, a, fs in ((0, 0.55, (2900, 4700)), (int(0.018 * SR), 1.0, (1250, 2350, 3900))):
        m = n - i0
        y[i0:] += a * (sum(np.sin(2 * np.pi * f * t[:m] + k) / (1 + 0.4 * k) for k, f in enumerate(fs)) * expdecay(m, 0.0075) + 0.9 * filt(white(m, seed + i0), "highpass", 1800) * expdecay(m, 0.004))
    y[int(0.018 * SR):] += 1.5 * (np.sin(2 * np.pi * 185 * t) * expdecay(n, 0.028))[: n - int(0.018 * SR)]
    y = np.tanh(1.7 * y / (np.abs(y).max() + 1e-9)) / np.tanh(1.7)
    return fade(y, 0.0004, 0.03)


def marker(dur, f0=1500.0, f1=2300.0, seed=0):
    """a fat felt-tip on a board: a rubbery squeak that stutters, with the felt's hiss (mono)"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = f0 + (f1 - f0) * np.sin(np.pi * u * 0.9) + 70 * np.sin(2 * np.pi * 31 * ar(n))
    ph = 2 * np.pi * np.cumsum(f) / SR
    grip = 0.45 + 0.55 * (np.sin(2 * np.pi * 27 * ar(n) + seed) > -0.35)
    y = (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.convolve(grip, np.ones(200) / 200, "same")
    y = y + 0.5 * filt(white(n, seed), "highpass", 3000) * np.sin(np.pi * u) ** 0.4
    return fade(y / (np.abs(y).max() + 1e-9), 0.012, 0.03)


# ================================================================= ambience: the pass, the hut; gone after every CLICK
quiet = [(c["click"], c["clear"] - 0.05), (c["click3"], SHOT["blinked"])]
outside = [(0, c["count0"]), (c["clear"], END["never"]), (SHOT["tree"], END["tree"]), (SHOT["blinked"], DUR)]
hut = [(SHOT["sensor"], c["dark"])]
wind = filt(pink(N, 4), "lowpass", 330) * (0.65 + 0.35 * np.sin(2 * np.pi * 3 / DUR * tt)) * 1.4 + hi(pink(N, 5), 5600) * (0.5 + 0.5 * np.sin(2 * np.pi * 4 / DUR * tt + 1)) * 0.6
amb.x += pan_st(wind, -0.15) * 0.16 * gate(N, outside)
amb.x += pan_st(filt(brown(N, 1), "lowpass", 160), 0) * 0.13 * gate(N, [(c["count0"], c["click"])])                     # the fog: air, nearly nothing
amb.x += pan_st(0.5 * np.sin(2 * np.pi * 100 * tt) + 0.3 * np.sin(2 * np.pi * 200 * tt) + 0.12 * np.sin(2 * np.pi * 300 * tt), 0.1) * 0.085 * gate(N, hut, 0.004)   # the lamp's hum: you notice it when it stops

# ================================================================= the cuts
for t0, sd in ((SHOT["sensor"], 3), (SHOT["blinked"], 9)):
    swish(t0 - 0.22, -13, 0.30, 3600, sd, peak=0.6)
for k, sd in (("fog", 2), ("eye", 5), ("stall", 7), ("tree", 8)):
    swish(SHOT[k] - 0.16, -22, 0.24, 2000, sd)

# ================================================================= 1 frame 0: the X has just been drawn
put(cut(marker(0.12, 1900, 1500, 1), 0.10), 0.0, -13, 0.1)
swish(0.12, -20, 0.28, 2600, 11, -0.2, 0.7)
put(hi(glint(6600, 0.08, 2)), 0.42, -24, -0.2)                                                        # ta-da
put(lo(creak(0.24, 6, 70, 150), 320), c["eyes"] - 0.02, -8, -0.1)                                    # his eyelids go up
put(hi(ratchet(0.2, 40, 80, 5, edges=True), 5200), c["eyes"], -16, -0.1)
for i in range(2):                                                                                      # tap, tap on the board: that X
    put(lo(chop(4 + i), 330), c["x_w"] + (0.0, 0.22, 0.50)[i], -9, 0.15)
    put(hi(key_click(20 + i), 5200), c["x_w"] + (0.0, 0.22, 0.50)[i], -16, 0.15)

# ================================================================= 2 the fog, the case, the red circle
for i in range(3):                                                                                      # he waves: bye, bye, bye
    put(hi(squeak(0.07, 5600 + 300 * (i % 2), 6900), 5200), c["five"] + 0.02 + 0.24 * i, -27, -0.4)
_w = whoosh(1.5, 260, 1500, 21, peak=0.75)
put(lo(_w) * 1.5 + hi(_w, 5200), c["whiteout"] - 0.25, -9, -0.2)                                      # the whiteout rolls in
_d = c["circle_on"] - c["draw"]
put(hi(marker(_d, 1700, 2600, 3), 5000) * 1.6, c["draw"], -12, -0.3)                                   # the marker goes round him
put(lo(thump(0.09, 380, 120, 0.03, 4), 320), c["circle_on"], -14, -0.3)
swish(c["circle_on"] + 0.16, -22, 0.26, 2200, 23, 0.4)

# ================================================================= 3 the stare: five true seconds, a tick each; the tension climbs
for i in range(5):
    t0 = c["count0"] + i
    put(hi(hi(key_click(40 + i), 5000), 5000) * 1.6, t0, -15 + 1.2 * i, 0.15)
    put(lo(kick(0.8), 220), t0, -14 + 1.0 * i)
    put(hi(key_click(50 + i), 5600), t0 + 0.5, -22 + 0.8 * i, 0.15)
_r = riser(1.35, 31, 180, 1500)
put(lo(_r, 330) * 1.3 + hi(_r, 5600), c["click"] - 1.36, -17)

# ================================================================= CLICK 1: the red circle is gone
put(switch(1), c["click"] - 0.018, -4.5)
put(cut(pizz(mtof(69), 0.2, 41), 0.12), c["goneq"] + 0.40, -22, 0.2)                                   # after "Gone?": a raised eyebrow
put(cut(pizz(mtof(75), 0.2, 42), 0.14), c["goneq"] + 0.53, -21, 0.2)

# ================================================================= 4 "LOOK at him": the arrow, the fog opens
put(hi(marker(0.34, 1800, 2700, 6), 5000) * 1.6, c["arrow"] + 0.04, -12, -0.1)
put(lo(thump(0.09, 360, 120, 0.03, 6), 320), c["arrow"] + 0.40, -14, -0.2)
_o = whoosh(0.8, 300, 5200, 33, peak=0.35)
put(lo(_o) * 1.4 + hi(_o, 5000), c["clear"] - 0.12, -12, -0.15)
for i, f in enumerate((5600, 6400, 7200, 8100)):
    put(glint(f, 0.14, 60 + i), c["clear"] + 0.10 + 0.07 * i, -24, -0.4 + 0.25 * i)

# ================================================================= 5 "He never left.": nothing at all... then the sneeze
for i in range(2):                                                                                      # the heap blinks: tink, tink
    put(cut(glass_tink(7 + i, 2600 + 300 * i, 0.08), 0.07), c["left"] + 0.30 + 0.12 * i, -16, 0.35)
_a = c["achoo"]
_ah = breath(0.24, 7) * 0.8
_v = yawn_voice(0.24, 300.0, 480.0, 5, 0.35)
put(fade(_ah[: int(0.24 * SR)] + 0.6 * _v[: int(0.24 * SR)] * np.linspace(0.1, 1, int(0.24 * SR)), 0.01, 0.01), _a - 0.25, -13, -0.2)   # ah... ah...
_sn = sneeze(9, 250.0)[int(0.13 * SR):]
put(np.tanh(1.8 * _sn) / np.tanh(1.8), _a, -7, -0.15)                                                   # ...CHOO
put(lo(kick(1.0), 260), _a, -10)
put(hi(splash(0.4, 5, 0.8), 3800), _a + 0.03, -15, 0.1)                                                 # the snow goes everywhere
put(lo(boing(0.5, 120), 320), _a + 0.05, -15, 0.2)
put(cut(squeak(0.18, 1700, 2900), 0.18), _a + 0.10, -17, 0.4)                                            # the raccoon's whole opinion
for i in range(3):
    put(lo(thump(0.06, 300, 120, 0.02, 70 + i), 300), _a + 0.26 + 0.07 * i, -19, (-0.3, 0.3, 0.1)[i])    # clods land

# ================================================================= 6 the eye, the sensor
for i in range(4):                                                                                       # tiptoe along the eyelid
    put(lo(bloop(230 + 24 * (i % 2), 150, 0.09), 330), SHOT["eye"] + 0.209 * (i + 1) - 0.02, -10, -0.4 + 0.25 * i)
    put(hi(key_click(80 + i), 5600), SHOT["eye"] + 0.209 * (i + 1), -19, -0.4 + 0.25 * i)
put(hi(marker(c["lights"] - c["motion"] - 0.07, 1700, 2600, 8), 5000) * 1.6, c["motion"] + 0.05, -13, 0.2)  # circle number two
put(lo(thump(0.09, 380, 120, 0.03, 9), 320), c["lights"] - 0.02, -14, 0.2)
put(hi(beep(5600, 0.07)), c["lights_end"] - 0.02, -24)

# ================================================================= 7 the washroom: everybody stops moving
for i in range(2):                                                                                       # a foot taps, and stops
    put(lo(chop(30 + i), 320), SHOT["stall"] + 0.04 + 0.10 * i, -10, 0.2)
put(hi(drip(3, 5600)), c["long"] + 0.20, -20, -0.4)                                                # drip
for i in range(6):                                                                                       # the lamp starts to give up
    put(hi(key_click(100 + i), 5600), c["long"] + 0.22 + 0.083 * i, -24, 0.1)

# ================================================================= CLICK 2: dark. A cricket, two blinks, two arms
_k = c["dark"]
put(switch(2), _k - 0.018, -5)
sfx.add(pan_st(cut(cricket(3, 3, 4700), 0.14), 0.5), _k + 0.20, db(-21))
for i, dt in enumerate((0.28, 0.46)):
    put(cut(glass_tink(17 + i, 3000, 0.06), 0.06), _k + dt, -25, -0.45)                                    # blink, blink
_wv = c["wave"]
for i in range(4):                                                                                        # arms over the door
    put(cut(whoosh(0.13, 400, 1500 + 200 * (i % 2), 130 + i), 0.12), _wv + 0.02 + 0.142 * i, -20, -0.2 + 0.4 * (i % 2))
put(filt(gibber(0.16, 12, 210.0, False), "lowpass", 1500), _wv + 0.12, -15, 0.25)                          # "hel-lo?" from behind a door
put(filt(gibber(0.22, 13, 270.0, False), "lowpass", 1700), _wv + 0.29, -14, 0.25)

# ================================================================= 8 the torch, and what it shows you
put(hi(switch(3), 3600), SHOT["torch"] + 0.085, -13)
swish(SHOT["torch"] + 0.46, -13, 0.30, 2600, 141, 0.1, 0.7)
_g = whoosh(0.34, 300, 5200, 143, peak=0.8)
put(cut(lo(_g) + hi(_g, 5000), 0.30, 0.01), SHOT["tree"] - 0.31, -14)
_B = c["blood"]                                                                                            # the biggest hit: a heart, yours
_H = np.zeros(int(0.7 * SR))
for _q, _gq in ((kick(1.0), 1.0), (thump(0.2, 240, 60, 0.06, 29), 0.9), (bloop(130, 42, 0.5), 0.6)):
    _q = np.asarray(_q)[: len(_H)]
    _H[: len(_q)] += _gq * _q / (np.abs(_q).max() + 1e-9)
put(lo(np.tanh(2.0 * _H) / np.tanh(2.0), 330), _B - 0.03, -5)
put(hi(cymbal(54, 0.7).mean(0), 5400), _B - 0.02, -20)
_n = int(0.5 * SR)
put(lo(glide(70, 230, 0.5, 1.2) * np.linspace(0.2, 1, _n), 320), _B, -17, 0.2)                              # they spread from the root
put(ratchet(0.5, 46, 120, 17, edges=True), _B, -22, 0.2)
BEATS = [c["vessels"] + 0.30, c["eyes3"], c["spread"] - 0.02, c["over"] + 0.06, c["view_b"], c["right"] + 0.02]
for i, b in enumerate(BEATS):                                                                                # lub-dub, on every swell of the picture
    for dt, g in ((0.0, -9), (0.20, -13)):
        put(lo(kick(1.0), 210), b + 0.03 + dt, g + min(i, 4) * 0.5)
        put(lo(thump(0.10, 480, 170, 0.030, 120 + i), 400), b + 0.03 + dt, g - 8 + min(i, 4) * 0.5)        # its top, for a phone's speaker
for i in range(6):                                                                                           # the cloth: squeak, squeak; it won't come off
    put(hi(squeak(0.08, 5400, 6900), 5200), c["ineyes"] + 0.03 + 0.1496 * i, -23, -0.35)
for i, t0 in enumerate((SHOT["over"], c["view_a"], c["view_b"])):                                            # three views
    put(hi(shutter(), 5000), t0 - 0.01, -19, (-0.2, 0.2, 0.0)[i])
put(lo(thump(0.10, 420, 120, 0.03, 18), 320), SHOT["now"] + 0.02, -15, 0.2)                                    # the phone
put(hi(glint(6400, 0.10, 88)), SHOT["now"] + 0.03, -24, 0.1)

# ================================================================= CLICK 3: gone
put(switch(5), c["click3"] - 0.018, -4.5)

# ================================================================= 9 "You blinked.": two taps on your screen. "Start over.": the X
for i, dt in enumerate((0.04, 0.56)):
    put(lo(thump(0.08, 420, 150, 0.02, 93 + i), 340), c["blinked"] + dt, -7, 0.2)
    put(hi(glass_tink(94 + i, 3400, 0.10), 5000), c["blinked"] + dt, -12, 0.2)
put(hi(marker(0.26, 1500, 2300, 14), 5000) * 1.6, c["stroke1"], -10, 0.05)
put(lo(thump(0.05, 300, 120, 0.02, 95), 300), c["stroke1"], -16, 0.05)
_s2 = c["stroke2"] + 0.10
put(hi(marker(0.50, 1500, 2500, 15), 5000) * 1.6, _s2, -11, 0.1)
_m = marker(0.50, 1500, 2500, 15)
_i = int((c["over2_end"] + 0.01 - _s2) * SR)
if 0 < _i < len(_m) - 400:
    put(fade(np.array(_m[_i:]), 0.008, 0.02), _s2 + _i / SR, -19, 0.1)                                        # the end of the stroke, in the clear
put(lo(thump(0.06, 340, 130, 0.02, 96), 300), _s2, -15, 0.1)

# ================================================================= score: twelve whole bars, so bar 1 comes round with frame 0
BPM, BEAT, BARS = fit_loop(DUR)
BAR = 4 * BEAT
print(f"score: {BARS} bars at {BPM:.1f} BPM (bar {BAR:.3f} s), {BARS} x 4 x {BEAT:.4f} = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f}")
b = [i * BAR for i in range(BARS + 1)]
SLY = [(0, 69), (0.75, 72), (1.5, 71), (2, 68), (2.75, 69), (3.5, 64)]                                          # the raccoon's tune
piz = lambda m, d, s: pizz(mtof(m), 0.3, s)
groove(mus, b[0], b[2], BPM, ["Am", "E"], gain=-5, seed=10)
riff(mus, SLY, BEAT, b[0], b[2], every=4, inst=piz, gain=-16, octave=-25)
drone(mus, b[2] + 0.02, c["click"], [33, 45, 52], 420, -19, 5, 0.6)                                                # the stare: one low chord...
drone(mus, c["click"] - 2.6, c["click"], [45, 51, 57], 700, -25, 6, 2.0)                                          # ...that turns sour
_rv = bar_at(c["clear"], BEAT)                                                                                     # the reveal falls on a bar line
assert abs(_rv - c["clear"]) < 0.2, (_rv, c["clear"])
for i, m in enumerate((53, 60, 65, 69, 72, 77, 81)):                                                                  # F major, spread upward: there he is
    mus.add(pan_st(marimba(mtof(m), 1.0, 20 + i) + 0.5 * music_box(mtof(m + 12), 1.0, i)[: int(1.0 * SR)], -0.4 + 0.13 * i), _rv + 0.045 * i, db(-17.5 if i < 4 else -15.5))
mus.add(pan_st(pad([mtof(x) for x in (53, 60, 65, 69)], 1.1, 0.05, 1800, 7), 0), _rv, db(-20))
groove(mus, b[6], b[8], BPM, ["C", "G"], gain=-5, seed=12, cutoff=1100, sixteen=True)
shaker(mus, b[6] + BAR / 2, b[8], BEAT)
drone(mus, SHOT["torch"] + 0.08, SHOT["tree"] - 0.06, [40, 47, 53], 520, -19, 8, 0.25)                                # a torch under a chin
groove(mus, b[9], c["click3"] + 0.2, BPM, ["F", "C"], gain=-4.5, seed=13, cutoff=1700, kick_on=False)                  # wonder; the heart keeps the beat
drone(mus, c["blood"], b[9] + 0.1, [41, 48, 53, 57], 900, -20, 9, 0.15)
riff(mus, [(0, 77), (1, 81), (2, 84), (3, 81)], BEAT, b[9], c["click3"], every=4, inst=lambda m, d, s: music_box(mtof(m), 0.6, s), gain=-20, octave=None)
riff(mus, [(2, 68), (2.75, 69), (3.5, 64)], BEAT, b[11], DUR - 0.1, every=8, inst=piz, gain=-15, octave=-25)               # the tune's second half leads back into bar 1
mus.add(kick(), b[11] + 2 * BEAT, db(-18))
_stops = [
    (0.0, 0.22),                                             # "Keep" alone
    (c["x_w"] + 0.30, c["five"] + 0.22),                     # tap, tap... and a breath before the clock: "In five seconds"
    (c["count0"] - 0.02, b[2] + 0.02),                       # the first tick, alone
    (c["click"], _rv - 0.01),                                # CLICK: two seconds of nothing; "Gone? Now LOOK"
    (SHOT["never"] - 0.02, c["youreyes"] + 0.02),            # "He never left.", the sneeze
    (c["dark"], SHOT["torch"] + 0.08),                       # CLICK: the dark
    (SHOT["tree"] - 0.06, c["blood"] - 0.005),               # full silence before the heart
    (c["click3"], b[11] + 1.98 * BEAT),                      # CLICK: gone. "You blinked."
]
silence(mus, _stops)
mus.add(pan_st(lo(pizz(mtof(45), 0.45, 9), 260) * 1.3, 0.0), 0.0, db(-15))                                                 # bar 1 lands on frame 0, so the loop has no seam
print("dead stops:", ", ".join(f"{x:.2f}-{y:.2f}" for x, y in _stops))

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -15.0}, duck={"music": 0.74})
