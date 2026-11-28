"""Edit timeline for the That Cloud Weighs as Much as 100 ELEPHANTS ☁️ Short (CURIOUS, short arm 30-35 s, no pill,
the loop).

Usage: python3 make_timeline.py <work_dir>
Reads <work>/narration.wav + words.json (voice.py); writes <work>/voice.wav + timeline.json.
Worked example: the skill's reference/examples/make_timeline.finger-wrinkles.py.
"""
import sys

from timeline_lib import PALETTE as P, Timeline, video_subscribe

T = Timeline(sys.argv[1], tail=0.7)  # seconds after the last word: only the cut back to frame 1 for the loop

# The places (web/ce_world.js): a sunny hilltop meadow (a red picnic blanket, his backpack, a thermos, wildflowers, a
# lone tree, blue ranges and a lake far below), the sky over it with ONE big cumulus cloud that is a herd of a hundred
# cloud-elephants (USGS: a 1 km cumulus holds about 500 t of water; NCAR's Peggy LeMone: ~550 tons, "a hundred
# elephants" at six tons each). PUFF, the herd's front elephant, is the second character (a face, a trunk, a drop).
# Then a macro (a drop beside one of his hairs), a time-lapse day, the warm air rising off the sunny ground, a storm
# cloud on the horizon (200,000), and Earth from space with a hurricane (40 million: more than every elephant alive).
# Framings: never two alike in a row (size, side, height).
SHOTS = [
    ("hook", None),                 # CU, LOW angle, him LEFT looking up, a grass stem in his mouth; above him the cloud's
                                    # belly and PUFF's trunk dangling a drop over his nose (frame 0); on "weighs" the cloud sags
    ("herd", "a hundred"),          # WIDE, LOW angle: the whole cloud over the hill, him small on the blanket; on ELEPHANTS
                                    # the puffs pop into a herd of 100 cloud-elephants (hitstop, x100 tag: device beat 1)
    ("answer", "Relax"),            # WHIP. MEDIUM, eye level, him RIGHT scrambling back on his elbows; on "drops" PUFF lets
                                    # the drop go. cut_fall: CLOSE, HIGH up: the drop leaves the trunk, PUFF sheepish.
                                    # cut_slow: ECU his eyes crossed on the drop inching past his nose
    ("tiny", "Each drop's"),        # MACRO: the drop beside one of his hairs (a hair is 5-10 drops wide): HAIR / 1 DROP
    ("day", "it'd take"),           # WIDE, HIGH angle: a time-lapse day: the sun races over, dusk, night, dawn; he waits on the
                                    # blanket, the drop on a dotted path halfway down; ~1 DAY
    ("lift", "And warm"),           # MEDIUM-WIDE, LOW angle: the sun bakes the meadow, warm air rises off it in glowing ribbons
    ("push", "keeps"),              # CLOSE on the cloud's belly: drops bounce up on the warm air, PUFF rides it like a lift
    ("payoff", None),               # WIDE crane (the longest shot): the herd hovering over the hill, its shadow on the meadow,
                                    # birds flying through; he lies back
    ("over", None),                 # MEDIUM, HIGH angle down on him under the herd's shadow; "hover." punch-in; he waves, PUFF
                                    # waves back with its trunk
    ("storm", "A storm"),           # WHIP. WIDE: a towering storm cloud on the horizon, lightning; cut_k: CLOSER on its herd,
                                    # 200,000 (device beat 2)
    ("hurricane", "A hurricane"),   # WHIP. SPACE: Earth with a hurricane spiral; cut_m: CLOSER on the eye: 40,000,000, MORE
                                    # THAN EARTH HAS (device beat 3: the cloud-elephants outnumber the real ones)
    ("button", None),               # MEDIUM, him back on the blanket, eyes closing; PUFF settles over him as a sunshade
    ("loop", None),                 # the hook's picture again (frame 0): the loop
]
W, E, ev, find = T.W, T.E, T.ev, T.find
_h2 = find("a hundred elephants of")
special = {
    "payoff": W("a hundred", 0, _h2) - 0.05,          # "So" stays on the push shot; the long shot starts on "a hundred"
    "over": W("hover") - 0.06,                         # the sting: "hover."
    "button": W("Sweet") - 0.10,
    "loop": E("dreams") + 0.05,                        # the last ~0.65 s: the hook's picture again (the loop)
}
shots = T.shots(SHOTS, special)

