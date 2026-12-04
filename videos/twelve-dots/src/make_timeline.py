"""Edit timeline for the Can You See All 12 DOTS at Once? 👀 Short.

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.

The test card (the extinction illusion, web/td_world.js) fills the top of the frame in every test shot and never moves:
the split shots put the card above y 1190 and the world below it, and the card is locked off (no handheld, no tilt):
the dots stay where the viewer's eyes left them across every cut up to the payoff. The world below moves instead.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)

SHOTS = [
    ("hook", None),                                  # 0: the card + his face below it, counting (frame 0 = the loop's last frame)
    ("goat", None),                                  # the barker, smug: "Relax. The game's rigged..."
    ("brain", "by your own brain"),                  # the culprit: the painter brain in his head, caught
    ("look", "Stare at one dot"),                    # the ring on one dot; his eyes, extreme close
    ("sharp", "Only that spot is sharp"),            # the brain's torch: only the ringed spot stays sharp
    ("blur", "The rest is blur"),                    # the rest blurs
    ("paint", "so your brain fills it in"),          # the roller paints plain grid over the dots
    ("payoff", None),                                # the bucket of grey paint: the grid is lost, BAM, all twelve
    ("thumb", "That sharp spot"),                    # he holds his thumb out at arm's length
    ("thumbpov", "your thumb at arm's"),             # over his thumb: only a thumb's width is sharp
    ("button", "Now count them again"),              # the goat wipes the card clean; back to frame 0
]
special = {
    "goat": T.E("once") + 0.05,
    "payoff": T.E("more grid", 1) + 0.03,
}

CHUNKS = [
    "Can you see",
    "all twelve",
    "black dots",
    "at ONCE?",
    "Relax.",
    "The game's",
    "rigged...",
    "by your own",
    "brain.",
    "Stare at",
    "one dot.",
    "Only that",
    "spot is sharp.",
    "The rest",
    "is blur...",
    "so your brain",
    "fills it in",
    "with more grid.",
    "Lose the grid...",
    "and BAM.",
    "All twelve!",
    "That sharp spot?",
    "About as wide as",
    "your thumb",
    "at arm's length.",
    "Now count / them again.",
]
Y, O, C, R, G, B, V, S, PK = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"], P["P"]
COLOR = {"twelve": Y, "once": Y, "rigged": R, "brain": PK, "sharp": C, "blur": V, "grid": O, "bam": Y, "thumb": Y, "again": G}
DISPLAY = {"twelve": ["12"]}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings"

shots = T.shots(SHOTS, special)
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)
st = {s_["id"]: s_["start"] for s_ in shots}

W, E, ev, find = T.W, T.E, T.ev, T.find
_tw2 = find("All twelve", find("BAM"))
cues = {
    # the hook: his guesses in the bubble
    "g1": W("all"), "g2": W("black"), "g3": W("once"),
    "once_end": E("once"),
    # the goat
    "relax": W("Relax"), "games": W("game's"), "rigged": W("rigged"), "rigged_end": E("rigged"),
    "cut_rigged": W("rigged") - 0.05,
    "by": W("by your own"), "own": W("own"),
    # the brain
    "brain": W("brain"), "brain_end": E("brain"),
    # the stare
    "stare": W("Stare"), "one": W("one dot"), "dot_end": E("one dot", 1),
    # sharp and blur
    "only": W("Only"), "sharp": W("sharp"), "sharp_end": E("sharp"),
    "rest": W("rest"), "blurw": W("blur"), "blur_end": E("blur"),
    # the paint
    "so": W("so your"), "fills": W("fills"), "more": W("more grid"), "grid1": W("more grid", 1), "grid1_end": E("more grid", 1),
    "cut_paint": W("with more grid"),
    # the payoff
    "lose": W("Lose"), "grid2": W("Lose the grid", 2), "grid2_end": E("Lose the grid", 2), "and": W("and BAM"), "bam": W("BAM"),
    "all": W("All twelve", 0, _tw2), "twelve2": W("All twelve", 1, _tw2), "twelve2_end": E("All twelve", 1, _tw2),
    # the thumb
    "that": W("That sharp"), "spot2": W("That sharp spot", 2), "about": W("About"), "thumb": W("thumb"), "arms": W("arm's"), "length_end": E("length"),
    # the button
    "now": W("Now count"), "count": W("count"), "again": W("again"), "again_end": E("again"),
}
cues["cut_bam"] = cues["bam"] - 0.03
cues["cut_hook"] = 1.70                      # inside the hook: from his face to his eyes and his counting finger (after 1.5 s)
cues["cut_arm"] = cues["arms"] - 0.05        # over the thumb: tighter on the thumbnail
cues["cut_wipe"] = cues["again"] - 0.05      # the button: from the goat's squeegee back to frame 0's framing
cues["hit"] = cues["grid2_end"] + 0.02       # the paint hits the card: in the pause after "grid...", where its SPLAT is heard
cues["throw"] = cues["hit"] - 0.36           # the paint leaves the bucket
cues["ff"] = cues["rigged_end"] + 0.04       # the flash-forward (4-7 s), in the pause after "rigged..."
assert cues["relax"] < cues["rigged"] < cues["by"] < cues["brain"] < cues["stare"] < cues["only"] < cues["rest"] < cues["fills"]
assert cues["fills"] < cues["lose"] < cues["grid2"] < cues["bam"] < cues["all"] < cues["that"] < cues["thumb"] < cues["now"]

CAMERA = {
    # the card is the test: locked off in every split shot (the world below it moves in-scene: a slow push, his acting)
    "hand": {"hook": 0, "goat": 0, "brain": 0, "look": 0, "sharp": 0, "blur": 0, "paint": 0, "payoff": 0,
             "thumb": 0.3, "thumbpov": 0.25, "button": 0},
    "whip": [[st["thumb"], 1], [st["button"], -1]],
    "punch": [[cues["spot2"] - 0.03, 1.15, cues["about"] + 0.3], [cues["thumb"] - 0.02, 1.2, st["button"] - 0.1]],
    "tilt": [],
    "hit": [[cues["brain_end"] + 0.02, 4], [cues["bam"] + 0.1, 4]],
    "act": {"brow": [cues["stare"], cues["twelve2"], cues["spot2"]]},
    "mood": [[0, "day"], [cues["only"] - 0.05, "spot"], [st["payoff"] - 0.02, "day"], [cues["bam"] - 0.04, "warm"],
             [st["thumbpov"] - 0.02, "day"]],
    "fg": {},
    # the kit's particles never cross the test card while it is a test: only the mechanism shots (the card is blurred and
    # painted there), the win (the dots are all out on grey) and the full-frame thumb shots get them; soft haze, never specks
    "air": {"sharp": {"kind": "haze", "amount": 0.5}, "blur": {"kind": "haze", "amount": 0.5}, "paint": {"kind": "haze", "amount": 0.45},
            "payoff": {"kind": "haze", "amount": 0.4}, "thumb": {"kind": "sparkle", "amount": 0.5}, "thumbpov": {"kind": "haze", "amount": 0.6}},
    "lens": [],
    "flash": [[cues["ff"], 0.6, cues["bam"] + 0.55, {"win": [540, 862, 120], "at": [470, 1450], "zoom": 1.5}]],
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
    print(f'  {s_["id"]:9s} {s_["start"]:6.2f} - {s_["end"]:6.2f}  ({s_["end"] - s_["start"]:.2f} s)')
