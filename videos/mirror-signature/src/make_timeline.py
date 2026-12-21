"""Edit timeline for the Can You Sign Your Name BACKWARDS First Try? ✍️ Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.

The story: a snowy night, a steamed-up window. From the yard we see him inside, nose to a hole he wiped in the fog, tongue
out, signing "Ray" on the glass with BOTH pointer fingers at once; a snowman in the yard peeks in (the running device).
"Your left hand just wrote it...": his own eyes, inside: the left one glows orange. Dead stop. "BACKWARDS." The snowman, on
the other side of the glass, reads the backwards one just fine and nods. "And that hand can't even WRITE!": the same left
finger tries it on its own, the normal way: a squeaky, wobbling mess. "Now go HUGE.": one swing of the whole arm, a "Ray" as
big as the window; the flower pot goes. "Different muscles... SAME signature.": the little one lifts off, grows and lands on
the huge one: a match. "Your signature isn't in your hand...": he opens his hand and looks: a moth flies out. Silence.
"It's in your BRAIN!": the signature burns inside his head and runs down BOTH arms at once. The scanner: feet sticking out
of the tube, a big toe signs; the snowman holds the clipboard and drips. The scan: a HAND lights up in the brain. "Now sign
it with your NOSE!": his nose squeaks along the glass and meets the snowman's carrot. The last 0.7 s is frame 1 again (the
hook's state at negative time): the Short loops.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # the tight rules (5 Nov 2026): nothing after the last line, the loop within 1.0 s
DUR = T.duration
W, E, ev, find = T.W, T.E, T.ev, T.find

# words the voice says earlier or later than v3 stamped them (read off bin/word-stamps.py's picture and the band levels)
T.stamp("hook", "at ONCE!", [(2.11, 2.23)])
T.stamp("same", "SAME", [(1.24, 1.56)])
T.stamp("brain", "your BRAIN!", [(0.807, 1.027)])
T.stamp("toe", "Scientists", [(0.03, 0.73)])
T.stamp("lit", "lit up!", [(1.857, 2.177)])
T.stamp("button", "Now sign", [(0.036, 0.216)])
T.stamp("button", "with your", [(1.026, 1.186)])
T.stamp("button", "NOSE!", [(1.48, 2.49)])

i_write = find("And that hand")
i_huge = find("Now go")
i_same = find("SAME signature")
i_hand = find("Your signature")
i_brain = find("It's in your")
i_toe = find("Scientists")
i_lit = find("and the brain's")
i_btn = find("Now sign it")

SHOTS = [
    ("hook", None),               # C from the yard: him behind the fogged glass, both fingertips writing (frame 0: mid-stroke)
    ("hookb", "both hands"),      # M from the yard, wider: both names done on ONCE; the snowman leans in from the left
    ("answer", "Your left"),      # C his own eyes, inside: two hands, two names; the left one glows orange
    ("back", "BACKWARDS"),        # X the left one: it reads backwards (punch, hitstop)
    ("snow", None),               # M still inside: for the snowman, behind the glass, it reads fine (HI, RAY!); "that hand" comes up
    ("cant", "can't even"),       # X inside: the left fingertip alone, the normal way: a squeaky wobbling mess
    ("huge", "Now go"),           # M inside: the arm winds up, the pot on the sill sweats
    ("hugeb", "HUGE"),            # W inside: one swing of the whole arm, a name as big as the window; the pot goes
    ("same", "Different"),        # M inside: the little one (FINGERS) and the huge one (WHOLE ARM)
    ("sameb", "SAME signature"),  # W the little one grows and lands on the huge one: a match
    ("hand", "Your signature"),   # C his own eyes (the held shot): he opens his hand and looks inside: a moth
    ("brain", "It's in"),         # X from the yard: his eyes roll up; something glows under his hair (after the silence)
    ("brainb", "BRAIN"),          # M the signature burns in his head and runs down both arms (the biggest hit)
    ("toe", "Scientists"),        # whip, W the scanner room: bare feet out of the tube, the snowman with a clipboard
    ("toeb", "big TOE"),          # X the big toe signs
    ("lit", "and the"),           # M the scan: a hand appears in the brain: HAND AREAS; on "lit" it floods the room
    ("litb", "up!"),              # C on "up!": the room is flooded with its light: the snowman's jaw (and carrot) goes
    ("button", "Now sign it"),    # whip, M inside, from behind him: both hands behind his back, and his name appears on the glass; the snowman sees how
    ("buttonb", "your NOSE"),     # X on NOSE: there it is, squashed on the glass; the carrot comes in and meets it: boop
    ("loop", None),               # frame 1 again (the hook's state at negative time): the Short loops
]
special = {
    "snow": E("BACKWARDS.") + 0.06,
    "sameb": E("muscles...") - 0.03,      # the little one flies in the pause and lands on SAME
    "loop": E("NOSE!") + 0.04,
    "buttonb": W("NOSE!") - 0.07,             # the picture of it lands on the word (rule 8)
}

CHUNKS = [
    "Sign your name",
    "in the air,",
    "both hands / at ONCE!",
    "Your left hand",
    "just wrote it",
    "BACKWARDS.",
    "And that hand",
    "can't even WRITE!",
    "Now go",
    "HUGE.",
    "Different muscles...",
    "SAME signature.",
    "Your signature",
    "isn't in your hand...",
    "It's in your",
    "BRAIN!",
    "Scientists had people",
    "sign with their",
    "big TOE...",
    "and the brain's",
    "HAND areas",
    "lit",
    "up!",
    "Now sign it with your",
    "NOSE!",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"both": Y, "once": Y, "left": O, "backwards": O, "write": R, "huge": Y, "same": C, "signature": C,
         "brain": V, "brain's": V, "toe": Y, "hand": Y, "areas": Y, "nose": Y, "lit": Y, "up": Y}
DISPLAY = {}

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
# "that hand" and "your left hand": the word "hand" is only yellow where it carries the idea (the button of the hand block, the scan)
for cp in caps:
    for ln in cp["lines"]:
        for w in ln:
            if w["t"] == "HAND" and cp["start"] < W("Your signature") - 0.2:
                w["c"] = O
st = {s_["id"]: s_["start"] for s_ in shots}
en = {s_["id"]: s_["end"] for s_ in shots}

cues = {
    "sign": W("Sign your name"), "name": W("name in"), "air": W("air,"), "air_end": E("air,"), "both": W("both hands"),
    "hands": W("hands at"), "once": W("ONCE!"), "once_end": E("ONCE!"),
    "your": W("Your left"), "left": W("left hand"), "lhand": W("hand just"), "just": W("just wrote"), "wrote": W("wrote it"),
    "it": W("it BACKWARDS."), "it_end": E("it BACKWARDS."), "back": W("BACKWARDS."), "back_end": E("BACKWARDS."),
    "and": T.ws[i_write], "that": T.ws[i_write + 1], "thand": T.ws[i_write + 2], "cant": W("can't"), "even": W("even"),
    "write": W("WRITE!"), "write_end": E("WRITE!"),
    "now": T.ws[i_huge], "go": T.ws[i_huge + 1], "huge": W("HUGE."), "huge_end": E("HUGE."),
    "diff": W("Different"), "muscles": W("muscles..."), "muscles_end": E("muscles..."),
    "same": T.ws[i_same], "sig": T.ws[i_same + 1], "sig_end": T.we[i_same + 1],
    "your2": T.ws[i_hand], "sig2": T.ws[i_hand + 1], "isnt": W("isn't"), "in2": W("in your hand..."), "hand": W("hand...", 0, i_hand),
    "hand_end": E("hand...", 0, i_hand),
    "its": T.ws[i_brain], "in3": T.ws[i_brain + 1], "brain": W("BRAIN!"), "brain_end": E("BRAIN!"),
    "sci": T.ws[i_toe], "had": W("had"), "people": W("people"), "sign2": W("sign with their"), "with": W("with their"),
    "their": W("their"), "big": W("big"), "toe": W("TOE..."), "toe_end": E("TOE..."),
    "and2": T.ws[i_lit], "brains": W("brain's"), "harea": W("HAND areas"), "areas": W("areas"), "areas_end": E("areas"),
    "lit": W("lit up!"), "up": W("up!"), "up_end": E("up!"),
    "now2": T.ws[i_btn], "sign3": T.ws[i_btn + 1], "with2": W("with your NOSE!"), "your3": W("your NOSE!"), "nose": W("NOSE!"),
    "nose_end": E("NOSE!"), "end": DUR,
}
c = cues
order = ["sign", "both", "once", "your", "left", "wrote", "back", "and", "cant", "write", "now", "huge", "diff", "muscles", "same",
         "your2", "sig2", "isnt", "hand", "its", "brain", "sci", "sign2", "toe", "and2", "harea", "lit", "now2", "your3", "nose", "end"]
for a, b in zip(order, order[1:]):
    assert c[a] < c[b], f"cue order: {a} {c[a]} is not before {b} {c[b]}"

# ---- the writing: strokes (scenes.js follows the path; what is written = the path up to now).
#  H = the hook's pair (both hands at once: frame 0 is mid-stroke, and the loop shows the same moment at negative time)
cues["h0"], cues["h1"] = -0.95, c["once"] - 0.06           # both names begin before 0 and are finished as ONCE starts
#  W = the left finger on its own, the normal way (a mess): X shot
cues["w0"], cues["w1"] = st["cant"] - 0.30, c["write"] + 0.42
#  G = the huge one: a whole-arm swing
cues["g0"], cues["g1"] = c["huge"] - 0.10, c["huge"] + 0.86
#  S = the little one, by the fingers, while the huge one is already there
cues["s0"], cues["s1"] = st["same"] - 0.10, c["muscles"] - 0.02
#  T = the big toe's
cues["t0"], cues["t1"] = st["toe"] + 0.30, c["toe"] - 0.06
#  N = the nose's squeak
cues["n0"], cues["n1"] = st["button"] + 0.30, st["button"] + 0.90

# ---- the beats
cues["glowL"] = c["left"] - 0.02                    # the left one turns orange
cues["hush1"] = c["it_end"] + 0.03                  # the music stops
cues["sting1"] = c["back"] + 0.03                   # BACKWARDS lands (hitstop)
cues["read"] = st["snow"] + 0.16                    # the snowman follows the letters with its nose ...
cues["nod"] = st["snow"] + 0.13                     # ... and nods: HI, RAY!
cues["squeak"] = c["cant"] + 0.02
cues["mess"] = c["write"] - 0.08                    # the scrawl gives up: a drip runs down
cues["windup"] = c["go"] - 0.05
cues["now_end"] = c["now"] + 0.08
cues["crash"] = c["huge"] + 0.30                    # the flower pot is swept off the sill
cues["smash"] = c["huge_end"] + 0.03                    # ... and lands
cues["tagS"] = c["diff"] + 0.02                     # FINGERS
cues["tagB"] = c["muscles"] + 0.02                  # WHOLE ARM
cues["hush2"] = c["muscles_end"] + 0.02
cues["fly"] = st["sameb"] + 0.02                    # the little one lifts off ...
cues["match"] = c["same"] + 0.05                    # the little one lands on the huge one
cues["grab"] = st["hand"] + 0.33                    # the name has flown into his palm: the fist closes on it
cues["open"] = c["isnt"] - 0.05                     # the hand opens
cues["moth"] = c["in2"] + 0.05                      # a moth
cues["hush3"] = c["hand_end"] + 0.05                # full silence before the payoff
cues["rollup"] = c["its"] + 0.02                    # his eyes roll up
cues["sting2"] = c["brain"] + 0.03                  # the signature lights up in his head (the biggest hit)
cues["run0"], cues["run1"] = c["brain"] + 0.36, c["brain"] + 0.98   # it runs down both arms
cues["toe_up"] = st["toe"] + 0.2
cues["hush4"] = c["toe_end"] + 0.03
cues["scan"] = c["harea"] - 0.03                    # the hand appears in the brain
cues["flood"] = c["lit"] - 0.02                     # its light floods the room
cues["drop"] = c["up"] + 0.13                       # the snowman's jaw drops ... and its carrot falls off
cues["press"] = c["sign3"] - 0.02                   # his nose lands on the glass (squish)
cues["duck"] = c["n1"] + 0.05                       # ... and he ducks: the whole name, and no hands
cues["snout"] = c["nose"] - 0.03                    # there it is
cues["boop"] = c["nose"] + 0.44                     # nose to carrot
cues["loop"] = st["loop"]

# ---- the camera and the light (the cinema kit; reference/visual.md "Camera and light craft")
CAMERA = {
    "hand": {"hook": 0.22, "hookb": 0.28, "answer": 0.3, "back": 0.3, "snow": 0.28, "cant": 0.4, "huge": 0.35, "hugeb": 0.45,
             "same": 0.25, "sameb": 0.28, "hand": 0.22, "brain": 0.3, "brainb": 0.3, "toe": 0.28, "toeb": 0.35, "lit": 0.28,
             "litb": 0.4, "button": 0.28, "buttonb": 0.28, "loop": 0.22},
    "whip": [[st["toe"], -1], [st["button"], 1]],
    "punch": [[c["back"] - 0.02, 1.13, en["back"] - 0.05], [c["brain"] - 0.02, 1.16, en["brainb"] - 0.05]],
    "tilt": [[c["cant"], c["write_end"], -3.0]],
    "hit": [[cues["sting1"], 4], [cues["match"], 3], [cues["sting2"], 5], [cues["boop"], 3]],
    "act": {"brow": [c["once"], c["its"], c["sign3"]]},
    "mood": [[0, "warm"], [st["hand"], "spot"], [st["brainb"], "warm"], [st["toe"], "cold"], [cues["flood"] - 0.08, "warm"], [st["button"], "warm"]],
    "air": {"hook": {"kind": "snow", "amount": 0.5}, "hookb": "snow", "answer": "dust", "back": "dust", "snow": "dust", "cant": "dust",
            "huge": "dust", "hugeb": "dust", "same": "dust", "sameb": "sparkle", "hand": "dust", "brain": "snow", "brainb": "sparkle",
            "toe": "haze", "toeb": "dust", "lit": "dust", "litb": "sparkle", "button": "dust", "buttonb": "snow",
            "loop": {"kind": "snow", "amount": 0.5}},
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
for s_ in shots:
    print(f'  {s_["id"]:9s} {s_["start"]:6.2f} -> {s_["end"]:6.2f}  ({s_["end"] - s_["start"]:.2f} s)')
