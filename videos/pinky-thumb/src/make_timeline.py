"""Edit timeline for the Can Your PINKY Touch Your Thumb ALONE? Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
Worked example: the skill's reference/examples/make_timeline.finger-wrinkles.py.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # the tight rules (5 Nov 2026): nothing after the last word but the cut back to frame 1

# (shot id, phrase whose first word opens the shot). Sizes: W wide, M medium, C close, X extreme close-up.
SHOTS = [
    ("hook", None),                  # C  frame 0: his left hand up beside his face, the pinky already curling to the thumb
    ("hookb", "ALONE"),              # X  the ring finger from its side: it BOWS on "alone" (ringed red)
    ("hookc", "Keep three"),         # M  the picnic table: him straining, the raccoon copies with its paw, its fingers straight
    ("answer", "Ring finger"),       # C  his hand and face: the ring finger bowing, ringed; his eyes on it (the flash-forward)
    ("race", "It's in a"),           # M  a red camp bandana whips round ring finger and pinky: 3-LEGGED RACE; they hop
    ("racec", "with your pinky"),    # X  the knot cinches, the tied pair bows together
    ("one", "Slowly now"),           # C  the hand turns to glass where it stands: ONE red muscle in the forearm
    ("cords", "pulls both"),         # X  two cords from that muscle: the pinky pulls, the ring's cord goes taut too: BOTH
    ("squeeze", "Now squeeze"),      # M  whip out of the glass: he squeezes pinky and thumb, the raccoon squeezes too
    ("hard", "HARD"),                # C  punch on HARD: pressing, shaking, his cheeks red
    ("see", "See your"),             # X  the held shot (longest): the pinky edge of his palm; full silence; it starts to dimple
    ("crinkle", "CRINKLE"),          # C  the crinkle bursts: lines across the palm's edge, CRINKLE!, his jaw drops (the biggest hit)
    ("skin", "That's a tiny"),       # X  the palm's edge goes glass: a thin flat muscle tugs the skin like a drawstring: SKIN MUSCLE
    ("skinb", "that only moves"),    # M  the raccoon squeezes its own paw: its palm fur crinkles, its whole coat puffs up
    ("button", "Your pinky never"),  # M  the raccoon tries again: ITS ring finger bows too; it ties its own bandana on
    ("buttonb", None),               # C  ALONE: back to frame 0's picture (the loop)
]
special = {}

CHUNKS = [
    "Can your pinky / touch your thumb...",
    "ALONE?",
    "Keep three / fingers STRAIGHT.",
    "Ring finger / bowing too?",
    "It's in a / three-legged race...",
    "with your pinky.",
    "Slowly now.",
    "ONE muscle",
    "pulls both / their cords.",
    "Now squeeze / pinky and thumb",
    "HARD.",
    "See your / palm's edge...",
    "CRINKLE?",
    "That's a tiny / muscle...",
    "that only moves",
    "your SKIN.",
    "Your pinky / never goes",
    "anywhere...",
    "ALONE.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"pinky": R, "alone": Y, "straight": G, "ring": O, "bowing": O, "three-legged": O, "race": O,
         "one": Y, "muscle": Y, "both": Y, "hard": R, "crinkle": G, "skin": C, "palm's": C, "edge": C}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

W, E, find = T.W, T.E, T.find
iAl2 = find("ALONE", find("anywhere"))          # the button's ALONE (the second one)
special["buttonb"] = T.ws[iAl2] - 0.07
special["see"] = T.E("HARD") + 0.3          # the held shot starts in the silence after HARD (the longest shot)
shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)

iH = find("Can your pinky")
iA = find("Ring finger bowing")
iR = find("It's in a")
iO = find("Slowly now")
iQ = find("Now squeeze")
iS = find("See your palm's")
iK = find("That's a tiny")
iB = find("Your pinky never")
cues = {
    # the hook
    "can": T.ws[iH], "pinky0": T.ws[iH + 2], "touch": T.ws[iH + 3], "thumb0": T.ws[iH + 5], "thumb0_end": T.we[iH + 5],
    "alone": T.ws[iH + 6], "alone_end": T.we[iH + 6], "keep": W("Keep three"), "three": W("Keep three", 1),
    "fingers0": W("Keep three", 2), "straight": W("STRAIGHT"), "straight_end": E("STRAIGHT"),
    # the answer
    "ring": T.ws[iA], "finger1": T.ws[iA + 1], "bowing": T.ws[iA + 2], "too": T.ws[iA + 3], "too_end": T.we[iA + 3],
    "its": T.ws[iR], "legged": T.ws[iR + 3], "race": T.ws[iR + 4], "race_end": T.we[iR + 4],
    "with": T.ws[iR + 5], "pinky1": T.ws[iR + 7], "pinky1_end": T.we[iR + 7],
    # the mechanism
    "slowly": T.ws[iO], "now1": T.ws[iO + 1], "one": T.ws[iO + 2], "muscle": T.ws[iO + 3], "muscle_end": T.we[iO + 3],
    "pulls": T.ws[iO + 4], "both": T.ws[iO + 5], "cords": T.ws[iO + 7], "cords_end": T.we[iO + 7],
    # the second test
    "now2": T.ws[iQ], "squeeze": T.ws[iQ + 1], "pinky2": T.ws[iQ + 2], "thumb2": T.ws[iQ + 4], "thumb2_end": T.we[iQ + 4],
    "hard": W("HARD"), "hard_end": E("HARD"),
    "see": T.ws[iS], "palms": T.ws[iS + 2], "edge": T.ws[iS + 3], "edge_end": T.we[iS + 3],
    "crinkle": W("CRINKLE"), "crinkle_end": E("CRINKLE"),
    # the skin muscle
    "thats": T.ws[iK], "tiny": T.ws[iK + 2], "muscle2": T.ws[iK + 3], "muscle2_end": T.we[iK + 3],
    "that2": T.ws[iK + 4], "only": T.ws[iK + 5], "moves": T.ws[iK + 6], "skin": T.ws[iK + 8], "skin_end": T.we[iK + 8],
    # the button
    "your9": T.ws[iB], "pinky9": T.ws[iB + 1], "never": T.ws[iB + 2], "goes": T.ws[iB + 3], "anywhere": T.ws[iB + 4],
    "anywhere_end": T.we[iB + 4], "alone2": T.ws[iAl2], "alone2_end": T.we[iAl2],
    "end": T.duration,
}
order = ["thumb0", "alone", "keep", "straight", "ring", "too", "its", "race", "with", "slowly", "one", "pulls", "cords",
         "now2", "squeeze", "hard", "see", "edge", "crinkle", "thats", "only", "skin", "your9", "anywhere", "alone2"]
assert all(cues[a] < cues[b] for a, b in zip(order, order[1:])), "cues out of order"
cues["touchK"] = cues["thumb0"] - 0.04         # the pinky lands on the thumb (on the word)
cues["bow"] = cues["alone"] + 0.12             # the ring finger bows on "ALONE?" (the strange result, by 3 s)
cues["strain"] = cues["straight"] - 0.05       # he forces the three fingers straight: the ring finger won't stay
cues["racstraight"] = cues["keep"] + 0.25      # the raccoon does it with ease (device beat 1: set up)
cues["ff"] = cues["too_end"] + 0.06            # the flash-forward plays in the gap after "too?"
cues["tie"] = cues["its"] - 0.05               # the bandana whips round the two fingers
cues["hop"] = cues["race"] + 0.05              # the tied pair hops
cues["cinch"] = cues["with"] + 0.05            # the knot cinches tighter
cues["glass"] = cues["slowly"] - 0.12          # the hand turns to glass where it stands
cues["slowk"] = cues["slowly"] + 0.15          # the pinky lifts off and folds again, slowly
cues["yank"] = cues["pulls"] + 0.02            # the muscle shortens: both cords go taut
cues["ringbow"] = cues["both"] + 0.05          # the ring finger bows with the pinky
cues["press"] = cues["squeeze"] + 0.05         # he squeezes (the raccoon too)
cues["presshard"] = cues["hard"] + 0.02        # the hardest squeeze
cues["dimple"] = cues["edge"] + 0.15           # the palm's edge starts to dimple, in silence
cues["pop"] = cues["crinkle"] + 0.08           # the crinkle bursts just after the word (the biggest hit)
cues["skinglass"] = cues["thats"] - 0.05       # the palm edge turns to glass: the skin muscle
cues["tug"] = cues["tiny"] + 0.05              # the little muscle tugs the skin
cues["racsq"] = cues["that2"] + 0.1            # the raccoon squeezes its own paw (device beat 2: escalate)
cues["puff"] = cues["skin"] - 0.03             # its whole coat puffs up on "SKIN"
cues["racbow"] = cues["never"]                 # the raccoon's ring finger bows too (device beat 3: reverse)
cues["ractie"] = cues["anywhere"] + 0.1        # it ties its own bandana on
cues["cut_one"] = cues["one"] - 0.04           # in on the red muscle
cues["cut_skin"] = T.ws[iK + 7] - 0.05        # in on the raccoon's puffing coat ("your SKIN")
cues["cut_any"] = cues["anywhere"] - 0.04      # in on the raccoon tying its own bandana

sh = {s["id"]: s for s in shots}
CAMERA = {
    "hand": {"hook": 0.25, "hookb": 0.3, "hookc": 0.28, "answer": 0.3, "race": 0.32, "racec": 0.3, "one": 0.22,
             "cords": 0.25, "squeeze": 0.4, "hard": 0.45, "see": 0.15, "crinkle": 0.35, "skin": 0.22, "skinb": 0.3,
             "button": 0.3, "buttonb": 0.25},
    # whips at the story turns: into the race, out of the glass to the second test, back to the raccoon for the button
    "whip": [[sh["race"]["start"], 1], [sh["squeeze"]["start"], -1]],
    # punch-ins: the answer's punch (bowing), HARD, the CRINKLE sting
    "punch": [[cues["bowing"] - 0.02, 1.14, sh["race"]["start"] - 0.05], [cues["hard"] - 0.02, 1.16, sh["see"]["start"] - 0.05],
              [cues["pop"] - 0.04, 1.18, sh["skin"]["start"] - 0.05]],
    # a dutch tilt while he strains to keep three fingers straight, and while both cords yank
    "tilt": [[cues["strain"] - 0.2, sh["answer"]["start"] - 0.05, -3.0], [cues["yank"], cues["cords_end"] + 0.05, 3.0]],
    # hitstops: the crinkle POP, the coat puff
    "hit": [[cues["pop"] + 0.08, 4], [cues["puff"] + 0.06, 3]],
    "act": {"brow": [cues["bowing"], cues["muscle"], cues["crinkle"], cues["never"]]},
    # the campsite at night is the base (frame 0 and the loop); cool in the glass; warm for the payoff; back before the button
    "mood": [[0, "night"], [cues["glass"], "cold"], [sh["squeeze"]["start"], "night"], [cues["pop"] - 0.05, "warm"],
             [cues["skinglass"], "cold"], [sh["skinb"]["start"], "night"]],
    "fg": {"hookc": "leaves-tl", "cords": "bokeh-r", "squeeze": "leaves-tl", "skinb": "bokeh-r",
           "button": "bokeh-r"},
    "air": {"hook": {"kind": "embers", "amount": 0.3}, "hookb": {"kind": "embers", "amount": 0.25},
            "hookc": {"kind": "embers", "amount": 0.35}, "answer": {"kind": "embers", "amount": 0.3},
            "race": {"kind": "embers", "amount": 0.35}, "one": {"kind": "dust", "amount": 0.25},
            "cords": {"kind": "dust", "amount": 0.25}, "squeeze": {"kind": "embers", "amount": 0.35},
            "crinkle": {"kind": "sparkle", "amount": 0.5}, "skin": {"kind": "dust", "amount": 0.25},
            "skinb": {"kind": "embers", "amount": 0.3}, "button": {"kind": "embers", "amount": 0.3},
            "buttonb": {"kind": "embers", "amount": 0.3}},
    "lens": [],
    # the flash-forward (direction.md rule 4): in the gap after "too?", 0.6 s of the crinkle (the payoff's own picture), in a
    # window top right, over the test shot
    "flash": [[cues["ff"], 0.6, cues["pop"] + 0.1, {"win": [745, 700, 225], "zoom": 1.15}]],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
print('shots:', ' '.join(f'{s["id"]}@{s["start"]:.2f}({s["end"] - s["start"]:.2f})' for s in shots))
print('ends:', ' '.join(f'{w["word"]}={w["start"]:.2f}' for w in T.words))
