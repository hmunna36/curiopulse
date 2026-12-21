"""Can You Sign Your Name BACKWARDS First Try? Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
Every effect goes through fx(): whole in the pauses, only its edges (under 260 Hz, above 5.2 kHz) while she speaks.
The score: 14 bars at 114.8 BPM fill the Short exactly, so bar 1 comes round on frame 0. The signature is a TUNE of six
notes: his right hand plucks it (pizzicato, right ear), his left hand plays the same six notes BACKWARDS (music box, left
ear); written HUGE it is a tuba; when the two names match they play together; the big toe plays it on a wobbly bassoon.
"""
import json
import os
import sys

import numpy as np

import sfxlib as L
from sfxkit import *  # noqa: F401,F403  (atoms, groove/drone/crash/bwomp/silence, span/gate, Bus, db, pan_st...)
from mixlib import master

WORK = sys.argv[1]
TL = json.load(open(os.path.join(WORK, "timeline.json")))
C = c = TL["cues"]
SHOT = {s["id"]: s["start"] for s in TL["shots"]}
END = {s["id"]: s["end"] for s in TL["shots"]}
DUR = TL["duration"]
N = int(round(DUR * SR))
L.set_length(N)
tt = ar(N)
sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()   # bed = SFX that duck harder under the voice
words = [(w["start"], w["end"]) for w in TL["words"]]
PAUSE = pause_mask(TL["words"], N, lead=0.035, tail=0.045, ramp=0.03)


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def low(y, f=260.0):
    return filt(y, "lowpass", f)


def high(y, f=5200.0):
    return filt(y, "highpass", f)


def fx(y, t, gain, pan=0.0, bus=None, lowk=1.0, highk=1.0, force=0.0):
    """a sound that steps round the words: whole where nobody speaks, only its edges where she does.
    force = seconds from its start that stay whole whatever she says (a hit in the dip before a plosive, the boop)"""
    y = np.asarray(y, float)
    i = int(round(t * SR))
    if i < 0:
        y, i = y[-i:], 0
    y = y[:max(0, N - i)]
    if not len(y):
        return
    m = PAUSE[i:i + len(y)].copy()
    if force:
        f, r = int(force * SR), int(0.02 * SR)
        m[:f] = 1
        q = min(r, max(0, len(m) - f))
        m[f:f + q] = np.maximum(m[f:f + q], np.linspace(1, 0, r)[:q])
    e = lowk * low(y) + highk * high(y)
    (bus or sfx).add(pan_st(fade(y * m + e * (1 - m), 0.001, 0.004), pan), i / SR, db(gain))


def clip_fat(y, k=3.0):
    """a short transient made heavier at the same peak (sound.md: a peak-normalised bus cannot be made louder by gain)"""
    return np.tanh(k * norm(y)) / np.tanh(k)


def layered_hit(t, gain=0.0, force=0.0):
    """the hitstop's hit (sound.md, "Hitstops"): transient, body, tail; it steps round the words like everything else"""
    fx(filt(snap(51), "highpass", 1800), t, -19 + gain, force=force)
    fx(clip_fat(filt(filt(kick(1.0), "highpass", 60), "lowpass", 950)), t + 0.004, -12 + gain, force=force)
    sfx.add(high(cymbal(52, 0.4), 5200), t + 0.01, db(-30 + gain))


def cut(t, pan=0.0, big=False, seed=0):
    d = 0.26 if big else 0.17
    fx(whoosh(d, 350, 2800 if big else 2100, 20 + seed, 0.8), t - d * 0.8, -18 if big else -27, pan)


def rubs(t0, t1, step, gain, seed, both=True, shake=0.0, f=(720.0, 1180.0)):
    """fingers writing on wet glass: a squeak for every stroke; with both hands the right ear climbs while the left one falls"""
    k, t = 0, t0
    while t < t1 - 0.04:
        d = min(step * 0.92, t1 - t)
        a, b = (f if k % 2 == 0 else f[::-1])
        w = 1 + 0.12 * np.sin(k * 2.4)
        fx(glass_rub(d, seed + k, a * w, b * w, shake), t, gain, 0.6 if both else -0.1)
        if both:
            fx(glass_rub(d, seed + 50 + k, b * w, a * w, shake), t + 0.008, gain, -0.6)
        k, t = k + 1, t + step


def box(m, d=0.5, s=0):
    return music_box(L.mtof(m), d, s)


