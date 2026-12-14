"""Edit timeline for the Which Square Is DARKER: A or B? ♟️ Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
Worked example: the skill's reference/examples/make_timeline.finger-wrinkles.py.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # seconds after the last word: only the cut back to frame 1 for the loop. The tight
#                                      rules (5 Nov 2026): 25-30 s, the last line runs straight into the first and nothing
#                                      comes after it (qa.py: at most 1.0 s), so the loop comes before the thumb does.

# The direction sheet (reference/direction.md, 16 Nov 2026): an average shot of 2.2 s or less and none over 3.2 s, so
# about 12 or more cuts in a Short; up to 13 s every cut is another framing of the same test. A cut is a SHOTS entry
# (the same world from a new camera is one line in scenes.js) or, where the camera jumps inside a shot, a cue named
# cut_<name>. T.write prints "rhythm: ..." and warns when it is too slow.
# (shot id, phrase whose first word opens the shot). The first shot starts at 0. None = timed in `special`
# (reaction beats: on a gasp, after a punchline word, in a silent gap). Every id needs an SC.<id> in web/.
SHOTS = [
    ("hook", None),            # the test: the board (the card, top, locked off) and him close below, eyes on A and B
    ("hookb", None),            # his face from the other side, then his eyes, extreme close: A ... B (1.5 s: the hook shot holds 1.5 s)
    ("answer", "A right"),     # the raccoon holds up its card: A (the running device, beat 1); the flash-forward in the gap
    ("same", "Same exact"),    # his face drops: SAME GREY
    ("brain", "your brain PHOTOSHOPPED"),   # inside his head: the brain at a laptop, caught editing the photo
    ("slide", None),           # the held shot: B lifts out of the shadow and slides over to A (full silence)
    ("twins", "twins"),        # B beside A: the same grey; the raccoon drops its card (beat 2)
    ("back", "Slide it back"), # B slides home; his squint
    ("lighten", "your brain sees"),   # the brain lassoes the shadow and pushes BRIGHTNESS up (cut_screen: its laptop, close)
    ("shirts", "Good thing"),  # full frame: the clothesline, a white T-shirt in the tent's shadow, a black one under the lantern
    ("meter", "can send"),     # the light meter: the black shirt sends MORE light
    ("white", "and still look"),      # the white shirt: STILL WHITE
    ("button", "Knowing"),     # back to the board: the raccoon looks again... and holds up A again (beat 3)
    ("loop", "Look again"),    # the frame-0 framing again: the loop
]
special = {"hook": 0.0, "hookb": 1.50, "slide": T.E("it") + 0.02}

CHUNKS = [
    "Which square looks / darker",
    "to you...",
    "A, or B?",
    "A, right?",
    "Same exact grey...",
    "your brain / PHOTOSHOPPED it.",
    "Slide B out / of the shadow...",
    "twins.",
    "Slide it back...",
    "your brain sees / the shadow,",
    "and lightens it.",
    "Good thing:",
    "a white shirt / in shadow",
    "can send / less light",
    "than a black one / under a lamp...",
    "and still / look white.",
    "Knowing / doesn't help.",
    "Look again.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"darker": Y, "a": Y, "b": C, "same": G, "grey": G, "photoshopped": O, "twins": G, "shadow": V,
         "lightens": Y, "white": C, "less": R, "black": V, "lamp": Y, "again": Y}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
# the article "a" in "a white shirt" is not the square A: white there
for c in caps:
    for ln in c["lines"]:
        for w in ln:
            if w["t"] == "A" and w["at"] > 17:
                w["c"] = P["W"]

W, E, ev, find = T.W, T.E, T.ev, T.find
i_slide2 = T.find("Slide it back")
cues = {
    "which": W("Which"), "darker": W("darker"), "you": W("you"), "qa": W("A or B"), "qb": W("A or B", 2),
    "hook_end": E("A or B", 2),
    "ans": W("A right"), "right": W("A right", 1), "same": W("Same exact"), "grey": W("grey"), "grey_end": E("grey"),
    "brain": W("your brain PHOTOSHOPPED", 1), "photo": W("PHOTOSHOPPED"), "photo_end": E("PHOTOSHOPPED"), "it": E("it"),
    "slide": W("Slide B out"), "sb": W("Slide B out", 1), "out_of": W("out of the shadow"), "shadow1": W("shadow"),
    "shadow1_end": E("shadow"), "twins": W("twins"), "twins_end": E("twins"),
    "back": W("Slide it back"), "back_w": W("Slide it back", 2), "back_end": E("Slide it back", 2),
    "sees": W("sees"), "shadow2": W("shadow", 0, i_slide2), "lightens": W("lightens"), "lightens_end": E("lightens it", 1),
    "good": W("Good thing"), "shirt": W("white shirt", 1), "in_shadow": W("in shadow"), "send": W("can send"),
    "less": W("less"), "black": W("black"), "lamp": W("lamp"), "lamp_end": E("lamp"),
    "still": W("and still", 1), "look_white": W("look white", 1), "white_end": E("look white", 1),
    "knowing": W("Knowing"), "help": W("help"), "help_end": E("help"), "look": W("Look again"), "again": W("again"),
    "end": T.duration,
}
cues["cut_screen"] = round(W("and lightens") - 0.1, 3)      # inside "lighten": from the brain to its laptop screen, close
cues["cut_ab"] = round(cues["qa"] - 0.07, 3)                 # inside "hookb": from his face to his eyes, on "A, or B?" (a new framing)
cues["cut_meter"] = round(W("than a black") - 0.08, 3)       # inside "meter": from the white shirt to the black one, before "than a black one"
CAMERA = {
    "hand": {"hook": 0.22, "hookb": 0.18, "answer": 0.3, "same": 0.35, "brain": 0.3, "slide": 0.12, "twins": 0.4, "back": 0.2,
             "lighten": 0.3, "shirts": 0.25, "meter": 0.25, "white": 0.25, "button": 0.3, "loop": 0.22},
    "whip": [[cues["ans"] - 0.06, 1], [cues["good"] - 0.06, -1], [cues["knowing"] - 0.06, 1]],
    "punch": [[cues["sb"] - 0.05, 1.1, cues["sb"] + 0.6], [cues["photo"], 1.18, cues["it"]], [cues["twins"], 1.2, cues["twins_end"] + 0.4], [cues["still"], 1.15, cues["white_end"]]],
    "tilt": [[cues["same"], cues["grey_end"] + 0.2, 3]],
    "hit": [[cues["photo"] + 0.25, 4], [cues["twins"] + 0.05, 4]],
    "act": {"brow": [cues["same"] + 0.1, cues["twins"] + 0.05, cues["look_white"]]},
    "mood": [[0, "night"], [cues["brain"] - 0.2, "warm"], [cues["slide"] - 0.1, "night"], [cues["sees"] - 0.2, "warm"],
             [cues["good"] - 0.1, "night"]],
    "fg": {"hook": "branch-tr", "answer": "branch-tl", "twins": "branch-tr", "shirts": "branch-tr", "white": "grass-bl", "button": "branch-tl"},
    "air": {"shirts": "dust", "meter": "dust", "white": "dust"},
    "lens": [],
    "flash": [[5.24, 0.56, cues["twins"] + 0.25, {"win": [858, 600, 120], "at": [470, 1560]}]],
}
T.write(shots, caps, cues, camera=CAMERA)
# the numbers to read before any picture is built (qa.py checks them on the MP4; fixing them now is free)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
