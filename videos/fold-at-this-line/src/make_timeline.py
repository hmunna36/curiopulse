"""Edit timeline for the "Can You Fold Your Fingers at THIS Line?" Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)
W, E, find = T.W, T.E, T.find
T.stamp("flip", "See those", [(1.25, 1.43), (1.45, 1.61)])
T.stamp("surgeon", "for luckier", [(2.10, 2.21), (2.23, 2.54)])   # read off bin/word-stamps.py: v3 stamped "for" on the s of SURGEONS

i_ans = find("Your fingers start")
i_flip = find("Flip your hand")
i_long = find("So from the")
i_heart = find("And that fold")
i_btn = find("So when someone")
line1_end = E("THIS line", 1)
PALM, PALM_end = W("your PALM folded", 1), E("your PALM folded", 1)
folded_end = E("your PALM folded", 2)
INSIDE, INSIDE_end = W("INSIDE"), E("INSIDE")
KN, KN_end = W("those KNUCKLES", 1), E("those KNUCKLES", 1)
KL, KL_end = W("whole KNUCKLE", 1), E("whole KNUCKLE", 1)
HEART = W("HEART line")
heart_end = E("HEART line", 1)
HINGE, HINGE_end = W("HINGE"), E("HINGE")
SURG = W("SURGEONS")
lines_end = E("luckier lines", 1)
clang = W("It's a") - 0.36

SHOTS = [
    ("hook", None),             # THE TEST: his palm up in front of the mole, the line at the foot of his fingers lit
    ("clap", None),             # closer: the fingers come down over the mole's nose: HONK
    ("nope", None),             # from below: the line rode up on the fingers, the fold is red, down in the palm
    ("ball", None),             # the crystal ball slides in: his bones, the light runs down them to the line
    ("inside", None),           # closer: the light runs on past the line, down to the four joints
    ("flip", "Flip your hand"),        # his hand turns over
    ("knuck", "See those"),     # from above and behind: all four fingers fold away, the mole plays his knuckles
    ("start", "THAT'S where"),  # low: the light runs up his fingers from the knuckles
    ("long", "So from the"),    # both hands up: the palm side and the back side; the tape comes down
    ("longer", None),           # closer: it drops one more knuckle
    ("fold", "And that fold"),  # close: the fold again, dashed, and the mole's nose creeping up to it
    ("heart", "Palm readers"),  # the mole in love
    ("hinge", None),            # silence, then a door hinge lands on it (the held shot)
    ("gear", "People have"),    # the mole as a surgeon with a gold marker, its nose out of its mask
    ("draw", None),             # four gold lines, zip zip zip zip, and a paw on HIS nose: HONK
    ("button", "So when someone"),     # he offers the palm again
    ("loop", None),             # frame 0 again
]
special = {
    "clap": line1_end - 0.12,
    "nope": W("your PALM folded") - 0.20,                           # the nose pops out in the pause
    "ball": folded_end + 0.10,
    "inside": INSIDE - 0.16,
    "longer": W("they're a whole") - 0.12,
    "hinge": heart_end + 0.10,
    "draw": W("for luckier") - 0.10,
    "loop": T.duration - 0.5,
}
CHUNKS = [
    "Fold your / fingers", "at THIS line!",
    "Nope...", "your PALM / folded!",
    "Your fingers / start", "INSIDE / your palm!",
    "Flip your / hand over.", "See those / KNUCKLES?", "THAT'S where / they start!",
    "So from / the back,", "they're a whole / KNUCKLE longer!",
    "And that fold?", "Palm readers / call it your", "HEART line.",
    "It's a / HINGE.",
    "People have / paid SURGEONS", "for luckier / lines!",
    "So when someone / reads your palm...",
]
Y, O, C, R, G, B, V, S, PK = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"], P["P"]
COLOR = {"this": Y, "line": Y, "nope": R, "folded": R, "inside": Y, "knuckles": G, "that's": G, "knuckle": Y, "longer": Y, "heart": PK, "hinge": O, "surgeons": B, "luckier": Y}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}
en = {s_["id"]: s_["end"] for s_ in shots}

cues = {
    # the test
    "fold_w": W("Fold your"), "at_w": W("at THIS"), "this_w": W("THIS line"), "line_w": W("THIS line", 1), "line_end": line1_end,
    "clap": line1_end + 0.06, "nope_w": W("Nope"), "nope_end": E("Nope"), "pop": st["nope"] + 0.02, "palm_w": PALM, "folded_w": W("your PALM folded", 2), "folded_end": folded_end,
    # the ball
    "ball_in": st["ball"] + 0.02, "your_w": W("Your fingers start"), "start_w": W("start INSIDE"), "inside_w": INSIDE, "inside_end": INSIDE_end,
    "joints": [round(INSIDE + 0.02 + 0.085 * i, 3) for i in range(4)],
    # the back of the hand
    "flip_w": W("Flip your"), "hand_w": W("Flip your hand", 2), "over_end": E("hand over", 1), "see_w": W("See those"), "kn": [round(KN + 0.06 + 0.255 * i, 3) for i in range(4)], "kn_w": KN, "kn_end": KN_end,
    "thats_w": W("THAT'S where"), "they_w": W("they start", 0, i_flip), "start_end": E("they start", 1, i_flip),
    # an inch longer
    "so_w": W("So from", 0, i_long), "back_w": W("the back", 1, i_long), "back_end": E("the back", 1, i_long), "kl_w": KL, "kl_end": KL_end, "slid": round(W("the back", 1, i_long) + 0.06, 3), "longer_w": W("KNUCKLE longer", 1), "longer_end": E("longer"),
    # the heart line, the hinge
    "and_w": W("And that", 0, i_heart), "fold2": W("that fold", 1, i_heart), "fold2_end": E("that fold", 1, i_heart), "shut": [round(st["fold"] + 0.29, 3), round(W("that fold", 1, i_heart) + 0.23, 3)], "palmr_w": W("Palm readers"), "read_w": W("Palm readers", 1), "heart_w": HEART, "heart_end": heart_end,
    "clang": clang, "its_w": W("It's a"), "hinge_w": HINGE, "hinge_end": HINGE_end, "creak": HINGE_end + 0.02,
    # the surgeon
    "people_w": W("People have"), "paid_w": W("have paid", 1), "surg_w": SURG, "surg_end": E("SURGEONS"), "luck_w": W("for luckier", 1), "lines_w": W("luckier lines", 1), "boop": lines_end - 0.04, "stick": round(lines_end + 0.32, 3), "lines_end": lines_end,
    # the button
    "so2_w": W("So when", 0, i_btn), "someone_w": W("someone reads"), "reads_w": W("someone reads", 1), "your3_w": W("reads your palm", 1), "palm3_end": E("reads your palm", 2), "loop": T.duration - 0.5, "end": T.duration,
}
assert cues["fold_w"] < cues["this_w"] < cues["clap"] < cues["nope_w"] < cues["palm_w"] < cues["folded_end"] < cues["ball_in"] < cues["your_w"] < cues["start_w"] < cues["inside_w"] < cues["flip_w"]
assert cues["flip_w"] < cues["see_w"] < cues["kn_w"] < cues["thats_w"] < cues["they_w"] < cues["so_w"] < cues["back_w"] < cues["kl_w"] < cues["fold2"] < cues["palmr_w"] < cues["heart_w"] < cues["clang"] < cues["hinge_w"]
assert cues["hinge_w"] < cues["people_w"] < cues["paid_w"] < cues["surg_w"] < cues["luck_w"] < cues["boop"] < cues["so2_w"] < cues["reads_w"] < cues["your3_w"] < cues["end"]

CAMERA = {
    "hand": {"hook": 0.25, "clap": 0.45, "nope": 0.35, "ball": 0.3, "inside": 0.3, "flip": 0.35, "knuck": 0.35, "long": 0.25, "longer": 0.35, "heart": 0.3, "hinge": 0.2, "gear": 0.4, "draw": 0.35, "loop": 0.25},
    "whip": [[st["ball"], -1], [st["flip"], 1], [st["gear"], -1]],
    "punch": [[cues["kl_w"] + 0.02, 1.12, en["longer"] - 0.02], [cues["boop"], 1.15, en["draw"] - 0.02]],
    "tilt": [],
    "hit": [[cues["clap"] + 0.01, 4], [cues["clang"] + 0.01, 4]],
    "act": {"brow": [cues["palm_w"], cues["inside_w"], cues["kn_w"]], "noblink": [[0.0, cues["clap"] + 0.6], [cues["kl_w"] - 0.1, en["longer"]], [cues["clang"] - 0.2, cues["hinge_end"]], [cues["reads_w"] - 0.1, T.duration - 0.6]]},
    "mood": [[0, "warm"], [st["nope"], "warm"], [st["ball"], "night"], [st["flip"], "warm"], [st["fold"], "warm"], [cues["clang"], "warm", 0.1]],
    "fg": {},
    "air": {"hook": {"kind": "dust", "amount": 0.7}, "clap": "dust", "nope": "dust", "ball": "sparkle", "inside": "sparkle", "flip": "dust", "knuck": "sparkle", "start": "dust", "long": "dust", "longer": "dust", "fold": "sparkle", "heart": "sparkle", "hinge": "dust", "gear": "dust", "draw": "sparkle", "button": "dust", "loop": {"kind": "dust", "amount": 0.7}},
    "lens": [],
    "flash": [],                # none: tried inside the crystal ball (a hinge for half a second), and a fresh viewer could not read it
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (25-30 s passes)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}"')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN' if _spoken else ''))
print("  ".join(f'{s["id"]} {s["start"]:.2f}-{s["end"]:.2f}' for s in shots))
