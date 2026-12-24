"""Render the Short in pieces, one MP4 per shot, two browsers at a time, and join them without re-encoding.
Usage: python3 parts.py <work_dir> <out.mp4> [shot,shot,...]     (no list = every shot; a list = only those again, then join)
The pieces stay in <work>/parts; a fix to one shot costs that shot only. Sound is muxed from <work>/mix.wav."""
import concurrent.futures as cf, json, os, subprocess, sys, time
W, OUT = sys.argv[1], sys.argv[2]
only = set(sys.argv[3].split(",")) if len(sys.argv) > 3 else None
TL = json.load(open(f"{W}/timeline.json")); fps = TL["fps"]; N = round(TL["duration"] * fps); D = f"{W}/parts"; os.makedirs(D, exist_ok=True)
S = TL["shots"]; cut = [round(s["start"] * fps) for s in S] + [N]
def go(i):
    s = S[i]; p = f"{D}/{i:02d}_{s['id']}.mp4"
    if only is not None and s["id"] not in only and os.path.exists(p): return None
    r = subprocess.run(["node", "render.js", f"{W}/timeline.json", p, f"{cut[i]}-{cut[i + 1] - 1}"], capture_output=True, text=True)
    look = [l for l in r.stdout.splitlines() if l.startswith("look:")]
    if r.returncode or "[pageerror]" in r.stderr + r.stdout or not look or "cine" not in look[0] or "classic (" in look[0]: return f"FAILED {s['id']}: {r.stdout[-300:]} {r.stderr[-300:]}"
    return None
t0 = time.time(); order = sorted(range(len(S)), key=lambda i: cut[i] - cut[i + 1])          # the longest first
with cf.ThreadPoolExecutor(2) as ex: bad = [r for r in ex.map(go, order) if r]
if bad: sys.exit("\n".join(bad))
open(f"{D}/list.txt", "w").write("".join(f"file '{i:02d}_{s['id']}.mp4'\n" for i, s in enumerate(S)))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{D}/list.txt", "-i", f"{W}/mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", OUT], check=True)
print(f"joined {len(S)} pieces, {N} frames, {time.time() - t0:.0f} s, {os.path.getsize(OUT) / 1e6:.1f} MB")
