"""Edit timeline for the Can You Circle Both Fingers the SAME Way? 🔄 Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.66)  # after "GO." his fingertips spring apart to frame 1's rings; nothing else comes (the tight
#                                       rules: at most 1.0 s from the last word to the loop)
W, E, ev, find = T.W, T.E, T.ev, T.find

# Eighteen framings in 28 s. Up to 13 s every shot is the viewer's own two fingers (as rings, as whisks, joined).
SHOTS = [
    ("hook", None),        # THE TEST, frame 1: his face between his two circling pointer fingers, a hamster with an eggbeater on his head
    ("faster", None),      # "now FASTER!": through his eyes, the two fingertips close; the left one slips and turns the other way
    ("flip", None),        # "One flipped?": his face, close: he stares at the traitor finger; so does the hamster
    ("egg", None),         # "Your brain is an EGGBEATER!": the hamster flips his head open and cranks; his fingers are whisks; cream
    ("crank", None),       # "One crank...": extreme close-up in his open head: paws on the crank, the big gear between the halves
    ("whisks", None),      # "two whisks...": through his eyes: his two pointer fingers are whisks in the cream
    ("opp", None),         # "OPPOSITE ways.": straight down into the bowl: two whirlpools turning against each other
    ("touch", None),       # "Now touch your fingertips together,": through his eyes: the fingertips meet, a spark
    ("circle", None),      # "and circle.": extreme close-up: his eyes crossing behind the joined fingertips, one green ring
    ("easy", None),        # "Same way? EASY!": wider: he beams; the crank comes off in the hamster's paws
    ("one", None),         # "Two fingers just became": the two whisks fly together under the joined fingertips
    ("onewhisk", None),    # "ONE whisk.": the bowl: one whisk, the cream climbs into a perfect tower, the cherry lands
    ("doc", None),         # "When doctors": from inside his head, two surgeons lean in under the lamp
    ("cut", None),         # "cut that gear to calm seizures...": the bridge between the halves, the storm on it; snip; the gear goes; calm.
                           # The longest shot, and a silence: the two halves look at each other
    ("race", None),        # "one hand": finger-legs sprint over the icing, low and close
    ("lap", None),         # "LAPPED the other!": the cake is a race track; one hand laps the other
    ("button", None),      # "Still circling?": close: he is smug, the joined fingertips go round; the hamster screws the crank back on
    ("letgo", None),       # "Now let GO.": the fingertips spring apart: frame 1
]
L = 0.07
special = {
    "faster": W("now FASTER") - 0.11, "flip": W("One flipped") - 0.08, "egg": W("Your brain is") - 0.10, "crank": W("One crank") - 0.10,
    "whisks": W("two whisks") - L, "opp": W("OPPOSITE ways") - L, "touch": W("Now touch") - 0.10, "circle": W("and circle") - 0.09,
    "easy": W("Same way? EASY") - 0.12, "one": W("Two fingers just") - 0.10, "onewhisk": W("ONE whisk") - L, "doc": W("When doctors") - 0.12,
    "cut": W("cut that gear") - 0.09, "race": W("one hand LAPPED") - 0.09, "lap": W("LAPPED the") - 0.08, "button": W("Still circling") - 0.14,
    "letgo": W("Now let GO", 2) - 0.07,
}

CHUNKS = [
    "Circle both / your fingers", "the SAME way,", "now FASTER!",
    "One flipped?",
    "Your brain is", "an eggbeater!",
    "One crank...", "two whisks...", "OPPOSITE ways.",
    "Now touch / your fingertips", "together,", "and circle.",
    "Same way?", "EASY!",
    "Two fingers / just became", "ONE whisk.",
    "When doctors", "cut that gear", "to calm / seizures...",
    "one hand", "LAPPED", "the other!",
    "Still circling?", "Now let", "GO.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"same": Y, "faster": O, "flipped": R, "eggbeater": Y, "crank": O, "whisks": C, "opposite": R, "together": G, "circle": G, "easy": G,
         "whisk": G, "gear": O, "calm": C, "lapped": Y, "go": O}
COLOR.pop("circle")                     # the first word of the Short is "Circle": it stays white (and so does "and circle.")
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings (P[\"P\"], not P)"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}

cues = {
    # the test
    "circle1": W("Circle both"), "same1": W("the SAME way", 1), "way1": W("the SAME way", 2), "way1_end": E("the SAME way", 2),
    "now1": W("now FASTER"), "fast": W("FASTER"), "fast_end": E("FASTER"),
    "slip": E("FASTER") - 0.04,                       # his left fingertip slips ...
    "flipped_on": E("FASTER") + 0.10,                 # ... and is turning the other way
    "one1": W("One flipped"), "flip_w": W("flipped"), "flip_end": E("flipped"),
    # the answer
    "your1": W("Your brain is"), "lid": W("brain is an") - 0.03, "brain": W("brain is an"), "grab": W("brain is an", 2) - 0.02,
    "egg": W("eggbeater"), "egg_end": E("eggbeater"), "whiskpop": W("eggbeater") - 0.05, "splat": W("eggbeater") + 0.34,
    # the mechanism, as one picture
    "onecrank": W("One crank"), "crank": W("crank"), "crank_end": E("crank"), "two": W("two whisks"), "whisks": W("whisks"), "whisks_end": E("whisks"),
    "opp": W("OPPOSITE"), "ways": W("OPPOSITE ways", 1), "ways_end": E("OPPOSITE ways", 1),
    # the second test
    "now2": W("Now touch"), "touch": W("touch"), "tips": W("fingertips"), "together": W("together"), "together_end": E("together"),
    "contact": W("together") - 0.04, "circle2": W("and circle", 1), "circle2_end": E("and circle", 1), "ring1": W("and circle", 1) - 0.12,
    "same2": W("Same way? EASY"), "easy": W("EASY"), "easy_end": E("EASY"), "crankoff": W("EASY") - 0.06,
    "twof": W("Two fingers just"), "became": W("became"), "merge": W("became") - 0.08, "one2": W("ONE whisk"), "whisk1": W("ONE whisk", 1), "whisk1_end": E("ONE whisk", 1),
    "tower": W("ONE whisk") + 0.04, "cherry": E("ONE whisk", 1) - 0.12,
    "lamp": E("ONE whisk", 1) + 0.19,                 # the operating lamp snaps on over the kitchen: the next place is on its way
    # the surgery
    "when": W("When doctors"), "doctors": W("doctors"), "doctors_end": E("doctors"), "cut": W("cut that"), "snip": W("gear") - 0.14, "gear": W("gear"), "gear_end": E("gear"),
    "lift": W("gear") - 0.10, "calm": W("calm"), "calm_end": E("calm"), "seiz": W("seizures"), "seiz_end": E("seizures"), "look": E("seizures") + 0.12,
    # the payoff
    "onehand": W("one hand LAPPED"), "hand": W("one hand LAPPED", 1), "lapped": W("LAPPED"), "lapped_end": E("LAPPED"), "other": W("other"), "other_end": E("other"),
    "flag": W("LAPPED the", 1) - 0.02,
    # the button and the loop
    "still": W("Still circling"), "circling": W("circling"), "circling_end": E("circling"), "now3": W("Now let"), "let": W("Now let", 1), "go": W("Now let GO", 2), "go_end": E("Now let GO", 2),
    "screw": W("Still circling") + 0.22, "end": T.duration,
}
# moments the picture derives from the cues above (scenes.js uses the same sums): the lid falls shut, the hamster lands on it,
# the fast hand passes a second time, the hatch shuts
cues["lidshut"] = cues["crankoff"] + 0.42
cues["land"] = cues["crankoff"] + 0.52
cues["pass1"] = cues["lapped"] + 0.10
cues["pass2"] = cues["lapped"] + 1.07
cues["shut"] = cues["now3"] + 0.155
order = ["circle1", "same1", "way1", "now1", "fast", "slip", "flipped_on", "one1", "flip_w", "your1", "lid", "brain", "grab", "whiskpop", "egg", "splat", "onecrank", "crank", "two", "whisks",
         "opp", "ways", "now2", "touch", "tips", "contact", "together", "ring1", "circle2", "same2", "crankoff", "easy", "twof", "merge", "became", "one2", "tower", "whisk1", "cherry", "lamp",
         "when", "doctors", "cut", "snip", "lift", "gear", "calm", "seiz", "look", "onehand", "hand", "lapped", "flag", "other", "still", "screw", "circling", "now3", "let", "go"]
for a, b in zip(order, order[1:]):
    assert cues[a] <= cues[b] + 1e-6, f"cue order: {a} {cues[a]:.2f} after {b} {cues[b]:.2f}"

CAMERA = {
    "hand": {"hook": 0.25, "faster": 0.45, "flip": 0.3, "egg": 0.4, "crank": 0.35, "whisks": 0.35, "opp": 0.25, "touch": 0.3, "circle": 0.3, "easy": 0.3,
             "one": 0.3, "onewhisk": 0.3, "doc": 0.4, "cut": 0.2, "race": 0.6, "lap": 0.35, "button": 0.25, "letgo": 0.25},
    "whip": [[st["egg"], 1], [st["doc"], -1], [st["race"], 1]],
    "punch": [[cues["egg"] - 0.02, 1.16, st["crank"]], [cues["easy"], 1.12, st["one"]]],
    "tilt": [],
    "hit": [[cues["egg"] + 0.067, 4], [cues["lapped"] + 0.10, 4]],
    "act": {"brow": [cues["flip_w"] + 0.02, cues["circling"] + 0.05], "noblink": [[cues["let"], cues["go_end"]]]},
    "mood": [[0, "day"], [st["doc"], "night"], [st["race"], "warm"], [st["button"], "day"]],
    "fg": {},         # the foreground is part of the set: the bowl, the flour, the eggs and the star biscuits stand in front of him
    "air": {"hook": {"kind": "dust", "amount": 0.5}, "flip": "dust", "egg": "dust", "whisks": "dust", "touch": "dust", "circle": {"kind": "sparkle", "amount": 0.4},
            "easy": {"kind": "sparkle", "amount": 0.6}, "onewhisk": {"kind": "sparkle", "amount": 0.5}, "lap": {"kind": "sparkle", "amount": 0.4}, "button": "dust",
            "letgo": {"kind": "dust", "amount": 0.5}},
    "lens": [],
    "flash": [],      # none: between 4 and 7 s the answer's joke fills the frame and a second picture would cover his test (NOTES.md, rule 4)
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}"')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)') + (f'  BUT "{_spoken[0]}" IS SPOKEN' if _spoken else ''))
