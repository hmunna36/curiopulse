"""Edit timeline for the There's a HOLE in Your Phone 🕳️ Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.48)  # the last line is the first half of a sentence that the first line finishes, so the cut
#                                       back to frame 1 comes soon after "says..." (the tight rules: at most 1.0 s)
W, E, ev, find = T.W, T.E, T.ev, T.find

# Seventeen framings in 27.9 s. Up to 13 s every shot is the viewer's own test: from outside, or through one eye.
SHOTS = [
    ("hook", None),        # frame 1: his fist on one eye, the phone on the other with a hole in it, the phone doctor says it
    ("fist", None),        # "Peek through your fist": his hand curls into a telescope and lands on his eye (extreme close-up)
    ("phone", None),       # "Phone over the OTHER eye": the phone swings in, the hole pops open, his eye stares through it
    ("relax", None),       # "Relax": the raccoon's paw peels the hole off the phone like a sticker (close on the phone)
    ("windup", None),      # "The hole's in your...": the raccoon shows it off, crouches and leaps
    ("slap", None),        # "HEAD": smash cut: SLAP on his forehead; his brain looks out of it
    ("room", None),        # "One eye looks across the room": through the fist, the lucky cat waving on the far wall
    ("sees", None),        # "The other sees your phone": the phone, big and near
    ("desk", None),        # "Your brain wants ONE picture": the brain with two photos, one from each eye
    ("snip", None),        # "so it cuts and pastes": scissors round the cat, SLAP onto the phone (close, from above)
    ("shut", None),        # "Shut the fist eye...": the lid comes down while the raccoon tries to hold it open
    ("fixed", None),       # "fixed!": the hole closes; the raccoon is out of business
    ("nose", None),        # "And hello, NOSE!": it slides into view
    ("always", None),      # "It's always there": every photo the brain ever took has the nose in its corner
    ("edits", None),       # "Your brain edits it out": a patch over the nose... which sneezes it off
    ("coat", None),        # "So never pay a raccoon who says...": his coat is full of holes
    ("loop", None),        # he slaps one on the phone: frame 1
]
L = 0.06
special = {
    "fist": W("Peek") - L, "phone": W("Phone over") - L, "relax": W("Relax") - 0.07, "windup": W("The hole's") - 0.07, "slap": W("HEAD") - 0.09,
    "room": W("One eye looks") - 0.07, "sees": W("The other sees") - 0.07, "desk": W("Your brain wants") - 0.07,
    "snip": W("so it cuts") - 0.07, "shut": W("Shut the") - 0.07, "fixed": W("fixed") - 0.28, "nose": W("And hello") - 0.20,
    "always": W("It's always") - 0.07, "edits": W("Your brain edits") - 0.07, "coat": W("So never") - 0.22, "loop": W("who says") - 0.06,
}

CHUNKS = [
    "There's a HOLE", "in your phone.",
    "Peek through / your fist.",
    "Phone over / the OTHER eye.",
    "Relax.",
    "The hole's / in your", "HEAD.",
    "One eye looks", "across the room.",
    "The other sees / your phone.",
    "Your brain wants", "ONE picture,",
    "so it cuts", "and pastes.",
    "Shut the / fist eye...", "fixed!",
    "And hello,", "NOSE!",
    "It's always / there.",
    "Your brain", "edits it out.",
    "So never pay / a raccoon", "who says...",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"hole": Y, "fist": C, "other": C, "head": Y, "room": O, "one": Y, "cuts": C, "pastes": Y, "fixed": G, "nose": P["P"], "edits": C, "raccoon": V}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings (P[\"P\"], not P)"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}

i_ans = find("The hole's in your HEAD")
cues = {
    # the claim and the test
    "claim": W("There's a hole"), "claim_hole": W("hole in your phone"), "claim_end": E("phone"),
    "peek": W("Peek"), "fist_on": W("fist") - 0.02, "fist_end": E("fist"),
    "phone_w": W("Phone over"), "other": W("OTHER eye"), "eye_w": W("OTHER eye", 1), "eye_end": E("OTHER eye", 1),
    "pop": W("OTHER eye") - 0.10,                     # the hole opens in the phone
    # the answer
    "relax": W("Relax"), "relax_end": E("Relax"),
    "grab": W("Relax") + 0.24, "peel": W("Relax") + 0.27, "off": E("Relax") - 0.02,
    "holes": W("The hole's"), "windup": W("hole's in your HEAD", 1) - 0.28, "head": W("HEAD"), "head_end": E("HEAD"),
    "slap": W("HEAD") - 0.07,
    "peekout": E("HEAD") + 0.04,
    # the two eyes
    "one_eye": W("One eye looks"), "across": W("across the room"), "room_w": W("across the room", 2), "room_end": E("across the room", 2),
    "theother": W("The other sees"), "yourphone": W("sees your phone", 2), "yourphone_end": E("sees your phone", 2),
    "brain": W("Your brain wants"), "wants": W("wants ONE"), "one": W("wants ONE", 1), "picture": W("ONE picture", 1), "picture_end": E("ONE picture", 1),
    "so": W("so it cuts"), "cuts": W("cuts and"), "cuts_end": E("cuts and"), "pastes": W("pastes"), "pastes_end": E("pastes"),
    "paste_hit": W("pastes") - 0.05,
    # shut it: fixed
    "shut": W("Shut the"), "lid": W("fist eye", 1, find("Shut the fist eye")), "lid_end": E("fist eye", 1, find("Shut the fist eye")),
    "fixed": W("fixed"), "fixed_end": E("fixed"), "close": W("fixed") - 0.05,
    # the nose
    "hello": W("hello"), "nose_in": W("NOSE") - 0.06, "nose": W("NOSE"), "nose_end": E("NOSE"), "boop": E("NOSE") + 0.06,
    "its": W("It's always"), "always": W("always there"), "there": W("always there", 1), "there_end": E("always there", 1),
    "brain2": W("Your brain edits"), "edits": W("edits it"), "out": W("edits it out", 2), "out_end": E("edits it out", 2),
    "patch": W("edits it") - 0.05, "choo": E("edits it out", 2) + 0.31,
    # the scam
    "so2": W("So never"), "open": W("So never") - 0.13, "pay": W("pay a raccoon"), "raccoon": W("raccoon who"), "who": W("who says"), "says": W("says"), "says_end": E("says"),
    "stick": W("says") + 0.10,                         # he slaps a fresh hole on the phone: frame 1 again
}
order = ["claim", "claim_hole", "peek", "fist_on", "phone_w", "pop", "other", "eye_w", "relax", "grab", "peel", "off", "holes", "windup", "slap", "head", "peekout",
         "one_eye", "across", "theother", "yourphone", "brain", "wants", "one", "picture", "so", "cuts", "paste_hit", "pastes", "shut", "lid", "close", "fixed",
         "hello", "nose_in", "nose", "boop", "its", "always", "there", "brain2", "patch", "edits", "out", "choo", "open", "so2", "pay", "raccoon", "who", "says", "stick"]
for a, b in zip(order, order[1:]):
    assert cues[a] <= cues[b] + 1e-6, f"cue order: {a} {cues[a]:.2f} after {b} {cues[b]:.2f}"

CAMERA = {
    "hand": {"hook": 0.25, "fist": 0.3, "phone": 0.3, "relax": 0.3, "windup": 0.4, "slap": 0.35, "room": 0.45, "sees": 0.4, "desk": 0.3, "snip": 0.25,
             "shut": 0.35, "fixed": 0.35, "nose": 0.4, "always": 0.25, "edits": 0.3, "coat": 0.35, "loop": 0.25},
    "whip": [[st["windup"], 1], [st["desk"], -1]],
    "punch": [[cues["peekout"], 1.15, st["room"]], [cues["lid"], 1.15, st["fixed"]]],
    "tilt": [],
    "hit": [[cues["slap"] + 0.034, 4], [cues["paste_hit"] + 0.034, 3]],
    "act": {"brow": [cues["head_end"] + 0.05]},
    "mood": [[0, "day"], [cues["one_eye"] - 0.1, "warm"], [cues["brain"] - 0.1, "day"], [cues["shut"] - 0.05, "shade"], [cues["close"], "day"], [st["coat"], "night"], [st["loop"], "day"]],
    "fg": {"fist": "bokeh-r", "windup": "bokeh-r"},
    "air": {"hook": {"kind": "dust", "amount": 0.6}, "fist": "dust", "phone": "dust", "windup": "dust", "room": "dust", "desk": {"kind": "sparkle", "amount": 0.5},
            "fixed": {"kind": "sparkle", "amount": 0.6}, "edits": "dust", "coat": "dust", "loop": {"kind": "dust", "amount": 0.6}},
    "lens": [],
    "flash": [],      # taken out after two tries (NOTES.md, rule 4): two fresh viewers could not read the window, and it drew the eye off his paw
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}"')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)') + (f'  BUT "{_spoken[0]}" IS SPOKEN' if _spoken else ''))
