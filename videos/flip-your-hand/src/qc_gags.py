"""Is every gag heard? RMS of mix.wav (full band, and 300 Hz-5 kHz: what a phone plays) over each gag's own window.
Usage: python3 qc_gags.py <work_dir>. Aim: -19 to -24 dB in its gap, the biggest hit louder; the voice sits near -16."""
import json
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

W = sys.argv[1]
c = json.load(open(f"{W}/timeline.json"))["cues"]
x, sr = sf.read(f"{W}/mix.wav")
x = x.mean(1)
b = sosfilt(butter(4, [300, 5000], btype="band", fs=sr, output="sos"), x)
G = [("tok tok tok", c["over_end"] + 0.02, 0.33), ("CRACK", c["crash"], 0.32), ("peep", c["cant_end"] + 0.05, 0.3), ("sneaker squeak", c["ahem"] + 0.02, 0.25),
     ("baby clap 1", c["bclap"][0], 0.10), ("baby clap 2", c["bclap"][1], 0.10), ("scratch", c["there_end"] + 0.02, 0.26), ("door creak", c["knob_end"] + 0.02, 0.22),
     ("RAAH", c["scream"], 0.22), ("SLAM", c["slam"], 0.25), ("hm?", c["couldnt_end"] + 0.06, 0.22), ("buzzer", c["crossed_end"] + 0.03, 0.24), ("twang", c["knob2_end"] + 0.03, 0.35),
     ("silence", c["only_end"] + 0.25, 0.5), ("CLAP 1", c["claps"][0], 0.16), ("CLAP 2", c["claps"][1], 0.16), ("clap 3 (door)", c["claps"][2], 0.14), ("ding", c["bell"], 0.2), ("dong", c["bell"] + 0.22, 0.25), ("mama", c["do1_end"] + 0.03, 0.22)]
for n, t, d in G:
    f = lambda y: 20 * np.log10(np.sqrt((y[int(t * sr):int((t + d) * sr)] ** 2).mean()) + 1e-9)  # noqa: B023,E731
    print(f"{n:16s} {t:6.2f}s  full {f(x):6.1f}  phone {f(b):6.1f}")
