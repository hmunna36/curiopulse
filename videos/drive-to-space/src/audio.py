"""You Could DRIVE to Space in an Hour 🚗 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
One sound per character: the car is a low engine (it revs over the loop's seam, so the end runs into frame 1), the dog's
ears are a flutter that thins with the air and a sad slide whistle when they fall, the sky is a road-trip groove that
runs out of air on the way up (it gets darker and thinner with the height), space is a music box over a drone.
The score is fitted to whole bars, so it is on bar 1 again when the picture loops.
Rule: a sound that lives in the speech band goes in a pause; on a word only what is under 250 Hz or above 5.2 kHz.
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


def edges(y, lo=250, hi=5200):
    """only what is under `lo` Hz and above `hi` Hz: a sound that can sit on a spoken word"""
    return filt(y, "lowpass", lo) + filt(y, "highpass", hi)


def hi_only(y, f=5200):
    return filt(y, "highpass", f)


def low(y, f=230):
    return filt(y, "lowpass", f)


def sub(t, gain, f0=95, f1=36, dur=0.5, tau=0.24, seed=0, pan=0.0):
    sfx.add(pan_st(low(thump(dur, f0, f1, tau, seed), 190), pan), t, gain)


def cut(t, seed, gain=-22.0, f1=2500, on_word=True):
    w = whoosh(0.24, 500, f1, seed)
    sfx.add(pan_st(hi_only(w * 2.0, 4200) if on_word else w, 0), t - 0.16, db(gain))


def shimmer(t0, t1, bus, gain, seed=0, rate=26.0, lo=5600, hi=8600):
    """a run of glints (all above 5 kHz): a sparkle that can sit on words"""
    r = np.random.default_rng(seed)
    k, t = 0, t0
    while t < t1:
        bus.add(glint(float(r.uniform(lo, hi)), 0.08, seed + k), t, gain * float(r.uniform(0.6, 1.0)), pan=float(r.uniform(-0.6, 0.6)))
        t += float(r.exponential(1.0 / rate))
        k += 1


def rev(dur, f0, f1, seed=0, strain=0.0):
    """the car's engine: a low growl gliding f0 -> f1 Hz (it shifts gear once), harmonics through a soft clip"""
    n = int(dur * SR)
    u = ar(n) / dur
    f = f0 + (f1 - f0) * u ** 1.3
    f = f * (1 - 0.18 * np.clip((u - 0.55) * 12, 0, 1) * np.exp(-np.clip(u - 0.55, 0, None) * 9))   # the gear change
    f = f * (1 + 0.02 * np.sin(2 * np.pi * 7 * ar(n)) + strain * 0.04 * np.sin(2 * np.pi * 23 * ar(n)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph + 0.7 * k) / k ** 1.1 for k in range(1, 16))
    y = y * (0.75 + 0.25 * np.sin(2 * np.pi * 29 * ar(n) + np.sin(2 * np.pi * 3 * ar(n))))
    return np.tanh(1.6 * y) / np.tanh(1.6)


# ================================================================= the grid (whole bars: bar 1 again when it loops)
BPM, BEAT, BARS = fit_loop(DUR, bars=None, want=114.0)
BAR = 4 * BEAT
nb = lambda t: bar_at(t, BEAT, 1)                                  # noqa: E731  the nearest beat
nbar = lambda t: bar_at(t, BEAT, 4)                                # noqa: E731  the nearest bar line
next_beat = lambda t: BEAT * np.ceil(t / BEAT - 1e-6)              # noqa: E731
next_bar = lambda t: BAR * np.ceil(t / BAR - 1e-6)                 # noqa: E731
PEEL_STOP = c["the2"] - 0.18                                       # between "thin" and "as the peel": full silence from here
print(f"score: {BARS} bars at {BPM:.2f} bpm (bar {BAR:.3f} s)")

