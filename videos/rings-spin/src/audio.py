"""Bring Your Phone CLOSER. Does It SPIN? (rings-spin): sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
Every effect goes through fx(): whole in the pauses, only its edges (under 260 Hz, above 5.2 kHz) while she speaks.
The idea has one motif: a wind-up music box that runs FORWARDS while the picture comes closer to the leaning cookies, dies on
the straight ones, and is played BACKWARDS (the same samples, reversed) when the phone is pulled away.
The score: 14 bars fill the Short exactly, so bar 1 comes round on frame 0.
"""
import json
import os
import sys

import numpy as np

import sfxlib as L
from sfxkit import *  # noqa: F401,F403
from mixlib import master

WORK = sys.argv[1]
TL = json.load(open(os.path.join(WORK, "timeline.json")))
c = TL["cues"]
SHOT = {s["id"]: s["start"] for s in TL["shots"]}
DUR = TL["duration"]
N = int(round(DUR * SR))
L.set_length(N)
tt = ar(N)
sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()
PAUSE = pause_mask(TL["words"], N, lead=0.035, tail=0.045, ramp=0.03)


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def low(y, f=260.0):
    return filt(y, "lowpass", f)


def high(y, f=5200.0):
    return filt(y, "highpass", f)


def fx(y, t, gain, pan=0.0, bus=None, lowk=1.0, highk=1.0, force=0.0):
    """a sound that steps round the words: whole where nobody speaks, only its edges where she does (force: s kept whole)"""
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


def fat(y, k=3.0):
    return np.tanh(k * norm(y)) / np.tanh(k)


def layered_hit(t, gain=0.0, force=0.0):
    fx(filt(snap(51), "highpass", 1800), t, -19 + gain, force=force)
    fx(fat(filt(filt(kick(1.0), "highpass", 60), "lowpass", 950)), t + 0.004, -12 + gain, force=force)
    sfx.add(high(cymbal(52, 0.4), 5200), t + 0.01, db(-30 + gain))


def cut(t, pan=0.0, big=False, seed=0):
    d = 0.26 if big else 0.17
    fx(whoosh(d, 350, 2800 if big else 2100, 20 + seed, 0.8), t - d * 0.8, -18 if big else -27, pan)


def eek(t, gain=-15, f=1500, seed=0, pan=0.3, n=2):
    """the monkey: quick high squeaks"""
    for k in range(n):
        fx(squeak(0.075, f * (1 + 0.12 * k), f * (1.45 + 0.1 * k)), t + 0.095 * k, gain, pan)


# ----------------------------------------------------------------- the wind-up motif: forwards = closer
SPIN = [77, 81, 84, 88, 89, 93, 96, 100, 101, 105, 108]


def wind(t0, t1, rev=False, gain=-15.0, notes=None, die=False, pan=0.0):
    d = t1 - t0
    y = np.zeros(int((d + 0.25) * SR))
    seq = notes or SPIN
    n = max(6, int(round(d / 0.135)))
    for k in range(n):
        u = k / n
        x = music_box(L.mtof(seq[k % len(seq)] if k < len(seq) else seq[-1 - (k % 3)]), 0.32, k)
        if die:                                                             # it runs down: flat, slower, softer
            x = x * (1 - 0.75 * u)
        i = int((u if not die else u ** 0.8) * d * SR)
        y[i:i + len(x)] += x[:len(y) - i]
    r = ratchet(d, 9.0, 9.0 if die else 24.0, 5, edges=False)               # the key being wound
    y[:len(r)] += 0.30 * norm(r)
    y = norm(y)
    if rev:
        y = y[::-1].copy()
    fx(high(y, 3400), t0 if not rev else t0 - 0.25, gain, pan, highk=1.4)


# ================================================================= ambience: a still, snowy night; the warm room for his close-ups
wf = max(1, round(0.2 * DUR)) / DUR
amb.x += pan_st(norm(filt(pink(N, 3), "lowpass", 330)) * (0.6 + 0.4 * np.sin(np.pi * wf * tt) ** 2), -0.2) * 0.26
amb.x += pan_st(norm(filt(pink(N, 7), "highpass", 7000)), 0.3) * 0.02

# ================================================================= 1. the test: his nose on the glass, the picture comes closer
fx(fat(squelch(0.10, 171), 2.0), 0.0, -9, 0.0, force=0.06)                # his nose, flat on the pane
fx(boop(0.12, 11), c["nose"] + 0.42, -15)                                        # "nose," boop
fx(glint(5600, 0.10, 13), c["bring"] - 0.02, -24)                            # the little sign comes up
wind(c["in0"], SHOT["spins"] + 1.30, gain=-16)
fx(whoosh(c["in1"] - c["in0"] + 0.1, 160, 900, 14, 0.75), c["in0"], -17)    # air moving
fx(ding(96, 0.4, 12), c["spins_end"] + 0.03, -17, 0.2)                      # ... it spins: round and round in both ears
for k in range(5):
    fx(glint(5300 + 420 * (k % 4), 0.12, 20 + k), c["spins"] + 0.10 + 0.13 * k, -22, 0.7 * np.sin(1.7 * k))
