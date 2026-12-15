"""Does Your Left Hand Write BACKWARDS? ✍️ Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
The light trails come from make_timeline.py's strokes (cues["strokes"]): each stroke shimmers while its fingertip draws,
and the letters chime when they are done. Built on ring-pinky-drumroll's audio.py (the camp at dusk).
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


def shimmer(dur, seed, f0=3400.0, f1=7200.0):
    """a light trail being drawn: an airy high sweep with a fizz of sparkles (above the speech band; mono)"""
    n = int(dur * SR)
    t = ar(n)
    f = f0 + (f1 - f0) * (0.5 - 0.5 * np.cos(np.pi * np.minimum(1, t / dur)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = 0.35 * np.sin(ph) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    air = filt(filt(white(n, seed), "highpass", 3800), "lowpass", 9500)
    fizz = filt(crackle(n, 30, seed + 1, 4500, 9500), "highpass", 4200)
    env = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.12)
    return fade(norm(tone + 0.7 * air + 0.5 * fizz) * env, 0.01, 0.05)


def stroke_sound(s, gain=0.0):
    """one stroke's shimmer, panned to its hand; the hook's strokes start before 0: their first part closes the loop"""
    d = s["t1"] - s["t0"]
    y = shimmer(d, 300 + int(s["t0"] * 10) % 97, 3200.0 if s["hand"] == "L" else 3600.0)
    pan = -0.35 if s["hand"] == "L" else 0.35
    if s["t0"] < 0:
        cut = int(-s["t0"] * SR)
        bed.add(pan_st(fade(y[:cut], 0.01, 0.0005), pan), DUR + s["t0"], db(-27 + gain))   # the loop's last 0.6 s
        bed.add(pan_st(fade(y[cut:], 0.0005, 0.05), pan), 0.0, db(-27 + gain))
    else:
        bed.add(pan_st(y, pan), s["t0"], db(-27 + gain))


def layered_hit(t, mid=True, gain=0.0):
    """the hitstop's hit (sound.md, "Hitstops"); mid=False keeps the body out of the speech band (it sits on a word)"""
    sfx.add(pan_st(filt(snap(51), "highpass", 1800 if mid else 5200), 0.0), t, db(-20 + gain))
    if mid:
        sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), t + 0.004, db(-17 + gain))
        sfx.add(cymbal(52, 0.35), t + 0.01, db(-31 + gain))
    else:
        sfx.add(pan_st(filt(kick(0.9), "lowpass", 240), 0.0), t + 0.004, db(-13 + gain))


def firefly_chirp(t, seed, up=True, gain=0.0):
    """the firefly's voice: a tiny steel-pan blip (high), up or down (its motif)"""
    m1, m2 = (88, 93) if up else (93, 86)
    bed.add(pan_st(fade(high(steel_pan(m1, 0.12, seed), 2500), 0.001, 0.03), -0.15), t, db(-27 + gain))
    bed.add(pan_st(fade(high(steel_pan(m2, 0.16, seed + 1), 2500), 0.001, 0.04), -0.15), t + 0.07, db(-27 + gain))


# ================================================================= ambience: the campfire at dusk (crackle, crickets, a breeze)
fire_on = gate(N, [(0, DUR)])
amb.x += pan_st(norm(fire_rumble(DUR, 3, 240.0))[:N], -0.15) * 0.3 * fire_on
amb.x += pan_st(norm(high(crackle(N, 9, 4, 2500, 9000), 4800))[:N], -0.2) * 0.11 * fire_on
crickets(0.3, DUR - 0.4, bed, -37, seed=6, f=6100, rate=0.45)
BRF = max(1, round(0.25 * DUR)) / DUR
amb.x += pan_st(norm(filt(pink(N, 7), "lowpass", 380)) * (0.6 + 0.4 * np.sin(np.pi * BRF * tt) ** 2), 0.2) * 0.15

