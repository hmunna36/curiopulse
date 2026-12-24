"""Can You Cross Your RING Finger Over the Middle? 🤞 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

Inside a claw machine in an arcade: a hum under 200 Hz, far-off game blips above 5.4 kHz. The motifs: the CLAW is a servo whine and a
chain; the ELEVATOR is a hall bell (DING), a winch, and LIFT MUSIC (a sleepy bossa on marimba) that comes on whenever the two fingers are
shut in together; the POINTER is a harp-like run of its own; the DOCTOR is a pizzicato tiptoe. The hook: a snap and a chime as the
fingers cross; two climbs with a boing as the ring finger slips; "Stuck?": the claw takes the teddy (clunk, winch, a squeezed toy);
the car drops in: DING (hitstop); two buttons, a tug of war of winches, a power-down and two puffs of steam on "nope"; lift music under
"They ride TOGETHER"; sunglasses (a glint), a velvet rope, a smooth glide down; the lucky pair clicks; the doctor pops out of the
pile (pop, toys squeak); a lens; a tick; a light runs down the arm; full silence, then BONK on the elbow (the biggest hit), a zap up
the arm and a SNAP; the claw's servo creeping down behind them; the grab on "it."; the loop. The score is the loop score.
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
DUR = TL["duration"]
N = int(round(DUR * SR))
L.set_length(N)
tt = ar(N)
sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()   # bed = SFX that duck harder under the voice
c = C


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def high(y, f=5200.0):
    return filt(y, "highpass", f)


def edges(y, lo=240.0, hi=5200.0):
    """what is under lo and above hi: a sound that can sit ON a spoken word"""
    return filt(y, "lowpass", lo) + filt(y, "highpass", hi)


def low_thud(t, gain, f=150.0, dur=0.3, tau=0.1):
    bed.add(thump(dur, f, f * 0.3, tau), t, db(gain))


def fwip(t, gain, seed=0, pan=0.0, dur=0.14):
    bed.add(pan_st(fade(high(whoosh(dur, 1800, 7000, seed, 0.5)), 0.004, 0.04), pan), t, db(gain))


def shimmer(t, gain, n=7, seed=0, pan=0.0, step=0.05, f0=5600.0, df=360.0):
    for i in range(n):
        bed.add(pan_st(glint(f0 + df * i, 0.08, seed + i), pan - 0.2 + 0.07 * i), t + step * i, db(gain))


def cutwhoosh(t, gain=-25, seed=0, pan=0.0):
    sfx.add(pan_st(fade(high(whoosh(0.16, 500, 5200, seed, 0.6), 2400), 0.004, 0.05), pan), t - 0.1, db(gain))


def winch(t, dur, gain, seed=0, up=True, whole=False, pan=0.1):
    """the elevator's motor: a ratchet over a hum that climbs or sinks; whole = for a pause"""
    a, b = (70.0, 118.0) if up else (118.0, 66.0)
    n = int(dur * SR)
    f = np.linspace(a, b, n)
    hum = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)
    bed.add(pan_st(fade(filt(hum, "lowpass", 235), 0.03, 0.06), pan), t, db(gain))
    r0, r1 = (16.0, 30.0) if up else (30.0, 15.0)
    bed.add(pan_st(fade(ratchet(dur, r0, r1, seed, True), 0.01, 0.04), pan), t, db(gain - 1))
    if whole:
        sfx.add(pan_st(fade(filt(ratchet(dur, r0, r1, seed + 1, False), "bandpass", (500, 3200)), 0.01, 0.05), pan), t, db(gain - 7))


def hallbell(t, gain, f=1318.5, dur=0.5, on_word=False, pan=0.0):
    y = norm(bell(f, dur, 0.2) + 0.55 * bell(f * 2.0, dur, 0.14) + 0.3 * bell(f * 3.01, dur, 0.08))
    if on_word:
        bed.add(pan_st(fade(high(norm(bell(f * 4, dur, 0.16) + bell(f * 5.02, dur, 0.1)), 5000), 0.0005, 0.08), pan), t, db(gain))
    else:
        sfx.add(pan_st(fade(y, 0.0005, 0.08), pan), t, db(gain))


