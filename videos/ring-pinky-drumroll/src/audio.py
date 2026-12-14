"""Can Your RING and Pinky Do a Drumroll? 🥁 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
The taps come from make_timeline.py's lists (cues["taps"], cues["keys"]): every fingertip that lands in the picture
knocks on the table (or plays its key) on the same frame. Built on two-beats' audio.py (the camp at dusk, the kettle).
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
words = [(w["start"], w["end"]) for w in TL["words"]]


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def low(y, f=300.0):
    return filt(y, "lowpass", f)


def high(y, f=5200.0):
    return filt(y, "highpass", f)


def in_word(t, pre=0.03, post=0.05):
    return any(a - pre <= t <= b + post for a, b in words)


def next_word(t):
    nxt = [a for a, b in words if a > t]
    return min(nxt) if nxt else DUR


def knock(seed, f0, dull=0.0, dur=0.16):
    """a fingertip on a wooden table through a cloth: a soft low thud, the wood's short knock, a faint nail tick"""
    n = int(dur * SR)
    t = ar(n)
    body = np.sin(2 * np.pi * f0 * t + 0.3 * seed) * np.exp(-t / (0.035 * (1 + dull)))
    body += 0.45 * np.sin(2 * np.pi * f0 * 2.7 * t) * np.exp(-t / 0.014)
    th = np.zeros(n)
    tk = thump(0.08, 210, 90, 0.02, seed)
    th[:len(tk)] += tk[:n]
    tick = filt(filt(white(n, seed + 3), "highpass", 2500), "lowpass", 7500) * expdecay(n, 0.004) * (1 - 0.7 * dull)
    return fade(norm(0.9 * norm(body) + 0.6 * norm(th) + 0.35 * norm(tick)), 0.0004, 0.03)


def tap(t, finger, gain=0.0, seed=0):
    """a tap on the table: index and middle crisp and light, ring and pinky duller (the clumsy pair); on a word only the
    low thud (under 300 Hz) and the tick (over 5.2 kHz) stay, so the narrator keeps the speech band"""
    f0 = {"I": 240.0, "M": 215.0, "R": 175.0, "L": 160.0, "lI": 235.0, "lM": 210.0}[finger]
    dull = 0.6 if finger in ("R", "L") else 0.0
    pan = {"I": -0.15, "M": -0.05, "R": 0.08, "L": 0.18, "lI": 0.25, "lM": 0.3}[finger]
    k = knock(seed, f0, dull)
    if in_word(t):
        y = norm(low(low(k, 280), 280)) * 1.0 + norm(high(k, 5200)) * 0.5
        sfx.add(pan_st(fade(y, 0.0005, 0.02), pan), t, db(-15 + gain))
    else:
        sfx.add(pan_st(k, pan), t, db(-13.5 + gain))


def key_note(t, m, gain=0.0, seed=0):
    """a roll-up piano's key: a small bright piano note (on a word: thinner and quieter, out of the narrator's way)"""
    p = piano(L.mtof(m), 0.32, seed, 1.2)
    if in_word(t):
        y = norm(high(p, 2600)) * 0.7 + norm(low(p, 300)) * 0.3
        mus.add(fade(y, 0.001, 0.03), t, db(-27 + gain), pan=0.15)
    else:
        mus.add(p, t, db(-21 + gain), pan=0.15)


def layered_hit(t, mid=True, gain=0.0):
    """the hitstop's hit (sound.md, "Hitstops"); mid=False keeps the body out of the speech band (it sits on a word)"""
    sfx.add(pan_st(filt(snap(51), "highpass", 1800 if mid else 5200), 0.0), t, db(-20 + gain))
    if mid:
        sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), t + 0.004, db(-17 + gain))
        sfx.add(cymbal(52, 0.35), t + 0.01, db(-31 + gain))
    else:
        sfx.add(pan_st(filt(kick(0.9), "lowpass", 240), 0.0), t + 0.004, db(-13 + gain))


def lid_rattle(dur, seed=0, rate=15.0):
    """a kettle lid rattling on the boil: quick metallic clinks (a drumroll), each a little different (mono)"""
    n = int(dur * SR)
    y = np.zeros(n)
    r = np.random.default_rng(seed)
    k = 0
    while k / rate < dur - 0.02:
        j = int((k / rate + r.uniform(-0.006, 0.006)) * SR)
        tk = glass_tink(seed + k, 2600.0 + 500 * r.random(), 0.06)
        m = min(n - j, len(tk))
        if m > 0 and j >= 0:
            y[j:j + m] += tk[:m] * (0.7 + 0.3 * r.random())
        k += 1
    return fade(norm(y), 0.01, 0.04)


