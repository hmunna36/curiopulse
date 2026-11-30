"""Can Your Fingers MARCH in Step? 🥁 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
Two motifs: the SERGEANT (a wooden jaw's clack, snare ruffs, a piccolo march) and the DANCE (a music box in triplets). The boots tap a
toy drum on every step (timeline.json's steps): left low, right higher while they march; insides low, outsides higher in the mirror. On a
word a tap keeps only its body under 300 Hz and its click over 5.2 kHz (the speech band stays the narrator's).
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
words = [(w["start"], w["end"]) for w in TL["words"]]


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def low(y, f=300.0):
    return filt(y, "lowpass", f)


def high(y, f=5200.0):
    return filt(y, "highpass", f)


def soft(y, k=3.2):
    y = norm(y)
    return np.tanh(k * y) / np.tanh(k)


def in_word(t, pre=0.03, post=0.05):
    return any(a - pre <= t <= b + post for a, b in words)


def next_word(t):
    nxt = [a for a, b in words if a > t]
    return min(nxt) if nxt else DUR


def shot_at(t):
    for k in SHOT:
        if SHOT[k] <= t < END[k]:
            return k
    return "loop"


def tap(seed, f0, dur=0.22):
    """a little boot on a toy drum's skin: the skin's note (two modes that die fast), a click, a soft thud"""
    n = int(dur * SR)
    t = ar(n)
    body = (np.sin(2 * np.pi * f0 * t * (1 - 0.06 * np.minimum(1, t / 0.05))) * np.exp(-t / 0.065)
            + 0.5 * np.sin(2 * np.pi * f0 * 1.59 * t + 0.4 * seed) * np.exp(-t / 0.035))
    click = filt(filt(white(n, seed), "highpass", 1200), "lowpass", 7000) * expdecay(n, 0.006)
    return fade(norm(0.9 * norm(body) + 0.5 * norm(click)), 0.0006, 0.03)


def clack(seed=0, f=1180.0, dur=0.12, body=1.0):
    """the nutcracker's jaw: two blocks of dry wood"""
    n = int(dur * SR)
    t = ar(n)
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.012) + 0.7 * np.sin(2 * np.pi * f * 1.83 * t) * np.exp(-t / 0.008)
         + 0.6 * body * np.sin(2 * np.pi * f * 0.31 * t) * np.exp(-t / 0.03))
    nz = filt(white(n, seed), "highpass", 1500) * expdecay(n, 0.004)
    return fade(norm(norm(y) + 0.5 * norm(nz)), 0.0004, 0.02)


def put(y, t, g, pan=0.0, bus=None, lead=0.05):
    """a sound that lives in the speech band: whole in a pause (cut 0.05 s before the next word), only its edges on a word"""
    bus = bus or sfx
    if in_word(t):
        e = norm(low(low(y, 280), 280)) * 0.9 + norm(high(y, 5200)) * 0.45
        bus.add(pan_st(fade(e, 0.0006, 0.03), pan), t, db(g))
    else:
        room = next_word(t) - t - lead
        n = max(int(0.06 * SR), min(len(y), int(room * SR)))
        bus.add(pan_st(fade(y[:n], 0.0006, min(0.03, n / SR / 3)), pan), t, db(g))


def layered_hit(t, mid=True, gain=0.0):
    sfx.add(pan_st(filt(snap(51), "highpass", 1800 if mid else 5200), 0.0), t, db(-20 + gain))
    if mid:
        sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), t + 0.004, db(-17 + gain))
        sfx.add(cymbal(52, 0.35), t + 0.01, db(-31 + gain))
    else:
        sfx.add(pan_st(filt(kick(0.9), "lowpass", 240), 0.0), t + 0.004, db(-13 + gain))


# ================================================================= ambience: the cabin (a fire far off, wind at the window)
room_on = gate(N, [(0, DUR)])
amb.x += pan_st(norm(fire_rumble(DUR, 3, 220.0))[:N], -0.2) * 0.26 * room_on
amb.x += pan_st(norm(high(crackle(N, 9, 4, 2500, 9000), 4800))[:N], -0.25) * 0.10 * room_on
WF = max(1, round(0.2 * DUR)) / DUR
amb.x += pan_st(norm(filt(pink(N, 7), "lowpass", 340)) * (0.6 + 0.4 * np.sin(np.pi * WF * tt) ** 2), 0.25) * 0.14