def layered_hit(t, mid=True, gain=0.0):
    sfx.add(pan_st(filt(snap(51), "highpass", 1800 if mid else 5200), 0.0), t, db(-20 + gain))
    if mid:
        sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), t + 0.004, db(-17 + gain))
        sfx.add(cymbal(52, 0.35), t + 0.01, db(-31 + gain))
    else:
        sfx.add(pan_st(filt(kick(0.9), "lowpass", 240), 0.0), t + 0.004, db(-13 + gain))


def snapcross(t, gain, seed=0, whole=False, pan=-0.25):
    """two fingers click over each other"""
    a, b = norm(snap(seed)), 0.6 * norm(knuckle_crack(seed + 1, 1, 0.01, 1500.0, 0.6))
    y = np.zeros(max(len(a), len(b)))
    y[:len(a)] += a
    y[:len(b)] += b
    if whole:
        sfx.add(pan_st(fade(norm(y), 0.0005, 0.03), pan), t, db(gain))
    else:
        bed.add(pan_st(fade(norm(edges(y, 260.0, 4600.0)), 0.0005, 0.03), pan), t, db(gain))


def toy(t, gain, seed=0, whole=False, pan=0.3, f=(1500, 2300)):
    """a plush toy's squeaker"""
    y = squeak(0.13, *f)
    (sfx if whole else bed).add(pan_st(fade(y if whole else high(y, 5000), 0.003, 0.03), pan), t, db(gain))


# ================================================================= ambience: the machine's hum, far-off games
hum = norm(filt(brown(N, 3), "lowpass", 170) * (0.85 + 0.15 * np.sin(2 * np.pi * tt / DUR * 5)))
amb.x += pan_st(hum, 0.0) * 0.26
rg = np.random.default_rng(4)
for i in range(int(DUR / 0.62)):                                      # blips from the arcade, all above 5.4 kHz
    tb = 0.12 + i * 0.62 + 0.2 * rg.random()
    if tb < DUR - 0.4:
        for j in range(3):
            amb.add(pan_st(glint(5500 + 380 * ((i * 3 + j * 2) % 7), 0.06, 900 + i * 3 + j), 0.8 * (-1) ** i), tb + 0.07 * j, db(-37))

# ================================================================= 1. Cross your fingers for luck.
low_thud(0.0, -17, 120.0, 0.24, 0.07)
fwip(c["snap1"] - 0.1, -18, 3, -0.3)
snapcross(c["snap1"], -9, 4)                                                                  # they click over each other
low_thud(c["snap1"], -15, 170.0, 0.16, 0.04)
shimmer(c["snap1"] + 0.03, -19, 6, 10, -0.2, 0.045)
shimmer(c["luck"] + 0.02, -17, 8, 20, 0.0, 0.05, 5400.0, 420.0)
sfx.add(pan_st(fade(music_box(L.mtof(88), 0.3, 21), 0.001, 0.08), -0.2), c["luck_end"] + 0.01, db(-23))   # a lucky chime (in the pause)
sfx.add(pan_st(fade(music_box(L.mtof(93), 0.26, 22), 0.001, 0.08), 0.2), c["luck_end"] + 0.1, db(-24))

# ================================================================= 2. Now your RING finger over the MIDDLE!
fwip(c["open1"] - 0.02, -19, 30, 0.0, 0.2)
bed.add(pan_st(glint(6200, 0.1, 31), 0.2), c["ring"], db(-14))                                # its label
bed.add(pan_st(fade(filt(creak(0.34, 32, 60, 130), "lowpass", 230), 0.02, 0.05), 0.0), c["climb1"], db(-13))   # up it goes
fwip(c["over"] - 0.12, -17, 33, 0.1, 0.2)
bed.add(pan_st(fade(edges(boing(0.26, 170.0, 34), 230.0, 5000.0), 0.002, 0.06), 0.15), c["slip1"], db(-6))     # ... and slips
fwip(c["slip1"] - 0.02, -14, 35, 0.2, 0.1)
bed.add(pan_st(fade(filt(creak(0.6, 36, 55, 150), "lowpass", 230), 0.02, 0.1), 0.0), c["climb2"], db(-11))     # again, harder
bed.add(pan_st(fade(high(creak(0.5, 37, 90, 200), 5000), 0.02, 0.1), 0.0), c["climb2"], db(-17))

