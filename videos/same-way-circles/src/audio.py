"""Can You Circle Both Fingers the SAME Way? 🔄 Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
Every effect goes through fx(): whole in the pauses, only its edges (under 260 Hz, above 5.2 kHz) while she speaks.
The score: 14 bars at 120 BPM = 28 s, so bar 1 comes round on frame 0. His motif is a pizzicato, the hamster's is a
barrel organ; when two fingers become ONE whisk they play in unison.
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


def fx(y, t, gain, pan=0.0, bus=None, lowk=1.0, highk=1.0):
    """a sound that steps round the words: whole where nobody speaks, only its edges where she does"""
    y = np.asarray(y, float)
    i = int(round(t * SR))
    if i < 0:
        y, i = y[-i:], 0
    y = y[:max(0, N - i)]
    if not len(y):
        return
    m = PAUSE[i:i + len(y)]
    e = lowk * low(y) + highk * high(y)
    (bus or sfx).add(pan_st(fade(y * m + e * (1 - m), 0.001, 0.004), pan), i / SR, db(gain))


def clip_fat(y, k=3.0):
    """a short transient made heavier at the same peak (sound.md: a peak-normalised bus cannot be made louder by gain)"""
    return np.tanh(k * norm(y)) / np.tanh(k)


def organ(m, dur, seed=0):
    """the hamster's barrel organ: a reedy little pipe with a chiff (mono)"""
    f = L.mtof(m)
    n = int(dur * SR)
    t = ar(n)
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.35 * np.sin(6 * np.pi * f * t) + 0.12 * np.sin(10 * np.pi * f * t)
    y *= 1 + 0.10 * np.sin(2 * np.pi * 6.2 * t)
    y += 0.5 * filt(white(n, seed), "bandpass", [1500, 5000]) * expdecay(n, 0.010)
    return fade(norm(y) * np.minimum(1, t / 0.008), 0.004, min(0.05, dur * 0.4))


def layered_hit(t, gain=0.0):
    """the hitstop's hit (sound.md, "Hitstops"): transient, body, tail; it steps round the words like everything else"""
    fx(filt(snap(51), "highpass", 1800), t, -19 + gain)
    fx(clip_fat(filt(filt(kick(1.0), "highpass", 60), "lowpass", 950)), t + 0.004, -12 + gain)
    sfx.add(high(cymbal(52, 0.4), 5200), t + 0.01, db(-30 + gain))


def cut(t, pan=0.0, big=False, seed=0):
    d = 0.26 if big else 0.17
    fx(whoosh(d, 350, 2800 if big else 2100, 20 + seed, 0.8), t - d * 0.8, -18 if big else -27, pan)


# ================================================================= ambience: a snowy evening kitchen (a soft wind, the oven), then the operating room, the stadium
home = gate(N, [(0, SHOT["doc"]), (SHOT["button"], DUR)], 0.08)
wf = max(1, round(0.2 * DUR)) / DUR
amb.x += pan_st(norm(filt(pink(N, 3), "lowpass", 360)) * (0.55 + 0.45 * np.sin(np.pi * wf * tt) ** 2), -0.2) * 0.20 * home
amb.x += pan_st(norm(filt(brown(N, 4), "lowpass", 150)), 0.2) * 0.16 * home
amb.x += pan_st(norm(filt(brown(N, 5), "lowpass", 190)), 0.0) * 0.18 * gate(N, [(SHOT["doc"], c["calm"])], 0.1)
amb.x += pan_st(norm(filt(filt(pink(N, 6), "highpass", 70), "lowpass", 210)), 0.0) * 0.34 * gate(N, [(SHOT["race"], SHOT["button"])], 0.06)

# ================================================================= the circling: an airy swish on every turn (it speeds up with "FASTER")
def rate(t):
    k = np.clip((t - c["now1"]) / (c["fast_end"] - 0.05 - c["now1"]), 0, 1)
    k = 0.5 - 0.5 * np.cos(np.pi * k)
    r = 1.05 + (2.5 - 1.05) * k
    s = np.clip((t - c["one1"] + 0.1) / 0.35, 0, 1)
    return r * (1 - s) + 1.25 * s