# ================================================================= ambience: one bed per place
meadow = [(0, END["hook"]), (SHOT["rise"], END["rise"]), (SHOT["snacks"], DUR)]
sky = [(SHOT["answer"], END["line100"]), (SHOT["steep"], END["jet"]), (SHOT["black"], END["black"])]
cabin = [(SHOT["nav"], END["nav"]), (SHOT["its"], END["its"]), (SHOT["limp"], END["limp"]), (SHOT["drive"], END["months"]), (SHOT["snacks"], DUR - 0.4)]
amb.x += pan_st(filt(pink(N, 1), "bandpass", [140, 520]) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * tt)), 0.1) * 0.9 * gate(N, meadow)   # a breeze
amb.x += pan_st(hi_only(pink(N, 2), 6200), -0.2) * 0.08 * gate(N, meadow)                               # grass
# the wind of the climb: loud low down, thinner and thinner with the height, gone where the sky goes black
thin = np.interp(tt, [SHOT["answer"], SHOT["half"], SHOT["jet"], c["goes"], c["black"]], [1.0, 0.75, 0.5, 0.2, 0.0])
amb.x += pan_st(hi_only(pink(N, 3), 5600), 0.0) * 0.35 * thin * gate(N, sky)
amb.x += pan_st(filt(brown(N, 4), "lowpass", 210), 0.0) * 1.3 * thin * gate(N, sky)
amb.x += pan_st(filt(brown(N, 5), "lowpass", 170), 0) * 0.55 * gate(N, cabin)                          # the car's cabin hum
amb.x *= 1 - 0.97 * gate(N, [(PEEL_STOP, c["peel"] - 0.01)], smooth=0.03)   # full silence before the payoff

# ================================================================= the engine over the loop's seam: the end revs into frame 1
_pre = DUR - (c["loopcut"] - 0.17)                                # it starts just before the cut to the side view
_eng = rev(_pre + END["hook"] + 0.15, 62, 150, 11, strain=1.0)
_eng = fade(filt(_eng, "lowpass", 230, 4) * np.concatenate([np.linspace(0.35, 1.0, int(_pre * SR)), np.ones(len(_eng) - int(_pre * SR))]), 0.04, 0.12)
_k = int(_pre * SR)
sfx.add(pan_st(_eng[:_k], 0.0), DUR - _pre, db(-9))
sfx.add(pan_st(_eng[_k:], 0.0), 0.0, db(-9))
sfx.add(pan_st(fade(hi_only(white(int(0.5 * SR), 12), 5600) * np.linspace(1, 0.2, int(0.5 * SR)), 0.01, 0.1), 0.2), 0.0, db(-24))   # tyres bite the ramp
sfx.add(pan_st(fade(hi_only(white(int(0.16 * SR), 13), 5400), 0.005, 0.05), 0.2), DUR - 0.16, db(-26))      # ... the same bite, before the seam
sub(c["up"], db(-10), 80, 40, 0.6, 0.3, 14)                                                      # UP: it digs in and goes
sfx.add(pan_st(hi_only(riser(0.5, 15, 2000, 9000), 5200), 0), c["up"] - 0.2, db(-17))
sfx.add(pan_st(hi_only(whoosh(0.5, 2000, 9000, 16), 4800), 0), c["up"] + 0.05, db(-15))

# ================================================================= 2. the road on end; the cow looks up
cut(SHOT["rise"], 21, -20)
sfx.add(pan_st(fade(filt(rev(1.2, 120, 90, 22), "lowpass", 230, 4), 0.05, 0.4), 0.0), SHOT["rise"], db(-16))  # the car, far up the road
sfx.add(pan_st(edges(fade(yawn_voice(0.46, 104, 150, 23, 0.4, ((520, 600), (800, 950))), 0.03, 0.08), lo=260), 0.35), c["hour"] - 0.08, db(-8))   # the cow's jaw drops: mmm? (on the word: its low hum only)
bed.add(tweet(24, 5800), SHOT["rise"] + 0.05, db(-24), pan=-0.5)

# ================================================================= 3. the sat-nav: tap, the pin, the bobble head
cut(SHOT["nav"], 31, -21)
bed.add(glint(6600, 0.08, 32), c["youre"] - 0.02, db(-13), pan=0.1)                             # the tap (on the word: high)
shimmer(c["space1"], c["space1"] + 0.4, bed, db(-9), 33, 34)                                   # the pin pops
sub(c["space1"], db(-9), 140, 60, 0.18, 0.06, 34)
sfx.add(pan_st(boing(0.36, 260, 35), 0.4), c["space1_end"] + 0.03, db(-18))                     # the bobble head, in the pause

