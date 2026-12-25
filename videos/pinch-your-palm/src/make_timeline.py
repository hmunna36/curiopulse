"""Edit timeline for the "Can You Pinch the Skin on Your PALM?" Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)
W, E, find = T.W, T.E, T.find

T.stamp("fist", "and pinch", [(1.13, 1.20), (1.21, 1.46)])      # v3 stamped these two early (bin/word-stamps.py)
T.stamp("swell", "The BACK", [(4.01, 4.12), (4.17, 4.59)])

i_fist = find("Now make a fist")
i_cliff = find("But a loose")
i_swell = find("And if a palm")
i_btn = find("So if a tiny")
PALM, PALM_end = W("PALM"), E("PALM")
DOWN, DOWN_end = W("DOWN"), E("DOWN")
again_end = E("back again", 1, i_fist)
GONE, GONE_end = W("GONE"), E("GONE")
FISTS, FISTS_end = W("FISTS"), E("FISTS")
MIT, MIT_end = W("MITTENS"), E("MITTENS")
i_the = find("The BACK usually")
BACK, BACK_end = W("The BACK", 1, i_the), E("The BACK", 1, i_the)
usually_end = E("usually")
TENT = W("TENT")

SHOTS = [
    ("hook", None),            # THE TEST: the skin on the back of his hand pulled up like a tent, a tiny camper beside it
    ("palm", "Now your"),      # the hand turns palm up; the fingers slip off: SQUEAK, SQUEAK
    ("cant", None),            # close on the palm: he and the mouse both pull; nothing
    ("ropes", "Tiny ropes"),   # under the palm's skin: rows of short ropes hold it to the floor; the fingers pull from above
    ("fist", "Now make a"),    # the back again: loose skin in ripples, the mouse on it; the fist pulls it flat, TWANG
    ("again", "and pinch the back"),   # the fingers come back for the fold: nothing to hold
    ("gone", "GONE"),          # the mouse falls back and bounces on it like a drum
    ("spare", "That's spare"),         # the hand opens: the skin rumples again, the mouse puts a helmet on
    ("fists", "for FISTS"),    # the fist: launched again
    ("loose", "But a loose"),  # his hand in a baggy mitten: its palm pulls up a mile
    ("cliff", "That's hanging"),       # a huge gorge, him hanging off the edge in the mittens, the mouse drifting by
    ("mitts", "in baggy"),     # close: his hands slide out of them
    ("drop", None),            # hang time: bare hands, a look at us, gone
    ("hurt", None),            # he sits in a bush, a throbbing red palm
    ("guess", None),  # the hand from its edge: palm below, back above, two question marks (the held shot)
    ("back", None),            # POOF: the back blows up like an airbed; the mouse lands on it
    ("camper", "So if a"),     # the airbed goes flat, the wind blows, the mouse has no tent
    ("needs", "ever needs"),   # its eyes; the giant fingers come down
    ("loop", None),            # frame 0 again
]
slip1 = PALM + 0.36
special = {
    "cant": W("Can't") - 0.09,
    "drop": MIT_end + 0.06,
    "hurt": W("And if a") - 0.09,
    "guess": E("gets hurt", 1) + 0.12,
    "back": W("The BACK", 0, i_the) - 0.42,
    "loop": T.duration - 0.5,
}
CHUNKS = [
    "Pinch the back / of your hand.", "Easy!",
    "Now your", "PALM!",
    "Can't?",
    "Tiny ropes", "are holding / it DOWN!",
    "Now make / a fist,", "and pinch / the back again.",
    "GONE!",
    "That's spare / skin...", "for FISTS.",
    "But a / loose PALM?",
    "That's hanging / off a cliff", "in baggy / MITTENS!",
    "And if a palm / gets hurt?", "Guess which / side swells.",
    "The BACK,", "usually!",
    "So if a / tiny camper", "ever needs / a TENT...",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"back": Y, "easy": G, "palm": R, "can't": R, "ropes": Y, "down": Y, "fist": C, "gone": R, "spare": C, "fists": C,
         "loose": O, "cliff": O, "mittens": Y, "hurt": R, "which": C, "tiny": G, "tent": Y}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}

cues = {
    # the test
    "back_w": W("back of"), "hand_end": E("your hand", 1), "easy": W("Easy"), "easy_end": E("Easy"), "flag": W("Easy") + 0.10,
    "now": W("Now your"), "flip": st["palm"] + 0.02, "palm_w": PALM, "palm_end": PALM_end,
    "slips": [round(slip1, 3), round(slip1 + 0.34, 3), round(slip1 + 0.62, 3)],
    "cant": W("Can't"), "cant_end": E("Can't"), "pull": W("Can't") + 0.10,
    # under the skin
    "tiny": W("Tiny ropes"), "ropes": W("Tiny ropes", 1), "ropes_end": E("Tiny ropes", 1), "holding": W("holding it"), "down": DOWN, "down_end": DOWN_end,
    "tug": W("holding it") - 0.05, "cut_ropes": W("are holding") - 0.07, "land": DOWN + 0.01,
    # the fist
    "make": W("make a"), "fist_w": W("a fist", 1, i_fist), "fist_end": E("a fist", 1, i_fist), "twang": E("a fist", 1, i_fist) + 0.02,
    "pinch2": W("and pinch", 1, i_fist), "back2": W("the back again", 1, i_fist), "again_end": again_end,
    "slips2": [round(W("the back again", 1, i_fist) + 0.10, 3), round(W("the back again", 2, i_fist) + 0.16, 3)],
    "gone": GONE, "gone_end": GONE_end, "boing": GONE + 0.02, "drums": [round(GONE + 0.02, 3), round(GONE + 0.24, 3), round(GONE_end + 0.05, 3), round(GONE_end + 0.17, 3)],
    "spare": W("That's spare", 1), "skin": W("spare skin", 1), "skin_end": E("spare skin", 1), "helmet": W("for FISTS") - 0.06,
    "for": W("for FISTS"), "fists": FISTS, "fists_end": FISTS_end, "launch": FISTS + 0.03, "chute": FISTS_end + 0.02,
    # the mitten and the cliff
    "loose": W("loose PALM"), "palm2": W("loose PALM", 1), "palm2_end": E("loose PALM", 1), "stretch": W("loose PALM") + 0.04,
    "hanging": W("hanging off"), "cliff_w": W("a cliff", 1), "cliff_end": E("a cliff", 1), "in": W("in baggy"), "baggy": W("in baggy", 1), "mit": MIT, "mit_end": MIT_end,
    "out1": MIT - 0.04, "out2": MIT + 0.46, "free": MIT_end + 0.02, "look": st["drop"] + 0.18, "fall": st["drop"] + 0.52,
    # the hurt palm
    "thud": st["hurt"] + 0.02, "and": W("And if a"), "palm3": W("a palm gets", 1, i_swell), "hurt": W("gets hurt", 1), "hurt_end": E("gets hurt", 1),
    "guess": W("Guess which"), "which": W("which side"), "side": W("which side", 1), "swells": W("side swells", 1), "swells_end": E("side swells", 1),
    "back_the": W("The BACK", 0, i_the), "back3": BACK, "back3_end": BACK_end, "poof": st["back"] + 0.13, "usually": W("usually"), "usually_end": usually_end,
    "bounce": [round(BACK_end + 0.03, 3), round(usually_end + 0.03, 3), round(usually_end + 0.40, 3)], "deflate": st["camper"] - 0.26, "cut_lounge": usually_end + 0.01,
    # the camper
    "so": W("So if a"), "tiny2": W("a tiny camper", 1), "camper": W("a tiny camper", 2), "camper_end": E("a tiny camper", 2), "gust": W("So if a") - 0.02, "lose": W("a tiny camper", 1) - 0.03,
    "ever": W("ever needs"), "needs": W("ever needs", 1), "tent": TENT, "tent_end": E("TENT"), "loop": T.duration - 0.5, "end": T.duration,
}
assert cues["back_w"] < cues["easy"] < cues["now"] < cues["palm_w"] < cues["slips"][0] < cues["cant"] < cues["tiny"] < cues["holding"] < cues["down"]
assert cues["make"] < cues["fist_w"] < cues["twang"] < cues["pinch2"] < cues["back2"] < cues["gone"] < cues["spare"] < cues["for"] < cues["fists"] < cues["loose"]
assert cues["loose"] < cues["hanging"] < cues["cliff_w"] < cues["baggy"] < cues["mit"] < cues["fall"] < cues["palm3"] < cues["hurt"] < cues["guess"] < cues["swells"] < cues["back3"] < cues["usually"] < cues["tiny2"] < cues["needs"] < cues["tent"]

CAMERA = {
    "hand": {"hook": 0.25, "palm": 0.3, "cant": 0.4, "ropes": 0.4, "gone": 0.45, "cliff": 0.35, "mitts": 0.45, "drop": 0.2, "guess": 0.2, "back": 0.5, "loop": 0.25},
    "whip": [[st["fist"], 1], [st["cliff"], -1], [st["hurt"], 1]],
    "punch": [[cues["land"] + 0.16, 1.12, st["fist"] - 0.02], [cues["poof"] + 0.02, 1.0 + 0.12, st["back"] + 1.0]],
    "tilt": [],
    "hit": [[cues["land"], 4], [cues["poof"] + 0.12, 4]],
    "act": {"brow": [cues["slips"][0], cues["back2"], cues["guess"]], "noblink": [[0.0, 2.3], [cues["mit"], st["hurt"]], [cues["swells"], cues["usually"]], [st["camper"] - 0.1, T.duration - 0.6]]},
    "mood": [[0, "day"], [cues["cant"] - 0.05, "shade"], [st["ropes"], "day"], [st["fist"], "day"], [st["cliff"], "day"], [st["hurt"], "shade"],
             [cues["poof"], "day", 0.2]],
    "fg": {},             # the camp table is the near layer; grass over it looked wrong, and a blurred leaf read as a palm tree
    "air": {"hook": {"kind": "pollen", "amount": 0.7}, "palm": "pollen", "ropes": "dust", "fist": "pollen", "spare": "pollen", "loose": "pollen", "cliff": "haze", "cant": "pollen", "again": "pollen", "gone": "pollen", "fists": "pollen", "guess": "pollen", "needs": "pollen",
            "hurt": "pollen", "back": "sparkle", "camper": "pollen", "loop": {"kind": "pollen", "amount": 0.7}},
    "lens": [],
    "flash": [],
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