# ================================================================= ambience: the snowy yard (wind), the warm room (a fire), the lab (the scanner)
YARD = [(0, SHOT["answer"]), (SHOT["brain"], SHOT["toe"]), (SHOT["buttonb"], DUR)]
ROOM = [(SHOT["answer"], SHOT["brain"]), (SHOT["button"], SHOT["buttonb"])]
LAB = [(SHOT["toe"], SHOT["button"])]
wf = max(1, round(0.2 * DUR)) / DUR
amb.x += pan_st(norm(filt(pink(N, 3), "lowpass", 340)) * (0.55 + 0.45 * np.sin(np.pi * wf * tt) ** 2), -0.2) * 0.26 * gate(N, YARD, 0.05)
amb.x += pan_st(norm(filt(brown(N, 4), "lowpass", 170)), 0.2) * 0.20 * gate(N, ROOM, 0.05)
rng = np.random.default_rng(12)
for a, b in ROOM:                                                                        # the fire ticks (above the speech band)
    t = a + 0.1
    while t < b - 0.05:
        amb.add(pan_st(high(pen_tick(int(t * 977))), 0.4 * rng.uniform(-1, 1)), t, db(-33 + 5 * rng.random()))
        t += rng.uniform(0.07, 0.24)
amb.x += pan_st(mri_knock(DUR, 7.65, 5, edges=True), 0.0) * 0.30 * gate(N, [(SHOT["toe"], c["hush4"] - 0.02)], 0.03)
amb.x += pan_st(norm(filt(filt(pink(N, 6), "highpass", 70), "lowpass", 210)), 0.0) * 0.22 * gate(N, LAB, 0.05)

# ================================================================= 1. the hook: two fingers, one mirror
rubs(0.0, c["h1"], 0.31, -19, 1)
cut(SHOT["hookb"], 0.0, seed=1)
for k, p in ((0, 0.6), (1, -0.6)):
    fx(glint(5600 + 500 * k, 0.12, 10 + k), c["h1"] + 0.02 * k, -21, p)