# ================================================================= 4. up through the clouds; the flash-forward of the whole Earth
sfx.add(pan_st(whoosh(0.3, 300, 2200, 41), 0), SHOT["answer"] - 0.32, db(-14))                  # the burst (in the pause before "Space")
sfx.add(pan_st(fade(hi_only(white(int(0.5 * SR), 42), 5400) * np.linspace(1, 0, int(0.5 * SR)) ** 2, 0.005, 0.05), 0), SHOT["answer"], db(-17))
sfx.add(pan_st(hi_only(whoosh(0.18, 2500, 9000, 43), 3500), 0), c["ff"] - 0.06, db(-11))       # into the flash...
sfx.add(pan_st(whoosh(0.2, 2600, 500, 44), 0), SHOT["line100"] - 0.16, db(-13))                # ... and out (in the pause)

# ================================================================= 5. up the road to the dashed line
sfx.add(pan_st(hi_only(ratchet(c["away"] - SHOT["line100"], 6, 14, 51, edges=True), 5000), 0.3), SHOT["line100"], db(-21))   # posts
sfx.add(pan_st(hi_only(riser(c["away"] - SHOT["line100"], 52, 1500, 8000), 5000), 0), SHOT["line100"], db(-23))
shimmer(c["away"] - 0.05, c["away"] + 0.3, bed, db(-13), 53, 30)                                # SPACE STARTS HERE
sfx.add(pan_st(ding(88, 0.3, 54, 1.0), 0.2), c["away_end"] + 0.02, db(-19))                     # (in the pause)

# ================================================================= 6. "It's just..." the shrug
cut(SHOT["its"], 61, -24)
sfx.add(pan_st(hi_only(rustle(0.3, 62), 5400), -0.2), c["just"] + 0.02, db(-18))

# ================================================================= 7. STEEP: dead stop, the sign slams up, the hitstop, the car, the crow
sub(c["steep"] + 0.06, db(-5), 120, 34, 0.7, 0.32, 71)                                          # SLAM (on the word: edges only)
sfx.add(pan_st(low(kick(1.3), 240), 0), c["steep"] + 0.06, db(-7))
sfx.add(pan_st(filt(crack(0.3, 72), "highpass", 5200), -0.2), c["steep"] + 0.06, db(-10))
_cy = cymbal(73, 1.0)
sfx.add(np.stack([hi_only(_cy[k], 5400) for k in range(2)]) if getattr(_cy, "ndim", 1) == 2 else pan_st(hi_only(_cy, 5400), 0), c["steep"] + 0.07, db(-17))
sfx.add(pan_st(hi_only(creak(0.4, 74, 120, 260), 5000), -0.3), c["steep"] + 0.16, db(-17))    # the bracket wobbles
sfx.add(pan_st(hi_only(np.tanh(2.2 * whoosh(0.42, 900, 9000, 75, peak=0.35)) / np.tanh(2.2), 4800), 0.3), c["steep"] + 0.36, db(-14))   # the car goes by (on the word: the air only)
sfx.add(pan_st(fade(honk(0.2, 760, 560, 76), 0.005, 0.05), -0.3), c["steep_end"] + 0.02, db(-17))  # CAW (in the pause)
sfx.add(pan_st(flutter(0.34, 77), -0.3), c["steep_end"] + 0.06, db(-21))

# ================================================================= 8. three minutes: the ears flap, weaker
cut(SHOT["three"], 81, -22, on_word=False)
_fl = flutter(END["three"] - SHOT["three"], 82, edges=True)
sfx.add(pan_st(hi_only(_fl, 5000) * np.linspace(1.0, 0.55, len(_fl)), 0.2), SHOT["three"], db(-11))