# ================================================================= the light trails: every stroke shimmers while it is drawn
for s in c["strokes"]:
    stroke_sound(s, 3.0 if s["id"].startswith("s1") else 0.0)
# the two letters done: two chimes, the d lower, the b higher (in the gap after "air..." when there is one)
tr = c["result"]
for k, m in enumerate((79, 84)):
    bed.add(pan_st(fade(high(ding(m, 0.35, 10 + k), 1800 if not in_word(tr + 0.08 * k) else 4200), 0.001, 0.08), -0.35 + 0.7 * k), tr + 0.08 * k, db(-22))

# ================================================================= 1. the hook and the answer: d?! ... it's a MIRROR (ting)
sfx.add(pan_st(whoosh(0.2, 300, 2200, 20, 0.8), 0.0), SHOT["hookb"] - 0.15, db(-27))           # the cut higher
sfx.add(pan_st(whoosh(0.18, 300, 2200, 21, 0.8), -0.2), SHOT["answer"] - 0.14, db(-27))        # in on the d
firefly_chirp(c["double_take"], 22, up=True)                                                   # the firefly's double take
bed.add(pan_st(fade(high(cork_pop(23, 900.0), 3000), 0.0005, 0.03), -0.3), c["ring_d"] + 0.02, db(-24))   # the ring + d?!
sfx.add(pan_st(whoosh(0.18, 300, 2200, 26), 0.1), SHOT["broken"] - 0.14, db(-27))              # to the front
bed.add(pan_st(fade(high(jingle(0.35, 27, 34), 4200), 0.01, 0.06), -0.25), c["shake"], db(-28))  # he shakes his left hand
sfx.add(pan_st(whoosh(0.18, 300, 2200, 28), -0.1), SHOT["mirror"] - 0.14, db(-27))
# the mirror line drops (a glassy descending shimmer) and lands: TING + the hit (on "MIRROR": the body stays out of the band)
bed.add(pan_st(fade(high(slide_whistle(max(0.1, c["line_land"] - c["line_in"]), 7600, 4600), 3500), 0.01, 0.02), 0.0), c["line_in"], db(-27))
sfx.add(pan_st(fade(high(glass_tink(29, 5200.0, 0.5), 4000), 0.0005, 0.2), 0.0), c["line_land"], db(-15))
sfx.add(pan_st(fade(high(glass_tink(30, 6600.0, 0.4), 4500), 0.0005, 0.15), 0.05), c["line_land"] + 0.03, db(-19))
layered_hit(c["line_land"] + 0.004, mid=not in_word(c["line_land"] + 0.05), gain=-1.0)
firefly_chirp(c["line_land"] + 0.55, 31, up=True, gain=-2)

# ================================================================= 2. one move: the card drops, splits, flips, lands
sfx.add(pan_st(whoosh(0.24, 400, 2800, 40), 0.2), SHOT["onemove"] - 0.18, db(-17))             # the whip
bed.add(pan_st(fade(high(whoosh(0.4, 1200, 5200, 41, 0.6), 2600), 0.02, 0.06), 0.0), c["card_in"], db(-25))   # the card falls
for k, p in enumerate((-0.4, 0.4)):                                                              # the split: two shings
    bed.add(pan_st(glint(6400 + 700 * k, 0.12, 42 + k), p), c["card_split"] + 0.03 * k, db(-22))
bed.add(pan_st(fade(high(page_rip(0.12, 44), 2500), 0.001, 0.03), -0.4), c["card_flip"], db(-19))   # the left copy flips
sfx.add(pan_st(whoosh(0.14, 300, 2000, 45), 0.0), SHOT["onemoveb"] - 0.11, db(-29))
for k, p in enumerate((-0.35, 0.35)):                                                           # both land: two pings
    bed.add(pan_st(fade(high(ding(88 + 3 * k, 0.25, 46 + k), 3000), 0.001, 0.06), p), c["card_land"] + 0.02 * k, db(-23))

