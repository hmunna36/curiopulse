"""Render the Short in pieces, one MP4 per shot, two browsers at a time, and join them without re-encoding.
Usage: python3 parts.py <work_dir> <out.mp4> [shot,shot,...]     (no list = every shot; a list = only those again, then join)
       python3 parts.py <work_dir> <out.mp4> none                (only the join: a new mix)
       python3 parts.py <work_dir> <out.mp4> check               (nothing rendered: which shots of the MP4 are out of date?)
The pieces stay in <work>/parts; a fix to one shot costs that shot only. Sound is muxed from <work>/mix.wav.
After a partial render or a re-mux the check runs by itself: it draws two stills a shot with the code as it is NOW and compares them with
the MP4, so a shot left off the list cannot ship by accident (fingers-crossed, 25 Dec 2026: the redrawn arm, one shot forgotten)."""
import concurrent.futures as cf, io, json, os, shutil, subprocess, sys, tempfile, time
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
def stale(limit=8.0):
    """[(shot, frame, difference)] for the shots whose picture in OUT is not what the code draws now. The difference is the worst 40 px block's
    mean step in brightness, of 255: compression alone stays under about 3."""
    import numpy as np
    from PIL import Image
    want = sorted({f for i in range(len(S)) for f in (min(cut[i] + 2, cut[i + 1] - 1), (cut[i] + cut[i + 1]) // 2)})
    d = tempfile.mkdtemp(prefix="stale_", dir=W)
    def draw(k): return subprocess.run(["node", "render.js", f"{W}/timeline.json", f"{d}/{k}", ",".join(map(str, want[k::3]))], capture_output=True, text=True)
    def film(f):
        r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, (f - 0.5) / fps):.5f}", "-i", OUT, "-frames:v", "1", "-c:v", "png", "-f", "image2pipe", "-"], capture_output=True)
        return Image.open(io.BytesIO(r.stdout)).convert("RGB")
    def light(im):
        a = np.asarray(im, np.float32) @ np.array([0.2126, 0.7152, 0.0722], np.float32); h, w = a.shape[0] // 40 * 40, a.shape[1] // 40 * 40
        return a[:h, :w].reshape(h // 40, 40, w // 40, 40).mean((1, 3))
    def one(f):
        k = want.index(f) % 3; p = f"{d}/{k}/f_{f:04d}.png"
        return f, float(np.abs(light(Image.open(p).convert("RGB")) - light(film(f))).max())
    try:
        with cf.ThreadPoolExecutor(3) as ex:
            for r in ex.map(draw, range(3)):
                if r.returncode: return [("the check itself", -1, r.stderr[-200:])]
            got = list(ex.map(one, want))
    finally: shutil.rmtree(d, ignore_errors=True)
    worst = {}
    for f, v in got:
        i = max(j for j in range(len(S)) if cut[j] <= f)
        if v > worst.get(i, (0, 0))[1]: worst[i] = (f, v)
    print("check: worst difference a shot: " + " ".join(f"{S[i]['id']} {worst[i][1]:.1f}" for i in sorted(worst)))
    return [(S[i]["id"], *worst[i]) for i in sorted(worst) if worst[i][1] > limit]


def report():
    bad = stale()
    if bad: print("OUT OF DATE in the MP4 (the code now draws them differently; render them again before you ship): " + ", ".join(f"{s} (frame {f}, {v if isinstance(v, str) else round(v, 1)})" for s, f, v in bad))
    else: print("check: every shot in the MP4 is what the code draws now")
    return bad


if only == {"check"}: sys.exit(1 if report() else 0)
t0 = time.time(); order = sorted(range(len(S)), key=lambda i: cut[i] - cut[i + 1])          # the longest first
with cf.ThreadPoolExecutor(2) as ex: bad = [r for r in ex.map(go, order) if r]
if bad: sys.exit("\n".join(bad))
open(f"{D}/list.txt", "w").write("".join(f"file '{i:02d}_{s['id']}.mp4'\n" for i, s in enumerate(S)))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{D}/list.txt", "-i", f"{W}/mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", OUT], check=True)
print(f"joined {len(S)} pieces, {N} frames, {time.time() - t0:.0f} s, {os.path.getsize(OUT) / 1e6:.1f} MB")
if only is not None: report()
