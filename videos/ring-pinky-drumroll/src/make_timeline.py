"""Edit timeline for the Can Your RING and Pinky Do a Drumroll? 🥁 Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.

The story: at the picnic table at dusk (two-beats' camp) his right hand drums a fast drumroll with index and middle; the
kettle on its stove across the table bobs its lid along. Ring and pinky take over: slow, clumsy, clunking (the kettle
yawns). "Handcuffed": steel cuffs click shut round ring and pinky. "Feel your pinky get dragged along?": every ring tap
drags the pinky down (the kettle has fallen asleep). Under the skin (the hand turns to glass): a thick STRAP ties their
two cords together; index and middle have barely a THREAD. "One study even tested expert pianists": a bow tie pops on,
a roll-up piano unrolls on the cloth; index and middle trill fast... ring and pinky trill slow, stumble, stop: silence:
STILL SLOWER. "Now try the OTHER hand": his left hand starts its drumroll while the kettle wakes up and rattles a perfect
drumroll with its lid (the device reversed); the last half second is frame 1 again (the loop).
"""
import random
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # the tight rules (5 Nov 2026): nothing after the last line, the loop within 1.0 s
DUR = T.duration
W, E, ev, find = T.W, T.E, T.ev, T.find

i_still = find("Ring and pinky", find("pianists"))       # the second "ring and pinky" (the hook has the first)

SHOTS = [
    ("hook", None),               # C: his right hand on the gingham, index + middle drumming fast; the kettle bobs behind
    ("hookb", "Now"),             # X, low at the table's edge: ring and pinky take over: slow, clumsy (RING + PINKY)
    ("hookc", "Slower, right?"),  # M from the kettle's side: his face side-eyes his slow hand; the kettle yawns
    ("cuffs", "Those two"),       # C on ring and pinky: steel handcuffs swing in and CLICK on "handcuffed" (punch-in)
    ("dragged", "Keep drumming"), # M high, from his right: he keeps drumming, cuffed; the kettle has fallen asleep (Z)
    ("draggedb", "Feel your"),    # X side: each ring tap drags the pinky down (DRAGGED!)
    ("strap", "Under your skin"), # C from his eyes: the hand turns to glass, four cords on its back
    ("strapc", "a thick strap"),  # X down on the back of the hand: a thick yellow STRAP between ring and pinky cords
    ("strapb", "ties their"),     # C: a ring tap yanks the strap, the pinky's cord goes along (beads), the pinky dips
    ("thread", "Index and"),      # C, pan across: index and middle drum fast, between their cords only a thin THREAD
    ("threadb", "Barely"),        # X the thread flaps, FAST ✓
    ("pianists", "One study"),    # whip, M front: a bow tie pops on him, a roll-up piano unrolls under his hand
    ("pianistsb", "expert pianists"),  # C on the keys: index and middle trill fast (EXPERT PIANISTS)
    ("still", None),              # the held shot: ring and pinky trill, slow, stumble, stop; silence
    ("stillb", "STILL slower"),   # punch: STILL SLOWER stamps on the keys (the biggest hit)
    ("button", "Now try"),        # whip, M front: he lifts his right hand; his left hand rises to try; the kettle wakes
    ("buttonb", "OTHER hand"),    # C: the kettle rattles a perfect drumroll with its lid; his left index + middle start
    ("loop", None),               # frame 1 again (the hook's state at negative time): the Short loops
]
special = {
    "still": E("pianists...") + 0.08,     # the held shot (the longest) starts as "pianists..." ends
    "loop": DUR - 0.5,
}

CHUNKS = [
    "Drumroll your / first two fingers.",
    "Now...",
    "ring and pinky.",
    "Slower, right?",
    "Those two are...",
    "handcuffed.",
    "Keep drumming.",
    "Feel your pinky",
    "get dragged along?",
    "Under your skin,",
    "a thick strap",
    "ties their cords together.",
    "Index and middle?",
    "Barely a thread.",
    "One study even tested",
    "expert pianists...",
    "Ring and pinky...",
    "STILL slower.",
    "Now try the",
    "OTHER hand.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"drumroll": Y, "first": C, "two": C, "fingers": C, "ring": O, "pinky": O, "slower": R, "handcuffed": Y,
         "drumming": Y, "dragged": R, "skin": C, "thick": Y, "strap": Y, "together": Y, "index": C, "middle": C,
         "thread": C, "barely": C, "study": V, "expert": V, "pianists": V, "still": R, "other": Y, "hand": Y}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values())

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}
en = {s_["id"]: s_["end"] for s_ in shots}

