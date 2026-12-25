"""Edit timeline for the "Can You Flip Your Hand WITHOUT Moving Your Arm?" Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)
W, E, find = T.W, T.E, T.find

T.stamp("clap", "It could", [(1.55, 1.64), (1.65, 1.76)])   # v3 stamped "It" 0.3 s early (bin/word-stamps.py)

i_grab = find("Grab your elbow")
i_real = find("A real raptor")
i_clap = find("Against a doorknob")
i_btn = find("So you're safe")
arm0_end = E("your ARM", 1)
LEGS, LEGS_end = W("LEGS"), E("LEGS")
again_end = E("flip again", 1, i_grab)
spin, there_end = W("SPINNING"), E("in there", 1, i_grab)
knob_w, knob_end = W("doorknob"), E("doorknob")
clap_w, clap_end = W("CLAP"), E("CLAP")

SHOTS = [
    ("hook", None),            # THE TEST: palm down, a raptor's egg on his forearm; he flips the hand, the arm rolls with it
    ("slip", "without moving your"),   # closer on the arm: the egg rolls off (CRASH just after ARM)
    ("oops", None),            # from the floor: the egg hatches in front of him
    ("bones", None),           # his hanging arm turns to glass: two bones
    ("legs", "cross their"),   # they put shoes on and cross their legs
    ("grab", "Grab your elbow"),       # he holds his elbow and flips again; the baby copies him and can only clap
    ("spin", "Something's SPINNING"),  # up the bone to the elbow: a wheel turns in there (cut_wheel: closer)
    ("knob", "And that's how"),        # the same twist on a doorknob, the bones crossing in the glass arm
    ("mom", None),             # the door swings open: MOM
    ("slam", None),            # SLAM
    ("real", None),            # outside: the raptor and the knob
    ("stiff", "Its arm bones"),        # her arm in glass: two bones like stiff legs in boots
    ("versus", "Against a doorknob"),  # stare-down with the knob
    ("clap", "It could only"),         # the held shot: two palms that face each other... CLAP
    ("safe", None),            # inside: relief; the baby claps too
    ("dont", "Whatever you do"),       # the baby's eyes; his hand goes to the knob...
    ("loop", None),            # frame 0 again
]
crash = arm0_end + 0.05
clap1 = clap_end + 0.03
special = {
    "oops": arm0_end + 0.36,
    "bones": W("Your two") - 0.09,
    "mom": knob_w + 0.40,
    "slam": knob_end + 0.52,
    "real": W("A real raptor") - 0.09,
    "safe": clap1 + 0.52,
    "loop": T.duration - 0.5,
}

CHUNKS = [
    "Flip your / hand over...",
    "without moving / your ARM.",
    "Can't?",
    "Your two / arm bones", "have to", "cross their / LEGS.",
    "Grab your / elbow", "and flip / again.",
    "Something's", "SPINNING", "in there!",
    "And that's how", "you turn / a doorknob!",
    "A real raptor", "probably / couldn't!",
    "Its arm bones", "never / crossed.",
    "Against a / doorknob?", "It could only...", "CLAP.",
    "So you're safe", "in there!",
    "Whatever you do,", "do NOT...",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"flip": Y, "arm": Y, "can't": R, "two": C, "legs": Y, "elbow": C, "spinning": Y, "doorknob": O, "raptor": G,
         "couldn't": R, "never": R, "crossed": Y, "clap": Y, "safe": G, "not": R}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}

cues = {
    # the hook: the hand turns (a careful try, then all the way), the egg wobbles, rolls, falls
    "flip": W("Flip"), "over": W("hand over", 1), "over_end": E("hand over", 1), "without": W("without"),
    "arm0": W("your ARM", 1), "leave": W("moving your ARM", 1), "crash": crash,
    # the answer
    "cant": W("Can't"), "cant_end": E("Can't"), "hatch": W("Can't") + 0.12,
    "glass": st["bones"] + 0.05, "two": W("Your two", 1), "bones_w": W("arm bones", 1), "shoes": W("have to"),
    "cross": W("cross their"), "legs_w": LEGS, "legs_end": LEGS_end, "land": LEGS - 0.02, "ahem": LEGS_end + 0.02,
    # grab your elbow
    "grab": W("Grab"), "grip": W("elbow"), "flip2": W("flip again", 0, i_grab), "again_end": again_end,
    "bclap": [again_end + 0.10, again_end + 0.27],
    "some": W("Something's"), "spin": spin, "cut_wheel": spin - 0.07, "spin_end": E("SPINNING"), "there": W("in there", 1, i_grab), "there_end": there_end,
    "scr": [round(st["spin"] + 0.03 + 0.29 * i, 3) for i in range(8) if st["spin"] + 0.03 + 0.29 * i < st["knob"] - 0.2],   # each half turn of the hand (and of the wheel)
    # the doorknob, mom, the slam
    "turn": W("turn a"), "knob_w": knob_w, "knob_end": knob_end, "click": knob_w + 0.30, "open": st["mom"], "seen": st["mom"] + 0.30,
    "scream": knob_end + 0.30, "slam": st["slam"] + 0.03,
    # outside
    "real": W("real raptor"), "couldnt": W("couldn't"), "couldnt_end": E("couldn't"),
    "its": W("Its arm"), "never": W("never crossed"), "crossed": W("never crossed", 1), "crossed_end": E("never crossed", 1),
    "against": W("Against"), "knob2": W("doorknob", 0, i_clap), "knob2_end": E("doorknob", 0, i_clap),
    "it": W("It could"), "only": W("could only", 1), "only_end": E("could only", 1), "clap_w": clap_w, "clap_end": clap_end,
    "claps": [clap1, clap1 + 0.31, clap1 + 0.62, clap1 + 0.90],
    # inside again
    "safe_w": W("safe in"), "in_there": W("in there", 1, i_btn), "in_there_end": E("in there", 1, i_btn),
    "bell": E("in there", 1, i_btn) + 0.08, "whatever": W("Whatever"), "do1": W("you do", 1, i_btn), "do1_end": E("you do", 1, i_btn),
    "cut_melt": W("do NOT", 0, find("do NOT")) - 0.07, "donot": W("do NOT", 0, find("do NOT")), "not_w": W("do NOT", 1, find("do NOT")), "not_end": E("do NOT", 1, find("do NOT")),
    "back": T.duration - 0.5, "end": T.duration,
}
assert cues["flip"] < cues["over"] < cues["without"] < cues["leave"] < cues["crash"] < cues["cant"] < cues["two"] < cues["cross"] < cues["land"]
assert cues["grab"] < cues["flip2"] < cues["some"] < cues["spin"] < cues["turn"] < cues["knob_w"] < cues["seen"] < cues["slam"] < cues["real"]
assert cues["its"] < cues["never"] < cues["against"] < cues["only"] < cues["clap_w"] < cues["safe_w"] < cues["whatever"] < cues["not_w"]

CAMERA = {
    "hand": {"hook": 0.25, "slip": 0.35, "oops": 0.35, "mom": 0.6, "slam": 0.6, "versus": 0.3, "clap": 0.25, "loop": 0.25},
    "whip": [[st["grab"], 1], [st["real"], 1], [st["safe"], -1]],
    "punch": [[cues["seen"] + 0.02, 1.18], [cues["slam"] + 0.02, 1.15], [cues["not_w"], 1.14, st["loop"] - 0.02]],
    "tilt": [[cues["seen"], st["slam"] - 0.02, -3.5]],
    "hit": [[cues["land"], 4], [cues["claps"][0] + 0.01, 4]],
    "act": {"brow": [cues["cant"], cues["glass"] + 0.1, cues["some"], cues["bell"] + 0.05], "noblink": [[0.0, 1.2], [cues["seen"], st["real"]]]},
    "mood": [[0, "day"], [cues["crash"], "shade"], [cues["glass"], "day"], [cues["open"], "storm", 0.2], [st["real"], "day"],
             [cues["it"], "shade"], [cues["claps"][0], "day", 0.2]],
    "fg": {"real": "grass-bl", "stiff": "leaves-tr", "versus": "grass-bl", "slam": "post-l"},
    "air": {"hook": {"kind": "dust", "amount": 0.7}, "slip": "dust", "oops": "dust", "bones": "dust", "grab": "dust", "spin": "sparkle",
            "real": "pollen", "stiff": "pollen", "versus": "pollen", "clap": "pollen", "safe": "dust", "dont": "dust", "loop": {"kind": "dust", "amount": 0.7}},
    "lens": [],
    "flash": [],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (25-30 s passes)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}"')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN' if _spoken else ''))
