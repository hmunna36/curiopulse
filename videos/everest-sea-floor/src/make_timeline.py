"""Edit timeline for the The Top of EVEREST Is the Bottom of a SEA 🌊 Short (CURIOUS, short arm 30-35 s, no pill, the loop).

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
Worked example: the skill's reference/examples/make_timeline.finger-wrinkles.py.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # seconds after the last word: only the cut back to frame 1 for the loop

# The places (web/ev_world.js, ev_rock.js): Everest's summit above a sea of clouds; the same spot as a warm, shallow sea
# 450 million years ago; its bare shore; the rock in section; the Earth from space; the push between INDIA and ASIA; an
# elevator up the mountain. The running device: a sunbathing sea bug (a trilobite) in a deck chair, which never changes
# its pose for 450 million years: on the summit (unexplained, frame 0) -> in its sea -> buried, turned to stone -> in the
# elevator -> first to the top.
SHOTS = [
    ("hook", None),              # CU, eye level: frosted, puffing, he hauls himself over the summit ledge; beside him a sea
                                 # bug sunbathes in a deck chair under a beach umbrella (frame 0)
    ("flood", "and you're"),     # EXTREME WIDE, high: he stands on the very top, arms up; the sea of clouds turns into sea
                                 # and rises over him
    ("floor", "sea floor", ),    # MEDIUM, low: under water, cheeks puffed, his boots on the sand; the bug toasts him
    ("yep", "Yep"),              # ECU: the bug lowers its sunglasses and nods
    ("sea", "This was a warm"),  # WIDE: the warm sea: sea lilies, a nautiloid as long as a bus glides past; he floats in a ring
    ("trees", "before TREES"),   # MEDIUM, the bare shore: his hammock hangs between two palms; on TREES they blink out into
                                 # dashed outlines; he hangs in the air, then drops
    ("bugs", "Its sea bugs"),    # CU, in section: mud thumps down on the bug layer after layer; it sips on, turning to stone
    ("rock", "Still in the"),    # ECU: a magnifying glass on the summit rock: the stone bug, still in there
    ("crash", "Then India"),     # WHIP. EXTREME WIDE, from space: INDIA ploughs north and hits ASIA: peaks pop up;
                                 # cut_face: CU: he flies off the bow and splats on the cliff
    ("still", "It's STILL"),     # MEDIUM: still braced, a beard to his belt, cobwebs; INDIA creeps: krrk
    ("nails", "About as fast"),  # ECU: a race on a ruler: his fingernail against INDIA: a tie
    ("up", "And the sea floor"), # WIDE, in section: he shoves INDIA; the sea floor folds like a rug, the stone bug in it;
                                 # cut_btn: ECU: its leg presses the elevator button; cut_up: the fold shoots up
    ("ride", None),              # the longest shot: the elevator glides up the mountain, muzak, the metres counting; it
                                 # passes him, climbing the hard way
    ("ding", None),              # CU: DING: the doors open on the summit; its drink freezes
    ("first", "So who reached"), # WHIP. WIDE: he plants his 1ST! flag on the top; behind him, a deck chair
    ("bug", None),               # CU: his grin freezes at a slurp, his eyes slide over; silence;
                                 # cut_bug: CU: the bug, a gold medal round its neck (the biggest hit)
    ("lift", "It took"),         # MEDIUM: the elevator doors slide shut on the summit behind it; he topples off the ledge
    ("loop", None),              # the hook's picture: his mittens slap the ledge and his face comes up (frame 0)
]
special = {}

# caption chunks: EXACT consecutive word runs covering the whole narration, 1-5 words, "/" splits two lines.
CHUNKS = [
    "You climb / Everest",
    "and you're / standing",
    "on the",
    "sea / floor!",
    "Yep!",
    "This was a",
    "warm, / sunny sea,",
    "before",
    "TREES",
    "existed.",
    "Its / sea bugs?",
    "Still in the / ROCK.",
    "Then India",
    "CRASHED",
    "into Asia!",
    "It's STILL / crashing.",
    "About as fast / as your",
    "fingernails / grow.",
    "And the / sea floor",
    "had nowhere / to go...",
    "but",
    "UP!",
    "So who reached / the top",
    "of Everest / first?",
    "A sea",
    "BUG.",
    "It took / the elevator.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
PK = P["P"]
COLOR = {"everest": C, "sea": C, "floor": C, "trees": G, "bugs": O, "rock": Y, "india": O, "crashed": R, "asia": G,
         "still": R, "fingernails": PK, "nowhere": R, "up": Y, "first": Y, "bug": O, "elevator": Y, "yep": G}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings (P[\"P\"], not P)"

W, E, ev, find = T.W, T.E, T.ev, T.find
special["ride"] = E("but UP", 1) + 0.12            # UP! is out: the long ride (no words)
special["ding"] = W("So who") - 0.60
special["bug"] = E("first") + 0.12
special["loop"] = E("elevator") + 0.06              # the last ~0.65 s: the hook's picture again (the loop)
shots = T.shots([(s_[0], s_[1]) for s_ in SHOTS], special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)

_st = {s_["id"]: s_["start"] for s_ in shots}
_en = {s_["id"]: s_["end"] for s_ in shots}
_f2 = find("sea floor had")                         # the second "sea floor"
cues = {
    "you": W("You climb"), "climb": W("climb"), "everest0": W("Everest"), "everest0_end": E("Everest"),
    "and0": W("and you're"), "youre": W("you're"), "standing": W("standing"), "on0": W("on the"),
    "sea0": W("sea floor"), "floor0": W("floor"), "floor0_end": E("floor"),
    "yep": W("Yep"), "yep_end": E("Yep"), "this": W("This was"), "warm": W("warm"), "sunny": W("sunny"),
    "sea1": W("sunny sea", 1), "sea1_end": E("sunny sea", 1),
    "before": W("before"), "trees": W("TREES"), "trees_end": E("TREES"), "existed": W("existed"), "existed_end": E("existed"),
    "its": W("Its sea"), "sea2": W("Its sea", 1), "bugs": W("bugs"), "bugs_end": E("bugs"),
    "still1": W("Still in"), "in1": W("Still in", 1), "rock": W("ROCK"), "rock_end": E("ROCK"),
    "then": W("Then India"), "india": W("India"), "india_end": E("India"), "crashed": W("CRASHED"), "crashed_end": E("CRASHED"),
    "into": W("into"), "asia": W("Asia"), "asia_end": E("Asia"),
    "its2": W("It's STILL"), "still2": W("It's STILL", 1), "crashing": W("crashing"), "crashing_end": E("crashing"),
    "about": W("About"), "fast": W("fast"), "your": W("as your", 1), "nails": W("fingernails"), "nails_end": E("fingernails"),
    "grow": W("grow"), "grow_end": E("grow"),
    "and1": W("And the sea"), "sea3": W("sea", 0, _f2), "floor3": W("floor", 0, _f2), "had": W("had"), "nowhere": W("nowhere"),
    "go": W("to go", 1), "go_end": E("to go", 1), "but": W("but UP"), "up": W("but UP", 1), "up_end": E("but UP", 1),
    "so": W("So who"), "who": W("who"), "reached": W("reached"), "top": W("top"), "everest1": W("of Everest", 1),
    "first": W("first"), "first_end": E("first"),
    "a": W("A sea"), "sea4": W("A sea", 1), "sea4_end": E("A sea", 1), "bug": W("BUG"), "bug_end": E("BUG"),
    "it": W("It took"), "took": W("took"), "elev": W("elevator"), "elev_end": E("elevator"),
}
_order = list(cues)
assert all(cues[a_] < cues[b_] for a_, b_ in zip(_order, _order[1:])), [(a_, cues[a_]) for a_ in _order]
cues["end"] = T.duration
cues["loop"] = _st["loop"]
# the hook: he heaves himself up, his eyes find the bug, the bug lifts its glass and sips
cues["heave"] = cues["climb"]
cues["spot"] = cues["everest0"] + 0.10
cues["signpop"] = cues["everest0"] - 0.14            # the summit sign jumps on its name
cues["sip0"] = cues["everest0"] + 0.22
# the flood: the sea of clouds turns to water and climbs the mountain; it is over his head just before the cut
cues["rise"] = _st["flood"] + 0.18
cues["over"] = _st["floor"] - 0.03
# under water: his boots land, a puff of sand; the bug toasts
cues["land"] = cues["floor0"] - 0.02
cues["toast"] = cues["floor0_end"] - 0.05
cues["peek"] = cues["yep"] - 0.02                    # the sunglasses come down
cues["nod"] = cues["yep"] + 0.14
cues["label"] = cues["warm"] - 0.10                  # 450 MILLION YEARS AGO
cues["glide"] = _st["sea"] + 0.05                    # the giant nautiloid glides through
cues["ff"] = cues["sea1_end"] + 0.06                 # the flash-forward: the bug's elevator gliding past him
# the hammock: the palms blink out, the hang, the drop
cues["vanish"] = cues["trees"] - 0.04
cues["notice"] = cues["trees_end"] - 0.12
cues["drop"] = cues["existed"] + 0.06
cues["thud"] = cues["drop"] + 0.27
# the burial: five layers of mud, each a thump; it turns to stone
cues["lay1"] = cues["sea2"] + 0.16
cues["lay2"] = cues["bugs"] + 0.14
cues["lay3"] = cues["bugs_end"] + 0.06
cues["lay4"] = cues["lay3"] + 0.25
cues["lay5"] = cues["lay4"] + 0.22
cues["gulp"] = cues["rock"] - 0.06                   # in the lens the stone bug's glasses slip: an eye looks up
# INDIA and ASIA
cues["impact"] = cues["crashed"] + 0.08
cues["cut_face"] = cues["into"] - 0.07
cues["splat"] = cues["asia"] + 0.06
cues["krrk"] = cues["crashing"] + 0.10
cues["eye"] = cues["crashing"] + 0.42                # one eye opens, to us
cues["race"] = cues["about"] + 0.02
cues["tie"] = cues["grow"] + 0.02                    # both at 4 cm: 1 YEAR
cues["push"] = cues["and1"] + 0.02
cues["jam"] = cues["go"] + 0.02
cues["cut_btn"] = cues["go_end"] + 0.06
cues["press"] = cues["cut_btn"] + 0.20
cues["cut_up"] = cues["but"] - 0.07
cues["shoot"] = cues["up"] + 0.02
# the ride
cues["ride"] = _st["ride"]
cues["pass"] = _st["ride"] + 1.05                    # it glides past him on the cliff
cues["pass_end"] = cues["pass"] + 0.95
cues["ding"] = _st["ding"] + 0.06
cues["open"] = cues["ding"] + 0.06
cues["freeze"] = cues["open"] + 0.13
# the top
cues["plant"] = cues["reached"] + 0.10
cues["pose"] = cues["everest1"] - 0.05
cues["party"] = cues["first"] - 0.06                 # his own confetti, one beat too early
cues["slurp"] = _st["bug"] + 0.16
cues["slide"] = cues["sea4"] + 0.02                  # his eyes slide over to it
cues["cut_bug"] = cues["bug"] - 0.07
cues["medal"] = cues["bug"] + 0.02
cues["shut"] = cues["took"] + 0.05                   # the elevator doors slide shut
cues["shut_end"] = cues["elev"] + 0.06
cues["fall"] = cues["elev"] + 0.22                   # he topples off the ledge
cues["slap"] = _st["loop"] + 0.13                    # his mittens slap the ledge: frame 0 again

CAMERA = {
    "hand": {"hook": 0.25, "flood": 0.15, "floor": 0.3, "yep": 0.25, "sea": 0.2, "trees": 0.2, "bugs": 0.25, "rock": 0.35,
             "crash": 0.2, "still": 0.3, "nails": 0.2, "up": 0.25, "ride": 0.12, "ding": 0.25, "first": 0.25, "bug": 0.25,
             "lift": 0.25, "loop": 0.25},
    "whip": [[_st["crash"], 1], [_st["first"], -1]],
    "punch": [[cues["gulp"], 1.12, _en["rock"] - 0.02], [cues["medal"], 1.16, _en["bug"] - 0.02]],
    "tilt": [[cues["impact"], cues["impact"] + 0.5, 3.0], [cues["push"] + 0.5, cues["go_end"], -2.5]],
    "hit": [[cues["impact"] + 0.03, 4], [cues["medal"] + 0.03, 4]],
    "act": {"brow": [cues["spot"], cues["notice"], cues["slide"]]},
    "mood": [[0, "day"], [cues["impact"], "storm"], [_st["nails"], "day"], [cues["push"] + 0.2, "warm"], [_st["ride"], "day"],
             [_st["bug"], "spot"], [_st["lift"], "day"]],
    "fg": {"floor": {"kind": "grass-br", "col": "#0B4A55", "lit": "#1E9A8C"}, "sea": {"kind": "grass-bl", "col": "#0B4A55", "lit": "#1E9A8C"}},
    "air": {"hook": {"kind": "snow", "amount": 0.5, "wind": 260}, "flood": {"kind": "snow", "amount": 0.3, "wind": 260},
            "floor": {"kind": "dust", "amount": 0.5, "color": "#DFFFF6"}, "yep": {"kind": "dust", "amount": 0.4, "color": "#DFFFF6"},
            "sea": {"kind": "dust", "amount": 0.5, "color": "#DFFFF6"}, "trees": {"kind": "pollen", "amount": 0.25},
            "rock": {"kind": "snow", "amount": 0.35, "wind": 200}, "still": {"kind": "dust", "amount": 0.5},
            "up": {"kind": "dust", "amount": 0.35}, "first": {"kind": "snow", "amount": 0.5, "wind": 260},
            "bug": {"kind": "snow", "amount": 0.4, "wind": 260}, "lift": {"kind": "snow", "amount": 0.5, "wind": 260},
            "loop": {"kind": "snow", "amount": 0.5, "wind": 260}},
    "flash": [[cues["ff"], round(_st["trees"] - cues["ff"] - 0.01, 3), cues["pass"] + 0.22, {}]],
}
for _c in caps:                                      # no caption rides over the flash-forward
    if _c["start"] < cues["ff"] < _c["end"]:
        _c["end"] = round(cues["ff"] - 0.03, 3)      # (a frame early: the flash opens on the frame before its cue)
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (this slot: the SHORT arm, 30-35 s, from publish.json "length")')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (said to "you")')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
