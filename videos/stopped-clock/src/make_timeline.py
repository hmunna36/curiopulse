"""Edit timeline for the Look at This Clock. Did It FREEZE? 🕐 Short.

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
    ("hook", None),            # THE TEST (DEMO opening, story.md §2): frame 0 is the illusion alone: the red signal lamp (the
                               # dot, ringed) top left, the station clock big bottom right, its red second hand ticking ONCE A
                               # SECOND, silently and honestly; "STARE AT THE DOT" on screen from frame 0. "jump": the ring hops
                               # to the clock; a tick lands just before the eyes do, so the hand sits still for a full second
                               # after they land (the stopped clock). The clock never moves on screen from the jump to the
                               # second tick: a target that moves during the eyes' jump kills the illusion (Yarrow 2001). He
                               # rises into the bottom left after the second tick, staring up, tapping his watch.
    ("answer", "Relax."),      # whip: low close-up, the clock up right; he looks down at his wristwatch and the pigeon on the
                               # clock walks; he looks back up on "brain" and it freezes mid-step (statues). The flash-forward
    ("edited", "edited time."),  # extreme close-up of his eyes; EDITED stamps onto the clock at "time." (punch, hitstop)
    ("again", "Jump again."),  # high medium-wide: the dot up left, the clock right, him below: the viewer re-does the test, his
                               # eyes hop dot -> clock; cut_see: his eyes huge, hopping again, a ghost smear with a "?" between
    ("nope", "Nope."),         # the pigeon on the clock, close: it shakes its head
    ("cut", "Your brain cuts"),  # the film strip of what his eyes sent (dot, dot, BLUR x3, clock, clock) over the halt; the
                               # scissors snip the blur out and it drops away
    ("fill", "and fills"),     # closer on the hole: the clock frame is copied into it, three times (the pigeon frozen in each)
    ("payoff", None),          # the longest shot: him beside the clock, the felt second under it (the copied bit + the
                               # real second); "STUCK.": the hand shivers, glued; STUCK! burst (hitstop, tilt)
    ("weird", None),           # whip: his brain pops up on his head, one hand raised: I SWEAR (SCIENTISTS THINK tag)
    ("before", "you saw the clock..."),  # the timeline: the brain drags the SAW CLOCK flag back before EYES MOVE
    ("looked", "before you LOOKED."),  # the sting: his eyes still on the dot, the pigeon freezes BEFORE he looks; LOOKED: his
                               # eyes jump to it (punch-in)
    ("button", "Go on."),      # the hook's framing at negative time: he sinks out of frame, the ring goes back to the dot and
                               # STARE AT THE DOT comes back, so the last frame is frame 0
]
# v3 gave "Scientists" a late time (20.53; the voice starts at 20.10): move it onto the take's real onset
_i_sci = T.find("Scientists think")
T.ws[_i_sci] = T.words[_i_sci]["start"] = T.first_loud(T.block("weird")["start"])
# v3 aligned "See" 0.12 s early (its voice starts at 9.92 s: T.bursts); put "See any" on the burst
_i_see = T.find("See any blur")
T.ws[_i_see] = T.words[_i_see]["start"] = round(T.bursts(9.4, 11.2)[0][0] - 0.06, 3)
T.we[_i_see] = T.words[_i_see]["end"] = round(T.ws[_i_see] + 0.13, 3)
T.ws[_i_see + 1] = T.words[_i_see + 1]["start"] = T.we[_i_see]
special = {
    "payoff": T.W("clock...", s=T.find("Extra clock...")) - 0.06,   # "Extra" lands on the three copies (fill); cut on "clock..."
    "weird": T.E("STUCK.") + 0.32,   # the whip into the weirdest fact lands in the gap after the sting
}

CHUNKS = [
    "Stare at / the dot.", "Now... jump to / the CLOCK!", "It froze, / right?",
    "Relax.", "Your brain / just...", "edited time.",
    "Jump again.", "See any blur / on the way?", "Nope.",
    "Your brain / cuts the blur out...", "and fills / the hole", "with clock.",
    "Extra clock...", "so it looks / STUCK.",
    "Scientists think", "it even swears", "you saw / the clock...", "before you / LOOKED.",
    "Go on.", "Look again.",
]
Y, O, C, R, G, B, V, S, PK = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"], P["P"]
COLOR = {"dot": R, "clock": Y, "froze": C, "brain": PK, "edited": Y, "blur": V, "nope": R, "cuts": O, "hole": V,
         "extra": G, "stuck": R, "scientists": B, "swears": O, "looked": Y, "again": G}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings (P[\"P\"], not P)"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)

W, E, find = T.W, T.E, T.find
iA = find("Your brain just")
iC = find("Your brain cuts")
iX = find("Extra clock...")
iS = find("you saw the clock...")
iJ = find("Jump again.")
iB = find("before you LOOKED.")
iL = find("Look again.")
cues = {
    "stare": W("Stare"), "dot": W("dot."), "dot_end": E("dot."), "now": W("Now..."), "jump": W("jump to"),
    "clock1": W("CLOCK!"), "clock1_end": E("CLOCK!"), "froze": W("It froze"), "right": W("right?"), "right_end": E("right?"),
    "relax": W("Relax."), "relax_end": E("Relax."), "your_a": W("Your", s=iA), "brain1": W("brain", s=iA),
    "just": W("just...", s=iA), "edited": W("edited"), "time": W("time."), "time_end": E("time."),
    "jump2": W("Jump", s=iJ), "again1": W("again.", s=iJ), "again1_end": E("again.", s=iJ), "see": W("See"),
    "blur1": W("blur on"), "way": W("way?"), "way_end": E("way?"), "nope": W("Nope."), "nope_end": E("Nope."),
    "your_c": W("Your", s=iC), "cuts": W("cuts"), "blur2": W("blur out..."), "out": W("out..."), "out_end": E("out..."),
    "and": W("and fills"), "fills": W("fills"), "hole": W("hole"), "with": W("with clock."),
    "clock2": W("clock.", s=find("with clock.")), "clock2_end": E("clock.", s=find("with clock.")),
    "extra": W("Extra", s=iX), "clock3": W("clock...", s=iX), "clock3_end": E("clock...", s=iX), "so": W("so it"),
    "looks": W("looks"), "stuck": W("STUCK."), "stuck_end": E("STUCK."),
    "sci": W("Scientists"), "think": W("think"), "swears": W("swears"), "swears_end": E("swears"),
    "you_saw": W("you", s=iS), "saw": W("saw", s=iS), "clock4": W("clock...", s=iS), "clock4_end": E("clock...", s=iS),
    "before": W("before", s=iB), "looked": W("LOOKED."), "looked_end": E("LOOKED."),
    "go": W("Go on."), "on_end": E("on.", s=find("Go on.")), "look": W("Look", s=iL), "again2": W("again.", s=iL),
    "again2_end": E("again.", s=iL),
}
D = T.duration
# the test's clock: one tick every 1.0 s, a tick 0.20 s after "jump" starts, so it lands just BEFORE the eyes get there
# and the hand then sits still for a whole second after they land (the stopped clock). Ticks run on at the same rate
# all through, and the button's clock (at negative time) runs straight into frame 0's.
cues["tick0"] = round(cues["jump"] + 0.20, 3)
cues["ring_hop"] = round(cues["jump"] - 0.02, 3)                      # the ring leaves the dot for the clock
cues["tick1"] = round(cues["tick0"] + 1.0, 3)                         # the second tick: the clock moves on
cues["rise"] = round(cues["tick1"] + 0.06, 3)                         # he rises into the frame after it
cues["walk0"] = round(cues["relax"] + 0.05, 3)                        # he looks down at his watch: the pigeon walks
cues["freeze1"] = round(cues["brain1"] + 0.10, 3)                     # he looks back up: it freezes mid-step
cues["stamp"] = round(cues["time_end"] + 0.01, 3)                      # EDITED slams on just after the word
cues["hop_a"] = round(cues["again1"] + 0.02, 3)                       # again: his eyes jump dot -> clock
cues["cut_see"] = round(cues["see"] - 0.06, 3)                        # the camera jumps to his eyes
cues["hop_b"] = round(cues["see"] + 0.20, 3)                          # back to the dot
cues["hop_c"] = round(cues["blur1"] + 0.06, 3)                        # and to the clock again: no blur on the way
cues["shake"] = round(cues["nope"] - 0.02, 3)
cues["snip1"] = round(cues["cuts"] + 0.08, 3)                         # the scissors close on the strip's left cut
cues["snip2"] = round(cues["out"] - 0.02, 3)                          # and on its right cut
cues["drop"] = round(cues["out"] + 0.12, 3)                           # the blur frames fall away
cues["paste1"] = round(cues["fills"] + 0.02, 3)
cues["paste2"] = round(cues["hole"] + 0.02, 3)
cues["paste3"] = round(cues["clock2"] + 0.02, 3)
cues["grow"] = round(cues["clock3"] - 0.05, 3)                        # the copied bit grows onto the felt second
cues["stuck_hit"] = round(cues["stuck"] + 0.10, 3)                    # STUCK! lands
cues["brain_up"] = round(cues["sci"] - 0.02, 3)
cues["oath"] = round(cues["swears"] + 0.02, 3)                        # its hand goes up
cues["drag"] = round(cues["clock4"] - 0.05, 3)                        # the SAW CLOCK flag is dragged back
cues["drag_end"] = round(cues["clock4_end"] + 0.15, 3)
cues["freeze3"] = round(cues["before"] + 0.12, 3)                     # the pigeon freezes BEFORE he looks
cues["hop_d"] = round(cues["looked"] + 0.02, 3)                       # his eyes jump to it
cues["sink"] = round(cues["on_end"] + 0.04, 3)                        # he sinks out of the frame (in the pause)
cues["dare_back"] = round(cues["again2_end"] - 0.05, 3)               # STARE AT THE DOT is back for the loop
cues["blinks"] = [round(cues["right_end"] + 0.25, 3), round(cues["relax_end"] + 0.06, 3), round(cues["way_end"] + 0.12, 3),
                  round(cues["clock3_end"] + 0.1, 3), round(cues["think"] - 0.06, 3), round(cues["on_end"] + 0.08, 3)]
_order = ["stare", "dot", "dot_end", "now", "ring_hop", "jump", "tick0", "clock1", "clock1_end", "froze", "tick1", "rise",
          "right", "right_end", "relax", "walk0", "relax_end", "your_a", "brain1", "freeze1", "just", "edited", "time", "time_end", "stamp",
          "jump2", "again1", "hop_a", "again1_end", "cut_see", "see", "hop_b", "blur1", "hop_c", "way", "way_end",
          "shake", "nope", "nope_end", "your_c", "cuts", "snip1", "snip2", "out", "drop", "out_end", "and", "fills", "paste1",
          "hole", "paste2", "with", "clock2", "paste3", "clock2_end", "extra", "grow", "clock3", "clock3_end", "so", "looks",
          "stuck", "stuck_hit", "stuck_end", "brain_up", "sci", "think", "swears", "oath", "swears_end", "you_saw", "saw",
          "drag", "clock4", "clock4_end", "drag_end", "before", "freeze3", "looked", "hop_d", "looked_end", "go", "on_end",
          "sink", "look", "again2", "dare_back", "again2_end"]
_bad = [(a, cues[a], b, cues[b]) for a, b in zip(_order, _order[1:]) if not cues[a] < cues[b]]
assert not _bad, f"cues out of order: {_bad}"

_st = {s_["id"]: s_["start"] for s_ in shots}
_LEAF = lambda k: {"kind": k, "col": "#2C6B30", "lit": "#66B24E"}
_GRASS = lambda k: {"kind": k, "col": "#2E7030", "lit": "#6CBB4C"}
CAMERA = {
    "hand": {"hook": 0.18, "answer": 0.3, "edited": 0.25, "again": 0.25, "nope": 0.35, "cut": 0.2, "fill": 0.2, "payoff": 0.25,
             "weird": 0.3, "before": 0.25, "looked": 0.35, "button": 0.18},
    "whip": [[_st["answer"], -1], [_st["weird"], 1], [_st["button"], -1]],
    "punch": [[cues["time"] - 0.03, 1.2], [cues["looked"] - 0.03, 1.2]],
    "tilt": [[cues["stuck"] - 0.05, cues["stuck_end"] + 0.06, 3.0]],
    "hit": [[round(cues["stamp"] + 0.12, 3), 4], [round(cues["stuck_hit"] + 0.12, 3), 4]],
    "act": {"brow": [cues["relax"] + 0.05, cues["edited"] + 0.05, cues["stuck"] + 0.05, cues["looked"] + 0.08]},
    "mood": [[0, "day"], [cues["your_c"] - 0.1, "shade"], [cues["extra"] - 0.05, "warm"], [cues["sci"] - 0.05, "dusk"],
             [cues["go"] - 0.1, "day", 0.3]],
    "fg": {"answer": _LEAF("leaves-tr"), "again": _GRASS("grass-b"), "payoff": _GRASS("grass-br"), "weird": _GRASS("grass-br"),
           "looked": _LEAF("leaves-tr")},
    "air": {"hook": {"kind": "pollen", "amount": 0.6}, "answer": "pollen", "edited": {"kind": "sparkle", "amount": 0.4},
            "again": {"kind": "dust", "amount": 0.4}, "nope": "pollen", "cut": {"kind": "sparkle", "amount": 0.4},
            "fill": {"kind": "sparkle", "amount": 0.5}, "payoff": {"kind": "dust", "amount": 0.5}, "weird": "pollen",
            "before": {"kind": "pollen", "amount": 0.5}, "looked": "pollen", "button": {"kind": "pollen", "amount": 0.6}},
    "flash": [[round(cues["relax_end"] + 0.02, 3), 0.6, round(cues["stuck_hit"] - 0.02, 3), {"win": [250, 650, 140], "at": [738, 916], "zoom": 1.25}]],
}
T.write(shots, caps, cues, camera=CAMERA)
# the numbers to read before any picture is built (qa.py checks them on the MP4; fixing them now is free)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
