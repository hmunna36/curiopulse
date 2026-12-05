"""Edit timeline for the Which Way Does Your Hand Bend FURTHER? ✋ Short.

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
# the [excited] take's "SOOO" starts with a long hiss at 19.62 s and peaks at 20.0-20.1; "smooth" starts at about 20.42
# (the speech-band dip at 20.40). The aligner put "SO" at 20.03 and "smooth" at 20.22: move them onto the take.
T.retime("SO smooth", 19.6, 20.95)

SHOTS = [
    ("hook", None),                  # C  frame 0: his left hand up beside his face, palm to us, already tipping to the
                                     #    pinky side (screen right); a green arc traces how far it goes
    ("hookb", "now your THUMB"),     # M  low angle, the campsite darts night: the hand swings to the thumb side and STOPS
                                     #    short (BONK, a short red arc); the raccoon judge looks up from its cards
    ("answer", "Stuck already"),     # M  high two-shot: him straining at the stop; the raccoon holds up a card: 3
                                     #    (the flash-forward of the bullseye in a window, after "already?")
    ("door", "bony DOORSTOP"),       # C  his hand turns to glass where it stands: the forearm's thumb-side bone ends in a
                                     #    knob, a wrist bone BONKS into it: DOORSTOP (hitstop)
    ("bump", "Feel that"),           # X  his other hand's fingertip presses the bump on the thumb side of his wrist
    ("slam", "A wrist bone"),        # C  glass, the thumb side: the wrist bone slides along; cut_slam: X on the contact, BONK
    ("pinky", "Pinky side"),         # M  glass: the hand swings to the pinky side; that bone ends SHORT (cut_short: closer),
                                     #    a squishy cushion in the gap
    ("room", "Tons of room"),        # W  skin again, a wide swing to the pinky side, a long green arc; the raccoon: 7
    ("dart", "Now swing it"),        # C  from the side: the hand cocks back and toward the thumb (a dart in its pinch)
    ("aim", "diagonally"),           # M  the dartboard's view (THE HELD SHOT, about 2.8 s): practice swings along a gold
                                     #    diagonal, then he aims at us, one eye shut; the raccoon covers its eyes; silence
    ("smooth", None),                # X  the dart flies into the board: THUNK, bullseye (the biggest hit), held under
                                     #    "SOOO smooth"; cut_ten: the raccoon jumps up with its 10
    ("fav", "Your wrist's favorite"),# M  his grin; the hand flicks along the gold DART PATH again, smooth
    ("tools", "Stone tools"),        # W  whip: a cave wall in torchlight, a painted hunter flicks a stone the same way;
                                     #    the painted mammoth turns round; MAYBE? stamped
    ("button", "Thumb side"),        # C  whip back to the table: the thumb side again, BONK (cut_still: closer); the card
                                     #    drops; the last half second is frame 0's picture (the loop)
]
special = {"smooth": 19.5}           # the dart leaves his hand at 19.40 (after a held breath, full silence); the board as it flies

# caption chunks: EXACT consecutive word runs covering the whole narration, 1-5 words, "/" splits two lines. No chunk
# crosses a cut (a shot boundary or a cut_* cue).
CHUNKS = [
    "Tip your hand / to your pinky...",
    "now your THUMB.",
    "Stuck / already?",
    "You hit a",
    "bony",
    "DOORSTOP.",
    "Feel that / thumb-side bump?",
    "A wrist bone",
    "slams into it.",
    "Pinky side?",
    "The bone there",
    "stops short.",
    "Tons of room.",
    "Now swing it",
    "diagonally...",
    "like throwing / a dart.",
    "SO",
    "smooth.",
    "Your wrist's",
    "favorite move.",
    "Stone tools / might have",
    "shaped it.",
    "Thumb side?",
    "Still a / doorstop.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"thumb": R, "stuck": R, "doorstop": O, "bump": Y, "thumb-side": R, "slams": R, "pinky": G, "short": C,
         "room": G, "diagonally": Y, "dart": Y, "so": G, "smooth": G, "favorite": Y, "stone": O, "tools": O}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)

W, E, ev, find = T.W, T.E, T.ev, T.find
iH = find("Tip your hand")
iB = find("Thumb side Still")
cues = {
    # the hook
    "tip": T.ws[iH], "pinky0": W("pinky"), "pinky0_end": E("pinky"), "now1": W("now your THUMB"), "thumb1": W("THUMB"),
    "thumb1_end": E("THUMB"),
    # the answer
    "stuck": W("Stuck"), "already": W("already"), "already_end": E("already"), "you2": W("You hit"), "hit": W("hit a"),
    "bony": W("bony"), "door1": W("DOORSTOP"), "door1_end": E("DOORSTOP"),
    # the bump
    "feel": W("Feel that"), "tside": W("thumb-side"), "bump": W("bump"), "bump_end": E("bump"),
    "a2": W("A wrist bone"), "wrist2": W("wrist bone"), "bone2": W("wrist bone", 1), "slams": W("slams"),
    "slams_end": E("slams"), "into": W("into it"), "it2_end": E("into it", 1),
    # the pinky side
    "pinky2": W("Pinky side"), "side2_end": E("Pinky side", 1), "the3": W("The bone there"), "stops": W("stops short"),
    "short": W("short"), "short_end": E("short"), "tons": W("Tons"), "room": W("room"), "room_end": E("room"),
    # the diagonal and the dart
    "now3": W("Now swing"), "swing": W("swing"), "diag": W("diagonally"), "diag_end": E("diagonally"),
    "like": W("like throwing"), "throwing": W("throwing"), "dart_w": W("a dart", 1), "dart_end": E("a dart", 1),
    "so": W("SO smooth"), "smooth_w": W("smooth"), "smooth_end": E("smooth"),
    "your4": W("Your wrist's"), "favorite": W("favorite"), "move": W("move"), "move_end": E("move"),
    # the stone tools
    "stone": W("Stone tools"), "tools_w": W("tools"), "might": W("might"), "shaped": W("shaped"), "it3_end": E("shaped it", 1),
    # the button
    "thumb3": T.ws[iB], "side3_end": T.we[iB + 1], "still": T.ws[iB + 2], "door2": T.ws[iB + 4], "door2_end": T.we[iB + 4],
    "end": T.duration,
}
assert cues["now1"] < cues["stuck"] < cues["door1"] < cues["feel"] < cues["slams"] < cues["pinky2"] < cues["tons"] < cues["now3"] < cues["so"] < cues["your4"] < cues["stone"] < cues["thumb3"]
cues["jam1"] = cues["thumb1"] + 0.16           # the hook's swing to the thumb side hits the stop (BONK)
cues["card3"] = cues["stuck"] + 0.12           # the raccoon holds up its first card: 3 (device beat 1)
cues["ff"] = cues["already_end"] + 0.04        # the flash-forward starts in the gap after "already?"
cues["glass"] = cues["bony"] - 0.05            # his hand turns to glass where it stands
cues["bonk1"] = cues["door1_end"] + 0.02       # the wrist bone hits the doorstop just after the word (the hitstop)
cues["press"] = cues["feel"] + 0.12            # his fingertip presses the bump
cues["cut_slam"] = cues["slams"] - 0.06        # in on the contact
cues["bonk2"] = cues["slams"] + 0.12           # the wrist bone slams into the knob
cues["cut_short"] = cues["stops"] - 0.06       # closer on the short bone and its cushion
cues["squish"] = cues["short_end"] + 0.02     # the hand reaches the pinky stop and the cushion squishes (after "short.")
cues["card7"] = cues["tons"] + 0.08            # the raccoon's second card: 7 (device beat 2)
cues["release"] = 19.40                        # the dart leaves his hand (after the held breath, in full silence)
cues["thunk"] = 19.68                          # bullseye: the biggest hit, as the "SOOO" begins (its hiss is quiet)
cues["cut_ten"] = cues["smooth_end"] + 0.03    # the raccoon jumps up with its 10 (device beat 3: the reversal); the
#                                               bullseye stays on screen under "SOOO smooth"
cues["card10"] = cues["cut_ten"] + 0.06
cues["flick"] = cues["your4"] + 0.12           # he flicks along the dart path again
cues["cut_grin"] = cues["favorite"] - 0.06     # his eyes and grin, close (an extreme close-up)
cues["toss"] = cues["might"]                  # the painted hunter's stone leaves his hand
cues["bonk_m"] = cues["it3_end"] + 0.03        # the stone bonks the painted mammoth just after "it."; it turns round
cues["maybe"] = cues["might"] - 0.02           # MAYBE? is stamped on the wall
cues["cut_still"] = cues["still"] - 0.01       # closer for the last doorstop (with the caption's change)
cues["bonk3"] = cues["door2"] - 0.02           # the thumb side stops again (BONK, low under the word)
cues["back"] = cues["end"] - 0.62              # the hand swings back to frame 0's pinky-side tip (the loop)

sh = {s_["id"]: s_ for s_ in shots}
CAMERA = {
    "hand": {"hook": 0.25, "hookb": 0.3, "answer": 0.3, "door": 0.22, "bump": 0.25, "slam": 0.3, "pinky": 0.22,
             "room": 0.3, "dart": 0.3, "aim": 0.2, "smooth": 0.45, "fav": 0.3, "tools": 0.25, "button": 0.3},
    # whips at the story turns: out to the dartboard's view, out to the cave, back to the table for the button
    "whip": [[sh["aim"]["start"], 1], [sh["tools"]["start"], -1], [sh["button"]["start"], 1]],
    # punch-ins: the answer's punch (DOORSTOP), the bullseye, the last doorstop is NOT punched (the loop's last 0.5 s)
    "punch": [[cues["door1"] - 0.02, 1.16, sh["bump"]["start"] - 0.05], [cues["thunk"] - 0.03, 1.2, cues["cut_ten"] - 0.03]],
    # a dutch tilt when the wrist bone slams into the knob
    "tilt": [[cues["bonk2"] - 0.05, cues["it2_end"], -3.0]],
    # hitstops: the doorstop's BONK (the answer), the bullseye THUNK
    "hit": [[cues["bonk1"] + 0.04, 4], [cues["thunk"] + 0.03, 4]],
    "act": {"brow": [cues["jam1"] + 0.1, cues["door1"], cues["short"], cues["smooth_w"], cues["door2"]]},
    # the campsite at night is the base (frame 0 and the loop); cool inside the glass; warm for the bullseye; the cave's
    # torchlight is warm too; the night again before the button
    "mood": [[0, "night"], [cues["glass"], "cold"], [sh["room"]["start"], "night"], [cues["thunk"] - 0.05, "warm"],
             [sh["button"]["start"], "night"]],
    "fg": {"hookb": "leaves-tl", "answer": "grass-bl", "pinky": "bokeh-r", "room": "leaves-tl", "aim": "bokeh-l",
           "fav": "leaves-tr"},
    "air": {"hook": {"kind": "embers", "amount": 0.3}, "hookb": {"kind": "embers", "amount": 0.35},
            "answer": {"kind": "embers", "amount": 0.35}, "door": {"kind": "dust", "amount": 0.25},
            "bump": {"kind": "embers", "amount": 0.25}, "slam": {"kind": "dust", "amount": 0.25},
            "pinky": {"kind": "dust", "amount": 0.25}, "room": {"kind": "embers", "amount": 0.35},
            "dart": {"kind": "embers", "amount": 0.3}, "aim": {"kind": "embers", "amount": 0.3},
            "smooth": {"kind": "sparkle", "amount": 0.5}, "fav": {"kind": "sparkle", "amount": 0.4},
            "tools": {"kind": "embers", "amount": 0.45}, "button": {"kind": "embers", "amount": 0.3}},
    "lens": [],
    # the flash-forward (direction.md rule 4): in the gap after "already?", 0.6 s of the bullseye (the board's close-up,
    # the dart quivering), in a window up and to the left of the hand
    "flash": [[cues["ff"], 0.6, cues["thunk"] + 0.06, {"win": [850, 600, 125], "zoom": 1.25, "at": [540, 960]}]],
}
# no caption crosses a cut inside a shot either (T.captions only knows the SHOTS bounds): a chunk that is still up at a
# cut_<name> cue ends there ("smooth." was carried 0.5 s across cut_ten in render 3)
for _c in caps:
    for _k, _v in cues.items():
        if _k.startswith("cut_") and _c["start"] + 0.05 < _v < _c["end"]:
            _c["end"] = round(_v, 3)
T.write(shots, caps, cues, camera=CAMERA)
# the numbers to read before any picture is built (qa.py checks them on the MP4; fixing them now is free)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (the slots from 10 Nov 2026: 25-30 s passes, the tight arm; publish.json "length" says the arm)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the test: tell the viewer what to try, about "your" body)')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
print('shots:', ' '.join(f'{s_["id"]}@{s_["start"]:.2f}' for s_ in shots))
