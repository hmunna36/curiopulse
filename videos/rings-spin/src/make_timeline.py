"""Edit timeline for the rings-spin Short ("Bring Your Phone CLOSER. Does It SPIN?").

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.62)
W, E, ev, find = T.W, T.E, T.ev, T.find
# v3's stamps against the voice itself (word-stamps.py and the speech-band envelope): these sat up to 0.2 s early
T.stamp("answer", "BRAIN did that", [(2.52, 3.15), (3.31, 3.45), (3.49, 3.77)])
T.stamp("peep", "one cookie", [(2.23, 2.53), (2.58, 2.96)])
i_nothing = find("Nothing")
i_closer2 = i_nothing - 1            # the second "Closer...", the word before "Nothing"
i_back = find("It spins BACK")

SHOTS = [
    ("hook", None),                  # THE TEST: rings round his nose; the picture comes closer on "bring your phone"
    ("spins", "It SPINS"),           # his face, extreme close-up, still coming closer
    ("glued", "Those cookies"),      # the monkey pulls at a cookie
    ("brain", "Your BRAIN"),         # the lid of his head: brain cells with tubes
    ("straight", "Now try straight"),  # the hut next door: straight cookies
    ("closer2", None),               # the same move as the hook, on straight cookies
    ("nothing", "Nothing"),          # the monkey, extreme close-up
    ("cells", "Scientists think"),   # the cells take their places round the wreath
    ("peep", "sees one cookie"),     # one cell, its tube, what it sees
    ("lean", "If it leans"),         # the peephole, held
    ("side", "SIDEWAYS"),            # they all point the same way: a spin
    ("monkey", "Monkey brains"),
    ("late", "fifteen milliseconds"),
    ("away", "Now pull your"),
    ("back", "It spins BACK"),       # ends on the picture of frame 0
]
CLOSER2 = T.words[i_closer2]["start"]
special = {"closer2": CLOSER2 - 0.06}

CHUNKS = [
    "Stare at / his nose,", "and bring / your phone", "closer.",
    "It SPINS!",
    "Those cookies", "are glued on.",
    "Your BRAIN / did that.",
    "Now try / straight cookies.",
    "Closer...", "Nothing.",
    "Scientists think", "each / brain cell",
    "sees / one cookie,", "through a / peephole.",
    "If it leans,", "closer / looks like...",
    "SIDEWAYS!",
    "Monkey brains", "fall for it too...",
    "fifteen / milliseconds", "late.",
    "Now pull / your phone", "away.",
    "It spins BACK.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"nose": Y, "closer": C, "spins": Y, "glued": O, "brain": V, "straight": C, "nothing": S, "one": Y, "cookie": O,
         "peephole": C, "leans": O, "sideways": Y, "monkey": O, "milliseconds": C, "late": R, "away": C, "back": Y}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values())

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}
en = {s_["id"]: s_["end"] for s_ in shots}

cues = {
    # the test: when the picture starts and stops coming closer
    "nose": W("nose"), "bring": W("bring"), "in0": W("bring") - 0.10, "in1": st["spins"], "closer": W("closer"),
    "spins": W("SPINS"), "spins_end": E("SPINS"),
    # the tug
    "tug": W("Those") - 0.05, "glued": W("glued"), "glued_end": E("glued"), "on": W("on.", 0, find("glued on") + 1), "sproing": E("on.", 0, find("glued on") + 1) + 0.02,
    # the lid
    "your_b": W("Your BRAIN"), "brain": W("BRAIN"), "lid": W("BRAIN") - 0.08, "wave": W("did that"), "did_end": E("that."),
    # next door
    "splat": st["straight"] + 0.10, "straight": W("straight"), "cookies2": W("cookies", 0, find("straight cookies") + 1),
    "in2": CLOSER2 - 0.02, "in2_end": st["nothing"], "nothing": W("Nothing"), "nothing_end": E("Nothing"),
    # the cells
    "think": W("think"), "each": W("each"), "cell": W("cell"), "sees": W("sees"), "one": W("one cookie"), "through": W("through a"), "peephole": W("peephole"),
    "peephole_end": E("peephole"),
    "if": W("If it"), "leans": W("leans"), "closer3": W("closer looks"), "looks": W("looks"), "like": W("like..."), "like_end": E("like..."),
    "side": W("SIDEWAYS"), "side_end": E("SIDEWAYS"),
    "cut_fall": W("fall for") - 0.05, "monkey": W("Monkey"), "brains": W("brains"), "fall": W("fall for"), "too": W("too"), "too_end": E("too"),
    "fifteen": W("fifteen"), "ms": W("milliseconds"), "late": W("late"), "late_end": E("late"),
    "pull": W("pull your"), "away": W("away"), "away_end": E("away"), "it_back": W("It spins BACK"), "spins2": W("spins", 0, i_back + 1), "backw": W("BACK", 0, i_back + 2),
    "out0": st["away"] + 0.02, "out1": T.duration - 0.10,
}
cues["pops"] = [round(st["cells"] + 0.10 + 0.115 * k, 3) for k in range(10)]   # ten cells pop out round the wreath

CAMERA = {
    "hand": {"hook": 0, "spins": 0, "closer2": 0, "nothing": 0.2, "back": 0, "away": 0, "straight": 0.2, "glued": 0.4, "brain": 0.3, "cells": 0.2,
             "peep": 0.3, "lean": 0.2, "side": 0.25, "monkey": 0.35, "late": 0.35},
    "whip": [[st["straight"], 1], [st["monkey"], -1]],
    "punch": [[cues["late"] - 0.03, 1.10]],   # never on the leaning wreath: a zoom makes it turn, and here it is GLUED
    "tilt": [],
    "hit": [[cues["sproing"] + 0.02, 4]],
    "act": {"brow": [cues["brain"], cues["spins"]], "noblink": [[0, cues["in1"]], [st["straight"], cues["cookies2"]], [st["peep"], st["peep"] + 1.2], [cues["looks"], st["side"] + 0.6], [cues["away"], T.duration]]},
    "mood": [[0, "day"], [st["nothing"], "cold", 0.10], [st["cells"], "day", 0.02], [st["side"] - 0.02, "warm", 0.12], [st["monkey"], "day", 0.10]],
    "fg": {},                        # none: out-of-focus lamps in the corners read as spots on the lens here; the depth is falling snow
    "air": {k: {"kind": "snow", "amount": a} for k, a in (("glued", 0.6), ("brain", 0.35), ("straight", 0.45), ("nothing", 0.35), ("cells", 0.5), ("side", 0.45), ("monkey", 0.6), ("late", 0.6))},
    "lens": [],
    "flash": [],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}"')
print(" ".join(f'{s_["id"]}:{s_["start"]:.2f}-{s_["end"]:.2f}' for s_ in shots))