# ================================================================= 3. FLIPPED: the b sticker jumps from his right hand, turns over, lands on the left as a d
sfx.add(pan_st(whoosh(0.16, 300, 2000, 50), -0.1), SHOT["flipped"] - 0.13, db(-28))
bed.add(pan_st(fade(high(riser(max(0.3, c["ghost_flip"] - c["ghost_in"]), 51, 1800, 6800), 2500), 0.05, 0.05), 0.2), c["ghost_in"], db(-28))
bed.add(pan_st(fade(high(whoosh(0.22, 1500, 6000, 52, 0.7), 2400), 0.005, 0.04), -0.3), c["ghost_flip"] - 0.08, db(-23))
sfx.add(pan_st(fade(low(thump(0.2, 180, 70, 0.05, 53), 240), 0.002, 0.06), -0.3), c["ghost_flip"] + 0.04, db(-14))   # it lands (low)
firefly_chirp(c["ghost_flip"] + 0.7, 54, up=False, gain=-3)

# ================================================================= 4. two real b's: the left one stalls, strains and kinks
sfx.add(pan_st(whoosh(0.16, 300, 2000, 60), 0.1), SHOT["retest"] - 0.13, db(-28))
st = [s for s in c["strokes"] if s["id"] == "s3L"][0]
bed.add(pan_st(glint(7800, 0.1, 59), -0.3), c["real"] - 0.02, db(-21))
bed.add(pan_st(glint(8400, 0.1, 58), 0.3), c["real"] + 0.03, db(-22))
bed.add(pan_st(fade(high(squeak(0.5, 2300, 2700), 1800), 0.02, 0.08), -0.35), c["stall"], db(-27))     # stuck: a strained squeak
bed.add(pan_st(fade(high(squeak(0.35, 2600, 2200), 1800), 0.02, 0.06), -0.35), c["stall"] + 0.62, db(-29))
bed.add(pan_st(fade(high(boing(0.35, 900.0, 61), 1500), 0.002, 0.05), -0.35), c["stall"] + 0.9, db(-26))  # the kink
# Jammed?: his strain (a low creak under the word), the firefly ties itself in a knot (a slide whistle), falls (a bonk)
sfx.add(pan_st(whoosh(0.14, 300, 2000, 62), 0.0), SHOT["jammed"] - 0.11, db(-28))
bed.add(pan_st(fade(low(creak(0.5, 63, 60, 140), 260), 0.02, 0.06), 0.0), c["strain"], db(-20))
bed.add(pan_st(fade(high(slide_whistle(0.5, 3200, 1500), 1300), 0.01, 0.05), 0.4), c["knot"], db(-25))
bed.add(pan_st(fade(high(boing(0.4, 600.0, 64), 1200), 0.002, 0.06), 0.4), c["knot"] + 0.55, db(-26))
sfx.add(pan_st(whoosh(0.16, 300, 2000, 65), -0.1), SHOT["hates"] - 0.13, db(-28))
sfx.add(pan_st(fade(low(thump(0.14, 200, 90, 0.03, 66), 260), 0.002, 0.05), 0.0), SHOT["hates"] + 0.12, db(-18))   # it lands on the table

# ================================================================= 5. HATES breaking the mirror: it strains... CRACK
bed.add(pan_st(fade(high(riser(max(0.4, c["crack"] - c["push"]), 70, 2000, 7000), 3000), 0.1, 0.02), 0.0), c["push"], db(-27))
sfx.add(pan_st(whoosh(0.12, 300, 2000, 71), 0.0), SHOT["hatesb"] - 0.1, db(-29))
sfx.add(pan_st(fade(high(ice_crack(0.7, 72), 4500), 0.0005, 0.1), 0.0), c["crack"], db(-12))     # the crack (high: on "breaking")
layered_hit(c["crack"] + 0.004, mid=False, gain=1.0)
for k in range(9):                                                                               # the shards fall and tinkle
    tk = c["crack"] + 0.18 + 0.07 * k + 0.02 * (k % 3)
    bed.add(pan_st(fade(high(glass_tink(73 + k, 3600.0 + 420 * (k % 5), 0.12), 3200), 0.0005, 0.04), -0.5 + 0.12 * k), tk, db(-25 - k * 0.4))

