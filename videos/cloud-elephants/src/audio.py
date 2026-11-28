"""That Cloud Weighs as Much as 100 ELEPHANTS ☁️ Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.
The places: a sunny hilltop meadow (a breeze, birds, grasshoppers), the macro (a hush), the time-lapse (crickets at night),
the storm (rain, thunder), space (a deep wind). His motif: a music-box lullaby (the nap, the loop); PUFF's: a little
brassy elephant toot (the oops, the ride, the hover, the herd's stampede after MILLION). Dead stops: "Relax.", the watch
on "slowly", the hush before "hover.", the full silence through "Forty MILLION." before the biggest hit, and the button.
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
c = C

sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()   # bed = SFX that duck harder under the voice

G = dict(whoosh=-21, pop=-25, thud=-16, toot=-19, plip=-26, tick=-30, tink=-26, twang=-27, sweep=-28, cricket=-31,
         bird=-34, shimmer=-28, flap=-30, boing=-27, thunder=-15, crack=-22, rain=-30, race=-32, wind=-22, ff=-22,
         pick=-24, hit=-17, scratch=-26)


def low_whoosh(dur, seed, cut=340):
    """a move of the camera, all of it under the voice band (it can sit on a word)"""
    return filt(whoosh(dur, 160, 900, seed, 0.8), "lowpass", cut)


def top_only(x, f=5200.0):
    """keep what is above f: a sound that can sit under a word"""
    return filt(x, "highpass", f)


def sprinkle(t0, t1, bus, gain_db, seed=0, rate=9.0, lo=5600.0, hi=8200.0):
    """a twinkle: tiny glass notes above 5 kHz (it can sit under the words)"""
    r = np.random.default_rng(seed)
    tk = t0
    while tk < t1:
        bus.add(pan_st(glint(float(r.uniform(lo, hi)), 0.07, int(r.integers(10000))), float(r.uniform(-0.6, 0.6))), tk, db(gain_db + r.uniform(-4, 0)))
        tk += r.uniform(0.5, 1.4) / rate


def soft_clip(x, k=3.0):
    return np.tanh(k * x / (np.abs(x).max() + 1e-9)) / np.tanh(k)


def toot(dur, m0, m1, seed=0, rasp=0.35):
    """an elephant's little trumpet: a brassy slide with a vibrato and a buzzy rasp (only in the gaps)"""
    x = slide(mtof(m0), mtof(m1), dur, vib=8.0, top=4200, harm=10)
    r = np.random.default_rng(seed)
    n = len(x)
    buzzn = L.svf_bp(r.standard_normal(n), np.full(n, mtof(m1) * 2.0), 1.2)
    env = np.minimum(1.0, np.arange(n) / (0.03 * SR)) * np.minimum(1.0, (n - np.arange(n)) / (0.08 * SR))
    x = x + rasp * 0.25 * buzzn * env * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * np.arange(n) / SR))
    return fade(soft_clip(x, 1.6), 0.01, 0.06)


def plip(seed, f=1800.0):
    """a water drop: a quick rising blip, kept above the voice where it can be"""
    return drip(seed, f)


# ================================================================= ambience: the meadow, the macro, the night, the storm, space
meadow = [(0, SHOT["tiny"]), (SHOT["day"], SHOT["storm"]), (SHOT["button"], DUR)]
meadow_on = gate(N, meadow, smooth=0.05)
amb.x += pan_st(filt(brown(N, 1), "lowpass", 220), -0.2) * 0.42 * meadow_on                       # a breeze, low
amb.x += pan_st(filt(white(N, 2), "highpass", 7200) * 0.010 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.17 * tt)), 0.3) * meadow_on
mac_on = gate(N, [(SHOT["tiny"], SHOT["day"])], smooth=0.04)
amb.x += pan_st(filt(brown(N, 3), "lowpass", 100), 0.0) * 0.55 * mac_on                           # inside the macro: a low hush
storm_on = gate(N, [(SHOT["storm"], SHOT["hurricane"])], smooth=0.05)
amb.x += pan_st(filt(white(N, 4), "highpass", 5200) * 0.03, 0.0) * storm_on                       # the rain, high
amb.x += pan_st(filt(brown(N, 5), "lowpass", 160), 0.0) * 0.5 * storm_on
space_on = gate(N, [(SHOT["hurricane"], SHOT["button"])], smooth=0.05)
amb.x += pan_st(filt(brown(N, 6), "lowpass", 120), 0.0) * 0.8 * space_on                          # the hurricane's deep wind
amb.x += pan_st(filt(white(N, 7), "highpass", 6800) * 0.018 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.31 * tt)), 0.2) * space_on
# grasshoppers on the meadow (above the voice band); crickets in the night of the time-lapse
for (a, b), sd in zip(meadow, (11, 12, 13)):
    crickets(a + 0.3, b - 0.2, bed, db(G["cricket"] - 2), seed=sd, f=6200, rate=0.8)