ph = 2 * np.pi * np.cumsum(rate(tt)) / SR
air = norm(filt(filt(white(N, 11), "highpass", 5300), "lowpass", 9800))
sw = (0.5 + 0.5 * np.cos(ph)) ** 3
on = gate(N, [(0, c["grab"]), (c["circle2"], c["crankoff"]), (SHOT["button"], DUR)], 0.05)
for pan, d in ((-0.5, 0.0), (0.5, 0.35)):
    bed.x += pan_st(air * (0.5 + 0.5 * np.cos(ph - d)) ** 3, pan) * db(-33) * on

# ================================================================= 1. the hook and the slip: faster, faster... scratch
cut(SHOT["faster"], -0.1, seed=1)
fx(riser(max(0.3, c["slip"] - c["fast"]), 2, 900, 5200), c["fast"], -27)
fx(scratch(0.30, 3), c["fast_end"] + 0.03, -11, -0.35)                                   # one finger goes the other way
fx(clip_fat(cork_pop(4, 900.0), 2.0), c["flipped_on"] + 0.06, -16, -0.35)                               # OOPS!
cut(SHOT["flip"], 0.2, seed=5)
fx(slide(330, 520, 0.2, 0.0, None, 5), c["flip_end"] + 0.04, -17, 0.3)                   # "flipped?" hm?

# ================================================================= 2. the answer: something rattles under his hair... pop. EGGBEATER!
cut(SHOT["egg"], 0.3, big=True, seed=6)
fx(ratchet(0.22, 24, 34, 7), c["your1"], -23, 0.05)                                      # the rattle
fx(clip_fat(cork_pop(8, 520.0), 2.0), c["lid"] - 0.035, -10)                             # the lid
sfx.add(pan_st(fade(clip_fat(cork_pop(8, 520.0), 2.0)[:int(0.066 * SR)], 0.0006, 0.014), 0.0), c["lid"] - 0.035, db(-13))   # ... whole, in the gap before "brain"
fx(squeak(0.12, 1700, 2600), c["lid"] + 0.10, -24, 0.1)                                  # the hinge, and the hamster
fx(snicker(9, 520.0, 3), c["brain"] + 0.16, -22, 0.0)
for k, p in ((0, -0.5), (1, 0.5)):
    fx(glint(5600 + 800 * k, 0.14, 10 + k), c["whiskpop"] + 0.03 * k, -19, p)            # two whisks on two fingers
layered_hit(c["egg"] + 0.067, 1.0)
fx(eggbeater(c["egg_end"] - c["egg"] + 0.5, 10, 14, 12), c["egg"] + 0.02, -15, 0.0)      # he cranks (whole after the word)
for k, (d, p) in enumerate(((0.0, -0.3), (0.14, 0.4), (0.46, -0.6), (0.58, 0.6), (0.72, 0.2))):   # cream on his face, then on the lens
    fx(clip_fat(squelch(0.22, 13 + k), 2.0), c["splat"] + d, -17 - (k % 2) * 2, p)

# ================================================================= 3. one crank... two whisks... OPPOSITE ways
cut(SHOT["crank"], -0.1, seed=20)
fx(eggbeater(SHOT["whisks"] - SHOT["crank"], 11, 12, 21), SHOT["crank"] + 0.02, -12)     # the gear, close
fx(whoosh(0.3, 900, 260, 22, 0.8), SHOT["whisks"] - 0.06, -18)                           # down to the bowl
for k, p in ((0, -0.5), (1, 0.5)):
    fx(glint(5200 + 900 * k, 0.12, 23 + k), c["two"] + 0.09 * k, -23, p)
fx(whisk_beat(SHOT["opp"] - c["whisks"] + 0.1, 8.0, 24), c["whisks"] - 0.02, -11, -0.3)
fx(whisk_beat(SHOT["opp"] - c["whisks"] + 0.1, 8.0, 25), c["whisks"] + 0.04, -11, 0.3)
cut(SHOT["opp"], 0.0, seed=26)
for k, p in ((0, -0.7), (1, 0.7)):                                                       # two whirlpools, one each way
    d = SHOT["touch"] - c["opp"]
    n = int(d * SR)
    y = norm(filt(filt(pink(n, 27 + k), "highpass", 700), "lowpass", 7000)) * (0.5 + 0.5 * np.cos(2 * np.pi * 2.2 * ar(n) * (1 if k else -1) + k * 1.5)) ** 2
    fx(fade(y, 0.05, 0.1), c["opp"], -19, p)
