"""Edit timeline for the Can Your Fingers MARCH in Step? 🥁 Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.

The story: a cosy cabin in December. His two hands are two finger soldiers (index and middle = legs, red boot left, blue
boot right, a peg head in a shako on the knuckles) marching on a red toy drum, a nutcracker sergeant calling the steps. FASTER: the
legs tangle and the two slide into a MIRROR (insides together, outsides together). "They quit the army... to DANCE": the
hats fly off, the music box springs open, the nutcracker's jaw hits the table. Look at yours: the mirror line. Swap in one
ring finger: still a mirror. A window on his head: the brain folds a sheet of paper, cuts ONE dancer, unfolds TWO. In one
study five hundred flips (500 toy soldiers turn into dancers in a wave), flips back: ZERO (the sergeant himself pops into a
tutu). "Come on, sergeant. AGAIN!": caught waltzing with the ballerina, he snaps to attention and the march starts again.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # the tight rules (5 Nov 2026): nothing after the last line, the loop within 1.0 s
# v3 stamped these words early inside their takes (after a tightened pause): move them onto the voice's own bursts
T.retime("They quit the army", 5.60, 6.75)
T.retime("half the work", 16.25, 17.25)
DUR = T.duration
W, E, ev, find = T.W, T.E, T.ev, T.find

i_m1 = find("it's a MIRROR")             # the mirror line
i_m2 = find("still a MIRROR")
i_one2 = find("cut one")
i_fl1 = find("hundred flips")
i_fl2 = find("Flips back")

SHOTS = [
    ("hook", None),                 # C front: two finger soldiers marching on the drum, his face right behind them
    ("hookb", "like soldiers"),     # X low: the boots: LEFT (red + red), RIGHT (blue + blue)
    ("fast", "Now FASTER"),         # M high, three-quarter: his strained face, the legs blur, tangle, slide into the mirror
    ("out", "Out of step"),         # X low: the colours no longer match: red + blue
    ("quit", "They quit"),          # C front: the two soldiers throw their hats away
    ("dance", "to DANCE"),          # whip, M: the spotlight, the music box springs open, the kicks (hitstop)
    ("jaw", None),                  # C the nutcracker: the jaw drops, CLACK
    ("yours", "Look at yours"),     # X low: insides together ... outsides together
    ("mirror", "it's a MIRROR"),    # H from above: the mirror line between the hands
    ("odd", "Swap in"),             # C one hand: the boots hop over to the ring finger
    ("oddb", "Usually"),            # M front: they try to march ...
    ("oddc", "still a"),            # X low: ... insides, outsides: still a mirror (the line drops in)
    ("palm", None),                 # C the nutcracker: the facepalm
    ("idea", "Maybe a"),            # C his head: a window opens: the brain at a craft desk with a sheet of paper
    ("cut", "half the work"),       # X inside the window, the held shot: it folds the sheet, cuts ONE dancer, silence ...
    ("two", "TWO"),                 # M: the paper unfolds: TWO dancers (hitstop, the biggest hit)
    ("study", "In one study"),      # whip, W: five hundred toy soldiers in ranks, marching
    ("flips", "five hundred"),      # M higher: the wave: soldier after soldier flips into a dancer, the counter spins to 500
    ("back", "Flips back"),         # C the nutcracker with a megaphone in front of them: BACK!
    ("zero", "ZERO"),               # X: POOF, the sergeant in a tutu, a big 0 (hitstop)
    ("serg", "Come on"),            # M front: the sergeant waltzing with the ballerina on the drum; his side-eye
    ("again", "AGAIN"),             # C the nutcracker: caught, snaps to attention, CLACK
    ("loop", None),                 # frame 1 again (the hook's state at negative time)
]
special = {
    "out": 4.505,                   # just before "Out" (4.53 s), so the flash-forward's window (4.0-4.5 s) is gone by the cut
    "dance": W("to DANCE") - 0.04,
    "jaw": E("DANCE.") - 0.12,
    "palm": E("MIRROR.", 0, i_m2 + 2) - 0.02,
    "cut": W("half the work") - 0.10,
    "two": W("TWO.") - 0.04,
    "loop": DUR - 0.5,
}

CHUNKS = [
    "March / your fingers",
    "in step,",
    "like / soldiers.",
    "Now FASTER!",
    "Out of step?",
    "They quit / the army...",
    "to DANCE.",
    "Look at / yours:",
    "it's a / MIRROR!",
    "Swap in / one",
    "ring finger?",
    "Usually,",
    "still a / MIRROR.",
    "Maybe / a mirror's just",
    "half / the work:",
    "cut one,",
    "get",
    "TWO.",
    "In one / study,",
    "five hundred / flips.",
    "Flips back?",
    "ZERO.",
    "Come on, / sergeant.",
    "AGAIN!",
]
Y, O, C, R, G, B, V, S, PK = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"], P["P"]
COLOR = {"march": Y, "fingers": Y, "step": C, "soldiers": Y, "faster": Y, "out": Y, "quit": Y, "army": C, "dance": PK, "yours": Y,
         "mirror": C, "ring": Y, "finger": Y, "usually": S, "still": Y, "half": Y, "one": Y, "two": PK, "cut": C,
         "five": Y, "hundred": Y, "flips": PK, "back": O, "zero": Y, "sergeant": Y, "again": Y}
DISPLAY = {"five hundred": ["500"]}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values())

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}
en = {s_["id"]: s_["end"] for s_ in shots}

cues = {
    "march": W("March your"), "your": W("your fingers"), "fingers": W("fingers"), "in": W("in step"), "step": W("step,"), "like": W("like soldiers"),
    "soldiers": W("soldiers."), "soldiers_end": E("soldiers."), "now": W("Now FASTER"), "faster": W("FASTER!"), "faster_end": E("FASTER!"),
    "out": W("Out of"), "step2": T.words[find("Out of step") + 2]["start"], "step2_end": T.words[find("Out of step") + 2]["end"],
    "they": W("They quit"), "quit": W("quit"), "the": W("the army"), "army": W("army..."), "army_end": E("army..."), "to": W("to DANCE"),
    "dance": W("DANCE."), "dance_end": E("DANCE."),
    "look": W("Look at"), "yours": W("yours:"), "yours_end": E("yours:"), "its": T.words[i_m1]["start"], "mirror1": T.words[i_m1 + 2]["start"],
    "mirror1_end": T.words[i_m1 + 2]["end"],
    "swap": W("Swap in"), "in2": W("in one ring"), "one1": W("one ring"), "ring": W("ring finger"), "finger": W("finger?"), "finger_end": E("finger?"),
    "usually": W("Usually,"), "usually_end": E("Usually,"), "still": W("still a"), "mirror2": T.words[i_m2 + 2]["start"], "mirror2_end": T.words[i_m2 + 2]["end"],
    "maybe": W("Maybe"), "mirrors": W("mirror's"), "just": W("just half"), "half": W("half the"), "the2": W("the work"), "work": W("work:"), "work_end": E("work:"),
    "cut": T.words[i_one2]["start"], "one2": T.words[i_one2 + 1]["start"], "one2_end": T.words[i_one2 + 1]["end"], "get": W("get TWO"),
    "two": W("TWO."), "two_end": E("TWO."),
    "in3": W("In one study"), "study": W("study,"), "study_end": E("study,"), "five": W("five hundred"), "hundred": W("hundred"),
    "flips1": T.words[i_fl1 + 1]["start"], "flips1_end": T.words[i_fl1 + 1]["end"],
    "flips2": T.words[i_fl2]["start"], "back": T.words[i_fl2 + 1]["start"], "back_end": T.words[i_fl2 + 1]["end"],
    "zero": W("ZERO."), "zero_end": E("ZERO."),
    "come": W("Come on"), "on": W("on, sergeant"), "sergeant": W("sergeant."), "sergeant_end": E("sergeant."),
    "again": W("AGAIN!"), "again_end": E("AGAIN!"), "end": DUR,
}
c = cues
assert c["mirror2"] > c["swap"] > c["mirror1"] and c["one2"] > c["cut"] > c["work"], "a repeated word found the wrong match"
assert c["flips2"] > c["flips1"] > c["five"] and c["zero"] > c["back"] > c["flips2"], "the flips are out of order"

# ---- the beat: 12 bars across the Short (fit_loop picks the same: audio.py asserts it), one step = one beat while marching
BARS = 12
BEAT = DUR / (BARS * 4)
cues["beat"] = BEAT
b = lambda k: round(k * BEAT, 4)                       # the time of beat k

# ---- the steps: per hand a list of [time, leg] landings; leg 'l' = the soldier's left leg (red boot), 'r' = right (blue).
# marching: both hands land the same leg. The mirror: 'I' = the two inside legs (his right hand's l, his left hand's r),
# 'O' = the two outside legs (his right hand's r, his left hand's l).
RH, LH, steps = [], [], []
def land(tt, kind):
    steps.append([round(tt, 4), kind])
    if kind in "LR":
        RH.append([round(tt, 4), kind.lower()]); LH.append([round(tt, 4), kind.lower()])
    elif kind == "I":
        RH.append([round(tt, 4), "l"]); LH.append([round(tt, 4), "r"])
    elif kind == "O":
        RH.append([round(tt, 4), "r"]); LH.append([round(tt, 4), "l"])
# the lap before frame 0 (the loop): ... R at -2 beats, L at -1 beat, R on frame 0
land(b(-2), "L"); land(b(-1), "R")
# hook: one step a beat. On screen the soldiers face us: their RIGHT legs (turquoise) are the boots on the LEFT of each hand, so the step
# that lands the screen-left boots carries the LEFT tag (a viewer copies what he sees): b(3) LEFT, b(4) RIGHT
for k in range(0, 5): land(b(k), "L" if k % 2 == 0 else "R")
cues["tagL"], cues["tagR"] = b(3), b(4)
# FASTER: halves, then quarters, then the tangle
t0 = b(5)                                              # 2.93 s
fast = [(t0, "R"), (t0 + BEAT * 0.5, "L"), (t0 + BEAT * 0.875, "R"), (t0 + BEAT * 1.125, "L"), (t0 + BEAT * 1.375, "R"), (t0 + BEAT * 1.625, "L")]
for tt, k in fast: land(tt, k)
cues["tangle"] = round(t0 + BEAT * 1.72, 4)            # the legs trip over each other
cues["flip"] = b(7)                                    # 4.11 s: the first mirror step
cues["cut_fast"] = round(c["faster"] + 0.34, 4)        # inside the fast shot the camera jumps in close on the boots
for j in range(0, 5): land(b(7) + j * BEAT * 0.5, "I" if j % 2 == 0 else "O")       # quick mirror steps under "Out of step?"
# quit: the hats; one step a beat (the mirror keeps going)
for j, k in enumerate(range(10, 12)): land(b(k), "O" if j % 2 == 0 else "I")
# DANCE: kicks at half beats with a swing
d0 = b(12.5)
for j in range(0, 6): land(d0 + j * BEAT * 0.5, "O" if j % 2 == 0 else "I")
# Look at yours: slow and readable: insides, outsides, insides, outsides
cues["inside"] = round(c["look"] + 0.10, 4)
cues["outside"] = round(c["yours_end"] - 0.02, 4)
land(cues["inside"], "I"); land(cues["outside"], "O")
land(c["mirror1"] - 0.06, "I"); land(c["mirror1"] + BEAT * 0.75, "O")
# swap in one ring finger: his right hand lifts off (the boots hop); his left waits
cues["hop"] = round(c["ring"] - 0.05, 4)               # the boots leave
cues["hop_end"] = round(c["finger_end"] + 0.03, 4)         # they land on the next fingers
land(c["swap"] + 0.02, "I")
# they try to march again ... and it slides back into the mirror
u0 = c["usually"] - 0.06
land(u0, "R"); land(u0 + 0.30, "L"); land(u0 + 0.58, "R")
cues["flip2"] = round(c["still"] + 0.06, 4)
land(cues["flip2"], "I"); land(c["mirror2"] - 0.10, "O"); land(c["mirror2"] + 0.16, "I"); land(c["mirror2"] + 0.45, "O")
# on under the window: a lazy mirror step a beat
k0 = int(c["maybe"] / BEAT) + 1
for j, k in enumerate(range(k0, k0 + 3)): land(b(k), "I" if j % 2 == 0 else "O")
# the waltz behind the sergeant
k1 = int(st["serg"] / BEAT) + 1
for j, k in enumerate(range(k1, k1 + 2)): land(b(k), "I" if j % 2 == 0 else "O")
# AGAIN!: attention, then the march (the loop's own steps: L at end - 2 beats, R at end - 1 beat)
land(DUR - 2 * BEAT, "L"); land(DUR - BEAT, "R"); land(DUR, "L")
steps.sort(key=lambda s: s[0]); RH.sort(key=lambda s: s[0]); LH.sort(key=lambda s: s[0])
cues["RH"], cues["LH"], cues["steps"] = RH, LH, steps

# ---- the other beats
cues["hats"] = round(c["quit"] + 0.04, 4)              # both hats fly
cues["open"] = round(c["dance"] - 0.02, 4)             # the music box springs open
cues["kick"] = round(d0 + BEAT * 0.5, 4)
cues["hit_dance"] = round(c["dance"] + 0.22, 4)        # the hitstop: box open, ballerina up, legs out
cues["jawdrop"] = round(st["jaw"] + 0.10, 4)      # the nutcracker's jaw hits the table
cues["line"] = round(c["mirror1"] - 0.26, 4)           # the mirror line lands
cues["facepalm"] = round(c["mirror2_end"] + 0.03, 4)
cues["win"] = round(c["maybe"] - 0.02, 4)              # the window opens on his head
cues["fold"] = round(c["half"] + 0.04, 4)              # the sheet folds in half
cues["snip0"] = round(c["cut"] - 0.02, 4)              # the scissors start
cues["snip1"] = round(c["one2_end"] + 0.10, 4)         # ... and finish
cues["off"] = round(c["one2_end"] + 0.14, 4)           # the offcut falls
cues["unfold"] = round(c["two"] - 0.02, 4)             # it opens: TWO
cues["hit_two"] = round(c["two"] + 0.20, 4)
cues["wave0"] = round(c["five"] - 0.06, 4)             # the wave starts
cues["wave1"] = round(c["flips1"] + 0.42, 4)           # ... and has reached the last one
cues["bark"] = round(c["back"] - 0.02, 4)              # the sergeant's order
cues["poof"] = round(c["zero"] + 0.02, 4)
cues["hit_zero"] = round(c["zero"] + 0.16, 4)
cues["caught"] = round(c["sergeant_end"] - 0.02, 4)        # he notices us
cues["snap"] = round(c["again"] + 0.10, 4)             # attention
cues["loop"] = st["loop"]
cues["serg0"], cues["again0"] = st["serg"], st["again"]

# the flash-forward: the paper unfolding into two (the payoff's own moment) in a window over the test, in the gap after FASTER
cues["ff"] = 4.0
FLASH_AT = st["two"] + 0.26

# ---- the camera and the light (the cinema kit; reference/visual.md "Camera and light craft")
CAMERA = {
    "hand": {"hook": 0.25, "hookb": 0.22, "fast": 0.5, "out": 0.35, "quit": 0.3, "dance": 0.35, "jaw": 0.3, "yours": 0.2, "mirror": 0.25,
             "odd": 0.25, "oddb": 0.35, "oddc": 0.22, "palm": 0.3, "idea": 0.25, "cut": 0.2, "two": 0.3, "study": 0.25, "flips": 0.3, "back": 0.3, "zero": 0.3, "serg": 0.28,
             "again": 0.35, "loop": 0.25},
    "whip": [[st["dance"], 1], [st["study"], -1], [st["serg"], 1]],
    "punch": [[c["faster"] + 0.06, 1.14, cues["cut_fast"] - 0.02], [cues["jawdrop"] - 0.02, 1.16, en["jaw"] - 0.02],
              [c["again"] - 0.02, 1.15, en["again"] - 0.05]],
    # no "tilt" here: the tangle's lurch is the 3D camera's own roll (scenes.js, SC.fast), so no corner of the frame is uncovered
    "hit": [[cues["hit_dance"], 4], [cues["hit_two"], 4], [cues["hit_zero"], 4]],
    "act": {"brow": [c["out"], c["mirror1"], c["still"], c["maybe"]]},
    # measured on the stills (HSV saturation / brightness): warm 76-78 / 61-69, dusk 76-79 / 57-67, shade 54-69 / 45-61, spot 58-72 / 45-58: the
    # vivid ones only (owner, 7 Nov: never greyed or dimmed); the dance's own drawn beam is its spotlight
    "mood": [[0, "warm"], [c["out"] - 0.05, "dusk"], [st["yours"], "warm"], [st["cut"], "day"], [st["study"], "warm"]],
    "fg": {"hook": "bokeh-r", "fast": "bokeh-r", "quit": "bokeh-r", "oddb": "bokeh-r", "idea": "bokeh-r",
           "study": "bokeh-l", "flips": "bokeh-r", "loop": "bokeh-r"},
    "air": {"hook": {"kind": "sparkle", "amount": 0.35}, "fast": {"kind": "sparkle", "amount": 0.35}, "quit": {"kind": "sparkle", "amount": 0.4}, "dance": "sparkle",
            "yours": {"kind": "sparkle", "amount": 0.3}, "mirror": "sparkle", "oddb": {"kind": "sparkle", "amount": 0.35}, "oddc": "sparkle", "idea": {"kind": "sparkle", "amount": 0.35},
            "two": "sparkle", "study": "snow", "flips": "snow", "serg": "sparkle", "loop": {"kind": "sparkle", "amount": 0.35}},
    "flash": [[cues["ff"], 0.5, FLASH_AT, {"win": [856, 594, 120], "zoom": 1.15, "at": [540, 850]}]],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
for s_ in shots:
    print(f'  {s_["id"]:8s} {s_["start"]:6.2f} -> {s_["end"]:6.2f}  ({s_["end"] - s_["start"]:.2f} s)')
print("beat", round(BEAT, 4), "bpm", round(60 / BEAT, 2))