fx(slide(320, 560, 0.26, 0.10, None, 6), c["spins_end"] + 0.05, -21, -0.3)  # his eyes go round: woo-oop

# ================================================================= 2. the tug: GLUED
cut(SHOT["glued"], 0.4, seed=5)
eek(SHOT["glued"] - 0.02, -13, 1250, pan=0.5)
for k, d in enumerate((0.10, 0.56, 1.02, 1.42)):                            # it heaves: the door creaks
    fx(fat(creak(0.34, 30 + k, 60, 150), 1.6), c["tug"] + d, -11, 0.35, lowk=1.7, highk=2.0)
fx(fat(cork_pop(34, 500.0), 1.8), c["glued"] - 0.055, -11, -0.3, force=0.045)  # up comes the bottle
fx(fade(boing(0.40, 235.0, 36), 0.001, 0.10), c["sproing"], -9.5, 0.4)        # SPROING
fx(twang(262.0, 0.32, 37, 0.10), c["sproing"], -13, 0.3)
layered_hit(c["sproing"] + 0.02, -1.0)
fx(slide_whistle(0.26, 1500, 2900), c["sproing"] + 0.13, -17, 0.7)          # off it goes

# ================================================================= 3. the lid: his own brain cells
cut(SHOT["brain"], -0.2, seed=40)
fx(fat(cork_pop(41, 430.0), 2.0), c["lid"], -11, 0.0, force=0.075)
for k in range(5):
    fx(glint(5600 + 380 * k, 0.10, 42 + k), c["lid"] + 0.12 + 0.05 * k, -20, -0.4 + 0.2 * k)
fx(tiny_crowd(0.36, 47), c["did_end"] + 0.03, -9.5, 0.0)                     # "hiii!"
fx(tiny_crowd(0.8, 48, edges=True), c["wave"], -20, 0.0)

# ================================================================= 4. next door: splat; straight cookies; nothing
cut(SHOT["straight"], 0.7, big=True, seed=50)
fx(fat(slap_hit(51), 1.6), c["splat"] - 0.02, -10, 0.0, force=0.03)          # SPLAT on the pane (its body under "Now")
fx(fat(thump(0.22, 190, 60, 0.06, 52), 1.6), c["splat"], -9, 0.0)
fx(glass_rub(0.55, 53, 900, 420, 0.5), c["splat"] + 0.18, -15, 0.1)          # ... and it slides down, squeaking
for k in range(14):                                                         # the cookies stand up, clack clack clack, round the ring
    fx(fat(high(chop(300 + k), 1800), 1.6), c["straight"] - 0.02 + 0.030 * k, -15, 0.8 * np.sin(k * 0.45), highk=1.6)
wind(c["in2"], c["in2_end"] - 0.28, gain=-15, die=True, notes=[77, 81, 84, 83, 82, 81, 80, 79, 78, 77, 76])   # the same key, and it runs down
fx(whoosh(c["in2_end"] - c["in2"] - 0.2, 160, 800, 55, 0.75), c["in2"], -18)
fx(fat(cricket(56, 2, 4300), 1.8), c["nothing_end"] + 0.03, -9, 0.3)                 # nothing: one cricket

# ================================================================= 5. ten cells, ten tubes
for k, t in enumerate(c["pops"]):
    fx(fat(drip(60 + k, 520 + 45 * k), 1.4), t + 0.03, -11, 0.75 * np.sin(k * 2 * np.pi / 10))
    fx(glint(5300 + 260 * k, 0.09, 70 + k), t + 0.05, -15, 0.75 * np.sin(k * 2 * np.pi / 10))
    fx(high(snap(80 + k)), t + 0.20, -25, 0.75 * np.sin(k * 2 * np.pi / 10))
cut(SHOT["peep"], 0.1, seed=90)
fx(ding(93, 0.22, 91), c["one"], -20)                                       # this one
fx(ding(96, 0.20, 92), c["peephole"] - 0.10 - 0.02, -20)
fx(whoosh(0.30, 300, 2600, 93, 0.6), c["through"] - 0.24, -9)              # the round picture swells out of the tube
fx(fat(cork_pop(94, 360.0), 1.8), c["through"] + 0.02, -14, 0.0)
fx(glint(6000, 0.2, 95), c["peephole_end"] + 0.04, -19)

