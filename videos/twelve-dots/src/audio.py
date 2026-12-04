"""Can You See All 12 DOTS at Once? 👀 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

The score: a fairground groove fitted to 12 whole bars, so bar 1 comes round as the picture loops. Sections change on bar
lines: the fair (F major) for the test, a sly minor half-time for the brain at work, the fair again, bright, for the win.
Motifs: the marimba riff is his (the fair), a sneaky pizzicato is the goat's, a music box is the painter brain's.
Dead stops: after the test question, on the answer's punch ("brain."), the whole wind-up and throw before BAM (full
silence, then the biggest hit), the goat's wah-wah, and the squeegee before the loop.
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


def wah2(seed=0, d1=0.18, d2=0.27, gap=0.2):
    """a short wah-wah (sfxkit's wahwah in half the time): fits a 0.5 s pause"""
    out = np.zeros(int((gap + d2 + 0.02) * SR))
    for k, (m, d) in enumerate(((58, d1), (57, d2))):
        n = int(d * SR); t = ar(n)
        f = mtof(m) * (1 + (0.02 * np.sin(2 * np.pi * 6 * t) if k == 1 else 0))
        ph = 2 * np.pi * np.cumsum(np.full(n, 1.0) * f) / SR
        y = sum(np.sin(j * ph) / j for j in range(1, 14))
        cut = 300 + 1500 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
        z = np.zeros(n)
        for i0 in range(0, n, 480):
            seg = y[i0:i0 + 480]; z[i0:i0 + len(seg)] = filt(seg, "lowpass", float(cut[i0]))
        i = int((0 if k == 0 else gap) * SR)
        out[i:i + n] += fade(z * np.minimum(1, t / 0.03), 0.01, 0.05)
    return out


def lo(x, f=380):
    """only the bottom of a sound (it can sit under a word)"""
    return filt(x, "lowpass", f)


# ================================================================= ambience
fair = [(0, END["goat"]), (SHOT["look"], END["look"]), (SHOT["payoff"], END["thumbpov"]), (SHOT["button"], DUR)]
head = [(SHOT["brain"], END["brain"]), (SHOT["sharp"], END["paint"])]
amb.x += pan_st(filt(brown(N, 1), "lowpass", 300), 0) * 0.34 * gate(N, fair)               # the fair's crowd, low
amb.x += pan_st(filt(pink(N, 3), "highpass", 6500), 0.3) * 0.05 * gate(N, fair)             # its far sparkle
hum = 0.5 * np.sin(2 * np.pi * 55 * tt) + 0.3 * np.sin(2 * np.pi * 82.4 * tt + 0.4 * np.sin(2 * np.pi * 0.3 * tt))
amb.x += pan_st(lo(hum * (0.8 + 0.2 * np.sin(2 * np.pi * 0.5 * tt)), 240), 0) * 0.20 * gate(N, head)   # inside his head

# ================================================================= whooshes into the cuts
for s in TL["shots"][1:]:
    if s["id"] in ("thumb", "button", "thumbpov"):
        continue   # the whips have their own; the cut over the thumb falls mid-line
    sfx.add(pan_st(whoosh(0.26, 380, 2200, int(s["start"] * 10)), 0), s["start"] - 0.2, db(-20))
for k, w in (("cut_hook", -24), ("cut_rigged", -22), ("cut_paint", -24), ("cut_arm", -24), ("cut_wipe", -22)):
    sfx.add(pan_st(lo(whoosh(0.24, 300, 1600, 77), 900), 0), c[k] - 0.16, db(w))
for t0 in (SHOT["thumb"], SHOT["button"]):   # the whips: all under 380 Hz and over 5 kHz, so a word can follow at once
    _w = whoosh(0.3, 250, 3600, int(t0 * 7), peak=0.6)
    sfx.add(pan_st(lo(_w, 380) + hi(_w, 5000), 0), t0 - 0.22, db(-14))

# ================================================================= the hook: the bulbs, his guesses
for i in range(int(DUR / 0.22)):                     # the chasing bulbs on the rail: tiny ticks, all above 6 kHz
    sfx.add(pan_st(glint(6800 + 300 * (i % 3), 0.04, i), -0.6 + 1.2 * ((i * 0.37) % 1)), i * 0.22, db(-40))
for k in ("g1", "g2", "g3"):
    sfx.add(pan_st(glint(6200, 0.09, 11), 0.35), c[k], db(-26))
    sfx.add(pan_st(lo(blip(600, 300, 0.08, 3), 330), 0.35), c[k], db(-24))

# ================================================================= the goat: its sneaky pizzicato, the coin, the sweat
for i, (dt, m) in enumerate(((0.06, 43), (0.24, 42), (0.42, 41))):
    sfx.add(pan_st(pizz(mtof(m), 0.2, 40 + i), -0.2), SHOT["goat"] + dt, db(-31))
sfx.add(pan_st(hi(white(int(0.5 * SR), 5) * attack_decay(int(0.5 * SR), 0.1, 0.4), 4200), 0.3), c["relax"] - 0.78, db(-30))   # the coin slides
sfx.add(pan_st(glass_tink(3, 2400, 0.12), 0.1), c["relax"] - 0.24, db(-23))                     # into the tin
for i in range(3):
    sfx.add(pan_st(glint(7400, 0.05, 20 + i), (-0.5, 0.5, -0.5)[i]), c["rigged"] + 0.05 + 0.13 * i, db(-30))   # shifty eyes
sfx.add(pan_st(drip(4, 1700), 0.3), c["rigged_end"] + 0.0, db(-26))                               # the sweat drop
sfx.add(pan_st(lo(thump(0.12, 420, 110, 0.03, 8), 300), -0.3), c["relax"] + 0.27, db(-19))      # the sign pops up (a wooden tok, under the word)

# the flash-forward: in, and a soft thud out
sfx.add(pan_st(whoosh(0.2, 600, 3000, 91), 0), c["ff"] - 0.04, db(-20))
sfx.add(pan_st(lo(thump(0.16, 300, 60, 0.05, 2), 250), 0), c["ff"] + 0.6, db(-22))

# ================================================================= the brain: caught
sfx.add(pan_st(hi(glint(5600, 0.1, 31)), 0), c["brain"], db(-26))
_th = c["brain_end"] + 0.02                                                                         # the hitstop
sfx.add(pan_st(filt(snap(51), "highpass", 1800), 0.0), _th, db(-20))
sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), _th + 0.004, db(-17))
sfx.add(pan_st(scratch(0.28, 2), 0.0), _th + 0.03, db(-20))                                       # the record scratch