# caption chunks: EXACT consecutive word runs covering the whole narration, 1-5 words, "/" splits two lines.
CHUNKS = [
    "That fluffy cloud / above you",
    "weighs",
    "a hundred / ELEPHANTS.",
    "Relax.",
    "Its drops / ARE falling...",
    "just really,",
    "really slowly.",
    "Each drop's thinner / than a hair...",
    "it'd take / about a DAY",
    "to reach you.",
    "And warm air / rising off the ground...",
    "keeps pushing / them back up.",
    "So a hundred / elephants of water",
    "just... hover.",
    "Right over you.",
    "A storm cloud?",
    "About two hundred / THOUSAND.",
    "A hurricane?",
    "Forty MILLION.",
    "Sweet dreams.",
]
Y, O, C, R, G, B, V, S = P["Y"], P["O"], P["C"], P["R"], P["G"], P["B"], P["V"], P["S"]
PK = P["P"]
COLOR = {"cloud": C, "weighs": Y, "hundred": Y, "elephants": Y, "100": Y, "relax": G, "falling": C, "slowly": C,
         "thinner": C, "hair": O, "day": Y, "warm": O, "rising": O, "up": O, "hover": G, "storm": V, "thousand": Y,
         "200,000": Y, "hurricane": V, "million": Y, "40": Y, "dreams": PK}
DISPLAY = {"a hundred": ["100"], "two hundred THOUSAND": ["200,000"], "Forty MILLION": ["40 MILLION"]}
assert all(isinstance(v, str) and v.startswith("#") for v in COLOR.values()), "COLOR values must be hex strings (P[\"P\"], not P)"
caps = T.captions(CHUNKS, COLOR, shots, DISPLAY)

_st = {s_["id"]: s_["start"] for s_ in shots}
_en = {s_["id"]: s_["end"] for s_ in shots}
_h1 = find("a hundred ELEPHANTS")
_y1 = find("above you")
_y2 = find("reach you")
_y3 = find("over you")
cues = {
    "that": W("That"), "fluffy": W("fluffy"), "cloud1": W("cloud", 0, find("fluffy cloud")), "above": W("above"),
    "you1": W("you", 0, _y1), "weighs": W("weighs"), "weighs_end": E("weighs"), "hundred1": W("hundred", 0, _h1),
    "eleph1": W("ELEPHANTS", 0, _h1), "eleph1_end": E("ELEPHANTS", 0, _h1),
    "relax": W("Relax"), "relax_end": E("Relax"), "its": W("Its"), "drops": W("drops"), "are": W("ARE"),
    "falling": W("falling"), "falling_end": E("falling"), "just1": W("just really"), "really1": W("really,"),
    "really2": W("really slowly"), "slowly": W("slowly"), "slowly_end": E("slowly"),
    "each": W("Each"), "drop1": W("drop's"), "thinner": W("thinner"), "hair": W("hair"), "hair_end": E("hair"),
    "itd": W("it'd"), "take": W("take"), "about1": W("about a DAY"), "day": W("DAY"), "day_end": E("DAY"),
    "reach": W("reach"), "you2": W("you", 0, _y2), "you2_end": E("you", 0, _y2),
    "and1": W("And warm"), "warm": W("warm"), "air": W("air"), "rising": W("rising"), "ground": W("ground"),
    "ground_end": E("ground"), "keeps": W("keeps"), "pushing": W("pushing"), "back": W("back"), "up_end": E("back up", 1),
    "so": W("So"), "hundred2": W("hundred", 0, _h2), "eleph2": W("elephants", 0, _h2), "water": W("water"),
    "just2": W("just...", 0, find("water just")), "hover": W("hover"), "hover_end": E("hover"),
    "right": W("Right"), "over1": W("over", 0, _y3), "you3": W("you", 0, _y3), "you3_end": E("you", 0, _y3),
    "storm": W("storm"), "cloud2": W("storm cloud", 1), "cloud2_end": E("storm cloud", 1), "about2": W("About two"),
    "two": W("two hundred"), "thousand": W("THOUSAND"), "thousand_end": E("THOUSAND"),
    "hurricane": W("hurricane"), "hurricane_end": E("hurricane"), "forty": W("Forty"), "million": W("MILLION"),
    "million_end": E("MILLION"), "sweet": W("Sweet"), "dreams": W("dreams"), "dreams_end": E("dreams"),
}
_order = ["that", "fluffy", "cloud1", "above", "you1", "weighs", "weighs_end", "hundred1", "eleph1", "eleph1_end",
          "relax", "relax_end", "its", "drops", "are", "falling", "falling_end", "just1", "really1", "really2", "slowly",
          "slowly_end", "each", "drop1", "thinner", "hair", "hair_end", "itd", "take", "about1", "day", "day_end",
          "reach", "you2", "you2_end", "and1", "warm", "air", "rising", "ground", "ground_end", "keeps", "pushing",
          "back", "up_end", "so", "hundred2", "eleph2", "water", "just2", "hover", "hover_end", "right", "over1", "you3",
          "you3_end", "storm", "cloud2", "cloud2_end", "about2", "two", "thousand", "thousand_end", "hurricane",
          "hurricane_end", "forty", "million", "million_end", "sweet", "dreams", "dreams_end"]