# ================================================================= the boots: every step of both hands
STEP = {"L": (147.0, -0.1), "R": (196.0, 0.1), "I": (131.0, 0.0), "O": (220.0, 0.0)}
HANDS = {"hook", "hookb", "fast", "out", "quit", "dance", "jaw", "yours", "mirror", "odd", "oddb", "oddc", "palm", "idea", "serg", "again", "loop"}
for i, (t, kind) in enumerate(c["steps"]):
    if t < 0 or t >= DUR - 0.01 or shot_at(t) not in HANDS:
        continue
    f0, pn = STEP[kind]
    if c["jawdrop"] - 0.1 < t < c["look"] - 0.02 or c["hop"] < t < c["hop_end"]:
        continue                                                       # the CLACK and the hop have the floor
    g = -15.5 if kind in "LR" else -16.5
    if in_word(t):
        g += 5.0 if t < c["now"] else 3.0
    put(tap(100 + i, f0), t, g, -0.22 + pn)
    put(tap(300 + i, f0 * 1.06), t + 0.004, g - 2.0, 0.22 + pn)
# frame 0: the first step is on the loop's own beat (its tap is above); the sergeant's clack calls the steps of the hook
for i, (t, kind) in enumerate(c["steps"]):
    if 0 <= t < c["now"] - 0.05 or DUR - 1.3 < t < DUR - 0.05:
        put(clack(20 + i, 1180.0 if kind == "L" else 1320.0), t + 0.02, -19.0 if not in_word(t) else -21.0, -0.35)

# ================================================================= 1. the hook and FASTER
gap = c["now"] - c["soldiers_end"]
if gap > 0.16:
    sfx.add(pan_st(fade(pea_whistle(min(0.2, gap - 0.05), 2, 2700.0), 0.005, 0.03), -0.3), c["soldiers_end"] + 0.02, db(-19))     # the whistle: now!
for s_ in ("hookb",):
    bed.add(pan_st(whoosh(0.18, 300, 2200, 10), 0.1), SHOT[s_] - 0.15, db(-28))
bed.add(pan_st(glint(7200, 0.09, 11), -0.1), c["tagL"] - 0.02, db(-24))
bed.add(pan_st(glint(7900, 0.09, 12), 0.1), c["tagR"] - 0.02, db(-24))
bed.add(pan_st(fade(high(riser(c["tangle"] - c["now"], 13, 900, 3600), 3200), 0.05, 0.06), 0.0), c["now"], db(-26))
# the tangle: boots tripping over each other, a little skid down in the pause before "Out"
for k in range(7):
    tk = c["tangle"] + 0.035 * k
    put(tap(500 + k, 150 + 23 * ((k * 5) % 7), 0.1), tk, -17.5, -0.3 + 0.1 * k)
t_sk = max(c["faster_end"] + 0.03, c["tangle"] + 0.1)
room = next_word(t_sk) - t_sk - 0.08
if room > 0.2:
    sfx.add(pan_st(fade(slide_whistle(min(0.36, room), 1500, 620), 0.005, 0.05), 0.2), t_sk, db(-23))
bed.add(pan_st(glint(6800, 0.1, 14), -0.4), c["ff"], db(-23))                                  # the flash-forward's window
bed.add(pan_st(fade(high(page_rip(0.14, 15), 4200), 0.004, 0.04), -0.4), c["ff"] + 0.14, db(-25))

# ================================================================= 2. Out of step? They quit the army... to DANCE.
bed.add(pan_st(whoosh(0.16, 300, 2000, 20), 0.2), SHOT["out"] - 0.12, db(-28))
bed.add(pan_st(fade(high(buzzer(0.2), 5000), 0.005, 0.05), 0.0), c["step2_end"] + 0.02, db(-24))
put(fade(low(buzzer(0.18), 320), 0.004, 0.05), c["step2_end"] + 0.02, -18.0)
bed.add(pan_st(whoosh(0.16, 300, 2000, 21), -0.1), SHOT["quit"] - 0.12, db(-28))
for k, pn in ((0, -0.35), (1, 0.35)):                                                          # both hats fly off
    put(cork_pop(22 + k, 560.0 + 90 * k), c["hats"] + 0.03 * k, -19.0, pn)
    bed.add(pan_st(fade(high(whoosh(0.34, 900, 6000, 24 + k), 4200), 0.01, 0.08), pn), c["hats"] + 0.05, db(-24))