# ================================================================= 9. half the air: the climber, the car, then the column
cut(SHOT["half"], 91, -16)
sfx.add(pan_st(hi_only(chop(92, 0.7), 5000), -0.4), SHOT["half"] + 0.02, db(-16))             # the flag goes in
sfx.add(pan_st(hi_only(flutter(1.0, 93), 5200), -0.4), SHOT["half"] + 0.08, db(-24))
sfx.add(pan_st(hi_only(np.tanh(2 * whoosh(0.4, 400, 6000, 94, peak=0.4)) / np.tanh(2), 4200), 0.4), c["halfair"] + 0.08, db(-14))   # zoom
bed.add(glint(7200, 0.1, 95), c["halfair"] + 0.42, db(-15), pan=-0.4)                           # his double take
sfx.add(pan_st(hi_only(whoosh(0.3, 3000, 9000, 96), 4500), 0), c["cut_halfwide"] - 0.1, db(-20))
shimmer(c["cut_halfwide"] + 0.05, c["cut_halfwide"] + 0.3, bed, db(-15), 97, 24)               # the labels
sub(c["below"], db(-12), 110, 50, 0.3, 0.12, 98)                                               # the bracket pulses on "below"

# ================================================================= 10. half an hour: a jumbo jet, a passenger, her coffee
_jt = filt(pink(int(1.4 * SR), 101), "bandpass", [80, 240]) * np.sin(np.pi * np.linspace(0, 1, int(1.4 * SR))) ** 0.7
sfx.add(pan_st(fade(_jt, 0.1, 0.2), -0.2), SHOT["jet"] - 0.25, db(-7))                         # the jet's roar (low)
sfx.add(pan_st(fade(hi_only(pink(int(1.2 * SR), 102), 6000), 0.2, 0.3), -0.2), SHOT["jet"], db(-27))
sfx.add(pan_st(hi_only(np.tanh(2 * whoosh(0.3, 600, 7000, 103, peak=0.4)) / np.tanh(2), 4500), -0.4), c["hour2"] + 0.22, db(-13))   # zip
sfx.add(pan_st(hi_only(splash(0.3, 104, 0.5), 5000), 0.2), c["hour2"] + 0.42, db(-18))         # her coffee goes up
sfx.add(pan_st(glass_tink(105, 3100, 0.12), 0.2), c["hour2_end"] + 0.03, db(-18))              # ... and the cup (in the pause)

# ================================================================= 11. the sky goes black; headlights on
sfx.add(pan_st(whoosh(0.22, 1800, 400, 111), 0), SHOT["black"] - 0.32, db(-23))
sfx.add(pan_st(hi_only(lock_snap(112), 5000), 0.1), c["goes"], db(-12))                        # click: the headlights
bed.add(glint(5800, 0.12, 113), c["goes"] + 0.03, db(-14))

# ================================================================= 12. BLACK: the ears drop; a sad slide whistle
bwomp(sfx, c["black"], 33, -9.0)                                                               # the deep drop under BLACK
sfx.add(pan_st(slide_whistle(0.46, 1100, 330), 0.35), c["black_end"] + 0.03, db(-17))          # the ears fall (in the pause)
sub(c["black_end"] + 0.45, db(-15), 140, 70, 0.12, 0.05, 121, 0.35)                            # ... flop

# ================================================================= 13. the pull-back to the whole Earth
sfx.add(pan_st(edges(fade(whoosh(1.6, 3000, 250, 131, peak=0.25), 0.1, 0.4), lo=240, hi=5400) * 1.6, 0), SHOT["skin"] - 0.05, db(-18))   # the pull-back (on words: edges)
shimmer(c["thin1"] - 0.05, c["thin1"] + 0.3, bed, db(-10), 132, 26)                            # ALL OUR AIR

# ================================================================= 14. shrink it into his hand; it becomes an apple
sfx.add(pan_st(whoosh(0.28, 2400, 500, 141), 0), SHOT["apple"] - 0.3, db(-16))
sfx.add(pan_st(hi_only(slide(8200, 5600, c["apple"] - c["earth2"], 0.0, None, 1), 5000), 0), c["earth2"], db(-21))   # shrinking
sub(c["apple"], db(-11), 160, 70, 0.2, 0.07, 142)                                               # pop (on "apple": low and high)
sfx.add(pan_st(hi_only(crack(0.12, 143), 5400), 0), c["apple"], db(-14))
sfx.add(pan_st(marimba(mtof(84), 0.3, 144), 0.2), c["apple_end"] + 0.02, db(-17))             # (in the pause)