# ================================================================= 3. Stuck? (the claw takes the teddy)
cutwhoosh(SHOT["stuck"], -25, 40)
sfx.add(pan_st(fade(creak(0.3, 41, 110, 240), 0.01, 0.06), -0.2), c["middle_end"] + 0.06, db(-22))              # his finger straining (pause)
sv = servo(c["grab"] - c["claw0"] - 0.04, 420.0, 260.0, 42, False)
sfx.add(pan_st(fade(filt(sv, "bandpass", (300, 2600)), 0.04, 0.05), 0.4), c["claw0"] + 0.06, db(-25))          # the claw's motor, down
bed.add(pan_st(fade(edges(lock_snap(43), 260.0, 4800.0), 0.0005, 0.03), 0.4), c["grab"], db(-8))              # clunk
low_thud(c["grab"], -10, 120.0, 0.22, 0.06)
toy(c["grab"] + 0.03, -11, 44)
sfx.add(pan_st(fade(filt(servo(0.4, 250.0, 520.0, 45, False), "bandpass", (300, 2800)), 0.02, 0.06), 0.4), c["stuck_end"] + 0.0, db(-19))   # and up with it (pause)
toy(c["stuck_end"] + 0.06, -21, 46, True, 0.45, (1300, 1900))
sfx.add(pan_st(whoosh(0.24, 300, 2600, 47), -0.2), SHOT["share"] - 0.16, db(-23))                              # the whip

# ================================================================= 4. Those two share an ELEVATOR. (DING)
winch(c["car"], c["ding"] - c["car"], -13, 50, False)                                          # the car comes down
hallbell(c["ding"], -11, 1318.5, 0.5, True)                                                     # DING (its top: the word starts here)
layered_hit(c["ding"] + 0.05, mid=False, gain=-1.0)
low_thud(c["ding"], -9, 100.0, 0.3, 0.09)
bed.add(pan_st(fade(high(chain_jingle(0.3, 51, True)), 0.002, 0.08), 0.1), c["ding"] + 0.05, db(-15))
hallbell(c["elev_end"] + 0.02, -17, 1318.5, 0.36)                                               # ding (alone, in the pause)

# ================================================================= 5. Try again. Ring goes UP, middle goes DOWN... nope.
cutwhoosh(SHOT["again"], -26, 60, 0.1)
bed.add(pan_st(fade(filt(creak(0.4, 61, 60, 150), "lowpass", 230), 0.02, 0.06), 0.0), c["again"], db(-12))
sfx.add(pan_st(fade(creak(0.22, 62, 120, 260), 0.01, 0.05), -0.1), c["again_end"] + 0.04, db(-22))
cutwhoosh(SHOT["up"] - 0.07, -32, 63)
bed.add(pan_st(fade(high(key_click(64)), 0.0005, 0.02), 0.2), c["press_up"], db(-8))           # the UP button
bed.add(pan_st(glint(6400, 0.12, 65), 0.2), c["press_up"] + 0.02, db(-12))
low_thud(c["press_up"], -12, 160.0, 0.16, 0.04)
winch(c["press_up"] + 0.04, 0.22, -14, 66, True)
hallbell(c["up_end"] + 0.03, -20, 1568.0, 0.26, pan=0.2)                                         # (pause)
sfx.add(pan_st(fade(filt(ratchet(0.26, 18.0, 28.0, 67, False), "bandpass", (500, 3000)), 0.01, 0.05), 0.1), c["up_end"] + 0.08, db(-25))
bed.add(pan_st(fade(high(key_click(70)), 0.0005, 0.02), -0.2), c["press_dn"], db(-8))          # the DOWN button
bed.add(pan_st(glint(5500, 0.12, 71), -0.2), c["press_dn"] + 0.02, db(-12))
k, t_ = 0, c["press_dn"] + 0.05
while t_ < c["dead"] - 0.06:                                                                    # the tug of war: up, down, up, down, faster
    d = max(0.075, 0.17 - 0.013 * k)
    winch(t_, d, -11, 72 + k, k % 2 == 0, t_ > c["down_end"] - 0.02, 0.2 * (-1) ** k)
    low_thud(t_, -14, 180.0 if k % 2 == 0 else 130.0, 0.12, 0.03)
    t_ += d
    k += 1