# ================================================================= 6. it leans; closer looks like ...
fx(fat(creak(0.42, 100, 80, 190), 1.6), c["leans"] - 0.22, -9, 0.0, lowk=1.7, highk=2.0)        # it leans
fx(ding(89, 0.18, 101), c["leans"] + 0.62, -18)
wind(c["closer3"] - 0.10, c["like_end"] + 0.42, gain=-17)                    # closer: the key turns again
fx(riser(c["side"] - 0.16 - c["looks"], 102, 90, 420), c["looks"], -22)

# ================================================================= 7. SIDEWAYS: all of them at once
fx(fat(thump(0.6, 150, 46, 0.2, 110), 1.6), c["side"] - 0.004, -7, 0.0, force=0.05)
layered_hit(c["side"] + 0.004, 3.0, force=0.06)
sfx.add(high(cymbal(111, 1.1), 5200), c["side"], db(-23))
for k in range(12):                                                         # round and round
    fx(whoosh(0.22, 900, 6400, 112 + k, 0.5), c["side"] + 0.05 + 0.095 * k, -22, 0.85 * np.sin(-k * 0.9), lowk=0)
fx(tiny_crowd(0.42, 125), c["side_end"] + 0.03, -11, 0.0)                    # yaaay
fx(tiny_crowd(0.9, 126, edges=True), c["side"] + 0.08, -17, 0.0)

# ================================================================= 8. the monkey's brain, a little late
cut(SHOT["monkey"], -0.7, big=True, seed=130)
eek(c["side_end"] + 0.36, -16, 1500, pan=0.5, n=1)
cut(c["cut_fall"], 0.1, seed=131)
fx(fat(cork_pop(132, 470.0), 2.0), c["fall"] - 0.055, -9, 0.0, force=0.05)    # the hat
for k in range(3):
    fx(glint(5500 + 420 * k, 0.1, 133 + k), c["fall"] + 0.12 + 0.05 * k, -20, -0.3 + 0.3 * k)
fx(slide(300, 520, 0.24, 0.12, None, 6), c["too_end"] + 0.02, -16, -0.2)      # its eyes go round: the same woo-oop as his
cut(SHOT["late"], 0.0, seed=136)
for k, (d, m) in enumerate(((0.0, 84), (0.085, 88), (0.17, 91))):              # three of them on time: dit dit dit
    fx(ding(m, 0.12, 137 + k), c["fifteen"] + 0.02 + d, -17, -0.4 + 0.3 * k)
fx(patter(c["late"] - c["ms"] - 0.05, 13.0, 140, edges=True), c["ms"], -15, 0.6)   # ... and one still running
k = 0
t = c["ms"]
while t < c["late"] - 0.03:                                                    # the watch
    fx(high(pen_tick(141 + k), 3000), t, -21, -0.5)
    k, t = k + 1, t + 0.105
fx(ding(96, 0.20, 160), c["late_end"] + 0.025, -14.5, 0.5)                       # ... DIT
fx(slide_whistle(0.20, 1700, 520), c["late_end"] + 0.10, -17, 0.0)              # over it goes
fx(fat(filt(filt(white(int(0.2 * SR), 162), "lowpass", 1400), "highpass", 90) * expdecay(int(0.2 * SR), 0.05), 1.6), SHOT["away"] - 0.12, -10, 0.0)   # pff: deep snow

# ================================================================= 9. away: the same music box, backwards
fx(glass_rub(0.22, 170, 620, 420, 0.3), SHOT["away"] + 0.0, -20, 0.0)
wind(c["away"] - 0.25, DUR - 0.12, rev=True, gain=-15.5)
fx(whoosh(DUR - 0.2 - SHOT["back"], 160, 900, 171, 0.25)[::-1], SHOT["back"], -17)
fx(ding(89, 0.30, 172), c["backw"] + 0.56, -19, -0.2)

# ================================================================= the score: 14 bars, stopping dead
BPM, BEAT, BARS = fit_loop(DUR, 100, 128, want=114.9, bars=14)
print(f"loop score: {BARS} bars at {BPM:.2f} BPM (beat {BEAT:.4f} s; {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s)")
BAR = 4 * BEAT
MB = lambda m, d, s: music_box(L.mtof(m), d, s)
PZ = lambda m, d, s: pizz(L.mtof(m), d, s)
HOOK = [(0, 77), (0.5, 84), (1, 81), (1.5, 84), (2, 88), (3, 86), (3.5, 84)]


def bells(b, a, z, gain=-31):
    """sleigh bells on the eighths, all of it above the speech band"""
    k = 0
    while a + k * BEAT / 2 < z - 0.05:
        b.add(pan_st(high(jingle(0.16, 300 + k, 30), 6000), 0.25 * (-1) ** k), a + k * BEAT / 2, db(gain + (3 if k % 2 == 0 else 0)))
        k += 1