assert all(cues[a_] < cues[b_] for a_, b_ in zip(_order, _order[1:])), [(a_, cues[a_]) for a_ in _order]
cues["end"] = T.duration
cues["loop"] = _st["loop"]
# the hook: the cloud sags on "weighs" (as if it were heavy), PUFF's drop wobbles at the trunk tip
cues["sag"] = cues["weighs"] + 0.02
# the herd: on ELEPHANTS the puffs pop into elephants, a ripple from the middle out; the x100 tag (device beat 1)
cues["pop0"] = cues["eleph1"] - 0.02
cues["pop1"] = cues["eleph1"] + 0.62
cues["pophit"] = cues["eleph1"] + 0.10                 # the hitstop on the first wave of pops
cues["tag100"] = cues["eleph1_end"] - 0.25
cues["stem"] = cues["eleph1"] + 0.30                   # his grass stem drops out of his open mouth
cues["ff"] = max(4.02, cues["eleph1_end"] + 0.02)      # the flash-forward: the hurricane full of elephants, 40 MILLION
# the answer: he scrambles back, PUFF lets the drop go, the drop crawls down past his nose
cues["scramble"] = cues["relax"] - 0.05
cues["release"] = cues["drops"] + 0.05
cues["cut_fall"] = cues["falling"] - 0.07
cues["cut_slow"] = cues["really1"] - 0.07
cues["cross"] = cues["really1"] + 0.10                 # his eyes cross on the drop
cues["slowhit"] = cues["slowly_end"] + 0.03             # the answer's punchline: a freeze on his bored look at the watch
# the macro: the hair slides in, the drop's ring and tag
cues["hairin"] = _st["tiny"]
cues["droptag"] = cues["thinner"] + 0.05
cues["hairtag"] = cues["hair"] + 0.02
# the time-lapse day: from "take" to "you."
cues["lapse0"] = cues["take"] - 0.05
cues["lapse1"] = cues["you2_end"]
cues["daytag"] = cues["day"] + 0.02
# the warm air: ribbons rise from "rising", the drops bounce up from "pushing"
cues["heat"] = cues["warm"] - 0.05
cues["rise"] = cues["rising"]
cues["bounce"] = cues["pushing"]
cues["ride"] = cues["back"] - 0.05                     # PUFF rides the warm air back up
# the payoff: the herd settles and bobs; birds fly through; he lies back
cues["lie"] = cues["water"]
cues["settle"] = cues["hover"] - 0.04
cues["hoverhit"] = cues["hover"] + 0.06                # the hitstop on the sting
cues["wave"] = cues["right"] + 0.02                    # he waves up, PUFF waves its trunk back (device: PUFF's beat)
cues["trunkwave"] = cues["you3"] - 0.05
# the storm: the tower rises on the horizon, lightning, the counter (device beat 2)
cues["tower"] = cues["storm"] - 0.08
cues["bolt1"] = cues["cloud2_end"] + 0.05
cues["cut_k"] = cues["about2"] - 0.07
cues["count2a"] = cues["two"]
cues["count2b"] = cues["thousand_end"]
cues["bolt2"] = cues["thousand"] + 0.05
# the hurricane: the spiral turns, the counter rolls to 40,000,000 (device beat 3), MORE THAN EARTH HAS
cues["spin"] = _st["hurricane"]
cues["cut_m"] = cues["forty"] - 0.07
cues["count3a"] = cues["forty"]
cues["count3b"] = cues["million_end"] - 0.05
cues["millionhit"] = cues["million_end"] + 0.04            # the biggest hit, just after the word (heard in silence)
cues["earthtag"] = cues["million_end"] + 0.12
# the button: he lies back, PUFF settles over him like a sunshade; eyes close
cues["nap"] = cues["sweet"] - 0.05
cues["shade"] = cues["sweet"] + 0.05
cues["close"] = cues["dreams"] + 0.10