# ================================================================= stare, sharp, blur, paint
sfx.add(pan_st(lamp_pip(1568, 0.1, 5), -0.2), c["dot_end"] + 0.03, db(-22))                       # the ring
sfx.add(pan_st(key_click(4), 0.2), c["only"] - 0.12, db(-22))                                     # the headlamp clicks on
sfx.add(pan_st(lo(pad([110, 165], c["blur_end"] - c["only"] + 2.5, 0.4, 300, 6), 260), 0), c["only"], db(-28))   # its hum
sfx.add(pan_st(glint(6600, 0.09, 41), 0.3), c["sharp"], db(-26))                                  # SHARP
for i, (dt, m) in enumerate(((0.02, 84), (0.12, 88))):                                           # the brain's music box
    sfx.add(pan_st(fade(music_box(mtof(m), 0.2, 50 + i), 0.002, 0.06), 0.25), c["sharp_end"] + dt, db(-29))
sfx.add(pan_st(lo(whoosh(0.7, 200, 900, 61), 380), 0), c["rest"] - 0.05, db(-20))                # the blur swirls in
for i, k in enumerate((c["blurw"], c["blurw"] + 0.12)):
    sfx.add(pan_st(glint(6400, 0.08, 60 + i), (-0.3, 0.3)[i]), k, db(-27))
sfx.add(pan_st(blip(900, 1400, 0.1, 7), 0.3), c["blur_end"] + 0.03, db(-21))                     # the "?"
_t0, _t3 = c["fills"] - 0.05, c["grid1_end"] - 0.05
for r in range(3):                                                                                # the roller's three sweeps
    a = _t0 + r * (_t3 - _t0) / 3
    n = int((_t3 - _t0) / 3 * SR)
    sw = white(n, 70 + r) * attack_decay(n, 0.08, 0.5)
    sfx.add(pan_st(lo(sw, 360) * 1.6 + hi(sw, 5400) * 0.5, (-0.4, 0.4, -0.4)[r]), a, db(-22))
sfx.add(pan_st(glint(6000, 0.09, 81), 0.2), c["more"], db(-26))

# ================================================================= the payoff: the bucket, the throw, SPLAT, BAM
sfx.add(pan_st(lo(gurgle(0.3, 9, 14), 320), 0), c["lose"] + 0.25, db(-26))                       # the slosh as he winds up
sfx.add(pan_st(lo(whoosh(0.36, 180, 800, 93), 380), 0), c["throw"], db(-16))                     # the throw (under "grid")
sfx.add(pan_st(splash(0.3, 12, 1.0), 0), c["hit"], db(-15))                                        # SPLAT, in the pause
# BAM: the dots pop as she says it; only the bottom and the top on the word, the big hit right after it
sfx.add(pan_st(lo(kick(1.0), 240), 0), c["bam"], db(-15))
sfx.add(pan_st(glint(7000, 0.12, 91), 0), c["bam"], db(-24))
_bh = E_bam = c["bam"] + 0.42                                                                       # just after "BAM."
sfx.add(pan_st(filt(snap(52), "highpass", 1800), 0.0), _bh, db(-18))
sfx.add(pan_st(filt(filt(kick(1.0), "highpass", 300), "lowpass", 950), 0.0), _bh + 0.004, db(-8))
sfx.add(cymbal(53, 0.9), _bh + 0.01, db(-24))
sfx.add(pan_st(alarm_bell(0.34, 4, 26.0, 2300.0), 0.2), _bh + 0.02, db(-17))                     # the winner's bell
for i in range(10):                                                                               # confetti
    sfx.add(pan_st(glint(6000 + 250 * i, 0.06, 100 + i), -0.8 + 0.16 * i), _bh + 0.05 * i, db(-31))