# ================================================================= 6. Leonardo: the page, the quill, silence, BACKWARDS
sfx.add(pan_st(whoosh(0.24, 400, 2800, 80), -0.2), SHOT["leo"] - 0.18, db(-16))                # the whip
bed.add(pan_st(fade(high(rustle(0.45, 81), 2500), 0.02, 0.08), 0.25), c["page_in"], db(-21))    # the page floats up
bed.add(pan_st(fade(high(cork_pop(82, 800.0), 3000), 0.0005, 0.03), 0.0), c["lefty_tag"] + 0.05, db(-26))
sfx.add(pan_st(whoosh(0.14, 300, 2000, 83), 0.0), SHOT["leob"] - 0.11, db(-29))
qd = max(0.3, c["hush"] - c["script_on"] - 0.05)
bed.add(pan_st(fade(high(scribble(qd, 84, 9.0), 3600), 0.02, 0.05), -0.1), c["script_on"], db(-22))   # the quill, right to left
# the sting: a stamp slammed on the page (the biggest hit: low thud + high snap around the word), then it flips (a swish + ding)
sfx.add(pan_st(fade(low(L.thump(0.5, 140, 45, 0.16, 85), 220), 0.002, 0.12), 0.0), c["sting"], db(-8))
layered_hit(c["sting"] + 0.004, mid=False, gain=2.0)
mus.add(pan_st(fade(low(L.thump(0.6, 120, 40, 0.2, 86), 180), 0.002, 0.15), 0.0), c["sting"], db(-12))
bed.add(pan_st(fade(high(whoosh(0.22, 1500, 6000, 87, 0.7), 2400), 0.005, 0.04), 0.0), c["unflip"], db(-22))
bed.add(pan_st(fade(high(ding(91, 0.22, 88), 3000), 0.001, 0.06), 0.0), c["unflip"] + 0.08, db(-23))

# ================================================================= 7. the button: Your left hand? Secretly Leonardo.
sfx.add(pan_st(whoosh(0.22, 400, 2600, 90), 0.2), SHOT["button"] - 0.17, db(-17))
bed.add(pan_st(fade(high(whoosh(0.3, 1500, 5200, 91, 0.6), 3800), 0.02, 0.05), -0.2), c["left4"] + 0.1, db(-27))   # the hand comes up
sfx.add(pan_st(whoosh(0.14, 300, 2000, 92), -0.1), SHOT["buttonb"] - 0.11, db(-29))
bed.add(pan_st(fade(high(cork_pop(93, 700.0), 2600), 0.0005, 0.03), -0.1), c["beret"] + 0.02, db(-20))   # the beret: pop
for k, m in enumerate((84, 88, 91)):                                                                     # a tiny harpsichord ta-da
    mus.add(fade(high(harpsi(L.mtof(m), 0.25, 94 + k), 2000), 0.001, 0.05), c["beret"] + 0.04 + 0.055 * k, db(-22), pan=-0.1)
firefly_chirp(c["ffbow"], 97, up=True, gain=-1)

# ================================================================= score: the loop score, stopping dead
BPM, BEAT, BARS = fit_loop(DUR, 96, 124, want=104)
b1 = bar_at(SHOT["onemove"], BEAT)            # the mechanism: lighter, glassy (music box)
b2 = bar_at(SHOT["retest"], BEAT)             # the struggle: minor, tense
b3 = bar_at(SHOT["leo"], BEAT)                # Leonardo: a harpsichord
b4 = bar_at(SHOT["button"], BEAT)             # the button: the groove again, as at frame 1
print(f"loop score: {BARS} bars at {BPM:.1f} BPM (beat {BEAT:.3f} s; bars x 4 x beat = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s); "
      f"sections at {b1:.2f}, {b2:.2f}, {b3:.2f}, {b4:.2f} s")
