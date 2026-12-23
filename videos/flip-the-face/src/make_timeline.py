"""Edit timeline for the "This Face Looks FINE. Now Flip Your Phone" Short (flip-the-face, 24 Dec 2026).

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.46)  # the last words are the start of a sentence that the first line ends: the loop comes at once

# v3 stamped some words early; read off the drawn voice (bin/word-stamps.py), in seconds after each block's start
T.stamp("answer", "are upside DOWN", [(1.47, 1.59), (1.67, 2.20), (2.31, 2.92)])
T.stamp("stop", "Say", [(0.03, 0.36)])
T.stamp("why", "REALLY reads", [(1.26, 1.86), (1.99, 2.23)])
T.stamp("count", "It just counts", [(0.99, 1.07), (1.09, 1.20), (1.22, 1.67)])
T.stamp("chimp", "fell for it", [(1.59, 1.82), (1.87, 2.05), (2.07, 2.18)])
T.stamp("button", "someone and say", [(0.67, 1.17), (1.87, 2.00), (2.02, 2.45)])
ws, we, find = T.ws, T.we, T.find
iH, iF, iA, iU, iS, iG, iJ, iR = 0, find("Now flip your phone"), find("His eyes"), find("are upside"), find("Say STOP"), find("when it gets"), find("Just past sideways"), find("right?", find("Just past sideways"))
iY, iW, iC, iT, iN, iK, iB, iQ = find("Your brain only"), find("faces the right"), find("Upside down? It"), find("Two eyes"), find("FINE!", find("Two eyes")), find("One lab's"), find("fell for it"), find("Now show someone")

roll = ws[iA] - 0.30                 # the picture turns over just before "His eyes and mouth"
turn0, turn1 = ws[iG + 3] - 0.02, ws[iG + 3] + 3.05     # the wheel: upside down -> right way up, at one speed ("creepy..." starts it)
past = turn0 + (turn1 - turn0) * 97 / 180               # 97 degrees: where people in the lab said it (Stürzel & Spillmann 2000)

SHOTS = [
    ("hook", None),              # X  frame 0: his face upside down in the chimney, beaming; the FINE mark lands on "fine"
    ("flip", "Now flip your"),   # C  closer, the sign with the phone turning over; the chimp drops in upside down: a card only a flipped phone can read
    ("answer", None),            # M  the picture turns over: he is right way up and awful; cuts ring his eyes and mouth
    ("upside", "are upside"),    # X  the face alone: on DOWN the eyes and the mouth turn round in their cuts: normal (hitstop)
    ("stop", None),              # W  the peppermint wheel and the chimp: his head in the hole, upside down
    ("wheel", "when it gets"),   # C  the wheel turns, one speed (the held shot: the viewer's STOP)
    ("side", None),              # M  the same turn from further off: the arc and the lab's mark at 97 degrees
    ("right", None),             # X  right way up, very close: a slow blink from below
    ("why", "Your brain only"),  # M  FACE CHECK: the brain reads a face that is right way up
    ("alarm", "faces the right"),  # C  it sees: the alarm
    ("count", "Upside down? It"),  # M  the face drops in upside down: relief, it counts on its fingers
    ("two", "Two eyes"),         # X  1, 2 on the eyes, 1 on the mouth
    ("fine", None),              # C  the stamp comes down (hitstop)
    ("chimp", "One lab's"),      # M  the chimp at the lab's touch screen: thumbs up at the upside-down face
    ("chimp2", "fell for it"),   # C  the screen turns it right way up: the scream
    ("button", "Now show someone"),  # M  the chimp holds the phone out to us, a finger on its lips; we go into the screen
    ("loop", None),              # X  frame 0's picture
]
special = {"answer": roll, "stop": ws[iS] - 0.22, "side": max(past + 0.42, ws[iJ] - 0.10), "right": ws[iR] - 0.42, "fine": ws[iN] - 0.16, "loop": T.duration - 0.34}
CHUNKS = [
    "This face / looks fine!", "Now flip / your phone!", "His eyes / and mouth", "are upside / DOWN!", "Say STOP", "when it / gets creepy...",
    "Just past", "sideways...", "right?", "Your brain / only", "REALLY / reads", "faces the / right way up.", "Upside / down?", "It just / counts.",
    "Two eyes,", "one mouth,", "FINE!", "One lab's / CHIMPS", "fell for / it too!", "Now show / someone,", "and say...",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"fine": G, "flip": Y, "phone": Y, "eyes": C, "mouth": C, "down": R, "stop": R, "creepy": V, "sideways": Y, "really": Y, "right": G, "upside": R, "counts": Y,
         "two": C, "one": C, "chimps": O, "someone": Y}
DISPLAY = {}
shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
sh = {s["id"]: s for s in shots}
cues = {
    "fine0": ws[iH + 3], "fine0_end": we[iH + 3], "now": ws[iF], "flip": ws[iF + 1], "phone": ws[iF + 3], "phone_end": we[iF + 3],
    "roll": roll, "his": ws[iA], "eyes": ws[iA + 1], "mouth": ws[iA + 3], "mouth_end": we[iA + 3], "upside": ws[iU + 1], "down": ws[iU + 2], "down_end": we[iU + 2],
    "say": ws[iS], "stopw": ws[iS + 1], "creepy": ws[iG + 3], "creepy_end": we[iG + 3], "turn0": turn0, "turn1": turn1, "past97": past, "side90": turn0 + (turn1 - turn0) / 2,
    "just": ws[iJ], "sideways": ws[iJ + 2], "sideways_end": we[iJ + 2], "right": ws[iR], "right_end": we[iR],
    "your": ws[iY], "really": ws[iY + 3], "reads": ws[iY + 4], "reads_end": we[iY + 4], "faces": ws[iW], "rightway": ws[iW + 2], "up": ws[iW + 4], "up_end": we[iW + 4],
    "ups2": ws[iC], "down2_end": we[iC + 1], "it": ws[iC + 2], "counts": ws[iC + 4], "counts_end": we[iC + 4], "two": ws[iT], "eyes2": ws[iT + 1], "one": ws[iT + 2], "mouth2": ws[iT + 3], "mouth2_end": we[iT + 3],
    "fine": ws[iN], "fine_end": we[iN], "one2": ws[iK], "chimps": ws[iK + 2], "chimps_end": we[iK + 2], "fell": ws[iB], "too": ws[iB + 3], "too_end": we[iB + 3],
    "now2": ws[iQ], "show": ws[iQ + 1], "someone": ws[iQ + 2], "someone_end": we[iQ + 2], "and": ws[iQ + 3], "sayl": ws[iQ + 4], "sayl_end": we[iQ + 4], "end": T.duration,
}
order = ["fine0", "now", "flip", "phone", "phone_end", "roll", "his", "eyes", "mouth", "upside", "down", "say", "stopw", "creepy", "past97", "just", "sideways", "right", "your", "really", "reads", "faces",
         "rightway", "up", "ups2", "it", "counts", "two", "eyes2", "one", "mouth2", "fine", "one2", "chimps", "fell", "too", "now2", "show", "someone", "and", "sayl", "end"]
assert all(cues[a] <= cues[b] for a, b in zip(order, order[1:])), [(a, b) for a, b in zip(order, order[1:]) if cues[a] > cues[b]]
# "DOWN!" lands on the awful face (hitstop); then an eye, the other eye, the mouth turn round, he is right for half a second, and they spring back
cues["tw1"], cues["tw2"], cues["tw3"] = cues["down"] + 0.17, cues["down"] + 0.23, cues["down"] + 0.29
cues["set"] = cues["tw3"] + 0.16
cues["back"] = sh["stop"]["start"] - 0.16
cues["stampin"] = cues["fine"] + 0.05       # the stamp is down
cues["turned"] = cues["fell"] + 0.02        # the lab's screen turns the face right way up
cues["scream"] = cues["too_end"] + 0.03     # ...and the chimp needs a second to see it: the scream is in the pause
cues["chimpin"] = cues["phone_end"] + 0.10  # the chimp drops in
cues["yell"] = cues["chimpin"] + 0.62       # ...and sees him right way up
CAMERA = {
    "hand": {"hook": 0.25, "flip": 0.2, "answer": 0.5, "upside": 0.3, "stop": 0.3, "wheel": 0.15, "side": 0.2, "right": 0.3, "why": 0.3, "alarm": 0.7, "count": 0.25, "two": 0.2, "fine": 0.4,
             "chimp": 0.3, "chimp2": 0.7, "button": 0.3, "loop": 0.25},
    "whip": [[sh["stop"]["start"], 1], [sh["why"]["start"], -1], [sh["chimp"]["start"], 1]],
    "punch": [[cues["down"] - 0.05, 1.12], [cues["scream"], 1.08]],
    "tilt": [],
    "hit": [[cues["down"] + 0.03, 3], [cues["stampin"] + 0.02, 4]],
    "act": {"brow": [], "noblink": [[0, sh["flip"]["start"] + 1.35], [cues["yell"] - 0.1, sh["stop"]["start"] + 0.2], [turn0 - 0.3, sh["count"]["start"] + 0.9], [cues["two"] - 0.2, T.duration]]},
    "mood": [[0, "warm"], [cues["roll"] + 0.1, "spot"], [cues["set"], "warm"], [sh["right"]["start"], "spot"], [sh["why"]["start"], "day"], [sh["button"]["start"], "warm"]],
    "fg": {},          # none: a pine branch read as a palm tree, bokeh as bubbles; the depth is particles and layers
    "air": {"hook": "dust", "flip": "dust", "answer": "dust", "stop": "sparkle", "wheel": "sparkle", "side": "sparkle", "why": "dust", "count": "dust", "chimp": "dust", "button": "sparkle", "loop": "dust"},
    "lens": [],
    "flash": [],       # none: the test's own turn-over is the reveal of these seconds; a window would pull the eye off it (engine.md, 19 Dec 2026)
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s; answer starts at {_ans[0]["start"]:.2f} s; first words: "{" ".join(w["word"] for w in T.words[:8])}"')
print("shots: " + " ".join(f'{s["id"]}@{s["start"]:.2f}({s["end"]-s["start"]:.2f})' for s in shots))
print("subscribe: " + video_subscribe(sys.argv[1]) + "; turn: %.2f-%.2f, sideways at %.2f, 97 degrees at %.2f" % (turn0, turn1, cues["side90"], past))
