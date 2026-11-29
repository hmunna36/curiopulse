"""Edit timeline for the "Can You Smile With Just ONE Side?" Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
A FACE test, opening arm CONTROL (the usual opening of story.md §2: him doing the test, close, with the command line).
The place: a Wild West photographer's studio (os_world.js); the bulldog photographer (elvis-lip's dog in a flat cap) takes his
WANTED poster photos with a flash pan. The running device: the posters, each stamped TOO NICE. The mechanism: his cheeks
turn to glass, one red smile string from each mouth corner, up to ONE puppet bar a tiny brain holds on his hat; then the gold
JOKE bar (the other wiring). Sides: he smiles with his LEFT side (screen-right, smL); his RIGHT corner (screen-left, smR) is
the one that should stay still and keeps joining in.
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
    ("hook", None),           # CU, front, eye level: his face, the left corner already up in a smirk, the right straining flat
    ("keep", "Keep"),         # ECU, low, the mouth: the right corner (screen-left) twitching up however hard he holds it
    ("joined", "Other"),      # MCU, high: it slides all the way up; the flash-forward window beside his hat
    ("face", None),           # CU, low, 3/4: "Your face hates": the corner hops even higher; he squints down at his own mouth
    ("alone", None),          # CU, 3/4 (his right side to us): "smiling... ALONE.": both corners up; FOOMP (photo 1)
    ("poster", "Again,"),     # MS, the backdrop's corner: poster 1 slapped on, TOO NICE; him at the edge trying again, slowly
    ("strings", "Each"),      # CU, front: his cheeks turn to glass, one red smile string from each corner
    ("bar", "but your brain"),# MCU, low: the strings run up to ONE puppet bar a tiny brain holds on his hat; cut_both: CU
    ("real", "A REAL"),       # MS, low: the gold JOKE bar drops in above; cut_wiring: MCU on the two bars and their labels
    ("strokes", "After"),     # ECU, his right cheek (screen-left): that string comes loose and hangs slack, grey
    ("asked", None),          # MCU two-shot, the held shot: SMILE! (only one side lifts), then the joke glasses
    ("grin", None),           # CU, front: the gold bar yanks both strings: the biggest real grin; FOOMP (photo 3)
    ("button", "Now try"),    # WIDE: the third poster slapped on, TOO NICE three times; him still giggling
    ("loop", None),           # CU, front (frame 0's framing): he bites the laugh back into the one-sided smirk = frame 0
]
special = {
    "face": T.W("Your face") - 0.06,
    "alone": T.W("smiling") - 0.06,
    "asked": T.W("won't") - 0.06,
    "grin": T.W("and BOTH") - 0.06,
    "loop": T.W("without") - 0.06,
}

CHUNKS = [
    "Smile with just / your LEFT side.",
    "Keep the right / side still.",
    "Other side / joined in?",
    "Your face / hates",
    "smiling...",
    "ALONE.",
    "Again, / slowly.",
    "Each corner / has its own",
    "string...",
    "but your / brain pulls",
    "BOTH.",
    "A REAL / smile?",
    "Different / wiring.",
    "After some / strokes,",
    "one side",
    "won't smile / when asked...",
    "but crack / a joke...",
    "and BOTH / sides",
    "grin.",
    "Now try it...",
    "without / laughing.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"left": Y, "right": C, "still": C, "joined": R, "alone": R, "slowly": C, "corner": O, "string": R, "brain": V,
         "both": Y, "real": G, "wiring": Y, "won't": R, "joke": G, "grin": Y, "laughing": Y}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)

W, E, ev, find = T.W, T.E, T.ev, T.find
_st = {s_["id"]: s_["start"] for s_ in shots}
_en = {s_["id"]: s_["end"] for s_ in shots}
i_both2 = find("BOTH sides")
cues = {
    "smile": W("Smile"), "just": W("just"), "left": W("LEFT"), "side1_end": E("side."),
    "keep": W("Keep"), "right": W("right"), "still": W("still."), "still_end": E("still."),
    "other": W("Other"), "joined": W("joined"), "in_end": E("in?"),
    "your_face": W("Your face"), "face": W("face"), "hates": W("hates"), "smiling": W("smiling"), "smiling_end": E("smiling"),
    "alone": W("ALONE"), "alone_end": E("ALONE"),
    "again": W("Again,"), "slowly": W("slowly"), "slowly_end": E("slowly"),
    "each": W("Each"), "corner": W("corner"), "own": W("own"), "string": W("string"), "string_end": E("string"),
    "but1": W("but your brain"), "brain": W("brain"), "pulls": W("pulls"), "both1": W("BOTH."), "both1_end": E("BOTH."),
    "real_a": W("A REAL"), "real": W("REAL"), "smile2": W("smile?"), "different": W("Different"), "wiring": W("wiring"), "wiring_end": E("wiring"),
    "after": W("After"), "strokes": W("strokes"), "one": W("one side"), "wont": W("won't"), "smile3": W("smile when"),
    "asked": W("asked"), "asked_end": E("asked"),
    "but2": W("but crack"), "crack": W("crack"), "joke": W("joke"), "joke_end": E("joke"),
    "and2": W("and BOTH"), "both2": W("BOTH", 0, i_both2), "sides": W("sides"), "grin": W("grin."), "grin_end": E("grin."),
    "now": W("Now try"), "try": W("try it"), "it_end": E("try it", 1), "without": W("without"), "laughing": W("laughing"),
}
cues["last_end"] = T.words[-1]["end"]
cues["creep"] = cues["just"] + 0.05             # frame 0's smirk: his right corner starts creeping up by itself (by 3 s)
cues["fight"] = cues["keep"] + 0.04             # he forces it back down on "Keep"...
cues["twitch"] = cues["still"] + 0.08           # ...and it twitches straight back up on "still."
cues["peek"] = cues["joined"] + 0.1             # the bulldog peeks out from the camera hood, one brow up
cues["flash1"] = cues["alone_end"] + 0.04       # FOOMP: the flash pan goes off just after "ALONE." (the answer's sting)
cues["give_up"] = cues["alone"] + 0.02          # on "ALONE." the right corner hops up all the way: a full cheesy smile
cues["pin1"] = cues["again"] + 0.02             # poster 1 slaps onto the backdrop's frame...
cues["stamp1"] = cues["slowly"] + 0.04          # ...and the TOO NICE stamp lands on it
cues["redo"] = cues["slowly"] + 0.1             # he tries again, slowly
cues["glass"] = cues["each"] - 0.05             # his cheeks turn to glass
cues["strL"] = cues["corner"]                   # the left string lights up, then the right one
cues["strR"] = cues["own"]
cues["tug"] = cues["string"] + 0.05             # the left string tugs, the corner rises
cues["cut_both"] = cues["both1"] - 0.06         # inside the bar shot: snap in close as BOTH corners pop
cues["lift"] = cues["pulls"]                    # the brain tilts the bar to lift the left end... and the whole bar rises
cues["pop"] = cues["both1"] + 0.02              # BOTH: the right string lifts too, both corners up
cues["flash2"] = cues["both1"] + 0.14           # FOOMP 2 (off screen: its white light) on "BOTH.", and poster 2 slides into the corner
cues["gold_in"] = cues["real"] - 0.05           # the gold JOKE bar drops in on "REAL"
cues["cut_wiring"] = cues["different"] - 0.06   # inside the real shot: MCU on the two bars
cues["labels"] = cues["different"] + 0.05       # ON PURPOSE / JOKE
cues["goldk"] = cues["wiring"]                  # the gold strings run down beside the red ones
cues["loose"] = cues["strokes"] + 0.1           # the blue bar's screen-left string comes loose: spark, slack, grey
cues["sign_in"] = cues["smile3"] - 0.1          # the bulldog's SMILE! paddle pops up beside him...
cues["try_lift"] = cues["smile3"] + 0.05        # ...the brain lifts: only his left corner goes up
cues["groucho"] = cues["crack"] + 0.02          # the bulldog swaps the sign for joke glasses...
cues["waggle"] = cues["joke"] + 0.05            # ...and waggles the brows
cues["yank"] = cues["both2"] + 0.0              # the gold bar YANKS both strings: the full grin (the biggest hit)
cues["ting"] = cues["grin"] + 0.04             # on "grin.": a sparkle pings off his teeth
cues["flash3"] = cues["grin_end"] + 0.04        # FOOMP 3
cues["pin3"] = _st["button"] + 0.1              # poster 3 slaps on...
cues["stamp3a"] = cues["try"] - 0.02            # ...TOO NICE, TOO NICE, TOO NICE
cues["stamp3b"] = cues["try"] + 0.22
cues["stamp3c"] = cues["it_end"] + 0.05
cues["bite"] = cues["without"] + 0.02           # he bites the laugh back...
cues["settle"] = cues["laughing"] + 0.05        # ...and settles into frame 0's smirk
cues["hop"] = cues["hates"] + 0.02              # "hates": the joined corner hops even higher, he squints down at it
cues["ff"] = cues["in_end"] - 0.40              # the flash-forward: the full grin, in a window, over "in?" and the pause after it
assert cues["ff"] + 0.55 <= _en["joined"] - 0.02, "the flash-forward runs over the cut"
assert _st["bar"] < cues["cut_both"] < _en["bar"] - 0.5 and _st["real"] < cues["cut_wiring"] < _en["real"] - 0.5
assert cues["flash1"] < _en["alone"] - 0.15 and cues["flash2"] < _en["bar"] - 0.1 and cues["flash3"] < _en["grin"] - 0.2
assert cues["settle"] < T.duration - 0.35

# ---- the camera and the light (the cinema kit; reference/visual.md "Camera and light craft")
CAMERA = {
    "hand": {"hook": 0.25, "keep": 0.3, "joined": 0.3, "face": 0.3, "alone": 0.3, "poster": 0.3, "strings": 0.22, "bar": 0.3, "real": 0.3,
             "strokes": 0.3, "asked": 0.25, "grin": 0.35, "button": 0.3, "loop": 0.25},
    "whip": [[_st["poster"], 1], [_st["real"], -1], [_st["button"], 1]],
    "punch": [[cues["alone"] - 0.02, 1.2, _en["alone"] - 0.05], [cues["yank"] + 0.02, 1.18, _en["grin"] - 0.05]],
    "tilt": [[cues["still"] - 0.05, _en["keep"] - 0.05, 2.5], [cues["smile3"] - 0.05, cues["crack"] - 0.1, -3.0]],
    "hit": [[cues["flash1"] + 0.04, 4], [cues["yank"] + 0.04, 4]],
    "act": {"brow": [cues["joined"] + 0.05, cues["each"] + 0.1, cues["asked"] + 0.1]},
    "mood": [[0, "warm"], [cues["each"] - 0.15, "spot"], [cues["after"] - 0.2, "cold"], [cues["crack"] - 0.05, "warm"]],
    "fg": {"joined": "bokeh-r", "alone": "bokeh-l", "poster": "post-r", "real": "bokeh-r", "strokes": "bokeh-l",
           "asked": "bokeh-r", "button": "post-l"},
    "air": {"hook": {"kind": "dust", "amount": 0.35}, "keep": {"kind": "dust", "amount": 0.3}, "joined": "dust", "face": {"kind": "dust", "amount": 0.3}, "alone": "dust",
            "poster": "dust", "strings": {"kind": "sparkle", "amount": 0.3}, "bar": {"kind": "sparkle", "amount": 0.3},
            "real": {"kind": "sparkle", "amount": 0.35}, "asked": {"kind": "dust", "amount": 0.3}, "grin": {"kind": "sparkle", "amount": 0.4},
            "button": "dust", "loop": {"kind": "dust", "amount": 0.35}},
    "lens": [],
    # the flash-forward: in the pause after "joined in?", the full grin (the gold bar's yank) in a window right of his chair
    "flash": [[cues["ff"], 0.53, cues["yank"] + 0.45, {"win": [858, 1000, 120], "zoom": 1.2, "at": [540, 1150]}]],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