# his motif (pizzicato: up and back, like a letter drawn and mirrored); the firefly's is the steel pan (its chirps)
HOOK = [(0, 72), (0.5, 76), (1, 79), (1.5, 76), (2, 72), (3, 67)]
PZ = lambda m, d, s: pizz(L.mtof(m), d, s)
MB = lambda m, d, s: music_box(L.mtof(m), d, s)
HP = lambda m, d, s: harpsi(L.mtof(m), d, s)
groove(mus, 0.0, b1, BPM, ["C", "F", "G", "C"], gain=-16.0, seed=70, kick_on=False, snaps=True, padv=True, cutoff=1400)
riff(mus, HOOK, BEAT, 0.0, b1, every=8, inst=PZ, gain=-24, octave=None)
groove(mus, b1, b2, BPM, ["Am", "F", "C", "G"], gain=-17.0, seed=71, kick_on=False, snaps=False, padv=True, cutoff=1100)
riff(mus, [(0, 84), (0.5, 88), (1, 91), (1.5, 88), (2, 96), (3, 91)], BEAT, b1, b2, every=8, inst=MB, gain=-27, octave=None)
groove(mus, b2, b3, BPM, ["Am", "Dm", "E", "Am"], gain=-15.0, seed=72, kick_on=True, snaps=True, padv=True, cutoff=1200)
drone(mus, b2, b3, [45, 52, 57], cutoff=420, gain=-30, seed=73)
groove(mus, b3, b4, BPM, ["C", "G", "Am", "F"], gain=-19.0, seed=74, kick_on=False, snaps=False, padv=True, cutoff=1000)
riff(mus, [(0, 72), (0.25, 76), (0.5, 79), (0.75, 84), (1, 79), (1.25, 76), (2, 74), (2.5, 77), (3, 79)], BEAT, b3, b4, every=4, inst=HP, gain=-21, octave=None)
groove(mus, b4, DUR - 1e-3, BPM, ["C", "F", "G", "C"], gain=-16.0, seed=75, kick_on=False, snaps=True, padv=True, cutoff=1400)
riff(mus, HOOK, BEAT, b4, DUR, every=8, inst=PZ, gain=-24, octave=None)
# the last bar leads into the first: two pizz pickups in the last beat
for k, m in enumerate((67, 71)):
    mus.add(pizz(L.mtof(m), 0.18, 98 + k), DUR - BEAT + k * BEAT / 2, db(-25), pan=0.1)
# the dead stops (direction.md rule 16): "MIRROR" (the ting alone), "FLIPPED", "Jammed?", full silence before the payoff
# (from the end of "notebooks..." to the stamp), "Secretly Leonardo" (the beret's ta-da alone)
silence(mus, [(c["mirror"] - 0.22, c["line_land"] + 0.32),
              (c["flipped"] - 0.12, c["flipped_end"] + 0.12),
              (c["jammed"] - 0.1, c["jammed_end"] + 0.12),
              (c["hush"], c["sting"] - 0.01),
              (c["leo2"] - 0.12, c["leo2_end"] + 0.02)])
# the groove comes back on the bar after the sting; it steps aside for the button's first words (no duck yet after a pause)
mus.x *= (1 - 0.8 * gate(N, [(c["your4"] - 0.08, c["left4"] + 0.12)], smooth=0.05))
# the night steps back for the payoff's silence too
amb.x *= (1 - 0.65 * gate(N, [(c["hush"] - 0.05, c["sting"])], smooth=0.08))
bed.x *= (1 - 0.85 * gate(N, [(c["hush"] + 0.08, c["sting"] - 0.02)], smooth=0.06))

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -13.0, "sfx": -11.0}, duck={"music": 0.72})