cues = {
    "drumroll": W("Drumroll"), "first": W("first two"), "fingers": W("fingers."), "fingers_end": E("fingers."),
    "now": W("Now"), "ring": W("ring and"), "pinky": W("pinky."), "pinky_end": E("pinky."),
    "slower": W("Slower,"), "right": W("right?"), "right_end": E("right?"),
    "those": W("Those"), "are": W("are..."), "cuffed": W("handcuffed."), "cuffed_end": E("handcuffed."),
    "keep": W("Keep"), "drumming": W("drumming."), "feel": W("Feel"), "pinky2": W("pinky get"), "dragged": W("dragged"),
    "along": W("along?"), "along_end": E("along?"),
    "under": W("Under"), "skin": W("skin,"), "thick": W("thick"), "strap": W("strap"), "ties": W("ties"),
    "cords": W("cords"), "together": W("together."), "together_end": E("together."),
    "index": W("Index"), "middle": W("middle?"), "barely": W("Barely"), "thread": W("thread."), "thread_end": E("thread."),
    "one": W("One study"), "study": W("study"), "even": W("even"), "tested": W("tested"), "expert": W("expert"),
    "pianists": W("pianists..."), "pianists_end": E("pianists..."),
    "ring2": T.ws[i_still], "pinky3": T.ws[i_still + 2], "pinky3_end": T.we[i_still + 2],
    "still": W("STILL"), "slower2": W("slower.", 0, find("STILL")), "slower2_end": E("slower.", 0, find("STILL")),
    "now2": W("Now try"), "try": W("try"), "other": W("OTHER"), "hand": W("hand."), "hand_end": E("hand."),
    "end": DUR,
}
c = cues
assert c["ring2"] > c["pianists"] > c["one"] and c["pinky3"] > c["ring2"], "the second 'ring and pinky' is wrong"
assert c["now2"] > c["slower2"] > c["still"], "the button's cues are out of order"

# ---- the taps: one list per finger (right hand I M R L, left hand lI lM lR lL), each a list of times (s) when the
# fingertip lands. The picture (scenes.js: the finger arcs up and down between its own taps) and the sound (audio.py: a
# knock on the table, a note on the keys) both come from these lists. The loop: frame 0 repeats the end, so the hook's
# index-middle roll starts before 0 (taps at negative time; audio.py plays those in the last half second as well).
rng = random.Random(1215)
taps = {k: [] for k in ("I", "M", "R", "L", "lI", "lM", "lR", "lL")}
keys = {k: [] for k in ("I", "M", "R", "L")}        # which taps land on the piano keys (the trills)


def roll(a, b, t0, t1, per, jit=0.0, lag=0.5, stumble=0, onkeys=False):
    """alternate taps of finger a and finger b from t0 to t1: a at t0 + n*per, b half a period later (lag), with timing
    jitter (s) and every `stumble`-th pair landing together (a clunk)"""
    n, t = 0, t0
    while t < t1:
        ta = t + (rng.uniform(-jit, jit) if jit else 0)
        tb = t + per * lag + (rng.uniform(-jit, jit) if jit else 0)
        if stumble and n % stumble == stumble - 1:
            tb = ta + 0.03                                  # both land at once: CLUNK
        for f, tt in ((a, ta), (b, tb)):
            if tt < t1:
                taps[f].append(round(tt, 3))
                if onkeys:
                    keys[f].append(round(tt, 3))
        n += 1
        t = t0 + n * per


FAST, SLOW = 0.19, 0.37            # seconds between one finger's taps: index-middle about 10.5 taps a second, ring-pinky 5.4
# 1. the hook: index + middle, fast (it runs on from before 0: the loop), until "Now..."
roll("I", "M", -1.33, c["now"] - 0.08, FAST)
# 2. ring + pinky from "ring", slow and clumsy, through the cuffs, the drag and the glass, until "Index"
roll("R", "L", c["ring"] - 0.04, c["index"] - 0.3, SLOW, jit=0.035, lag=0.56, stumble=5)
# 3. index + middle again, free and fast (the thread), until "One study"
roll("I", "M", c["index"] - 0.02, c["one"] - 0.25, FAST)
# 4. the piano: index + middle trill fast on the keys (EXPERT PIANISTS) ...
roll("I", "M", c["expert"] - 0.12, c["ring2"] - 0.2, FAST * 0.9, onkeys=True)
# ... ring + pinky trill slower, stumble, and stop dead before STILL (the silence) ...
roll("R", "L", c["ring2"] - 0.02, c["pinky3_end"] + 0.02, SLOW * 0.95, jit=0.03, lag=0.55, stumble=4, onkeys=True)
# ... and plod on after the sting
roll("R", "L", c["slower2"] + 0.05, c["now2"] - 0.25, SLOW * 1.05, jit=0.03, lag=0.55, onkeys=True)
# 5. the button: the left hand tries: its index + middle start a roll; it runs into frame 1 (the right hand's roll)
roll("lI", "lM", c["other"] + 0.05, st["loop"] - 0.02, FAST)
for f in taps:
    taps[f].sort()