fx(slide(520, 210, 0.34, 0.06, None, 4), c["ways_end"] + 0.05, -18)                      # the bowl is dizzy: woooh

# ================================================================= 4. now touch your fingertips together, and circle
cut(SHOT["touch"], 0.1, seed=30)
fx(whoosh(0.5, 300, 1500, 31, 0.6), c["contact"] - 0.42, -25)
for k, m in enumerate((84, 88, 91)):                                                     # they touch: ting
    fx(ding(m, 0.5 - 0.08 * k, 32 + k), c["contact"] + 0.035 * k, -16 - k, 0.2 * (k - 1))
sfx.add(pan_st(high(ding(100, 0.42, 130), 2400), 0.1), c["contact"] + 0.01, db(-26))       # ... a thread of it through the word
fx(thump(0.14, 190, 90, 0.04, 35), c["contact"], -17)
cut(SHOT["circle"], -0.1, seed=36)
for k in range(5):                                                                       # the one ring draws itself
    fx(glint(5400 + 620 * k, 0.1, 37 + k), c["circle2"] + 0.02 + 0.06 * k, -20, -0.4 + 0.2 * k)   # on "circle", clear of the soft "and"
for k, m in enumerate((72, 76, 79)):                                                     # his motif, a question
    fx(pizz(L.mtof(m), 0.24, 42 + k), c["circle2_end"] + 0.1 + 0.14 * k, -19, -0.1)

# ================================================================= 5. same way? ... the crank snaps off. EASY!
cut(SHOT["easy"], 0.1, seed=45)
fx(creak(max(0.16, c["crankoff"] - 14.2), 46, 120, 320), c["crankoff"] - 0.24, -18)      # it strains
fx(clip_fat(twang(250.0, 0.5, 47, 0.2), 2.0), c["crankoff"], -12, 0.1)                   # sproing
fx(ding(96, 0.2, 48), c["crankoff"] + 0.01, -19, 0.2)
fx(slide_whistle(0.40, 2400, 900), c["crankoff"] + 0.06, -22, 0.3)                       # the hamster flies
fx(clip_fat(thump(0.16, 260, 110, 0.04, 49), 2.0), c["lidshut"], -14, 0.0)               # the lid falls shut
fx(bonk(), c["land"] + 0.01, -15)                                                        # and it lands on it
fx(squeak(0.13, 1500, 2300), c["easy_end"] + 0.03, -14, 0.1)                             # eep

# ================================================================= 6. two fingers just became ONE whisk
cut(SHOT["one"], 0.2, seed=50)
fx(whoosh(0.34, 500, 2600, 51, 0.7), c["merge"] - 0.32, -22, 0.0)
fx(clip_fat(glass_tink(52, 3400.0, 0.3), 2.0), c["merge"], -15)
fx(thump(0.18, 170, 70, 0.05, 53), c["merge"], -13)
cut(SHOT["onewhisk"], -0.1, seed=54)
fx(whisk_beat(c["cherry"] - 0.45 - c["tower"], 7.0, 55), c["tower"], -19)
ST = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96]                                        # the tower climbs
for k, m in enumerate(ST):
    tk = c["tower"] + 0.04 + (c["cherry"] - 0.42 - c["tower"]) * k / (len(ST) - 1)
    fx(high(steel_pan(m, 0.18, 56 + k), 2600), tk, -21, -0.3 + 0.06 * k)
fx(slide_whistle(0.36, 1300, 2700), c["cherry"] - 0.42, -25, 0.4)                        # the cherry goes up
fx(clip_fat(ding(91, 0.45, 70), 1.6), c["cherry"], -15)                                  # and lands
fx(cork_pop(71, 760.0), c["cherry"], -19)
for k, m in enumerate((79, 84)):                                                         # ta-d...
    fx(organ(m, (0.09, 0.06)[k], 72 + k), c["whisk1_end"] + 0.04 + 0.085 * k, -18, 0.2)