_r0, _r1 = c["bam"] + 0.42, c["all"] + 0.3
for i in range(12):                                                                               # the twelve rings, counted
    sfx.add(pan_st(glint(6400 + 120 * i, 0.05, 140 + i), -0.6 + 0.11 * i), _r0 + i * (_r1 - _r0) / 12, db(-29))
sfx.add(pan_st(wah2(3), -0.3), c["twelve2_end"] + 0.02, db(-29))                                  # the goat's wah-wah

# ================================================================= the thumb
sfx.add(pan_st(glint(6400, 0.1, 111), 0.4), SHOT["thumb"] + 0.3, db(-26))                       # thumbs up
sfx.add(pan_st(glint(6800, 0.08, 112), 0), c["about"], db(-27))                                  # ARM'S LENGTH
sfx.add(pan_st(glint(6600, 0.09, 113), 0.3), c["thumb"], db(-26))                                # SHARP
for i in range(6):                                                                                # the brain's brush dabs
    sfx.add(pan_st(lo(thump(0.06, 400, 120, 0.02, 120 + i), 300), -0.5), SHOT["thumbpov"] + 0.2 + 0.35 * i, db(-26))
sfx.add(pan_st(glint(6200, 0.08, 114), -0.4), c["arms"], db(-27))                                # GUESSED

# ================================================================= the button: the squeegee, and back to frame 0
n = int((c["count"] + 0.3 - c["now"]) * SR)
sq = np.sin(2 * np.pi * np.cumsum(5600 + 600 * np.sin(2 * np.pi * 7 * ar(n))) / SR) * attack_decay(n, 0.05, 0.3)
sfx.add(pan_st(hi(sq, 5000), 0), c["now"] - 0.05, db(-30))
sfx.add(pan_st(glint(6200, 0.09, 130), 0.35), DUR - 0.42, db(-27))                               # the guess "7" again

# ================================================================= score: the loop grid, sections on bar lines
BPM, BEAT, BARS = fit_loop(DUR)
BAR = 4 * BEAT
print(f"score: {BARS} bars at {BPM:.1f} BPM (bar {BAR:.3f} s), {BARS} x 4 x {BEAT:.4f} = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f}")
b_mech, b_pay, b_thumb = bar_at(c["only"], BEAT), bar_at(SHOT["payoff"], BEAT), bar_at(SHOT["thumb"], BEAT)
groove(mus, 0.0, b_mech, BPM, ["F", "Bb", "C", "F"], gain=-5, seed=10)
groove(mus, b_mech, b_pay, BPM, ["Dm", "Bb", "Gm", "A"], gain=-7, seed=11, half=True, cutoff=1000, snaps=False)
groove(mus, b_pay, b_thumb, BPM, ["F", "C", "Bb", "C"], gain=-4, seed=12, sixteen=True)
groove(mus, b_thumb, DUR - 1e-4, BPM, ["F", "Bb", "C", "F"], gain=-5, seed=13)
riff(mus, [(0, 77), (0.75, 81), (1.5, 84), (2.5, 82), (3, 81), (3.5, 77), (4, 79), (4.75, 82), (5.5, 86), (6.5, 84), (7, 82), (7.5, 79)],
     BEAT, 0.0, b_mech, every=8, inst=lambda m, d, s: marimba(mtof(m), d, s), gain=-21)
riff(mus, [(0, 77), (0.75, 81), (1.5, 84), (2.5, 82), (3, 81), (3.5, 77)], BEAT, b_pay, DUR, every=8,
     inst=lambda m, d, s: marimba(mtof(m), d, s), gain=-22)
shaker(mus, b_pay, b_thumb, BEAT)
mus.add(pan_st(marimba(mtof(72), 0.3, 7), -0.2), DUR - BEAT, db(-22))   # the pickup into bar 1
mus.add(pan_st(marimba(mtof(76), 0.3, 8), 0.2), DUR - BEAT / 2, db(-22))
silence(mus, [
    (0.0, 0.42),                                         # the first word alone (the loop comes back on bar 1 after it)
    (c["g3"] - 0.04, c["relax"] + 0.3),                # the test: the viewer tries
    (c["brain"] - 0.02, c["brain_end"] + 0.32),         # the answer's punch, and its record scratch
    (c["grid1_end"] - 0.02, _bh - 0.01),                 # full silence before the payoff, then the biggest hit
    (c["twelve2_end"] + 0.01, c["spot2"]),               # the goat's wah-wah, and the music back after "That sharp"
    (c["now"] - 0.05, c["again"] - 0.05),                # the squeegee
])

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -12.5})