low_thud(c["dead"], -8, 85.0, 0.36, 0.1)                                                       # it dies
bed.add(pan_st(fade(edges(slide(420.0, 90.0, 0.34, 0.0, None), 230.0, 5600.0), 0.005, 0.08), 0.0), c["dead"], db(-10))
bed.add(pan_st(fade(high(gas_hiss(0.4, 90)), 0.005, 0.12), -0.4), c["dead"] + 0.02, db(-17))   # two puffs
sfx.add(pan_st(fade(filt(gas_hiss(0.24, 91), "highpass", 1800), 0.005, 0.1), 0.4), c["nope_end"] + 0.02, db(-22))
sfx.add(pan_st(fade(slide(300.0, 120.0, 0.22, 0.02, None), 0.005, 0.06), 0.0), c["nope_end"] + 0.05, db(-21))   # wah (pause)

# ================================================================= 6. They ride TOGETHER. (lift music: on the music bus, below)
winch(c["go_up"], 0.5, -15, 95, True)
cutwhoosh(c["cut_two"], -30, 97)
low_thud(c["cut_two"] + 0.02, -12, 95.0, 0.22, 0.07)
winch(c["cut_two"] + 0.05, max(0.4, c["arrive"] - c["cut_two"] - 0.08), -19, 98, False)
hallbell(c["go_up"] - 0.01, -15, 1318.5, 0.3, True, -0.2)
hallbell(c["arrive"], -23, 1318.5, 0.24)                                                        # their floor
sfx.add(pan_st(fade(high(whoosh(0.2, 300, 2600, 96), 1500), 0.004, 0.06), 0.2), SHOT["pointer"] - 0.2, db(-29))

# ================================================================= 7. Your pointer? PRIVATE elevator. So the lucky pair? EASY!
bed.add(pan_st(fade(high(pew(0.12, 100, 7600.0, 5200.0), 5000), 0.002, 0.04), 0.1), c["shades"], db(-15))      # the sunglasses slide
sfx.add(pan_st(fade(slide(620.0, 900.0, 0.13, 0.0, None), 0.004, 0.04), 0.1), c["pointer_end"] + 0.02, db(-24))
for i, m in enumerate((79, 83, 86, 91)):                                                       # its own little run (pause)
    sfx.add(pan_st(fade(harpsi(L.mtof(m), 0.2, 101 + i), 0.001, 0.05), 0.15), c["pointer_end"] + 0.06 + 0.055 * i, db(-25))
bed.add(pan_st(fade(high(chain_jingle(0.2, 106, True)), 0.002, 0.05), -0.4), c["vip"], db(-14))                 # the rope's hook
hallbell(c["vip"] + 0.12, -14, 1760.0, 0.4, True, -0.2)
bed.add(pan_st(fade(filt(tone(92.0, 0.62, 0.05, 0.1) * 1.0, "lowpass", 230), 0.05, 0.1), -0.2), c["vip_dn"], db(-15))   # it glides
bed.add(pan_st(fade(high(whoosh(0.6, 900, 3000, 107, 0.4)), 0.1, 0.2), -0.2), c["vip_dn"], db(-21))
hallbell(c["elev2_end"] + 0.04, -20, 1760.0, 0.26, pan=-0.2)
cutwhoosh(SHOT["lucky"], -27, 108)
low_thud(c["duck"], -15, 140.0, 0.2, 0.05)
fwip(c["step"] - 0.04, -15, 109, -0.2, 0.18)
snapcross(c["step"] + 0.14, -10, 110)
shimmer(c["step"] + 0.18, -18, 5, 111, -0.1)
snapcross(c["pair_end"] + 0.03, -19, 112, True)
cutwhoosh(SHOT["easy"], -27, 113)
crash_n = cymbal(114, 0.6)
sfx.add(filt(crash_n[0], "highpass", 5000), c["snap2"], db(-26))
shimmer(c["snap2"], -14, 9, 115, 0.0, 0.05, 5400.0, 420.0)
low_thud(c["snap2"], -11, 130.0, 0.26, 0.07)
sfx.add(pan_st(fade(filt(rustle(0.2, 116), "highpass", 900), 0.01, 0.05), 0.35), c["easy_end"] + 0.02, db(-21))   # something moves in the pile (pause)

