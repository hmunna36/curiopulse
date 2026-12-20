"""Edit timeline for the Can Your Thumb Touch Your Pinky Without TWISTING? Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
Worked example: the skill's reference/examples/make_timeline.finger-wrinkles.py.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # the tight rules (5 Nov 2026): nothing after the last word but the cut back to frame 1

# (shot id, phrase whose first word opens the shot). Sizes: W wide, M medium, C close, X extreme close-up.
SHOTS = [
    ("hook", None),                  # C  frame 0: his left hand up beside his face, palm to us, the thumb already swinging to the pinky
    ("hookb", "DON'T let"),          # X  the thumbnail at the pinky: the doodled face on it has turned to stare at us
    ("answer", "Your thumb doesn't"),# M  him and his hand at the picnic table: the thumb bends out and back (the flash-forward)
    ("twist", "it TWISTS"),          # C  from the thumb side: on TWISTS the thumb rolls a quarter turn, a curly arrow round it
    ("key", "Like a key"),           # X  the thumb at the pinky and a brass key beside it, both turn: CLICK
    ("again", "Try it slower"),      # C  his hand alone from below: the thumb swings across slowly, the nail face strains
    ("againb", "It STILL turns"),    # X  the nail face rolls round to us anyway, dizzy; the gauge hits 90 degrees
    ("saddle", "Its root"),          # X  the hand turns to glass: the thumb's bones, and at its root a little leather saddle
    ("swing", "Swing across"),       # M  the glass hand: the thumb swings across on its saddle
    ("turn", "and the saddle"),      # C  the saddle tips and turns the bone: the stripe on it rolls, the nail face spins round
    ("payoff", "No twist"),          # C  the held shot (longest): NO TWIST, the thumb locked sideways, a marshmallow on the pinky
    ("side", "SIDEWAYS"),            # M  the thumb's edge squeezes it: the marshmallow shoots out sideways and bonks the raccoon
    ("score", "Doctors"),            # M  the raccoon in a white coat and head mirror, the marshmallow on its head, deadpan
    ("tip", "Pinky tip"),            # C  his hand: thumb on the pinky's tip, ringed
    ("six", "Six"),                  # C  the raccoon's card shoots up: 6 / 10
    ("ten", "out of TEN"),           # X  7, 8, 9 run down the pinky to the palm's crease: 10 lights up there
    ("button", "Ten's down"),        # C  back to frame 0's framing: the nail face looks down at the 10, nods; the thumb goes back out
]
special = {}

CHUNKS = [
    "Palm to / your face.",
    "Thumb to pinky...",
    "DON'T let / the nail turn.",
    "Too late.",
    "Your thumb doesn't / just bend...",
    "it TWISTS.",
    "Like a key.",
    "Try it slower.",
    "It STILL turns.",
    "Its root sits",
    "on a saddle.",
    "Swing across...",
    "and the saddle / turns it.",
    "No twist?",
    "You'd pinch...",
    "SIDEWAYS.",
    "Doctors / score this.",
    "Pinky tip?",
    "Six...",
    "out of TEN.",
    "Ten's down here.",
    "Go.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"nail": C, "turn": C, "twists": Y, "key": Y, "still": R, "turns": R, "saddle": O, "sideways": R,
         "six": C, "ten": G, "ten's": G, "late": O, "pinky": O, "go": G}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

W, E, find = T.W, T.E, T.find
T.stamp("button", "Ten's", [(0.06, 0.42)])   # v3 stamped it 0.16 s late (word-stamps.py)
special["payoff"] = E("turns it", 1) + 0.12   # the held shot starts in the silence before "No twist?" (the longest shot)
shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)

iH = find("Palm to your")
iA = find("Too late")
iG = find("Try it slower")
iS = find("Its root sits")
iP = find("No twist")
iC = find("Doctors score")
iB = find("Ten's down")
cues = {
    # the hook
    "palm": T.ws[iH], "face": T.ws[iH + 3], "face_end": T.we[iH + 3], "thumb0": T.ws[iH + 4], "pinky0": T.ws[iH + 6],
    "pinky0_end": T.we[iH + 6], "dont": T.ws[iH + 7], "nail": T.ws[iH + 10], "turn0": T.ws[iH + 11], "turn0_end": T.we[iH + 11],
    # the answer
    "too": T.ws[iA], "late": T.ws[iA + 1], "late_end": T.we[iA + 1], "your1": T.ws[iA + 2], "thumb1": T.ws[iA + 3],
    "bend": T.ws[iA + 6], "bend_end": T.we[iA + 6], "it1": T.ws[iA + 7], "twists": T.ws[iA + 8], "twists_end": T.we[iA + 8],
    "like": T.ws[iA + 9], "key": T.ws[iA + 11], "key_end": T.we[iA + 11],
    # try again
    "try": T.ws[iG], "slower": T.ws[iG + 2], "slower_end": T.we[iG + 2], "it2": T.ws[iG + 3], "still": T.ws[iG + 4],
    "turns2": T.ws[iG + 5], "turns2_end": T.we[iG + 5],
    # the saddle
    "its": T.ws[iS], "root": T.ws[iS + 1], "saddle": T.ws[iS + 5], "saddle_end": T.we[iS + 5], "swing": T.ws[iS + 6],
    "across": T.ws[iS + 7], "across_end": T.we[iS + 7], "and3": T.ws[iS + 8], "saddle2": T.ws[iS + 10],
    "turns3": T.ws[iS + 11], "it3_end": T.we[iS + 12],
    # the payoff
    "no": T.ws[iP], "twist": T.ws[iP + 1], "twist_end": T.we[iP + 1], "youd": T.ws[iP + 2], "pinch": T.ws[iP + 3],
    "pinch_end": T.we[iP + 3], "sideways": T.ws[iP + 4], "sideways_end": T.we[iP + 4],
    # the score
    "doctors": T.ws[iC], "score": T.ws[iC + 1], "this": T.ws[iC + 2], "this_end": T.we[iC + 2], "pinky1": T.ws[iC + 3],
    "tip": T.ws[iC + 4], "tip_end": T.we[iC + 4], "six": T.ws[iC + 5], "six_end": T.we[iC + 5], "out": T.ws[iC + 6],
    "ten": T.ws[iC + 8], "ten_end": T.we[iC + 8],
    # the button
    "tens": T.ws[iB], "down": T.ws[iB + 1], "here": T.ws[iB + 2], "here_end": T.we[iB + 2], "go": T.ws[iB + 3],
    "go_end": T.we[iB + 3],
    "end": T.duration,
}
order = ["face", "thumb0", "pinky0", "dont", "nail", "turn0", "too", "late", "your1", "bend", "it1", "twists", "like", "key",
         "try", "slower", "it2", "still", "turns2", "its", "root", "saddle", "swing", "across", "and3", "saddle2", "turns3",
         "no", "twist", "youd", "pinch", "sideways", "doctors", "score", "this", "pinky1", "tip", "six", "out", "ten", "tens",
         "down", "here", "go"]
assert all(cues[a] < cues[b] for a, b in zip(order, order[1:])), "cues out of order"
cues["touch0"] = cues["pinky0"] + 0.36        # the thumb lands on the pinky's tip (the strange result: the nail has turned, by 3 s)
cues["stare"] = cues["dont"] + 0.05           # the nail face is caught staring at us (device beat 1 -> 2)
cues["grin"] = cues["too"]                    # "Too late." the nail face grins, sheepish
cues["ff"] = cues["bend_end"] - 0.31          # the flash-forward: the tail of "bend..." and the pause, out before the cut on "it"
cues["twistk"] = cues["twists"] - 0.06        # the thumb rolls a quarter turn on TWISTS
cues["click"] = cues["key"] + 0.12            # the key turns: CLICK (a hitstop)
cues["slow0"] = cues["try"] - 0.1             # the thumb goes back out, then across, slowly
cues["roll"] = cues["still"] + 0.05           # the nail rolls round to us anyway: the gauge hits 90
cues["glass"] = cues["its"] - 0.14            # the hand turns to glass where it stands
cues["sad"] = cues["saddle"] - 0.04           # the saddle pops in at the thumb's root
cues["swingk"] = cues["swing"] + 0.02         # the thumb swings across on the saddle
cues["turnk"] = cues["turns3"] - 0.08         # the saddle turns the bone (the stripe rolls, the nail spins)
cues["lock"] = cues["no"] - 0.05              # NO TWIST: the thumb locked sideways (full silence before it)
cues["squish"] = cues["sideways"] + 0.06      # the marshmallow shoots out sideways (the biggest hit)
cues["bonk"] = cues["squish"] + 0.5           # it bonks the raccoon's head mirror
cues["card"] = cues["six"] + 0.02             # the raccoon's card shoots up: 6 / 10 (device: the nail face is offended)
cues["dots"] = cues["out"]                    # 7, 8, 9 run down the pinky
cues["tenk"] = cues["ten"] + 0.04             # 10 lights up on the palm's crease
cues["eager"] = cues["tens"]                  # the nail face looks down at the 10 (device beat 3: now it WANTS to turn)
cues["nod"] = cues["go"]                      # it nods; the thumb goes back out to frame 0's pose

sh = {s["id"]: s for s in shots}
CAMERA = {
    "hand": {"hook": 0.25, "hookb": 0.22, "answer": 0.3, "twist": 0.3, "key": 0.22, "again": 0.25, "againb": 0.22,
             "saddle": 0.2, "swing": 0.25, "turn": 0.25, "payoff": 0.15, "side": 0.4, "score": 0.3, "tip": 0.25,
             "six": 0.3, "ten": 0.22, "button": 0.25},
    # whips at the story turns: into the twist, out of the glass to the no-twist test, over to the raccoon
    "whip": [[sh["twist"]["start"], 1], [sh["side"]["start"], -1]],
    # punch-ins: the key's CLICK, the 6 card
    "punch": [[cues["click"] - 0.04, 1.14, sh["again"]["start"] - 0.05], [cues["card"] - 0.03, 1.16, sh["ten"]["start"] - 0.05]],
    # a dutch tilt while the nail face is turned against its will
    "tilt": [[cues["roll"] - 0.15, sh["saddle"]["start"] - 0.05, -3.0]],
    # hitstops: the key's CLICK, the marshmallow's squish
    "hit": [[cues["click"] + 0.04, 3], [cues["squish"] + 0.04, 4]],
    "act": {"brow": [cues["late"], cues["twists"], cues["pinch"], cues["here"]]},
    # the campsite at night (frame 0 and the loop); cool in the glass; warm for the payoff; back before the button
    "mood": [[0, "night"], [cues["glass"], "cold"], [sh["payoff"]["start"], "night"], [cues["squish"] - 0.05, "warm"],
             [sh["score"]["start"], "night"]],
    "fg": {"answer": "leaves-tl", "swing": "bokeh-r", "side": "leaves-tl", "score": "bokeh-r"},
    "air": {"hook": {"kind": "embers", "amount": 0.3}, "hookb": {"kind": "embers", "amount": 0.2},
            "answer": {"kind": "embers", "amount": 0.35}, "twist": {"kind": "embers", "amount": 0.3},
            "key": {"kind": "sparkle", "amount": 0.35}, "again": {"kind": "embers", "amount": 0.25},
            "againb": {"kind": "embers", "amount": 0.2}, "saddle": {"kind": "dust", "amount": 0.25},
            "swing": {"kind": "dust", "amount": 0.25}, "turn": {"kind": "dust", "amount": 0.25},
            "payoff": {"kind": "embers", "amount": 0.25}, "side": {"kind": "sparkle", "amount": 0.4},
            "score": {"kind": "embers", "amount": 0.3}, "tip": {"kind": "embers", "amount": 0.25},
            "six": {"kind": "embers", "amount": 0.3}, "ten": {"kind": "sparkle", "amount": 0.3},
            "button": {"kind": "embers", "amount": 0.3}},
    "lens": [],
    # the flash-forward (direction.md rule 4): on the tail of "bend..." and the pause after it, 0.5 s of the raccoon's 6 / 10 card (one big
    # shape on a plain ground) in a window top left, over the test shot
    "flash": [[cues["ff"], 0.5, cues["card"] + 0.2, {"win": [240, 615, 140], "zoom": 2.0, "at": [483, 745]}]],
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
