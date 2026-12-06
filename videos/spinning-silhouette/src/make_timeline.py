"""Edit timeline for the "Can You Make Him Spin the OTHER Way?" Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
An ILLUSION test, opening arm DEMO (story.md §2, "The opening test of 17 Nov 2026"): frame 0 is the illusion alone, already
running: the hiker's black silhouette pirouetting on a rock spire against the low sun, his swinging foot ringed, the dare
FLIP / HIS SPIN on screen and spoken from 0.1 s ("Make him spin the other way").
The place: Sundown Spire above a sea of pink cloud (summit.js); the hiker is a 3D model drawn as a true orthographic
silhouette (spin3d.js), so it really does turn both ways. Reading A (orange) = clockwise from above, the camera above him;
reading B (cyan) = the mirror reading, from below. The running device: the goat on the next spire, who watches him spin
(set up), flips him at will by just picking (escalate), and at the button lies on its back to look UP at him (reverse).
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # the tight rules (5 Nov 2026): 25-30 s, nothing after the last line
# v3 put both "See"s before their vowels (only the "s" hiss, above the speech band, sat in the word's window): move the
# words of these two phrases onto their own bursts of speech-band energy (narration.md, "A whole phrase can be aligned early")
# ("See his" is one burst, so retime() cannot split it: the word "See" starts 0.04 s before the first speech-band burst
# after its aligned start and ends where "his" starts.)
for _ph in ("See his face", "See his back"):
    _i = T.find(_ph)
    _b = T.bursts(T.ws[_i] - 0.02, T.ws[_i] + 0.3)
    if _b:
        T.ws[_i] = T.words[_i]["start"] = round(max(T.ws[_i], _b[0][0] - 0.04), 3)
        T.we[_i] = T.words[_i]["end"] = round(max(T.ws[_i] + 0.06, T.ws[_i + 1] - 0.005), 3)

SHOTS = [
    ("hook", None),             # CU, DEMO: the silhouette alone against the sun, the swinging foot ringed, FLIP HIS SPIN
    ("eyes", "Just"),           # MS, low: the spire opens up; the goat on its own spire, its eyes going round with him
    ("stuck", "Stuck"),         # ECU: the goat's face, eyes strained (punch); he spins small above it, unflipped
    ("twist", "Plot"),          # CU, 3/4 right, dutch tilt: the silhouette big; the flash-forward window (the eye from above)
    ("both", None),             # MS, whip: two rings round him, orange one way, cyan the other: BOTH (hitstop on ALREADY)
    ("picked", "You just"),     # MCU: the goat picks: its pupils flip, and so does its head's turning
    ("nofront", "A shadow"),    # CU, high: the silhouette with FRONT? tags on both sides
    ("face", "See his face"),   # MCU, low: CLICK, the light comes on: reading A, face to us, the orange ring
    ("this", "THIS way"),       # ECU: his face sweeping past, grinning; THIS WAY with the orange arrow (punch)
    ("back", "See his back"),   # MS, whip: reading B, the backpack to us, the cyan ring
    ("that", "THAT way"),       # CU: THAT WAY with the cyan arrow
    ("same", "Same shadow"),    # MS: A and B side by side, then both go black at once: = (the two shadows match)
    ("bet", None),               # MS -> high: the held shot: the camera cranes up over him; he lights up, reading A from above
    ("down", "DOWN"),           # top view: him from above like a ceiling fan; a giant eye looks down (hitstop)
    ("quiz", "Left brain"),     # CU, whip: the internet's BRAIN TEST card, the goat beside it
    ("myth", "Total"),          # MCU: MYTH stamped, the card crossed out; the goat eats it
    ("under", "Now picture"),   # MS, low: the goat flops on its back to look up at him
    ("under2", "lying"),        # CU, from below: reading B, his soles over us, the cyan ring
    ("loop", None),             # CU, frame 0's framing: black again, the ring and the dare back (the loop)
]
i_shadow2 = T.find("Same shadow")
special = {
    "eyes": T.W("Just") - 0.14,
    "both": T.W("he's") - 0.07,
    "loop": T.W("him", 0, T.find("UNDER him")) - 0.05,
    "bet": T.E("Same shadow", 1) + 0.06,   # the held crane starts right after "Same shadow." (rule 6: the longest shot)
}

CHUNKS = [
    "Make him spin",
    "the other way.",
    "Just with your",
    "EYES.",
    "Stuck?",
    "Plot twist...",
    "he's ALREADY",
    "spinning",
    "both ways.",
    "You just / picked one.",
    "A shadow",
    "has no front.",
    "See his face?",
    "He turns",
    "THIS way.",
    "See his back?",
    "THAT way.",
    "Same shadow.",
    "Your brain bets",
    "you're looking",
    "DOWN",
    "on him.",
    "Left brain,",
    "right brain / test?",
    "Total myth.",
    "Now picture",
    "yourself",
    "lying",
    "UNDER",
    "him.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"other": Y, "eyes": C, "stuck": R, "twist": V, "already": Y, "both": Y, "picked": O, "front": R, "face": O, "this": O,
         "back": C, "that": C, "same": Y, "down": Y, "myth": R, "under": C}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)

W, E, ev, find = T.W, T.E, T.ev, T.find
_st = {s_["id"]: s_["start"] for s_ in shots}
_en = {s_["id"]: s_["end"] for s_ in shots}
i_under = T.find("UNDER him")
cues = {
    "make": W("Make"), "spin": W("spin"), "other": W("other"), "way_end": E("way"),
    "just": W("Just"), "eyes_w": W("EYES"), "eyes_end": E("EYES"),
    "stuck": W("Stuck"), "stuck_end": E("Stuck"),
    "plot": W("Plot"), "twist": W("twist"), "twist_end": E("twist"),
    "hes": W("he's"), "already": W("ALREADY"), "already_end": E("ALREADY"), "spinning": W("spinning"), "both": W("both ways"), "ways_end": E("both ways", 1),
    "you": W("You just"), "picked": W("picked"), "one": W("one"), "one_end": E("one"),
    "a": W("A shadow"), "shadow": W("shadow"), "has": W("has"), "front": W("front"), "front_end": E("front"),
    "see1": W("See his face"), "face": W("face"), "face_end": E("face"), "he": W("He turns"), "turns": W("turns"),
    "this": W("THIS"), "this_end": E("THIS way", 1),
    "see2": W("See his back"), "back": W("back"), "back_end": E("back"), "that": W("THAT"), "that_end": E("THAT way", 1),
    "same": W("Same"), "shadow2": W("Same shadow", 1), "shadow2_end": E("Same shadow", 1),
    "your": W("Your brain"), "brain": W("brain"), "bets": W("bets"), "looking": W("looking"),
    "down": W("DOWN"), "down_end": E("DOWN"), "on": W("on him"), "him1": W("on him", 1), "him1_end": E("on him", 1),
    "left": W("Left"), "right": W("right brain"), "test": W("test"), "test_end": E("test"),
    "total": W("Total"), "myth": W("myth"), "myth_end": E("myth"),
    "now": W("Now"), "picture": W("picture"), "yourself": W("yourself"), "lying": W("lying"),
    "under": W("UNDER"), "under_end": E("UNDER"), "him2": W("him", 0, i_under), "him2_end": E("him", 0, i_under),
}
cues["last_end"] = T.words[-1]["end"]
# the hook (DEMO): the dare is up from frame 0; the goat's eyes go round from the cut
cues["goat_in"] = _st["eyes"] + 0.05
cues["strain"] = cues["eyes_w"] + 0.10           # the goat strains on "EYES"
cues["cut_goat"] = cues["eyes_w"] - 0.06          # cut inside "eyes": the goat, closer
cues["pop_stuck"] = cues["stuck"] + 0.05          # its eyes cross on "Stuck?"
cues["ff"] = cues["twist_end"] - 0.05             # the flash-forward, in the pause after "twist..."
cues["rings"] = cues["already"] - 0.04            # the two rings snap round him on "ALREADY"
cues["both_tag"] = cues["both"] - 0.04            # BOTH! (lands with the word)
cues["cut_both"] = cues["spinning"] - 0.05        # cut inside "both": closer, the two arrows either side of him
cues["goat_pick"] = cues["picked"] + 0.04         # the goat picks: its pupils jump the other way
cues["goat_flip"] = cues["one"] + 0.05            # ...and it flips him back: ding
cues["tags"] = cues["front"] - 0.02               # FRONT? tags on both sides
cues["click_a"] = _st["face"] + 0.10              # CLICK: the light comes on, reading A
cues["arrow_a"] = cues["this"] + 0.02             # THIS WAY
cues["click_b"] = _st["back"] + 0.12              # reading B
cues["arrow_b"] = cues["that"] + 0.02             # THAT WAY
cues["pair_in"] = _st["same"] + 0.04              # A and B side by side
cues["go_black"] = cues["shadow2"] + 0.02         # both go black at once on "shadow"
cues["crane0"] = _st["bet"] + 0.25                # the crane up over him...
cues["crane1"] = cues["looking"] + 0.30           # ...done
cues["eye_in"] = cues["down"] + 0.04              # the giant eye drops in, looking down at him
cues["card_in"] = _st["quiz"] + 0.06              # the card pops up
cues["stamp"] = cues["myth_end"] - 0.02          # MYTH lands as the word ends (the punchline's sound goes after the word)
cues["chomp"] = cues["stamp"] + 0.30              # the goat bites the card
cues["flop"] = cues["yourself"] - 0.05            # the goat flops onto its back
cues["drain"] = _st["loop"] + 0.02                # black again
cues["dare_back"] = cues["last_end"] + 0.10       # FLIP HIS SPIN pops back in for the loop
# acting (visual.md, "Acting and timing"): the goat blinks on its own (2 frames down, 1 held, 3 up), he blinks once in his
# close-up, and the answer's punchline gets a hitstop once both arrows have landed
cues["goat_blinks"] = [cues["goat_in"] + 0.62, cues["stuck"] - 0.30, cues["goat_pick"] + 0.42, cues["card_in"] + 0.80,
                       cues["test"] + 0.05, cues["chomp"] + 0.12, cues["flop"] + 0.55, _st["under2"] + 0.45]
cues["blink_this"] = cues["this"] + 0.22
cues["hit_both"] = cues["rings"] + 0.20
assert _st["twist"] < cues["ff"] and cues["ff"] + 0.5 < _en["twist"], "the flash-forward runs over the cut"
assert _st["eyes"] < cues["cut_goat"] < _en["eyes"] - 0.4, "the goat's cut"
assert _st["bet"] < cues["crane0"] < cues["crane1"] < _en["bet"], "the crane"
assert _en["bet"] - _st["bet"] <= 3.2, "the held shot runs over 3.2 s"

# ---- the camera and the light (the cinema kit; reference/visual.md "Camera and light craft")
CAMERA = {
    "hand": {"hook": 0.2, "eyes": 0.3, "stuck": 0.4, "twist": 0.35, "both": 0.3, "picked": 0.3, "nofront": 0.25, "face": 0.25, "this": 0.3,
             "back": 0.3, "that": 0.3, "same": 0.22, "bet": 0.2, "down": 0.35, "quiz": 0.3, "myth": 0.45, "under": 0.3, "under2": 0.3, "loop": 0.2},
    "whip": [[_st["both"], 1], [_st["back"], -1], [_st["quiz"], 1]],
    "punch": [[cues["stuck"] - 0.02, 1.18, _en["stuck"] - 0.12], [cues["this"] - 0.02, 1.16, _en["this"] - 0.1], [cues["under"] - 0.03, 1.14, _en["under2"] - 0.08]],
    "tilt": [[_st["twist"] + 0.02, _en["twist"] - 0.05, 3.0], [_st["myth"] + 0.02, _en["myth"] - 0.05, -3.0]],
    "hit": [[cues["hit_both"], 4], [cues["eye_in"] + 0.17, 4], [cues["stamp"] + 0.14, 4]],
    "act": {"brow": []},
    "mood": [[0, "day"], [cues["stuck"] - 0.05, "cold"], [cues["plot"] - 0.05, "warm"], [_st["face"] - 0.1, "spot"], [_st["bet"] - 0.1, "warm"],
             [_st["quiz"] - 0.1, "storm"], [_st["under"] - 0.1, "day"]],
    "fg": {"eyes": "rock-br", "picked": "rock-bl", "nofront": "rock-br", "back": "rock-bl", "bet": "rock-br", "quiz": "rock-bl", "under": "rock-br"},
    "air": {"hook": {"kind": "dust", "amount": 0.45}, "eyes": "dust", "stuck": {"kind": "dust", "amount": 0.5}, "twist": "dust", "both": {"kind": "sparkle", "amount": 0.35},
            "picked": "dust", "nofront": {"kind": "dust", "amount": 0.5}, "face": {"kind": "sparkle", "amount": 0.3}, "this": "dust", "back": {"kind": "sparkle", "amount": 0.3},
            "that": "dust", "same": {"kind": "sparkle", "amount": 0.35}, "bet": "dust", "down": {"kind": "haze", "amount": 0.6}, "quiz": "dust", "myth": {"kind": "embers", "amount": 0.5},
            "under": "dust", "under2": {"kind": "dust", "amount": 0.5}, "loop": {"kind": "dust", "amount": 0.45}},
    "lens": [],
    # the flash-forward: in the pause after "Plot twist...", the giant eye looking down on him from above, in a window
    "flash": [[cues["ff"], 0.5, cues["eye_in"] + 0.3, {"win": [292, 660, 168], "zoom": 0.95, "at": [540, 820]}]],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
