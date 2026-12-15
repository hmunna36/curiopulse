"""Edit timeline for the Before Trees, Earth Grew 8-Metre MUSHROOMS 🍄 Short (CURIOUS, short arm 30-35 s, no pill, the loop).

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
Worked example: the skill's reference/examples/make_timeline.finger-wrinkles.py.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # seconds after the last word: only the cut back to frame 1 for the loop

# v3's alignment gave two tagged words late starts ([deadpan] Mushroom., [deadpan] Neither.) and two small words late ones:
# the take's real onsets, measured in the speech band (the listening pass, 16 Dec 2026)
for _ph, _t in (("Mushroom. Eight", T.first_loud(T.block("answer")["start"])), ("Neither", 31.24), ("the rot", 20.50),
                ("it wasn't", 23.62)):
    _i = T.find(_ph)
    T.ws[_i] = T.words[_i]["start"] = round(_t, 3)

# The places (web/gm_world.js): a Devonian river plain about 400 million years ago (red sandstone, green carpets of
# knee-high forked plants, a braided river, low warm sun) dotted with Prototaxites: pale branchless columns 8 m tall
# with a rounded top. The running device: his hand-painted sign (TREE, then MUSHROOM, then ???; back to TREE for the loop).
# Second characters: a millipede on the column (one acting beat: the shrug), and a giraffe brought in for scale.
SHOTS = [
    ("hook", None),               # CU, eye level, him LEFT: mid-swing, he hammers his TREE sign into the ground at the foot
                                  # of the giant pale column, looking up at it; a millipede on the bark (frame 0)
    ("guess", "You've got"),      # WIDE, LOW angle from his feet: the camera cranes up the column (no branches, no leaves),
                                  # a big ticking 2... 1...
    ("top", None),                # CU, LOW: the rounded top against the sky; 0, the buzzer, and "Mushroom." (hitstop)
    ("tall", None),               # WIDE, eye level: him tiny at its foot; the sign flips to MUSHROOM; the 8 M bracket draws up
    ("giraffe", "taller than"),   # MEDIUM, LOW, from the right: a giraffe stretches its neck up the column, tops out at
                                  # two thirds; double take
    ("knees", "Back then"),       # MEDIUM, HIGH angle: him among the knee-high forked plants; 400 MILLION YEARS AGO;
                                  # cut_knee: ECU at knee height, the tallest plant's tip touching his knee, the millipede on it
    ("everywhere", "And these"),  # WHIP. EXTREME WIDE: the camera pulls up and back over the plain: columns to the horizon,
                                  # the braided river glinting; cut_every: HIGHER and wider still, dozens more
    ("trees", "Trees?"),          # MEDIUM, him RIGHT: a little sign stuck in the mud: TREES · COMING SOON; the counter
                                  # 30,000,000 YEARS; he taps his watch
    ("sun", "Plants eat"),        # CU: a little forked plant sunbathing in sunglasses, tips turned to the sun
    ("mud", "This one ate"),      # WIDE, the cutaway: the ground slices open under the column: white threads in the red mud
                                  # wrap brown rot and suck it up; he lifts one foot
    ("twist", "Now some"),        # MEDIUM: the TREE OF LIFE signpost (PLANTS, ANIMALS, FUNGI), the column's icon on the FUNGI
                                  # branch; cut_wasnt: CU, the mushroom on the FUNGI branch shoves it off
    ("gone", "branch of life"),   # WIDE, the longest shot: a new branch grows with the column at its tip (???); silence;
                                  # it SNAPS and falls away on "GONE" (hitstop, the biggest hit); his sign gets ??? (beat 3)
    ("button", "So... tree"),     # MEDIUM: him beside his ??? sign, looking at camera; cut_neither: CU, he yanks the sign out
                                  # and tosses it; the millipede shrugs every leg
    ("loop", None),               # the hook's picture again (frame 0): the loop
]
special = {}

# caption chunks: EXACT consecutive word runs covering the whole narration, 1-5 words, "/" splits two lines.
CHUNKS = [
    "Tree or / MUSHROOM?",
    "You've got / two seconds.",
    "Mushroom.",
    "Eight metres tall...",
    "taller",
    "than a giraffe.",
    "Back then, / the tallest plants",
    "barely",
    "reached / your KNEES.",
    "And these / things were",
    "EVERYWHERE.",
    "Trees?",
    "Thirty million / years away.",
    "Plants eat / sunlight.",
    "This one ate...",
    "the rot / in the mud.",
    "Now some / scientists think",
    "it wasn't even / a fungus...",
    "but a whole",
    "branch of life",
    "that's just...",
    "GONE.",
    "So... tree / or mushroom?",
    "Neither.",
    "Probably.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
PK = P["P"]
COLOR = {"tree": G, "mushroom": Y, "8": Y, "m": Y, "metres": Y, "giraffe": O, "knees": C, "everywhere": Y,
         "trees": G, "30": R, "million": R, "sunlight": Y, "rot": O, "mud": O, "fungus": V, "branch": C, "life": C,
         "gone": R, "neither": PK, "probably": PK}
DISPLAY = {"eight metres tall": ["8", "METRES", "TALL..."], "thirty million years away": ["30", "MILLION", "YEARS", "AWAY."]}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings (P[\"P\"], not P)"

W, E, ev, find = T.W, T.E, T.ev, T.find
_m2 = find("tree or mushroom", 2)          # the button's "tree or mushroom"
special["top"] = E("two seconds", 1) + 0.45     # after "seconds", between the clock's last two ticks
special["tall"] = E("Mushroom. Eight") + 0.30        # after the answer's punch word and its hitstop
special["giraffe"] = W("than a giraffe") - 0.04   # as the flash-forward ends (it sits in the gap after "tall...")
special["button"] = E("GONE") + 0.27
special["loop"] = E("Probably") + 0.05          # the last ~0.65 s: the hook's picture again (the loop)
shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)

_st = {s_["id"]: s_["start"] for s_ in shots}
_en = {s_["id"]: s_["end"] for s_ in shots}
cues = {
    "tree0": W("Tree"), "or0": W("or"), "mush0": W("MUSHROOM?"), "mush0_end": E("MUSHROOM?"), "youve": W("You've"),
    "two": W("two"), "seconds": W("seconds"), "seconds_end": E("seconds"),
    "mush1": W("Mushroom. Eight"), "mush1_end": E("Mushroom. Eight"), "eight": W("Eight"), "metres": W("metres"),
    "tall": W("tall"), "tall_end": E("tall"), "taller": W("taller"), "giraffe": W("giraffe"), "giraffe_end": E("giraffe"),
    "back": W("Back"), "tallest": W("tallest"), "plants1": W("plants"), "barely": W("barely"), "reached": W("reached"),
    "knees": W("KNEES"), "knees_end": E("KNEES"),
    "and": W("And these"), "things": W("things"), "were": W("were"), "every": W("EVERYWHERE"), "every_end": E("EVERYWHERE"),
    "trees": W("Trees?"), "trees_end": E("Trees?"), "thirty": W("Thirty"), "million": W("million"), "years": W("years"),
    "away": W("away"), "away_end": E("away"),
    "plants2": W("Plants eat"), "eat": W("eat"), "sunlight": W("sunlight"), "sunlight_end": E("sunlight"),
    "this": W("This one"), "ate": W("ate", 0, find("This one")), "ate_end": E("ate", 0, find("This one")),
    "rot": W("rot"), "rot_end": E("rot"), "mud": W("mud"), "mud_end": E("mud"),
    "now": W("Now some"), "scientists": W("scientists"), "think": W("think"), "wasnt": W("wasn't"), "even": W("even"),
    "fungus": W("fungus"), "fungus_end": E("fungus"),
    "but": W("but a whole"), "whole": W("whole"), "branch": W("branch"), "life": W("life"), "life_end": E("life"),
    "thats": W("that's"), "just": W("just"), "just_end": E("just"), "gone": W("GONE"), "gone_end": E("GONE"),
    "so": W("So... tree"), "tree2": W("tree", 0, _m2), "mush2": W("mushroom", 0, _m2), "mush2_end": E("mushroom", 0, _m2),
    "neither": W("Neither"), "neither_end": E("Neither"), "probably": W("Probably"), "probably_end": E("Probably"),
}
_order = ["tree0", "or0", "mush0", "mush0_end", "youve", "two", "seconds", "seconds_end", "mush1", "mush1_end", "eight",
          "metres", "tall", "tall_end", "taller", "giraffe", "giraffe_end", "back", "tallest", "plants1", "barely",
          "reached", "knees", "knees_end", "and", "things", "were", "every", "every_end", "trees", "trees_end", "thirty",
          "million", "years", "away", "away_end", "plants2", "eat", "sunlight", "sunlight_end", "this", "ate", "ate_end",
          "rot", "rot_end", "mud", "mud_end", "now", "scientists", "think", "wasnt", "even", "fungus", "fungus_end", "but",
          "whole", "branch", "life", "life_end", "thats", "just", "just_end", "gone", "gone_end", "so", "tree2", "mush2",
          "mush2_end", "neither", "neither_end", "probably", "probably_end"]
assert all(cues[a_] < cues[b_] for a_, b_ in zip(_order, _order[1:])), [(a_, cues[a_]) for a_ in _order]
cues["end"] = T.duration
cues["loop"] = _st["loop"]
# the hook: his mallet lands on the sign (frame 0 is mid-swing), then the second bang; the millipede peeks round the bark
cues["bang1"] = 0.20
cues["bang2"] = cues["mush0"] + 0.30
cues["peek"] = cues["youve"] - 0.35
# the guess: the clock ticks 2... 1... and 0 lands just before the answer
cues["tick2"] = cues["youve"] + 0.05          # the clock pops on at 2
cues["tick1"] = cues["tick2"] + 1.05
cues["tick0"] = cues["tick1"] + 1.05          # 0 and the buzzer, just before "Mushroom."
cues["ding"] = cues["mush1"] + 0.02            # the top's reveal on "Mushroom."
cues["ff"] = cues["tall_end"] - 0.05          # the flash-forward: the branch snapping (the payoff's picture), full frame
cues["flip"] = _st["tall"] + 0.08              # his sign flips TREE -> MUSHROOM (device beat 2)
cues["bracket"] = cues["metres"] - 0.05        # the 8 M bracket draws up the column
cues["bracket_end"] = cues["tall_end"]
cues["neck"] = _st["giraffe"] + 0.20           # the giraffe has walked in: it stretches its neck
cues["short"] = cues["giraffe"] + 0.15          # ...tops out two thirds up
cues["double"] = cues["giraffe_end"] + 0.05    # double take
cues["label"] = cues["back"] + 0.05            # 400 MILLION YEARS AGO
cues["cut_knee"] = cues["reached"] - 0.07      # ECU at knee height
cues["touch"] = cues["knees"] + 0.05           # the tallest plant's tip taps his knee
cues["pull"] = _st["everywhere"] + 0.05        # the camera pulls up and back over the plain
cues["cut_every"] = cues["every"] - 0.07       # higher and wider still: dozens more
cues["pop"] = cues["every"] + 0.05             # columns pop up to the horizon on "EVERYWHERE"
cues["soon"] = cues["trees"] + 0.04            # the COMING SOON sign springs up
cues["count"] = cues["thirty"] - 0.03          # 30,000,000 YEARS ticks up
cues["watch"] = cues["away"] - 0.10            # he taps his watch
cues["shades"] = cues["sunlight"] + 0.05       # the little plant pushes its sunglasses up, sunlight glints
cues["open"] = cues["this"] + 0.10             # the ground slices open
cues["threads"] = cues["ate"] + 0.05           # the white threads reach out
cues["slurp"] = cues["rot"] + 0.04             # the rot is sucked up the threads
cues["foot"] = cues["mud"] + 0.05              # he lifts his foot, disgusted
cues["post"] = _st["twist"] + 0.05             # the tree of life signpost: the column's icon sits on the FUNGI branch
cues["cut_wasnt"] = cues["wasnt"] - 0.07       # CU on the FUNGI branch
cues["shove"] = cues["even"] + 0.02            # the mushroom shoves the column off its branch
cues["grow"] = cues["whole"] - 0.02            # a new branch grows out of the trunk of life
cues["tip"] = cues["life"] + 0.05              # ...with the column at its tip: ???
cues["creak"] = cues["just"] + 0.10            # the branch creaks (full silence before the payoff)
cues["snap"] = cues["gone"] + 0.02             # it SNAPS on "GONE"
cues["thud"] = cues["gone_end"] + 0.05         # ...and lands: dust over him (the biggest hit)
cues["qq"] = cues["gone_end"] + 0.12           # his sign: ??? (device beat 3)
cues["cut_neither"] = cues["neither"] - 0.07   # CU: he yanks the sign out
cues["toss"] = cues["neither"] + 0.12          # ...and tosses it over his shoulder
cues["shrug"] = cues["probably"] + 0.02        # the millipede shrugs every leg (its beat)

CAMERA = {
    "hand": {"hook": 0.25, "guess": 0.2, "top": 0.3, "tall": 0.25, "giraffe": 0.3, "knees": 0.3, "everywhere": 0.18,
             "trees": 0.3, "sun": 0.35, "mud": 0.3, "twist": 0.3, "gone": 0.22, "button": 0.3, "loop": 0.25},
    "whip": [[_st["everywhere"], -1], [_st["twist"], 1]],
    "punch": [[cues["mush1"] - 0.02, 1.18, _en["top"] - 0.02], [cues["foot"] - 0.03, 1.12, _en["mud"] - 0.02],
              [cues["neither"] + 0.02, 1.14, _en["button"] - 0.03]],
    "tilt": [[cues["short"] - 0.04, cues["double"] + 0.35, -3.0]],
    "hit": [[cues["mush1_end"] + 0.02, 4], [cues["snap"] + 0.02, 4]],
    "act": {"brow": [cues["mush1"], cues["knees"], cues["watch"], cues["neither"]]},
    "mood": [[0, "day"], [cues["open"], "warm"], [_st["twist"], "day"], [cues["creak"] - 0.15, "dusk"],
             [_st["button"], "day"]],
    "fg": {"hook": "grass-b", "tall": "grass-bl", "giraffe": "grass-br", "knees": "grass-b", "trees": "grass-bl",
           "sun": "grass-br", "twist": "grass-b", "button": "grass-b", "loop": "grass-b"},
    "air": {"hook": {"kind": "pollen", "amount": 0.45}, "guess": {"kind": "pollen", "amount": 0.35},
            "top": {"kind": "dust", "amount": 0.3}, "tall": {"kind": "pollen", "amount": 0.4},
            "giraffe": {"kind": "pollen", "amount": 0.35}, "knees": {"kind": "pollen", "amount": 0.45},
            "everywhere": {"kind": "haze", "amount": 0.35}, "trees": {"kind": "dust", "amount": 0.35},
            "sun": {"kind": "sparkle", "amount": 0.35}, "mud": {"kind": "dust", "amount": 0.4},
            "twist": {"kind": "pollen", "amount": 0.35}, "gone": {"kind": "dust", "amount": 0.45},
            "button": {"kind": "pollen", "amount": 0.4}, "loop": {"kind": "pollen", "amount": 0.45}},
    "flash": [[cues["ff"], round(_st["giraffe"] - cues["ff"] - 0.01, 3), cues["snap"] + 0.07, {}]],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (this slot: the SHORT arm, 30-35 s, from publish.json "length")')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the guess, put to "you")')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
for s_ in shots:
    print(f'  {s_["id"]:10s} {s_["start"]:6.2f} -> {s_["end"]:6.2f}  ({s_["end"] - s_["start"]:.2f} s)')
