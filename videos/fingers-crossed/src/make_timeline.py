"""Edit timeline for the Can You Cross Your RING Finger Over the Middle? Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # the tight rules (5 Nov 2026): nothing after the last word but the cut back to frame 1

# (shot id, phrase whose first word opens the shot). Sizes: W wide, M medium, C close, X extreme close-up.
SHOTS = [
    ("hook", None),                  # C  frame 0: him among the plush toys INSIDE a claw machine, his middle finger climbing over the pointer
    ("ring", "Now your RING"),       # X  the back of his hand: the ring finger tries to climb over the middle one, slips, slips
    ("stuck", None),                 # M  low: he strains; the claw comes down past him and takes the teddy next to him
    ("share", "Those two share"),    # C  his own view of his hand: an elevator car drops round the two fingertips: DING
    ("again", "Try again"),          # M  him, trying it again, tongue out
    ("up", "Ring goes UP"),          # X  the ring finger presses UP
    ("down", "middle goes DOWN"),    # C  the middle one presses DOWN: the car shakes itself silly
    ("together", "They ride"),       # C  lift music: both up, both down, not looking at each other (the held shot)
    ("pointer", "Your pointer"),     # X  the pointer lowers its sunglasses
    ("private", "PRIVATE"),          # C  its own gold elevator behind a velvet rope: down, all alone
    ("lucky", "So the lucky"),       # C  the pointer ducks, the middle one steps over it
    ("easy", "EASY"),                # C  him, the lucky cross up, delighted; the pile behind him moves
    ("doctor", None),                # M  a raccoon in a white coat pops out of the pile and inspects the cross
    ("nerve", "to check your"),      # C  his forearm turns to glass: a light runs down it from the hand
    ("bone", "FUNNY BONE"),          # X  the elbow, a rubber hammer: BONK
    ("zap", None),                   # X  the hand from the back, glass: the pulse arrives, four little muscles fire, SNAP: crossed
    ("says", "So if your"),          # M  the doctor writes; the claw comes down behind them, unseen
    ("phrase", "fingers crossed"),   # C  the doctor's bubble; his eyes go up
    ("doit", "DO it"),               # M  he crosses them: the claw has HIM
    ("loop", None),                  # C  and drops him: frame 0's picture
]
CHUNKS = [
    "Cross your / fingers", "for luck.", "Now your", "RING finger", "over the / MIDDLE!", "Stuck?", "Those two / share an", "ELEVATOR.",
    "Try again.", "Ring goes", "UP,", "middle goes", "DOWN...", "nope.", "They ride", "TOGETHER.", "Your pointer?", "PRIVATE / elevator.",
    "So the / lucky pair?", "EASY!", "And doctors / really use", "the lucky / cross...", "to check your", "FUNNY BONE.",
    "So if your / doctor says,", '"fingers / crossed"...', "DO it.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"luck": G, "ring": Y, "middle": C, "stuck": R, "elevator": Y, "up": Y, "down": C, "nope": R, "together": Y, "private": P["P"], "easy": G,
         "funny": Y, "bone": Y, "do": Y}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

W, E, find = T.W, T.E, T.find
ws, we = T.ws, T.we
iH, iN, iS, iT = 0, find("Now your RING"), find("Stuck"), find("Those two share")
iA, iU, iD, iR = find("Try again"), find("Ring goes UP"), find("middle goes DOWN"), find("They ride")
iP, iV, iL, iE = find("Your pointer"), find("PRIVATE elevator"), find("So the lucky"), find("EASY")
iO, iK, iF, iB, iC, iX = find("And doctors"), find("to check your"), find("FUNNY BONE"), find("So if your"), find("fingers crossed"), find("DO it")
special = {"stuck": we[iN + 6] + 0.05, "doctor": we[iE] + 0.2, "zap": we[iF + 1] + 0.36, "loop": T.duration - 0.5}
shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
sh = {s["id"]: s for s in shots}

cues = {
    "cross": ws[iH], "fingers": ws[iH + 2], "luck": ws[iH + 4], "luck_end": we[iH + 4],
    "now": ws[iN], "ring": ws[iN + 2], "ring_end": we[iN + 2], "over": ws[iN + 4], "middle": ws[iN + 6], "middle_end": we[iN + 6],
    "stuck": ws[iS], "stuck_end": we[iS], "those": ws[iT], "share": ws[iT + 2], "elev": ws[iT + 4], "elev_end": we[iT + 4],
    "try": ws[iA], "again": ws[iA + 1], "again_end": we[iA + 1],
    "ring2": ws[iU], "up": ws[iU + 2], "up_end": we[iU + 2], "middle2": ws[iD], "down": ws[iD + 2], "down_end": we[iD + 2], "nope": ws[iD + 3], "nope_end": we[iD + 3],
    "they": ws[iR], "ride": ws[iR + 1], "together": ws[iR + 2], "together_end": we[iR + 2],
    "pointer": ws[iP + 1], "pointer_end": we[iP + 1], "private": ws[iV], "elev2": ws[iV + 1], "elev2_end": we[iV + 1],
    "so": ws[iL], "lucky": ws[iL + 2], "pair": ws[iL + 3], "pair_end": we[iL + 3], "easy": ws[iE], "easy_end": we[iE],
    "doctors": ws[iO + 1], "really": ws[iO + 2], "use": ws[iO + 3], "lucky2": ws[iO + 5], "cross2": ws[iO + 6], "cross2_end": we[iO + 6],
    "check": ws[iK + 1], "funny": ws[iF], "bone": ws[iF + 1], "bone_end": we[iF + 1],
    "if": ws[iB + 1], "says": ws[iB + 4], "says_end": we[iB + 4], "fingers2": ws[iC], "crossed": ws[iC + 1], "crossed_end": we[iC + 1],
    "do": ws[iX], "it": ws[iX + 1], "it_end": we[iX + 1], "end": T.duration,
}
order = ["cross", "fingers", "luck", "now", "ring", "over", "middle", "stuck", "those", "share", "elev", "try", "again", "ring2", "up", "middle2", "down", "nope",
         "they", "ride", "together", "pointer", "private", "elev2", "so", "lucky", "pair", "easy", "doctors", "really", "use", "lucky2", "cross2", "check", "funny",
         "bone", "if", "says", "fingers2", "crossed", "do", "it"]
assert all(cues[a] < cues[b] for a, b in zip(order, order[1:])), "cues out of order"
c = cues
c["snap1"] = c["fingers"] + 0.02                  # the lucky cross clicks home (it is half-way on frame 0)
c["open1"] = sh["ring"]["start"] + 0.02           # the other fingers come up, the pointer goes home
c["climb1"], c["slip1"] = c["over"] - 0.1, c["over"] + 0.36     # the ring finger climbs ... and slips off
c["climb2"], c["slip2"] = c["middle"] + 0.02, c["middle_end"] - 0.02   # again, harder
c["claw0"] = sh["stuck"]["start"] - 0.1           # the claw comes down
c["grab"] = c["stuck"] - 0.06                     # ... takes the TEDDY
c["lift"] = c["stuck_end"] - 0.05                 # and goes up with it
c["car"] = sh["share"]["start"] + 0.12            # the elevator car drops in
c["ding"] = c["elev"] - 0.05                      # DING: it is round the two fingertips
c["press_up"] = c["up"] + 0.04                    # the ring finger's button
c["press_dn"] = c["down"] - 0.08                  # the middle one's
c["jam"] = c["down_end"] + 0.02                   # the car can't decide
c["dead"] = c["nope"] - 0.03                      # it stops dead
c["go_up"], c["go_dn"], c["go_up2"] = c["ride"] - 0.05, c["together"] + 0.02, c["together_end"] - 0.02   # both up, both down, both up
c["cut_two"] = c["together"] - 0.05               # a hard cut: inside the elevator with the two of them
c["arrive"] = sh["pointer"]["start"] - 0.2        # the floor: ding
c["shades"] = c["pointer"] + 0.1                  # the sunglasses slide down its nail
c["vip"] = sh["private"]["start"] + 0.1           # the gold car
c["vip_dn"] = c["elev2"] - 0.02                   # down it goes, alone
c["duck"], c["step"] = c["lucky"] - 0.05, c["pair"] - 0.02      # the pointer ducks, the middle one steps over
c["snap2"] = c["easy"] + 0.05                     # done: the lucky cross
c["pop"] = sh["doctor"]["start"] + 0.08           # the doctor pops out of the pile
c["tick"] = c["cross2_end"] - 0.12                # its tick
c["glass"] = sh["nerve"]["start"] + 0.02          # the arm goes to glass, the light runs down it
c["bonk"] = c["bone_end"] + 0.04                  # BONK
c["pulse"] = sh["zap"]["start"] + 0.02            # the pulse arrives in the hand
c["snap3"] = c["pulse"] + 0.24                    # and the fingers cross by themselves
c["claw2"] = sh["says"]["start"] + 0.35           # the claw comes down behind them
c["bubble"] = c["fingers2"] - 0.04                # the doctor's bubble
c["notice"] = c["crossed"] - 0.04                  # he sees the claw
c["snap4"] = c["do"] + 0.06                       # he crosses them
c["got"] = c["it"] + 0.02                         # it has HIM
c["drop"] = sh["loop"]["start"] + 0.02            # and lets go

CAMERA = {
    "hand": {"hook": 0.25, "ring": 0.2, "stuck": 0.4, "share": 0.22, "again": 0.3, "up": 0.2, "down": 0.35, "together": 0.18, "pointer": 0.2, "private": 0.2,
             "lucky": 0.2, "easy": 0.3, "doctor": 0.3, "nerve": 0.15, "bone": 0.25, "zap": 0.25, "says": 0.3, "phrase": 0.25, "doit": 0.4, "loop": 0.25},
    # whips at the story turns: to his own view of the hand, to the pointer's private elevator, to the doctor's visit
    "whip": [[sh["share"]["start"], 1], [sh["pointer"]["start"], -1], [sh["says"]["start"], 1]],
    # punch-ins: DING, EASY, he has been picked
    "punch": [[c["ding"] + 0.02, 1.14, sh["again"]["start"] - 0.05], [c["nope"] - 0.03, 1.12, sh["together"]["start"] - 0.05], [c["snap2"], 1.12, sh["doctor"]["start"] - 0.05]],
    "tilt": [],
    # hitstops: DING, BONK
    "hit": [[c["ding"] + 0.05, 4], [c["bonk"] + 0.03, 4]],
    "act": {"brow": [c["luck"], c["again"], c["snap2"], c["notice"]],
            "noblink": [[c["stuck"] - 0.2, c["stuck_end"] + 0.3], [c["snap2"] - 0.2, c["easy_end"]], [c["notice"] - 0.1, T.duration]]},
    "mood": [[0, "day"], [sh["stuck"]["start"], "shade"], [sh["share"]["start"], "warm"], [sh["pointer"]["start"], "day"],
             [sh["nerve"]["start"], "cold"], [sh["says"]["start"], "day"]],
    "fg": {},
    "air": {"hook": {"kind": "sparkle", "amount": 0.35}, "ring": {"kind": "sparkle", "amount": 0.25}, "stuck": {"kind": "dust", "amount": 0.5},
            "share": {"kind": "dust", "amount": 0.4}, "again": {"kind": "dust", "amount": 0.4}, "up": {"kind": "dust", "amount": 0.3},
            "down": {"kind": "dust", "amount": 0.5}, "together": {"kind": "sparkle", "amount": 0.3}, "private": {"kind": "sparkle", "amount": 0.6},
            "lucky": {"kind": "sparkle", "amount": 0.4}, "easy": {"kind": "sparkle", "amount": 0.7}, "doctor": {"kind": "dust", "amount": 0.4},
            "zap": {"kind": "sparkle", "amount": 0.4}, "says": {"kind": "dust", "amount": 0.4}, "loop": {"kind": "sparkle", "amount": 0.35}},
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
