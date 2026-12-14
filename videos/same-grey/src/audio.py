"""Which Square Is DARKER: A or B? ♟️ Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

The score: a camp-night groove fitted to whole bars, so bar 1 comes round as the picture loops. Sections change on bar
lines: G major for the test, a sly minor half-time for the brain at work, full silence for the slide, a bright section
for "twins", the sly minor again for the brain's slider, a soft night for the clothesline, the camp groove for the end.
Motifs: the marimba riff is his (the test), a sneaky pizzicato is the raccoon's, a music box is the brain's.
Dead stops: the first word, the test (the viewer looks), the answer's punch ("PHOTOSHOPPED"), the whole slide before
"twins" (full silence, then the biggest hit), the STILL WHITE stamp, and the button.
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

sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()
c = C


def hi(x, f=5200):
    """only the top of a sound (it can sit under a word)"""
    return filt(x, "highpass", f)


def lo(x, f=380):
    """only the bottom of a sound (it can sit under a word)"""
    return filt(x, "lowpass", f)


# ================================================================= ambience
camp = [(0, END["same"]), (SHOT["slide"], END["back"]), (SHOT["shirts"], DUR)]
head = [(SHOT["brain"], END["brain"]), (SHOT["lighten"], END["lighten"])]
amb.x += pan_st(filt(brown(N, 1), "lowpass", 220), 0) * 0.22 * gate(N, camp)                # the night air, low
amb.x += pan_st(hi(crackle(N, 9, 5, 1800, 7000), 5000), 0.4) * 0.05 * gate(N, camp)            # the campfire, far right
crickets(0.0, DUR, amb, -34, seed=3, f=5200, rate=1.3)                                          # crickets, above the voice
hum = 0.5 * np.sin(2 * np.pi * 55 * tt) + 0.3 * np.sin(2 * np.pi * 82.4 * tt + 0.4 * np.sin(2 * np.pi * 0.3 * tt))
amb.x += pan_st(lo(hum * (0.8 + 0.2 * np.sin(2 * np.pi * 0.5 * tt)), 240), 0) * 0.18 * gate(N, head)   # inside his head

# ================================================================= whooshes into the cuts
WHIPS = (SHOT["answer"], SHOT["shirts"], SHOT["button"])
for s in TL["shots"][1:]:
    if s["start"] in WHIPS:
        continue
    _w = whoosh(0.26, 380, 2200, int(s["start"] * 10))
    sfx.add(pan_st(lo(_w, 380) + hi(_w, 4500), 0), s["start"] - 0.2, db(-21))
for k in ("cut_ab", "cut_screen", "cut_meter"):
    _w = whoosh(0.22, 300, 1600, int(c[k] * 13))
    sfx.add(pan_st(lo(_w, 380) + hi(_w, 5000), 0), c[k] - 0.16, db(-23))
for t0 in WHIPS:   # the whips: all under 380 Hz and over 5 kHz, so a word can follow at once
    _w = whoosh(0.3, 250, 3600, int(t0 * 7), peak=0.6)
    sfx.add(pan_st(lo(_w, 380) + hi(_w, 5000), 0), t0 - 0.22, db(-14))

# ================================================================= the hook: his eyes, A ... B
sfx.add(pan_st(glint(6400, 0.08, 1), -0.4), c["qa"] - 0.02, db(-25))
sfx.add(pan_st(glint(7000, 0.08, 2), 0.3), c["qb"] - 0.02, db(-25))
for i in range(int(DUR / 0.25)):                     # the string lights on the seam: tiny ticks, all above 6.5 kHz
    sfx.add(pan_st(glint(6800 + 300 * (i % 3), 0.04, 50 + i), -0.6 + 1.2 * ((i * 0.37) % 1)), i * 0.25, db(-43))

# ================================================================= the answer: the raccoon's card, the stamp
sfx.add(pan_st(lo(thump(0.12, 420, 110, 0.03, 8), 300), -0.4), c["ans"] - 0.06, db(-19))       # its card pops up (a wooden tok)
for i, (dt, m) in enumerate(((0.0, 55), (0.16, 54), (0.32, 55))):                                # its sneaky pizzicato, after "right?"
    sfx.add(pan_st(pizz(mtof(m), 0.2, 40 + i), -0.3), c["right"] + 0.42 + dt, db(-30))
sfx.add(pan_st(lo(thump(0.18, 300, 70, 0.05, 9), 260), 0), c["grey"] - 0.06, db(-16))          # SAME GREY thumps on the card, with "grey"
sfx.add(pan_st(hi(glint(6200, 0.1, 9)), 0), c["grey"] - 0.06, db(-25))
sfx.add(pan_st(glint(6600, 0.08, 10), 0.2), c["same"] - 0.04, db(-27))                           # the two rings

# the flash-forward: in, and a soft thud out
_ff = TL["camera"]["flash"][0]
sfx.add(pan_st(hi(whoosh(0.2, 600, 3000, 91), 3000), 0), _ff[0] - 0.04, db(-21))
sfx.add(pan_st(lo(thump(0.16, 300, 60, 0.05, 2), 250), 0), _ff[0] + _ff[1], db(-22))

# ================================================================= the brain: caught photoshopping
for i in range(5):                                                                                # it is typing
    sfx.add(pan_st(key_click(60 + i), 0.3), SHOT["brain"] + 0.08 + 0.11 * i, db(-27))
_th = c["photo"] + 0.25                                                                           # the hitstop
sfx.add(pan_st(filt(snap(51), "highpass", 1800), 0.0), _th, db(-20))
sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), _th + 0.004, db(-17))
sfx.add(pan_st(scratch(0.28, 2), 0.0), c["it"] + 0.02, db(-20))                                  # the record scratch (after "it.")
sfx.add(pan_st(lo(thump(0.14, 500, 90, 0.03, 12), 340), 0.2), c["it"] + 0.12, db(-15))          # the lid slams
# (no whistle: the gap between "it." and "Slide" is 0.4 s, and the brain's grin carries it)

# ================================================================= the slide: peel, glide, TWINS
sfx.add(pan_st(hi(page_rip(0.16, 3), 2500), 0.1), c["slide"] - 0.22, db(-22))                   # B peels off the board
_n = int((c["twins"] - 0.15 - c["sb"]) * SR)
_gl = white(_n, 21) * attack_decay(_n, 0.25, 0.6)
sfx.add(pan_st(lo(_gl, 300) * 1.6 + hi(_gl, 6000) * 0.4, -0.2), c["sb"], db(-26))               # it glides across
sfx.add(pan_st(lo(thump(0.1, 600, 160, 0.02, 22), 260), -0.3), c["twins"] - 0.12, db(-20))     # it lands beside A
sfx.add(pan_st(lo(kick(1.0), 220), 0), c["twins"] + 0.03, db(-16))                               # a low thump on the word
_bh = c["twins_end"] + 0.03                                                                       # the biggest hit: just after "twins."
sfx.add(pan_st(filt(snap(52), "highpass", 1800), 0.0), _bh, db(-18))
sfx.add(pan_st(filt(filt(kick(1.0), "highpass", 300), "lowpass", 950), 0.0), _bh + 0.004, db(-8))
sfx.add(hi(cymbal(53, 0.6), 5000), _bh + 0.01, db(-22))
sfx.add(pan_st(glint(6800, 0.12, 61), -0.4), _bh + 0.02, db(-21))                               # two matching sparkles
sfx.add(pan_st(glint(6800, 0.12, 62), 0.4), _bh + 0.12, db(-21))
sfx.add(pan_st(lo(thump(0.12, 300, 90, 0.03, 31), 300), -0.5), _bh + 0.25, db(-21))            # the raccoon's card drops
# B slides home and seats with a click
_n = int((c["back_end"] + 0.08 - c["back_w"]) * SR)
sfx.add(pan_st(lo(white(_n, 23) * attack_decay(_n, 0.3, 0.6), 300) * 1.6, 0.2), c["back_w"] - 0.1, db(-26))
sfx.add(pan_st(key_click(33), 0.1), c["back_end"] + 0.12, db(-20))

# ================================================================= the brain's slider
_t0, _t1 = c["sees"] - 0.1, c["shadow2"] + 0.55                                                  # the lasso, ant by ant
for i in range(8):
    sfx.add(pan_st(glint(7200, 0.03, 80 + i), -0.5 + i * 0.12), _t0 + i * (_t1 - _t0) / 8, db(-33))
sfx.add(pan_st(hi(blip(700, 2400, 0.55, 5), 1800), 0.2), c["lightens"] - 0.02, db(-26))         # BRIGHTNESS up
sfx.add(pan_st(glint(6600, 0.1, 99), 0.3), c["lightens"] + 0.1, db(-25))                        # LIGHTER!

# ================================================================= the clothesline and the meter
sfx.add(pan_st(lo(rustle(0.5, 4), 600), -0.3), SHOT["shirts"] + 0.1, db(-24))                   # the shirts flap
sfx.add(pan_st(glint(6400, 0.08, 120), -0.3), c["shirt"], db(-27))                               # WHITE
sfx.add(pan_st(glint(6800, 0.08, 121), 0.3), c["shirt"] + 0.25, db(-27))                         # BLACK
sfx.add(pan_st(hi(glint(7000, 0.05, 41), 4000), -0.3), c["less"] - 0.1, db(-27))                # the eyedropper samples the white shirt
sfx.add(pan_st(lo(bloop(240, 120, 0.14), 380), -0.3), c["less"] + 0.02, db(-24))                  # its chip pops out
sfx.add(pan_st(hi(glint(7200, 0.05, 42), 4000), 0.3), c["black"] - 0.1, db(-27))                # ...and the black one
sfx.add(pan_st(lo(bloop(260, 130, 0.14), 380), 0.3), c["black"] + 0.02, db(-24))
_w = whoosh(0.3, 300, 1800, 77)
sfx.add(pan_st(lo(_w, 380) + hi(_w, 5000), 0), c["lamp"] - 0.2, db(-24))                          # the chips slide side by side
sfx.add(pan_st(glint(6600, 0.1, 43), -0.2), c["lamp"] + 0.18, db(-26))                            # LESS / MORE (above the voice)
sfx.add(pan_st(glint(7000, 0.1, 44), 0.2), c["lamp"] + 0.3, db(-26))
sfx.add(pan_st(lo(thump(0.18, 300, 70, 0.05, 43), 260), 0), c["look_white"] + 0.0, db(-16))    # STILL WHITE
sfx.add(pan_st(hi(glint(6400, 0.1, 44)), 0), c["look_white"] + 0.02, db(-25))

# ================================================================= the button: the raccoon's A again, and back to frame 0
sfx.add(pan_st(lo(thump(0.12, 420, 110, 0.03, 50), 300), -0.4), c["help"] - 0.02, db(-19))    # its card pops up again
for i, (dt, m) in enumerate(((0.0, 55), (0.16, 54), (0.32, 55))):                                # its pizzicato, in the pause
    sfx.add(pan_st(pizz(mtof(m), 0.2, 60 + i), -0.3), c["help_end"] + 0.08 + dt, db(-29))
sfx.add(pan_st(glint(6200, 0.09, 130), 0.35), DUR - 0.42, db(-28))

# ================================================================= score: the loop grid, sections on bar lines
BPM, BEAT, BARS = fit_loop(DUR)
BAR = 4 * BEAT
print(f"score: {BARS} bars at {BPM:.1f} BPM (bar {BAR:.3f} s), {BARS} x 4 x {BEAT:.4f} = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f}")
b_brain = bar_at(SHOT["brain"], BEAT)
b_twin = bar_at(c["twins"], BEAT)
b_mech = bar_at(SHOT["lighten"], BEAT)
b_line = bar_at(SHOT["shirts"], BEAT)
b_end = bar_at(SHOT["button"], BEAT)
groove(mus, 0.0, b_brain, BPM, ["G", "C", "D", "G"], gain=-5, seed=10)
groove(mus, b_brain, b_twin, BPM, ["Em", "C", "Am", "B"], gain=-7, seed=11, half=True, cutoff=1000, snaps=False)
groove(mus, b_twin, b_mech, BPM, ["G", "D", "C", "D"], gain=-4, seed=12, sixteen=True)
groove(mus, b_mech, b_line, BPM, ["Em", "C", "Am", "B"], gain=-7, seed=13, half=True, cutoff=1000, snaps=False)
groove(mus, b_line, b_end, BPM, ["C", "G", "Am", "D"], gain=-8, seed=14, cutoff=900, snaps=False)
groove(mus, b_end, DUR - 1e-4, BPM, ["G", "C", "D", "G"], gain=-5, seed=15)
riff(mus, [(0, 79), (0.75, 83), (1.5, 86), (2.5, 84), (3, 83), (3.5, 79), (4, 81), (4.75, 84), (5.5, 88), (6.5, 86), (7, 84), (7.5, 81)],
     BEAT, 0.0, b_brain, every=8, inst=lambda m, d, s: marimba(mtof(m), d, s), gain=-21)
riff(mus, [(0, 79), (0.75, 83), (1.5, 86), (2.5, 84), (3, 83), (3.5, 79)], BEAT, b_end, DUR, every=8,
     inst=lambda m, d, s: marimba(mtof(m), d, s), gain=-22)
shaker(mus, b_twin, b_mech, BEAT)
mus.add(pan_st(marimba(mtof(74), 0.3, 7), -0.2), DUR - BEAT, db(-22))   # the pickup into bar 1
mus.add(pan_st(marimba(mtof(78), 0.3, 8), 0.2), DUR - BEAT / 2, db(-22))
_stops = [
    (0.0, 0.42),                                         # the first word alone (the loop comes back on bar 1 after it)
    (c["qa"] - 0.08, c["ans"] + 0.12),                  # the test: the viewer looks from A to B
    (c["photo"] - 0.02, c["it"] + 0.3),                 # the answer's punch, its hitstop and the slam
    (c["slide"] - 0.1, _bh - 0.01),                      # full silence before the payoff, then the biggest hit
    (c["look_white"] - 0.08, c["white_end"] + 0.25),    # STILL WHITE
    (c["help"] - 0.05, c["help_end"] + 0.55),            # the button: the raccoon's A again
]
silence(mus, _stops)
print("dead stops:", ", ".join(f"{a:.2f}-{b:.2f}" for a, b in _stops))

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -12.5})