# ================================================================= 8. And doctors really use the lucky cross... (it pops out)
sfx.add(pan_st(fade(norm(cork_pop(121, 520.0)), 0.0005, 0.04), 0.25), c["pop"], db(-13))        # POP
low_thud(c["pop"], -9, 170.0, 0.2, 0.06)
for i in range(3):
    toy(c["pop"] + 0.1 + 0.14 * i, -13, 122 + i, False, 0.4 * (-1) ** i)
fwip(c["really"] - 0.1, -16, 125, -0.1, 0.2)                                                   # the lens swings in
bed.add(pan_st(glint(5900, 0.12, 126), -0.2), c["really"] + 0.12, db(-13))
bed.add(pan_st(fade(high(crumple(0.16, 127)), 0.005, 0.04), 0.3), c["cross2"] + 0.06, db(-15))                 # the clipboard
sfx.add(pan_st(fade(high(pen_tick(128), 1800), 0.0005, 0.03), 0.3), c["cross2_end"] + 0.02, db(-15))            # tick (pause)
sfx.add(pan_st(fade(ding(88, 0.16, 129), 0.001, 0.05), 0.3), c["cross2_end"] + 0.1, db(-22))

# ================================================================= 9. to check your FUNNY BONE. (silence, BONK, zap, SNAP)
cutwhoosh(SHOT["nerve"], -27, 130)
shimmer(c["glass"], -16, 8, 131, 0.0)                                                          # his arm turns to glass
bed.add(pan_st(fade(buzz_hi(0.6, 26.0, 132), 0.04, 0.08), 0.1), c["glass"] + 0.06, db(-18))    # the light runs down it (high)
bed.add(pan_st(fade(filt(riser(0.7, 133, 70, 200), "lowpass", 230), 0.05, 0.04), 0.0), c["bone"] - 0.12, db(-15))   # the wind-up (low)
fwip(c["bonk"] - 0.13, -10, 134, 0.2, 0.13)
bk = norm(bonk())
sfx.add(pan_st(fade(np.tanh(2.4 * bk) / np.tanh(2.4), 0.0005, 0.03), 0.0), c["bonk"], db(-12))                  # the hammer: alone, after the word
layered_hit(c["bonk"] + 0.03, True, 3.0)
low_thud(c["bonk"], -5, 82.0, 0.42, 0.12)
zz = zap(0.36, 135, 118.0, False, 0.9)
sfx.add(pan_st(fade(np.tanh(1.8 * norm(zz)) / np.tanh(1.8), 0.01, 0.03), 0.1), c["bonk"] + 0.05, db(-14))        # BZZT: the zap climbs the arm
zz2 = zap(0.24, 136, 160.0, False, 1.1)
sfx.add(pan_st(fade(norm(zz2), 0.005, 0.02), -0.1), c["pulse"], db(-19.5))
snapcross(c["snap3"] + 0.02, -10.5, 137, True, 0.0)                                             # SNAP: the fingers cross by themselves
low_thud(c["snap3"] + 0.02, -10, 160.0, 0.2, 0.05)
for i, m in enumerate((88, 92, 95)):
    sfx.add(pan_st(fade(music_box(L.mtof(m), 0.26, 138 + i), 0.001, 0.08), 0.2 * (-1) ** i), c["snap3"] + 0.08 + 0.055 * i, db(-23))