def snore(dur, seed=0):
    """a kettle snoring: a breathy whistle that rises in and falls out (high, it can sit under words)"""
    n = int(dur * SR)
    t = ar(n)
    f = 1900 + 500 * np.sin(np.pi * t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = 0.5 * np.sin(ph) + 0.6 * filt(filt(white(n, seed), "highpass", 1800), "lowpass", 4200)
    env = np.sin(np.pi * np.minimum(1, t / dur)) ** 2
    return fade(norm(y * env), 0.02, 0.05)


# ================================================================= ambience: the campfire at dusk (crackle, crickets, a breeze)
fire_on = gate(N, [(0, DUR)])
amb.x += pan_st(norm(fire_rumble(DUR, 3, 240.0))[:N], -0.15) * 0.3 * fire_on
amb.x += pan_st(norm(high(crackle(N, 9, 4, 2500, 9000), 4800))[:N], -0.2) * 0.11 * fire_on
crickets(0.3, DUR - 0.4, bed, -37, seed=6, f=6100, rate=0.45)
BRF = max(1, round(0.25 * DUR)) / DUR
amb.x += pan_st(norm(filt(pink(N, 7), "lowpass", 380)) * (0.6 + 0.4 * np.sin(np.pi * BRF * tt) ** 2), 0.2) * 0.15

# ================================================================= the taps: every fingertip that lands (the table or the keys)
KEYM = {"I": 76, "M": 78, "R": 81, "L": 83}           # E5 / F#5 for index-middle, A5 / B5 for ring-pinky
onkeys = {f: set(round(x, 3) for x in c["keys"][f]) for f in KEYM}
for f, lst in c["taps"].items():
    for i, x in enumerate(lst):
        t0 = x + DUR if -0.5 <= x < 0 else x            # the loop's last half second shows the hook's taps again
        if t0 < 0 or t0 >= DUR - 0.01:
            continue
        if f in KEYM and round(x, 3) in onkeys[f]:
            key_note(t0, KEYM[f], 0.0 if f in ("I", "M") else -1.0, 400 + i)
            continue
        g = -2.0 if f in ("I", "M", "lI", "lM") else 0.0
        tap(t0, f, g, 100 + i + 37 * len(f) + ord(f[-1]))

# ================================================================= 1. the hook: the drumroll, then ring and pinky (clunky)
sfx.add(pan_st(whoosh(0.22, 300, 2200, 20, 0.8), 0.0), 0.0, db(-24))
bed.add(pan_st(glint(7400, 0.1, 7), 0.35), c["those"], db(-23))                              # the flash-forward window in
bed.add(pan_st(glint(6900, 0.08, 9), 0.35), c["those"] + 0.55, db(-25))
# the kettle bobs its lid along with the fast roll (tiny tinks, high)
for i, x in enumerate([x for x in c["taps"]["M"] if 0 <= x < c["now"] - 0.1][::2]):
    bed.add(pan_st(fade(high(glass_tink(30 + i, 3400.0, 0.05), 3000), 0.001, 0.02), 0.3), x + 0.01, db(-33))
# the kettle yawns at the slow roll: a little whistle sliding down (in the pause after "right?")
gap_y = next_word(c["right_end"]) - c["right_end"] - 0.05
if gap_y > 0.2:
    bed.add(pan_st(fade(high(slide_whistle(min(0.32, gap_y), 1500, 800), 700), 0.01, 0.05), 0.3), c["right_end"] + 0.02, db(-25))

# ================================================================= 2. the answer: Those two are... handcuffed. (CLICK)
sfx.add(pan_st(whoosh(0.2, 300, 2400, 10), 0.0), SHOT["hookc"] - 0.16, db(-25))                # the whip to the front
sfx.add(pan_st(whoosh(0.3, 500, 3000, 11, 0.7), 0.2), c["cuff_in"], db(-26))                   # the cuffs swing in
for k in range(3):                                                                              # the chain jingles (high)
    bed.add(pan_st(fade(high(glass_tink(12 + k, 4200.0 + 300 * k, 0.05), 3500), 0.001, 0.02), 0.25), c["cuff_in"] + 0.12 + 0.07 * k, db(-29))
# CLICK: two ratchets (high, it sits right after the word) and the hitstop's hit
for k, dt in enumerate((0.0, 0.07)):
    sfx.add(pan_st(fade(high(crack(0.03, 14 + k, 0.004, 2500), 4200), 0.0004, 0.015), 0.1), c["click"] + dt, db(-14))
    sfx.add(pan_st(fade(high(glass_tink(16 + k, 5200.0, 0.08), 4500), 0.0005, 0.03), 0.1), c["click"] + dt + 0.004, db(-21))
layered_hit(c["click"] + 0.004, mid=not in_word(c["click"] + 0.05), gain=0.0)

# ================================================================= 3. keep drumming: the kettle snores; the pinky gets dragged
sfx.add(pan_st(whoosh(0.18, 300, 2200, 21), 0.1), SHOT["dragged"] - 0.14, db(-27))
for k in range(3):
    t0 = c["sleep"] + 0.25 + 1.0 * k
    if t0 < SHOT["strap"] - 0.3:
        bed.add(pan_st(fade(high(snore(0.8, 22 + k), 1500), 0.02, 0.05), 0.35), t0, db(-30))
sfx.add(pan_st(whoosh(0.16, 300, 2000, 23), -0.1), SHOT["draggedb"] - 0.13, db(-28))
# a little rubbery tug each time the ring drags the pinky (high creak, under the words)
for i, x in enumerate([x for x in c["taps"]["R"] if SHOT["draggedb"] <= x < SHOT["strap"]]):
    bed.add(pan_st(fade(high(squeak(0.06, 2400, 1800), 1600), 0.002, 0.02), 0.2), x - 0.02, db(-31))

# ================================================================= 4. under your skin: glass, the cords, the STRAP, the thread
bed.add(pan_st(fade(high(riser(0.45, 30, 1200, 5200), 1500), 0.05, 0.08), 0.0), c["glass"] - 0.1, db(-27))   # skin turns to glass
for k in range(4):                                                                                # four cords: a glinting run
    bed.add(pan_st(glint(5800 + 500 * k, 0.09, 31 + k), -0.3 + 0.2 * k), c["cords_on"] + 0.07 * k, db(-25))
sfx.add(pan_st(whoosh(0.16, 300, 2000, 35), 0.1), SHOT["strapc"] - 0.13, db(-29))
# the STRAP: a deep rubbery stretch (low, under "strap") and a bright ping as it lights
bed.add(pan_st(fade(low(creak(0.45, 36, 70, 160), 320), 0.02, 0.06), 0.15), c["strap_on"], db(-16))
bed.add(pan_st(glint(6200, 0.14, 37), 0.15), c["strap_on"] + 0.05, db(-21))
sfx.add(pan_st(whoosh(0.16, 300, 2000, 38), -0.1), SHOT["strapb"] - 0.13, db(-29))
# every ring tap yanks the strap: a soft low boing under the words
for i, x in enumerate([x for x in c["taps"]["R"] if SHOT["strapb"] <= x < SHOT["thread"]]):
    bed.add(pan_st(fade(low(boing(0.22, 110.0, 40 + i), 260), 0.002, 0.04), 0.15), x, db(-20))
sfx.add(pan_st(whoosh(0.2, 300, 2400, 44), -0.2), SHOT["thread"] - 0.16, db(-27))
# the THREAD: a tiny high pluck (a thin string), in the pause after "thread." if there is one, else high on the word
tw = twang(1568.0, 0.35, 45, 0.02)
if next_word(c["thread_end"]) - c["thread_end"] > 0.25:
    bed.add(pan_st(tw, -0.2), c["thread_end"] + 0.03, db(-24))
else:
    bed.add(pan_st(high(tw, 3000), -0.2), c["thread_on"] + 0.05, db(-26))
bed.add(pan_st(glint(8200, 0.1, 46), -0.2), c["barely"] + 0.12, db(-23))                           # the ticks

# ================================================================= 5. the pianists: a bow tie, a piano unrolls; STILL slower
sfx.add(pan_st(whoosh(0.24, 400, 2800, 50), -0.2), SHOT["pianists"] - 0.18, db(-22))             # the whip
bed.add(pan_st(fade(high(crack(0.02, 51, 0.004, 2500), 4500), 0.0004, 0.01), 0.0), c["bowtie"], db(-20))   # the bow tie: pop
bed.add(pan_st(glint(7800, 0.12, 52), 0.0), c["bowtie"] + 0.04, db(-22))
bed.add(pan_st(fade(high(whoosh(0.5, 900, 4200, 53, 0.6), 1500), 0.02, 0.08), 0.1), c["unroll"], db(-25))  # the piano unrolls
sfx.add(pan_st(whoosh(0.16, 300, 2000, 54), 0.1), SHOT["pianistsb"] - 0.13, db(-29))
# the trill stops dead (c.stop): full silence until STILL, then the biggest hit: a piano slammed, the layered hit
slam = piano_slam(55)
sfx.add(pan_st(fade(slam, 0.0006, 0.06), 0.0), c["sting"], db(-9))
layered_hit(c["sting"] + 0.004, mid=False, gain=1.0)
mus.add(pan_st(fade(low(L.thump(0.6, 120, 40, 0.2, 56), 180), 0.002, 0.15), 0.0), c["sting"], db(-12))

# ================================================================= 6. the button: Now try the OTHER hand (the kettle drums)
sfx.add(pan_st(whoosh(0.22, 400, 2600, 60), 0.2), SHOT["button"] - 0.17, db(-23))
bed.add(pan_st(fade(high(whoosh(0.4, 900, 4200, 61, 0.6), 1500), 0.02, 0.06), 0.1), c["lift"] + 0.15, db(-27))  # the piano rolls up
bed.add(pan_st(glint(7600, 0.1, 62), -0.1), c["lift"] + 0.05, db(-24))                            # the bow tie flies off
bed.add(pan_st(fade(high(hiss(c["loop"] - c["wake"], 63, 3.0), 5000), 0.1, 0.2), -0.3), c["wake"], db(-27))   # the kettle boils
rat = lid_rattle(c["lidroll_end"] - c["lidroll"], 64, 15.0)
sfx.add(pan_st(norm(high(rat, 6500)), -0.3), c["lidroll"], db(-10))                                 # its lid: a perfect drumroll (clinks)
_k = 0
while _k / 15.0 < c["lidroll_end"] - c["lidroll"] - 0.03:                                          # ... and the lid's thud on each hop
    sfx.add(pan_st(fade(low(thump(0.06, 260, 120, 0.015, 600 + _k), 280), 0.0005, 0.02), -0.3), c["lidroll"] + _k / 15.0, db(-13))
    _k += 1
sfx.add(pan_st(whoosh(0.16, 300, 2000, 65), -0.2), SHOT["buttonb"] - 0.13, db(-29))

# ================================================================= score: the loop score, stopping dead
BPM, BEAT, BARS = fit_loop(DUR, 96, 124, want=110)
b1 = bar_at(SHOT["hookc"], BEAT)              # the groove under the answer
b2 = bar_at(SHOT["strap"], BEAT)              # inside the hand: a soft night pad
b3 = bar_at(SHOT["pianists"], BEAT)           # the pianists: a stride piano (rag)
b4 = bar_at(SHOT["still"] + 0.2, BEAT)        # (the trill alone, then silence)
b5 = bar_at(SHOT["button"], BEAT)             # the button: the groove again, as at frame 1
print(f"loop score: {BARS} bars at {BPM:.1f} BPM (beat {BEAT:.3f} s; bars x 4 x beat = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s); "
      f"sections at {b1:.2f}, {b2:.2f}, {b3:.2f}, {b4:.2f}, {b5:.2f} s")
# his motif (pizzicato, a little drumroll figure) over a light groove; the kettle's motif is the steel pan
HOOK = [(0, 72), (0.5, 76), (1, 79), (2, 76), (2.5, 74), (3, 72)]
PZ = lambda m, d, s: pizz(L.mtof(m), d, s)
groove(mus, 0.0, b1, BPM, ["C", "F", "G", "C"], gain=-15.5, seed=70, kick_on=False, snaps=True, padv=True, cutoff=1400)
groove(mus, b1, b2, BPM, ["C", "Am", "F", "G"], gain=-14.0, seed=71, kick_on=True, snaps=True, padv=True)
riff(mus, HOOK, BEAT, b1, b2, every=8, inst=PZ, gain=-23, octave=None)
drone(mus, b2, b3, [48, 55, 60, 64], cutoff=600, gain=-31, seed=72)
rag(mus, b3, b4, bpm=BPM, gain=-6.0, seed=73, chords=("C", "A7", "D7", "G7"), melody=True)
groove(mus, b5, DUR - 1e-3, BPM, ["C", "F", "G", "C"], gain=-15.5, seed=74, kick_on=False, snaps=True, padv=True, cutoff=1400)
riff(mus, [(0, 79), (0.5, 84), (1, 88)], BEAT, b5, DUR, every=8, inst=steel_pan, gain=-24, octave=None)   # the kettle's motif
# the dead stops (direction.md rule 16): "handcuffed" (the click), "a thick strap", full silence before the payoff
# (the trill alone, then nothing from the stop to STILL), "OTHER hand" (the kettle's drumroll alone)
silence(mus, [(c["cuffed"] - 0.25, c["click"] + 0.3),
              (c["thick"] - 0.08, c["strap_on"] + 0.35),
              (c["ring2"] - 0.1, c["sting"] - 0.01),
              (c["other"] - 0.08, c["hand_end"] + 0.12)])
# the night steps back for the payoff's silence too
amb.x *= (1 - 0.65 * gate(N, [(c["stop"] - 0.05, c["sting"])], smooth=0.08))

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -13.0, "sfx": -11.0}, duck={"music": 0.72})
