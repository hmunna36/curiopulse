"""Is every gag heard? RMS of mix.wav in each gag's own window (in the pauses the target is about -13 to -24 dB; the voice sits near -16).
Usage: python3 qc_gags.py <work_dir>"""
import json, sys
import numpy as np, soundfile as sf
W = sys.argv[1]; c = json.load(open(f"{W}/timeline.json"))["cues"]; x, sr = sf.read(f"{W}/mix.wav"); m = x.mean(1)
r = lambda a, b: 20 * np.log10(np.sqrt((m[int(a * sr):int(b * sr)] ** 2).mean()) + 1e-9)
G = [("camper pops out", c["hand_end"] + 0.06, 0.12), ("its three notes", c["easy_end"] + 0.03, 0.24), ("slip 2", c["slips"][1], 0.16), ("slip 3", c["slips"][2], 0.18), ("creak after can't", c["cant_end"] + 0.03, 0.2),
     ("ropes hum", c["down_end"] + 0.02, 0.28), ("TWANG", c["twang"], 0.24), ("snap after again", c["again_end"] + 0.03, 0.12), ("TOM TOM", c["drums"][2], 0.24), ("eek", c["skin_end"] + 0.05, 0.15), ("launch", c["launch"], 0.3), ("chute", c["chute"], 0.16),
     ("wool twang", c["palm2_end"] + 0.02, 0.26), ("gulp", c["cliff_end"] + 0.05, 0.16), ("hands out", c["free"], 0.2), ("blink blink", c["look"] + 0.1, 0.26), ("fall", c["fall"], 0.4), ("bush", c["thud"] - 0.06, 0.1), ("whimper", c["hurt_end"] + 0.1, 0.24),
     ("POOF", c["poof"], 0.28), ("bounce 1", c["bounce"][0], 0.14), ("bounce 2", c["bounce"][1], 0.22), ("bounce 3 + notes", c["bounce"][2], 0.4), ("leak", c["deflate"], 0.3), ("camper whimpers", c["needs"] + 0.33, 0.24), ("skin comes up", c["loop"] + 0.14, 0.34)]
for n, t, d in G: print(f"{n:20s} {t:6.2f}  {r(t, t + d):6.1f} dB")
print("silence before the poof", round(r(c["swells_end"] + 0.12, c["poof"] - 0.02), 1), "dB")