fx(clip_fat(filt(filt(kick(1.0), "highpass", 60), "lowpass", 900)), c["lamp"], -13)       # ...CLUNK: the operating lamp
fx(clip_fat(lock_snap(76), 2.0), c["lamp"] + 0.004, -17)
fx(zap(0.12, 77, 120.0), c["lamp"] + 0.03, -27)                                          # it flickers on

# ================================================================= 7. the surgery: beep beep, the storm, snip... calm
cut(SHOT["doc"], -0.3, big=True, seed=80)
for k in range(40):                                                                      # the monitor: fast in the storm, slow after it
    tk = SHOT["doc"] + 0.14 + 0.22 * k
    if tk < c["snip"] - 0.05:
        amb.add(pan_st(beep(1480, 0.06), 0.3), tk, db(-31))
amb.add(pan_st(beep(1180, 0.10), 0.3), c["calm_end"] - 0.02, db(-29))
fx(zap(c["calm"] - SHOT["cut"], 81, 110.0), SHOT["cut"], -20, -0.2)
fx(zap(c["lift"] - SHOT["cut"], 82, 140.0), SHOT["cut"] + 0.05, -23, 0.3)
fx(clip_fat(snip(83), 2.2), c["snip"] - 0.07, -13)
fx(thump(0.16, 200, 80, 0.04, 84), c["snip"], -15)
fx(jingle(0.4, 85, 26), c["lift"], -21, 0.1)                                             # the gear comes out
fx(whoosh(0.35, 300, 2400, 86, 0.7), c["lift"], -23)
bed.add(pan_st(high(filt(white(int(0.6 * SR), 88), "lowpass", 9000) * np.sin(np.pi * np.linspace(0, 1, int(0.6 * SR))) ** 2), 0.0), c["calm"] + 0.12, db(-30))   # phew
for k, p in ((0, -0.45), (1, 0.45)):                                                     # one eye opens, then the other
    fx(glint(5600 + 700 * k, 0.1, 85 + k), c["seiz"] + (0.2, 0.42)[k], -21, p)
for k, p in ((0, -0.45), (1, 0.45)):                                                     # two halves look at each other: tik
    fx(pen_tick(87 + k), c["look"] - 0.01, -20, p)

# ================================================================= 8. the payoff: one hand LAPPED the other
fx(whoosh(0.12, 500, 3200, 90, 0.9), SHOT["race"] - 0.07, -17, 0.4)                      # (short: the silence before it stays)
fx(patter(SHOT["lap"] - SHOT["race"], 8.4, 91), SHOT["race"] + 0.02, -10, 0.1)
fx(patter(1.2, 8.6, 92), c["pass1"] + 0.2, -22, 0.4)
fx(patter(0.7, 8.6, 93), c["pass2"] - 0.45, -20, -0.3)
cut(SHOT["lap"], 0.2, seed=94)
fx(whoosh(0.3, 400, 3000, 95, 0.9), c["pass1"] - 0.2, -15, 0.2)
layered_hit(c["pass1"], 4.0)                                                             # the biggest hit
bed.add(pan_st(low(thump(0.6, 120, 42, 0.2, 96), 200), 0.0), c["pass1"], db(-8))
for k in range(3):                                                                       # the last-lap bell
    fx(ding(88, 0.3, 97 + k), c["pass1"] + 0.10 + 0.16 * k, -21, 0.25)
fx(flutter(0.5, 100), c["flag"], -23, -0.2)                                              # the towel
fx(whoosh(0.26, 400, 3000, 101, 0.9), c["pass2"] - 0.18, -20, 0.2)
fx(ding(91, 0.3, 102), c["pass2"] + 0.03, -19, 0.25)
fx(tiny_crowd(1.7, 103), c["pass1"] + 0.06, -24)                                         # the gingerbread men (air under the words)
fx(tiny_crowd(SHOT["button"] - c["other_end"] + 0.06, 104, up=0.04, down=0.08), c["other_end"] + 0.03, -15)   # whole in the pause
fx(party_horn(0.26, 105, 520.0), c["other_end"] + 0.07, -18, -0.3)