for k, (m, p) in enumerate(((84, 0.5), (84, -0.5), (91, 0.5), (91, -0.5))):              # done: ta-daa, in both ears
    fx(ding(m, 0.24, 12 + k), c["once_end"] + 0.05 + 0.12 * (k // 2), -20, p)

# ================================================================= 2. the answer: one of them lights up. BACKWARDS
cut(SHOT["answer"], 0.3, seed=5)
fx(zap(0.3, 14, 110.0), c["glowL"], -24, -0.4)                                           # neon catches
fx(glint(6100, 0.12, 15), c["left"] + 0.12, -22, -0.4)                                   # LEFT
fx(clip_fat(thump(0.55, 150, 52, 0.16, 16), 1.6), SHOT["back"] + 0.002, -14, 0.0)         # out of the silence: the hit, then the word
layered_hit(SHOT["back"] + 0.004, -3.0)
sfx.add(high(cymbal(17, 0.5), 5200), c["sting1"], db(-29))
fx(whoosh(0.36, 700, 5200, 18, 0.7)[::-1], c["sting1"] + 0.05, -16, -0.3)                # the arrow, right to left
cut(SHOT["snow"], 0.2, seed=19)
for k, m in enumerate((72, 79, 81, 76)):                                                 # the tune, backwards, in the pause
    fx(fade(box(m + 12, 0.30, 20 + k)[:int(0.15 * SR)], 0.001, 0.05), c["back_end"] + 0.03 + 0.075 * k, -17, -0.35)

# ================================================================= 3. the snowman can read it. The hand alone can't write
fx(jingle(0.45, 24, 22), c["nod"], -22, 0.4)                                             # HI, RAY! (it stands on the right now)
fx(whoosh(0.20, 260, 1900, 26, 0.7), c["that"] - 0.13, -17, -0.5)                         # "that hand" comes up, on the left
cut(SHOT["cant"], 0.2, seed=25)
rubs(SHOT["cant"] + 0.02, c["w1"], 0.135, -16, 30, both=False, shake=1.0, f=(620.0, 1500.0))
fx(glass_rub(0.30, 60, 1500, 420, 0.4), c["write_end"] + 0.05, -9, -0.2)                # it slides off
fx(clip_fat(drip(61, 1300), 1.6), c["write_end"] + 0.40, -17, 0.1)                       # plip

# ================================================================= 4. HUGE
cut(SHOT["huge"], -0.2, seed=62)
for k, (a0, d, g) in enumerate(((0.005, 0.22, -17), (0.33, 0.16, -20), (0.655, 0.17, -14), (0.84, 0.14, -13))):    # the wind-up: whoop ... whoop, whoop
    fx(whoosh(d, 300 + 90 * k, 1700 + 500 * k, 63 + k, 0.55), c["now_end"] + a0 if k == 0 else c["now"] + a0, g, 0.3 - 0.2 * k)
fx(gulp(64), c["go"] + 0.36, -13, 0.4)                                                   # the cactus sees it coming
for k, d in enumerate((0.0, 0.20, 0.38, 0.56, 0.72)):                                    # whole-arm strokes: only air under the word
    fx(whoosh(0.24, 120, 900, 65 + k, 0.8), c["g0"] + d, -13, -0.5 + 0.25 * k)
fx(thump(0.14, 240, 110, 0.04, 71), c["crash"], -12, 0.4)                                # the pot is hit ...
fx(pot_smash(72), c["smash"], -8, 0.35)                                                  # ... SMASH
fx(fade(boing(0.42, 210), 0.002, 0.12), c["smash"] + 0.09, -14, 0.3)                      # ... and the cactus bounces back up
for k, d in enumerate((0.34, 0.45)):                                                     # the snowman's arms land in the snow: pff, pff
    fx(clip_fat(filt(filt(white(int(0.09 * SR), 73 + k), "lowpass", 1500), "highpass", 160) * expdecay(int(0.09 * SR), 0.022), 1.6), c["smash"] + d, -15, -0.3 + 0.6 * k)

# ================================================================= 5. different muscles... SAME signature
rubs(c["s0"] + 0.10, c["s1"], 0.155, -17, 200, both=False, f=(1250.0, 1900.0))           # the fingers write the little one: small quick squeaks
fx(glint(5900, 0.12, 75), c["tagS"], -21, 0.3)
fx(slide(98, 65, 0.3, 0.03, 250, 5), c["tagB"], -17, -0.2)
fx(whoosh(c["match"] - c["fly"] + 0.05, 600, 4200, 79, 0.55), c["fly"] - 0.02, -13, 0.25)   # it lifts off and flies to the big one
fx(ding(96, 0.5, 76), c["match"], -17, 0.0, force=0.07)
layered_hit(c["match"], -4.0)
for k, m in enumerate((88, 91, 96)):                                                     # correct!
    fx(fade(ding(m, 0.17, 77 + k)[:int(0.16 * SR)], 0.001, 0.07), c["sig_end"] + 0.015 + 0.065 * k, -17, 0.25 * (k - 1))

# ================================================================= 6. the fist opens: a moth
fx(whoosh(0.34, 500, 3400, 84, 0.6)[::-1], SHOT["hand"] + 0.02, -17, 0.0)                 # the name is sucked into his palm ...
fx(clip_fat(thump(0.14, 230, 95, 0.04, 85), 1.6), c["grab"] + 0.01, -13, 0.0)             # ... and the fist closes on it
fx(high(snap(86)), c["grab"] + 0.01, -19, 0.0)
fx(slide(70, 92, c["open"] - c["grab"] - 0.03, 0.02, 200, 5), c["grab"] + 0.02, -21)     # it glows in there
for k in range(4):
    fx(glint(5400 + 420 * ((k * 5) % 7), 0.1, 80 + k), c["grab"] + 0.05 + 0.10 * k, -25, -0.3 + 0.18 * k)
fx(clip_fat(cork_pop(86, 520.0), 2.0), c["open"] - 0.018, -11, 0.0, force=0.065)         # pop
fx(filt(white(int(0.3 * SR), 87), "highpass", 5600) * expdecay(int(0.3 * SR), 0.08), c["open"] + 0.02, -26)
fx(flutter(c["hush3"] - c["moth"] + 0.10, 88), c["moth"] - 0.02, -15, -0.2)
fx(flutter(0.22, 89), c["hand_end"] + 0.005, -9, -0.5)              # it was a moth

# ================================================================= 7. the payoff: tok, tok... BRAIN
for k, d in enumerate((-0.06, 0.25)):                                                    # he knocks on his own head
    fx(clip_fat(filt(chop(90 + k), "lowpass", 2600), 1.8), c["in3"] + d, -10, 0.3, force=0.055)
    fx(high(snap(190 + k)), c["in3"] + d, -15, 0.3)                                      # its click, above the speech band: it reads through the words
fx(riser(c["brain"] - 0.10 - c["rollup"], 92, 120, 900), c["rollup"], -17)               # it rises, and stops
fx(clip_fat(cork_pop(93, 420.0), 2.0), c["brain"], -12, 0.0, force=0.09)                 # the lid
layered_hit(c["sting2"], 5.0, force=0.075)                                               # the biggest hit
bed.add(pan_st(low(thump(0.8, 118, 40, 0.24, 94), 200), 0.0), c["sting2"], db(-6))
sfx.add(high(cymbal(95, 1.0), 5200), c["sting2"], db(-24))
fx(zap(0.4, 96, 120.0), c["brain"] + 0.10, -22, 0.0)                                     # the name burns in
for k in range(9):                                                                       # it runs down both arms
    for p in (-0.6, 0.6):
        fx(high(steel_pan(76 + 2 * k, 0.16, 97 + k), 2600), c["run0"] + (c["run1"] - c["run0"]) * k / 8, -24, p * k / 8)
for k, (m, p) in enumerate(((91, -0.6), (96, 0.6))):                                     # ... and out at the fingertips: ting, ting
    fx(ding(m, 0.34, 110 + k), c["run1"] + 0.02 + 0.09 * k, -16, p)

# ================================================================= 8. the scanner: his big toe signs
cut(SHOT["toe"], 0.0, big=True, seed=112)
fx(boing(0.4, 170.0, 113), c["toe_up"], -17, -0.3)                                       # up it comes
k, t = 0, c["t0"]
while t < c["t1"]:                                                                       # squeaky strokes, only their air under the words
    d = 0.17 + 0.05 * np.sin(k * 1.9)
    fx(glass_rub(d, 120 + k, *((420, 640) if k % 2 else (640, 420)), 0.6), t, -18, -0.2)
    k, t = k + 1, t + d + 0.02
cut(SHOT["toeb"], 0.2, seed=150)
for k, d in enumerate((0.10, 0.20)):                                                     # in the silence the toes wiggle: eek, eek
    fx(squeak(0.07, 1150 + 260 * k, 1500 + 260 * k), c["hush4"] + d, -15, 0.0)

# ================================================================= 9. the HAND areas light up; the carrot falls off
cut(SHOT["lit"], -0.2, seed=152)
for k in range(5):
    fx(beep(5600 + 500 * (k % 3), 0.05), SHOT["lit"] + 0.08 + 0.13 * k, -29, 0.5)
fx(ding(93, 0.6, 153), c["scan"] - 0.045, -14, 0.1, force=0.075)                         # ping: there it is
fx(slide(80, 124, 0.9, 0.02, 230, 6), c["scan"], -16)                                    # it warms up
fx(clip_fat(lock_snap(154), 2.0), c["flood"] - 0.05, -9, 0.0, force=0.065)               # clunk: the whole room is lit
fx(clip_fat(thump(0.5, 130, 50, 0.16, 155), 1.6), c["flood"], -10)
for k in range(10):
    fx(glint(5300 + 330 * ((k * 3) % 8), 0.12, 156 + k), c["flood"] + 0.03 + 0.06 * k, -23, -0.5 + 0.11 * k)
fx(slide_whistle(0.25, 1900, 620), c["up_end"] + 0.02, -17, 0.0)                         # the carrot goes ...
fx(fade(clip_fat(bonk(), 1.6)[:int(0.14 * SR)], 0.001, 0.05), c["up_end"] + 0.25, -13, 0.1)   # ... bonk (short: its room dies before "Now")

# ================================================================= 10. the button: with your NOSE. Boop
cut(SHOT["button"], -0.1, big=True, seed=170)
fx(clip_fat(squelch(0.16, 171), 2.0), c["sign3"] + 0.015, -10, 0.1, force=0.11)         # squish, under the s of "sign"
k, t = 0, c["n0"]
while t < c["n1"]:
    d = 0.20 + 0.05 * np.sin(k * 2.3)
    fx(glass_rub(d, 172 + k, *((380, 700) if k % 2 else (700, 380)), 0.3), t, -12, -0.45 + 0.19 * k, highk=1.5)
    k, t = k + 1, t + d + 0.015
fx(whoosh(0.20, 1900, 420, 194, 0.7), c["duck"] - 0.02, -16, 0.15)                       # he ducks: the whole name
for k in range(3):
    fx(glint(5600 + 500 * k, 0.12, 195 + k), c["duck"] + 0.12 + 0.05 * k, -22, -0.3 + 0.2 * k)
fx(clip_fat(squelch(0.12, 192), 2.0), c["snout"] - 0.02, -12, 0.0, force=0.05)            # there it is, flat on the glass
fx(whoosh(0.26, 350, 2300, 193, 0.7), c["boop"] - 0.29, -15, -0.6)                       # the carrot comes in
fx(clip_fat(boop(0.13, 190), 1.4), c["boop"], -8, 0.0, force=0.12)                       # boop
fx(thump(0.12, 200, 90, 0.04, 191), c["boop"], -13)
rubs(DUR - 0.62, DUR, 0.31, -12, 1 + 6)                                                  # ... and both hands are writing again

# ================================================================= the score: 14 bars, stopping dead
BPM, BEAT, BARS = fit_loop(DUR, 100, 128, want=114.8, bars=14)
print(f"loop score: {BARS} bars at {BPM:.2f} BPM (beat {BEAT:.4f} s; {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s)")
BAR = 4 * BEAT
PZ = lambda m, d, s: pizz(L.mtof(m), d, s)
MB = lambda m, d, s: music_box(L.mtof(m), d, s)
TUBA = lambda m, d, s: slide(L.mtof(m), L.mtof(m) * 0.985, 0.30, 0.01, 260, 6)
TOE = lambda m, d, s: slide(L.mtof(m) * 0.97, L.mtof(m), 0.24, 0.05, 300, 7)
SIG = [(0, 72), (0.5, 79), (1, 76), (1.5, 81), (2, 79), (3, 72)]                         # the signature ...
GIS = [(0, 72), (1, 79), (1.5, 81), (2, 76), (2.5, 79), (3, 72)]                         # ... and the same six notes backwards


def up(notes, k):
    return [(q, m + k) for q, m in notes]


def section(bar0, bar1, chords, on, gain, fn=None, **kw):
    """a section on the grid (bars bar0..bar1), heard only inside `on` = (t0, t1)"""
    b = Bus()
    t0, t1 = bar0 * BAR, min(DUR - 1e-3, bar1 * BAR)
    if chords:
        groove(b, t0, t1, BPM, chords, gain=gain, **kw)
    if fn:
        fn(b, t0, t1)
    mus.x += b.x * gate(N, [on], 0.012)


def two_hands(b, a, z):
    """the tune in the right ear, its mirror image in the left, at once"""
    r, l = Bus(), Bus()
    riff(r, SIG, BEAT, a, z, every=4, inst=PZ, gain=-19, octave=None, width=0.0)
    riff(l, up(GIS, 12), BEAT, a, z, every=4, inst=MB, gain=-25, octave=None, width=0.0)
    b.x[0] += 0.45 * r.x[0] + 1.15 * l.x[0]
    b.x[1] += 1.15 * r.x[1] + 0.45 * l.x[1]
    shaker(b, a, z, BEAT, gain=-34)


# the hook: both hands
section(0, 2, ["C", "Am"], (0, c["once_end"] + 0.02), -14.0, two_hands, seed=70, kick_on=False, snaps=True, arp=False, cutoff=1300)
# the left one alone: the tune backwards, thin
section(1, 3, ["Am", "E"], (c["left"] - 0.01, c["it_end"] - 0.02), -14.0, lambda b, a, z: riff(b, up(GIS, 12), BEAT, a, z, every=4, inst=MB, gain=-22, octave=None), seed=71, kick_on=False, snaps=False, arp=False, bass=False, cutoff=900)
# the snowman reads it; the scrawl: on tiptoe
section(3, 5, ["F", "G"], (c["thand"] - 0.02, c["write_end"] - 0.01), -11.0, lambda b, a, z: riff(b, up(GIS, 12), BEAT, a, z, every=4, inst=MB, gain=-23, octave=None), seed=72, kick_on=False, snaps=True, arp=False, padv=False, cutoff=1000)
# HUGE: the tune on a tuba
section(4, 6, None, (c["go"], c["huge_end"] + 0.01), 0, lambda b, a, z: (riff(b, up(SIG, -36), BEAT, a, z, every=4, inst=TUBA, gain=-12, octave=None, width=0.1),
        [b.add(kick(1.0), a + k * BEAT, db(-15)) for k in range(8)]))
# two muscles: the little one and the big one take turns
section(5, 7, ["C", "Am"], (c["muscles"] - 0.03, c["muscles_end"] - 0.02), -15.0, lambda b, a, z: (riff(b, up(SIG, 12), BEAT, a, z, every=4, inst=PZ, gain=-21, octave=None), riff(b, up(SIG, -36), BEAT, a, z, every=4, inst=TUBA, gain=-15, octave=None, width=0.1)),
        seed=73, kick_on=False, snaps=False, arp=False, cutoff=1000)
# SAME: together


def together(b, a, z):
    riff(b, SIG, BEAT, a, z, every=4, inst=PZ, gain=-19, octave=None)
    riff(b, up(SIG, 12), BEAT, a, z, every=4, inst=MB, gain=-23, octave=None)
    riff(b, up(SIG, -36), BEAT, a, z, every=4, inst=TUBA, gain=-16, octave=None, width=0.1)
    claps(b, a, z, BEAT, gain=-27)
    shaker(b, a, z, BEAT, gain=-33)


section(6, 8, ["C", "G"], (c["sig"] - 0.02, c["sig_end"] + 0.13), -15.0, together, seed=74, kick_on=True, snaps=True, cutoff=1500)
# the fist: a low chord and one slow music box
section(7, 9, None, (c["sig2"], c["hand_end"] + 0.005), 0, lambda b, a, z: (drone(b, a, z, [45, 52, 57], cutoff=420, gain=-20, seed=75), riff(b, [(0, 81), (1.5, 76), (3, 74)], BEAT, a, z, every=4, inst=MB, gain=-25, octave=None)))
# BRAIN: everything
section(8, 10, ["C", "F"], (c["sting2"] + 0.12, SHOT["toe"] - 0.02), -15.5, together, seed=76, kick_on=True, snaps=True, sixteen=True, cutoff=1700)


# the lab: the scanner's knock is the beat, the toe has the tune
def lab(b, a, z):
    riff(b, up(SIG, -24), BEAT, a, z, every=4, inst=TOE, gain=-11, octave=None, width=0.1)
    k = 0
    while a + k * BEAT / 2 < z - 0.02:
        b.add(pan_st(hat(k), 0.3 * (-1) ** k), a + k * BEAT / 2, db(-29))
        k += 1


section(9, 11, ["Dm", "G"], (c["had"] - 0.03, c["toe_end"] - 0.01), -13.0, lab, seed=77, kick_on=True, snaps=False, arp=False, padv=False, cutoff=900)
# it lights up: rising, then wide open


def rising(b, a, z):
    t, k = a, 0
    notes = [77, 81, 84, 88, 79, 83, 86, 91]
    while t < z - 0.02:
        b.add(high(steel_pan(notes[k % 8], 0.2, k), 900), t, db(-23 + 5 * min(1, (t - a) / (z - a) * 1.5)), pan=0.4 * (-1) ** k)
        t, k = t + BEAT / 2, k + 1


section(11, 13, ["F", "G"], (c["brains"] - 0.02, c["up_end"] + 0.005), -8.0, rising, seed=78, kick_on=True, snaps=True, arp=False, cutoff=1500)
# the button: the hook's two hands again; bar 14 leads back into bar 1
section(12, 14, ["F", "G"], (c["sign3"] - 0.01, DUR), -12.5, two_hands, seed=79, kick_on=False, snaps=True, arp=False, cutoff=1300)
for k, m in enumerate((67, 71)):
    mus.add(pizz(L.mtof(m), 0.2, 98 + k), DUR - BEAT + k * BEAT / 2, db(-22), pan=0.1)
# the dead stops (direction.md rule 16): before BACKWARDS and through it; WRITE?!; the smash; before SAME; the full silence
# before the payoff; the finished toe; the carrot; before NOSE and the boop
STOPS = [(c["it_end"] - 0.02, c["thand"] - 0.02), (c["write_end"] - 0.01, c["go"]), (c["huge_end"] + 0.01, c["muscles"] - 0.03),
         (c["muscles_end"] - 0.02, c["sig"] - 0.02), (c["hand_end"] + 0.005, c["sting2"] + 0.12), (c["toe_end"] - 0.01, c["brains"] - 0.02),
         (c["up_end"] + 0.005, c["sign3"] - 0.01), (c["your3"] - 0.06, c["boop"] + 0.16)]
silence(mus, STOPS)
print("dead stops:", ", ".join(f"{a:.2f}-{b:.2f} ({b - a:.2f})" for a, b in STOPS))
# the breath before BACKWARDS, the held breath before BRAIN (twice): nothing at all, not even the wind
quiet = gate(N, [(c["hush1"] + 0.02, SHOT["back"] - 0.008), (c["hand_end"] + 0.225, c["its"] - 0.02), (c["brain"] - 0.09, c["brain"] - 0.004)], 0.02)
for b in (amb, bed, sfx, mus):
    b.x *= 1 - 0.98 * quiet

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -10.5, "sfx": -6.5}, duck={"music": 0.72})
