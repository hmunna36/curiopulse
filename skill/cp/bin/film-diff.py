#!/usr/bin/env python3
"""film-diff.py — are two renders the same film? (20 Dec 2026, same-way-circles: the rebuild proof of qa step 12)

usage: $PYTHON film-diff.py <a.mp4> <b.mp4>      (about 30 s for a 28 s Short; reads both, writes nothing)

Compares every frame (decoded yuv420p) and the decoded sound. The small ffmpeg in ~/.cache/cp/bin has no framemd5, psnr or
rawvideo muxer, so the raw frames come through image2pipe. Exit 0 = the same picture and sound, 1 = something differs.
A frame that differs by a mean under about 0.3 of 255 cannot be seen (it happens when a still was drawn on another chip path).
A film joined from shots (parts.py) against one render in one go: every frame differs by about 0.9 (two encodes of the same picture), so "0 frames
identical" is normal there. Look for frames that stand out from the rest, and run `parts.py <work> <mp4> check`: it names the shot (25 Dec 2026).
"""
import subprocess, sys
import numpy as np

W, H = 1080, 1920
N = W * H * 3 // 2


def frames(p):
    q = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', p, '-map', '0:v:0', '-c:v', 'rawvideo', '-pix_fmt', 'yuv420p',
                          '-f', 'image2pipe', '-'], stdout=subprocess.PIPE, bufsize=N)
    while True:
        d = q.stdout.read(N)
        if len(d) < N:
            return
        yield np.frombuffer(d, np.uint8)


def pcm(p):
    w = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-map', '0:a:0', '-f', 'wav', '-c:a', 'pcm_s16le', '-'],
                       stdout=subprocess.PIPE).stdout
    return np.frombuffer(w[44:44 + (len(w) - 44) // 2 * 2], np.int16)


def main(a, b):
    A, B, n, off = frames(a), frames(b), 0, []
    while True:
        x, y = next(A, None), next(B, None)
        if x is None or y is None:
            longer = (x is None) != (y is None)
            break
        if not np.array_equal(x, y):
            off.append((n, round(float(np.abs(x.astype(np.int16) - y.astype(np.int16)).mean()), 3)))
        n += 1
    print(f'picture: {n - len(off)} of {n} frames identical' + (' · ONE FILM IS LONGER' if longer else ''))
    if off:
        print('  worst (frame, mean difference of 255):', sorted(off, key=lambda t: -t[1])[:6])
    s, t = pcm(a), pcm(b)
    same = len(s) == len(t) and np.array_equal(s, t)
    m = min(len(s), len(t))
    print('sound: ' + ('identical' if same else f'differs (lengths {len(s)} and {len(t)}, largest step '
                       f'{int(np.abs(s[:m].astype(int) - t[:m].astype(int)).max()) if m else "n/a"} of 32767)'))
    return 0 if same and not off and not longer else 1


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1], sys.argv[2]))