# ================================================================= 9. the button: the crank goes back on. Now let GO.
cut(SHOT["button"], -0.2, big=True, seed=110)
fx(lock_snap(111), c["screw"] - 0.01, -15)
fx(eggbeater(c["now3"] - c["screw"], 7, 11, 112), c["screw"] + 0.03, -17)                # he winds it up (whole after "circling")
fx(clip_fat(snicker(113, 560.0, 2)[:int(0.2 * SR)], 2.0), c["circling_end"] + 0.01, -11)                                # heh heh
fx(clip_fat(thump(0.15, 300, 120, 0.035, 114), 2.4), c["shut"], -12)                     # the hatch
fx(clip_fat(cork_pop(115, 480.0), 2.0), c["shut"] + 0.005, -16)
fx(clip_fat(twang(330.0, 0.35, 116, 0.25), 2.0), c["go"] + 0.02, -15)                    # let GO: they spring apart
fx(whoosh(0.22, 500, 3200, 117, 0.9), c["go"] - 0.02, -17)
for k, p in ((0, -0.5), (1, 0.5)):
    fx(ding(84 + 7 * k, 0.22, 118 + k), c["go_end"] + 0.05 + 0.09 * k, -20, p)           # the two rings are back

# ================================================================= the score: 14 bars at 120, stopping dead
BPM, BEAT, BARS = fit_loop(DUR, 100, 128, want=120, bars=int(round(DUR / 2.0)))
print(f"loop score: {BARS} bars at {BPM:.2f} BPM (beat {BEAT:.4f} s; {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s)")
BAR = 4 * BEAT
PZ = lambda m, d, s: pizz(L.mtof(m), d, s)
MB = lambda m, d, s: music_box(L.mtof(m), d, s)
HIS = [(0, 72), (0.5, 76), (1, 79), (1.5, 76), (2, 77), (2.5, 74), (3, 71), (3.5, 67)]   # his motif: round and round
HAM = [(0, 84), (0.25, 83), (0.5, 84), (0.75, 79), (1, 76), (1.5, 79), (2, 77), (2.25, 76), (2.5, 77), (2.75, 74), (3, 71), (3.5, 74)]   # the hamster's


def section(bar0, bar1, chords, on, gain, fn=None, **kw):
    """a section on the grid (bars bar0..bar1), heard only inside `on` = (t0, t1)"""
    b = Bus()
    t0, t1 = bar0 * BAR, min(DUR - 1e-3, bar1 * BAR)
    if chords:
        groove(b, t0, t1, BPM, chords, gain=gain, **kw)
    if fn:
        fn(b, t0, t1)
    mus.x += b.x * gate(N, [on], 0.012)


# the hook: light, his motif
section(0, 2, ["C", "G"], (0, c["fast_end"] - 0.02), -16.0, lambda b, a, z: riff(b, HIS, BEAT, a, z, every=4, inst=PZ, gain=-22, octave=None), seed=70, kick_on=False, snaps=True, cutoff=1400)
# one flipped?: the same bars in the minor, thin
section(1, 3, ["Am", "E"], (c["one1"] + 0.02, c["lid"] - 0.05), -18.0, None, seed=71, kick_on=False, snaps=False, arp=False, cutoff=900)
# the eggbeater: the hamster's organ, oom-pah
def oompah(b, a, z):
    riff(b, HAM, BEAT, a, z, every=4, inst=organ, gain=-23, octave=None)
    t = a
    while t < z - 1e-6:
        b.add(pan_st(snare(int(t * 10), 0.08), 0.2), t + BEAT / 2, db(-31))
        t += BEAT
section(2, 5, ["C", "G", "C"], (c["egg_end"] - 0.02, c["opp"] - 0.06), -15.0, oompah, seed=72, kick_on=True, snaps=True, sixteen=True, cutoff=1500)
# the second test: soft, hopeful (it waits for C)
section(5, 7, ["F", "G"], (SHOT["touch"] + 0.03, c["same2"] + 0.42), -17.0, lambda b, a, z: riff(b, [(0, 77), (1, 81), (2, 84), (3, 81)], BEAT, a, z, every=4, inst=MB, gain=-25, octave=None), seed=73, kick_on=False, snaps=False, cutoff=1200)
# ONE whisk: his pizzicato and the hamster's organ play the same line
def together(b, a, z):
    riff(b, HIS, BEAT, a, z, every=4, inst=PZ, gain=-20, octave=None)
    riff(b, [(q, m + 12) for q, m in HIS], BEAT, a, z, every=4, inst=organ, gain=-25, octave=None)
    claps(b, a, z, BEAT, gain=-27)
    shaker(b, a, z, BEAT, gain=-33)