# ================================================================= 15. FULL SILENCE ... THE PEEL: the biggest hit of the Short
sub(c["peel"], db(-3.5), 110, 30, 0.9, 0.42, 151)
sfx.add(pan_st(low(kick(1.4), 240), 0), c["peel"], db(-6))
sfx.add(pan_st(filt(crack(0.3, 152), "highpass", 5200), 0), c["peel"], db(-10))
_cy = cymbal(153, 1.4)
sfx.add(np.stack([hi_only(_cy[k], 5200) for k in range(2)]) if getattr(_cy, "ndim", 1) == 2 else pan_st(hi_only(_cy, 5200), 0), c["peel"], db(-14))
shimmer(c["peel"] + 0.02, c["peel"] + 0.5, bed, db(-12), 154, 44)
sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0), c["peel_end"] + 0.02, db(-17))

# ================================================================= 16. the Moon: thirty Earths away
cut(SHOT["moon"], 161, -22, on_word=False)
sub(c["moon"], db(-13), 150, 70, 0.2, 0.08, 162)
bed.add(glint(7400, 0.14, 163), c["moon"] + 0.02, db(-13))
sfx.add(pan_st(hi_only(slide(5600, 8600, 0.4, 0.0, None, 1), 5200), 0.3), c["moon"] + 0.04, db(-23))   # the dotted line
for k, m in enumerate((67, 74)):                                                                # though? (in the pause)
    mus.add(pan_st(pizz(mtof(m), 0.3, 164 + k), 0.2 * (k - 0.5)), c["though"] + 0.38 + 0.13 * k, db(-14))

# ================================================================= 17. RECALCULATING: the hours count up; the bobble head sags
cut(SHOT["drive"], 171, -23)
for k, t_ in enumerate((c["drive"] + 0.05, c["drive"] + 0.3, c["nonstop"] + 0.05)):
    bed.add(beep(5800 + 300 * (k % 2), 0.07), t_, db(-17), pan=0.1)
_tk = Bus()
ticking(c["nonstop"], c["nonstop_end"] - 0.2, _tk, db(-13), 6, 26, 172)
sfx.x += np.stack([hi_only(_tk.x[k], 5000) for k in range(2)])                                  # the hours tick by (on the words: high)
sfx.add(pan_st(slide_whistle(0.13, 900, 520), 0.4), c["nonstop_end"] + 0.0, db(-17))          # the bobble head sags

# ================================================================= 18. five MONTHS: the hair and the beard grow in a blink
sfx.add(pan_st(hi_only(hair_zip(0.42, True, 181, 26), 5000), 0), c["months"] - 0.02, db(-12))
sub(c["months"], db(-10), 120, 50, 0.3, 0.12, 182)
sfx.add(pan_st(boing(0.4, 120, 183), 0.0), c["months_end"] + 0.03, db(-19))                    # (in the pause)

# ================================================================= 19. pack snacks: the bag, the thumb
cut(SHOT["snacks"], 191, -22, on_word=False)
sfx.add(pan_st(hi_only(crumple(0.4, 192), 5200), 0.4), c["pack"] - 0.06, db(-14))              # the bag pops up
sub(c["pack"], db(-14), 170, 80, 0.12, 0.05, 193, 0.4)
bed.add(glint(6400, 0.1, 194), c["snacks"] + 0.05, db(-13), pan=-0.3)                           # the thumb
bed.add(tweet(195, 5600), c["snacks_end"] + 0.04, db(-33), pan=0.5)
sfx.add(pan_st(whoosh(0.22, 500, 2400, 196), 0), c["loopcut"] - 0.16, db(-21))                  # into the side view

# ================================================================= the score
CH_A = ["F", "C", "Dm", "Bb"]


def wood(m, d, s_):
    return marimba(mtof(m), d, s_)