sfx.add(pan_st(whoosh(0.2, 300, 2600, 141), -0.2), SHOT["says"] - 0.14, db(-26))

# ================================================================= 10. So if your doctor says, "fingers crossed"... DO it.
bed.add(pan_st(fade(high(scribble(0.8, 150, 8.0)), 0.02, 0.06), 0.35), SHOT["says"] + 0.06, db(-17))            # it writes
sv2 = servo(max(0.5, SHOT["doit"] - c["claw2"]), 210.0, 300.0, 151, True)
bed.add(pan_st(fade(sv2, 0.2, 0.05), 0.0), c["claw2"], db(-20))                                 # the claw's motor creeping down (its edges)
sfx.add(pan_st(fade(filt(servo(0.4, 330.0, 260.0, 152, False), "bandpass", (300, 2400)), 0.04, 0.08), 0.0), c["says_end"] + 0.06, db(-25))   # (pause)
bed.add(pan_st(fade(high(cork_pop(153, 900.0), 4800), 0.0005, 0.03), 0.3), c["bubble"], db(-10))               # the bubble
snapcross(c["crossed"] + 0.02, -14, 154, False, 0.3)
sfx.add(pan_st(fade(filt(servo(0.42, 300.0, 230.0, 155, False), "bandpass", (300, 2400)), 0.04, 0.06), 0.0), c["crossed_end"] + 0.06, db(-22))   # nearer (pause)
snapcross(c["snap4"], -8, 156)
low_thud(c["snap4"], -13, 170.0, 0.16, 0.04)
bed.add(pan_st(fade(edges(lock_snap(157), 260.0, 4800.0), 0.0005, 0.03), 0.0), c["got"], db(-7))               # CLUNK: it has him
low_thud(c["got"], -8, 105.0, 0.3, 0.08)
bed.add(pan_st(fade(high(chain_jingle(0.3, 158, True)), 0.002, 0.06), 0.0), c["got"] + 0.04, db(-14))
sfx.add(pan_st(fade(filt(servo(0.36, 240.0, 560.0, 159, False), "bandpass", (300, 2800)), 0.02, 0.05), 0.0), c["it_end"] + 0.02, db(-20))    # up! (after the last word)
sfx.add(pan_st(fade(filt(lock_snap(160), "highpass", 900), 0.0005, 0.03), 0.0), c["drop"], db(-21))            # it lets go
sfx.add(pan_st(fade(slide_whistle(0.2, 1500, 700), 0.004, 0.04), 0.0), c["drop"] + 0.02, db(-29))
low_thud(DUR - 0.25, -11, 130.0, 0.22, 0.06)                                                   # poof: back in the pile

