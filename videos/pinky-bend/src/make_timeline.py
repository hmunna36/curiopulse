"""Edit timeline for the Can Your PINKY Bend on Its Own? Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
Worked example: the skill's reference/examples/make_timeline.finger-wrinkles.py.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # the tight rules (5 Nov 2026): nothing after the last word but the cut back to frame 1

# (shot id, phrase whose first word opens the shot). Sizes: W wide, M medium, C close, X extreme close-up.
SHOTS = [
    ("hook", None),                  # C  frame 0: his left hand up beside his face, his right hand gripping three fingers,
                                     #    the pinky straining; his eyes on it
    ("hookb", "Hold three"),         # M  the picnic table at the campsite: him and the raccoon, who copies the grip
    ("hookc", "now curl it"),        # X  the pinky from its side: it only tilts at the base, stiff, trembling (ringed)
    ("answer", "Stiff"),             # M  high two-shot: the raccoon's pinky curls like nothing, smug; his flat look
                                     #    (the flash-forward in a window)
    ("one", "share ONE"),            # C  his hand (already glass) : the charioteer, ONE rope that splits into four (cut_one: closer)
    ("pin", "and you're pinning"),   # M  high angle: the grip pins three branches; the charioteer yanks: nothing
    ("spare", "Your pinky's spare"), # C  the thin spare ropes to the middle bones; the pinky's lights up (cut_lots: from its side)
    ("tied", "it's tied to"),        # X  the knot: the pinky's spare rope tied to the ring finger's: TIED
    ("missing", "or missing"),       # C  the other hand: the pinky's spare rope frays off: MISSING
    ("letgo", "Let go of"),          # M  the grip slides off the ring finger; the glass fades; full silence (the held shot)
    ("now", "NOW it curls"),         # C  low angle: ring and pinky curl together: POP (the biggest hit)
    ("violin", "Pro violinists"),    # M  whip: the raccoon under a spotlight plays a blazing trill
    ("n88", "Eighty-eight out"),     # W  90 little violins, 88 light up; 88 / 90
    ("why", "Nobody's sure"),        # X  his eyes and mouth, squinting at his own pinky; a big "?"
    ("button", "Now try your"),      # C  whip back to the table: the raccoon swaps paws: stuck; then frame 0's picture (loop)
]
special = {}

CHUNKS = [
    "Can your pinky / bend alone?",
    "Hold three / fingers flat...",
    "now curl it.",
    "Stiff?",
    "Your fingers / share",
    "ONE rope...",
    "and you're / pinning it.",
    "Your pinky's / spare rope?",
    "In lots / of people,",
    "it's tied",
    "to the ring / finger's...",
    "or missing.",
    "Let go / of your",
    "ring finger.",
    "NOW",
    "it curls.",
    "Pro / violinists?",
    "Eighty-eight / out of ninety",
    "passed.",
    "Nobody's / sure why.",
    "Now try your / OTHER hand!",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"pinky": R, "stiff": R, "one": Y, "pinning": O, "spare": C, "tied": O, "missing": R, "ring": O,
         "now": G, "curls": G, "violinists": Y, "eighty-eight": Y, "passed": G, "other": Y, "pinky's": R}
DISPLAY = {"eighty-eight": ["88"], "out of ninety": ["OUT", "OF", "90"]}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)

W, E, ev, find = T.W, T.E, T.ev, T.find
iH = find("Can your pinky")
iA = find("Your fingers share")
iS = find("Your pinky's spare")
iL = find("Let go of")
iN = find("NOW it curls")
iB = find("Now try your")
cues = {
    # the hook
    "can": T.ws[iH], "pinky0": T.ws[iH + 2], "bend": T.ws[iH + 3], "alone": T.ws[iH + 4], "alone_end": T.we[iH + 4],
    "hold": W("Hold three"), "three": W("three"), "flat": W("flat"), "flat_end": E("flat"),
    "now1": W("now curl"), "curl1": W("curl it"), "it1_end": E("curl it", 1),
    # the answer
    "stiff": W("Stiff"), "stiff_end": E("Stiff"), "your2": T.ws[iA], "fingers2": T.ws[iA + 1], "share": T.ws[iA + 2],
    "one": W("ONE rope"), "one_end": E("ONE rope"), "rope": W("ONE rope", 1), "rope_end": E("ONE rope", 1),
    "and1": W("and you're"), "pinning": W("pinning"), "pinning_end": E("pinning"), "it2_end": E("pinning it", 1),
    # the spare rope
    "your3": T.ws[iS], "pinkys": T.ws[iS + 1], "spare": T.ws[iS + 2], "rope2": T.ws[iS + 3], "rope2_end": T.we[iS + 3],
    "in_": W("In lots"), "lots": W("lots"), "people": W("people"), "people_end": E("people"),
    "tied": W("tied"), "tied_end": E("tied"), "ring1": W("ring finger's"), "fingers3": W("ring finger's", 1),
    "fingers3_end": E("ring finger's", 1), "or_": W("or missing"), "missing": W("missing"), "missing_end": E("missing"),
    # the payoff
    "let": T.ws[iL], "go": T.ws[iL + 1], "ring2": T.ws[iL + 4], "finger4": T.ws[iL + 5], "finger4_end": T.we[iL + 5],
    "now2": T.ws[iN], "now2_end": T.we[iN], "curls": T.ws[iN + 2], "curls_end": T.we[iN + 2],
    # the violinists
    "pro": W("Pro violinists"), "violinists": W("violinists"), "violinists_end": E("violinists"),
    "n88": W("Eighty-eight"), "n88_end": E("Eighty-eight"), "ninety": W("ninety"), "ninety_end": E("ninety"),
    "passed": W("passed"), "passed_end": E("passed"),
    "nobody": W("Nobody's"), "sure": W("sure why"), "why": W("why"), "why_end": E("why"),
    # the button
    "now3": T.ws[iB], "try": T.ws[iB + 1], "other": T.ws[iB + 3], "hand": T.ws[iB + 4], "hand_end": T.we[iB + 4],
    "end": T.duration,
}
assert cues["now1"] < cues["stiff"] < cues["one"] < cues["spare"] < cues["tied"] < cues["missing"] < cues["let"] < cues["now2"] < cues["pro"] < cues["nobody"] < cues["now3"]
cues["strain"] = cues["curl1"] + 0.05          # his pinky tries and stalls
cues["rcurl"] = cues["stiff_end"] + 0.02       # the raccoon's pinky curls like nothing (device beat 1)
cues["yank"] = cues["pinning"] - 0.05          # the charioteer yanks the one rope: nothing moves
cues["knot"] = cues["tied"] - 0.2              # the gold knot cinches (done just before "tied")
cues["poof"] = cues["missing"] + 0.12          # the pinky's spare rope frays off
cues["slide"] = cues["go"] + 0.1               # his grip slides off the ring finger
cues["pop"] = cues["now2_end"] + 0.03          # ring and pinky curl just after "NOW" (the impact; its sound right after the word)
cues["trill"] = cues["violinists"] + 0.05      # the raccoon's trill (device beat 2)
cues["light88"] = cues["n88"]                  # 88 violins light up one by one to "passed"
cues["shrug"] = cues["sure"]                   # both shrug
cues["swap"] = cues["other"] - 0.05            # the raccoon swaps paws (device beat 3)
cues["rstuck"] = cues["hand"] - 0.08           # its other pinky is stuck: jaw drops (on "hand!")
cues["cut_one"] = cues["one"] - 0.04           # a closer framing on the split
cues["cut_lots"] = cues["in_"] - 0.04          # the pinky's side
cues["ff"] = cues["stiff_end"] + 0.05          # the flash-forward starts in the gap after "Stiff?"
cues["cut_count"] = cues["ninety"] - 0.04      # in on the count (88 / 90)
cues["cut_swap"] = cues["other"] - 0.04        # closer on the raccoon's swapped paw
cues["cut_grin"] = cues["curls"] - 0.02        # from the pinky folding (extreme close-up) to his grin

sh = {s["id"]: s for s in shots}
CAMERA = {
    "hand": {"hook": 0.25, "hookb": 0.28, "hookc": 0.32, "answer": 0.3, "one": 0.22, "pin": 0.35, "spare": 0.22,
             "tied": 0.25, "missing": 0.3, "letgo": 0.2, "now": 0.4, "violin": 0.35, "n88": 0.25, "why": 0.22,
             "button": 0.3},
    # whips at the story turns: out of the glass back to the test (letgo), out to the violinists, back for the button
    "whip": [[sh["letgo"]["start"], 1], [sh["violin"]["start"], -1], [sh["button"]["start"], 1]],
    # punch-ins: the answer's punch (Stiff?), the payoff's sting (NOW it curls), the number
    "punch": [[cues["stiff"] - 0.02, 1.16, sh["one"]["start"] - 0.05], [cues["pop"] - 0.03, 1.18, sh["violin"]["start"] - 0.05],
              [cues["n88"] - 0.02, 1.12, sh["why"]["start"] - 0.05]],
    # a dutch tilt while the charioteer yanks for nothing, and while the spare rope frays off
    "tilt": [[cues["yank"], cues["it2_end"] + 0.1, -3.0], [cues["poof"] - 0.05, sh["letgo"]["start"] - 0.05, 3.0]],
    # hitstops: the curl POP, the fray
    "hit": [[cues["pop"] + 0.08, 4], [cues["poof"] + 0.1, 3]],
    "act": {"brow": [cues["stiff"] + 0.1, cues["missing"], cues["curls"], cues["other"]]},
    # the campsite at night is the base light (frame 0 and the loop); cool on the glass hand; a spotlight for the
    # violinist; warm for the payoff; back to the night before the button
    "mood": [[0, "night"], [cues["your2"] - 0.1, "cold"], [cues["let"] - 0.1, "night"], [cues["pop"] - 0.05, "warm"],
             [sh["violin"]["start"], "spot"], [sh["why"]["start"], "night"]],
    "fg": {"hookb": "leaves-tl", "answer": "leaves-tr", "pin": "bokeh-l", "spare": "bokeh-r",
           "letgo": "leaves-tr", "now": "bokeh-r", "violin": "bokeh-l", "n88": "bokeh-r"},
    "air": {"hook": {"kind": "embers", "amount": 0.3}, "hookb": {"kind": "embers", "amount": 0.35},
            "answer": {"kind": "embers", "amount": 0.35}, "one": {"kind": "dust", "amount": 0.25},
            "pin": {"kind": "dust", "amount": 0.25}, "spare": {"kind": "dust", "amount": 0.25},
            "letgo": {"kind": "embers", "amount": 0.3}, "now": {"kind": "sparkle", "amount": 0.5},
            "violin": {"kind": "dust", "amount": 0.4}, "n88": {"kind": "sparkle", "amount": 0.4},
            "why": {"kind": "embers", "amount": 0.3}, "button": {"kind": "embers", "amount": 0.3}},
    "lens": [],
    # the flash-forward (direction.md rule 4): in the gap after "Stiff?", 0.6 s of the pinky folding (its extreme close-up,
    # the green ring), in a window top left
    "flash": [[cues["ff"], 0.6, cues["pop"] + 0.25, {"win": [300, 640, 165], "zoom": 1.25, "at": [700, 900]}]],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
for k in sorted(cues, key=lambda k: cues[k] if not isinstance(cues[k], list) else 0):
    pass
print('shots:', ' '.join(f'{s["id"]}@{s["start"]:.2f}' for s in shots))
print('ends:', ' '.join(f'{w["word"]}={w["end"]:.2f}' for w in T.words))
