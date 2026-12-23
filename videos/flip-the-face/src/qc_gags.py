"""How loud each joke's sound is in the finished mix, in its own window (RMS, dB), next to the narrator's level.
Usage: python3 qc_gags.py <work_dir>   (a gag should sit about -14 to -24 dB; the voice about -16)"""
import json, sys
import numpy as np, soundfile as sf
W = sys.argv[1]; x, sr = sf.read(W + "/mix.wav"); c = json.load(open(W + "/timeline.json"))["cues"]; x = x.mean(1)
def r(a, b): y = x[int(a * sr):int(b * sr)]; return 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9)
print("voice, 'upside DOWN': %.1f" % r(c["upside"], c["down_end"]))
for n, a, b in [("clock + slide", c["phone_end"] + 0.1, c["chimpin"] + 0.3), ("ook?", c["chimpin"] + 0.42, c["chimpin"] + 0.6), ("chimp's scream", c["yell"], c["yell"] + 0.5), ("the turn-over", c["roll"] - 0.05, c["his"]),
                ("spring back", c["down_end"] + 0.16, c["down_end"] + 0.36), ("wheel, before STOP", c["creepy_end"] + 0.1, c["just"] - 0.1), ("eyelids", c["right_end"] + 0.04, c["right_end"] + 0.24), ("one, two", c["counts_end"] - 0.02, c["counts_end"] + 0.24),
                ("silence before FINE", c["mouth2_end"] + 0.08, c["stampin"] - 0.06), ("FINE!", c["stampin"], c["stampin"] + 0.25), ("desk bell", c["fine_end"] + 0.02, c["fine_end"] + 0.25), ("second scream", c["scream"], c["scream"] + 0.5), ("shhh", c["someone_end"] + 0.1, c["someone_end"] + 0.5)]:
    print("%-22s %.2f-%.2f  %.1f dB" % (n, a, b, r(a, b)))