CAMERA = {
    "hand": {"hook": 0.25, "herd": 0.2, "answer": 0.4, "tiny": 0.2, "day": 0.15, "lift": 0.25, "push": 0.3, "payoff": 0.18,
             "over": 0.25, "storm": 0.35, "hurricane": 0.2, "button": 0.2, "loop": 0.25},
    "whip": [[_st["answer"], 1], [_st["storm"], -1], [_st["hurricane"], 1]],
    "punch": [[cues["eleph1"] - 0.02, 1.15, _en["herd"] - 0.05], [cues["hover"] - 0.03, 1.18, cues["right"] - 0.05],
              [cues["million"] - 0.02, 1.2, _en["hurricane"] - 0.05]],
    "tilt": [[cues["scramble"], cues["cut_fall"] - 0.02, -3.5], [cues["tower"], cues["cut_k"] - 0.02, 3.0]],
    "hit": [[cues["pophit"], 4], [cues["slowhit"], 4], [cues["hoverhit"], 3], [cues["millionhit"], 4]],
    "act": {"brow": [cues["relax"] + 0.05, cues["hair"], cues["day"], cues["hover"], cues["thousand"]]},
    "mood": [[0, "day"], [cues["lapse0"] + 0.25, "dusk"], [cues["day"] - 0.1, "night"], [cues["you2"] - 0.05, "day"],
             [cues["heat"], "warm"], [_st["payoff"], "day"], [_st["storm"], "storm"], [_st["hurricane"], "night"],
             [_st["button"], "day"]],
    "fg": {"hook": "grass-bl", "herd": "grass-b", "answer": "grass-br", "day": "grass-b", "lift": "grass-bl",
           "payoff": "grass-b", "over": "grass-br", "button": "grass-b", "loop": "grass-bl"},
    "air": {"hook": {"kind": "pollen", "amount": 0.45, "color": "#FFF6B0"},
            "herd": {"kind": "pollen", "amount": 0.35, "color": "#FFF6B0"},
            "answer": {"kind": "pollen", "amount": 0.4, "color": "#FFF6B0"},
            "tiny": {"kind": "haze", "amount": 0.5},
            "day": {"kind": "pollen", "amount": 0.3, "color": "#FFF6B0"},
            "lift": {"kind": "dust", "amount": 0.55},
            "push": {"kind": "sparkle", "amount": 0.3},
            "payoff": {"kind": "pollen", "amount": 0.4, "color": "#FFF6B0"},
            "over": {"kind": "pollen", "amount": 0.4, "color": "#FFF6B0"},
            "storm": {"kind": "drizzle", "amount": 0.35},
            "hurricane": {"kind": "sparkle", "amount": 0.35},
            "button": {"kind": "pollen", "amount": 0.4, "color": "#FFF6B0"},
            "loop": {"kind": "pollen", "amount": 0.45, "color": "#FFF6B0"}},
    "flash": [[cues["ff"], 0.5, cues["million_end"] - 0.02, {}]],
}
T.write(shots, caps, cues, camera=CAMERA)
_ans = [w for w in T.words if w.get("block") == "answer"]
print(f'length: {T.duration:.2f} s (this slot: the SHORT arm, 30-35 s, from publish.json "length")')
print(f'answer line: starts at {_ans[0]["start"]:.2f} s (must be 5.0 s or earlier)' if _ans else 'NO `## answer` BLOCK in script.txt (qa.py fails without it)')
print(f'first words: "{" ".join(w["word"] for w in T.words[:8])}" (the impossible claim, put to "you")')
_spoken = [w["word"] for w in T.words if "subscrib" in w["word"].lower()]
print('subscribe: nothing said' + (' (the pill arm: the silent pill over the last 2.4 s)' if video_subscribe(sys.argv[1]) == "pill" else ' (no pill; the Short loops)')
      + (f'  BUT "{_spoken[0]}" IS SPOKEN: take it out of script.txt (qa.py fails it)' if _spoken else ''))
for s_ in shots:
    print(f'  {s_["id"]:9s} {s_["start"]:6.2f} -> {s_["end"]:6.2f}  ({s_["end"] - s_["start"]:.2f} s)')