# ================================================================= score: the loop score, stopping dead nine times
BPM, BEAT, BARS = fit_loop(DUR, 104, 122)
bL, bP, bD, bE = (bar_at(c[k_], BEAT, p) for k_, p in (("they", 2), ("private", 2), ("doctors", 2), ("if", 2)))
print(f"loop score: {BARS} bars at {BPM:.1f} BPM (beat {BEAT:.3f} s; bars x 4 x beat = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s); sections at {bL:.2f}, {bP:.2f}, {bD:.2f}, {bE:.2f} s")
groove(mus, 0.0, bL, BPM, ["C", "Am", "F", "G"], gain=-15.0, seed=10, kick_on=True, snaps=True, arp=True)      # the arcade: bouncy
riff(mus, [(0, 84), (0.5, 88), (1, 91), (1.75, 88), (2.5, 86), (3.25, 83)], BEAT, 0.0, bL, every=8, gain=-31)
# the lift music: a sleepy bossa (marimba over a soft two-note bass), only while they are shut in together
k = 0
CH = [(60, 64, 67, 71), (57, 60, 64, 67), (62, 65, 69, 72), (55, 59, 62, 65)]
while bL + k * BEAT / 2 < bP - 0.03:
    t0, ch = bL + k * BEAT / 2, CH[(k // 8) % 4]
    under = -7.0 if c["together"] - 0.14 < t0 < c["together_end"] - 0.08 else 0.0             # it steps back under the word
    if k % 8 in (0, 3, 6):
        for m in ch[1:]:
            mus.add(pan_st(fade(marimba(L.mtof(m + 12), 0.24, 200 + k), 0.002, 0.06), 0.15), t0, db(-22.5 + under))
    if k % 4 == 0 or k % 8 == 3:
        mus.add(pan_st(fade(note(L.mtof(ch[0] - 24 + (7 if k % 8 == 4 else 0)), 0.3, 0.01, 0.2, 300), 0.005, 0.05), 0.0), t0, db(-19))
    n = int(0.05 * SR)
    mus.add(filt(L.white(n, 600 + k), "highpass", 7000) * expdecay(n, 0.014), t0, db(-35 if k % 2 else -32), pan=-0.2)
    k += 1
for (bt, m) in ((0, 79), (1.5, 76), (2, 74), (3.5, 76), (4, 72), (5.5, 74), (6, 76)):
    if bL + bt * BEAT < bP - 0.1:
        tb = bL + bt * BEAT
        mus.add(pan_st(fade(steel_pan(m + 5, 0.32, 260 + int(bt * 2)), 0.002, 0.08), -0.25), tb, db(-21.5 - (8.0 if c["together"] - 0.2 < tb < c["together_end"] - 0.08 else 0.0)))
groove(mus, bP, bD, BPM, ["F", "C", "G", "C"], gain=-15.0, seed=12, kick_on=True, snaps=True, arp=True, sixteen=True)   # the pointer: swagger
groove(mus, bD, bE, BPM, ["Dm", "Am", "Bb", "A"], gain=-15.5, seed=13, kick_on=False, snaps=True, arp=False, cutoff=1000)   # the doctor: tiptoe
k = 0
while bD + k * BEAT / 2 < bE - 0.03:
    m = [50, 57, 53, 57, 50, 56, 53, 57][k % 8]
    mus.add(pan_st(fade(filt(pizz(L.mtof(m), 0.22, 300 + k), "lowpass", 340), 0.002, 0.05), 0.2 * ((-1) ** k)), bD + k * BEAT / 2, db(-20))
    k += 1
groove(mus, bE, DUR - 1e-4, BPM, ["C", "Am", "F", "G"], gain=-15.0, seed=15, kick_on=True, snaps=True, arp=True)   # the arcade again, into bar 1
claps(mus, bP, bD, BEAT, gain=-29)
shaker(mus, 0.0, bL, BEAT, gain=-35)
shaker(mus, bP, DUR, BEAT, gain=-35)
mus.add(pan_st(fade(marimba(L.mtof(79), 0.2, 500), 0.002, 0.05), 0.2), DUR - BEAT, db(-28))   # two pickup notes into bar 1
mus.add(pan_st(fade(marimba(L.mtof(83), 0.18, 501), 0.002, 0.06), -0.2), DUR - BEAT / 2, db(-29))
silence(mus, [(0.0, c["fingers"] + 0.02),
              (c["luck"] - 0.02, c["now"] + 0.1),
              (c["middle"] + 0.1, c["those"] + 0.05),           # the strain, the claw, "Stuck?"
              (c["ding"] - 0.1, c["try"] + 0.05),               # DING
              (c["again_end"] - 0.02, c["ring2"] + 0.17),
              (c["up"] - 0.03, c["middle2"] + 0.05),            # UP
              (c["down_end"] - 0.03, bL),                       # the tug of war, "nope"
              (SHOT["pointer"] - 0.05, c["private"] + 0.05),       # the lift music is cut off dead at the whip
              (c["pair_end"] - 0.02, c["easy"] + 0.2),          # EASY
              (c["easy_end"] - 0.05, c["doctors"] + 0.04),
              (c["cross2_end"] - 0.05, c["if"] + 0.25),         # full silence, then the BONK, the zap, the SNAP
              (c["says_end"] - 0.04, c["fingers2"] + 0.05),
              (c["crossed_end"] - 0.04, c["it_end"] + 0.02)])   # the claw

master(WORK, sfx, bed, mus, amb, levels={"music": -11.0, "sfx": -8.0}, duck={"music": 0.72})
