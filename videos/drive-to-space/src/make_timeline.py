"""Edit timeline for the "You Could DRIVE to Space in an Hour" Short (CURIOUS, short arm 30-35 s, no pill, the loop).

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.

The story in pictures: frame 0 is a tight shot through the windscreen: him yanking the wheel back like a pilot as the
car's nose lifts off the road at the bend where the road turns straight up, the dog with its head out of the window,
ears flying, the road and the fields tipping away behind; a cow watches the car drive up a road that stands on end; the
sat-nav says SPACE, 60 MIN; the camera climbs the road to a dashed line across the sky, SPACE STARTS HERE (the
flash-forward shows the payoff: the Earth and its thin blue skin); he shrugs, and a yellow sign springs up: a car going
straight up (STEEP); the dog's ears flap weaker as the air thins; a mountaineer on a summit watches the car pass at the
50 % line; a jumbo jet passenger's double-take; the sky goes black and the dog's ears go limp; the camera pulls out to the
whole Earth and its thin blue skin; the Earth shrinks into an apple in his hand, the peel the same thickness; the Moon,
far away; the sat-nav recalculates; five MONTHS (his beard grows); the dog has packed snacks; and back to frame 0.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # seconds after the last word: only the cut back to frame 1 for the loop

W, E, ev, find = T.W, T.E, T.ev, T.find

# (shot id, phrase whose first word opens the shot). The first shot starts at 0.
SHOTS = [
    ("hook", None),                        # through the windscreen: he yanks the wheel, the nose lifts, the road tips away
    ("rise", "and in about an hour"),      # wide and low: the road stands on end, the car drives up it; a cow looks up
    ("nav", "you're in SPACE"),            # extreme close-up: the sat-nav, a road straight up to SPACE, 60 MIN
    ("answer", "Space is only"),           # medium: the car climbing past clouds (the flash-forward plays in the pause)
    ("line100", "a hundred kilometers"),   # the camera tilts up the sky to the dashed line: SPACE STARTS HERE, 100 KM
    ("its", "It's just"),                  # through the windscreen: he shrugs at us, deadpan; the dog looks at him
    ("steep", "STEEP"),                    # cut on the beat: a yellow sign springs up, a car going straight up
    ("three", "Three minutes in"),         # close on the dog: ears flapping slower; the dash clock reads 3 MIN
    ("half", "HALF the air"),              # wide: the air as a blue haze, thick below; the car crosses the 50 % line
    ("jet", "Half an hour"),               # a jumbo jet; a passenger at the window does a double-take as the car passes
    ("black", "and the sky goes"),         # wide: the sky goes black, stars, the Earth curves below
    ("limp", "BLACK"),                     # close on the dog: its ears drop limp (no air, no wind)
    ("skin", "Because our air"),           # the long pull-back: the whole Earth and its thin blue skin, the car a crumb on it
    ("apple", "Shrink Earth"),             # the Earth shrinks into an apple; the camera pushes in to its edge
    ("peel", "the peel"),                  # macro: the peel and the blue air side by side, the same thickness
    ("moon", "The Moon though"),           # wide: the Moon far away, a dotted line, 384,400 KM
    ("drive", "Drive non-stop"),           # extreme close-up: the sat-nav recalculating, the ETA counting up
    ("months", "five MONTHS"),             # close on him: on MONTHS his beard grows in a blink
    ("snacks", "Pack snacks"),             # back on the road before the bend: the dog holds up a bag of snacks
    ("loop", None),                        # the last 0.40 s: the hook's own picture running into frame 0 (the loop)
]
special = {"loop": T.duration - 0.40, "apple": 21.80}

# caption chunks: EXACT consecutive word runs covering the whole narration, 1-5 words, "/" splits two lines.
CHUNKS = [
    "Point your car / straight up,",
    "and in about / an hour",
    "you're in / SPACE.",
    "Space is only...",
    "a hundred kilometers / away.",
    "It's just...",
    "STEEP.",
    "Three minutes in,",
    "HALF the air / on",
    "Earth is / below you.",
    "Half an hour...",
    "and the sky / goes",
    "BLACK.",
    "Because our air",
    "is a thin skin.",
    "Shrink Earth / to an apple...",
    "and it's about / as thin as",
    "the peel.",
    "The Moon, / though?",
    "Drive non-stop...",
    "five",
    "MONTHS.",
    "Pack",
    "snacks.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"space": Y, "up": Y, "hour": Y, "100": Y, "km": Y, "steep": O, "3": Y, "half": C, "air": C, "black": B,
         "skin": C, "apple": R, "peel": R, "moon": S, "five": Y, "months": Y, "snacks": G}
DISPLAY = {"a hundred kilometers": ["100", "KM"], "three minutes in": ["3", "MINUTES", "IN"]}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
_st = {s_["id"]: s_["start"] for s_ in shots}
_en = {s_["id"]: s_["end"] for s_ in shots}

cues = {
    # the hook: the car coming up at us
    "up": W("up"), "and": W("and in about"), "hour": W("hour"), "youre": W("you're in"),
    "space1": W("SPACE"), "space1_end": E("SPACE"),
    # the answer
    "space2": W("Space is only"), "only": W("only"), "only_end": E("only"),
    "hundred": W("hundred"), "km": W("kilometers"), "away": W("away"), "away_end": E("away"),
    "its": W("It's just"), "just": W("just"), "steep": W("STEEP"), "steep_end": E("STEEP"),
    # half the air
    "three": W("Three minutes"), "halfair": W("HALF the air"),
    "earth1": W("Earth is below"), "below": W("below you"), "you_end": E("below you", 1),
    # the jet and the black sky
    "hour2": W("Half an hour"), "hour2_end": E("Half an hour", 2),
    "andsky": W("and the sky"), "sky": W("sky goes"), "goes": W("goes BLACK"), "black": W("BLACK"), "black_end": E("BLACK"),
    # the skin
    "because": W("Because"), "ourair": W("air is a"), "thin1": W("thin skin"), "skin": W("skin"), "skin_end": E("skin"),
    # the apple
    "shrink": W("Shrink"), "earth2": W("Earth to an"), "apple": W("apple"), "apple_end": E("apple"),
    "andits": W("and it's about"), "thin2": W("thin as the"), "the2": W("the peel"), "peel": W("peel"), "peel_end": E("peel"),
    # the Moon
    "moon": W("Moon"), "though": W("though"), "drive": W("Drive"), "nonstop": W("non-stop"), "nonstop_end": E("non-stop"),
    "five": W("five"), "months": W("MONTHS"), "months_end": E("MONTHS"),
    # the button
    "pack": W("Pack"), "snacks": W("snacks"), "snacks_end": E("snacks"),
}
cues["loopcut"] = _st["loop"]
cues["ff"] = round(cues["only_end"] + 0.03, 3)              # the flash-forward sits in the pause after "only..."
# a beat inside shots where the camera jumps (a cut by the direction sheet's count)
cues["cut_halfwide"] = round(cues["earth1"] - 0.05, 3)       # half: the camera jumps out wider on "Earth"
cues["cut_snack"] = round(cues["snacks"] - 0.04, 3)          # snacks: a jump in on the bag on "snacks"

# ordering checks (a word said twice must not pull a beat out of place)
assert cues["space1"] < cues["space2"] < cues["ff"] < cues["hundred"] < cues["steep"] < cues["three"]
assert cues["halfair"] < cues["hour2"] < cues["black"] < cues["thin1"] < cues["thin2"] < cues["peel"] < cues["moon"]
assert cues["five"] < cues["months"] < cues["pack"] < cues["loopcut"]

# ---- the camera and the light (the cinema kit)
CAMERA = {
    "hand": {"hook": 0.5, "rise": 0.35, "nav": 0.3, "answer": 0.35, "line100": 0.28, "its": 0.25, "steep": 0.32, "three": 0.35, "half": 0.24,
             "jet": 0.32, "black": 0.24, "limp": 0.25, "skin": 0.18, "apple": 0.2, "peel": 0.2, "moon": 0.25, "drive": 0.3,
             "months": 0.3, "snacks": 0.35, "loop": 0.5},
    "whip": [[_st["answer"], 1], [_st["three"], -1], [_st["moon"], 1]],
    "punch": [[round(cues["steep"] + 0.10, 3), 1.18], [cues["months"] - 0.02, 1.17]],
    "tilt": [[cues["black"] - 0.04, _en["limp"] - 0.05, 3.0]],
    "hit": [[round(cues["steep"] + 0.10, 3), 4]],
    "act": {"brow": [cues["just"] + 0.2, cues["five"] - 0.05], "noblink": [[cues["just"] - 0.1, cues["steep"]], [cues["months"] - 0.2, _en["months"]]]},
    "mood": [[0, "day"], [cues["andsky"] - 0.1, "cold"], [cues["shrink"] - 0.1, "warm"], [cues["moon"] - 0.12, "cold"], [cues["pack"] - 0.2, "day"]],
    "fg": {"steep": "post-l", "rise": "grass-b"},
    "air": {"hook": {"kind": "haze", "amount": 0.6}, "rise": {"kind": "dust", "amount": 0.7}, "answer": {"kind": "haze", "amount": 0.7},
            "line100": {"kind": "haze", "amount": 0.5}, "its": {"kind": "haze", "amount": 0.4}, "steep": {"kind": "haze", "amount": 0.5}, "three": {"kind": "haze", "amount": 0.4},
            "black": {"kind": "sparkle", "amount": 0.5}, "skin": {"kind": "sparkle", "amount": 0.35}, "moon": {"kind": "sparkle", "amount": 0.45},
            "snacks": {"kind": "dust", "amount": 0.5}, "loop": {"kind": "haze", "amount": 0.6}},
    "flash": [[cues["ff"], 0.6, round(_st["skin"] + 1.55, 3)]],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the short arm: 30-35 s; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}"')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
for s_ in shots:
    print(f'  {s_["id"]:8s} {s_["start"]:6.2f} -> {s_["end"]:6.2f}  ({s_["end"] - s_["start"]:.2f} s)')
