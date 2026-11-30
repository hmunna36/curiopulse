"""Edit timeline for the "Can You Flare Just ONE Nostril?" Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
A FACE test, opening arm DEMO (story.md §2, "The opening test of 17 Nov 2026"): frame 0 is his face alone, close, one nostril
ringed, the dare on screen (FLARE JUST ONE) and spoken from 0.2 s.
The place: Sniff School, a sniffer dogs' training yard (on_world.js). The mechanism on his own nose (on_face.js): two tiny
doormen hold his nostrils open, and they share ONE brass bell, which rings just before each breath. The running device: the
bloodhound instructor, who flares one nostril with ease (set up), plays his two bells (escalate), and at the vet's smell can
only do the right one, in a cone (reverse). Sides: s = +1 is his LEFT side (screen-right); the hound's RIGHT nostril is screen-left.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # the tight rules (5 Nov 2026): 25-30 s, nothing after the last line

SHOTS = [
    ("hook", None),           # CU, front: DEMO: his face alone, one nostril ringed, FLARE JUST ONE; both pop
    ("yard", None),           # MS two-shot, eye: Sniff School opens up: his nostrils flap like barn doors; the hound flares ONE
    ("both", "Both"),         # ECU, low, the nose: both wide open
    ("nothing", "Or nothing"),# CU, 3/4: nothing moves but his eyebrows; the flash-forward window
    ("answer", "They take"),  # MCU, high: "They take orders from your": he looks down his nose, the camera pushes in
    ("breath", None),         # CU, low: BREATHING: two tiny doormen fling both nostrils open and salute (hitstop, punch)
    ("doors", "Each"),        # ECU, left doorman tips his hat; cut_right: the right one
    ("bell", "but they"),     # CU, high: they look up; cut_one: MCU, the bell drops on the bridge of his nose; DING
    ("touch", "Touch"),       # MCU, low: his fingertips come in on both sides, the doormen lean away
    ("sniff", None),          # ECU: SNIFF! DING: both nostrils, both fingertips, both doormen jump
    ("feel", "Feel"),         # CU, 3/4: the second sniff: both jump again, his eyes go wide
    ("rings", "It rings"),    # CU, front: the bell, the doors swing open, 0.1 s
    ("air", None),            # ECU, low: the air's guests rush in through both open doors
    ("dogs", "Dogs"),         # CU: the hound and his TWO bells
    ("study", "In one"),      # MS: the swab and the lemon come in; ONE STUDY: 30 DOGS
    ("newsmell", "new smells"),# CU, 3/4: the scent goes to his right nostril: DING (R)
    ("later", None),          # CU, the other side: later (a smell he knows): his LEFT nostril, dong (L)
    ("vet", "The vet"),       # MS two-shot, low (the held shot): the VET badge over him; his eyes, his ears, the right nostril swells
    ("right", None),          # ECU: the right nostril, giant (hitstop, punch; the biggest hit)
    ("button", "Your turn"),  # MS, high: the hound in the cone; he turns to us
    ("loop", "Pick"),         # CU, front (frame 0's framing)
]
i_right2 = T.find("ALWAYS right")
special = {
    "yard": T.W("your nostrils") - 0.07,
    "breath": T.W("BREATHING") - 0.07,
    "sniff": T.W("SNIFF") - 0.06,
    "air": T.W("you breathe") - 0.06,
    "later": T.E("went right", 1) + 0.09,
    "right": T.W("ALWAYS right", 1, i_right2) - 0.07,
}

CHUNKS = [
    "Flare just / one of",
    "your / nostrils.",
    "Both went?",
    "Or nothing?",
    "They take / orders",
    "from your",
    "BREATHING!",
    "Each has / its own",
    "doorman...",
    "but they / share",
    "ONE bell.",
    "Touch / both sides",
    "and",
    "SNIFF!",
    "Feel both / jump?",
    "It rings",
    "just BEFORE",
    "you / breathe in.",
    "Dogs?",
    "Two bells.",
    "In one / study,",
    "new smells",
    "went right.",
    "The vet?",
    "ALWAYS...",
    "right!",
    "Your turn.",
    "Pick a side.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"one": Y, "both": R, "nothing": C, "breathing": Y, "doorman": O, "bell": Y, "sniff": Y, "jump": R, "before": Y,
         "breathe": S, "two": Y, "new": G, "right": Y, "vet": R, "always": O, "pick": Y}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)

W, E, ev, find = T.W, T.E, T.ev, T.find
_st = {s_["id"]: s_["start"] for s_ in shots}
_en = {s_["id"]: s_["end"] for s_ in shots}
cues = {
    "flare": W("Flare"), "just": W("just"), "one": W("one of"), "one_end": E("one of"), "nostrils": W("nostrils"), "nostrils_end": E("nostrils."),
    "both": W("Both went"), "went": W("went"), "went_end": E("went"), "or": W("Or nothing"), "nothing": W("nothing"), "nothing_end": E("nothing"),
    "they": W("They take"), "orders": W("orders"), "orders_end": E("orders"), "from": W("from your"), "breathing": W("BREATHING"), "breathing_end": E("BREATHING"),
    "each": W("Each"), "its": W("its"), "own": W("own"), "doorman": W("doorman"), "doorman_end": E("doorman"),
    "but": W("but they"), "share": W("share"), "share_end": E("share"), "one2": W("ONE bell"), "bell": W("ONE bell", 1), "bell_end": E("ONE bell", 1),
    "touch": W("Touch"), "sides": W("sides"), "sides_end": E("sides"), "and": W("and SNIFF"), "sniff": W("SNIFF"), "sniff_end": E("SNIFF"),
    "feel": W("Feel"), "jump": W("jump"), "jump_end": E("jump"),
    "it": W("It rings"), "rings": W("rings"), "rings_end": E("rings"), "just2": W("just BEFORE"), "before": W("BEFORE"), "before_end": E("BEFORE"),
    "you": W("you breathe"), "breathe": W("breathe"), "in": W("breathe in", 1), "in_end": E("breathe in", 1),
    "dogs": W("Dogs"), "dogs_end": E("Dogs"), "two": W("Two bells"), "bells": W("bells"), "bells_end": E("bells"),
    "in_one": W("In one"), "study": W("study"), "study_end": E("study"), "new": W("new smells"), "smells": W("smells"), "went2": W("went right"),
    "right1": W("went right", 1), "right1_end": E("went right", 1),
    "the_vet": W("The vet"), "vet": W("vet?"), "vet_end": E("vet?"), "always": W("ALWAYS"), "always_end": E("ALWAYS"),
    "right2": W("ALWAYS right", 1, i_right2), "right2_end": E("ALWAYS right", 1, i_right2),
    "your": W("Your turn"), "turn": W("turn"), "turn_end": E("turn"), "pick": W("Pick"), "side": W("side"),
}
cues["last_end"] = T.words[-1]["end"]
# the hook (DEMO): he holds the start pose, strains on "just", and BOTH pop on "one"
cues["strain0"] = 0.56
cues["pop0"] = cues["one"] + 0.06
cues["flap1"] = _st["yard"] + 0.20              # the yard opens: fwup...
cues["flap2"] = _st["yard"] + 0.72              # ...fwup
cues["cut_peek"] = cues["nostrils_end"] - 0.02   # cut inside the yard: the hound, close
cues["hound1"] = cues["nostrils_end"] + 0.10    # the hound flares just one, smugly
cues["pop1"] = cues["went"] + 0.02              # "Both went?": wide open in the macro
cues["fall"] = cues["nothing"] - 0.12           # "Or nothing?": the nose goes flat on "nothing"...
cues["brow1"] = cues["nothing"] + 0.10          # ...only his eyebrows jump
cues["brow2"] = cues["nothing"] + 0.36
cues["ff"] = cues["nothing_end"] - 0.15         # the flash-forward: over the pause after "nothing?"
cues["down"] = cues["orders"]                   # he looks down his nose
cues["gasp"] = cues["breathing"] - 0.02         # the breath in...
cues["open1"] = cues["breathing"] + 0.10        # ...and the doormen fling both open (the answer's sting)
cues["tipL"] = cues["each"] + 0.16              # screen-left doorman tips his hat
cues["cut_right"] = cues["own"] - 0.06          # cut: the screen-right one
cues["tipR"] = cues["own"] + 0.14
cues["close1"] = cues["but"] - 0.02             # the doors swing shut, they look up
cues["cut_one"] = cues["one2"] - 0.06           # MCU: the bell
cues["bell_in"] = cues["one2"] - 0.03           # ...drops onto the bridge of his nose
cues["ding1"] = cues["bell"] + 0.30             # DING: both heave (the word's tail is over)
cues["cut_ding"] = cues["ding1"] - 0.03         # cut: both doors, close
cues["shut2"] = cues["ding1"] + 0.42
cues["fing"] = _st["touch"] - 0.14              # the fingertips come in (already rising at the cut)...
cues["press"] = cues["sides"] + 0.05            # ...and touch
cues["ding2"] = cues["sniff"] + 0.05            # SNIFF! DING
cues["ding3"] = cues["jump"] - 0.02             # the second sniff
cues["fing_out"] = _en["feel"] - 0.30
cues["ding4"] = cues["rings_end"] + 0.01        # the bell rings (in the pause after "rings")...
cues["open4"] = cues["ding4"] + 0.05            # ...the doors open...
cues["tenth"] = cues["ding4"] + 0.12            # ...0.1 s...
cues["slam4"] = cues["before"] - 0.12           # EARLY (landed as the word starts)
cues["rush"] = cues["you"] + 0.02               # ...and only then the air comes in
cues["bells_in"] = cues["dogs"] + 0.04          # the two bells drop in on "Dogs?"...
cues["dingR"] = cues["dogs_end"] + 0.01         # ...and ring in the pause: ding...
cues["dingL"] = cues["dogs_end"] + 0.16         # ...dong
cues["swab"] = cues["in_one"] - 0.02            # the swab comes in
cues["scent"] = cues["smells"] - 0.05
cues["dingR2"] = cues["right1"] + 0.05          # "right.": his right nostril opens...
cues["ringR2"] = cues["right1_end"] - 0.04      # ...and its bell rings, in the pause
cues["dongL2"] = cues["right1_end"] + 0.24      # later (a smell it knows): the left one, dong
cues["badge"] = cues["vet"] - 0.03              # the VET badge
cues["freeze"] = cues["vet"] + 0.16             # his eyes widen
cues["swell"] = cues["always"]                  # "ALWAYS...": the right nostril swells
cues["boom"] = cues["right2"] + 0.02            # "right!"
cues["cone"] = _st["button"] + 0.04             # the cone drops on
cues["turnhead"] = cues["turn"] - 0.05
cues["settle"] = _st["loop"] + 0.10
assert cues["pop0"] < _st["yard"] - 0.25 and cues["hound1"] + 0.5 < _en["yard"], "the hook's beats run over their cuts"
assert cues["ff"] + 0.5 <= _en["nothing"] - 0.02, "the flash-forward runs over the cut"
assert _st["breath"] < cues["open1"] < _en["breath"] - 0.5 and _st["doors"] < cues["cut_right"] < _en["doors"] - 0.5
assert _st["bell"] < cues["cut_one"] < _en["bell"] - 0.8 and _st["right"] < cues["boom"] < _en["right"] - 0.5
assert _st["vet"] < cues["swell"] < _en["vet"], "the vet's beats"

# ---- the camera and the light (the cinema kit; reference/visual.md "Camera and light craft")
CAMERA = {
    "hand": {"hook": 0.22, "yard": 0.35, "both": 0.3, "nothing": 0.28, "answer": 0.3, "breath": 0.35, "doors": 0.25, "bell": 0.28, "touch": 0.28,
             "sniff": 0.4, "feel": 0.3, "rings": 0.22, "air": 0.4, "dogs": 0.3, "study": 0.28, "newsmell": 0.3, "later": 0.3, "vet": 0.22, "right": 0.45, "button": 0.3, "loop": 0.22},
    "whip": [[_st["doors"], 1], [_st["dogs"], -1], [_st["button"], 1, 3]],
    "punch": [[cues["open1"] - 0.02, 1.18, _en["breath"] - 0.20], [cues["boom"] + 0.02, 1.2, _en["right"] - 0.12]],
    "tilt": [[cues["flap1"] - 0.05, _en["yard"] - 0.1, 2.5], [_st["feel"] + 0.02, _en["feel"] - 0.05, -4.0], [cues["badge"], _en["vet"] - 0.05, -3.0]],
    "hit": [[cues["open1"] + 0.07, 4], [cues["boom"] + 0.07, 4]],
    "act": {"brow": [cues["both"] + 0.05, cues["own"] + 0.1, cues["feel"] + 0.1]},
    "mood": [[0, "day"], [cues["each"] - 0.15, "warm"], [cues["rings"] - 0.2, "spot"], [cues["dogs"] - 0.2, "day"], [cues["badge"] - 0.05, "storm"], [_st["button"] - 0.1, "day"]],
    "fg": {"yard": "grass-bl", "touch": "leaves-tl", "dogs": "leaves-tr", "study": "grass-br", "vet": "leaves-tl", "button": "grass-bl"},
    "air": {"hook": {"kind": "pollen", "amount": 0.45}, "yard": "pollen", "both": {"kind": "pollen", "amount": 0.4}, "nothing": {"kind": "pollen", "amount": 0.5}, "answer": "pollen", "breath": {"kind": "sparkle", "amount": 0.35},
            "doors": {"kind": "sparkle", "amount": 0.3}, "bell": {"kind": "sparkle", "amount": 0.35}, "touch": "pollen", "feel": {"kind": "pollen", "amount": 0.4},
            "rings": {"kind": "sparkle", "amount": 0.4}, "dogs": "pollen", "study": "pollen", "newsmell": {"kind": "pollen", "amount": 0.5}, "later": {"kind": "pollen", "amount": 0.5}, "vet": {"kind": "dust", "amount": 0.4}, "button": "pollen", "loop": {"kind": "pollen", "amount": 0.45}},
    "lens": [],
    # the flash-forward: in the pause after "nothing?", the hound's giant right nostril in a window beside his head
    "flash": [[cues["ff"], 0.5, cues["boom"] + 0.24, {"win": [842, 634, 136], "zoom": 1.1, "at": [520, 900]}]],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