# "to": the spotlight clunks on; the box shivers; DANCE: the spring and the lid (low and top only: it is on the word)
sfx.add(pan_st(whoosh(0.2, 300, 2600, 26), 0.0), SHOT["dance"] - 0.24, db(-25))                # the whip
bed.add(pan_st(fade(low(thump(0.1, 220, 80, 0.03, 27), 240), 0.001, 0.03), 0.0), c["to"] + 0.02, db(-14))
for k in range(4):
    bed.add(pan_st(glint(6100 + 500 * k, 0.07, 28 + k), 0.0), c["to"] + 0.08 * k, db(-25))
bed.add(pan_st(fade(low(boing(0.3, 120.0), 300), 0.002, 0.06), 0.0), c["open"], db(-13))
layered_hit(c["hit_dance"], mid=False, gain=1.0)
for k in range(6):
    bed.add(pan_st(glint(5600 + 520 * k, 0.12, 40 + k), -0.3 + 0.12 * k), c["open"] + 0.03 + 0.05 * k, db(-21))
# the jaw hits the table: CLACK ... and a small bounce, in the pause
jd = c["jawdrop"]
hit_t = max(jd + 0.06, c["dance_end"] + 0.03)
def slam(dur=0.24, seed=60):
    """a big wooden jaw hitting a table: a crack, then a hollow knock that rings for a tenth of a second (soft-clipped: body, not peak)"""
    n = int(dur * SR)
    t = ar(n)
    y = (np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.055) + 0.8 * np.sin(2 * np.pi * 690 * t) * np.exp(-t / 0.04)
         + 0.6 * np.sin(2 * np.pi * 1130 * t) * np.exp(-t / 0.02) + 0.5 * np.sin(2 * np.pi * 210 * t) * np.exp(-t / 0.07))
    nz = filt(filt(white(n, seed), "highpass", 900), "lowpass", 6000) * expdecay(n, 0.012)
    return np.tanh(4.0 * (norm(y) + 0.7 * norm(nz))) / np.tanh(4.0)


big = slam()
sfx.add(pan_st(fade(big, 0.0004, 0.04), -0.25), hit_t, db(-13.5))
sfx.add(pan_st(fade(clack(62, 980.0, 0.1), 0.0004, 0.03), -0.25), hit_t + 0.15, db(-16))
sfx.add(pan_st(fade(clack(63, 1120.0, 0.08), 0.0004, 0.03), -0.25), hit_t + 0.24, db(-20))

# ================================================================= 3. Look at yours: it's a MIRROR! / Swap in one ring finger?
bed.add(pan_st(whoosh(0.16, 300, 2000, 30), 0.0), SHOT["yours"] - 0.12, db(-29))
bed.add(pan_st(glint(6400, 0.1, 31), 0.0), c["inside"], db(-22))
bed.add(pan_st(glint(7600, 0.1, 32), 0.0), c["outside"], db(-22))
bed.add(pan_st(whoosh(0.18, 300, 2200, 33), 0.1), SHOT["mirror"] - 0.24, db(-34))
bed.add(pan_st(fade(low(thump(0.16, 170, 60, 0.06, 34), 240), 0.001, 0.05), 0.0), c["line"] + 0.08, db(-12))
for k in range(5):
    bed.add(pan_st(glint(5400 + 900 * k, 0.16, 35 + k), -0.2 + 0.1 * k), c["line"] + 0.06 + 0.035 * k, db(-20))
