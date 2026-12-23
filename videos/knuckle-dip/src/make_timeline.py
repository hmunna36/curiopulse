"""Edit timeline for the Can Your INDEX Knuckle Dip Like Your Pinky's? Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # the tight rules (5 Nov 2026): nothing after the last word but the cut back to frame 1

# (shot id, phrase whose first word opens the shot). Sizes: W wide, M medium, C close, X extreme close-up.
SHOTS = [
    ("hook", None),                  # C  frame 0: his loose fist held out to us, a penguin on every knuckle; on SQUEEZE two of them sink
    ("dips", "Your pinky"),          # X  the pinky side: up, then down again on "dips", an arrow over the chick
    ("index", "Now your index"),     # X  the index knuckle: an arrow at its dot, its penguin jumps on it, nothing moves
    ("strain", "Can't"),             # M  from below: his straining face, the fist trembling
    ("bolted", "It's BOLTED"),       # C  the back of his hand from above: CLANK, two hex bolts at the wrist
    ("again", "Squeeze again"),      # C  the test again: a line across four dots; the two orange ones sink
    ("bones", "Two bones"),          # C  the glass hand from above: two bones under the steel plate
    ("hinge", "Two are on"),         # M  the glass hand from the pinky side: the two hinged bones swing; X on HINGES (cut_hinge)
    ("cup", "Now cup"),              # C  his palm from his own eyes, flat, the four of them on it
    ("fold", "The hinges do"),       # C  the pinky side folds up: a bowl, a pool party (the held shot, the longest)
    ("glove", "And the bolted"),     # X  the index and middle knuckles: two penguins put on boxing gloves
    ("box", "Boxers are"),           # M  a heavy bag hangs beside him: he winds up
    ("those", "THOSE"),              # X  from the side: the fist lands on the bag with those two: BAM, two prints
    ("lazy", "So your index"),       # C  the index penguin, arms folded; the others climb on
    ("load", "It's LOAD-BEARING"),           # M  a hard hat: it holds the whole tower
    ("loop", None),                  # C  frame 0's picture
]
CHUNKS = [
    "Loose fist,", "now squeeze.", "Your pinky / knuckle dips.", "Now / your index!", "Can't?", "It's BOLTED / to your wrist.",
    "Squeeze again.", "Two bones / are bolted.", "Two are on", "HINGES.", "Now cup / your hand.", "The hinges / do the folding.",
    "And the / bolted two?", "Boxers / are taught", "to land on", "THOSE.", "So your index / isn't lazy.", "It's / LOAD-BEARING.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"squeeze": Y, "dips": O, "index": Y, "can't": R, "bolted": C, "hinges": O, "cup": Y, "folding": O, "boxers": R, "those": C,
         "lazy": Y, "load-bearing": Y}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

W, E, find = T.W, T.E, T.find
special = {"loop": T.duration - 0.5}
shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
sh = {s["id"]: s for s in shots}

ws, we = T.ws, T.we
iH, iP, iN, iC, iB = 0, find("Your pinky"), find("Now your index"), find("Can't"), find("It's BOLTED")
iS, iT, iU, iK = find("Squeeze again"), find("Two bones"), find("Two are on"), find("Now cup")
iF, iG, iX, iL, iZ = find("The hinges do"), find("And the bolted"), find("Boxers are"), find("So your index"), find("It's LOAD-BEARING")
cues = {
    "loose": ws[iH], "now0": ws[iH + 2], "squeeze": ws[iH + 3], "squeeze_end": we[iH + 3],
    "your1": ws[iP], "pinky": ws[iP + 1], "knuckle": ws[iP + 2], "dips": ws[iP + 3], "dips_end": we[iP + 3],
    "now1": ws[iN], "index": ws[iN + 2], "index_end": we[iN + 2],
    "cant": ws[iC], "cant_end": we[iC], "its": ws[iB], "bolted": ws[iB + 1], "bolted_end": we[iB + 1], "to": ws[iB + 2], "wrist": ws[iB + 4], "wrist_end": we[iB + 4],
    "sq2": ws[iS], "again": ws[iS + 1], "again_end": we[iS + 1],
    "two1": ws[iT], "bones": ws[iT + 1], "bolted2": ws[iT + 3], "bolted2_end": we[iT + 3],
    "two2": ws[iU], "on2": ws[iU + 2], "hinges": ws[iU + 3], "hinges_end": we[iU + 3],
    "now2": ws[iK], "cup": ws[iK + 1], "hand": ws[iK + 3], "hand_end": we[iK + 3],
    "hinges2": ws[iF + 1], "folding": ws[iF + 4], "folding_end": we[iF + 4],
    "and": ws[iG], "bolted3": ws[iG + 2], "two3": ws[iG + 3], "two3_end": we[iG + 3],
    "boxers": ws[iX], "taught": ws[iX + 2], "land": ws[iX + 4], "land_end": we[iX + 4], "on3": ws[iX + 5], "those": ws[iX + 6], "those_end": we[iX + 6],
    "so": ws[iL], "index2": ws[iL + 2], "isnt": ws[iL + 3], "lazy": ws[iL + 4], "lazy_end": we[iL + 4],
    "its2": ws[iZ], "load": ws[iZ + 1], "load_end": we[iZ + 1], "end": T.duration,
}
order = ["loose", "now0", "squeeze", "your1", "dips", "now1", "index", "cant", "its", "bolted", "wrist", "sq2", "again", "two1", "bolted2", "two2",
         "hinges", "now2", "cup", "hand", "hinges2", "folding", "and", "bolted3", "boxers", "land", "those", "so", "index2", "lazy", "its2", "load"]
assert all(cues[a] < cues[b] for a, b in zip(order, order[1:])), "cues out of order"
c = cues
c["sink"] = c["squeeze"] + 0.14                    # the first squeeze: two knuckles sink
c["up1"] = c["pinky"] - 0.02                       # the pinky side comes up again, unseen dip to come
c["sink2"] = c["dips"] + 0.02                      # ... and sinks on "dips"
c["hop1"], c["hop2"], c["hop3"] = c["now1"] + 0.2, c["index"] + 0.08, c["index"] + 0.44   # its penguin lands on the index knuckle: nothing
c["slam"] = c["bolted"] + 0.05                     # CLANK: the first bolt is home (hitstop)
c["slam2"] = c["to"] + 0.12                        # and the second
c["sink3"] = c["sq2"] + 0.12                       # the test again
c["glass"] = sh["bolted"]["start"] + 0.06          # the hand turns to glass: the bolts go into the bones
c["bol_i"], c["bol_m"] = c["bones"] - 0.02, c["bolted2"] + 0.06   # the two bolted bones light up
c["sw1"], c["sw2"], c["sw3"] = c["two2"] + 0.12, c["hinges"] + 0.02, c["hinges"] + 0.62   # the hinges swing: down each time
c["cut_hinge"] = c["hinges"] - 0.07                # a hard cut to one hinge
c["bowl"] = c["cup"] - 0.02                        # the hand starts to cup
c["fold1"] = c["hinges2"] - 0.05                   # the pinky side folds up
c["pile"] = c["folding"] + 0.1                     # they slide together
c["pool"] = c["folding_end"] + 0.1                 # splash: it is a pool now
c["gl_i"], c["gl_m"] = c["bolted3"] - 0.05, c["two3"] + 0.02   # the gloves pop on
c["wind"] = c["taught"]                            # he winds up
c["hitp"] = c["those"] + 0.1                       # the two knuckles land on the bag
c["fall"] = c["hitp"] + 0.26                       # and it swings away
c["grump"] = c["index2"] - 0.05                    # arms folded
c["clim1"], c["clim2"], c["clim3"] = c["isnt"] + 0.05, c["lazy"] + 0.1, c["lazy_end"] + 0.16   # M, R, L land on it
c["hat"] = c["load"] - 0.06                        # the hard hat
c["sign"] = c["load"] + 0.12

CAMERA = {
    "hand": {"hook": 0.25, "dips": 0.2, "index": 0.2, "strain": 0.4, "bolted": 0.3, "again": 0.3, "bones": 0.2, "hinge": 0.22, "cup": 0.25,
             "fold": 0.2, "glove": 0.22, "box": 0.4, "those": 0.35, "lazy": 0.25, "load": 0.3, "loop": 0.25},
    # whips at the story turns: down to the bolt, over to the boxers, back to the index
    "whip": [[sh["bolted"]["start"], -1], [sh["glove"]["start"], 1], [sh["lazy"]["start"], -1]],
    # punch-ins: the bolt, the hard hat
    "punch": [[c["slam"] - 0.03, 1.15, sh["again"]["start"] - 0.05], [c["hat"] + 0.02, 1.1, sh["loop"]["start"] - 0.04]],
    # a dutch tilt while he strains
    "tilt": [],
    # hitstops: CLANK, the bag
    "hit": [[c["slam"] + 0.03, 4], [c["hitp"] + 0.03, 4]],
    "act": {"brow": [c["sink"] + 0.1, c["again"], c["lazy"]], "noblink": [[c["sink"] - 0.3, c["sink"] + 0.55], [c["cant"] - 0.1, c["cant_end"] + 0.2], [c["hitp"] - 0.3, c["fall"] + 0.5], [c["clim2"] - 0.1, c["clim3"] + 0.2], [c["load"] - 0.2, T.duration]]},
    "mood": [[0, "day"], [c["cant"] - 0.05, "shade"], [c["glass"], "cold"], [sh["cup"]["start"], "warm"],
             [sh["glove"]["start"], "spot"], [sh["lazy"]["start"], "day"]],
    "fg": {},
    "air": {"hook": {"kind": "snow", "amount": 0.45}, "dips": {"kind": "snow", "amount": 0.3}, "index": {"kind": "snow", "amount": 0.3},
            "strain": {"kind": "snow", "amount": 0.5}, "bolted": {"kind": "snow", "amount": 0.3}, "again": {"kind": "snow", "amount": 0.45},
            "bones": {"kind": "sparkle", "amount": 0.3}, "hinge": {"kind": "sparkle", "amount": 0.3}, "cup": {"kind": "snow", "amount": 0.25},
            "fold": {"kind": "sparkle", "amount": 0.5}, "glove": {"kind": "snow", "amount": 0.3}, "box": {"kind": "snow", "amount": 0.5},
            "those": {"kind": "snow", "amount": 0.4}, "lazy": {"kind": "snow", "amount": 0.4}, "load": {"kind": "snow", "amount": 0.45},
            "loop": {"kind": "snow", "amount": 0.45}},
    "lens": [],
    "flash": [],     # none, on purpose (engine.md, 19 Dec 2026: a window 250 px wide could not be read in half a second)
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
print('shots:', ' '.join(f'{s["id"]}@{s["start"]:.2f}({s["end"] - s["start"]:.2f})' for s in shots))
