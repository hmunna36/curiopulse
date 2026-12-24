"""Edit timeline for the Can You See the THIRD Hiker? 👀 Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.

The test is a stereo pair (two pictures of him, 440 px apart) that sits on the SAME pixels from frame 0 to the end of
`mech_c`: it is drawn as an overlay after the cinema kit, so no drift, punch-in, tilt or whip ever moves it, and the cuts
of the test happen in the world under it (direction.md rule 11 here: every cut up to 13 s is another framing of him doing
the test; the pair itself never moves, or the viewer's eyes lose it).
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.66)   # after "Again." the picture is frame 1 again (the tight rules: at most 1.0 s)
W, E, ev, find = T.W, T.E, T.ev, T.find

# v3's stamps that missed the voice (bin/word-stamps.py + T.bursts, 25 Dec 2026): seconds after the block starts
T.stamp("answer", "three-D", [(0.82, 1.50)])                                   # was 4.96: the voice starts at 5.06
T.stamp("answer", "and he's", [(2.04, 2.14), (2.15, 2.31)])                    # was 6.17: "and" starts at 6.28
T.stamp("mech", "Your brain", [(2.497, 2.647), (2.687, 3.047)])                # was 14.47: 0.3 s of silence before "Your"
T.stamp("mech", "into DEPTH", [(4.277, 4.637), (4.797, 5.527)])                # "DEPTH" was 16.95: its D bursts at 17.08

i_3d2 = find("three-D glasses")

SHOTS = [
    ("hook", None),        # frame 1: the pair on top; him close below, eyes crossing at it, the mantis on the card's corner
    ("hook_b", None),      # "till there are THREE": his eyes, extreme close-up, crossing
    ("answer", "The middle one's"),   # him gaping up at the card; the flash-forward window: the mantis's grab
    ("answer_b", None),    # "and he's not on your screen": he turns to us; ONLY IN YOUR HEAD under the card
    ("finger", "Stuck?"),  # he strains, eyes wobbling, a dutch tilt
    ("finger_b", None),    # "Look at your fingertip": his finger rises in front of his nose, extreme close-up
    ("finger_c", None),    # "he slides right in": medium, he beams; the mantis copies him (its eyes cross)
    ("mech", "Each eye sees"),        # the two lines from his eyes cross at his fingertip and land on the OTHER picture
    ("mech_b", None),      # "Your brain glues them": a thought bubble, the two pictures slide in, a glue bottle
    ("mech_c", None),      # "into DEPTH": the glued picture opens up in layers like a pop-up book
    ("payoff", "Same trick as"),      # whip: a cinema, him in red and blue 3D glasses, popcorn
    ("payoff_b", None),    # "glasses": a snowball flies out of the screen at him
    ("mantis", "Scientists put"),     # whip: a bug cinema, two scientists in white coats, a mantis in a tiny seat
    ("mantis_b", None),    # "tiny ones": the tiny glasses go on; a fly on the screen; the held shot before the sting
    ("mantis_c", None),    # "it grabbed thin air": the fly floats out, SNAP, the claws close on nothing
    ("button", "Beaten by a bug"),    # the mantis turns to us and lifts its glasses
    ("loop", None),        # "Again.": frame 1 again
]
special = {
    "hook_b": W("till") - 0.04,
    "answer_b": W("and he's") - 0.04,
    "finger_b": W("Look at your") - 0.04,
    "finger_c": W("he slides") - 0.04,
    "mech_b": W("Your brain") - 0.04,
    "mech_c": W("into DEPTH") - 0.04,
    "payoff_b": W("glasses", 0, i_3d2) - 0.08,
    "mantis_b": W("tiny ones") - 0.04,
    "mantis_c": W("it grabbed") - 0.04,
    "loop": W("Again") - 0.12,
}

# caption chunks: EXACT consecutive word runs covering the whole narration, 1-5 words, "/" splits two lines.
CHUNKS = [
    "Cross your eyes", "at these two hikers", "till there are THREE.",
    "The middle one's three-D...", "and he's not", "on your screen.",
    "Stuck?", "Look at your fingertip...", "he slides right in.",
    "Each eye sees", "its own picture.", "Your brain glues them...", "into DEPTH.",
    "Same trick / as three-D", "glasses.",
    "Scientists put", "tiny ones", "on a praying mantis...", "it grabbed", "thin air!",
    "Beaten by a bug?", "Again.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"cross": Y, "eyes": Y, "three": Y, "three-d": C, "3d": C, "screen": O, "stuck": R, "fingertip": Y, "own": C, "picture": C,
         "glues": O, "depth": Y, "glasses": C, "mantis": G, "thin": O, "air": O, "bug": G, "again": Y}
DISPLAY = {"the middle one's three-d": ["THE", "MIDDLE", "ONE'S", "3D"], "as three-d": ["AS", "3D"]}   # keyed by the whole caption line
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings (P[\"P\"], not P)"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
_st = {s_["id"]: s_["start"] for s_ in shots}
END = T.duration

cues = {
    "cross": W("Cross"),
    "hikers": W("hikers"),
    "till": W("till"),
    "three": W("THREE"),
    "three_end": E("THREE"),
    "middle": W("The middle"),
    "threed": W("three-D"),
    "threed_end": E("three-D"),
    "ff": E("three-D") - 0.02,                      # the flash-forward sits in the held pause before "and"
    "and": W("and he's"),
    "screen": W("screen"),
    "stuck": W("Stuck"),
    "look": W("Look at your"),
    "tip": W("fingertip"),
    "slides": W("slides"),
    "in": W("right in", 1),
    "each": W("Each eye"),
    "eye": W("eye sees"),
    "sees": W("sees"),
    "own": W("own picture"),
    "picture": W("picture"),
    "brain": W("Your brain"),
    "glues": W("glues"),
    "them": W("them"),
    "into": W("into DEPTH"),
    "depth": W("DEPTH"),
    "same": W("Same trick"),
    "glasses": W("glasses", 0, i_3d2),
    "scientists": W("Scientists"),
    "tiny": W("tiny ones"),
    "praying": W("praying"),
    "mantis_w": W("mantis"),
    "it": W("it grabbed"),
    "grabbed": W("grabbed"),
    "snap": W("grabbed") + 0.10,                   # the claws close: the biggest hit, after full silence
    "thin": W("thin air"),
    "air": W("air"),
    "beaten": W("Beaten"),
    "bug": W("bug"),
    "again": W("Again"),
    "air_end": E("air"),
    "screen_end": E("screen"),
    "end": END,
}
assert cues["ff"] + 0.55 <= cues["and"] + 0.15, (cues["ff"], cues["and"])
assert cues["it"] < cues["snap"] < cues["thin"]

_st = {s_["id"]: s_["start"] for s_ in shots}
CAMERA = {
    "hand": {"hook": 0.18, "hook_b": 0.15, "answer": 0.2, "answer_b": 0.2, "finger": 0.32, "finger_b": 0.18, "finger_c": 0.22,
             "mech": 0.15, "mech_b": 0.18, "mech_c": 0.2, "payoff": 0.3, "payoff_b": 0.45, "mantis": 0.25, "mantis_b": 0.22,
             "mantis_c": 0.4, "button": 0.25, "loop": 0.18},
    "whip": [[_st["payoff"], 1], [_st["mantis"], -1]],
    "punch": [[cues["depth"] - 0.03, 1.16, _st["payoff"] - 0.02], [cues["snap"] - 0.02, 1.2, cues["thin"] + 0.3]],
    "tilt": [[cues["stuck"] - 0.05, _st["finger_b"] - 0.02, -3.0]],
    "hit": [[cues["snap"], 4]],
    "act": {"brow": [cues["threed"] + 0.05, cues["slides"], cues["depth"], cues["glasses"]]},
    "mood": [[0, "day"], [cues["stuck"] - 0.06, "cold"], [cues["slides"] - 0.1, "day"], [cues["depth"] - 0.08, "warm"],
             [_st["payoff"], "spot"], [_st["button"], "warm"], [_st["loop"], "day"]],
    "fg": {"payoff_b": "bokeh-l", "mantis_b": "bokeh-r", "button": "bokeh-r"},
    "air": {"hook": "snow", "hook_b": "snow", "answer": "snow", "answer_b": "snow", "finger": "snow", "finger_b": "snow",
            "finger_c": "snow", "mech": "snow", "loop": "snow", "payoff": "dust", "payoff_b": "dust", "mantis": "dust", "mantis_b": "dust"},
    "lens": [],
    "flash": [[cues["ff"], 0.55, cues["snap"] + 0.12, {"win": [820, 1026, 122], "zoom": 1.6, "at": [700, 880]}]],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