bed.add(pan_st(whoosh(0.16, 300, 2000, 41), -0.1), SHOT["odd"] - 0.12, db(-28))
put(cork_pop(42, 620.0), c["hop"], -20.0, -0.2)                                             # the boot leaps off the index ...
bed.add(pan_st(fade(high(whoosh(0.4, 900, 6000, 43), 4200), 0.01, 0.08), -0.15), c["hop"] + 0.04, db(-25))
put(tap(600, 200), c["hop_end"] + 0.01, -14.5, -0.2)                                         # ... and lands on the ring finger
bed.add(pan_st(glint(8200, 0.12, 44), -0.2), c["hop_end"] + 0.02, db(-19))
# usually... still a mirror: the sergeant barks (clacks), the flip, the facepalm and a sad horn in the pause
for k in range(4):
    put(clack(50 + k, 1250.0), c["usually"] + 0.02 + 0.15 * k, -21.0, -0.35)
bed.add(pan_st(glint(7000, 0.1, 55), 0.0), c["flip2"], db(-23))
bed.add(pan_st(fade(low(thump(0.16, 170, 60, 0.06, 56), 240), 0.001, 0.05), 0.0), c["mirror2"] + 0.02, db(-15))
sfx.add(pan_st(fade(np.tanh(2.6 * norm(slap_hit(57))), 0.0005, 0.03), -0.3), c["facepalm"] + 0.03, db(-13))
ws = slide(330, 262, min(0.3, max(0.16, next_word(c["facepalm"]) - c["facepalm"] - 0.2)), 0.0, None, 5)
sfx.add(pan_st(fade(ws, 0.01, 0.06), -0.2), c["facepalm"] + 0.12, db(-20))

# ================================================================= 4. Maybe a mirror's just half the work: cut one, get TWO.
sfx.add(pan_st(whoosh(0.16, 300, 2200, 70), 0.0), SHOT["idea"] - 0.14, db(-28))
bed.add(pan_st(fade(low(thump(0.08, 260, 120, 0.02, 71), 260), 0.001, 0.02), 0.0), c["win"], db(-17))
bed.add(pan_st(glint(7900, 0.12, 72), 0.0), c["win"] + 0.08, db(-21))
bed.add(pan_st(whoosh(0.2, 300, 2600, 73), 0.1), SHOT["cut"] - 0.16, db(-25))
bed.add(pan_st(fade(high(rustle(0.3, 74), 4200), 0.02, 0.08), 0.1), c["fold"], db(-21))        # the sheet folds
nsn = 5
for k in range(nsn):                                                                           # snip snip
    ts = c["snip0"] + 0.02 + (c["snip1"] - c["snip0"] - 0.06) * k / (nsn - 1)
    y = norm(high(crack(0.05, 75 + k, 0.006, 2200), 2600)) + 0.6 * norm(high(squeak(0.06, 3600, 4600), 3000))[: int(0.05 * SR)] if False else high(crack(0.05, 75 + k, 0.006, 2200), 2600)
    put(np.tanh(2.6 * norm(y)), ts, -20.0, 0.15)
bed.add(pan_st(fade(high(flutter(0.3, 80), 3600), 0.02, 0.08), 0.0), c["off"] + 0.04, db(-22))  # the offcut falls
# TWO: the biggest hit of the Short (low boom + top on the word), then the shimmer
_k = filt(kick(1.0), "lowpass", 170)
_t = low(thump(0.4, 120, 42, 0.16, 81), 190)
_n = max(len(_k), len(_t))
boom = soft(np.pad(_k, (0, _n - len(_k))) + 0.5 * np.pad(_t, (0, _n - len(_t))), 2.6)
sfx.add(pan_st(fade(boom, 0.001, 0.1), 0.0), c["unfold"] + 0.02, db(-12.5))
sfx.add(fade(filt(cymbal(82, 0.75), "highpass", 5200), 0.002, 0.2), c["unfold"] + 0.02, db(-23))
bed.add(pan_st(fade(high(page_rip(0.2, 83), 4000), 0.004, 0.06), 0.0), c["unfold"], db(-19))
layered_hit(c["hit_two"], mid=False, gain=1.5)
for k in range(8):
    bed.add(pan_st(glint(5200 + 480 * k, 0.16, 84 + k), -0.4 + 0.1 * k), c["hit_two"] + 0.03 * k, db(-19))

