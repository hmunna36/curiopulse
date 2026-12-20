"""Edit timeline for the Stare at the X and He'll VANISH 👻 Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.

The clock is true: the ring round the X runs `count0` -> `click` = five real seconds, and from `frozen` to `clear` not one
pixel of him changes (NOTES.md, rule 7: "He never left" has to be a fact on the MP4).
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.62)   # after "over." the picture is already frame 1 again; at most 1.0 s (the tight rules)
W, E, ev, find = T.W, T.E, T.ev, T.find

# v3 put the stamp of "Gone?" 0.4 s late: the take's own onset is the word's start
i = find("Gone? Now")
T.ws[i] = T.words[i]["start"] = T.first_loud(T.block("gone")["start"])

# v3's stamps missed these words by 0.1 to 0.35 s: their real places, read off the takes' spectrogram (seconds after the block starts)
def stamp(block, phrase, spans):
    t0, i0 = T.block(block)["start"], find(phrase)
    for k, (a, b) in enumerate(spans):
        T.ws[i0 + k] = T.words[i0 + k]["start"] = round(t0 + a, 3)
        T.we[i0 + k] = T.words[i0 + k]["end"] = round(t0 + b, 3)


stamp("hook", "on the X", [(0.73, 0.83), (0.84, 0.93), (0.94, 1.44), (1.74, 1.83)])                   # "on the X." and "In"
stamp("stare", "Don't blink", [(0.04, 0.47)])
stamp("sensor", "work like", [(0.68, 0.83), (0.86, 1.01)])
stamp("sensor", "Hold still", [(2.59, 2.77), (2.78, 3.09), (3.10, 3.30), (3.31, 3.76)])
stamp("payoff", "see the blood", [(0.82, 0.99), (1.00, 1.07), (1.08, 1.29)])

i_h2 = find("He never left")
i_still = find("Hold still")
i_why = find("That's why")
CLICK = E("Don't blink", 1) + 0.11          # the switch: the red circle is gone in one frame
COUNT0 = CLICK - 5.0                       # the ring round the X starts here: five seconds

# From 0 to `never` the picture is ONE held view of the X (the illusion breaks if it cuts): the names are its steps.
SHOTS = [
    ("hook", None),        # frame 1: close: he holds his own eyes open at the X, the raccoon on his head has just drawn it
    ("fog", None),         # "In five seconds... he's GONE": the X stays put, the world goes white, he waves with a suitcase, the red circle
    ("stare", None),       # the test: five seconds, nothing on him moves
    ("gone", None),        # CLICK: the red circle is gone, and so (for most people) is he
    ("clear", None),       # "Now LOOK at him": the arrow, then the fog opens
    ("never", None),       # "He never left": same pose, same place, a hat of snow; then the sneeze
    ("eye", None),         # "Your eyes work like": an eye that only follows what moves
    ("sensor", None),      # "motion-sensor lights": match cut to the dome on the hut's ceiling
    ("stall", None),       # "Hold still too long...": the washroom
    ("dark", None),        # CLICK
    ("torch", None),       # "That's why you never see": the raccoon shines a torch into our eye
    ("tree", None),        # "the blood vessels in your eyes": their shadows over the whole view
    ("over", None),        # "spread over everything": the view changes three times, the shadows stay
    ("now", None),         # "right now": over this very Short on a phone... CLICK, gone
    ("blinked", None),     # "You blinked.": both of them, very close
    ("again", None),       # "Start over.": the X again: frame 1
]
L = 0.07
special = {
    "fog": W("In five") - 0.18, "stare": COUNT0, "gone": CLICK, "clear": W("Now LOOK") - 0.06, "never": W("He never left") - 0.12,
    "eye": W("Your eyes work") - L, "sensor": W("motion-sensor") - L, "stall": W("Hold still") - 0.20, "dark": E("too long", 1) + 0.08,
    "torch": W("That's why") - 0.10, "tree": W("the blood") - 0.02, "over": W("spread over") - L, "now": W("right now") - 0.10,
    "blinked": W("You blinked") - 0.08, "again": W("Start over") - 0.10,
}

CHUNKS = [
    "Keep your eyes", "on the X.",
    "In five / seconds...", "he's GONE.",
    "He's not / leaving.", "Your BRAIN", "is / switching", "him off.",
    "Don't... / blink.",
    "Gone?", "Now LOOK / at him.",
    "He never / left.",
    "Your eyes / work like", "motion-sensor / lights.",
    "Hold still / too long...",
    "That's why / you never see", "the blood / vessels", "in your eyes...",
    "spread over / everything,", "right now.",
    "You blinked.", "Start over.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"x": R, "gone": Y, "brain": P["P"], "off": R, "look": Y, "never": Y, "motion-sensor": C, "lights": Y, "still": C, "blood": Y, "vessels": Y,
         "everything": Y, "now": Y, "blinked": R, "don't": R, "five": Y}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings (P[\"P\"], not P)"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}

cues = {
    # the claim: the X never moves from here to `arrow`
    "keep": W("Keep your"), "eyes": W("eyes on"), "x_w": W("the X", 1), "x_end": E("the X", 1),
    "five": W("In five"), "seconds": W("seconds he's"),
    "whiteout": st["fog"] + 0.55,              # the fog has him by `frozen`
    "draw": W("he's GONE") - 0.10,             # the marker starts the red circle round him
    "circle_on": W("he's GONE", 1) + 0.22,     # and closes it
    "gone1": W("he's GONE", 1), "gone1_end": E("he's GONE", 1),
    "frozen": W("he's GONE", 1) + 0.22,        # from here to `clear` nothing on him changes
    "count0": COUNT0, "click": CLICK,
    "notleaving": W("He's not"), "brain": W("Your BRAIN", 1), "switching": W("switching him"), "off": W("him off", 1), "off_end": E("him off", 1),
    "dont": W("Don't blink"), "blink": W("Don't blink", 1), "blink_end": E("Don't blink", 1),
    # the reveal
    "goneq": W("Gone? Now"), "now_w": W("Now LOOK"), "look": W("LOOK at"), "him": W("at him", 1), "him_end": E("at him", 1),
    "arrow": W("LOOK at") - 0.02, "clear": W("LOOK at") + 0.48,
    "he2": T.ws[i_h2], "never": T.ws[i_h2 + 1], "left": T.ws[i_h2 + 2], "left_end": T.we[i_h2 + 2],
    "achoo": T.we[i_h2 + 2] + 0.26,
    # the sensor
    "youreyes": W("Your eyes work"), "work": W("work like"), "motion": W("motion-sensor"), "motion_end": E("motion-sensor"), "lights": W("lights Hold"), "lights_end": E("lights Hold"),
    "hold": T.ws[i_still], "still": T.ws[i_still + 1], "long": W("too long", 1), "long_end": E("too long", 1),
    "dark": st["dark"], "wave": st["dark"] + 0.50,
    # the blood vessels
    "why": T.ws[i_why], "neversee": W("never see"), "blood": W("blood vessels"), "vessels": W("vessels in"), "ineyes": W("in your eyes"), "eyes3": W("your eyes spread", 1), "eyes3_end": E("your eyes spread", 1),
    "spread": W("spread over"), "over": W("over everything"), "every": W("everything right"), "every_end": E("everything right"),
    "view_a": W("over everything") - 0.05, "view_b": W("everything right") + 0.28,
    "right": W("right now"), "now": W("right now", 1), "now_end": E("right now", 1), "click3": E("right now", 1) + 0.10,
    # the button
    "you": W("You blinked"), "blinked": W("You blinked", 1), "blinked_end": E("You blinked", 1), "start": W("Start over"), "over2": W("Start over", 1), "over2_end": E("Start over", 1),
    "stroke1": W("Start over") - 0.02, "stroke2": W("Start over", 1) - 0.02,
}
order = ["keep", "eyes", "x_w", "five", "seconds", "draw", "gone1", "circle_on", "count0", "notleaving", "brain", "switching", "off", "dont", "blink", "click",
         "goneq", "now_w", "arrow", "look", "clear", "him", "he2", "never", "left", "achoo", "youreyes", "work", "motion", "lights", "hold", "still", "long", "dark", "wave",
         "why", "neversee", "blood", "vessels", "ineyes", "eyes3", "spread", "view_a", "over", "every", "view_b", "right", "now", "click3", "you", "blinked", "stroke1", "start", "stroke2", "over2"]
for a, b in zip(order, order[1:]):
    if cues[a] > cues[b] + 1e-6:
        print(f"cue order: {a} {cues[a]:.2f} after {b} {cues[b]:.2f}")

still0 = {k: 0.0 for k in ("hook", "fog", "stare", "gone", "clear")}    # nothing may shake the X or him while the viewer holds his eyes on it
CAMERA = {
    "hand": {**still0, "never": 0.3, "eye": 0.25, "sensor": 0.35, "stall": 0.3, "dark": 0.25, "torch": 0.45, "tree": 0.0, "over": 0.0, "now": 0.0, "blinked": 0.4, "again": 0.0},
    "whip": [[st["sensor"], 1], [st["blinked"], -1]],
    "punch": [[cues["left"] + 0.02, 1.14, cues["achoo"] - 0.05], [cues["blinked"], 1.12, st["again"]]],
    "tilt": [[st["dark"] + 0.45, st["torch"] - 0.30, 3]],
    "hit": [[cues["achoo"] + 0.04, 4]],
    "act": {"brow": [cues["never"]], "noblink": [[0, st["eye"]], [st["blinked"], T.duration]]},
    "mood": [[0, "day"], [st["stall"], "warm"], [st["dark"], "night", 0.04], [st["torch"], "day"], [st["blinked"], "dusk"], [st["again"], "day", 0.3]],
    "fg": {"stall": "bokeh-r", "torch": "bokeh-l"},
    "air": {"hook": {"kind": "snow", "amount": 0.45}, "never": {"kind": "snow", "amount": 0.5}, "eye": {"kind": "sparkle", "amount": 0.4}, "sensor": "dust", "stall": "dust",
            "torch": "dust", "blinked": {"kind": "snow", "amount": 0.5}, "again": {"kind": "snow", "amount": 0.45}},
    "lens": [],
    "flash": [],      # rule 4: a window over the stare would pull the eyes off the X (NOTES.md)
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'the clock: {COUNT0:.2f} -> {CLICK:.2f} s; he is still from {cues["frozen"]:.2f} to {cues["clear"]:.2f} s')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}"')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)') + (f'  BUT "{_spoken[0]}" IS SPOKEN' if _spoken else ''))