crickets(c["lapse0"] + 0.6, c["day_end"] + 0.3, bed, db(G["cricket"] + 3), seed=14, f=4900, rate=2.0)
# birds now and then (short and soft)
for k, tb in enumerate((0.9, 2.6, 16.4, 21.4, 22.2, 33.0)):
    if tb < DUR - 0.5:
        bed.add(pan_st(tweet(30 + k, 3600.0 + 300 * (k % 3)), 0.5 * (-1) ** k), tb, db(G["bird"]))

# ================================================================= hook: the drop wobbles on the trunk; the cloud SAGS on "weighs"
bed.add(pan_st(top_only(glint(7000, 0.1, 21), 5600.0), 0.15), 0.35, db(G["tink"] - 2))                # the drop glints (top)
sfx.add(pan_st(soft_clip(filt(kick(1.0), "lowpass", 140)), 0.0), c["sag"] + 0.02, db(G["thud"] - 2))  # the sag: a heavy whump (low)
sfx.add(pan_st(filt(creak(0.55, 22, 60, 110, (260, 420, 700)), "lowpass", 300), 0.1), c["sag"] + 0.05, db(G["scratch"] - 2))
# the herd: a ripple of pops (top) and a low whump when the cloud breaks into elephants
_pt = list(np.linspace(c["pop0"] + 0.02, c["pop1"] - 0.05, 16))
for k, tp in enumerate(_pt):
    bed.add(pan_st(top_only(glass_tink(40 + k, 5200.0 + 220 * (k % 5), 0.08), 4800.0), 0.6 * np.sin(k * 1.7)), float(tp), db(G["pop"] - 1))
sfx.add(pan_st(whoosh(0.4, 200, 1600, 41, 0.8), -0.2), SHOT["herd"] - 0.22, db(G["whoosh"]))
_th = c["pophit"]                                                                                     # the hitstop on the pop
sfx.add(pan_st(filt(snap(42), "highpass", 2200), 0.0), _th, db(-21))
sfx.add(pan_st(soft_clip(filt(filt(kick(1.0), "highpass", 60), "lowpass", 260)), 0.0), _th + 0.004, db(-15))
sfx.add(cymbal(43, 0.4), _th + 0.01, db(-31))
# the flash-forward: a whoosh in, a rumble of the hurricane, a soft thud out
sfx.add(pan_st(whoosh(0.22, 400, 3200, 44, 0.9), 0.0), c["ff"] - 0.06, db(G["ff"]))
sfx.add(pan_st(filt(brown(int(0.45 * SR), 45), "lowpass", 140) * 3.0, 0.0), c["ff"], db(G["ff"] + 2))
sfx.add(pan_st(filt(kick(0.9), "lowpass", 240), 0.0), c["ff"] + 0.48, db(G["thud"] - 6))

# ================================================================= answer: he scrambles; the drop lets go; it crawls; tick-tock
sfx.add(pan_st(whoosh(0.3, 260, 2600, 50, 0.9), 0.4), SHOT["answer"] - 0.3, db(G["whoosh"]))
for k in range(4):                                                                                     # scrabbling hands (top)
    bed.add(pan_st(top_only(scratch(0.12, 51 + k), 4200.0), 0.3 * (-1) ** k), c["scramble"] + 0.03 + 0.09 * k, db(G["scratch"]))
sfx.add(pan_st(toot(0.26, 74, 69, 52), -0.4), c["relax_end"] + 0.03, db(G["toot"] - 3))               # PUFF: oops (the gap)
bed.add(pan_st(top_only(plip(53, 2600.0), 3800.0), -0.2), c["release"], db(G["plip"]))               # plip: the drop lets go
sfx.add(pan_st(low_whoosh(0.3, 54, 300), 0.0), c["cut_fall"] - 0.1, db(G["whoosh"] + 1))
bed.add(pan_st(top_only(slide_whistle(0.9, 7400, 5600), 5200.0), -0.2), c["falling_end"] + 0.02, db(G["sweep"]))   # it sinks (top)
sfx.add(pan_st(low_whoosh(0.25, 55, 280), 0.0), c["cut_slow"] - 0.1, db(G["whoosh"] + 1))
_k, _tk = 0, c["really2"] - 0.05                                                                     # the watch: tick-tock (top)
while _tk < SHOT["tiny"] - 0.08:
    bed.add(pan_st(top_only(key_click(60 + _k), 5000.0), 0.35), _tk, db(G["tick"] + (2 if _k % 2 == 0 else -1)))
    _tk += 0.25
    _k += 1