# A: the road trip (the hook to "It's just..."), dead before STEEP
s_stop1 = c["steep"] - 0.16
groove(mus, 0.0, s_stop1, BPM, CH_A, gain=-4, seed=10)
riff(mus, [(0, 77), (0.5, 81), (1, 84), (2, 86), (2.5, 84), (3, 81), (4, 79), (4.5, 81), (5, 84), (6, 77)], BEAT, t0=0.0, t1=s_stop1, every=8, gain=-21)
# B: the climb, from the bar after STEEP: the same groove, running out of air (darker, thinner, quieter) to BLACK
s_b = next_beat(c["three"] + 0.1)                                 # back after "Three": the climb
s_stop2 = c["black"] - 0.2
climb = Bus()
groove(climb, s_b, s_stop2, BPM, ["Dm", "Bb", "F", "C"], gain=-4, seed=12)
riff(climb, [(0, 81), (1, 84), (2, 86), (3, 84)], BEAT, t0=s_b, t1=s_stop2, every=4, gain=-22)
_air = np.interp(tt, [s_b, SHOT["half"], SHOT["jet"], c["goes"], s_stop2], [1.0, 0.85, 0.6, 0.35, 0.2])
_lp = np.stack([filt(climb.x[k], "lowpass", 900) for k in range(2)])
mus.x += climb.x * _air + _lp * (1 - _air) * 0.8
# C: space and the Earth: a drone and a music box (no drums), warm for the apple
s_c = next_beat(c["black_end"] + 0.05)
drone(mus, s_c, PEEL_STOP, [41, 48, 53, 57], cutoff=420, gain=-23, seed=20, swell=0.8)
mus.add(fade(pad([mtof(m) for m in (65, 69, 72, 76)], PEEL_STOP - s_c, 0.9, 900, 21), 0.05, 0.3), s_c, db(-27))   # the air of space: a soft pad
# the music box plays in the pauses only (on the words it would sit in the speech band)
gaps = [(a["end"], b_["start"]) for a, b_ in zip(TL["words"], TL["words"][1:]) if b_["start"] - a["end"] >= 0.18 and s_c <= a["end"] < PEEL_STOP - 0.3]
MB = [84, 81, 77, 81, 84, 88, 86, 84, 81, 79, 77, 81]
k = 0
for g0, g1 in gaps:
    for j in range(3 if g1 - g0 > 0.45 else 2 if g1 - g0 > 0.28 else 1):
        t_ = g0 + 0.02 + j * 0.13
        if t_ < g1 - 0.06:
            mus.add(pan_st(music_box(mtof(MB[k % len(MB)]), 0.45, 30 + k), 0.25 * (-1) ** k), t_, db(-19))
            k += 1
print(f"space: {k} music-box notes in {len(gaps)} pauses")
# D: the Moon and the long drive: the groove comes back light, then plods with the hours
s_m = next_beat(c["peel_end"])                                    # the Moon: a low drone
s_d = next_beat(c["though"] + 0.33)                              # the road again, after "though?"
drone(mus, s_m, s_d + 0.1, [38, 45, 50], cutoff=300, gain=-22, seed=22, swell=0.3)
s_stop3 = c["months"] - 0.08
groove(mus, s_d, next_beat(c["drive"] - 0.1), BPM, ["Bb", "C"], gain=-6, seed=14, kick_on=False)
groove(mus, next_beat(c["drive"] - 0.1), s_stop3, BPM, ["Dm", "Bb"], gain=-6, seed=16, half=True)
# E: pack snacks: the last bar, on its dominant, into bar 1 of the hook
s_e = next_bar(c["months_end"] - 0.02)
groove(mus, s_e, DUR, BPM, ["C"], gain=-4, seed=18)
for k, m in enumerate((72, 76)):                                                                 # the pickup into bar 1
    mus.add(pan_st(wood(m, 0.2, 40 + k), 0.2), DUR - BEAT / 2 + k * BEAT / 4, db(-19))

# ================================================================= the dead stops (each 0.25 s or more)
silence(mus, [(s_stop1, s_b),                                    # STEEP
              (s_stop2, s_c),                                    # BLACK
              (PEEL_STOP, s_m),                                  # full silence before "the peel", then the hit
              (s_stop3, s_e)])                                   # MONTHS
print(f"stops: STEEP {s_stop1:.2f}-{s_b:.2f}, BLACK {s_stop2:.2f}-{s_c:.2f}, PEEL {PEEL_STOP:.2f}-{s_m:.2f} (groove back {s_d:.2f}), MONTHS {s_stop3:.2f}-{s_e:.2f}")
master(WORK, sfx, bed, mus, amb, levels={"music": -10.5, "sfx": -5.0, "voice": -3.0, "amb": -17.0})