cues["taps"] = taps
cues["keys"] = keys
cues["FAST"], cues["SLOW"] = FAST, SLOW
# the rolls as windows (scenes.js: how high a finger lifts between taps, and when it rests)
cues["rolls"] = [
    ["IM", -1.4, c["now"] - 0.08], ["RL", c["ring"] - 0.04, c["index"] - 0.3], ["IM", c["index"] - 0.02, c["one"] - 0.25],
    ["IMk", c["expert"] - 0.12, c["ring2"] - 0.2], ["RLk", c["ring2"] - 0.02, c["pinky3_end"] + 0.02],
    ["RLk", c["slower2"] + 0.05, c["now2"] - 0.25], ["lIM", c["other"] + 0.05, st["loop"] - 0.02],
]

# ---- the other beats
cues["cuff_in"] = c["are"] - 0.1                    # the cuffs swing in on "are..."
cues["click"] = c["cuffed"] + 0.05                  # ... and CLICK shut on "handcuffed" (the punch)
cues["yawn"] = c["right"] - 0.05                    # the kettle yawns at the slow roll (device beat 1: set up)
cues["sleep"] = c["keep"] + 0.1                     # the kettle has fallen asleep (beat 2: it escalates)
cues["glass"] = c["under"] + 0.1                    # the hand turns to glass
cues["cords_on"] = c["skin"] - 0.05                 # the four cords on the back of the hand
cues["strap_on"] = c["strap"] - 0.16                # the STRAP lights up between ring and pinky
cues["thread_on"] = c["thread"] - 0.08              # the THREAD between index and middle
cues["glass_off"] = st["pianists"] - 0.02           # back to skin at the whip
cues["bowtie"] = c["study"] + 0.05                  # the bow tie pops on
cues["unroll"] = c["tested"] - 0.05                 # the roll-up piano unrolls on the cloth
cues["stop"] = c["pinky3_end"] + 0.03               # the trill stops dead: full silence before the sting
cues["sting"] = c["still"] + 0.02                   # STILL: the stamp (hitstop, the biggest hit)
cues["lift"] = c["now2"] + 0.05                     # his right hand lifts off the keys
cues["left_up"] = c["other"] - 0.25                 # his left hand rises, ready
cues["wake"] = c["try"] - 0.05                      # the kettle wakes, boils ...
cues["lidroll"] = c["other"] - 0.1                  # ... and rattles a perfect drumroll with its lid (beat 3: reversed)
cues["lidroll_end"] = st["loop"] - 0.05
cues["loop"] = st["loop"]

# the flash-forward: the payoff's own moment (STILL SLOWER on the keys, his bow tie) in a window over the test, in the
# pause of "Those two are..." (not on the punch word)
FLASH_AT = c["still"] + 0.22

# ---- the camera and the light (the cinema kit; reference/visual.md "Camera and light craft")
CAMERA = {
    "hand": {"hook": 0.25, "hookb": 0.3, "hookc": 0.3, "cuffs": 0.25, "dragged": 0.3, "draggedb": 0.3, "strap": 0.2,
             "strapc": 0.2, "strapb": 0.22, "thread": 0.22, "threadb": 0.25, "pianists": 0.28, "pianistsb": 0.25,
             "still": 0.18, "stillb": 0.3, "button": 0.3, "buttonb": 0.3, "loop": 0.25},
    "whip": [[st["hookc"], 1], [st["pianists"], -1], [st["button"], 1]],
    "punch": [[c["cuffed"] - 0.02, 1.15, en["cuffs"] - 0.05], [c["still"] - 0.02, 1.16, en["stillb"] - 0.05]],
    "tilt": [[c["ring"] + 0.3, st["hookc"] - 0.05, -3.0]],
    "hit": [[cues["click"], 4], [cues["sting"], 4]],
    "act": {"brow": [c["slower"], c["feel"], c["now2"]]},
    "mood": [[0, "dusk"], [st["pianists"], "warm"], [st["button"], "dusk"]],
    "fg": {"hookc": "branch-tl", "dragged": "branch-tr", "pianists": "branch-tl", "button": "branch-tr"},
    "air": {"hook": {"kind": "embers", "amount": 0.5}, "hookb": "embers", "hookc": "embers", "cuffs": "embers",
            "dragged": "embers", "draggedb": "embers", "strap": "sparkle", "strapc": "sparkle", "strapb": "sparkle",
            "thread": "sparkle", "threadb": "sparkle", "pianists": "embers", "pianistsb": "embers", "still": "embers",
            "stillb": "embers", "button": "embers", "buttonb": "embers", "loop": {"kind": "embers", "amount": 0.5}},
    "flash": [[c["those"] + 0.02, 0.6, FLASH_AT, {"win": [790, 690, 165], "zoom": 1.3, "at": [540, 980]}]],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
print("taps: " + ", ".join(f"{k} {len([x for x in v if 0 <= x < DUR])}" for k, v in taps.items()))
for s_ in shots:
    print(f'  {s_["id"]:9s} {s_["start"]:6.2f} -> {s_["end"]:6.2f}  ({s_["end"] - s_["start"]:.2f} s)')