_th = c["slowhit"]                                                                                     # the answer's punchline: a freeze
sfx.add(pan_st(filt(snap(65), "highpass", 2400), 0.0), _th, db(-23))
sfx.add(pan_st(soft_clip(filt(kick(0.9), "lowpass", 200)), 0.0), _th + 0.004, db(-19))
sfx.add(cymbal(66, 0.25), _th + 0.01, db(-33))

# ================================================================= tiny: the macro; the drop's ring (tink); the hair (twang)
sfx.add(pan_st(whoosh(0.3, 300, 2200, 70, 0.9), -0.3), SHOT["tiny"] - 0.25, db(G["whoosh"] + 1))
bed.add(pan_st(top_only(glass_tink(71, 6200.0, 0.14), 5200.0), -0.3), c["droptag"], db(G["tink"]))
bed.add(pan_st(top_only(boing(0.4, 1500.0, 72), 4200.0), 0.3), c["hairtag"] + 0.02, db(G["twang"]))
sfx.add(pan_st(boing(0.35, 110.0, 73), 0.3), c["hair_end"] + 0.03, db(G["boing"] + 2))              # boing (low, the gap)

# ================================================================= day: the time-lapse whoosh; the night; the dawn
sfx.add(pan_st(low_whoosh(0.35, 80), 0.0), SHOT["day"] - 0.15, db(G["whoosh"]))
bed.add(pan_st(top_only(riser(c["lapse1"] - c["lapse0"], 81, 900, 5200), 5000.0), 0.2), c["lapse0"], db(G["sweep"]))
sfx.add(pan_st(filt(whoosh(c["lapse1"] - c["lapse0"], 60, 260, 82, 0.6), "lowpass", 280), 0.0), c["lapse0"], db(G["sweep"] + 4))
sfx.add(pan_st(snore(0.6, 83, 58.0), -0.2), c["day_end"] + 0.03, db(-27))                          # he snores (low, the gap)
bed.add(pan_st(tweet(84, 3900.0), 0.4), c["you2_end"] + 0.03, db(G["bird"] + 4))                    # dawn: a bird (the gap)

# ================================================================= lift: the meadow bakes; warm air rises; he fans himself
sfx.add(pan_st(whoosh(0.3, 240, 2000, 90, 0.85), 0.3), SHOT["lift"] - 0.25, db(G["whoosh"]))
bed.add(pan_st(top_only(riser(END["lift"] - c["rise"], 91, 1200, 6000), 5200.0), 0.0), c["rise"], db(G["shimmer"]))
sfx.add(pan_st(filt(riser(END["push"] - c["heat"], 92, 60, 240), "lowpass", 200), 0.0), c["heat"], db(G["shimmer"] + 3))   # a warm swell (low)
for k, tf in enumerate(np.arange(SHOT["lift"] + 0.25, END["lift"] - 0.2, 0.2)):
    bed.add(pan_st(top_only(flutter(0.12, 93 + k), 4600.0), -0.4), float(tf), db(G["flap"]))        # fan, fan (top)

# ================================================================= push: drops bounce up the warm air; PUFF rides it: wheee
sfx.add(pan_st(low_whoosh(0.3, 100, 300), 0.0), SHOT["push"] - 0.12, db(G["whoosh"] + 1))
for k, tb in enumerate(np.arange(c["bounce"], END["push"] - 0.1, 0.24)):
    bed.add(pan_st(top_only(boing(0.25, 1700.0 + 120 * (k % 4), 101 + k), 4400.0), 0.5 * np.sin(k * 1.3)), float(tb), db(G["boing"] - 3))
bed.add(pan_st(top_only(slide_whistle(0.55, 4200, 7600), 5000.0), 0.0), c["ride"], db(G["sweep"] + 2))   # whee (top)
sfx.add(pan_st(toot(0.4, 76, 83, 102), -0.2), c["up_end"] + 0.04, db(G["toot"]))                       # PUFF: wheee! (the gap)

