"""There's a HOLE in Your Phone 🕳️ Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
Three voices that are not words: the raccoon has a sneaky pizzicato, the brain has tiny squeaks, the nose has a honk.
The score is a sly D minor walk (the raccoon's), fitted to whole bars, with eight dead stops.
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


def lo(x, f=360):
    """only the bottom of a sound (it can sit under a word)"""
    return filt(x, "lowpass", f)


def cut(x, dur, tail=0.02):
    """the first `dur` seconds of a sound, faded out (for a short pause)"""
    return fade(np.array(x[..., :int(dur * SR)]), 0.0005, tail)


def put(x, t, g, pan=0.0):
    """a mono sound on the sfx bus at t (seconds), g dB"""
    sfx.add(pan_st(x, pan), t, db(g))


def swish(t, g=-21, dur=0.26, f1=2200, seed=0, pan=0.0, peak=None):
    """a whoosh that leaves the words alone: under 360 Hz and over 5 kHz; it peaks about 0.6 of the way in"""
    w = whoosh(dur, 380, f1, seed) if peak is None else whoosh(dur, 380, f1, seed, peak=peak)
    put(lo(w) + hi(w, 5000), t, g, pan)


def snip(seed=0, f=3400.0):
    """a pair of scissors closing: a short rasp and a click (mono, 0.08 s), soft-clipped so a phone plays it"""
    n = int(0.08 * SR)
    t = ar(n)
    i = int(0.045 * SR)
    y = filt(filt(white(n, seed), "highpass", 2200), "lowpass", 9000) * np.clip(t / 0.045, 0, 1) ** 1.6 * (t < 0.047) * 0.7
    y[i:] += (np.sin(2 * np.pi * f * t[: n - i]) + 0.6 * np.sin(2 * np.pi * f * 1.62 * t[: n - i])) * expdecay(n - i, 0.009)
    y = y / (np.abs(y).max() + 1e-9)
    return fade(np.tanh(2.6 * y) / np.tanh(2.6), 0.001, 0.012)


def tiny(dur, seed, f0=880.0):
    """the brain's voice (and the phone's): a very small squeaky somebody"""
    return gibber(dur, seed, f0, True)


# ================================================================= ambience: the clinic at night, the room, inside his head
clinic = [(0, END["slap"]), (SHOT["shut"], END["shut"]), (SHOT["coat"], DUR)]
room = [(SHOT["room"], END["sees"]), (SHOT["fixed"], c["hello"] + 0.42), (c["boop"], END["nose"])]      # not in the silence before NOSE
headroom = [(SHOT["desk"], END["snip"]), (SHOT["always"], END["edits"])]
rain = hi(pink(N, 4), 5600) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.27 * tt))
amb.x += pan_st(rain, 0.35) * 0.10 * gate(N, clinic)                                            # rain on the window, above the voice
amb.x += pan_st(filt(brown(N, 1), "lowpass", 200), 0) * 0.22 * gate(N, clinic + room)
amb.x += pan_st(0.5 * np.sin(2 * np.pi * 100 * tt) + 0.25 * np.sin(2 * np.pi * 200 * tt), -0.1) * 0.05 * gate(N, clinic)   # the neon's hum
for i in range(int(DUR / 0.5)):                                                                   # the clock on the far wall: tiny ticks
    if any(a <= i * 0.5 < b for a, b in room):
        amb.add(pan_st(hi(key_click(300 + i % 2), 5200), 0.4), i * 0.5, db(-30))
hum = 0.5 * np.sin(2 * np.pi * 55 * tt) + 0.3 * np.sin(2 * np.pi * 82.4 * tt + 0.4 * np.sin(2 * np.pi * 0.3 * tt))
amb.x += pan_st(lo(hum * (0.8 + 0.2 * np.sin(2 * np.pi * 0.5 * tt)), 240), 0) * 0.20 * gate(N, headroom)

# ================================================================= the cuts
WHIPS = (SHOT["windup"], SHOT["desk"])
for s in TL["shots"][1:]:
    if s["start"] in WHIPS or s["id"] in ("slap", "nose", "coat", "phone"):                               # these three cuts are hard on purpose
        continue
    swish(s["start"] - 0.17, -22, 0.24, 2000, int(s["start"] * 10))
for t0 in WHIPS:
    swish(t0 - 0.22, -14, 0.30, 3600, int(t0 * 7), peak=0.6)

# ================================================================= 1 the claim: the raccoon taps the glass
put(hi(glint(6400, 0.06, 1)), 0.0, -27, 0.2)                                                     # the neon, on frame 0
tap = c["claim_hole"] + 0.06
put(lo(thump(0.10, 520, 150, 0.02, 3), 340), tap, -17, -0.3)
put(hi(glass_tink(4, 3400, 0.10), 5000), tap, -23, -0.3)
put(lo(bloop(210, 120, 0.22), 340), tap + 0.05, -25, -0.3)                                         # the hole wobbles

# ================================================================= 2 the fist
swish(c["fist_on"] - 0.36, -19, 0.34, 2600, 21, 0.35, 0.8)
put(lo(thump(0.12, 420, 120, 0.03, 5), 320), c["fist_on"], -17, 0.3)
put(hi(snap(6), 5000), c["fist_on"], -26, 0.3)
put(cut(ratchet(0.2, 26, 46, 7), 0.20), c["fist_end"] + 0.03, -23, 0.3)                           # the telescope: click-click-click

# ================================================================= 3 the phone, the hole, the plan
swish(c["phone_w"] + 0.02, -19, 0.34, 2600, 31, -0.35, 0.75)
put(lo(thump(0.10, 460, 130, 0.03, 8), 320), c["phone_w"] + 0.36, -13, -0.3)
put(hi(glint(6600, 0.06, 14)), c["pop"] + 0.25, -23, -0.3)                                          # his eye, in the dark of it
put(lo(bloop(150, 330, 0.16), 360), c["pop"] - 0.01, -14, -0.3)                                   # pop: a hole in the phone (its low half on the word)
put(hi(cork_pop(5, 900), 4200), c["pop"], -20, -0.3)
put(hi(glint(6900, 0.08, 12)), c["eye_w"] + 0.08, -25, -0.3)                                       # the wink
for i, (dt, m) in enumerate(((0.0, 50), (0.085, 53), (0.17, 49))):                                 # its plan: the sneaky pizzicato
    put(cut(pizz(mtof(m + 12), 0.2, 40 + i), 0.11), c["eye_end"] + 0.015 + dt, -19, -0.35)

# ================================================================= 4 "Relax": it peels off like a sticker
_pd = c["off"] - c["peel"]
put(ratchet(_pd, 60, 150, 17, edges=True), c["peel"], -17, -0.2)                                   # the glue letting go, tick by tick
put(lo(glide(120, 300, _pd, 1.4) * np.linspace(0.2, 1, int(_pd * SR)), 340), c["peel"], -24, -0.2)
put(cut(cork_pop(9, 560), 0.085), c["relax_end"] + 0.005, -12, -0.2)                                 # pok
put(hi(glint(6600, 0.12, 13)), c["relax_end"] + 0.06, -23, -0.1)                                   # the glass is fine

# ================================================================= 5 the raccoon holds it up (it is floppy), and leaps
for i in range(3):                                                                                  # wub, wub, wub: one at the end of each swing
    _t = c["holes"] + 0.171 + 0.3415 * i
    put(lo(bloop(190 - 60 * (i % 2), 120 + 60 * (i % 2), 0.2), 340), _t - 0.06, -16, -0.45 + 0.1 * (i % 2))
    put(hi(whoosh(0.15, 500, 2400, 60 + i), 5200), _t - 0.10, -24, -0.45)
put(cut(slide_whistle(0.2, 620, 1750), 0.19), c["windup"] + 0.09, -21, -0.2)                       # up it goes, between "hole's" and "in"
swish(c["windup"] + 0.28, -20, 0.36, 3000, 71, 0, 0.8)

# ================================================================= 6 HEAD: the slap, and who lives there
_h = c["slap"] + 0.02
put(cut(slap_hit(5), 0.046, 0.012), _h, -6)                                                         # the whole slap in the 0.05 s before the word
put(slap_hit(6, edges=True), _h + 0.012, -12)
put(lo(kick(1.0), 240), _h + 0.004, -9)
put(hi(cymbal(52, 0.5).mean(0), 5200), _h + 0.01, -27)
put(lo(boing(0.55, 118), 300), _h + 0.08, -17)                                                       # his head wobbles
put(lo(bloop(120, 320, 0.16), 360), _h + 0.28, -17)                                                  # the brain comes up
put(hi(glint(6200, 0.1, 15)), _h + 0.40, -25)
put(cut(tiny(0.22, 23, 900), 0.22), c["peekout"] + 0.02, -17, -0.15)                                # "hiya!"
for i in range(3):
    put(cut(squeak(0.05, 1500 + 150 * (i % 2), 2100), 0.05), c["peekout"] + 0.27 + 0.085 * i, -24, -0.2)

# ================================================================= 7, 8 one eye, the other eye
for i, f in enumerate((5400, 6100, 6900)):
    put(glint(f, 0.10, 100 + i), SHOT["room"] + 0.03 + 0.06 * i, -27, -0.4 + 0.3 * i)
for i in range(4):                                                                                  # the lucky cat waves: a tick a wave
    put(hi(key_click(70 + i), 5200), SHOT["room"] + 0.30 + 0.483 * i, -30, 0.1)
put(cut(ding(88, 0.09), 0.08), c["room_end"] + 0.01, -23, 0.1)                                       # its bell
swish(c["theother"] - 0.10, -27, 0.22, 1500, 81, 0.3, 0.75)
put(lo(thump(0.10, 420, 120, 0.03, 18), 320), c["theother"] + 0.24, -20, 0.2)
put(cut(tiny(0.19, 31, 520), 0.185), c["yourphone_end"] + 0.015, -21, 0.1)                             # the phone, playing this very Short

# ================================================================= 9 inside his head
for i, (dt, pan) in enumerate(((0.30, 0.3), (0.60, -0.3), (0.84, 0.3), (c["one"] - 0.10 - c["brain"], 0.0))):   # left, right, left, right: a lid drops
    put(hi(key_click(91 + i), 5200), c["brain"] + dt + 0.02, -25, pan)
    put(lo(thump(0.08, 300 + 40 * (i % 2), 110, 0.025, 33 + i), 300), c["brain"] + dt + 0.05, -19, pan)
put(cut(tiny(0.12, 44, 700), 0.12), c["wants"] + 0.335, -23)                                         # "hm!"
put(lo(bloop(170, 330, 0.12), 360), c["one"] - 0.06, -18, -0.25)                                      # one finger up
put(hi(ding(98, 0.16)), c["one"] - 0.02, -26, -0.25)
put(hi(snip(50), 5200), c["picture"] + 0.10, -15, 0.3)
put(snip(51), c["picture_end"] + 0.025, -15, 0.3)                                                      # snip snip, in the pause
put(snip(52, 3700), c["picture_end"] + 0.135, -14, 0.3)

# ================================================================= 10 cut and paste
for i in range(4):                                                                                    # the scissors run round the cat
    put(hi(snip(53 + i), 5000), c["so"] - 0.01 + 0.13 * i, -20, (-0.3, 0.2, 0.3, -0.2)[i])
swish(c["cuts_end"] - 0.08, -17, 0.26, 3000, 111, 0, 0.75)
_p = c["paste_hit"]
put(cut(slap_hit(8), 0.05, 0.012), _p, -10)
put(slap_hit(9, edges=True), _p + 0.01, -15)
put(lo(kick(0.9), 230), _p + 0.004, -13)
put(meow(0.30, 640, 900, 560, 4), c["pastes_end"] + 0.06, -15.5, 0.05)                                  # the cat in his phone says meow

# ================================================================= 11 "Shut the fist eye...": the raccoon begs
put(lo(bloop(130, 300, 0.14), 340), c["shut"] + 0.20, -19, 0.4)                                        # it pops up
put(hi(squeak(0.18, 5300, 7400), 5200), c["shut"] + 0.27, -20, 0.4)                                    # NOOO!
for i in range(2):
    put(hi(squeak(0.06, 5400, 6600), 5200), c["shut"] + 0.52 + 0.17 * i, -25, 0.4)                     # no, no, no
put(lo(creak(0.2, 6, 60, 110), 320), c["lid"] + 0.02, -12, 0.3)                                        # the lid comes down
put(lo(thump(0.09, 300, 90, 0.03, 19), 280), c["lid"] + 0.20, -13, 0.3)
put(whimper(3), c["lid_end"] + 0.02, -20, 0.35)                                                         # ...please?

# ================================================================= 12 "fixed!"
_cl = c["close"] + 0.15
put(hi(whoosh(0.18, 900, 5200, 121), 5000), c["close"], -18)                                           # the hole zips shut
put(lo(thump(0.12, 420, 110, 0.03, 20), 320), _cl, -14)
put(hi(glint(7000, 0.14, 21)), _cl + 0.04, -22, 0.2)
put(hi(glint(6300, 0.12, 22)), _cl + 0.14, -24, -0.2)
for i, m in enumerate((77, 81, 84)):                                                                    # ta-da, small and neat
    put(cut(ding(m, 0.16), 0.15), c["fixed_end"] + 0.02 + 0.05 * i, -23, -0.2 + 0.2 * i)
put(cut(pizz(mtof(62), 0.22, 61) + 0.5 * marimba(mtof(74), 0.22, 61)[: int(0.22 * SR)], 0.16), c["fixed_end"] + 0.26, -21, -0.5)                              # the raccoon is not amused
put(lo(bloop(330, 120, 0.16), 360), c["hello"] - 0.58, -20, -0.5)                                          # he ducks out, on the left...
put(lo(thump(0.08, 280, 100, 0.03, 36), 300), c["hello"] - 0.02, -17, 0.45)                               # ...and lands on the right
put(cut(ding(88, 0.2, bright=0.8), 0.16), c["fixed_end"] + 0.47, -21, 0.3)                              # ding-dong: somebody at the door
put(cut(ding(84, 0.24, bright=0.8), 0.20), c["fixed_end"] + 0.63, -21, 0.3)

# ================================================================= 13 "And hello, NOSE!": silence, then the biggest thing in the Short
swish(c["hello"] - 0.26, -21, 0.32, 1600, 131, 0, 0.6)                                                  # the phone goes down
put(hi(cut(sniff(0.2, 139, edges=True), 0.2), 5000), c["hello"] + 0.24, -23, -0.6)                      # something at the edge sniffs, then nothing
NOSE_DB = -12.0
_n = c["nose_in"]                                                                                       # it lands in the last 0.06 s of the silence
put(hi(whoosh(0.14, 900, 6000, 133), 5000), _n - 0.10, -16, -0.3)
_N = np.zeros(int(0.8 * SR))
for _q, _g in ((thump(0.12, 1000, 170, 0.045, 29), 1.0), (kick(1.0), 0.8), (boing(0.8, 84), 0.5)):
    _q = np.asarray(_q)[: len(_N)]; _N[: len(_q)] += _g * _q / (np.abs(_q).max() + 1e-9)
_N = np.tanh(1.8 * _N) / np.tanh(1.8)                                                                    # thick, not peaky: the bus is peak-normalised
_w = int(0.05 * SR); _L = lo(_N, 330); _L[:_w] *= np.linspace(0, 1, _w)
put(cut(_N, 0.058, 0.012), _n, NOSE_DB, -0.1)                                                            # the whole hit before the word...
put(_L, _n, NOSE_DB - 1, -0.1)                                                                           # ...its low end and its wobble under it
put(hi(cymbal(54, 0.7).mean(0), 5400), _n + 0.01, -20)
for i in range(2):                                                                                       # it sniffs
    put(sniff(0.2, 140 + i, edges=True), c["nose"] + 0.46 + 0.26 * i, -21, -0.2)
_b = c["boop"]
put(honk(0.26, 430, 300, 3), _b, -6.5, 0.05)                                                              # HONK
put(lo(kick(0.8), 240), _b, -14)
put(cut(snicker(8, 330, 1), 0.08), _b + 0.265, -19, 0.35)                                                 # heh

# ================================================================= 14 "It's always there": the same nose in every picture
for i, k in enumerate(("its", "always", "there")):
    t0 = c[k] + 0.06
    put(lo(bloop(240 + 30 * i, 130, 0.12), 340), t0, -12, -0.3 + 0.3 * i)
    put(hi(honk(0.1, 520 + 60 * i, 420, 30 + i), 5000), t0, -17, -0.3 + 0.3 * i)
put(cut(honk(0.10, 560, 470, 41), 0.09), c["there_end"] + 0.05, -17.5, -0.25)                               # honk honk, very small
put(cut(honk(0.10, 660, 560, 42), 0.09), c["there_end"] + 0.18, -17.5, 0.25)

# ================================================================= 15 "Your brain edits it out": the patch, and the sneeze
swish(c["patch"] - 0.22, -20, 0.24, 2200, 151, 0.2, 0.8)
put(cut(slap_hit(12), 0.05, 0.012), c["patch"], -9, -0.2)
put(lo(thump(0.10, 420, 120, 0.03, 23), 320), c["patch"], -17, -0.2)
for i in range(2):
    put(lo(thump(0.07, 360, 130, 0.02, 24 + i), 300), c["patch"] + 0.14 + 0.2 * i, -14, -0.1)            # pat, pat
put(hi(glint(6500, 0.1, 25)), c["out"] + 0.06, -25, 0.3)                                                  # so pleased with itself
_c = c["choo"]
_ah = breath(0.27, 7) * 0.8
_v = yawn_voice(0.27, 300.0, 470.0, 5, 0.35)
put(fade(_ah[: int(0.27 * SR)] + 0.6 * _v[: int(0.27 * SR)] * np.linspace(0.1, 1, int(0.27 * SR)), 0.01, 0.01), _c - 0.28, -13, -0.2)   # ah... ah...
_sn = sneeze(9, 250.0)[int(0.13 * SR):]                                                                    # ...CHOO
put(np.tanh(1.8 * _sn) / np.tanh(1.8), _c, -9, -0.15)
put(lo(kick(0.9), 260), _c, -13)
put(cut(squelch(0.16, 8), 0.14), _c + 0.16, -17, 0.3)                                                     # splat, on the brain's face

# ================================================================= 16 the coat
put(cut(pizz(mtof(62), 0.2, 63) + 0.5 * marimba(mtof(74), 0.2, 63)[: int(0.2 * SR)], 0.10), SHOT["coat"] + 0.01, -20, 0.0)                                    # the raccoon, alone
_o = c["open"]
put(cut(whoosh(0.22, 500, 3200, 161), 0.19), _o - 0.06, -17)
put(hi(rustle(0.3, 9), 5000), _o, -20)
put(cut(ding(93, 0.10), 0.07), _o + 0.04, -20, 0.2)                                                         # ka-
put(hi(ding(98, 0.35)) * 1.4, _o + 0.11, -19, 0.2)                                                          # -ching
put(hi(jingle(0.3, 5), 5200), _o + 0.11, -24, 0.2)
put(hi(glint(7200, 0.14, 26)), c["pay"] + 0.06, -22, 0.15)                                                  # the wink
put(hi(glint(6100, 0.18, 27)), c["raccoon"] - 0.06, -19, 0.05)                                              # the gold tooth

# ================================================================= 17 a fresh hole goes on: frame 0
_s = c["stick"]
swish(_s - 0.26, -19, 0.28, 2800, 171, -0.3, 0.85)
put(slap_hit(15, edges=True), _s, -13, -0.3)
put(lo(bloop(150, 330, 0.16), 360), _s + 0.02, -15, -0.3)
put(hi(glint(6900, 0.08, 28)), _s + 0.28, -26, -0.3)                                                        # the eye in it opens
put(hi(key_click(95), 5200), _s + 0.36, -26, -0.35)                                                          # the pointer comes out

# ================================================================= score: the raccoon's sly walk, on a grid of whole bars
BPM, BEAT, BARS = fit_loop(DUR)
BAR = 4 * BEAT
print(f"score: {BARS} bars at {BPM:.1f} BPM (bar {BAR:.3f} s), {BARS} x 4 x {BEAT:.4f} = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f}")
b_eyes = bar_at(SHOT["room"], BEAT)
b_shut = bar_at(c["shut"], BEAT)
b_nose = bar_at(SHOT["always"], BEAT)
b_end = bar_at(SHOT["coat"], BEAT)
assert 0 < b_eyes < b_shut < b_nose < b_end < DUR - 1.0, (b_eyes, b_shut, b_nose, b_end)
groove(mus, 0.0, b_eyes, BPM, ["Dm", "Gm", "A", "Dm"], gain=-5, seed=10)
groove(mus, b_eyes, b_shut, BPM, ["F", "C", "Bb", "C"], gain=-6, seed=11, cutoff=1100, snaps=False, sixteen=True)
groove(mus, b_shut, b_nose, BPM, ["Gm", "A"], gain=-6, seed=12, half=True, cutoff=1000)
groove(mus, b_nose, b_end, BPM, ["F", "Bb"], gain=-5, seed=13, sixteen=True)
groove(mus, b_end, DUR - 1e-4, BPM, ["A"], gain=-5, seed=14)
SLY = [(0, 62), (0.75, 65), (1.5, 64), (2, 61), (2.75, 62), (3.5, 57)]                                       # the raccoon's tune
riff(mus, SLY, BEAT, 0.0, b_eyes, every=4, inst=lambda m, d, s: pizz(mtof(m + 12), 0.3, s), gain=-16, octave=-24)
riff(mus, [(0, 73), (0.75, 76), (1.5, 74), (2, 73), (2.75, 69)], BEAT, b_end, DUR - BEAT, every=8, inst=lambda m, d, s: pizz(mtof(m), 0.3, s), gain=-16, octave=-24)
shaker(mus, b_eyes, b_shut, BEAT)
mus.add(pan_st(pizz(mtof(73), 0.22, 7), -0.2), DUR - BEAT, db(-17))                                             # the pickup into bar 1
mus.add(pan_st(pizz(mtof(76), 0.22, 8), 0.2), DUR - BEAT / 2, db(-17))
_stops = [
    (0.0, 0.32),                                             # the first word alone (with the bar's low note, below)
    (c["claim_end"], c["peek"] + 0.17),                     # a breath before the order: "Peek"
    (c["eye_end"] - 0.02, c["holes"] + 0.40),               # its plan, "Relax.", the peel
    (c["windup"] + 0.06, c["one_eye"] + 0.22),              # the leap, HEAD, the wave
    (c["pastes_end"] - 0.02, c["shut"] + 0.02),             # meow
    (c["lid"] + 0.10, c["fixed"] + 0.06),                    # the lid, the whimper
    (c["fixed_end"] - 0.02, c["its"] + 0.16),               # the deadpan, the doorbell, "And hello," the silence, NOSE, the honk
    (c["out_end"] - 0.03, c["so2"] + 0.16),                  # ah... CHOO, splat, the coat
]
silence(mus, _stops)
mus.add(pan_st(lo(pizz(mtof(38), 0.45, 9), 260) * 1.3, 0.0), 0.0, db(-15))                                         # bar 1 lands on frame 0, so the loop has no seam
print("dead stops:", ", ".join(f"{a:.2f}-{b:.2f}" for a, b in _stops))

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -13.5}, duck={"music": 0.74})
