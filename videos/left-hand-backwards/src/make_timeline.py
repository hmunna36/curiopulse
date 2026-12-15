"""Edit timeline for the Does Your Left Hand Write BACKWARDS? ✍️ Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.

The story: at the dusk camp (two-beats' picnic table) we look through his eyes at his two hands up in the air, a glowing
light cap on each pointer finger. Both fingers draw a b in the air: the right one's trail is a b (cyan), the left one's a d
(orange). A firefly hovers between his hands (the running device: it watches, does a double take at the d). "It's not
broken... it's a MIRROR": a glowing mirror line drops between his hands (ting). "Your brain sends both hands ONE move": one
glowing move-card drops from above (from his head), splits in two at the mirror line, and the left copy flips; both
fingers draw it again: b and d. "But your left hand is FLIPPED": a ghost of his right hand slides across the line and
flips onto his left. "Now make two real b's": the right draws a b, the left wobbles, stalls and kinks (b b?). "Jammed?":
his face, straining; the firefly tries two trails at once, ties itself in a knot and drops, dizzy (device beat 2). "Your
brain HATES breaking the mirror": the mirror line CRACKS. "Leonardo da Vinci, a lefty, wrote whole notebooks...": a
notebook page floats up: a flying-machine sketch and lines of mirror script that write themselves right to left. Silence.
"BACKWARDS.": the stamp lands mirror-written, then flips. "Your left hand? Secretly Leonardo.": his left pointer finger
gets a tiny beret and a white beard; the firefly lands beside it in a beret of its own and bows (beat 3). The last half
second is frame 1 again (the hook's state at negative time): the Short loops.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # the tight rules (5 Nov 2026): nothing after the last line, the loop within 1.0 s
DUR = T.duration
W, E, ev, find = T.W, T.E, T.ev, T.find


def setw(i, a, b):
    """move one word's window onto the take's own speech (v3 aligned it early: qc_audio read silence in it)"""
    T.ws[i] = T.words[i]["start"] = round(a, 3)
    T.we[i] = T.words[i]["end"] = round(b, 3)


_i = find("It's not")                              # one burst at 5.37-5.52 carries "It's not" (the alignment put It's at 5.15)
setw(_i, 5.33, 5.44); setw(_i + 1, 5.44, 5.56)
_i = find("Your left hand", find("BACKWARDS"))     # the button's "Your" starts at 24.93 (first_loud), merged with "left"
setw(_i, 24.93, 25.06)

i_back = find("BACKWARDS")
i_btn = find("Your left hand", i_back)            # the button's "Your left hand" (not "but your left hand")
i_leo2 = find("Leonardo", i_btn)                  # the button's "Leonardo" (the fact has the first)

SHOTS = [
    ("hook", None),                  # C, his eyes: two hands up, pointer fingers drawing in the air (frame 0: mid-stroke)
    ("hookb", "with BOTH"),          # M, higher: the two letters glow finished: d (left, orange) and b (right, cyan)
    ("answer", "Left one"),          # X on the left letter: the d ringed (d?!), the firefly's double take
    ("broken", "It's not"),          # M front, across the table: he eyes his left hand and shakes it
    ("mirror", "it's a MIRROR"),     # M his eyes: a glowing mirror line drops between his hands (punch, ting)
    ("onemove", "Your brain sends"), # whip, high: one move-card drops from above, splits in two, the left copy flips
    ("onemoveb", "ONE move"),        # C: both copies land on the fingertips; both fingers draw it again: d and b
    ("flipped", "but your left"),    # M his eyes: a ghost of his right hand slides over the line and flips onto his left
    ("retest", "Now make"),          # C his eyes, from lower: two real b's: the right is fine, the left wobbles and stalls
    ("jammed", "Jammed"),            # X front: his straining face; the firefly knots its own trail and drops, dizzy
    ("hates", None),                 # M his eyes: the mirror line glows red as the left finger pushes against it
    ("hatesb", None),                # C: on "breaking" the mirror line CRACKS (shards; the biggest hit so far)
    ("leo", "Leonardo da"),          # whip, M front: a notebook page floats up over the table; LEONARDO DA VINCI
    ("leob", "a lefty"),             # C the page (the held shot): LEFTY; mirror script writes itself right to left; silence
    ("back", "BACKWARDS"),           # punch: the stamp BACKWARDS lands mirror-written, then flips (the biggest hit)
    ("button", None),                # whip, M front: he lifts his left hand and looks at it
    ("buttonb", None),               # X his left pointer finger: a tiny beret and a white beard; the firefly bows
    ("loop", None),                  # frame 1 again (the hook's state at negative time): the Short loops
]
special = {
    "hates": W("Your brain", 0, find("Jammed")) - 0.12,
    "hatesb": E("HATES") + 0.02,                    # the cut after HATES (its caption chunk must end before it)
    "button": T.ws[i_btn] - 0.12,
    "buttonb": T.ws[i_btn + 3] - 0.12,              # "Secretly"
    "loop": T.we[i_leo2] + 0.04,
}

CHUNKS = [
    "Draw a b / in the air...",
    "with BOTH pointer fingers.",
    "Left one / made a d?",
    "It's not broken...",
    "it's a MIRROR.",
    "Your brain sends / both hands",
    "ONE move,",
    "but your left hand",
    "is FLIPPED.",
    "Now make two / real b's.",
    "Jammed?",
    "Your brain HATES",
    "breaking the mirror.",
    "Leonardo da Vinci,",
    "a lefty,",
    "wrote whole notebooks...",
    "BACKWARDS.",
    "Your left hand?",
    "Secretly Leonardo.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"b": C, "both": Y, "pointer": Y, "fingers": Y, "left": O, "d": O, "broken": R, "mirror": Y, "brain": V,
         "move": Y, "flipped": O, "real": C, "b's": C, "jammed": R, "hates": R, "breaking": R,
         "leonardo": Y, "da": Y, "vinci": Y, "lefty": O, "notebooks": V, "backwards": R, "secretly": V}
# the letters stay lowercase on screen (the captions are capitals, and a capital B and D are not mirror images)
DISPLAY = {"draw a b": ["DRAW", "A", "b"], "made a d": ["MADE", "A", "d"], "real b's": ["REAL", "b's"]}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values())

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}
en = {s_["id"]: s_["end"] for s_ in shots}

cues = {
    "draw": W("Draw"), "b": W("b in"), "air": W("air..."), "air_end": E("air..."), "with": W("with"), "both": W("BOTH"),
    "pointer": W("pointer"), "fingers": W("fingers."), "fingers_end": E("fingers."),
    "left": W("Left one"), "made": W("made"), "d": W("d?"), "d_end": E("d?"),
    "its": W("It's not"), "not": W("not"), "broken": W("broken..."), "broken_end": E("broken..."),
    "its2": W("it's a"), "mirror": W("MIRROR."), "mirror_end": E("MIRROR."),
    "your": W("Your brain"), "brain": W("brain"), "sends": W("sends"), "both2": W("both hands"), "hands": W("hands"),
    "one": W("ONE move"), "move": W("move,"), "move_end": E("move,"),
    "but": W("but"), "left2": W("left hand", 0, find("but")), "hand2": W("hand is"), "is": W("is FLIPPED"),
    "flipped": W("FLIPPED."), "flipped_end": E("FLIPPED."),
    "now": W("Now"), "make": W("make"), "two": W("two real"), "real": W("real"), "bs": W("b's."), "bs_end": E("b's."),
    "jammed": W("Jammed?"), "jammed_end": E("Jammed?"),
    "your3": W("Your brain", 0, find("Jammed")), "hates": W("HATES"), "hates_end": E("HATES"),
    "breaking": W("breaking"), "mirror2": W("mirror.", 0, find("breaking")), "mirror2_end": E("mirror.", 0, find("breaking")),
    "leo": W("Leonardo"), "vinci": W("Vinci,"), "vinci_end": E("Vinci,"), "lefty": W("lefty,"), "lefty_end": E("lefty,"),
    "wrote": W("wrote"), "whole": W("whole"), "notebooks": W("notebooks..."), "notebooks_end": E("notebooks..."),
    "back": T.ws[i_back], "back_end": T.we[i_back],
    "your4": T.ws[i_btn], "left4": T.ws[i_btn + 1], "hand4": T.ws[i_btn + 2], "hand4_end": T.we[i_btn + 2],
    "secretly": T.ws[i_btn + 3], "leo2": T.ws[i_leo2], "leo2_end": T.we[i_leo2],
    "end": DUR,
}
c = cues
assert c["leo2"] > c["secretly"] > c["back"] > c["leo"], "the button's cues are out of order"
assert c["hates"] > c["your3"] > c["jammed"], "the second 'Your brain' is wrong"

# ---- the strokes: each draws one letter with one fingertip from t0 to t1 (scenes.js follows the path; the trail is the
# path so far, glowing, fading out `fade` s after t1). kind: 'b' (the bowl away from the middle for his right hand),
# 'd' (the left hand's natural mirror: the bowl away from the middle on its side), 'try' (the left hand forcing a real b:
# the bowl toward the middle, slow, with a stall and a kink). The loop: the hook's strokes start before 0, so frame 0 is
# mid-stroke, and the loop shot shows the same moment at negative time.
D0, D1 = -0.62, 1.52                                  # the hook's draw (frame 0 is about 30 % in)
strokes = [
    {"hand": "R", "kind": "b", "t0": D0, "t1": D1, "fade": 6.3, "id": "s1R"},
    {"hand": "L", "kind": "d", "t0": D0 + 0.02, "t1": D1 + 0.04, "fade": 6.26, "id": "s1L"},
    # the move-card's copies land on the fingertips and the fingers draw it again (both hands, the same move)
    {"hand": "R", "kind": "b", "t0": c["one"] - 0.02, "t1": c["one"] + 1.15, "fade": 2.3, "id": "s2R"},
    {"hand": "L", "kind": "d", "t0": c["one"], "t1": c["one"] + 1.17, "fade": 2.28, "id": "s2L"},
    # two real b's: the right is fine; the left is slow, stalls at the turn and kinks back
    {"hand": "R", "kind": "b", "t0": c["make"] - 0.05, "t1": c["bs"] + 0.15, "fade": 4.6, "id": "s3R"},
    {"hand": "L", "kind": "try", "t0": c["make"], "t1": c["jammed_end"] + 0.9, "fade": 2.0, "id": "s3L"},
]
cues["strokes"] = strokes
cues["trail_off"] = st["broken"] - 0.02           # the hook's letters fade once we cut to the front (they would read mirrored)

# ---- the other beats
cues["tag_dare"] = 0.0                            # DRAW A b (frame 0 and the loop)
cues["result"] = D1 + 0.05                        # the two letters finished: the glow flares
cues["double_take"] = c["d"] - 0.1                # the firefly's double take at the d (device beat 1: set up)
cues["ring_d"] = c["d"] - 0.04                    # the d ringed: d?!
cues["shake"] = c["broken"] + 0.05                # he shakes his left hand ("broken?")
cues["line_in"] = c["its2"] + 0.1                 # the mirror line drops ...
cues["line_land"] = c["mirror"] + 0.03            # ... and lands with a ting on "MIRROR" (the answer's punch)
cues["card_in"] = c["your"] + 0.12                # the move-card drops from above (from his head)
cues["card_split"] = c["both2"] - 0.05            # it splits in two at the mirror line
cues["card_flip"] = c["both2"] + 0.12             # the left copy flips over as it crosses the line
cues["card_land"] = c["one"] - 0.08               # both copies land on the fingertips (then the fingers draw: strokes s2)
cues["ghost_in"] = c["but"] + 0.05                # the ghost of his right hand lifts off it ...
cues["ghost_cross"] = c["hand2"]                  # ... slides over the mirror line ...
cues["ghost_flip"] = c["flipped"] - 0.12          # ... and flips onto his left hand on "FLIPPED" (the punch)
cues["ghost_off"] = st["retest"] - 0.05
cues["stall"] = c["real"] + 0.12                  # the left fingertip stalls at the turn of the real b
cues["strain"] = c["jammed"] - 0.08               # his straining face (sweat)
cues["knot"] = c["jammed"] + 0.05                 # the firefly tries two trails, knots itself, drops (beat 2)
cues["push"] = c["your3"] + 0.1                   # the left finger pushes on the mirror line: it glows red
cues["crack"] = c["breaking"] + 0.06              # CRACK (the line shatters)
cues["page_in"] = c["leo"] + 0.05                 # the notebook page floats up
cues["lefty_tag"] = c["lefty"] - 0.05             # LEFTY
cues["script_on"] = c["wrote"] - 0.1              # the mirror script writes itself, right to left
cues["hush"] = c["notebooks_end"] + 0.02          # full silence before the sting
cues["sting"] = c["back"] + 0.02                  # BACKWARDS lands mirror-written (the biggest hit, hitstop) ...
cues["unflip"] = c["back_end"] + 0.06             # ... then flips to read right
cues["lift_left"] = c["your4"] + 0.08             # he lifts his left hand and looks at it
cues["beret"] = c["leo2"] - 0.06                  # the beret and the beard pop onto his left pointer finger
cues["ffbow"] = c["leo2"] + 0.25                  # the firefly lands beside it in a beret and bows (beat 3: reversed)
cues["loop"] = st["loop"]

# the flash-forward: taken out (16 Dec 2026, rule 4's two tries): the BACKWARDS stamp read as a tiny circle of mirrored
# text, the CRACK as "a circle that says CRACK!, I can't tell what cracked" (a fresh silent reader, both times)

# ---- the camera and the light (the cinema kit; reference/visual.md "Camera and light craft")
CAMERA = {
    "hand": {"hook": 0.25, "hookb": 0.28, "answer": 0.3, "broken": 0.3, "mirror": 0.25, "onemove": 0.3, "onemoveb": 0.28,
             "flipped": 0.28, "retest": 0.35, "jammed": 0.45, "hates": 0.35, "hatesb": 0.4, "leo": 0.3, "leob": 0.22,
             "back": 0.3, "button": 0.3, "buttonb": 0.28, "loop": 0.25},
    "whip": [[st["onemove"], 1], [st["leo"], -1], [st["button"], 1]],
    "punch": [[c["mirror"] - 0.02, 1.14, en["mirror"] - 0.05], [c["flipped"] - 0.02, 1.12, en["flipped"] - 0.05],
              [c["back"] - 0.02, 1.15, en["back"] - 0.05]],
    "hit": [[cues["line_land"], 3], [cues["crack"], 3], [cues["sting"], 4]],
    "act": {"brow": [c["d"], c["jammed"], c["your4"]]},
    "mood": [[0, "dusk"], [c["your3"] - 0.1, "storm"], [st["leo"], "warm"], [st["button"], "dusk"]],
    "fg": {"broken": "branch-tl", "onemove": "branch-tr", "jammed": "branch-tl", "leo": "branch-tr", "button": "branch-tl"},
    "air": {"hook": {"kind": "embers", "amount": 0.45}, "hookb": "embers", "answer": "embers", "broken": "embers",
            "mirror": "sparkle", "onemove": "sparkle", "onemoveb": "sparkle", "flipped": "sparkle", "retest": "embers",
            "jammed": "embers", "hates": "embers", "hatesb": "embers", "leo": "embers", "leob": "embers", "back": "sparkle",
            "button": "embers", "buttonb": "sparkle", "loop": {"kind": "embers", "amount": 0.45}},
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
for s_ in shots:
    print(f'  {s_["id"]:9s} {s_["start"]:6.2f} -> {s_["end"]:6.2f}  ({s_["end"] - s_["start"]:.2f} s)')