# ================================================================= payoff: the herd hovers; birds fly through; hover: a soft hit
sfx.add(pan_st(low_whoosh(0.45, 110), 0.0), SHOT["payoff"] - 0.18, db(G["whoosh"]))
bed.add(pan_st(flutter(1.1, 111, edges=True), -0.4), SHOT["payoff"] + 0.5, db(G["flap"] + 2))
bed.add(pan_st(flutter(0.9, 112, edges=True), 0.4), SHOT["payoff"] + 1.6, db(G["flap"]))
sprinkle(SHOT["payoff"], c["settle"], bed, G["shimmer"], seed=113, rate=6.0)
_th = c["hoverhit"]
sfx.add(pan_st(filt(snap(114), "highpass", 2400), 0.0), _th, db(-24))
sfx.add(pan_st(soft_clip(filt(kick(0.9), "lowpass", 220)), 0.0), _th + 0.004, db(-19))
sfx.add(pan_st(toot(0.3, 70, 72, 115, rasp=0.2), 0.3), c["hover_end"] + 0.03, db(G["toot"] - 4))         # a content little toot

# ================================================================= over: he waves; the trunk waves back
sfx.add(pan_st(low_whoosh(0.3, 120, 300), 0.0), SHOT["over"] - 0.1, db(G["whoosh"]))
bed.add(pan_st(top_only(flutter(0.3, 121), 4600.0), 0.3), c["wave"], db(G["flap"] + 2))
bed.add(pan_st(top_only(glint(6400, 0.1, 122), 5400.0), -0.2), c["trunkwave"] + 0.05, db(G["tink"]))

# ================================================================= storm: the tower; thunder; the count to 200,000
sfx.add(pan_st(whoosh(0.26, 240, 2600, 130, 0.9), -0.4), SHOT["storm"] - 0.34, db(G["whoosh"]))
sfx.add(pan_st(filt(thunder(1.6, 131), "lowpass", 400), 0.0), c["bolt1"], db(G["thunder"]))           # crack-rumble (the gap)
bed.add(pan_st(top_only(crack(0.25, 132), 3800.0), -0.2), c["bolt1"], db(G["crack"]))
sfx.add(pan_st(low_whoosh(0.3, 133, 300), 0.0), c["cut_k"] - 0.1, db(G["whoosh"] + 1))
bed.add(pan_st(ratchet(c["count2b"] - c["count2a"], 14.0, 40.0, 134, edges=True, f=6200.0), 0.3), c["count2a"], db(G["race"]))
sfx.add(pan_st(filt(thunder(1.2, 135, rolls=((0, 1.0), (0.3, 0.6))), "lowpass", 260), 0.0), c["bolt2"], db(G["thunder"] - 4))

# ================================================================= hurricane: space; the spiral; silence; MILLION; the stampede
sfx.add(pan_st(whoosh(0.34, 220, 2600, 140, 0.9), 0.4), SHOT["hurricane"] - 0.26, db(G["whoosh"]))
sfx.add(pan_st(filt(whoosh(END["hurricane"] - SHOT["hurricane"], 50, 200, 141, 0.6), "lowpass", 240), 0.0), SHOT["hurricane"], db(G["wind"]))
sfx.add(pan_st(low_whoosh(0.3, 142, 300), 0.0), c["cut_m"] - 0.1, db(G["whoosh"] + 1))
bed.add(pan_st(ratchet(c["count3b"] - c["count3a"], 16.0, 48.0, 143, edges=True, f=6400.0), -0.3), c["count3a"], db(G["race"] + 1))
_th = c["millionhit"]                                                                                  # the biggest hit (after MILLION)
sfx.add(pan_st(filt(snap(144), "highpass", 1800), 0.0), _th, db(-18))
sfx.add(pan_st(soft_clip(filt(filt(kick(1.0), "highpass", 50), "lowpass", 900)), 0.0), _th + 0.004, db(G["hit"]))
sfx.add(cymbal(145, 0.5), _th + 0.01, db(-25))
for k, (m0, m1, dt, pan) in enumerate(((72, 79, 0.10, -0.5), (76, 83, 0.20, 0.4), (69, 76, 0.30, -0.1), (79, 86, 0.40, 0.6))):
    sfx.add(pan_st(toot(0.3, m0, m1, 146 + k), pan), _th + dt, db(G["toot"] - 3))                     # the herd trumpets (the gap)

# ================================================================= button: Sweet dreams (a lullaby; PUFF settles)
sfx.add(pan_st(low_whoosh(0.35, 150), 0.0), SHOT["button"] - 0.14, db(G["whoosh"]))
bed.add(pan_st(top_only(riser(0.5, 151, 3000, 900), 4800.0), 0.0), c["shade"] - 0.3, db(G["sweep"]))

