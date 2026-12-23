"""Edit timeline for the Do Your Fingers All Point at ONE Spot? 🎯 Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
Worked example: the skill's reference/examples/make_timeline.finger-wrinkles.py.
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
    ("hook", None),                    # X  frame 0: his right hand, palm to us, the pinky already half curled; ring curls
    ("tight2", "one by one"),          # C  from above the fingertips: middle and index curl, the four aim lines meet
    ("all", "They all point"),         # M  his face and hand: he looks, the spot glows on ONE
    ("bone", "tiny bone"),             # X  the wrist turns to glass: a tiny boat of a bone in four beams
    ("thumb", "by your thumb"),        # C  the whole hand: it sits by the base of the thumb
    ("money", "like it owes"),         # X  the bone turns out an empty wallet, a moth flies out (hitstop on "money")
    ("tracks", "Each one folds"),      # M  the hand: four slanted tracks on the palm, the fingers ride them again
    ("slant", "slanted track"),        # X  the pinky's track, the camera runs along it
    ("steer", "Now try pointing"),     # C  his ring finger tries to swing aside, to a target off to one side
    ("strain", "somewhere else"),      # X  his face straining, the finger shaking
    ("nope", "Nope"),                  # X  the bone tiptoes out of the light, the beams follow: LOCKED
    ("doctors", "Doctors check"),      # W  the HAND CHECK stall: the raccoon doctor, the lightbox; push in: one finger off (the held shot)
    ("twisted", "A break healed"),     # X  that finger's bone on the film: a break, the two halves wrung (the sting)
    ("xray", "X-rays can"),            # M  the plain X-ray: FINE; the raccoon shrugs
    ("cant", "Your fingers can't"),    # C  the hand on the film curls: one line misses the spot: CAUGHT
    ("other", "Other hand"),           # M  he swaps hands
    ("disguise", "Still owes"),        # X  the other hand's bone in a fake-moustache disguise, found; the wallet again
    ("loop", None),                    # X  frame 0's picture
]
CHUNKS = [
    "Curl your / fingers in,", "one by one.", "They all / point at ONE", "tiny bone", "by your thumb...", "like it owes / them money.",
    "Each one folds", "on its own", "slanted track.", "Now try / pointing one", "somewhere else.", "Nope.", "Locked on.",
    "Doctors / check this.", "One finger / pointing off?", "A break", "healed twisted.", "X-rays / can miss that.",
    "Your fingers / can't.", "Other hand?", "Still owes / them money.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"curl": Y, "point": Y, "bone": C, "thumb": C, "money": G, "slanted": O, "track": O, "else": Y, "nope": R, "locked": R,
         "doctors": C, "off": R, "twisted": R, "x-rays": C, "can't": G, "other": Y}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

W, E, find = T.W, T.E, T.find
special = {"loop": T.duration - 0.5,
           # the disguise shot comes in the pause after "Other hand?": the beams find the bone there, before "Still owes..."
           "disguise": T.we[T.find("Other hand") + 1] + 0.25}
shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
sh = {s["id"]: s for s in shots}
ws, we = T.ws, T.we
iH, iO, iT, iB, iY, iL = 0, find("one by one"), find("They all point"), find("tiny bone"), find("by your thumb"), find("like it owes")
iE, iS, iN, iW, iP = find("Each one folds"), find("slanted track"), find("Now try pointing"), find("somewhere else"), find("Nope")
iD, iA, iX, iF, iU, iZ = find("Doctors check"), find("A break healed"), find("X-rays can"), find("Your fingers can't"), find("Other hand"), find("Still owes")
cues = {
    "curl": ws[iH], "fingers": ws[iH + 2], "in": ws[iH + 3], "one1": ws[iO], "by1": ws[iO + 1], "one1b": ws[iO + 2], "one1b_end": we[iO + 2],
    "they": ws[iT], "all": ws[iT + 1], "point": ws[iT + 2], "one": ws[iT + 4], "one_end": we[iT + 4],
    "tiny": ws[iB], "bone": ws[iB + 1], "by": ws[iY], "thumb": ws[iY + 2], "thumb_end": we[iY + 2],
    "like": ws[iL], "owes": ws[iL + 2], "money": ws[iL + 4], "money_end": we[iL + 4],
    "each": ws[iE], "folds": ws[iE + 2], "own": ws[iE + 5], "slanted": ws[iS], "track": ws[iS + 1], "track_end": we[iS + 1],
    "now": ws[iN], "pointing": ws[iN + 2], "somewhere": ws[iW], "else": ws[iW + 1], "else_end": we[iW + 1],
    "nope": ws[iP], "nope_end": we[iP], "locked": ws[iP + 1], "on": ws[iP + 2], "on_end": we[iP + 2],
    "doctors": ws[iD], "check": ws[iD + 1], "this": ws[iD + 2], "one2": ws[iD + 3], "pointing2": ws[iD + 5], "off": ws[iD + 6], "off_end": we[iD + 6],
    "a": ws[iA], "break": ws[iA + 1], "healed": ws[iA + 2], "twisted": ws[iA + 3], "twisted_end": we[iA + 3],
    "xrays": ws[iX], "miss": ws[iX + 2], "that": ws[iX + 3], "that_end": we[iX + 3],
    "your2": ws[iF], "fingers2": ws[iF + 1], "cant": ws[iF + 2], "cant_end": we[iF + 2],
    "other": ws[iU], "hand2": ws[iU + 1], "hand2_end": we[iU + 1], "still": ws[iZ], "owes2": ws[iZ + 1], "money2": ws[iZ + 3], "money2_end": we[iZ + 3],
    "end": T.duration,
}
order = ["curl", "fingers", "in", "one1", "by1", "one1b", "they", "all", "point", "one", "tiny", "bone", "by", "thumb", "like", "owes", "money",
         "each", "folds", "own", "slanted", "track", "now", "pointing", "somewhere", "else", "nope", "locked", "on", "doctors", "check", "this",
         "one2", "pointing2", "off", "a", "break", "healed", "twisted", "xrays", "miss", "that", "your2", "fingers2", "cant", "other", "hand2",
         "still", "owes2", "money2"]
assert all(cues[a] < cues[b] for a, b in zip(order, order[1:])), "cues out of order"
c = cues
# the hook: the four fingers curl one at a time, each line appears as its finger lands (the pinky is half way at frame 0)
c["cL"] = -0.25                                    # the pinky started curling before frame 0 (the loop's last half second)
c["cR"] = c["fingers"] - 0.02                      # the ring finger
c["cM"] = c["one1"] - 0.08                         # the middle finger
c["cI"] = c["one1b"] - 0.1                         # the index
c["meet"] = c["one"] - 0.04                        # the four lines meet: the spot flares on ONE
c["glass"] = sh["bone"]["start"] + 0.04            # the wrist turns to glass
c["pop"] = c["tiny"] + 0.02                        # the bone pops up, looks up into the beams
c["gulp"] = c["thumb_end"] + 0.02                  # the bone gulps (after the word: its sound is in the gap)
c["wallet"] = c["money"] - 0.06                    # the wallet comes out (it peaks on the word)
c["moth"] = c["money_end"] - 0.02                  # the moth flies out just after "money" (the hitstop)
c["trk"] = sh["tracks"]["start"] + 0.08            # the tracks draw themselves on the palm
c["ride"] = c["folds"] - 0.05                      # the fingers straighten and ride their tracks down again
c["try"] = c["pointing"] - 0.1                     # the ring finger tries to swing aside
c["shake"] = sh["strain"]["start"]                 # his face strains
c["sneak"] = c["nope"] - 0.1                       # the bone tiptoes out of the light
c["lock"] = c["locked"] + 0.06                     # the beams swing after it: LOCKED
c["checkok"] = c["check"] + 0.05                   # his fingers on the lightbox: the four lines meet, a tick
c["veer"] = c["pointing2"] - 0.05                  # one finger's line veers off and crosses its neighbour
c["cross"] = c["off"] + 0.04                       # the red cross
c["wring"] = c["healed"] - 0.08                    # the bone wrings: twisted (peak on "twisted")
c["fine"] = c["miss"] - 0.04                       # the plain X-ray: FINE stamp
c["shrug"] = c["that"] - 0.05                      # the raccoon shrugs
c["bust"] = c["cant_end"] - 0.02                   # BUSTED lands just after "can't" (the biggest hit)
c["swap"] = sh["other"]["start"] + 0.04            # he swaps hands
c["found"] = sh["disguise"]["start"] + 0.1         # the beams find the disguised bone, in the pause (beep beep)
c["wallet2"] = c["money2"] - 0.06                  # the wallet again (on "money")

CAMERA = {
    "hand": {"hook": 0.25, "tight2": 0.22, "all": 0.28, "bone": 0.2, "thumb": 0.22, "money": 0.25, "tracks": 0.22, "slant": 0.2,
             "steer": 0.3, "strain": 0.55, "nope": 0.3, "doctors": 0.22, "twisted": 0.3, "xray": 0.22, "cant": 0.28, "other": 0.35,
             "disguise": 0.25, "loop": 0.25},
    # whips at the story turns: out to the doctor's stall, back to the street for the other hand
    "whip": [[sh["doctors"]["start"], 1], [sh["other"]["start"], -1, 3]],   # the second one short: BUSTED needs its frames
    # punch-ins: the moth on "money", the catch on "can't"
    "punch": [[c["money"] - 0.02, 1.2, sh["tracks"]["start"] - 0.04], [c["cant"] - 0.02, 1.15, sh["other"]["start"] - 0.04]],
    # a dutch tilt while he strains, and while the bone wrings
    "tilt": [[sh["strain"]["start"], sh["strain"]["end"], 3], [c["wring"], sh["twisted"]["end"], 4]],
    # hitstops: the moth, the catch
    "hit": [[c["moth"] + 0.03, 4], [c["bust"] + 0.03, 3]],
    "act": {"brow": [c["meet"] + 0.05, c["shake"] + 0.6, c["swap"] + 0.3],
            "noblink": [[c["meet"] - 0.2, c["one_end"] + 0.5], [c["shake"], sh["strain"]["end"]], [c["swap"], T.duration]]},
    "mood": [[0, "day"], [c["glass"], "cold"], [sh["money"]["start"], "spot"], [sh["tracks"]["start"], "day"], [sh["nope"]["start"], "spot"],
             [sh["doctors"]["start"], "warm"], [sh["twisted"]["start"], "cold"], [sh["xray"]["start"], "warm"], [sh["other"]["start"], "day"]],
    "fg": {"hook": "bokeh-l", "all": "bokeh-r", "thumb": "bokeh-r", "tracks": "bokeh-l",
           "steer": "bokeh-r", "doctors": {"kind": "branch-tl", "col": "#0B3A26"}, "xray": "bokeh-r", "other": "bokeh-l",
           "loop": "bokeh-l"},
    "air": {k: {"kind": "snow", "amount": a} for k, a in [("hook", 0.4), ("tight2", 0.3), ("all", 0.45), ("thumb", 0.3), ("tracks", 0.3),
            ("steer", 0.35), ("strain", 0.45), ("doctors", 0.4), ("xray", 0.3), ("cant", 0.3), ("other", 0.45), ("loop", 0.4)]},
    "lens": [],
    "flash": [],     # none, on purpose (NOTES.md rule 4: the answer runs 3.3-9.4 s, its only gap before 7 s is 0.2 s)
}
CAMERA["air"].update({k: {"kind": "sparkle", "amount": 0.3} for k in ["bone", "money", "slant", "nope", "twisted", "disguise"]})
T.write(shots, caps, cues, camera=CAMERA)
# the numbers to read before any picture is built (qa.py checks them on the MP4; fixing them now is free)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
print('shots:', ' '.join(f'{s["id"]}@{s["start"]:.2f}({s["end"] - s["start"]:.2f})' for s in shots))
