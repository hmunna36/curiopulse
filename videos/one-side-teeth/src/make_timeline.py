"""Edit timeline for the "Can You Show Your Bottom Teeth on ONE Side?" Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
The place: a dentist's office on Boxing Day night (ot_world.js); the dentist is a horse, Dr. Neigh. His face (ot_face.js)
drops its lower lip per side: dL = his LEFT side (screen right), the one he is told to use; dR = his RIGHT (screen left).
The running device: a fly. Beat 1 (hook_b): it lands on the horse's neck and the horse's skin twitches it off. Beat 2
(cords): it tightrope-walks along his popped neck cord. Beat 3 (horse -> flick): the horse twitches it off again, it lands
on HIS neck, he tries to twitch it off the same way... and all that moves is his lower lip.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)
# word-stamps.py: "and" and "to" were stamped in silence (true onsets read off .work/qa/stamps.jpg)
T.stamp("again", "and touch", [(1.309, 1.365)])
T.stamp("horse", "to flick", [(2.905, 2.925)])
W, E, ev, find = T.W, T.E, T.ev, T.find

i_again = find("Now pull harder")
i_cords = find("Feel those cords")
i_btn = find("Now try it")

SHOTS = [
    ("hook", None),               # ECU, frame 0: he is already trying: his left side pulled down over his bottom teeth,
                                  # the right side creeping after it; the horse's hoof and the dental mirror by his chin
    ("hook_b", "on just the"),    # medium, the horse dentist beside him: on LEFT he pulls, the right side comes too
    ("both", "Both sides"),       # ECU on the mouth, low: two quick tries, both sides every time
    ("hands", "Your two lip"),    # the chin turns to glass: two lip pullers; on HANDS they clasp hands (cut_mid: closer,
                                  # he pulls his left and the left one drags the right one down with it)
    ("again", "Now pull harder"), # low medium: he pulls hard, the neck cords pop; his hand goes to his neck
    ("cords", "Feel those cords"),  # ECU on his neck under his fingers: the cords stand out; the fly walks one like a tightrope
    ("sheet", "They pull your"),  # the neck turns to glass: a thin red sheet from the lip down
    ("chest", "all the way"),     # the camera rides the sheet down over the collarbones to the chest
    ("whoa", None),               # the silence after CHEST: he looks down at his chest and tugs: the sweater twitches
    ("horse", "It's a leftover"), # WHIP to the horse: its neck in glass, one huge sheet; on "twitches" it ripples, the fly
                                  # is flung off... (the longest shot, before the payoff's sting)
    ("flick", "to flick off"),    # WHIP back: the fly lands on his neck; he tries to twitch it off: only his lip drops
    ("button", "Now try it"),     # he holds his neck still with his hand (cut_still: ECU on the mouth, trying again)
    ("loop", None),               # frame 0 again
]
special = {
    "whoa": E("CHEST") + 0.30,
    "loop": T.duration - 0.5,
}

CHUNKS = [
    "Can you show", "your bottom / teeth...", "on just the", "LEFT side?",
    "Both sides?", "Your two / lip pullers", "hold HANDS", "in the middle.",
    "Now pull / harder...", "and touch / your neck.",
    "Feel those / cords?", "They pull / your lip...", "all the way", "from your / CHEST.",
    "It's a leftover", "of the muscle", "a horse / twitches...", "to flick / off flies.",
    "Now try it...", "without / your NECK.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
COLOR = {"teeth": C, "left": Y, "both": R, "hands": Y, "harder": O, "neck": C, "cords": Y, "chest": Y,
         "leftover": G, "horse": O, "flies": G, "without": R}
DISPLAY = {}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}

teeth_end, side_end, sides_end = E("teeth"), E("LEFT side", 1), E("Both sides", 1)
cues = {
    # the hook: frame 0 he is trying; the right side slides down after the left; he notices
    "slide": W("teeth") - 0.18, "teeth": W("teeth"), "teeth_end": teeth_end, "notice": teeth_end + 0.10,
    "glance": teeth_end + 0.42,
    # hook_b: he resets; on LEFT he pulls, the right comes along; "side?": he looks at the dentist
    "on": W("on just"), "reset": W("on just") + 0.02, "left": W("LEFT"), "drag": W("LEFT") + 0.13, "side": W("side"),
    "side_end": side_end, "help": side_end - 0.25,
    "fly1_in": W("on just") + 0.05, "fly1_land": W("the", 0, find("on just the")) + 0.02, "fly1_twitch": E("LEFT side", 1) + 0.04,
    # both: two quick tries
    "both": W("Both"), "sides": W("sides"), "sides_end": sides_end, "try1": W("Both") - 0.04, "try2": W("sides") + 0.10,
    "glass": sides_end + 0.10,
    # the pullers: they bow on "two", reach on "hold", clasp on HANDS (the hitstop); in the middle: left drags right
    "two": W("Your two", 1), "pullers": W("pullers"), "hold": W("hold"), "clasp": W("HANDS"), "hands_end": E("HANDS"),
    "cut_mid": W("in the middle") - 0.07, "mid": W("middle"), "mid_end": E("middle"), "drag2": W("middle") + 0.12,
    # again: pull harder, the cords pop; touch your neck
    "now1": W("Now pull"), "pull1": W("pull harder", 0, i_again), "harder": W("harder"), "harder_end": E("harder"),
    "touch": W("touch"), "neck1": W("neck", 0, i_again), "neck1_end": E("neck", 0, i_again),
    # cords: the twang; the fly lands on a cord and walks it
    "feel": W("Feel"), "cords_w": W("cords"), "cords_end": E("cords"), "twang": W("cords") + 0.04,
    "fly2_land": W("Feel") + 0.12, "fly2_wob": W("cords") + 0.10,
    # the sheet
    "they": W("They pull"), "pull2": W("pull your lip", 0, i_cords), "lip": W("lip", 0, i_cords), "lip_end": E("lip", 0, i_cords),
    # down to the chest
    "all": W("all the way"), "way": W("way", 0, i_cords), "from": W("from"), "chest_w": W("CHEST"), "chest_end": E("CHEST"),
    # whoa: he tugs, the sweater twitches
    "whoa": st["whoa"], "tug": st["whoa"] + 0.20,
    # the horse
    "its": W("It's"), "leftover": W("leftover"), "muscle": W("muscle"), "horse_w": W("horse"), "twitch_w": W("twitches"),
    "twitch_end": E("twitches"), "hglass": W("leftover") + 0.10, "fly3_launch": W("twitches") + 0.12,
    # the payoff: the fly lands on his neck, he tries to twitch: only the lip drops (the biggest hit, on "flies")
    "to": W("to flick"), "flick_w": W("flick"), "land3": W("flick") + 0.04, "off": W("off"), "tense": W("off"),
    "flies": W("flies"), "flies_end": E("flies"), "peek": E("flies") + 0.10,
    # the button: his hand holds his neck still; he tries again, slowly, into frame 0
    "now2": W("Now try"), "hold2": W("Now try") + 0.06, "try": W("try", 0, i_btn), "it": W("it", 0, i_btn), "it_end": E("it", 0, i_btn),
    "cut_still": W("without") - 0.07, "without": W("without"), "neck2": W("NECK", 0, i_btn), "neck2_end": E("NECK", 0, i_btn),
    "settle": W("without") + 0.05,
    # the comedy stops (silent beats: audio.py cuts the score for each)
    "stops": [[teeth_end + 0.04, st["hook_b"] - 0.02], [side_end + 0.03, W("Both") - 0.03],
              [E("CHEST") + 0.05, W("It's") - 0.04], [E("twitches") + 0.02, W("flies") - 0.01],
              [E("it", 0, i_btn) + 0.03, W("without") - 0.03]],
    "back": T.duration - 0.5, "end": T.duration,
}
assert cues["slide"] < cues["teeth_end"] < cues["on"] < cues["left"] < cues["side"] < cues["both"] < cues["two"] < cues["clasp"]
assert cues["clasp"] < cues["cut_mid"] < cues["mid"] < cues["now1"] < cues["harder"] < cues["touch"] < cues["feel"] < cues["cords_w"]
assert cues["they"] < cues["all"] < cues["chest_w"] < cues["whoa"] < cues["its"] < cues["twitch_w"] < cues["to"] < cues["flies"]
assert cues["flies"] < cues["now2"] < cues["cut_still"] < cues["neck2"] < cues["back"]

CAMERA = {
    "hand": {"hook": 0.22, "hook_b": 0.3, "both": 0.35, "hands": 0.22, "again": 0.38, "cords": 0.3, "sheet": 0.22, "chest": 0.22,
             "whoa": 0.3, "horse": 0.28, "flick": 0.4, "button": 0.3, "loop": 0.22},
    "whip": [[st["horse"], 1], [st["flick"], -1]],
    "punch": [[cues["clasp"], 1.16], [cues["chest_w"], 1.14], [cues["flies"], 1.18, st["button"] - 0.02]],
    "tilt": [[cues["drag"], st["both"] - 0.02, 3.0], [cues["flies"], st["button"] - 0.02, -3.5]],
    "hit": [[cues["clasp"] + 0.02, 4], [cues["flies"] + 0.02, 4]],
    "act": {"brow": [cues["notice"], cues["both"] + 0.05, cues["cords_w"], cues["whoa"] + 0.05], "noblink": [[0.0, 2.6], [cues["tense"], cues["peek"]]]},
    "mood": [[0, "warm"], [cues["drag"], "shade"], [st["hands"], "day"], [cues["harder"], "warm"], [st["sheet"], "day"],
             [cues["chest_w"], "warm"], [st["horse"], "day"], [cues["tense"], "shade"], [st["button"], "warm"]],
    "fg": {"hook_b": "bokeh-r", "again": "bokeh-l", "whoa": "bokeh-r", "horse": "bokeh-l", "flick": "bokeh-r", "button": "bokeh-l"},
    "air": {"hook": {"kind": "dust", "amount": 0.5}, "hook_b": "dust", "again": "dust", "whoa": "dust", "horse": "dust", "flick": "dust",
            "button": "dust", "loop": {"kind": "dust", "amount": 0.5}},
    "lens": [],
    "flash": [],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (25-30 s passes)')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}"')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN' if _spoken else ''))
print('shots: ' + '  '.join(f'{s_["id"]} {s_["start"]:.2f}-{s_["end"]:.2f} ({s_["end"] - s_["start"]:.2f})' for s_ in shots))