def section(bar0, bar1, chords, on, gain, fn=None, **kw):
    b = Bus()
    t0, t1 = bar0 * BAR, min(DUR - 1e-3, bar1 * BAR)
    if chords:
        groove(b, t0, t1, BPM, chords, gain=gain, **kw)
    if fn:
        fn(b, t0, t1)
    mus.x += b.x * gate(N, [on], 0.012)


def tune(b, a, z, k=0, inst=PZ, g=-20, bg=-31):
    riff(b, [(q, m + k) for q, m in HOOK], BEAT, a, z, every=4, inst=inst, gain=g, octave=None)
    bells(b, a, z, bg)


# the test: a quiet waltz-box of a tune, bells
section(0, 2, ["F", "C"], (0, c["spins_end"] - 0.02), -15.0, lambda b, a, z: tune(b, a, z, 0, PZ, -23), seed=200, kick_on=False, snaps=False, arp=False, cutoff=1100)
# the tug: a sneaky one
section(2, 4, ["Dm", "Bb"], (c["tug"] + 0.02, c["sproing"] - 0.01), -9.5, lambda b, a, z: bells(b, a, z, -33), seed=201, kick_on=True, snaps=True, arp=False, padv=False, cutoff=900)
# your brain did that: open
section(3, 5, ["Bb", "C"], (c["your_b"] - 0.02, SHOT["straight"] - 0.02), -12.5, lambda b, a, z: tune(b, a, z, 5, MB, -24), seed=202, kick_on=True, snaps=True, arp=False, cutoff=1500)
# straight cookies: the tune, square and stiff
section(4, 6, ["F", "C"], (SHOT["straight"] + 0.14, c["in2_end"] - 0.24), -13.0, lambda b, a, z: riff(b, [(q, 77) for q in range(4)], BEAT, a, z, every=4, inst=PZ, gain=-21, octave=None), seed=203, kick_on=False, snaps=False, arp=False, cutoff=900)
# the cells: tiptoe
section(6, 9, ["Dm", "Bb", "Gm"], (c["pops"][0], c["peephole_end"] + 0.02), -10.5, lambda b, a, z: bells(b, a, z, -34), seed=204, kick_on=False, snaps=True, arp=False, padv=False, cutoff=900)
# it leans: one low chord
section(8, 10, None, (c["leans"] - 0.06, c["like_end"] - 0.02), 0, lambda b, a, z: (drone(b, a, z, [43, 50, 55], cutoff=420, gain=-19, seed=205), riff(b, [(0, 79), (2, 82)], BEAT, a, z, every=4, inst=MB, gain=-26, octave=None)))
# SIDEWAYS: everything
section(9, 11, ["C", "F"], (c["side"] + 0.10, SHOT["monkey"] - 0.02), -8.5, lambda b, a, z: (tune(b, a, z, 0, PZ, -17, -28), claps(b, a, z, BEAT, gain=-25)), seed=206, kick_on=True, snaps=True, sixteen=True, cutoff=1800)
# the monkey: the same groove in the minor
section(10, 12, ["Dm", "Dm"], (c["monkey"] + 0.02, c["late"] - 0.03), -10.5, lambda b, a, z: tune(b, a, z, -3, PZ, -23, -34), seed=207, kick_on=True, snaps=True, arp=False, padv=False, cutoff=1000)
# away: the tune comes home (bar 14 leads into bar 1)
section(12, 14, ["Bb", "C"], (c["pull"] - 0.02, DUR), -15.5, lambda b, a, z: tune(b, a, z, 0, MB, -26), seed=208, kick_on=False, snaps=False, arp=False, cutoff=1200)
for k, m in enumerate((72, 76)):
    mus.add(pizz(L.mtof(m), 0.2, 98 + k), DUR - BEAT + k * BEAT / 2, db(-22), pan=0.1)
STOPS = [(c["spins"] - 0.42, c["spins"] + 0.10), (c["spins_end"] - 0.02, c["tug"] + 0.02), (c["sproing"] - 0.01, c["your_b"] - 0.02), (c["in2_end"] - 0.24, c["pops"][0]),
         (c["like_end"] - 0.02, c["side"] + 0.10), (c["late"] - 0.03, c["pull"] - 0.02), (c["away_end"] + 0.02, c["spins2"] - 0.02)]
silence(mus, STOPS)
print("dead stops:", ", ".join(f"{a:.2f}-{b:.2f} ({b - a:.2f})" for a, b in STOPS))
# nothing at all: before "Nothing." and before SIDEWAYS
quiet = gate(N, [(c["in2_end"] - 0.20, c["nothing"] - 0.02), (c["side"] - 0.17, c["side"] - 0.006)], 0.02)
for b in (amb, bed, sfx, mus):
    b.x *= 1 - 0.98 * quiet

master(WORK, sfx, bed, mus, amb, levels={"music": -11.0, "sfx": -6.5}, duck={"music": 0.72})