# ================================================================= 5. In one study, five hundred flips. Flips back? ZERO.
sfx.add(pan_st(whoosh(0.22, 400, 2800, 90), -0.2), SHOT["study"] - 0.24, db(-29))
BEAT = DUR / 48.0
k = 0
while SHOT["study"] + k * BEAT / 2 < c["wave0"] + 0.4:                                          # five hundred boots, far and low
    ts = SHOT["study"] + 0.02 + k * BEAT / 2
    bed.add(pan_st(fade(low(thump(0.14, 150, 60, 0.04, 91 + k), 210), 0.001, 0.04), 0.0), ts, db(-14))
    bed.add(pan_st(filt(snare(120 + k, 0.05), "highpass", 5200), 0.0), ts, db(-24))
    k += 1
nd = 46                                                                                        # the wave: a run of tiny pops that rises
for j in range(nd):
    u = j / (nd - 1)
    ts = c["wave0"] + (c["wave1"] - c["wave0"]) * u
    bed.add(pan_st(glint(5300 + 2600 * u + 300 * (j % 3), 0.06, 200 + j), 0.8 - 1.6 * ((j * 7) % 11) / 10), ts, db(-25 + 4 * u))
bed.add(pan_st(fade(high(drumroll(c["wave1"] - c["wave0"], 92), 5000), 0.1, 0.05), 0.0), c["wave0"], db(-27))
gp = next_word(c["flips1_end"]) - c["flips1_end"]
sfx.add(fade(cymbal(93, 0.6)[:, : int(max(0.16, gp - 0.06) * SR)], 0.002, 0.05), c["flips1_end"] + 0.03, db(-20))
sfx.add(pan_st(ding(84, min(0.2, gp - 0.06), 94), 0.0), c["flips1_end"] + 0.04, db(-20))
# Flips back?: the megaphone's bark after the word, then one cricket in the silence
sfx.add(pan_st(whoosh(0.14, 300, 2000, 95), 0.1), SHOT["back"] - 0.12, db(-28))
gb = next_word(c["back_end"]) - c["back_end"]
if gb > 0.2:
    sfx.add(pan_st(fade(np.tanh(2.0 * norm(filt(honk(min(0.17, gb - 0.12), 420.0, 340.0, 96), "highpass", 350))), 0.004, 0.03), 0.2), c["back_end"] + 0.03, db(-14))
    if gb > 0.36:
        sfx.add(pan_st(cricket(97, 2, 4900), 0.3), c["back_end"] + 0.25, db(-27))
# ZERO: the plate thuds, POOF (low puff, top sparkle), then the tutu's twang, a twirl of the music box, in the pause
bed.add(pan_st(fade(low(thump(0.2, 150, 50, 0.08, 98), 220), 0.001, 0.06), 0.0), c["zero"] + 0.02, db(-15))
bed.add(pan_st(fade(high(gas_hiss(0.35, 99), 4600), 0.005, 0.15), 0.0), c["poof"], db(-20))
layered_hit(c["hit_zero"], mid=False, gain=1.0)
tz = c["zero_end"] + 0.03
rz = next_word(tz) - tz - 0.16
sfx.add(pan_st(fade(boing(min(0.3, rz), 190.0), 0.002, 0.06), 0.0), tz, db(-21))
for j, m in enumerate((84, 88, 91, 96)):
    if 0.08 * j + 0.2 < rz:
        sfx.add(pan_st(fade(music_box(L.mtof(m), 0.24), 0.002, 0.06), -0.2 + 0.13 * j), tz + 0.1 + 0.075 * j, db(-22))

# ================================================================= 6. Come on, sergeant. AGAIN!
sfx.add(pan_st(whoosh(0.22, 400, 2800, 100), 0.2), SHOT["serg"] - 0.24, db(-30))
gs = next_word(c["sergeant_end"]) - c["sergeant_end"]
if gs > 0.16:
    sfx.add(pan_st(fade(np.tanh(2.2 * norm(scratch(min(0.22, gs - 0.06)))), 0.002, 0.03), 0.0), c["sergeant_end"] + 0.015, db(-14))    # caught: the record stops
put(slam(0.18, 101), c["snap"], -15.0, -0.25)                           # AGAIN!: heels and jaw snap to attention
bed.add(pan_st(fade(high(gas_hiss(0.2, 102), 4600), 0.005, 0.1), -0.25), c["snap"], db(-23))
for k in range(2):
    put(cork_pop(103 + k, 700.0), c["snap"] + 0.02 + 0.03 * k, -23.0, -0.2 + 0.4 * k)           # the hats are back
