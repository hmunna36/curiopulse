"""Which Way Does Your Hand Bend FURTHER? ✋ Short: sound design, score and mix, cue-locked to timeline.json.

Usage: python3 audio.py <work_dir>
Reads timeline.json + voice.wav; writes mix.wav (48 kHz stereo, -14 LUFS, <= -1 dBTP) and stems/.
Everything is synthesized (sfxkit atoms); the only recorded sound is the narration.

Campsite darts night (a low room tone under 230 Hz, the fire's crackle above 5.4 kHz, crickets above 5 kHz): the hand
tipping out to the pinky side (a soft creak, a run of glints as the green arc draws), the swing over to the thumb side and
its STOP (a low wooden knock under "THUMB", a brassy slide down in the pause after it), the raccoon's card (a paper fwip
and its marimba motif), the flash-forward (a whoosh in, a soft thud out), the hand turning to glass (glints), the
doorstop's BONK just after "DOORSTOP." (a wooden bonk and the layered hitstop hit), the fingertip pressing the bump (a soft
boop), the wrist bone slamming into the knob (kept under 250 Hz and above 5 kHz: it sits on "slams"), the cushion squish
after "short.", the wide swing and the raccoon's 7 (its motif in the pause after "room."), the dart picked up (a steel
shing), the practice swings (high whooshes), a drumroll under "like throwing a dart", FULL SILENCE, the throw (a whoosh),
the THUNK of the bullseye (the biggest hit: layered, with the board's quivering twang), sparkles, the raccoon's leap with
its 10 (ta-DA and confetti pops, in the pause after "smooth."), the flick (a whoosh), the whip to the cave (torch crackle,
a drip, a bone-flute toot), the hunter's stone flying, its BONK on the mammoth after "it." and the mammoth's annoyed toot,
the whip back, the thumb side's stop twice (a knock in the pause after "side?", a low one under "doorstop"). The score is
the loop score: a campfire folk groove with his fiddle-pluck motif, a mystery inside the glass, a bright section for the
room, a held drumroll, a triumphant groove after the bullseye, a cave drum, the campfire again into bar 1; it stops dead
six times.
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


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def soft(x, k=3.0):
    x = norm(x)
    return np.tanh(k * x) / np.tanh(k)


def low(y, f=250.0):
    return filt(y, "lowpass", f)


def high(y, f=5200.0):
    return filt(y, "highpass", f)


def low_thud(t, gain, f=150.0, dur=0.3, tau=0.1, bus=None):
    """a knock under a word: almost all of it under 200 Hz"""
    (bus or bed).add(thump(dur, f, f * 0.3, tau), t, db(gain))


def strain(t, dur, gain, seed=0):
    """a wrist straining: a low rubbery creak (under 240 Hz: it can sit under the words)"""
    y = creak(dur, seed, 50, 120)
    bed.add(pan_st(fade(filt(filt(y, "lowpass", 200), "lowpass", 200), 0.04, 0.05), 0.15), t, db(gain))


def shimmer(t, gain, n=7, seed=0, pan=0.0, step=0.05, f0=5600.0, df=360.0):
    """a run of tiny high glints (all above 5 kHz: it can sit on a word); df < 0 runs down"""
    for i in range(n):
        bed.add(pan_st(glint(f0 + df * i, 0.08, seed + i), pan - 0.2 + 0.07 * i), t + step * i, db(gain))


def fwip(t, gain, seed=0, pan=0.0, dur=0.14):
    """a quick move: a short whoosh kept above 5 kHz (it can sit on a word)"""
    y = high(whoosh(dur, 1800, 7000, seed, 0.5), 5200)
    bed.add(pan_st(fade(y, 0.004, 0.04), pan), t, db(gain))


def mar(t, m, gain, seed=0, pan=0.0, dur=0.16):
    """one marimba note (the raccoon's motif)"""
    sfx.add(pan_st(fade(marimba(L.mtof(m), dur, seed), 0.001, 0.05), pan), t, db(gain))


def wood_knock(t, gain, seed=0, edges=False, pan=0.0):
    """the wrist hitting its stop: a dry wooden knock (a bonk with a click); edges=True keeps it under 250 Hz and above
    5 kHz, so it can sit on a word"""
    y = soft(thump(0.16, 420.0, 160.0, 0.035, seed), 2.4)
    cl = soft(high(crack(0.03, seed + 1, 0.006, 3000), 3500), 2.0)
    if edges:
        sfx.add(pan_st(fade(low(y, 240), 0.001, 0.05), pan), t, db(gain + 3))
        bed.add(pan_st(fade(high(cl, 5200), 0.0005, 0.02), pan), t, db(gain - 2))
    else:
        sfx.add(pan_st(fade(y, 0.001, 0.05), pan), t, db(gain))
        sfx.add(pan_st(fade(cl, 0.0005, 0.02), pan), t, db(gain - 4))


def layered_hit(t, mid=True, gain=0.0):
    """the hitstop's hit: a crisp transient, a body, a short bright tail (sound.md, "Hitstops"); mid=False keeps the body
    out of the speech band (for a hit that sits on a word)"""
    sfx.add(pan_st(filt(snap(51), "highpass", 1800 if mid else 5200), 0.0), t, db(-20 + gain))
    if mid:
        sfx.add(pan_st(filt(filt(kick(0.9), "highpass", 300), "lowpass", 950), 0.0), t + 0.004, db(-17 + gain))
        sfx.add(cymbal(52, 0.35), t + 0.01, db(-31 + gain))
    else:
        sfx.add(pan_st(filt(kick(0.9), "lowpass", 240), 0.0), t + 0.004, db(-13 + gain))


# ================================================================= ambience: the campsite at night (all but the cave)
room = norm(filt(brown(N, 3), "lowpass", 230) * (0.9 + 0.1 * np.sin(2 * np.pi * 0.11 * tt)))
fire = norm(crackle(N, 7.0, 4, 5400, 11000))
cave_g = gate(N, [(SHOT["tools"] - 0.05, END["tools"] + 0.02)])
camp_g = 1.0 - cave_g
amb.x += pan_st(room * camp_g, 0.0) * 0.3
bed.x += pan_st(fire * camp_g, 0.35) * db(-35)
crickets(0.3, SHOT["tools"] - 0.1, bed, -33, seed=7, f=5600, rate=0.9)
crickets(END["tools"] + 0.1, DUR - 0.3, bed, -33, seed=8, f=5600, rate=0.9)
# the cave: a deeper, hollow room tone and the torch's crackle (louder, closer)
cave_room = norm(filt(brown(N, 21), "lowpass", 180))
amb.x += pan_st(cave_room * cave_g, 0.0) * 0.36
bed.x += pan_st(norm(crackle(N, 14.0, 22, 4800, 10000)) * cave_g, -0.6) * db(-29)

# ================================================================= 1. the hook: Tip your hand to your pinky... now your THUMB.
strain(0.0, c["pinky0_end"] + 0.1, -18, 1)                                                    # frame 0: the hand tipping out (low)
shimmer(c["pinky0"] + 0.05, -26, 8, 2, 0.4, 0.06, 5600.0, 300.0)                              # the green arc draws (high)
fwip(c["now1"] + 0.02, -21, 3, 0.0, 0.2)                                                      # the swing over
wood_knock(c["jam1"], -15, 4, edges=True, pan=-0.2)                                           # STOP: a knock under "THUMB" (low + high)
fail = slide(330.0, 196.0, 0.26, vib=0.0, harm=6)                                             # the fail: a brassy slide down
sfx.add(pan_st(fade(fail, 0.01, 0.06), -0.15), c["thumb1_end"] + 0.04, db(-18))              # (in the pause after "THUMB.")

# ================================================================= 2. the answer: Stuck already? You hit a bony DOORSTOP.
fwip(c["card3"] - 0.03, -22, 10, -0.45)                                                       # the raccoon's card goes up
bed.add(pan_st(fade(high(whoosh(0.16, 900, 6000, 12, 0.6), 4800), 0.004, 0.04), 0.4), c["ff"] - 0.02, db(-21))   # the window pops in
fwip(c["ff"] + 0.58, -19, 13, 0.4, 0.12)                                                        # and out (high: it sits on "hit")
shimmer(c["glass"] + 0.04, -25, 7, 20, 0.15)                                                  # the hand turns to glass
bed.add(pan_st(glint(6400, 0.14, 21), -0.2), c["door1"] + 0.02, db(-19))                      # the knob lights up (high, on the word)
strain(c["bonk1"] - 0.3, 0.3, -17, 22)                                                        # the tip toward it
wood_knock(c["bonk1"], -12, 23, pan=-0.2)                                                     # BONK (just after "DOORSTOP.")
layered_hit(c["bonk1"] + 0.04, mid=True, gain=-1.0)                                           # the hitstop's hit

# ================================================================= 3. Feel that thumb-side bump? A wrist bone slams into it.
low_thud(c["press"], -11, 170.0, 0.18, 0.05)                                                  # the fingertip presses the bump
bed.add(pan_st(glint(7200, 0.1, 30), -0.3), c["press"] + 0.03, db(-17))                       # the ring
strain(c["a2"], c["slams"] - c["a2"], -18, 31)                                                # the slow slide toward the knob
wood_knock(c["bonk2"], -10, 32, edges=True, pan=-0.25)                                        # the slam (on "slams": low + high only)
bed.add(pan_st(fade(high(whoosh(0.2, 2000, 8000, 33, 0.4), 5200), 0.01, 0.06), -0.2), c["bonk2"] + 0.02, db(-25))

# ================================================================= 4. Pinky side? The bone there stops short. Tons of room.
fwip(c["pinky2"] - 0.02, -22, 40, 0.35, 0.22)                                                 # the swing to the pinky side
bed.add(pan_st(glint(5800, 0.12, 41), 0.3), c["short"] + 0.02, db(-22))                       # the short bone glows (high)
sq = soft(squelch(0.22, 42), 2.5)
sfx.add(pan_st(fade(sq, 0.005, 0.06), 0.3), c["squish"], db(-15))                            # the cushion squish (after "short.")
sfx.add(pan_st(whoosh(0.2, 300, 2200, 43), 0.1), SHOT["room"] - 0.18, db(-24))               # out to the wide shot
shimmer(c["tons"] - 0.2, -25, 9, 44, 0.3, 0.05, 5400.0, 260.0)                                # the long green arc draws (high)
fwip(c["card7"] - 0.03, -22, 45, -0.45)                                                       # the raccoon's second card
for i, m in enumerate((72, 76, 79)):                                                          # its motif, rising (in the pause after "room.")
    tn = c["room_end"] + 0.03 + 0.09 * i
    if tn + 0.12 < c["now3"] - 0.03:
        mar(tn, m, -17 + (1 if i == 2 else 0), 46 + i, -0.35, 0.14)

# ================================================================= 5. the dart: Now swing it diagonally... like throwing a dart.
bed.add(pan_st(glint(8200, 0.16, 50), 0.2), SHOT["dart"] + 0.03, db(-20))                     # the dart in his pinch: a steel shing
sfx.add(pan_st(whoosh(0.22, 300, 2400, 51), 0.2), SHOT["aim"] - 0.18, db(-24))               # the whip to the board's view
for i, ts in enumerate((c["diag"] + 0.05, c["throwing"] - 0.05, c["dart_w"])):               # the practice swings (high)
    fwip(ts, -23, 52 + i, 0.25 - 0.2 * i, 0.26)
dr = drumroll(c["dart_end"] - c["like"] + 0.05, 55)                                           # the held breath: a drumroll building
bed.add(pan_st(fade(high(dr, 3000), 0.3, 0.02), 0.0), c["like"], db(-27))
# FULL SILENCE from the end of "dart." to the THUNK (the music is out; the drumroll stops dead); the throw:
fwip(c["release"], -22, 56, 0.0, 0.18)
sfx.add(pan_st(fade(high(whoosh(0.26, 700, 5000, 57, 0.7), 1500), 0.01, 0.05), 0.15), c["release"] + 0.05, db(-21))   # the dart flies
# THUNK: the biggest hit of the Short (layered; soft-clipped for body), the board's quiver
th = soft(thump(0.22, 520.0, 140.0, 0.05, 58), 3.0)
sfx.add(pan_st(fade(th, 0.0005, 0.06), 0.0), c["thunk"], db(-8))
tk = soft(high(crack(0.05, 59, 0.008, 3000), 3800), 3.0)
bed.add(pan_st(fade(tk, 0.0005, 0.02), 0.0), c["thunk"] + 0.003, db(-12))
layered_hit(c["thunk"] + 0.03, mid=True, gain=2.0)
sfx.add(pan_st(fade(twang(140.0, 0.4, 60, -0.02), 0.002, 0.08), 0.1), c["thunk"] + 0.06, db(-22))   # the dart quivers (low twang)
shimmer(c["thunk"] + 0.12, -22, 9, 61, 0.0, 0.04, 5800.0, 340.0)                               # BULLSEYE! sparkles (high)

# ================================================================= 6. SO smooth. Your wrist's favorite move. (the 10, the flick)
mar(c["card10"] - 0.04, 79, -15, 70, -0.35, 0.12)                                             # ta-
mar(c["card10"] + 0.05, 91, -14, 71, -0.35, 0.18)                                             # -DA! (its motif, after "smooth.")
for i in range(6):                                                                             # confetti pops (high)
    bed.add(pan_st(glint(6000 + 400 * i, 0.06, 72 + i), -0.6 + 0.24 * i), c["card10"] + 0.03 + 0.05 * i, db(-24))
fwip(c["flick"], -21, 78, 0.3, 0.24)                                                          # the flick along the dart path
bed.add(pan_st(glint(8600, 0.18, 79), 0.0), c["cut_grin"] + 0.05, db(-21))                     # his grin's sparkle

# ================================================================= 7. Stone tools might have shaped it. (the cave)
sfx.add(pan_st(whoosh(0.22, 260, 2000, 80), -0.1), SHOT["tools"] - 0.2, db(-23))             # the whip to the cave
sfx.add(pan_st(fade(drip(81, 1400.0), 0.001, 0.05), 0.5), SHOT["tools"] + 0.12, db(-24))     # a drip in the cave (before "Stone")
low_thud(c["maybe"] + 0.02, -18, 140.0, 0.2, 0.05)                                            # MAYBE? stamped on the wall (low)
fwip(c["toss"] - 0.05, -22, 82, -0.3, 0.2)                                                    # the hunter's flick
bed.add(pan_st(fade(high(whoosh(0.5, 900, 7000, 83, 0.5), 5000), 0.02, 0.1), 0.1), c["toss"] + 0.05, db(-15))   # the stone flies (high)
wood_knock(c["bonk_m"], -14, 84, pan=0.3)                                                     # BONK on the mammoth (after "it.")
toot = slide(233.0, 330.0, 0.22, vib=0.0, harm=7)                                             # the mammoth's annoyed toot
sfx.add(pan_st(fade(toot, 0.01, 0.06), 0.35), c["bonk_m"] + 0.14, db(-19))

# ================================================================= 8. the button: Thumb side? Still a doorstop.
sfx.add(pan_st(whoosh(0.2, 300, 2200, 90), -0.1), SHOT["button"] - 0.18, db(-24))           # the whip back
fwip(c["thumb3"] + 0.05, -23, 91, -0.2, 0.2)                                                  # the tip toward the thumb
wood_knock(c["side3_end"] + 0.02, -14, 92, pan=-0.2)                                          # STOP (in the pause after "side?")
wood_knock(c["bonk3"], -14, 93, edges=True, pan=-0.2)                                         # STOP again (low, under "doorstop")
low_thud(c["bonk3"] + 0.03, -19, 160.0, 0.2, 0.05)                                            # the DOORSTOP stamp

# ================================================================= score: the loop score, stopping dead six times
BPM, BEAT, BARS = fit_loop(DUR, 96, 128, want=104)     # an easy campfire tempo
bB = bar_at(SHOT["door"], BEAT)                         # inside the glass (on a bar line)
bC = bar_at(SHOT["room"], BEAT)                         # out again: the room (bright)
bD = bar_at(SHOT["aim"], BEAT)                          # the held breath (the drumroll; the music thins)
bE = bar_at(c["thunk"], BEAT, 1)                        # the bullseye: triumphant (on the beat nearest the THUNK)
bF = bar_at(SHOT["tools"], BEAT, 1)                     # the cave drum (on the beat nearest its cut)
bG = bar_at(SHOT["button"], BEAT)                       # the campfire again, on a BAR line: whole bars to the loop
print(f"loop score: {BARS} bars at {BPM:.1f} BPM (beat {BEAT:.3f} s; bars x 4 x beat = {BARS * 4 * BEAT:.3f} s = DUR {DUR:.3f} s); "
      f"sections at {bB:.2f}, {bC:.2f}, {bD:.2f}, {bE:.2f}, {bF:.2f}, {bG:.2f} s")
fiddle = lambda m, d, s: pizz(L.mtof(m), 0.32, s)                                             # his motif: fiddle plucks
HOOK = [(0, 67), (0.5, 71), (1, 74), (2, 72), (2.5, 71), (3, 67), (4, 69), (4.5, 72), (5, 76), (6, 74), (6.5, 72), (7, 71)]
groove(mus, 0.0, bB, BPM, ["G", "C"], gain=-15.0, seed=10, kick_on=False, snaps=False, arp=False)   # the campfire: soft under the hook
groove(mus, bB, bC, BPM, ["Em", "C", "Am", "B"], gain=-15.5, seed=11, kick_on=False, snaps=False, padv=True, arp=False, cutoff=1100)   # inside: a mystery
k = 0
while bB + k * BEAT / 2 < bC - 0.05:                                                           # harpsichord ticks inside the glass
    m = [64, 67, 71, 76, 71, 67, 64, 59][k % 8]
    mus.add(pan_st(fade(harpsi(L.mtof(m), 0.24, 300 + k), 0.002, 0.05), 0.2 * ((-1) ** k)), bB + k * BEAT / 2, db(-29))
    k += 1
groove(mus, bC, bD, BPM, ["G", "D", "Em", "C"], gain=-16.5, seed=12, kick_on=True, snaps=False)   # the room: bright
groove(mus, bD, bE, BPM, ["Am", "E"], gain=-17.0, seed=13, kick_on=False, snaps=False, padv=True, arp=False, cutoff=900)   # the held breath
groove(mus, bE, bF, BPM, ["G", "D", "C", "G"], gain=-12.5, seed=14, kick_on=True, sixteen=True)   # the bullseye: triumphant
claps(mus, c["thunk"] + 0.3, bF, BEAT)
groove(mus, bF, bG, BPM, ["Am", "G"], gain=-14.5, seed=15, kick_on=True, snaps=False, arp=False, padv=False, cutoff=800)   # the cave drum
groove(mus, bG, DUR - 1e-4, BPM, ["G", "C"], gain=-17.0, seed=16, kick_on=False, snaps=False)   # the campfire again
riff(mus, HOOK, BEAT, bG, DUR - 0.05, every=8, inst=fiddle, gain=-22, octave=None)
riff(mus, HOOK[:6], BEAT, bC, bD - 0.05, every=8, inst=fiddle, gain=-23, octave=None)       # his motif in the room too
# the last beat leads into bar 1 (two pickup plucks, gone before the loop)
mus.add(pan_st(fade(pizz(L.mtof(74), 0.2, 500), 0.002, 0.05), 0.2), DUR - BEAT, db(-21))
mus.add(pan_st(fade(pizz(L.mtof(71), 0.18, 501), 0.002, 0.06), -0.2), DUR - BEAT / 2, db(-22))
# the dead stops (direction.md rule 16): the hook's STOP and "Stuck already?", the doorstop's BONK, the slam, FULL SILENCE
# before the THUNK (the payoff), the mammoth's BONK, the button's last word
silence(mus, [(0.0, c["tip"] + 0.22),                             # the music enters after the first word
              (c["jam1"] - 0.03, c["stuck"] + 0.12),
              (c["door1"] - 0.05, c["feel"] + 0.12),
              (c["bonk2"] - 0.05, c["it2_end"] + 0.08),
              (c["dart_end"] - 0.02, c["thunk"] + 0.04),
              (c["it3_end"] - 0.02, c["thumb3"] + 0.1),
              (c["door2"] - 0.05, c["door2_end"] + 0.06)])                   # a stop on the button's last word; two plucks into bar 1

# ================================================================= voice + mix
master(WORK, sfx, bed, mus, amb, levels={"music": -13.0, "sfx": -11.5}, duck={"music": 0.72})
