"""How loud is each gag in its own window? RMS (dB) of the finished mix there, and of the voice, against the voice's own level.
Usage: python3 qc_gags.py <work_dir>   (a gag in a pause wants about -19 to -26 dB; the narrator sits near -16)"""
import json, sys
import numpy as np
import soundfile as sf
W = sys.argv[1]; C = json.load(open(f"{W}/timeline.json"))["cues"]; S = {s["id"]: s["start"] for s in json.load(open(f"{W}/timeline.json"))["shots"]}
m, sr = sf.read(f"{W}/mix.wav"); v, _ = sf.read(f"{W}/stems/voice.wav"); x, _ = sf.read(f"{W}/stems/sfx.wav"); u, _ = sf.read(f"{W}/stems/music.wav")
d = lambda a, t0, t1: 10 * np.log10((a[int(t0 * sr):int(t1 * sr)] ** 2).mean() + 1e-12)  # noqa: E731
G = [("lucky chime", C["luck_end"] + .01, .24), ("finger strains", C["middle_end"] + .06, .28), ("claw goes up", C["stuck_end"] + .02, .3), ("ding in the pause", C["elev_end"] + .03, .3), ("strain again", C["again_end"] + .05, .2),
     ("up ding", C["up_end"] + .04, .25), ("wah on nope", C["nope_end"] + .03, .26), ("lift music", C["together_end"] + .02, .4), ("pointer's run", C["pointer_end"] + .04, .28), ("pile moves", C["easy_end"] + .06, .3),
     ("tick", C["cross2_end"] + .02, .12), ("BONK", C["bonk"], .16), ("zap", C["bonk"] + .15, .3), ("SNAP", C["snap3"] + .02, .2), ("claw nearer", C["crossed_end"] + .08, .35), ("claw lifts him", C["it_end"] + .03, .3), ("drop, poof", C["drop"], .45)]
for n, t, w in G: print(f"{n:18s} {t:6.2f}-{t + w:5.2f}  mix {d(m, t, t + w):6.1f}  sfx {d(x, t, t + w):6.1f}  music {d(u, t, t + w):6.1f}  voice {d(v, t, t + w):6.1f}")