section(8, 10, ["C", "F"], (8 * BAR - 0.01, c["cherry"] - 0.01), -14.0, together, seed=74, kick_on=True, snaps=True, cutoff=1600)
# the operating room: one low chord
section(9, 11, None, (SHOT["doc"] + 0.02, c["seiz_end"] + 0.02), 0, lambda b, a, z: drone(b, a, z, [45, 52, 57], cutoff=420, gain=-25, seed=75))
# the race: a gallop
def gallop(b, a, z):
    t, k = a, 0
    tones = [(69, 72, 76), (67, 71, 74), (65, 69, 72)]
    while t < z - 1e-6:
        ch = tones[int((t - a) / BAR) % 3]
        for q, g in ((0, 0), (0.5, -4), (0.75, -2)):
            b.add(pan_st(snare(k * 7 + int(q * 8), 0.07), -0.2 + 0.4 * (k % 2)), t + q * BEAT, db(-27 + g))
            b.add(marimba(L.mtof(ch[(k + int(q * 4)) % 3] + 12), 0.2, k), t + q * BEAT, db(-21 + g), pan=0.3 * (-1) ** k)
        b.add(kick(0.9), t, db(-18))
        t += BEAT
        k += 1
section(11, 13, ["Am", "G"], (SHOT["race"] + 0.01, SHOT["button"] - 0.02), -16.0, gallop, seed=76, kick_on=False, snaps=False, arp=False, cutoff=1300)
# the button: the hook's groove again; bar 14 leads back into bar 1
section(12, 14, ["F", "G"], (SHOT["button"] + 0.05, DUR), -16.0, lambda b, a, z: riff(b, HIS, BEAT, a, z, every=4, inst=PZ, gain=-22, octave=None), seed=77, kick_on=False, snaps=True, cutoff=1400)
for k, m in enumerate((67, 71)):
    mus.add(pizz(L.mtof(m), 0.2, 98 + k), DUR - BEAT + k * BEAT / 2, db(-23), pan=0.1)
# the dead stops (direction.md rule 16): the slip; the lid to the EGGBEATER; OPPOSITE; EASY (the crank); the cherry;
# full silence before the payoff; LAPPED; the hatch to GO
STOPS = [(c["fast_end"] - 0.02, c["one1"] + 0.02), (c["lid"] - 0.05, c["egg_end"] - 0.02), (c["opp"] - 0.06, SHOT["touch"] + 0.03),
         (c["same2"] + 0.42, 8 * BAR - 0.02), (c["cherry"] - 0.01, SHOT["doc"] + 0.02), (c["seiz_end"] + 0.02, SHOT["race"] + 0.01),
         (c["lapped"] - 0.03, c["pass1"] + 0.17), (c["now3"] - 0.03, c["go"] + 0.02)]
silence(mus, STOPS)
print("dead stops:", ", ".join(f"{a:.2f}-{b:.2f} ({b - a:.2f})" for a, b in STOPS))
# the first small word after a pause comes in before the ducking has closed: ride the music down for those few
RIDE = [1.07, 6.70, 7.82, 10.49, 12.31, 16.29, 19.14, 24.08, 25.37]
ws = [min(words, key=lambda w: abs(w[0] - t)) for t in RIDE]
mus.x *= 1 - 0.72 * gate(N, [(a - 0.05, b) for a, b in ws], 0.05)
quiet = gate(N, [(c["look"] + 0.07, SHOT["race"] - 0.06), (c["go"] - 0.2, c["go"] - 0.02)], 0.03)   # the held look; the breath before GO: nothing at all
for b in (amb, bed, sfx, mus):
    b.x *= 1 - 0.97 * quiet

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -10.5, "sfx": -6.5}, duck={"music": 0.72})
