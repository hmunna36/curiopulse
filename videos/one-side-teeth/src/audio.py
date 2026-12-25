"""Can You Show Your Bottom Teeth on ONE Side? Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

The plan: a light Christmas pizzicato groove in the dentist's office on Boxing Day night (sleigh bells on the beat, his
motif a music-box hook), the horse's motif a low brass blat, the fly a high buzz that follows it across the frame. The lip
is rubber: it creaks when he pulls, boings when the other side drops anyway. Five dead stops (cues["stops"]): after
"teeth...", after "side?" (the horse's skin shivers the fly off by itself), after "CHEST." (he looks down, tugs), the long
silence before "flies" (the fly lands on him; he tries to twitch) and then the biggest hit, and after "it...". A gag's
whole sound plays only where nobody speaks (`put`): under words only its edges (below 230 Hz, above 5.2 kHz) get through.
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
END = {s["id"]: s["end"] for s in TL["shots"]}
DUR = TL["duration"]
N = int(round(DUR * SR))
L.set_length(N)
sfx, bed, amb, mus = Bus(), Bus(), Bus(), Bus()
PAUSE = pause_mask(TL["words"], N, lead=0.02, tail=0.08, ramp=0.025)


def mono(x):
    x = np.asarray(x, dtype=float)
    return x.mean(0) if x.ndim > 1 else x


def cut(x, dur, fo=0.03):
    """the first `dur` seconds of a sound, faded out"""
    n = min(x.shape[-1], int(dur * SR))
    y = np.array(x[..., :n], dtype=float)
    k = min(n, int(fo * SR))
    y[..., n - k:] *= np.linspace(1, 0, k)
    return y


def put(x, t, gain, pan=0.0, edge=-7.0, bus=None):
    """whole in the pauses, only its edges under words"""
    x = np.asarray(x, dtype=float)
    mono = x.mean(0) if x.ndim > 1 else x
    i0 = int(t * SR)
    m = np.zeros(len(mono))
    seg = PAUSE[max(0, i0):i0 + len(mono)]
    m[:len(seg)] = seg
    e = filt(mono, "highpass", 5200) + filt(mono, "lowpass", 230)
    (bus or sfx).add(pan_st(mono * m + e * (1 - m) * db(edge), pan), t, db(gain))


def hit(t, g=0.0):
    """the layered hit of a hitstop, made for a phone"""
    put(filt(snap(51), "highpass", 1800), t, -20 + g, edge=0)
    put(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), t + 0.004, -16 + g)
    put(cut(cymbal(52, 0.45), 0.4), t + 0.01, -30 + g, edge=0)


def fly(t0, t1, pan0, pan1, gain=-27.0, seed=0):
    """the fly's buzz from t0 to t1, its pan following it (above 5.2 kHz, so it is heard under words too)"""
    d = max(0.05, t1 - t0)
    b = np.asarray(buzz_hi(d, 29.0 + 3 * (seed % 3), seed), dtype=float)
    b = b.mean(0) if b.ndim > 1 else b
    n = len(b)
    env = np.minimum(1, np.minimum(np.arange(n) / (0.04 * SR), (n - np.arange(n)) / (0.06 * SR)))
    b = b * env
    k = max(1, n // 6)
    for i in range(6):                     # pan in six steps along the flight
        p = pan0 + (pan1 - pan0) * (i + 0.5) / 6
        seg = np.zeros(n)
        seg[i * k:(i + 1) * k if i < 5 else n] = b[i * k:(i + 1) * k if i < 5 else n]
        sfx.add(pan_st(seg, p), t0, db(gain))


def rubber(t, dur, up=True, gain=-16.0, pan=0.0, seed=0):
    """the lip stretching: a low rubbery creak (its body is under 230 Hz, so it is heard under words)"""
    f0, f1 = (60, 150) if up else (150, 70)
    put(cut(creak(dur, seed, f0, f1, (300, 700, 1400)), dur, 0.05), t, gain, pan, edge=-3)


# ================================================================= ambience: the office (room tone, the lamp's hum), snow outside
amb.x += pan_st(filt(brown(N, 1), "lowpass", 200), 0) * 0.30
amb.x += pan_st(filt(mono(bus_hum(N, 2)), "lowpass", 400), 0) * 0.05
for i, t0 in enumerate([c["glance"] + 0.05, SHOT["again"] + 0.3, SHOT["whoa"] + 0.2]):     # sleigh bells far away outside
    put(cut(sleigh(0.5, 40 + i), 0.45, 0.2), t0, -34, 0.5, edge=0, bus=bed)

# ================================================================= 1. the hook: he pulls one side; the other slides down anyway
rubber(0.0, 0.5, True, -24, 0.15, 1)                                         # he is already pulling: the lip creaks
rubber(c["slide"], c["teeth_end"] - c["slide"], False, -15, -0.15, 2)         # ...and the right side creeps down with it
put(boing(0.42, 130.0, 3), c["teeth_end"] + 0.01, -14, -0.15)                 # boing: it got there
put(cut(squeak(0.13, 1900, 2900), 0.13), c["notice"] + 0.02, -15, 0.1)        # eep
put(pen_tick(4), c["glance"] + 0.02, -22, -0.3, edge=0)                       # side-eye at the dentist

# ================================================================= 2. LEFT pulls both; the horse's skin shivers the fly off by itself
fly(c["fly1_in"], c["fly1_land"], -0.9, -0.55, -26, 1)
rubber(c["left"] - 0.04, 0.22, True, -14, 0.2, 3)
put(boing(0.4, 118.0, 7), c["drag"] + 0.02, -12, -0.2)                        # ...and the other side drops too
put(cut(hum_voice(0.22, 230.0, 5), 0.2, 0.06), c["help"] + 0.05, -30, -0.1, edge=-3)   # hm? (he looks at the dentist)
put(cut(shiver(0.4, 8), 0.38, 0.08), c["fly1_twitch"], -12, -0.6, edge=-2)  # the horse's skin: brrrt
put(cut(pew(0.2, 9, 1200.0, 4200.0), 0.2), c["fly1_twitch"] + 0.03, -17, -0.6, edge=0)   # the fly, flung: zip!
fly(c["fly1_twitch"] + 0.04, c["fly1_twitch"] + 0.45, -0.6, -0.95, -30, 2)

# ================================================================= 3. both: two tries, both sides each time
for i, t0 in enumerate([c["try1"], c["try2"]]):
    rubber(t0 - 0.03, 0.18, True, -15 + i, 0.15, 10 + i)
    put(boing(0.34, [124.0, 104.0][i], 11 + i), t0 + 0.07, -13 + 2 * i, -0.15)
put(cut(wahwah(4), 0.5, 0.15), c["sides_end"] + 0.02, -19, 0.0)              # wah-wah (the answer's beat)
for i, f in enumerate([5400, 6100, 6900, 7800]):                              # the chin turns to glass
    put(glint(f, 0.09, 30 + i), c["glass"] + 0.045 * i, -27, 0.1, edge=0, bus=bed)

# ================================================================= 4. the pullers: a bow each, they reach, they hold hands; one drags the other
for i, (t0, f) in enumerate([(c["two"], 784.0), (c["two"] + 0.16, 988.0)]):
    put(cut(pizz(f, 0.3, 20 + i), 0.26), t0, -18, [-0.25, 0.25][i], edge=-2)
put(cut(slide(520, 980, 0.32, 0.0, 3000, 5), 0.3), c["hold"], -24, 0.0, edge=-3)
put(slap_hit(21), c["clasp"], -16, 0.0, edge=-1)
hit(c["clasp"] + 0.02, -3)
put(cut(chime(1568.0, 0.5), 0.36, 0.12), c["clasp"] + 0.1, -29, 0.0, edge=0, bus=bed)         # the heart
put(cut(whoosh(0.2, 420, 2200, 33, 0.6), 0.2), c["cut_mid"] - 0.2, -29)
rubber(c["mid"], 0.25, True, -14, 0.25, 12)                                    # his left pulls...
put(cut(slide_whistle(0.4, 1600, 620), 0.4, 0.08), c["drag2"] + 0.06, -22, -0.25, edge=-3)   # ...the other is dragged along: wheee

# ================================================================= 5. harder: the cords pop; his hand to his neck
rubber(c["pull1"], c["harder_end"] - c["pull1"], True, -13, 0.0, 14)
put(np.tanh(2.0 * twang(98.0, 0.5, 3, -0.04)), c["harder"] + 0.02, -11, -0.1, edge=-2)    # twoing: the cords stand up
put(np.tanh(2.0 * twang(131.0, 0.45, 4, -0.04)), c["harder"] + 0.06, -13, 0.1, edge=-2)
put(cut(drip(5, 1300.0), 0.09, 0.03), c["harder_end"] + 0.01, -27, 0.2, edge=-6)                # a sweat drop
put(slap_hit(15), c["neck1"] - 0.02, -21, -0.2, edge=-2)                      # pat: hand on the neck

# ================================================================= 6. feel the cords: they twang; the fly walks one like a tightrope
fly(c["fly2_land"] - 0.55, c["fly2_land"], 0.8, 0.25, -27, 3)
put(pen_tick(7), c["fly2_land"], -25, 0.25, edge=0)
put(np.tanh(2.2 * twang(110.0, 0.6, 5, -0.03)), c["twang"], -10, 0.0, edge=-1)
for i in range(5):                                                             # its tiptoe steps on the cord
    t0 = c["fly2_land"] + 0.18 + 0.2 * i
    if t0 < c["they"] - 0.05:
        put(cut(pizz(1760.0 * (1.06 ** (i % 2)), 0.12, 30 + i), 0.08), t0, -27, 0.25, edge=0, bus=bed)
put(cut(slide_whistle(0.3, 2400, 1700), 0.28, 0.06), c["fly2_wob"] + 0.02, -27, 0.3, edge=-2)

# ================================================================= 7-8. the sheet: from the lip down to the chest
for i, f in enumerate([5600, 6400, 7300]):
    put(glint(f, 0.1, 40 + i), SHOT["sheet"] + 0.05 + 0.05 * i, -27, 0.0, edge=0, bus=bed)
r = riser(c["chest_w"] - c["pull2"], 4, 400, 2400)
put(r, c["pull2"], -30, 0.0, edge=-1, bus=bed)
put(cut(bell(1046.5, 0.8, 0.4), 0.7, 0.2), c["chest_w"] + 0.02, -18, 0.0, edge=0)        # ding: the chest
hit(c["chest_w"] + 0.01, -2)
put(cut(rustle(0.22, 16), 0.2, 0.06), c["tug"] - 0.02, -16, 0.0)             # the tug on the sweater...
put(boing(0.3, 160.0, 17), c["tug"] + 0.02, -15, 0.0)                         # ...and the lip jumps with it

# ================================================================= 9-10. the horse: proud; the ripple; the fly launched over to him
put(cut(whoosh(0.3, 300, 2600, 50, 0.9), 0.3), SHOT["horse"] - 0.18, -16, -0.3)     # whip
bwomp(mus, c["its"] + 0.02, 34, -14.0)                                         # his motif: a low brass blat
put(pen_tick(9), c["horse_w"] + 0.03, -22, -0.4, edge=0)                       # the ear flicks
put(cut(shiver(0.5, 18), 0.5, 0.1), c["twitch_w"] + 0.02, -12, -0.3, edge=-1)  # the skin ripples
put(cut(buzz_hi(0.35, 44.0, 19), 0.35, 0.1), c["twitch_w"] + 0.05, -28, -0.3, edge=0)
put(boing(0.4, 210.0, 20), c["fly3_launch"], -13, -0.3)                        # boing: the fly is catapulted
fly(c["fly3_launch"] + 0.02, c["land3"], -0.3, 0.2, -25, 4)
put(cut(whoosh(0.3, 300, 2600, 51, 0.9), 0.3), SHOT["flick"] - 0.18, -16, 0.3)      # whip back

# ================================================================= 11. it lands on HIM: he tries to twitch... only the lip drops
put(pen_tick(10), c["land3"], -20, 0.2, edge=0)
HOLD = c["flies"] - 0.16                                                         # 0.16 s of nothing before the biggest hit
rubber(c["tense"], HOLD - c["tense"], True, -13, 0.0, 21)                         # everything tenses, creaking
put(cut(drumroll(HOLD - c["tense"], 22), HOLD - c["tense"], 0.03), c["tense"], -30, 0.0, edge=0, bus=bed)
# THE BIGGEST HIT: on "flies" the lip drops, both sides, cords out; the fly doesn't move
put(boing(0.55, 92.0, 23), c["flies"] - 0.01, -7, 0.0, edge=0)
put(thump(0.36, 150, 44, 0.1, 5), c["flies"] - 0.01, -8, 0.0, edge=0)
put(cut(cymbal(24, 1.2), 1.0, 0.3), c["flies"], -22, 0.0, edge=0)
hit(c["flies"], 3)
put(cut(snicker(25, 175.0, 4), 0.5, 0.08), c["flies_end"] + 0.03, -10, -0.45)   # the horse laughs at him
put(glass_tink(26, 3200.0, 0.12), c["peek"] + 0.02, -26, 0.15, edge=0)          # one eye opens: still there

# ================================================================= 12. the button: hand on the neck, try it again; back to frame 1
put(cut(cork_pop(27, 900.0), 0.12), c["now2"] + 0.03, -19, 0.0, edge=-2)
put(slap_hit(28), c["hold2"] + 0.12, -18, -0.2, edge=-2)
put(pen_tick(29), c["hold2"] + 0.3, -26, -0.2, edge=0)                         # the fly hops onto the hand
rubber(c["it"], 0.3, True, -18, 0.15, 30)
put(cut(whoosh(0.2, 420, 2200, 52, 0.6), 0.2), c["cut_still"] - 0.12, -26)
rubber(c["settle"], 0.9, True, -21, 0.15, 31)                                   # the slow try runs into frame 1

# ================================================================= whooshes on the plain cuts
for i, s in enumerate(TL["shots"][1:]):
    if s["id"] not in ("horse", "flick", "loop", "hands", "button"):
        put(cut(whoosh(0.24, 380 + 90 * (i % 4), 2200, 500 + i, 0.7), 0.24), s["start"] - 0.2, -28)

SFX_LEVEL = -3.0
# ================================================================= the score, on a grid of whole bars (bar 1 comes round at the loop)
BPM, BEAT, BARS = fit_loop(DUR)
bar = 4 * BEAT
print(f"score: {BARS} bars at {BPM:.1f} BPM, a bar is {bar:.3f} s")
B = lambda k: min(DUR, k * bar)  # noqa: E731
groove(mus, 0.0, B(2), BPM, ["F", "Bb"], gain=-6, seed=10, kick_on=False, snaps=True, arp=True, bass=True, padv=False, cutoff=900)
groove(mus, B(2), B(4), BPM, ["F", "C", "Dm", "Bb"][:2], gain=-5, seed=11, padv=False, cutoff=950)
groove(mus, B(4), B(6), BPM, ["Bb", "C"], gain=-6, seed=12, padv=False, sixteen=True)
groove(mus, B(6), B(8), BPM, ["Dm", "Bb"], gain=-5, seed=13, padv=True, cutoff=1100)
groove(mus, B(8), B(10), BPM, ["F", "A"], gain=-5, seed=14, half=True, padv=False, snaps=False)
groove(mus, B(10), DUR, BPM, ["Bb", "C"], gain=-4, seed=15, padv=False, cutoff=950)
riff(mus, [(0, 77), (0.5, 76), (1.0, 77), (1.5, 72), (2.5, 74), (3.0, 72), (3.5, 69)], BEAT, t0=0.0, t1=B(4), every=8.0,
     inst=lambda m, d, s: music_box(mtof(m), d, s), gain=-22.0)                # his hook: a music box (it's Christmas)
for k0, k1 in [(0, 2), (4, 6), (10, BARS)]:                                    # sleigh bells on the beat
    for j in range(int(round((B(k1) - B(k0)) / BEAT))):
        t0 = B(k0) + j * BEAT
        if t0 < DUR - 0.05:
            mus.add(pan_st(cut(mono(sleigh(0.14, 300 + j)), 0.12, 0.04), 0.25 * (-1) ** j), t0, db(-33 if j % 2 else -30))
bwomp(mus, B(8) + 0.01, 31, -17.0)
for i, m in enumerate([72, 74, 76]):                                           # the last bar leads into the first
    mus.add(pan_st(mono(music_box(mtof(m), 0.3, 70 + i)), 0), DUR - BEAT * (0.75 - 0.25 * i), db(-22))
silence(mus, [(0.0, 0.30)] + [(a, b) for a, b in c["stops"]])

# ================================================================= four soft words of the take, lifted (qc_audio.py: under 10 dB over the bed)
LIFT = [("on", 2.48, 3.0), ("the", 2.92, 6.0), ("in", 8.15, 5.0), ("and", 10.65, 5.0)]


def lift_words(vo):
    """each soft word lifted inside its own span only (ramps inside it), never above half the take's peak, so the
    take's level (master normalises to its peak) does not move"""
    g = np.ones(len(vo))
    top = np.abs(vo).max()
    for txt, t0, gdb in LIFT:
        w = next((w for w in TL["words"] if abs(w["start"] - t0) < 0.06 and w["word"].strip(".,?!").lower() == txt), None)
        if w is None:
            print(f"lift: no word {txt!r} near {t0}")
            continue
        a, b = int(w["start"] * SR), int(w["end"] * SR)
        r = min(int(0.012 * SR), (b - a) // 3)
        pk = np.abs(vo[a:b]).max() + 1e-9
        k = min(db(gdb), 0.5 * top / pk)
        env = np.ones(b - a)
        env[:r] = np.linspace(0, 1, r)
        env[-r:] = np.linspace(1, 0, r)
        g[a:b] = np.maximum(g[a:b], 1 + (max(1.0, k) - 1) * env)
        print(f"lift: {txt}@{w['start']:.2f} x{max(1.0, k):.2f}")
    return vo * g


master(WORK, sfx, bed, mus, amb, levels={"music": -14, "amb": -20, "sfx": SFX_LEVEL}, duck={"music": 0.72}, voice_fx=lift_words)