# ================================================================= score: the loop grid, sections on bar lines
BPM, BEAT, BARS = fit_loop(DUR, lo=92, hi=118, want=104)
BAR = 4 * BEAT
print(f"loop score: {BARS} bars at {BPM:.1f} BPM (beat {BEAT:.3f} s): {BARS} x 4 x {BEAT:.4f} = {BARS * BAR:.3f} s against {DUR:.3f}")
b_ans = bar_at(SHOT["answer"], BEAT)
b_mech = bar_at(SHOT["tiny"], BEAT)
b_lift = bar_at(SHOT["lift"], BEAT)
b_storm = bar_at(SHOT["storm"], BEAT)
b_btn = bar_at(SHOT["button"], BEAT)
SUNNY = ["F", "C", "Dm", "Bb"]
SILLY = ["F", "Bb", "C", "F"]
TICK = ["Dm", "Bb", "F", "C"]
RISE = ["Bb", "C", "F", "Dm"]
STORM = ["Dm", "Bb", "Gm", "A"]
groove(mus, 0.0, b_ans, BPM, SUNNY, gain=-6, seed=10, kick_on=False, snaps=False, cutoff=1500)           # sunny: pad + arp
groove(mus, b_ans, b_mech, BPM, SILLY, gain=-8, seed=12, half=True, cutoff=1000, arp=False)              # the drop, slowly
groove(mus, b_mech, b_lift, BPM, TICK, gain=-8, seed=14, cutoff=1200, sixteen=True, padv=False)          # the mechanism: ticking
groove(mus, b_lift, b_storm, BPM, RISE, gain=-7.5, seed=16, cutoff=1600)                                    # warm air, the hover: full
groove(mus, b_storm, b_btn, BPM, STORM, gain=-6, seed=18, cutoff=1500, sixteen=True)                      # the storm, the hurricane
groove(mus, b_btn, DUR - 1e-4, BPM, SUNNY, gain=-10, seed=19, kick_on=False, snaps=False, cutoff=1100)   # the nap
drone(mus, c["heat"], b_storm, [65, 69, 72, 77], cutoff=1200, gain=-30, seed=20, swell=0.6)               # the warm air swells
# the lullaby motif (music box): on the hook and on the payoff
LB = [(0, 84), (0.5, 81), (1, 77), (1.5, 81), (2, 84)]
for t0 in (0.0, SHOT["payoff"] + 0.2):
    for bt, m in LB:
        tp = t0 + bt * BEAT
        mus.add(pan_st(music_box(mtof(m), 1.0, int(tp * 70)), 0.3 * (-1) ** int(bt * 2)), tp, db(-24))
# the last beat leads back into bar 1: two music-box pickup notes (the lullaby's first notes)
for i, m in enumerate((81, 84)):
    tp = DUR - BEAT + i * BEAT / 2
    sfx.add(pan_st(fade(music_box(mtof(m), 0.6, 400 + i)[: int((DUR - tp - 0.01) * SR)], 0.002, 0.03), 0.2), tp, db(G["pick"]))
silence(mus, [(0.0, c["cloud1"] - 0.02),                       # the first words clean; the score enters on "cloud"
              (c["ff"] - 0.03, c["ff"] + 0.5),                 # the flash-forward
              (c["relax"] - 0.03, c["its"] + 0.02),            # RELAX. (the answer's punch; PUFF's oops in the gap)
              (c["slowly"] - 0.03, c["each"] + 0.2),           # "slowly": the watch ticks alone; back after "Each"
              (SHOT["storm"] - 0.05, c["cloud2"] + 0.02),      # "A storm cloud?": a hush, then the thunder and the storm groove
              (c["just2"] + 0.25, c["hoverhit"] + 0.02),       # the hush before "hover.", then a soft hit
              (c["hurricane_end"] + 0.02, c["millionhit"] + 0.02),   # full silence through "Forty MILLION.", then the biggest hit
              (c["millionhit"] + 0.6, SHOT["button"] + 0.02),  # the stampede rings alone
              (c["sweet"] - 0.06, DUR)])                       # the button: Sweet dreams (then the pickup notes)
# a dip (not a stop) under "keeps pushing": the busiest bars of the score sit on two quiet words
mus.x *= 1 - 0.55 * gate(N, [(c["keeps"] - 0.06, c["pushing"] + 0.25)], smooth=0.04)
# the full silence before MILLION: the beds and the room tone go too (the ratchet is the count itself: it stays)
for bus in (amb,):
    silence(bus, [(c["hurricane_end"] + 0.02, c["millionhit"] - 0.005)])

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -14.5}, duck={"music": 0.74})