# the pickup into frame 0: a snare ruff in the last half second (the march starts again on the loop)
for k in range(6):
    tk = DUR - 0.30 + 0.05 * k
    if tk > c["again_end"] + 0.03:
        sfx.add(pan_st(fade(snare(110 + k, 0.06), 0.001, 0.02), -0.1), tk, db(-27 + 1.6 * k))

# ================================================================= score: the loop score (12 bars), stopping dead
BPM, BT, BARS = fit_loop(DUR, 96, 124, bars=12)
assert abs(BT - BEAT) < 1e-6, (BT, BEAT)
bar = 4 * BEAT
print(f"loop score: {BARS} bars at {BPM:.1f} BPM (beat {BEAT:.3f} s)")


def piccolo(m, dur, seed=0):
    n = int(dur * SR)
    t = ar(n)
    f = L.mtof(m) * (1 + 0.004 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / 0.1))
    ph = 2 * np.pi * np.cumsum(np.full(n, 1.0) * f) / SR
    y = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.05 * filt(white(n, seed), "bandpass", (1500, 5000)) if False else np.sin(ph) + 0.18 * np.sin(2 * ph)
    return fade(norm(y) * np.minimum(1, t / 0.012), 0.004, 0.05)


def march(t0, t1, gain=0.0, fast=1, tune=True):
    """the sergeant's march: pizzicato bass (root, fifth), a toy snare with ruffs, a piccolo tune; on the beat grid"""
    roots = [48, 43, 48, 43, 53, 48, 43, 48]
    k0 = int(np.ceil(t0 / BEAT - 1e-6))
    k = k0
    while k * BEAT < t1 - 0.05:
        t = k * BEAT
        mus.add(pan_st(pizz(L.mtof(roots[k % 8]), 0.3, k), -0.1), t, db(-13 + gain))
        mus.add(pan_st(pizz(L.mtof(roots[k % 8] + 16), 0.2, k + 50), 0.2), t + BEAT / 2, db(-19 + gain))
        mus.add(pan_st(filt(snare(130 + k, 0.1), "highpass", 1600), 0.1), t, db(-21 + gain))
        for j in range(1, 2 * fast):
            mus.add(pan_st(filt(snare(150 + k + j, 0.06), "highpass", 2200), 0.1), t + j * BEAT / (2 * fast), db(-28 + gain))
        if k % 4 == 3:
            for j in range(3):
                mus.add(pan_st(filt(snare(170 + k + j, 0.05), "highpass", 2400), 0.1), t + BEAT * (0.6 + 0.12 * j), db(-27 + gain + j))
        k += 1
    if tune:
        TUNE = [(0, 79, 0.5), (0.75, 79, 0.22), (1, 84, 0.8), (2, 83, 0.4), (2.5, 81, 0.4), (3, 79, 0.45), (3.5, 76, 0.4), (4, 77, 0.5), (4.75, 77, 0.22), (5, 81, 0.8), (6, 79, 0.4), (6.5, 77, 0.4), (7, 76, 0.45), (7.5, 74, 0.4)]
        for b0 in range(int(t0 // (8 * BEAT)), int(t1 // (8 * BEAT)) + 1):
            for (o, m, d) in TUNE:
                t = (b0 * 8 + o) * BEAT
                if t0 - 1e-6 <= t < t1 - 0.1:
                    mus.add(pan_st(piccolo(m, d * BEAT * 0.9, int(m)), 0.25), t, db(-24 + gain))


def dance(t0, t1, gain=0.0, bass=True):
    """the dance: a music box in triplets (a lilt on the same beat), a marimba bass, chords C Am F G"""
    CH = [(60, 64, 67), (57, 60, 64), (53, 57, 60), (55, 59, 62)]
    MEL = [84, 88, 91, 88, 86, 84, 81, 84, 88, 86, 83, 79]
    k = int(np.ceil(t0 / BEAT - 1e-6))
    while k * BEAT < t1 - 0.05:
        t = k * BEAT
        ch = CH[(k // 2) % 4]
        if bass:
            mus.add(pan_st(marimba(L.mtof(ch[0] - 12), 0.4, k, 0.7), -0.1), t, db(-14 + gain))
        for j in range(3):
            tj = t + j * BEAT / 3
            if tj >= t1 - 0.04:
                break
            mus.add(pan_st(music_box(L.mtof(ch[j] + 24), 0.5, k * 3 + j), 0.3 - 0.2 * j), tj, db(-23 + gain))
        mus.add(pan_st(music_box(L.mtof(MEL[k % 12]), 0.9, k), 0.1), t, db(-18 + gain))
        k += 1


# the march under the test; faster
march(0.0, c["now"], gain=-1.0)
march(c["now"], c["tangle"], gain=1.0, fast=2, tune=False)
# the dance (from the hit), then soft under "Look at yours", the try and the flip
dance(c["open"] - 0.02, c["jawdrop"], gain=1.5)
dance(c["look"], c["yours_end"] + 0.2, gain=-2.0, bass=True)
# a sneaky pizzicato while the ring finger goes in
k = int(np.ceil(c["swap"] / BEAT))
while k * BEAT < c["usually"] - 0.1:
    mus.add(pan_st(pizz(L.mtof([48, 51, 55, 54][k % 4]), 0.25, k), 0.0), k * BEAT, db(-15))
    mus.add(pan_st(pizz(L.mtof([60, 63, 67, 66][k % 4]), 0.18, k + 9), 0.2), (k + 0.5) * BEAT, db(-20))
    k += 1
march(c["usually"], c["flip2"], gain=-2.0, tune=False)
dance(c["flip2"], c["mirror2"] - 0.05, gain=-1.0)
# the idea: a soft celesta pad, half time
drone(mus, c["win"], c["work"] - 0.1, [48, 55, 60, 64], cutoff=700, gain=-27, seed=70)
k = int(np.ceil(c["win"] / BEAT))
while k * BEAT < c["half"] - 0.1:
    mus.add(pan_st(music_box(L.mtof([72, 76, 79, 83][k % 4]), 1.2, k), 0.15), k * BEAT, db(-20))
    k += 1
# TWO: the chord, then the dance, bright
for m in (48, 55, 60, 64, 67, 72, 76, 84):
    mus.add(pan_st(fade(music_box(L.mtof(m + 12), 1.2, m), 0.002, 0.2), 0.0), c["unfold"] + 0.02, db(-27))
    mus.add(pan_st(fade(marimba(L.mtof(m), 0.8, m), 0.002, 0.2), 0.0), c["unfold"] + 0.02, db(-26))
dance(c["hit_two"] + 0.2, c["two_end"] + 0.22, gain=1.0)
# the parade: the march, then the dance takes over as the wave runs
march(c["study"], c["wave0"] + 0.6, gain=0.5)
dance(c["wave0"] + 0.6, c["flips2"] - 0.1, gain=1.5)
# the waltz on the drum, cut by the scratch
dance(c["on"], c["caught"], gain=-0.5)
# the march again, into frame 0
march(c["snap"], DUR - 1e-3, gain=-1.0)
# the dead stops (direction.md rule 16): the tangle, DANCE's beat, the CLACK, MIRROR, the facepalm, full silence before TWO, Flips back? ZERO, the scratch
silence(mus, [(c["tangle"], c["flip"] + 1.2),
              (c["jawdrop"] - 0.02, c["look"] - 0.02),
              (c["yours_end"] + 0.24, c["swap"] - 0.02),
              (c["mirror2"] - 0.06, c["win"] - 0.02),
              (c["work"] - 0.05, c["unfold"]),
              (c["two_end"] + 0.28, c["study"] - 0.02),
              (c["flips1"] - 0.04, c["flips1_end"] + 0.02),
              (c["flips2"] - 0.1, SHOT["serg"] - 0.02),
              (c["caught"], c["snap"])])
amb.x *= (1 - 0.6 * gate(N, [(c["cut"] - 0.1, c["unfold"]), (c["jawdrop"], c["look"] - 0.05), (c["back"], c["zero"])], smooth=0.12))

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -13.5, "sfx": -10.0}, duck={"music": 0.72})
