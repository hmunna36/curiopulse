"""CurioPulse sound kit: the synthesized SFX and instrument atoms every Short reuses, plus score helpers.

Everything is numpy/scipy synthesis (no samples). Import it from a video's audio.py:
    from sfxkit import *            # atoms + score helpers + everything sfxlib exports
Atoms return mono arrays (or (2, n) stereo where noted); place them with Bus.add(sig, t, gain, pan).
Score helpers take the music bus first: groove(mus, t0, t1, bpm, chords, ...), drone(mus, ...),
crash(mus, t), bwomp(mus, t). Grown over the hypnic-jerk and finger-wrinkles Shorts; add new atoms here
(not in a video's audio.py) when they are reusable.
"""
import numpy as np

import sfxlib as L
from sfxlib import (SR, Bus, ar, attack_decay, bell, blip, brown, buzz, crack, crackle, db, expdecay, fade, filt,  # noqa: F401
                    hiss, mtof, note, pan_st, pink, reverb_ir, saw, svf_bp, thump, thunder, true_peak_limit, white,
                    whoosh)


# ================================================================= atoms
# ================================================================= atoms
def tone(freq, dur, att=0.005, rel=0.02):
    n = int(dur * SR)
    return fade(np.sin(2 * np.pi * freq * ar(n)) * np.minimum(1, ar(n) / att), 0, rel)


def glide(f0, f1, dur, shape=1.0):
    n = int(round(dur * SR))
    f = f0 * (f1 / f0) ** (np.linspace(0, 1, n) ** shape)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def music_box(freq, dur=1.6, seed=0):
    """plucked comb + bell partials: bright attack, long shimmer"""
    n = int(dur * SR)
    t = ar(n)
    y = np.zeros(n)
    for ratio, amp, tau in ((1, 1.0, 0.9), (2.0, 0.35, 0.5), (3.0, 0.12, 0.3), (5.1, 0.08, 0.12), (8.2, 0.05, 0.05)):
        y += amp * np.sin(2 * np.pi * freq * ratio * t + ratio) * np.exp(-t / tau)
    y += 0.25 * filt(white(n, seed), "highpass", 5000) * np.exp(-t / 0.004)
    return fade(y * np.minimum(1, t / 0.0015), 0.0005, 0.08)


def marimba(freq, dur=0.7, seed=0, bright=1.0):
    n = int(dur * SR)
    t = ar(n)
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.28) + 0.35 * bright * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t / 0.05)
    y += 0.12 * bright * np.sin(2 * np.pi * freq * 9.2 * t) * np.exp(-t / 0.015)
    return fade(y * np.minimum(1, t / 0.002), 0.0005, 0.04)


def pizz(freq, dur=0.5, seed=0):
    n = int(dur * SR)
    t = ar(n)
    y = sum(np.sin(2 * np.pi * freq * k * t + k) / k ** 1.2 * np.exp(-t / (0.22 / k ** 0.5)) for k in range(1, 9) if freq * k < 9000)
    return fade(filt(y, "lowpass", 3500) * np.minimum(1, t / 0.003), 0.0005, 0.03)


def pad(freqs, dur, att=0.5, cutoff=1200, seed=0, voices=3):
    n = int(dur * SR)
    y = sum(note(f, dur, att, 20, cutoff, voices=voices, seed=seed + i) for i, f in enumerate(freqs))
    env = np.minimum(1, ar(n) / att) * np.minimum(1, (dur - ar(n)) / 0.4)
    return fade(y * env / len(freqs), 0.01, 0.05)


def kick(g=1.0):
    return thump(0.35, 140, 48, 0.12) * g


def snare(seed=0, dur=0.18):
    n = int(dur * SR)
    return fade(filt(white(n, seed), "bandpass", [1500, 7000]) * expdecay(n, 0.05) + 0.5 * np.sin(2 * np.pi * 190 * ar(n)) * expdecay(n, 0.03), 0.0005, 0.02)


def hat(seed=0, tau=0.012):
    n = int(0.05 * SR)
    return filt(white(n, seed), "highpass", 7500) * expdecay(n, tau)


def snap(seed=0):
    n = int(0.06 * SR)
    return fade(filt(white(n, seed), "bandpass", [1800, 5000]) * expdecay(n, 0.008), 0.0003, 0.01)


def cymbal(seed=0, dur=2.0):
    n = int(dur * SR)
    return np.stack([filt(white(n, seed + i), "highpass", 5000) * attack_decay(n, 0.002, 0.6) for i in (0, 1)])


def creak(dur, seed, f0=70, f1=180, res=(420, 950, 1800)):
    """wooden stick-slip creak: a jittery impulse train through a few resonances"""
    n = int(dur * SR)
    r = np.random.default_rng(seed)
    f = np.linspace(f0, f1, n) * (1 + 0.25 * filt(r.standard_normal(n), "lowpass", 8))
    ph = np.cumsum(f) / SR
    imp = np.zeros(n)
    idx = np.where(np.diff(np.floor(ph)) > 0)[0]
    imp[idx] = r.uniform(0.5, 1.0, len(idx))
    y = sum(filt(imp, "bandpass", [fr * 0.9, fr * 1.1]) * a for fr, a in zip(res, (1.0, 0.7, 0.4)))
    env = np.sin(np.pi * np.linspace(0, 1, n)) ** 0.6
    return fade(y * env / (np.abs(y).max() + 1e-9), 0.005, 0.03)


def springs(seed=0, dur=0.9):
    """mattress springs: detuned metallic twangs with a wobbling pitch"""
    n = int(dur * SR)
    t = ar(n)
    y = np.zeros(n)
    for f, a, tau in ((210, 1.0, 0.35), (523, 0.5, 0.2), (1370, 0.25, 0.1), (2600, 0.12, 0.05)):
        fm = f * (1 + 0.06 * np.exp(-t / 0.15) * np.sin(2 * np.pi * 22 * t))
        y += a * np.sin(2 * np.pi * np.cumsum(fm) / SR) * np.exp(-t / tau)
    return fade(y * np.minimum(1, t / 0.002), 0.0005, 0.05)


def scratch(dur=0.32, seed=0):
    """record scratch: back-and-forth pitch warble through a moving band"""
    n = int(dur * SR)
    t = ar(n) / dur
    mod = np.sin(2 * np.pi * (1.5 * t + 0.8 * t * t))
    fc = 900 + 700 * mod
    y = svf_bp(pink(n, seed), np.abs(fc) + 300, 0.35)
    tone_ = glide(700, 1400, dur, 1.0) * (0.5 + 0.5 * mod)
    y = y / (np.abs(y).max() + 1e-9) + 0.35 * tone_
    return fade(y * np.sin(np.pi * np.clip(t * 1.1, 0, 1)) ** 0.5, 0.002, 0.03)


def cricket(seed=0, pulses=3, f=4700):
    y = np.zeros(int(0.12 * SR))
    for k in range(pulses):
        n = int(0.014 * SR)
        p = np.sin(2 * np.pi * f * ar(n)) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
        i = int(k * 0.024 * SR)
        y[i:i + n] += p
    return y


def crickets(t0, t1, bus, gain, seed=0, f=4700, rate=1.1):
    # gain is linear (db(-30) = 0.03); a negative number is read as dB: passed -30 as is, it played the crickets at 30x
    # full scale, and the sfx bus (scaled to its loudest peak) pushed every other effect ~25 dB down (ears-ring, 15 Oct 2026)
    if gain < 0:
        gain = db(gain)
    r = np.random.default_rng(seed)
    tk = t0 + r.uniform(0, 0.4)
    while tk < t1:
        bus.add(cricket(r.integers(1000), r.integers(2, 5), f * r.uniform(0.97, 1.03)), tk, gain * r.uniform(0.5, 1.0), pan=r.uniform(-0.8, 0.8))
        tk += r.uniform(0.35, 1.0) / rate


def clock_ticks(t0, t1, bus, gain):
    k, tk = 0, np.ceil(t0)
    while tk < t1:
        n = int(0.02 * SR)
        y = filt(white(n, 700 + k), "bandpass", [1800 if k % 2 else 2400, 6000]) * expdecay(n, 0.003)
        bus.add(y, tk, gain, pan=0.5)
        tk += 1.0
        k += 1


def breath(dur, seed, exhale=False):
    n = int(dur * SR)
    env = np.sin(np.pi * np.linspace(0, 1, n)) ** (1.6 if not exhale else 0.9)
    y = filt(white(n, seed), "bandpass", [350, 2400] if not exhale else [220, 1500]) * env
    return fade(y / (np.abs(y).max() + 1e-9), 0.01, 0.05)


def heartbeat(seed=0, g=1.0):
    out = np.zeros(int(0.45 * SR))
    for dt, gg in ((0, 1.0), (0.16, 0.65)):
        th = thump(0.26, 82, 42, 0.07) * gg
        th += 0.35 * gg * filt(white(len(th), seed), "lowpass", 180) * expdecay(len(th), 0.02)
        i = int(dt * SR)
        out[i:i + len(th)] += th[: len(out) - i]
    return out * g


def jolt_hit(bus, bed, t, big=1.0, seed=0):
    """the hypnic jerk itself: sub kick + bed creak + duvet whoosh + springs"""
    bus.add(thump(0.8, 120, 36, 0.22), t, db(-2) * big)
    bus.add(np.stack([crack(0.16, 40 + seed, 0.02, 2200), crack(0.16, 41 + seed, 0.02, 2200)]), t, db(-14) * big)
    bus.add(pan_st(whoosh(0.35, 500, 2500, 42 + seed, 0.3), 0), t - 0.02, db(-11) * big)
    bed.add(pan_st(creak(0.55, 43 + seed), 0.2), t + 0.02, db(-17) * big)
    bus.add(springs(44 + seed), t + 0.01, db(-21) * big, pan=-0.1)


def pops(times, bus, gain, seed=0):
    r = np.random.default_rng(seed)
    for i, ti in enumerate(times):
        f = r.uniform(500, 1300)
        bus.add(blip(f, f * 1.6, 0.07, 800 + i, 0.02), ti, gain, pan=r.uniform(-0.7, 0.7))
        bus.add(springs(900 + i, 0.4) * 0.5, ti + 0.01, gain * db(-8), pan=r.uniform(-0.7, 0.7))


def siren(dur, seed=0):
    n = int(dur * SR)
    t = ar(n)
    f = 620 + 280 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 1.6 * t)))
    f = filt(f, "lowpass", 30)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR)
    y = np.tanh(2.2 * y) + 0.3 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)
    return fade(filt(y, "bandpass", [300, 4000]), 0.02, 0.05)


def klaxon(dur=0.7, seed=0):
    """comedic 'awooga': a buzzy saw that swoops up, through a vowel-ish band"""
    n = int(dur * SR)
    t = ar(n) / dur
    f = 180 + 260 * np.clip(t * 1.6, 0, 1) ** 0.7
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) / k for k in range(1, 18))
    fc = 700 + 900 * np.clip(t * 1.6, 0, 1)
    y = 0.6 * filt(y, "bandpass", [500, 2600]) + 0.4 * np.tanh(1.5 * y)
    return fade(y * np.minimum(1, ar(n) / 0.02) * np.where(t > 0.85, (1 - t) / 0.15, 1), 0.005, 0.02)


def squeak(dur=0.14, f0=1900, f1=2900):
    n = int(dur * SR)
    t = ar(n)
    f = np.linspace(f0, f1, n) * (1 + 0.03 * np.sin(2 * np.pi * 38 * t))
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.7, 0.002, 0.02)


def owl(seed=0):
    out = np.zeros(int(1.2 * SR))
    for dt, f in ((0, 410), (0.45, 380)):
        n = int(0.32 * SR)
        y = np.sin(2 * np.pi * np.cumsum(np.linspace(f * 1.05, f, n)) / SR) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
        y += 0.2 * filt(white(n, seed), "bandpass", [300, 800]) * np.sin(np.pi * np.linspace(0, 1, n))
        out[int(dt * SR):int(dt * SR) + n] += y
    return out


def frogs(t0, t1, bus, gain, seed=0):
    r = np.random.default_rng(seed)
    tk = t0 + r.uniform(0, 0.3)
    while tk < t1:
        n = int(r.uniform(0.12, 0.25) * SR)
        t = ar(n)
        y = np.sin(2 * np.pi * r.uniform(260, 420) * t) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * r.uniform(18, 26) * t)))
        bus.add(fade(filt(y, "lowpass", 1800) * np.sin(np.pi * np.linspace(0, 1, n)), 0.005, 0.02), tk, gain * r.uniform(0.5, 1), pan=r.uniform(-0.9, 0.9))
        tk += r.uniform(0.4, 1.2)


def rustle(dur, seed):
    n = int(dur * SR)
    r = np.random.default_rng(seed)
    gate = (filt(r.standard_normal(n), "lowpass", 30) > 0.3).astype(float)
    gate = filt(gate, "lowpass", 60)
    return fade(filt(white(n, seed), "bandpass", [1500, 9000]) * gate * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.5, 0.01, 0.05)


def glitch_burst(dur, seed):
    n = int(dur * SR)
    r = np.random.default_rng(seed)
    y = np.zeros(n)
    i = 0
    while i < n:
        L_ = int(r.uniform(0.01, 0.05) * SR)
        kind = r.integers(3)
        seg = np.sin(2 * np.pi * r.uniform(200, 2400) * ar(L_)) if kind == 0 else white(L_, int(r.integers(1_000_000)))
        if kind == 2:
            seg = np.round(buzz(L_, r.uniform(60, 200), int(r.integers(1_000_000))) * 4) / 4
        y[i:i + L_] = seg[: n - i] * r.uniform(0.3, 1.0)
        i += L_ + int(r.uniform(0, 0.02) * SR)
    return fade(filt(y, "highpass", 150), 0.002, 0.02)


def riser(dur, seed=0, f0=200, f1=1600):
    n = int(round(dur * SR))
    dur = n / SR
    y = filt(white(n, seed), "highpass", 1500) * np.linspace(0, 1, n) ** 3 + 0.3 * glide(f0, f1, dur, 1.5) * np.linspace(0, 1, n) ** 2
    return fade(y, 0.01, 0.005)


def slide_whistle(dur, f0=1900, f1=500):
    n = int(dur * SR)
    t = ar(n)
    f = f0 * (f1 / f0) ** (t / dur) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.1 * filt(white(n, 5), "bandpass", [800, 3000])
    return fade(y * np.minimum(1, t / 0.05), 0.01, 0.1)


def drumroll(dur, seed=0):
    n = int(dur * SR)
    y = np.zeros(n)
    tk, k = 0.0, 0
    while tk < dur - 0.02:
        s = snare(seed + k, 0.08) * (0.25 + 0.75 * (tk / dur) ** 1.4)
        i = int(tk * SR)
        y[i:i + len(s)] += s[: n - i]
        tk += 1.0 / (14 + 12 * tk / dur)
        k += 1
    return y


# ================================================================= new atoms (water, comedy, props)
def splash(dur=0.9, seed=0, big=1.0):
    n = int(dur * SR)
    t = ar(n)
    y = filt(white(n, seed), "bandpass", [300, 7000]) * attack_decay(n, 0.004, 0.16 * big)
    y += 0.6 * crackle(n, 2600 * expdecay(n, 0.25), seed + 1, 1500, 9000, 0.0012)
    y += 0.5 * filt(pink(n, seed + 2), "lowpass", 900) * attack_decay(n, 0.01, 0.3)
    return fade(y / (np.abs(y).max() + 1e-9), 0.001, 0.08)


def bloop(f0=180, f1=55, dur=0.5):
    n = int(dur * SR)
    return fade(glide(f0, f1, dur, 0.5) * attack_decay(n, 0.004, 0.14), 0.001, 0.05)


def drip(seed=0, f=1500):
    n = int(0.12 * SR)
    t = ar(n)
    y = np.sin(2 * np.pi * np.cumsum(f * (1 - 0.35 * np.minimum(1, t / 0.03))) / SR) * attack_decay(n, 0.001, 0.035)
    return fade(y + 0.2 * filt(white(n, seed), "highpass", 4000) * expdecay(n, 0.003), 0.0005, 0.02)


def gurgle(dur, seed=0, rate=18):
    n = int(dur * SR)
    y = np.zeros(n)
    r = np.random.default_rng(seed)
    tk = 0.0
    while tk < dur - 0.06:
        m = int(r.uniform(0.02, 0.05) * SR)
        f0 = r.uniform(250, 600)
        b = glide(f0, f0 * r.uniform(1.6, 2.6), m / SR, 0.6) * np.sin(np.pi * np.linspace(0, 1, m))
        i = int(tk * SR)
        y[i:i + m] += b[: n - i] * r.uniform(0.4, 1)
        tk += r.exponential(1 / rate)
    return fade(y, 0.005, 0.02)


def squelch(dur=0.5, seed=0):
    n = int(dur * SR)
    t = ar(n) / dur
    fc = 300 + 1200 * np.abs(np.sin(np.pi * t * 1.5))
    y = svf_bp(pink(n, seed), fc, 0.35)
    y = y / (np.abs(y).max() + 1e-9) * np.sin(np.pi * t) ** 0.6 * (0.7 + 0.3 * np.sin(2 * np.pi * 14 * ar(n)))
    return fade(y, 0.005, 0.03)


def buzzer(dur=0.45):
    n = int(dur * SR)
    t = ar(n)
    y = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.6 + np.sign(np.sin(2 * np.pi * 164 * t)) * 0.4
    return fade(filt(y, "lowpass", 2200) * np.minimum(1, t / 0.01), 0.002, 0.04)


def wahwah(seed=0):
    out = np.zeros(int(1.2 * SR))
    for k, (m, d) in enumerate(((58, 0.34), (57, 0.62))):
        n = int(d * SR)
        t = ar(n)
        f = mtof(m) * (1 + (0.02 * np.sin(2 * np.pi * 6 * t) if k == 1 else 0))
        ph = 2 * np.pi * np.cumsum(np.full(n, 1.0) * f) / SR
        y = sum(np.sin(j * ph) / j for j in range(1, 14))
        cut = 300 + 1500 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
        z = np.zeros(n)
        for i0 in range(0, n, 480):  # piecewise filter sweep (the mute opening and closing)
            seg = y[i0:i0 + 480]
            z[i0:i0 + len(seg)] = filt(seg, "lowpass", float(cut[i0]))
        i = int((0 if k == 0 else 0.38) * SR)
        out[i:i + n] += fade(z * np.minimum(1, t / 0.03), 0.01, 0.06)
    return out


def bonk():
    n = int(0.25 * SR)
    t = ar(n)
    y = np.sin(2 * np.pi * 520 * t) * np.exp(-t / 0.05) + 0.5 * np.sin(2 * np.pi * 1310 * t) * np.exp(-t / 0.02)
    return fade(y + 0.3 * filt(white(n, 5), "highpass", 3000) * expdecay(n, 0.002), 0.0005, 0.02)


def engine(dur=1.0, seed=0):
    n = int(dur * SR)
    t = ar(n) / dur
    f = 55 + 120 * np.sin(np.pi * np.clip(t * 1.2, 0, 1)) ** 0.8
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph + k) / k for k in range(1, 22)) * (0.8 + 0.2 * np.sin(2 * np.pi * 31 * ar(n)))
    return fade(filt(np.tanh(1.8 * y), "lowpass", 1400) * np.sin(np.pi * np.clip(t, 0, 1)) ** 0.5, 0.02, 0.1)


def jingle(dur=1.2, seed=0, rate=40):
    n = int(dur * SR)
    y = np.zeros(n)
    r = np.random.default_rng(seed)
    tk = 0.0
    while tk < dur - 0.1:
        f = r.uniform(3000, 6200)
        m = int(0.09 * SR)
        b = sum(np.sin(2 * np.pi * f * q * ar(m)) * a for q, a in ((1, 1), (1.47, 0.5), (2.09, 0.3))) * expdecay(m, 0.03)
        i = int(tk * SR)
        y[i:i + m] += b[: n - i] * r.uniform(0.3, 1)
        tk += r.exponential(1 / rate)
    return fade(y / (np.abs(y).max() + 1e-9), 0.005, 0.1)


def pen_tick(seed=0):
    n = int(0.09 * SR)
    return fade(filt(white(n, seed), "bandpass", [1800, 6000]) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.8, 0.002, 0.01)


def shutter():
    y = np.zeros(int(0.12 * SR))
    for dt in (0, 0.05):
        n = int(0.02 * SR)
        i = int(dt * SR)
        y[i:i + n] += filt(white(n, int(dt * 100)), "bandpass", [1500, 7000]) * expdecay(n, 0.004)
    return y


def crumple(dur=0.6, seed=0):
    n = int(dur * SR)
    dens = 2500 * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.6 + 100
    y = crackle(n, dens, seed, 800, 6000, 0.0015)
    return fade(y * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.4, 0.005, 0.05)


def ticking(t0, t1, bus, gain, r0=4, r1=22, seed=0):
    tk, k = t0, 0
    while tk < t1:
        p = (tk - t0) / max(1e-6, t1 - t0)
        n = int(0.015 * SR)
        bus.add(filt(white(n, seed + k), "bandpass", [2200 if k % 2 else 3000, 7000]) * expdecay(n, 0.003), tk, gain, pan=0.4 * (-1) ** k)
        tk += 1.0 / (r0 + (r1 - r0) * p)
        k += 1


# ================================================================= buses


# ================================================================= timing helpers
def span(a, b):
    """seconds -> sample index pair"""
    return int(a * SR), int(b * SR)


def gate(n, spans, smooth=0.12):
    """0/1 mask that is on inside the given (t0, t1) spans, with smoothed edges (for ambience beds)"""
    m = np.zeros(n)
    for a, b in spans:
        i0, i1 = span(a, b)
        m[max(0, i0):max(0, i1)] = 1
    k = max(1, int(smooth * SR))
    return np.convolve(m, np.ones(k) / k, "same")


# ================================================================= score helpers (music bus first)
ROOTS = {"C": 48, "C#": 49, "Db": 49, "D": 50, "Eb": 51, "E": 52, "F": 53, "F#": 54, "Gb": 54, "G": 55, "Ab": 56,
         "A": 57, "Bb": 58, "B": 59}


def groove(mus, t0, t1, bpm, chords, gain=0.0, seed=0, kick_on=True, snaps=True, arp=True, bass=True, padv=True,
           half=False, cutoff=1400, sixteen=False):
    """a bouncy pad + pizzicato bass + marimba arpeggio + kick/snap/hat groove over a chord loop
    (one chord per bar, e.g. ["F", "Bb", "C", "F"], "m" suffix = minor)"""
    beat = 60.0 / bpm * (2 if half else 1)
    bars = int(np.ceil((t1 - t0) / (4 * beat)))
    for bar in range(bars):
        b0 = t0 + bar * 4 * beat
        if b0 >= t1:
            break
        name = chords[bar % len(chords)]
        minor = name.endswith("m")
        r = ROOTS[name.rstrip("m")]
        tones = [r, r + (3 if minor else 4), r + 7, r + 12]
        bl = min(4 * beat, t1 - b0)
        if padv:
            mus.add(pad([mtof(x) for x in tones[:3]], bl + 0.05, 0.3, cutoff, seed + bar), b0, db(-25 + gain))
        if bass:
            for e, bt in enumerate((0, 1.5, 2, 3, 3.5)):
                tb = b0 + bt * beat
                if tb >= t1:
                    break
                mus.add(pizz(mtof(r - 12 + (7 if bt == 3 else 0)), 0.45, seed + e) * 1.2, tb, db(-15 + gain))
        if arp:
            pat = [0, 2, 1, 3, 2, 1, 3, 2]
            steps = 16 if sixteen else 8
            for s8 in range(steps):
                ta = b0 + s8 * beat * (4 / steps)
                if ta >= t1:
                    break
                mus.add(marimba(mtof(tones[pat[s8 % 8]] + 12), 0.5, seed + s8), ta, db(-21 + gain), pan=0.4 * (-1) ** s8)
        for bt in range(4):
            tb = b0 + bt * beat
            if tb >= t1:
                break
            if kick_on and bt in (0, 2):
                mus.add(kick(), tb, db(-16 + gain))
            if snaps and bt in (1, 3):
                mus.add(snap(int(tb * 100)), tb, db(-18 + gain), pan=0.25)
            mus.add(hat(int(tb * 1000) % 100000), tb + beat / 2, db(-30 + gain), pan=-0.3)


def drone(mus, t0, t1, notes, cutoff=500, gain=-24.0, seed=0, swell=0.3):
    """sustained detuned-saw chord (MIDI notes) for tension or wonder"""
    dur = t1 - t0
    y = sum(note(mtof(m), dur, swell, 9, cutoff, voices=2, seed=seed + i) for i, m in enumerate(notes))
    mus.add(pan_st(fade(y, 0.05, 0.08), 0), t0, db(gain))


def crash(mus, t, gain=-20.0, seed=0):
    mus.add(cymbal(seed, 1.6), t, db(gain))


def bwomp(mus, t, m=34, gain=-10.0):
    """a comedic low brass-ish blat (MIDI note m)"""
    n = int(0.6 * SR)
    f = mtof(m) * (1 - 0.06 * np.minimum(1, ar(n) / 0.5))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) / k for k in range(1, 16))
    mus.add(pan_st(fade(filt(np.tanh(1.5 * y), "lowpass", 900) * attack_decay(n, 0.02, 0.3), 0.005, 0.08), 0), t, db(gain))


def silence(bus, spans):
    """hard-mute a bus inside (t0, t1) spans: the comedy stops (the score drops out for a punchline)"""
    for a, b in spans:
        i0, i1 = span(a, b)
        bus.x[:, max(0, i0):max(0, i1)] *= 0


# ================================================================= ice + drinks (brain-freeze)
def ice_crack(dur=0.9, seed=0):
    """freezing over: a sharp crack, glassy high shimmer and a crackling frost tail (mono)"""
    n = int(dur * SR)
    y = np.zeros(n)
    c = crack(min(dur, 0.3), seed, 0.035, 1500)
    y[:len(c)] += c * 0.8
    y += 0.5 * crackle(n, 1400 * expdecay(n, dur * 0.35), seed + 3, 2500, 10000)
    r = np.random.default_rng(seed)
    for k in range(5):
        b = bell(r.uniform(2600, 5200), dur - 0.02, 0.18) * 0.12
        i0 = int(r.uniform(0.0, 0.12) * SR)
        y[i0:i0 + len(b)] += b[: n - i0]
    return fade(y / (np.max(np.abs(y)) + 1e-9), 0.0005, 0.05)


def slurp(dur=0.8, seed=0, rate=14.0):
    """a straw slurp: a wobbling band of noise with bubbly gargle and a rising pitch (mono)"""
    n = int(dur * SR)
    t = ar(n)
    fc = np.linspace(500, 1300, n) * (1 + 0.25 * np.sin(2 * np.pi * rate * t))
    y = svf_bp(pink(n, seed), fc, 0.9)
    trem = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * rate * 0.5 * t + np.sin(2 * np.pi * 3 * t)))
    y = y / (np.max(np.abs(y)) + 1e-9) * trem * np.minimum(1, t / 0.04)
    return fade(y, 0.005, 0.08)


# ================================================================= kitchen + chemistry (onion-tears)
def chop(seed=0, wood=1.0):
    """a knife hitting a wooden cutting board: a woody knock plus a short blade click"""
    n = int(0.16 * SR)
    knock = thump(0.16, 520, 180, 0.03) * 0.8 * wood
    body = filt(white(n, seed), "bandpass", [600, 1400]) * attack_decay(n, 0.0008, 0.018) * 0.7
    click = filt(white(n, seed + 3), "highpass", 3500) * attack_decay(n, 0.0004, 0.006) * 0.5
    y = knock + body + click
    return fade(y / (np.max(np.abs(y)) + 1e-9), 0.0003, 0.02)


def chomp(seed=0):
    """a cartoon munch: two quick wet clicks with a low body (the enzymes eating molecules)"""
    y = np.zeros(int(0.22 * SR))
    for k, t0 in enumerate((0.0, 0.09)):
        s = thump(0.1, 380 - 60 * k, 160, 0.02) * 0.7 + filt(white(int(0.1 * SR), seed + k), "bandpass", [1200, 4000]) * attack_decay(int(0.1 * SR), 0.001, 0.01) * 0.6
        i = int(t0 * SR)
        y[i:i + len(s)] += s[:len(y) - i]
    return fade(y / (np.max(np.abs(y)) + 1e-9), 0.0005, 0.02)


def gas_hiss(dur=1.2, seed=0):
    """a soft rising fizz for gas or spray escaping"""
    n = int(dur * SR)
    y = filt(white(n, seed), "bandpass", [2500, 7000]) * np.linspace(0.2, 1, n) ** 1.5 + 0.4 * crackle(n, 400, seed + 1, 3000, 9000)
    return fade(y / (np.max(np.abs(y)) + 1e-9) * np.linspace(1, 0.7, n), 0.05, 0.15)


# ================================================================= yawns, buses, bellies (yawning-contagious)
def yawn_voice(dur=1.2, f0=260.0, f1=120.0, seed=0, breathy=0.55, formants=((820, 380), (1250, 820))):
    """a cartoon yawn: a breathy vowel whose pitch sags and whose formants slide from 'aah' to 'ooh' (mono).
    f0 -> f1 is the pitch glide (a dog: 700 -> 380; a big man: 170 -> 85)."""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = f0 * (f1 / f0) ** (u ** 0.8) * (1 + 0.035 * np.sin(2 * np.pi * 5.5 * ar(n)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 28))
    (a1, b1), (a2, b2) = formants
    y = svf_bp(src, a1 + (b1 - a1) * u, 0.22) + 0.55 * svf_bp(src, a2 + (b2 - a2) * u, 0.28)
    y /= np.abs(y).max() + 1e-9
    nz = filt(white(n, seed), "bandpass", [300, 3200])
    nz = svf_bp(nz, a1 + (b1 - a1) * u + 300, 0.5)
    nz /= np.abs(nz).max() + 1e-9
    env = np.sin(np.pi * u) ** 0.6 * np.minimum(1, u / 0.18)
    return fade(((1 - breathy) * y + breathy * nz) * env, 0.02, 0.12)


def stomach_growl(dur=1.0, seed=0):
    """a low hungry rumble: a sagging 70 -> 45 Hz buzz, wobbling, with gurgles on top (mono)"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = 72 * (45 / 72) ** u * (1 + 0.08 * np.sin(2 * np.pi * 7 * ar(n)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.tanh(2.2 * sum(np.sin(k * ph) / k for k in range(1, 12)))
    y = filt(y, "lowpass", 420) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 3.3 * ar(n))))
    y = y / (np.abs(y).max() + 1e-9) + 0.25 * filt(gurgle(dur, seed, 10), "lowpass", 700)
    return fade(y * np.sin(np.pi * u) ** 0.5, 0.03, 0.1)


def bus_hum(n, seed=0):
    """a city bus at speed: a low diesel hum that breathes, road roar and a few rattles (stereo, n samples)"""
    t = ar(n)
    f = 46 + 3 * np.sin(2 * np.pi * 0.13 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    hum = sum(np.sin(k * ph + k) / k ** 1.3 for k in range(1, 9)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.31 * t))
    road = np.stack([filt(pink(n, seed + s), "bandpass", [80, 420]) for s in (1, 2)])   # kept under the speech band
    road /= np.abs(road).max() + 1e-9
    out = pan_st(filt(hum, "lowpass", 260), 0) * 0.55 + road * 0.35
    r = np.random.default_rng(seed)
    tk = 0.4
    while tk < n / SR - 0.1:   # loose window rattles
        m = int(0.05 * SR)
        rat = filt(white(m, int(tk * 100)), "bandpass", [1800, 5200]) * expdecay(m, 0.008) * 0.12
        i = int(tk * SR)
        out[:, i:i + m] += pan_st(rat, r.uniform(-0.8, 0.8))[:, : n - i]
        tk += r.uniform(0.9, 2.4)
    return out


# ================================================================= recorded CC0 one-shots (Kenney's audio packs)
# The curiopulse repo keeps ONE shared, CC0-only sound folder: assets/sfx/kenney/{impact,interface,ui,rpg}/*.ogg
# (assets/sfx/CREDITS.md lists the packs). Videos don't copy it: cc0() finds it in the repo checkout, sparse-checks it
# out on first use (git sparse-checkout add assets/sfx), and decodes into memory (nothing is written into the repo,
# so cleanup.sh stays happy). If the folder can't be had (offline, not pushed yet), cc0() warns once and returns a
# synthesized stand-in, so audio.py never breaks. Families (reference/sound.md): impact/impactWood_heavy,
# impact/impactSoft_medium, impact/impactGlass_light, impact/impactPunch_medium, impact/footstep_wood,
# interface/drop, interface/pluck, interface/select, interface/maximize, ui/click, ui/switch, rpg/chop,
# rpg/knifeSlice, rpg/cloth, rpg/creak, rpg/bookFlip, rpg/footstep ...
import glob as _glob
import os as _os
import re as _re
import subprocess as _sp
import sys as _sys
from fractions import Fraction as _Fraction

try:
    import pedalboard as _pb          # optional (GPL-3.0 tool, used to process audio; never shipped with a video)
except ImportError:
    _pb = None

_SFX_DIR = None
_CC0_CACHE = {}
_CC0_WARNED = set()


def _cc0_warn(msg):
    if msg not in _CC0_WARNED:
        _CC0_WARNED.add(msg)
        print(f"sfxkit: {msg}", file=_sys.stderr)


def sfx_dir():
    """the repo's shared assets/sfx folder (checked out on demand), or None"""
    global _SFX_DIR
    if _SFX_DIR is not None:
        return _SFX_DIR or None
    here = _os.path.dirname(_os.path.abspath(__file__))
    in_repo = _os.path.normpath(_os.path.join(here, "..", "..", ".."))            # videos/<slug>/src -> the repo
    repo_env = _os.environ.get("CP_REPO", _os.path.expanduser("~/Desktop/nightly routines/curiopulse"))
    cands = [_os.environ.get("CP_SFX"), _os.path.join(in_repo, "assets", "sfx"), _os.path.join(repo_env, "assets", "sfx")]
    found = next((c for c in cands if c and _os.path.isdir(_os.path.join(c, "kenney"))), None)
    if not found:
        for repo in (in_repo, repo_env):
            if _os.path.isdir(_os.path.join(repo, ".git")):
                r = _sp.run(["git", "-C", repo, "sparse-checkout", "add", "assets/sfx"], capture_output=True, text=True)
                if r.returncode == 0 and _os.path.isdir(_os.path.join(repo, "assets", "sfx", "kenney")):
                    found = _os.path.join(repo, "assets", "sfx")
                    break
    _SFX_DIR = found or ""
    if not found:
        _cc0_warn("assets/sfx isn't available (not on GitHub yet, or offline): cc0() plays synthesized stand-ins")
    return found


def cc0_list(pattern="*"):
    """names of the recorded sounds matching a glob, e.g. cc0_list('impact/impactWood*')"""
    d = sfx_dir()
    if not d:
        return []
    root = _os.path.join(d, "kenney")
    return sorted(_os.path.relpath(p, root)[:-4] for p in _glob.glob(_os.path.join(root, pattern + ".ogg")))


def _cc0_standin(name, seed):
    n = name.lower()
    if "footstep" in n:
        return thump(0.14, 170, 60, 0.03) * 0.8 + 0.2 * filt(white(int(0.14 * SR), seed), "bandpass", [700, 3000]) * attack_decay(int(0.14 * SR), 0.001, 0.02)
    if "knife" in n:
        return crack(0.16, seed, 0.03, 3000)
    if "chop" in n:
        return chop(seed)
    if any(k in n for k in ("glass", "bell", "bong", "pluck", "confirmation")):
        return bell(1300 + 200 * (seed % 5), 0.6, 0.2)
    if any(k in n for k in ("impact", "drop", "book", "door", "punch", "plank", "wood", "plate", "metal", "tin", "mining", "soft")):
        return thump(0.3, 240, 70, 0.07) + 0.25 * np.concatenate([crack(0.06, seed, 0.01, 1500), np.zeros(int(0.24 * SR))])
    if any(k in n for k in ("click", "switch", "select", "tick", "toggle", "rollover", "scroll", "latch", "mouse")):
        return snap(seed)
    if any(k in n for k in ("maximize", "minimize", "open", "close", "back")):
        return whoosh(0.25, 600, 3000, seed)
    if any(k in n for k in ("cloth", "leather", "belt", "scratch", "coins")):
        return rustle(0.4, seed)
    if "creak" in n:
        return creak(0.5, seed)
    if "error" in n or "glitch" in n:
        return glitch_burst(0.25, seed)
    return blip(800, 1600, 0.08, seed)


def cc0(name, seed=0, pitch=1.0, gain=1.0, stereo=False, room=0.0):
    """A recorded CC0 one-shot at 48 kHz, peak-normalised to `gain`.
    name: one file ('impact/impactWood_heavy_002') or a family ('impact/impactWood_heavy': the variant is picked by seed,
    so repeated hits differ). pitch: playback rate (1.06 = a little higher and shorter; vary it per hit). stereo: keep
    the file's stereo image as (2, n) (else mono, which Bus.add pans). room: 0..1, a small pedalboard room around the
    dry, close-miked recording (needs pedalboard; ignored without it). Place it like any atom:
        sfx.add(cc0('rpg/chop', seed=k, pitch=0.97 + 0.02 * k), c['chop'] + 0.05, db(-14), pan=0.2)"""
    key = (name, seed, round(pitch, 4), stereo, round(room, 3))
    if key not in _CC0_CACHE:
        d = sfx_dir()
        path = None
        if d:
            root = _os.path.join(d, "kenney")
            exact = _os.path.join(root, name + ".ogg")
            if _os.path.isfile(exact):
                path = exact
            else:
                fam = [p for p in _glob.glob(_os.path.join(root, name + "*.ogg"))
                       if _re.fullmatch(_re.escape(_os.path.basename(name)) + r"_?\d+", _os.path.basename(p)[:-4])]
                if fam:
                    path = sorted(fam)[np.random.default_rng(seed).integers(len(fam))]
                else:
                    _cc0_warn(f"no recorded sound '{name}' in {root}: using a synthesized stand-in")
        if path:
            import soundfile as _sf
            x, sr = _sf.read(path, always_2d=True)
            x = x.T.astype(np.float64)                                   # (ch, n)
            if x.shape[0] == 1:
                x = np.vstack([x, x])
            ratio = _Fraction(SR / (sr * pitch)).limit_denominator(2000)  # resample to 48 kHz and change the rate
            if ratio != 1:
                from scipy import signal as _signal
                x = _signal.resample_poly(x, ratio.numerator, ratio.denominator, axis=1)
            if room > 0 and _pb is not None:
                rv = _pb.Pedalboard([_pb.Reverb(room_size=0.22, damping=0.6, wet_level=0.45 * room, dry_level=1.0, width=0.8)])
                tail = np.zeros((2, int(0.35 * SR)))
                x = rv(np.hstack([x, tail]).astype(np.float32), SR).astype(np.float64)
            y = x if stereo else x.mean(axis=0)
        else:
            y = _cc0_standin(name, seed)
            if stereo:
                y = np.vstack([y, y])
        y = fade(y / (np.max(np.abs(y)) + 1e-9), 0.0005, 0.01)
        _CC0_CACHE[key] = y
    return _CC0_CACHE[key] * gain


def phys_hits(work, name=None, min_speed=60.0):
    """impacts from the baked physics (bake_physics.js -> <work>/physics.json), loudest first per moment:
    [(t, speed px/s, body a, body b)] sorted by time. Sound every bounce:
        for t, v, a, b in phys_hits(WORK, 'drop'):
            sfx.add(cc0('impact/impactWood_light', seed=int(t * 100), pitch=0.95 + v / 8000), t, hit_gain(v))"""
    import json as _json
    p = _os.path.join(work, "physics.json")
    if not _os.path.exists(p):
        return []
    data = _json.load(open(p))
    out = []
    for nm, sim in data.items():
        if name and nm != name:
            continue
        out += [(h["t"], h["speed"], h["a"], h["b"]) for h in sim["hits"] if h["speed"] >= min_speed]
    return sorted(out)


def hit_gain(speed, loud=1500.0, top_db=-10.0, range_db=18.0):
    """gain for an impact at `speed` px/s: top_db at `loud` px/s or faster, range_db quieter for a 10x slower hit"""
    return db(top_db - range_db * min(1.0, max(0.0, np.log10(loud / max(speed, 1e-3)))))


# ================================================================= exam halls, guts, 1912 labs (stomach-growl)
def scribble(dur=1.0, seed=0, rate=7.0):
    """pencil on paper: bursts of grainy friction (mono)"""
    n = int(dur * SR)
    t = ar(n)
    am = np.clip(np.sin(2 * np.pi * rate * t + 1.3 * np.sin(2 * np.pi * 1.7 * t)), 0, None) ** 1.5
    y = filt(white(n, seed), "bandpass", [2500, 8000]) * am
    y = y / (np.abs(y).max() + 1e-9) + 0.4 * crackle(n, 300, seed + 1, 3000, 9000) * am
    return fade(y, 0.01, 0.05)


def gulp(seed=0):
    """a cartoon swallow: a wet click, then a pitch drop (mono)"""
    n = int(0.34 * SR)
    y = np.zeros(n)
    m = int(0.02 * SR)
    y[:m] += filt(white(m, seed), "bandpass", [800, 3000]) * expdecay(m, 0.004)
    b = bloop(420, 140, 0.26)
    i = int(0.05 * SR)
    y[i:i + len(b)] += b[: n - i]
    return fade(y, 0.001, 0.03)


def balloon_inflate(dur=0.4, seed=0):
    """a rubber balloon stretching as it fills: a rising squeaky glide with a breath of air (mono)"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = 300 * 3.2 ** (u ** 1.3) * (1 + 0.03 * np.sin(2 * np.pi * 23 * ar(n)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = svf_bp(0.3 * np.sign(np.sin(ph)) + np.sin(ph), np.full(n, 1400.0), 0.5)
    air = filt(white(n, seed), "bandpass", [1500, 6000])
    y = y / (np.abs(y).max() + 1e-9) + 0.25 * air / (np.abs(air).max() + 1e-9)
    return fade(y * np.sin(np.pi * u) ** 0.3, 0.01, 0.05)


def bagpipe_sound(dur=0.8, seed=0, chanter=(880.0,), drone_f=110.0):
    """a bagpipe: buzzy drones (A2 + A3) under a reedy chanter; every chanter note opens with a quick grace note (mono)"""
    n = int(dur * SR)
    t = ar(n)

    def reed(f):
        ph = 2 * np.pi * np.cumsum(f) / SR
        return sum(np.sin(k * ph) / k ** 0.7 for k in range(1, 18))

    dr = reed(np.full(n, drone_f) * (1 + 0.002 * np.sin(2 * np.pi * 4.5 * t))) + 0.6 * reed(np.full(n, 2 * drone_f))
    dr = filt(dr, "lowpass", 2200)
    f = np.zeros(n)
    seg = n // max(1, len(chanter))
    for i, fc in enumerate(chanter):
        a, b = i * seg, (n if i == len(chanter) - 1 else (i + 1) * seg)
        f[a:b] = fc
        f[a:min(b, a + int(0.035 * SR))] = fc * 1.12
    ch = reed(f * (1 + 0.004 * np.sin(2 * np.pi * 6 * t)))
    ch = filt(ch, "bandpass", [700, 4200]) + 0.3 * filt(ch, "highpass", 600)
    y = 0.55 * dr / (np.abs(dr).max() + 1e-9) + 0.6 * ch / (np.abs(ch).max() + 1e-9)
    return fade(np.tanh(1.4 * y) * np.minimum(1, t / 0.03), 0.01, 0.06)


def vacuum_whine(dur=0.6, seed=0):
    """a vacuum cleaner spinning up: motor buzz + rushing air + a rising whine (mono)"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = 140 + 60 * np.minimum(1, u / 0.3)
    ph = 2 * np.pi * np.cumsum(f) / SR
    motor = sum(np.sin(k * ph) / k for k in range(1, 10))
    air = filt(white(n, seed), "bandpass", [700, 3200])
    whine = np.sin(2 * np.pi * np.cumsum(900 + 500 * np.minimum(1, u / 0.3)) / SR)
    y = 0.5 * motor / (np.abs(motor).max() + 1e-9) + 0.6 * air / (np.abs(air).max() + 1e-9) + 0.15 * whine
    return fade(y * np.minimum(1, u / 0.08), 0.01, 0.08)


def piano(freq, dur=0.6, seed=0, bright=1.0):
    """an old upright piano (honky-tonk): decaying partials on two strings a few cents apart (mono)"""
    n = int(dur * SR)
    t = ar(n)
    y = np.zeros(n)
    for det in (1.0, 1.0045):
        for k in range(1, 9):
            fk = freq * k * det * (1 + 0.0004 * k * k)
            if fk > 9000:
                break
            y += np.sin(2 * np.pi * fk * t) * np.exp(-t * (1.5 + 1.2 * k) / max(0.3, bright)) / k ** 1.1
    y *= np.minimum(1, t / 0.002)
    return fade(y / (np.abs(y).max() + 1e-9), 0.001, 0.05)


RAG = {"C": (48, [64, 67, 72]), "A7": (45, [61, 64, 67]), "D7": (50, [66, 69, 72]), "G7": (43, [65, 67, 71]), "F": (41, [65, 69, 72])}


def rag(mus, t0, t1, bpm=126, gain=0.0, seed=0, chords=("C", "A7", "D7", "G7"), melody=True):
    """a silent-film stride piano: bass on 1 and 3, a chord on 2 and 4, a swung melody on top (music bus)"""
    beat = 60.0 / bpm
    mel = [76, 79, 81, 79, 76, 72, 74, 76]
    bars = int(np.ceil((t1 - t0) / (4 * beat)))
    for bar in range(bars):
        b0 = t0 + bar * 4 * beat
        root, ch = RAG[chords[bar % len(chords)]]
        for bt in range(4):
            tb = b0 + bt * beat
            if tb >= t1:
                break
            if bt % 2 == 0:
                mus.add(piano(mtof(root - 12 + (7 if bt == 2 else 0)), 0.5, seed + bt), tb, db(-14 + gain))
            else:
                for m in ch:
                    mus.add(piano(mtof(m - 12), 0.35, seed + m), tb, db(-20 + gain))
        if melody:
            sh = (root - 48) % 12
            sh = sh - 12 if sh >= 6 else sh
            for i, m in enumerate(mel):
                tm = b0 + i * beat * 0.5 + (0.08 * beat if i % 2 else 0)
                if tm >= t1:
                    break
                mus.add(piano(mtof(m + sh), 0.3, seed + i, 1.3), tm, db(-19 + gain), pan=0.2)


def key_click(seed=0):
    """a telegraph key: a metal click down, a softer one up (mono)"""
    n = int(0.12 * SR)
    y = np.zeros(n)
    for dt, g in ((0.0, 1.0), (0.07, 0.5)):
        m, i = int(0.012 * SR), int(dt * SR)
        y[i:i + m] += (filt(white(m, seed + int(dt * 100)), "bandpass", [1500, 6000]) * expdecay(m, 0.002)
                       + 0.4 * np.sin(2 * np.pi * 2400 * ar(m)) * expdecay(m, 0.003)) * g
    return y


def projector(n, seed=0, fps=18):
    """an old film projector: a soft shutter clatter + a little motor hum (mono bed, n samples)"""
    t = ar(n)
    y = np.zeros(n)
    m = int(0.008 * SR)
    for k, i in enumerate(range(0, n - m, int(SR / fps))):
        y[i:i + m] += filt(white(m, seed + k), "bandpass", [600, 2500]) * expdecay(m, 0.002) * (0.6 + 0.4 * (k % 2))
    y = filt(y, "lowpass", 1600)
    return y / (np.abs(y).max() + 1e-9) + 0.12 * np.sin(2 * np.pi * 50 * t) + 0.06 * np.sin(2 * np.pi * 100 * t)


def shush(dur=0.6, seed=0):
    """a long "SHHHH" (mono)"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    y = filt(white(n, seed), "bandpass", [1800, 7000])
    return fade(y * np.sin(np.pi * u) ** 0.5 * np.minimum(1, u / 0.1), 0.02, 0.1)


# ================================================================= goosebumps: goose, cat, dog, hairs, a jump scare
def honk(dur=0.24, f0=470.0, f1=350.0, seed=0):
    """a goose honk: a buzzy reed through two nasal formants, the pitch dropping (mono)"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = f0 * (f1 / f0) ** (u ** 0.6) * (1 + 0.035 * np.sin(2 * np.pi * 31 * ar(n)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k ** 0.7 for k in range(1, 18))
    y = svf_bp(src, np.full(n, 1150.0), 0.25) + 0.7 * svf_bp(src, np.full(n, 2500.0), 0.3) + 0.15 * src
    y = np.tanh(1.6 * y / (np.abs(y).max() + 1e-9))
    return fade(y * attack_decay(n, 0.012, dur * 0.8), 0.004, 0.04)


def meow(dur=0.4, f0=620.0, f1=880.0, f2=520.0, seed=0):
    """a cat's 'mrrow': the pitch goes up and comes down, the mouth opens and closes (mono)"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = np.where(u < 0.35, f0 + (f1 - f0) * (u / 0.35), f1 + (f2 - f1) * ((u - 0.35) / 0.65)) * (1 + 0.02 * np.sin(2 * np.pi * 7 * ar(n)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 16))
    y = svf_bp(src, 900 + 900 * np.sin(np.pi * u), 0.25) + 0.5 * svf_bp(src, 2400 + 600 * np.sin(np.pi * u), 0.3)
    y /= np.abs(y).max() + 1e-9
    return fade(y * np.sin(np.pi * u) ** 0.7, 0.02, 0.08)


def cat_hiss(dur=0.5, seed=0):
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    y = filt(white(n, seed), "bandpass", [2600, 9000]) * (0.75 + 0.25 * np.sin(2 * np.pi * 38 * ar(n)))
    return fade(y / (np.abs(y).max() + 1e-9) * np.minimum(1, u / 0.06) * (1 - u) ** 0.6, 0.004, 0.08)


def purr(dur, seed=0, rate=25.0):
    """a purr: low noise chopped ~25 times a second (60-330 Hz: under the speech band, but a phone speaker still plays it)"""
    n = int(dur * SR)
    y = filt(brown(n, seed), "bandpass", [60, 330]) * (0.5 + 0.5 * np.sin(2 * np.pi * rate * ar(n))) ** 2
    return fade(y / (np.abs(y).max() + 1e-9), 0.15, 0.2)


def growl(dur, seed=0, f0=62.0):
    """a dog's low growl (under the speech band)"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = f0 * (1 + 0.12 * np.sin(2 * np.pi * 3.1 * ar(n)) + 0.1 * u)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.tanh(2.5 * sum(np.sin(k * ph) / k for k in range(1, 14))) * (0.55 + 0.45 * np.sin(2 * np.pi * 27 * ar(n)) ** 2)
    y = filt(y, "lowpass", 420)
    return fade(y / (np.abs(y).max() + 1e-9) * np.sin(np.pi * u) ** 0.4, 0.05, 0.12)


def whimper(seed=0):
    """a dog's whimper: two little falling whines"""
    out = np.zeros(int(0.42 * SR))
    for dt, a, b in ((0, 1250, 820), (0.2, 1100, 700)):
        w = glide(a, b, 0.17, 0.7)
        w = w * np.sin(np.pi * np.linspace(0, 1, len(w))) ** 0.7
        i = int(dt * SR)
        out[i:i + len(w)] += w
    return fade(out, 0.002, 0.03)


def hair_zip(dur=0.45, up=True, seed=0, n_ticks=22):
    """hairs standing up (or lying back down): a quick run of tiny ticks sliding up (down) in pitch"""
    n = int(dur * SR) + int(0.05 * SR)
    y = np.zeros(n)
    r = np.random.default_rng(seed)
    m = int(0.022 * SR)
    for i in range(n_ticks):
        u = i / max(1, n_ticks - 1)
        f = 2200 * (2.4 ** (u if up else 1 - u))
        tk = np.sin(2 * np.pi * f * ar(m)) * expdecay(m, 0.005) + 0.4 * filt(white(m, seed + i), "highpass", 5000) * expdecay(m, 0.002)
        j = int((u * dur + r.uniform(0, 0.008)) * SR)
        y[j:j + m] += tk[: n - j] * r.uniform(0.6, 1)
    return fade(y / (np.abs(y).max() + 1e-9), 0.001, 0.02)


def shiver(dur=0.5, seed=0):
    """brrr: a tremolo of soft air, like a shudder"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    y = filt(white(n, seed), "bandpass", [500, 2600]) * (0.5 + 0.5 * np.sin(2 * np.pi * 17 * ar(n))) ** 2 * np.sin(np.pi * u) ** 0.8
    return fade(y / (np.abs(y).max() + 1e-9), 0.01, 0.05)


def horror_stab(dur=0.55, seed=0):
    """a jump-scare sting: a dissonant string cluster over a sub hit, with a shriek on top (mono)"""
    n = int(dur * SR)
    t = ar(n)
    y = sum(saw(mtof(m), n, 0.3, seed + i) for i, m in enumerate((50, 56, 61, 62, 69, 74, 75)))
    y = filt(y, "lowpass", 3800) * attack_decay(n, 0.004, dur * 0.32)
    shr = glide(1500, 2300, n / SR, 0.4)[:n] * (1 + 0.3 * np.sin(2 * np.pi * 23 * t)) * attack_decay(n, 0.01, dur * 0.25)
    th = thump(min(dur, 0.5), 110, 38, 0.16)
    out = y / (np.abs(y).max() + 1e-9) + 0.35 * shr
    out[: min(n, len(th))] += 0.9 * th[: min(n, len(th))]
    return fade(out / (np.abs(out).max() + 1e-9), 0.001, 0.06)


def alarm_bell(dur=0.5, seed=0, rate=28.0, f=2100.0):
    """an old alarm bell: a hammer rattling on a bell, `rate` hits a second"""
    n = int(dur * SR)
    y = np.zeros(n)
    m = int(0.08 * SR)
    k = 0
    while k / rate < dur - 0.05:
        b = sum(np.sin(2 * np.pi * f * q * ar(m)) * a for q, a in ((1, 1), (2.4, 0.5), (3.9, 0.3))) * expdecay(m, 0.025)
        i = int(k / rate * SR)
        y[i:i + m] += b[: n - i]
        k += 1
    return fade(y / (np.abs(y).max() + 1e-9), 0.003, 0.08)


# ================================================================= cabin / ears / baby (ears-pop, 4 Oct 2026)
def cork_pop(seed=0, f=620.0):
    """an ear (or a cork) popping: a hollow 'pok' whose pitch drops, with a tiny puff of air (mono, 0.16 s)"""
    n = int(0.16 * SR)
    t = ar(n)
    fr = f * (0.42 + 0.58 * np.exp(-t / 0.012))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.028)
    y += 0.5 * np.sin(2 * np.pi * np.cumsum(fr * 2.4) / SR) * np.exp(-t / 0.012)
    m = int(0.03 * SR)
    y[:m] += 0.35 * filt(white(m, seed), "bandpass", [1200, 5000]) * expdecay(m, 0.006)
    return fade(y, 0.0006, 0.02)


def burp(dur=0.24, seed=0, f0=92.0):
    """a small cartoon burp: a rough low buzz whose 'mouth' opens and closes (mono)"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    t = ar(n)
    f = f0 * (1 + 0.25 * np.sin(np.pi * u) - 0.2 * u) * (1 + 0.05 * np.sin(2 * np.pi * 31 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = np.tanh(2.5 * sum(np.sin(k * ph + 0.3 * k) / k for k in range(1, 30)))
    src *= 0.65 + 0.35 * np.sign(np.sin(2 * np.pi * 27 * t + 1))                      # the flutter
    y = svf_bp(src, 420 + 420 * np.sin(np.pi * u) ** 0.8, 0.3) + 0.5 * svf_bp(src, 1050 + 300 * np.sin(np.pi * u), 0.35)
    y /= np.abs(y).max() + 1e-9
    return fade(y * np.sin(np.pi * u) ** 0.4, 0.008, 0.04)


def cabin_bed(n, seed=0):
    """a jet cabin from inside (stereo bed): the engines' low roar and the air system, all under ~420 Hz"""
    t = ar(n)
    out = []
    for ch in (0, 1):
        roar = filt(brown(n, seed + ch), "lowpass", 180)
        air = filt(pink(n, seed + 10 + ch), "bandpass", [140, 420]) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.23 * t + ch))
        hum = 0.05 * np.sin(2 * np.pi * 86 * t + ch) + 0.03 * np.sin(2 * np.pi * 172.6 * t + 2 * ch)
        out.append(roar / (np.abs(roar).max() + 1e-9) + 0.45 * air / (np.abs(air).max() + 1e-9) + hum)
    y = np.stack(out)
    return y / (np.abs(y).max() + 1e-9)


def chime(freq=880.0, dur=0.9):
    """the cabin's 'bing': a soft tone with two quick partials that rings out (mono)"""
    n = int(dur * SR)
    t = ar(n)
    y = (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t / 0.12)
         + 0.12 * np.sin(2 * np.pi * 3.01 * freq * t) * np.exp(-t / 0.06)) * np.exp(-t / 0.32)
    return fade(y, 0.004, 0.05)


def baby_cry(dur=0.8, seed=0, f0=440.0, rough=0.5):
    """a baby's 'waah': the pitch jumps up, wavers and sags; nasal formants and a rasp (mono).
    A grown man's comic sob: f0=230."""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    t = ar(n)
    f = f0 * (1 + 0.28 * np.sin(np.pi * np.clip(u * 1.25, 0, 1)) ** 0.7 - 0.12 * u) * (1 + 0.03 * np.sin(2 * np.pi * 7.5 * t + seed))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 24))
    src = np.tanh(1.6 * src * (1 + rough * (0.5 + 0.5 * np.sin(2 * np.pi * 62 * t))))  # the rasp
    y = (svf_bp(src, 1050.0 + 250 * np.sin(np.pi * u), 0.25) + 0.7 * svf_bp(src, np.full(n, 2700.0), 0.3)
         + 0.25 * svf_bp(src, np.full(n, 3600.0), 0.3))
    y /= np.abs(y).max() + 1e-9
    env = np.minimum(1, u / 0.06) * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.35
    return fade(y * env, 0.01, 0.08)


def sneeze(seed=0, f0=300.0):
    """ah-CHOO: a quick gasp in, a burst of spray, a falling 'oo' (mono, ~0.56 s)"""
    out = np.zeros(int(0.56 * SR))
    n1 = int(0.12 * SR)
    gasp = filt(white(n1, seed), "bandpass", [500, 2600]) * np.linspace(0, 1, n1) ** 1.5
    out[:n1] += 0.5 * gasp / (np.abs(gasp).max() + 1e-9)
    n2, i2 = int(0.2 * SR), int(0.13 * SR)
    burst = filt(white(n2, seed + 1), "bandpass", [1600, 7000]) * attack_decay(n2, 0.004, 0.05)
    out[i2:i2 + n2] += burst / (np.abs(burst).max() + 1e-9)
    n3, i3 = int(0.3 * SR), int(0.17 * SR)
    u3 = np.linspace(0, 1, n3)
    f = f0 * 1.25 * 0.55 ** u3
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 20))
    oo = svf_bp(src, np.full(n3, 420.0), 0.3) + 0.5 * svf_bp(src, np.full(n3, 900.0), 0.3)
    oo = oo / (np.abs(oo).max() + 1e-9) * attack_decay(n3, 0.02, 0.11)
    out[i3:i3 + n3] += 0.8 * oo[: len(out) - i3]
    return fade(out, 0.004, 0.04)


# ================================================================= daylight (sun-sneeze)
def tweet(seed=0, f=3400.0):
    """a sparrow: two or three quick upward chirps (mono, ~0.25 s). For the silences of a daytime scene: put it in a
    pause, never on a word (it sits right in the speech band)."""
    r = np.random.default_rng(seed)
    k = int(r.integers(2, 4))
    y = np.zeros(int((0.09 * k + 0.05) * SR))
    for i in range(k):
        b = blip(f * r.uniform(0.9, 1.1), f * r.uniform(1.25, 1.5), 0.06, seed + i, 0.03)
        j = int(i * 0.09 * SR)
        y[j:j + len(b)] += b[: len(y) - j]
    return y


# ================================================================= pins-needles: the studio's gong and bowl, a TV's static
def gong(dur=3.0, seed=0, f0=98.0):
    """a bronze gong struck hard: a low thud, inharmonic partials that bloom a moment after the hit and beat slowly,
    and a wash of shimmer on top (mono)"""
    n = int(dur * SR)
    t = ar(n)
    rng = np.random.default_rng(seed)
    y = np.zeros(n)
    for i, ratio in enumerate((1.0, 1.52, 2.0, 2.47, 2.98, 3.61, 4.2, 5.33, 6.1, 7.4, 8.9)):
        f = f0 * ratio * (1 + 0.004 * rng.standard_normal())
        tau = 1.8 / (1 + 0.35 * i)
        bloom = 1 - np.exp(-t / (0.02 + 0.03 * i))            # the higher partials come in a moment later
        beat = 1 + 0.25 * np.sin(2 * np.pi * (0.7 + 0.5 * rng.random()) * t + rng.random() * 6)
        y += (1.0 / (1 + 0.45 * i)) * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / tau) * bloom * beat
    sh = filt(white(n, seed + 1), "bandpass", [1800, 7000]) * (1 - np.exp(-t / 0.12)) * np.exp(-t / 0.5)
    y = y / (np.abs(y).max() + 1e-9) + 0.22 * sh / (np.abs(sh).max() + 1e-9)
    m = min(n, int(0.2 * SR))
    y[:m] += 0.9 * np.sin(2 * np.pi * np.cumsum(np.linspace(130, 60, m)) / SR) * expdecay(m, 0.05)
    return fade(y / (np.abs(y).max() + 1e-9), 0.001, 0.08)


def singing_bowl(freq=392.0, dur=2.5):
    """a singing bowl: a pure tone with a close twin (they beat slowly) and one bright partial (mono)"""
    n = int(dur * SR)
    t = ar(n)
    y = (np.sin(2 * np.pi * freq * t) + 0.8 * np.sin(2 * np.pi * freq * 1.006 * t)
         + 0.3 * np.sin(2 * np.pi * freq * 2.71 * t) * np.exp(-t / 0.5)) * np.exp(-t / (dur * 0.45))
    return fade(y * np.minimum(1, t / 0.01) / 2.1, 0.002, 0.2)


def tv_static(dur=1.0, seed=0):
    """an untuned TV: white noise above the speech band, with a slow flutter (mono)"""
    n = int(dur * SR)
    t = ar(n)
    y = filt(white(n, seed), "highpass", 2800) * (0.8 + 0.2 * np.sin(2 * np.pi * 11 * t) * np.sin(2 * np.pi * 0.7 * t))
    return fade(y / (np.abs(y).max() + 1e-9), 0.01, 0.03)


# ================================================================= voices that say nothing (voice-recording)
def gibber(dur, seed=0, f0=210.0, thin=True, t0=0.0, rate=19.8, sing=None):
    """a voice that isn't saying anything: syllables of vowel-ish formants on a wandering pitch (mono).
    thin=True: the voice out of a phone speaker (no body, nasal, a little clipped); thin=False: a full chest voice.
    The syllables follow |sin(rate * (t0 + t))| (6.3 a second at 19.8), so the picture can bounce on the same clock.
    sing: MIDI notes to hold instead of the speech contour (one note per two syllables): karaoke."""
    from scipy.ndimage import uniform_filter1d
    n = int(dur * SR)
    t = ar(n)
    r = np.random.default_rng(seed)
    syl = np.floor((t0 + t) * rate / np.pi).astype(int)
    ids = syl - syl[0]
    ns = int(ids[-1]) + 1
    V = np.array([(800, 1250), (520, 1850), (320, 2250), (500, 950), (360, 820), (650, 1500)], float)
    pick = r.integers(0, len(V), ns)
    if sing is None:
        fs = f0 * (1 + 0.2 * (r.random(ns) - 0.4))
        fs[-1] *= 1.2                                                # it ends on a little question
    else:
        fs = np.array([mtof(sing[(k // 2) % len(sing)]) for k in range(ns)])
    sm = max(3, int(0.035 * SR))
    f = uniform_filter1d(fs[ids], size=sm, mode="nearest") * (1 + 0.012 * np.sin(2 * np.pi * 5.3 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 28))
    F1 = uniform_filter1d(V[pick][ids, 0], size=sm, mode="nearest") * (1.2 if thin else 0.94)
    F2 = uniform_filter1d(V[pick][ids, 1], size=sm, mode="nearest") * (1.12 if thin else 0.92)
    y = svf_bp(src, F1, 0.22) + 0.6 * svf_bp(src, F2, 0.25)
    if thin:
        y += 0.3 * svf_bp(src, np.full(n, 2900.0), 0.3)
    turn = np.abs(np.sin((t0 + t) * rate))
    env = turn ** 0.7
    nz = filt(white(n, seed + 1), "bandpass", [2200, 6000]) * (turn < 0.2) * 0.22 * (r.random(ns)[ids] > 0.45)
    y = y / (np.abs(y).max() + 1e-9) * env + nz
    if thin:
        y = filt(np.tanh(1.8 * filt(y, "highpass", 620, 2)), "lowpass", 3600, 2)
    else:
        y = filt(y + 0.9 * filt(y, "lowpass", 300), "lowpass", 2600)
    return fade(y / (np.abs(y).max() + 1e-9), 0.01, 0.03)


def hum_voice(dur, f0=150.0, seed=0, inside=0.0, t0=0.0, throb=3.3):
    """a closed-mouth hum (mono). inside: 0 = heard across the room (thin, nasal), 1 = heard with your ears plugged
    (the skull's version: boomy, low-mid heavy, throbbing; it carries on a phone speaker because it keeps 200-600 Hz).
    An array crossfades between the two."""
    n = int(round(dur * SR))
    t = ar(n)
    f = f0 * (1 + 0.01 * np.sin(2 * np.pi * 5.1 * t) + 0.004 * filt(white(n, seed), "lowpass", 3))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k ** 1.15 for k in range(1, 24))
    out = filt(src, "bandpass", [300, 1300])
    out = out / (np.abs(out).max() + 1e-9) * 0.5
    ins = filt(src, "lowpass", 620, 2) + 1.4 * filt(src, "bandpass", [120, 320])
    ins = np.tanh(1.7 * ins / (np.abs(ins).max() + 1e-9)) * (0.74 + 0.26 * np.sin(2 * np.pi * throb * (t0 + t)))
    k = np.broadcast_to(np.asarray(inside, float), (n,))
    return fade((1 - k) * out + k * ins, 0.05, 0.06)


def hiccup(seed=0, f0=430.0, big=1.0):
    """hic! a squeak that jumps up and is cut off by the throat (mono, ~0.2 s; big > 1 adds a chest thump)"""
    n = int(0.2 * SR)
    t = ar(n)
    u = np.clip(t / 0.085, 0, 1)
    f = f0 * (0.62 + 1.05 * u ** 0.55)
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 16))
    y = svf_bp(src, 900 + 900 * u, 0.3) + 0.5 * svf_bp(src, 1900 + 600 * u, 0.3)
    y = y / (np.abs(y).max() + 1e-9) * np.minimum(1, t / 0.012) * (t < 0.092) * (0.5 + 0.5 * u)
    y[int(0.092 * SR):int(0.1 * SR)] += 0.6 * filt(white(int(0.1 * SR) - int(0.092 * SR), seed), "highpass", 2500)   # the glottis shuts
    air = filt(white(n, seed + 1), "bandpass", [700, 2600]) * np.exp(-((t - 0.02) / 0.02) ** 2) * 0.25               # the gasp in
    y = fade(y + air, 0.002, 0.02)
    if big > 1.0:
        y[: int(0.16 * SR)] += 0.5 * (big - 1.0) * thump(0.16, 190, 70, 0.045)
    return y / (np.abs(y).max() + 1e-9)


def ribbit(seed=0, f0=340.0):
    """a frog's "rib-bit": two pulsed chirps, the second one higher (mono, 0.36 s). f0 = 520: a small frog"""
    out = np.zeros(int(0.36 * SR))
    for t0, d, f in ((0.0, 0.12, f0), (0.16, 0.19, f0 * 1.32)):
        n = int(d * SR)
        t = ar(n)
        y = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.25 * t / d)) / SR) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 34 * t + seed)))
        y = filt(y, "bandpass", [250, 2400]) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.7
        i = int(t0 * SR)
        out[i:i + n] += y
    return fade(out / (np.abs(out).max() + 1e-9), 0.004, 0.03)

# ================================================================= spicy-food (7 Oct 2026): fire, a sprinkler, a small villain, a beep
def fire_whoosh(dur=0.6, seed=0, body=1.0):
    """a burst of flame: a breathy roar that swells fast and tails off, crackle on top. Full band (it masks speech):
    for pauses. Under a line use fire_rumble()."""
    n = int(dur * SR)
    t = ar(n) / dur
    env = np.minimum(1, t / 0.08) ** 1.5 * np.exp(-np.maximum(0, t - 0.25) * 3.2)
    roar = filt(brown(n, seed), "lowpass", 900) * (0.75 + 0.25 * np.sin(2 * np.pi * 9.0 * ar(n) + seed))
    air = filt(pink(n, seed + 2), "bandpass", [700, 3800])
    y = (body * roar / (np.abs(roar).max() + 1e-9) + 0.45 * air / (np.abs(air).max() + 1e-9)) * env
    y = y + 0.25 * crackle(n, 260, seed + 3, 2500, 9000, 0.001) * env
    return fade(y / (np.abs(y).max() + 1e-9), 0.004, 0.06)


def fire_rumble(dur=1.0, seed=0, top=260.0):
    """the same fire heard under a line: only its low rumble (under `top` Hz) and its crackle (above 5 kHz), so it can
    run under words"""
    n = int(dur * SR)
    low = filt(brown(n, seed), "lowpass", top) * (0.72 + 0.28 * np.sin(2 * np.pi * 6.5 * ar(n) + seed))
    y = low / (np.abs(low).max() + 1e-9) + 0.2 * crackle(n, 300, seed + 2, 5200, 11000, 0.0008)
    return fade(y / (np.abs(y).max() + 1e-9), 0.02, 0.08)


def sprinkler_tss(dur=1.0, seed=0, rate=9.0, top=False):
    """a lawn sprinkler: tss-tss-tss-tss. All above 5 kHz, so it can run under words; top=True adds a 2-5 kHz band
    (louder on a phone) for a pause."""
    n = int(dur * SR)
    ph = (ar(n) * rate) % 1.0
    env = np.exp(-ph / 0.28) * np.minimum(1, ph / 0.02)
    y = filt(white(n, seed), "highpass", 5200) * env
    if top:
        y = y / (np.abs(y).max() + 1e-9) + 0.8 * filt(white(n, seed + 1), "bandpass", [2200, 5000]) * env
    return fade(y / (np.abs(y).max() + 1e-9), 0.003, 0.03)


def snicker(seed=0, f0=250.0, n_ha=3):
    """a small villain's chuckle: heh-heh-heh, buzzy, going down (mono, 0.13 s a "heh"). For a pause."""
    out = np.zeros(int((0.13 * n_ha + 0.08) * SR))
    m = int(0.1 * SR)
    for k in range(n_ha):
        f = f0 * (1 - 0.07 * k) * (1 - 0.12 * ar(m) / 0.1)
        ph = 2 * np.pi * np.cumsum(f) / SR
        s = sum(np.sin(j * ph) / j for j in range(1, 14))
        s = filt(s, "bandpass", [500, 1900]) * attack_decay(m, 0.006, 0.035)
        s = s / (np.abs(s).max() + 1e-9) + 0.15 * filt(white(m, seed + k), "bandpass", [1500, 4000]) * attack_decay(m, 0.002, 0.02)
        i = int(k * 0.13 * SR)
        out[i:i + m] += s
    return fade(out / (np.abs(out).max() + 1e-9), 0.002, 0.03)


def beep(freq=2600.0, dur=0.08):
    """a digital beep (a thermometer, a targeting lock)"""
    n = int(dur * SR)
    y = np.sin(2 * np.pi * freq * ar(n)) + 0.3 * np.sin(2 * np.pi * 2 * freq * ar(n))
    return fade(y / 1.3, 0.003, 0.012)


# ================================================================= knuckles (knuckle-cracking)
def knuckle_crack(seed=0, n=4, spread=0.08, f=1250.0, body=1.0, edges=False):
    """a knuckle (or a row of them) cracking: n dry pops in quick succession, each a click, a hollow 'pok' and a small
    thud (mono; about spread + 0.09 s). n=1 is one joint, n=5 with spread 0.09 a whole hand. edges=True keeps only what
    is under 250 Hz and above 5.2 kHz, so it can sit ON a spoken word (reference/sound.md)."""
    r = np.random.default_rng(seed)
    m = int(0.09 * SR)
    t = ar(m)
    y = np.zeros(int(spread * SR) + m + 8)
    for i in range(n):
        at = 0.0 if i == 0 else r.uniform(0.012, spread) if n > 2 else spread * i / max(1, n - 1)
        fi = f * r.uniform(0.75, 1.3)
        click = filt(white(m, seed * 31 + i), "highpass", 1800) * expdecay(m, 0.0035)
        pok = np.sin(2 * np.pi * np.cumsum(fi * (0.7 + 0.3 * np.exp(-t / 0.006))) / SR) * expdecay(m, 0.009)
        thud = np.sin(2 * np.pi * np.cumsum(60 + 110 * np.exp(-t / 0.02)) / SR) * expdecay(m, 0.03) * body
        one = (0.9 * click + 0.8 * pok + 0.9 * thud) * (1.0 if i == 0 else r.uniform(0.45, 0.85))
        j = int(at * SR)
        y[j:j + m] += one
    if edges:
        y = filt(y, "lowpass", 250) + filt(y, "highpass", 5200)
    return fade(y / (np.abs(y).max() + 1e-9), 0.0004, 0.01)


# ================================================================= mosquitoes (mosquito-bites)
def mosquito_whine(dur=0.6, seed=0, f0=610.0, bend=0.0, edges=False, swell=True):
    """a mosquito's whine: a thin nasal tone near 600 Hz with a fast flutter (the wing beat) and a wandering pitch (mono).
    bend > 0 glides it up over its length (coming at you), < 0 down (flying off). edges=True keeps only what is above
    5.2 kHz, so it can run under a spoken word (reference/sound.md); the full whine is in the speech band: pauses only."""
    n = int(dur * SR)
    t = ar(n)
    r = np.random.default_rng(seed)
    drift = 1 + 0.035 * np.sin(2 * np.pi * (2.3 + r.uniform(0, 1.5)) * t + r.uniform(0, 6)) + 0.02 * np.sin(2 * np.pi * 7.1 * t + seed)
    f = f0 * drift * (1 + bend * (t / max(dur, 1e-6) - 0.5))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph + 0.7 * k) / k ** 0.9 for k in range(1, 15))
    y = y * (0.72 + 0.28 * np.sin(2 * np.pi * 27 * t + seed))
    y = filt(filt(y, "highpass", 450), "lowpass", 9000)
    if edges:
        y = filt(y, "highpass", 5200, 4)
    env = np.minimum(1, t / 0.04) * np.minimum(1, (dur - t) / 0.06)
    if swell:
        env = env * (0.55 + 0.45 * np.sin(np.pi * t / dur))
    return fade(y / (np.abs(y).max() + 1e-9) * env, 0.004, 0.02)


def slap_hit(seed=0, edges=False):
    """an open hand on skin: a dry crack over a short thud (mono, 0.12 s). edges=True keeps only what is under 250 Hz
    and above 5.2 kHz, so it can sit ON a spoken word."""
    n = int(0.12 * SR)
    t = ar(n)
    crack_ = filt(filt(white(n, seed), "highpass", 1100), "lowpass", 9500) * expdecay(n, 0.011)
    body = np.sin(2 * np.pi * np.cumsum(70 + 150 * np.exp(-t / 0.018)) / SR) * expdecay(n, 0.035)
    y = 0.9 * crack_ + 0.9 * body
    if edges:
        y = filt(y, "lowpass", 250) + filt(y, "highpass", 5200, 4)
    return fade(y / (np.abs(y).max() + 1e-9), 0.0004, 0.02)


# ================================================================= time-flies: a party horn, a torn page, a tape measure, a net
def party_horn(dur=0.42, seed=0, f0=440.0):
    """a paper party blower: a nasal reed that swoops up and sags, with the paper's rattle (mono). It sits in the
    speech band: put it in a pause."""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = f0 * (1 + 0.42 * np.sin(np.pi * np.minimum(1, u * 1.25)) ** 0.8 - 0.25 * u ** 3) * (1 + 0.03 * np.sin(2 * np.pi * 27 * ar(n)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k ** 0.6 for k in range(1, 20))
    y = svf_bp(src, np.full(n, 1300.0), 0.3) + 0.6 * svf_bp(src, np.full(n, 2900.0), 0.3) + 0.12 * src
    y = np.tanh(1.8 * y / (np.abs(y).max() + 1e-9))
    y = y + 0.12 * filt(white(n, seed), "bandpass", [2500, 7000]) * np.sin(np.pi * u)
    return fade(y * attack_decay(n, 0.02, dur * 0.9), 0.004, 0.05)


def page_rip(dur=0.16, seed=0):
    """a page torn off a pad: a short rasp that rises (mono)"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    y = svf_bp(white(n, seed), 1800 + 3800 * u, 0.5) * (0.4 + 0.6 * (np.sin(2 * np.pi * 70 * ar(n) * (1 + u)) > 0))
    return fade(y / (np.abs(y).max() + 1e-9) * np.sin(np.pi * u) ** 0.5, 0.002, 0.02)


def ratchet(dur, rate0=18.0, rate1=40.0, seed=0, edges=False, f=2600.0):
    """a tape measure paying out (or a winch): a run of dry clicks whose rate glides from rate0 to rate1 a second
    (mono). edges=True keeps only what is above 5.2 kHz, so it can run under a line."""
    n = int(dur * SR)
    y = np.zeros(n)
    r = np.random.default_rng(seed)
    t, i, m = 0.0, 0, int(0.012 * SR)
    while t < dur - 0.013:
        k = int(t * SR)
        click = (np.sin(2 * np.pi * f * (1 + 0.1 * r.uniform(-1, 1)) * ar(m)) * 0.6 + white(m, seed + i) * 0.8) * expdecay(m, 0.0022)
        y[k:k + m] += click[: n - k] * (0.7 + 0.3 * r.random())
        t += 1.0 / (rate0 + (rate1 - rate0) * (t / dur))
        i += 1
    if edges:
        y = filt(y, "highpass", 5200, 4)
    return y / (np.abs(y).max() + 1e-9)


def boing(dur=0.5, f0=150.0, seed=0):
    """a net or a trampoline taking a weight: a low spring note whose pitch wobbles as it settles (mono)"""
    n = int(dur * SR)
    t = ar(n)
    f = f0 * (1 + 0.55 * np.exp(-t / 0.22) * np.sin(2 * np.pi * 11 * t) + 0.25 * (1 - np.exp(-t / 0.3)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3.02 * ph)) * np.exp(-t / (dur * 0.36))
    return fade(y * np.minimum(1, t / 0.004), 0.001, 0.06)


# ================================================================= glass + a small lamp (fireflies-glow)
def glass_tink(seed=0, f=2900.0, dur=0.16):
    """something small and hard on glass: a fork on a jar, a lid on its rim (short, bright, inharmonic)"""
    n = int(dur * SR)
    t = ar(n)
    r = np.random.default_rng(seed)
    y = np.zeros(n)
    for ratio, amp, tau in ((1.0, 1.0, 0.045), (2.76, 0.55, 0.03), (5.4, 0.3, 0.018), (8.93, 0.16, 0.01)):
        y += amp * np.sin(2 * np.pi * f * ratio * (1 + 0.004 * r.standard_normal()) * t) * np.exp(-t / tau)
    y += 0.4 * filt(white(n, seed + 5), "highpass", 6000) * expdecay(n, 0.003)
    return fade(y / 1.6, 0.0005, 0.02)


def lamp_pip(f=1760.0, dur=0.1, seed=0, rise=0.06):
    """a small round pip, as a lamp comes on (a firefly's flash, an indicator): a sine that chirps up a little and
    dies away, with a breath of an octave over it. It lives in the speech band: play it in a pause."""
    n = int(dur * SR)
    t = ar(n)
    fr = f * (1 + rise * np.clip(t / 0.03, 0, 1))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    y = (np.sin(ph) + 0.22 * np.sin(2 * ph)) * attack_decay(n, 0.004, dur * 0.45)
    return fade(y / 1.22, 0.002, 0.02)

# ================================================================= an alarm clock, a whistle, a padlock, a snore (why-we-dream)
def alarm_ring(dur=0.6, seed=0, rate=24.0, f=2350.0, edges=False):
    """a twin-bell alarm clock: a hammer flying between two bells a tone apart, `rate` hits a second (mono). It
    lives in the speech band: full band is for a pause; edges=True keeps only what is above 5.2 kHz (the hammer's
    tick and the top of the bells), so it can run under a line."""
    n = int(dur * SR)
    y = np.zeros(n)
    m = int(0.11 * SR)
    k = 0
    while k / rate < dur - 0.03:
        ff = f * (1.0 if k % 2 == 0 else 1.122)
        b = sum(np.sin(2 * np.pi * ff * q * ar(m) + 0.3 * k) * a for q, a in ((1, 1), (2.76, 0.45), (5.4, 0.25))) * expdecay(m, 0.03)
        b = b + 0.35 * filt(white(m, seed + k), "highpass", 4000) * expdecay(m, 0.003)
        i = int(k / rate * SR)
        y[i:i + m] += b[: n - i] * (0.85 + 0.15 * ((k * 7919) % 5) / 4)
        k += 1
    if edges:
        y = filt(y, "highpass", 5200, 4)
    return fade(y / (np.abs(y).max() + 1e-9), 0.002, 0.03)


def pea_whistle(dur=0.3, seed=0, f=2900.0):
    """a referee's whistle: a hard tone, the pea's trill, a little breath (mono). Speech band: for a pause."""
    n = int(dur * SR)
    t = ar(n)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.03 * np.sin(2 * np.pi * 36 * t))) / SR
    y = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * (0.72 + 0.28 * np.sin(2 * np.pi * 36 * t + 1.0))
    y = y + 0.25 * filt(white(n, seed), "bandpass", [2000, 7000])
    return fade(y / (np.abs(y).max() + 1e-9) * np.minimum(1, t / 0.012), 0.002, 0.03)


def lock_snap(seed=0, edges=False):
    """a padlock snapping shut: the shackle's click, a second smaller one, the body's clunk (mono, 0.11 s).
    edges=True keeps only what is under 250 Hz and above 5.2 kHz, so it can sit ON a spoken word."""
    n = int(0.11 * SR)
    t = ar(n)
    click = (filt(white(n, seed), "bandpass", [1800, 7000]) * expdecay(n, 0.004) + 0.5 * np.sin(2 * np.pi * 3100 * t) * expdecay(n, 0.006)
             + 0.35 * np.sin(2 * np.pi * 1750 * t) * expdecay(n, 0.012))
    late = np.zeros(n)
    i = int(0.035 * SR)
    late[i:] = filt(white(n - i, seed + 1), "bandpass", [900, 4200]) * expdecay(n - i, 0.006) * 0.7
    body = np.sin(2 * np.pi * np.cumsum(90 + 110 * np.exp(-t / 0.02)) / SR) * expdecay(n, 0.03)
    y = click + late + 0.8 * body
    if edges:
        y = filt(y, "lowpass", 250) + filt(y, "highpass", 5200, 4)
    return fade(y / (np.abs(y).max() + 1e-9), 0.0005, 0.02)


def snore(dur=0.5, seed=0, f0=58.0):
    """one snore: a slow, rattly in-breath (mono; nearly all of it under 420 Hz)"""
    n = int(dur * SR)
    y = filt(buzz(n, f0, seed, 0.5), "lowpass", 420) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.7
    return fade(y / (np.abs(y).max() + 1e-9), 0.02, 0.05)


# ================================================================= a purr a phone can play (cats-purr)
def purr_parts(dur, seed=0, rate=25.0, small=False, t0=0.0):
    """A purr, as two mono tracks: (body, rattle). A train of soft knocks, `rate` a second, that breathes: in (a little
    faster and brighter), out. body = 70-330 Hz (it can hum under words, on the bed bus); rattle = 260-1100 Hz (what a
    phone speaker plays: for the pauses, e.g. on the sfx bus times pause_mask()). small=True: a kitten (higher, thinner).
    t0 = where the span starts in the video, so that two spans breathe on one clock."""
    n = int(dur * SR)
    t = ar(n) + t0
    cyc = 1.25 if not small else 0.8
    ph = (t % cyc) / cyc
    inn = ph < 0.44
    r = np.where(inn, rate * 1.06, rate * 0.94)
    saw = (np.cumsum(r) / SR) % 1.0
    knock = np.exp(-saw / 0.22) * np.minimum(1, saw / 0.03)
    turn = 1 - 0.55 * np.exp(-((ph - 0.44) / 0.035) ** 2) - 0.55 * np.exp(-(np.minimum(ph, 1 - ph) / 0.035) ** 2)
    lvl = np.where(inn, 1.0, 0.8) * turn
    body = filt(brown(n, seed), "bandpass", [70, 330] if not small else [160, 420])
    body = body / (np.abs(body).max() + 1e-9) * knock * lvl
    rattle = filt(white(n, seed + 3), "bandpass", [260, 1100] if not small else [520, 1900])
    rattle = rattle / (np.abs(rattle).max() + 1e-9) * knock * lvl * np.where(inn, 1.0, 0.7)
    return body / (np.abs(body).max() + 1e-9), rattle / (np.abs(rattle).max() + 1e-9)


def pause_mask(words, n, lead=0.03, tail=0.12, ramp=0.03):
    """1 where nobody is speaking, 0 under the words (timeline.json's "words"): from `lead` s after a word to `tail` s
    before the next, with soft edges. Multiply a speech-band sound by it and it is heard only in the pauses."""
    m = np.ones(n)
    for w in words:
        m[max(0, int((w["start"] - tail) * SR)):int((w["end"] + lead) * SR)] = 0
    k = max(1, int(ramp * SR))
    return np.convolve(m, np.ones(k) / k, "same")


# ================================================================= a drink, a slide, a bumper, a twitch (sky-blue)
def glug_low(seed=0):
    """a swallow that can sit under the first words: a round knock that drops, all of it under 300 Hz, and a wet
    tick on top (above 5.5 kHz). Put it on the bed bus."""
    n = int(0.2 * SR)
    f = 230.0 * 0.42 ** (np.linspace(0, 1, n) ** 0.7)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * attack_decay(n, 0.008, 0.07)
    m = int(0.012 * SR)
    y[:m] += 0.25 * filt(white(m, seed), "highpass", 5500) * expdecay(m, 0.003)
    return fade(y, 0.002, 0.03)


def slide(f0, f1, dur, vib=0.0, top=None, harm=6):
    """a brassy slide from f0 to f1 Hz (a lazy "wah", something winding down, a "hmph"): `harm` harmonics, low-passed
    at `top` Hz when given. It lives in the speech band unless top is under 300: play it in a pause."""
    n = int(dur * SR)
    t = ar(n)
    f = f0 * (f1 / f0) ** (t / dur) * (1 + vib * np.sin(2 * np.pi * 5.5 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) / k for k in range(1, harm + 1))
    if top:
        y = filt(y, "lowpass", top, 4)
    return fade(y / (np.abs(y).max() + 1e-9) * attack_decay(n, 0.03, dur * 0.6), 0.01, 0.06)


def ding(m, dur=0.16, seed=0, bright=1.2):
    """a pinball bumper: a short bright bar at MIDI note m. 0.06 s and very quiet when it falls on a word; 0.1-0.15 s
    in a pause."""
    return fade(marimba(mtof(m), dur, seed, bright) + 0.3 * bell(mtof(m + 12), dur, 0.05), 0.001, 0.03)


def buzz_hi(dur, rate=31.0, seed=0, lo=5200):
    """a twitchy buzz that lives above the speech band (it can run under a line): noise above `lo` Hz, chopped
    `rate` times a second"""
    n = int(dur * SR)
    t = ar(n)
    am = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rate * t))) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * t))
    return fade(filt(white(n, seed), "highpass", lo, 4) * am, 0.01, 0.03)


# ================================================================= a nose (blocked-nostril)
def sniff(dur=0.22, seed=0, blocked=0.0, edges=False, rise=1.0):
    """A sniff: a quick breath in through the nose that swells and cuts off (mono). `blocked` 0..1 turns the rush of
    air into a thin, climbing whistle (a stuffed nostril: nothing gets through). `rise` bends that whistle's pitch up
    over the sniff. edges=True keeps only what is above 5.2 kHz, so it can run under a word."""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    env = np.minimum(1, u / 0.3) ** 1.4 * np.minimum(1, (1 - u) / 0.1)
    air = filt(white(n, seed), "bandpass", [900, 6500])
    air = air / (np.abs(air).max() + 1e-9)
    y = (1 - 0.75 * blocked) * air
    if blocked > 0.01:
        wh = svf_bp(white(n, seed + 1), 1900.0 * (1 + 0.35 * rise * u) * (1 + 0.02 * np.sin(2 * np.pi * 27 * ar(n))), 0.035)
        y = y + 1.3 * blocked * wh / (np.abs(wh).max() + 1e-9)
    if edges:
        y = filt(y, "highpass", 5200, 4) * 3.0
    return fade(y / (np.abs(y).max() + 1e-9) * env, 0.004, 0.02)


# ================================================================= nails on a blackboard (nails-chalkboard, 12 Oct 2026)
def screech(dur=0.5, seed=0, f0=2650.0, mute=False, edges=False, rough=1.0, rise=0.05):
    """nails on a blackboard: a stick-slip squeal (mono). A wavering tone near f0, in the 2-4 kHz band the ear is most
    sensitive to, with two rough partials, chopped by the chatter of nails catching and slipping, over scraping noise.
    mute=True takes 1.8-4.6 kHz out of it at the same level (what is left is a dull scrape, about 10 dB quieter: the band
    that hurts is gone); edges=True keeps
    only what is above 5.2 kHz, so it can run under a line. It IS the speech band: the full sound is for a pause.
    Keep it short and well under the voice: it is unpleasant on purpose, and a phone speaker is loudest right there."""
    n = int(dur * SR)
    t = ar(n)
    rng = np.random.default_rng(1000 + seed)
    drift = filt(rng.standard_normal(n), "lowpass", 7)
    drift /= np.abs(drift).max() + 1e-9
    jit = filt(rng.standard_normal(n), "lowpass", 70)
    jit /= np.abs(jit).max() + 1e-9
    f = f0 * (1 + 0.045 * drift + 0.012 * jit) * (1 + rise * np.linspace(-1, 1, n))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + 0.5 * np.sin(1.47 * ph + 0.6) + 0.26 * np.sin(2.02 * ph + 1.1) + 0.22 * np.sin(0.52 * ph)
    chat = np.sign(np.sin(2 * np.pi * np.cumsum(86 * (1 + 0.3 * drift)) / SR + 1.5 * jit))    # catch, slip, catch
    chat = 0.3 + 0.7 * np.clip(filt(0.5 + 0.5 * chat, "lowpass", 420), 0, 1)
    nz = filt(white(n, 2000 + seed), "bandpass", [1200, 7500])
    y = y * chat + 0.6 * rough * nz / (np.abs(nz).max() + 1e-9) * (0.5 + 0.5 * chat)
    y *= 0.8 + 0.2 * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.5
    pk = np.abs(y).max() + 1e-9          # the level of the whole squeal: the muted one is the SAME scrape with the band gone
    if mute:
        y = filt(y, "bandstop", [1800, 4600], 5)
    if edges:
        y = filt(y, "highpass", 5200, 8)
    return fade(y / pk, 0.012, 0.05)


def scream(dur=0.45, seed=0, f0=1040.0):
    """a short comic scream: a rough high voice that jumps up, wavers and sags, through two bright formants (mono).
    For a pause: it lives in the speech band."""
    n = int(dur * SR)
    t = ar(n)
    u = np.linspace(0, 1, n)
    rng = np.random.default_rng(3000 + seed)
    wob = filt(rng.standard_normal(n), "lowpass", 25)
    wob /= np.abs(wob).max() + 1e-9
    f = f0 * (0.78 + 0.3 * np.minimum(1, u / 0.1) - 0.1 * u ** 2) * (1 + 0.025 * np.sin(2 * np.pi * 12 * t) + 0.02 * wob)
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph + 0.3 * k) / k for k in range(1, 9)) * (1 + 0.45 * np.sin(ph / 2 + 0.4))   # a rasp: a tone an octave under
    y = 0.5 * filt(src, "bandpass", [1050, 1700]) + 2.2 * filt(src, "bandpass", [2300, 3300]) + 0.9 * filt(src, "bandpass", [3400, 4300]) + 0.06 * src
    y += 0.1 * filt(white(n, 3100 + seed), "bandpass", [2000, 6000]) * np.abs(y).max()
    env = np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.11)
    return fade(y / (np.abs(y).max() + 1e-9) * env, 0.004, 0.02)


def bottle_toot(dur=0.32, f=392.0, seed=0):
    """blowing across the mouth of a bottle: a round hollow note that scoops up into pitch, with breath on it (mono).
    For a pause (it is in the speech band); under about 300 Hz a phone speaker would not play it."""
    n = int(dur * SR)
    t = ar(n)
    ff = f * (1 - 0.05 * np.exp(-t / 0.035))
    ph = 2 * np.pi * np.cumsum(ff) / SR
    y = np.sin(ph) + 0.2 * np.sin(2 * ph + 0.4) + 0.12 * np.sin(3 * ph + 1.0)
    br = white(n, 4000 + seed)
    bb = filt(br, "bandpass", [f * 0.8, f * 1.25])
    y += 0.5 * bb / (np.abs(bb).max() + 1e-9) + 0.05 * filt(br, "highpass", 3000)
    env = np.minimum(1, t / 0.06) * np.minimum(1, (dur - t) / 0.12)
    return fade(y / (np.abs(y).max() + 1e-9) * env, 0.004, 0.02)


def zap(dur=0.35, seed=0, f0=118.0, edges=False, rise=0.0):
    """an electric zap (funny-bone, 12 Oct 2026): a rough mains buzz that stutters, with crackle on top. It lives in the
    speech band, so the full sound is for a pause; `edges=True` keeps only what is under 250 Hz and above 5.2 kHz and
    can run under a line. `rise` glides the buzz up by that fraction over its length (a charge building)"""
    n = int(dur * SR)
    t = ar(n)
    r = np.random.default_rng(700 + seed)
    f = f0 * (1 + rise * t / max(dur, 1e-6)) * (1 + 0.04 * np.sin(2 * np.pi * 29 * t + r.uniform(0, 6)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph + k * 1.3) / k for k in range(1, 26))
    st = np.repeat((r.random(n // 300 + 2) > 0.3).astype(float), 300)[:n]          # it stutters, 160 times a second
    st = np.convolve(st, np.ones(48) / 48, "same")
    body = filt(np.tanh(3 * y) * (0.35 + 0.65 * st), "bandpass", [160, 4200])
    body = body / (np.abs(body).max() + 1e-9)
    y = 0.75 * body + 0.85 * crackle(n, 300, 701 + seed, 2200, 11000) + 0.22 * filt(white(n, 702 + seed), "highpass", 6000, 2) * st
    y = fade(y, 0.002, min(0.05, dur * 0.3))
    if edges:
        y = filt(y, "lowpass", 250, 4) + filt(y, "highpass", 5200, 4)
    return y / (np.abs(y).max() + 1e-9)


def rimshot(seed=0):
    """ba-dum tss (funny-bone, 12 Oct 2026): two drum hits and a choked cymbal, 0.42 s in all, stereo. For the pause
    after a pun"""
    n = int(0.42 * SR)
    y = np.zeros((2, n))

    def put(sig, t0, g, pan=0.0):
        s = sig if sig.ndim == 2 else pan_st(sig, pan)
        i = int(t0 * SR)
        m = min(s.shape[1], n - i)
        y[:, i:i + m] += g * s[:, :m]

    put(snare(seed, 0.11), 0.0, 0.9, -0.2)
    put(thump(0.16, 210, 96, 0.05) + 0.4 * snare(seed + 1, 0.16)[: int(0.16 * SR)], 0.115, 1.0, 0.15)
    cy = cymbal(seed + 2, 0.19)
    put(cy * np.exp(-ar(cy.shape[1]) / 0.07), 0.225, 0.8)
    return y / (np.abs(y).max() + 1e-9)


def glint(f=6200.0, dur=0.09, seed=0):
    """one tiny glass note above the speech band (eye-rub-stars, 13 Oct 2026): a star coming out, a ring appearing, a
    flash. Everything in it is above 5 kHz, so it can sit ON a spoken word (bed bus). A sprinkle of them at random
    pitches (5.4-8.2 kHz) and times is a twinkle"""
    n = int(dur * SR)
    t = ar(n)
    r = np.random.default_rng(300 + seed)
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + r.uniform(0, 6)) + 0.25 * np.sin(2 * np.pi * f * 2.02 * t)
    return fade(y * attack_decay(n, 0.002, dur * 0.32), 0.0005, 0.02) / 1.75


def pew(dur=0.13, seed=0, f0=3200.0, f1=700.0):
    """something small and very fast going by (a cosmic ray): a quick falling whistle with air on it. It lives in the
    speech band: play it in a pause"""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    f = f0 * (f1 / f0) ** u
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 - u) ** 0.6 + 0.25 * filt(white(n, 60 + seed), "highpass", 3000) * (1 - u)
    return fade(y, 0.002, 0.02)


def harpsi(freq, dur=0.3, seed=0):
    """a harpsichord string: a bright pluck that dies fast. Eighth notes of a broken chord at about 104 bpm, with the
    root an octave down on each bar, say "a study, long ago" (music bus, about -17 dB a note against grooves at -12)"""
    n = int(dur * SR)
    t = ar(n)
    y = sum(np.sin(2 * np.pi * freq * k * t * (1 + 0.0003 * k * k)) / k ** 0.8 for k in range(1, 12) if freq * k < 9000)
    return fade(y * np.exp(-t / (dur * 0.34)) * np.minimum(1, t / 0.002), 0.0005, 0.03) / 3.2


# ================================================================= a tickle, a copier, a robot arm (tickle-yourself, 21 Oct 2026)
def nail_scratch(dur, seed=0, rate=7.3, edges=False):
    """fingernails scribbling on skin (a tickle): short dry strokes of filtered noise, `rate` a second (two strokes for each
    turn of a wiggle). edges=True keeps what is above 5.2 kHz, so it can run under a line; whole, it goes in the pauses"""
    n = int(dur * SR)
    y = np.zeros(n)
    k, t0 = 0, 0.0
    rng = np.random.default_rng(seed)
    while t0 < dur - 0.02:
        m = int((0.05 + 0.03 * rng.random()) * SR)
        s = filt(white(m, seed + k), "bandpass", [2600 + 600 * (k % 2), 8200]) * attack_decay(m, 0.008, 0.03)
        s *= 0.7 + 0.3 * rng.random()
        i = int(t0 * SR)
        y[i:i + m] += s[: max(0, min(m, n - i))]
        t0 += 1.0 / rate * (0.85 + 0.3 * rng.random())
        k += 1
    if edges:
        y = filt(y, "highpass", 5200)
    return fade(y / (np.abs(y).max() + 1e-9), 0.01, 0.03)


def copier(dur, seed=0):
    """an office copier printing: a motor hum under 280 Hz and the paper running out on top (above 5.6 kHz): it can run
    under a line"""
    n = int(dur * SR)
    t = ar(n)
    hum = filt(np.sign(np.sin(2 * np.pi * 96 * t)) * 0.5 + np.sin(2 * np.pi * 48 * t), "lowpass", 280) * (0.75 + 0.25 * np.sin(2 * np.pi * 9 * t))
    paper = filt(white(n, seed), "highpass", 5600) * (0.4 + 0.6 * np.clip(np.sin(2 * np.pi * 2.2 * t), 0, 1))
    y = 0.8 * hum + 0.35 * paper
    return fade(y / (np.abs(y).max() + 1e-9), 0.04, 0.08)


def servo(dur, f0=240.0, f1=420.0, seed=0, edges=False):
    """a robot arm's servo: a buzzy whine that glides from f0 to f1 (speech band: whole in a pause; edges=True keeps what
    is under 260 Hz and above 5.2 kHz, for under a line)"""
    n = int(dur * SR)
    t = ar(n)
    f = f0 + (f1 - f0) * np.clip(t / dur, 0, 1) ** 0.7
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(j * ph) / j for j in range(1, 18)) + 0.25 * filt(white(n, seed), "highpass", 6000)
    if edges:
        y = filt(y, "lowpass", 260) + filt(y, "highpass", 5200)
    y *= np.clip(t / 0.05, 0, 1) * np.clip((dur - t) / 0.08, 0, 1)
    return y / (np.abs(y).max() + 1e-9)


# ---------------------------------------------------------------- one-finger (26 Oct 2026): wings, a chain, a piano lid
def flutter(dur=0.32, seed=0, edges=False):
    """little wings beating: a fast train of soft feathery puffs (mono). edges=True keeps only what is above 5.2 kHz,
    so a bird can fly in under a line; the whole sound goes in a pause."""
    n = int(dur * SR)
    t = ar(n)
    y = filt(white(n, seed), "bandpass", (1800, 9000)) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * t)) ** 3
    if edges:
        y = filt(y, "highpass", 5200)
    y = y * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.6
    return fade(y / (np.abs(y).max() + 1e-9), 0.005, 0.03)


def chain_jingle(dur=0.22, seed=0, edges=True):
    """a short chain settling (handcuffs, a padlock's chain): a few bright metal ticks (mono; edges: only above 5.2 kHz)"""
    n = int(dur * SR)
    r = np.random.default_rng(seed)
    y = np.zeros(n)
    for i in range(6):
        j = int(r.uniform(0, dur * 0.8) * SR)
        m = min(n - j, int(0.03 * SR))
        f = r.uniform(4200, 7800)
        y[j:j + m] += np.sin(2 * np.pi * f * ar(m)) * expdecay(m, 0.006) * r.uniform(0.5, 1)
    if edges:
        y = filt(y, "highpass", 5200)
    return fade(y / (np.abs(y).max() + 1e-9), 0.001, 0.02)


def piano_slam(seed=0):
    """a grand piano's lid slamming: a low body thump, a sharp crack, the strings inside going BONG, soft-clipped so it
    reads at a sane peak (mono, 0.38 s; for a pause: its tail is cut short so the next word is clear)"""
    n = int(0.38 * SR)
    y = np.zeros(n)
    th = L.thump(0.38, 140, 48, 0.09, seed)
    y[:len(th)] += 1.2 * th[:n]
    cr = crack(0.08, seed + 1, tau=0.02, hp=700)
    y[:len(cr)] += 0.9 * cr[:n]
    st = sum(piano(f, 0.36, seed + 2 + i, 0.6) for i, f in enumerate((65.4, 98.0, 130.8, 155.6, 196.0)))
    y[:len(st)] += 0.55 * st[:n] / (np.abs(st).max() + 1e-9)
    y = y / (np.abs(y).max() + 1e-9)
    return fade(np.tanh(2.4 * y) / np.tanh(2.4), 0.0008, 0.06)


# ================================================================= the loop score (16 Nov 2026; reference/sound.md "The loop score")
# The owner, 13 Nov 2026, on the lagoon showcase ("I loved this"): its score was fitted to an exact number of bars, so the
# music is on bar 1 again when the picture loops. fit_loop gives the tempo, loop_groove lays the groove on it, bar_at
# puts a section change or a hit on the grid; steel_pan, riff, shaker and claps are what that score added to the groove.
def fit_loop(dur, lo=100.0, hi=128.0, bars=None, want=112.0):
    """the tempo at which a whole number of 4/4 bars fills `dur` seconds exactly: returns (bpm, beat, bars).
    bars=None takes the bar count whose tempo lies in lo..hi and nearest `want`, a multiple of 4 before an even count
    before an odd one (chord loops are 2 or 4 bars long); if no count fits lo..hi, the nearest to `want`."""
    if bars is None:
        cand = [n for n in range(1, 400) if lo <= n * 240.0 / dur <= hi]
        if not cand:
            cand = [max(1, int(round(want * dur / 240.0)))]
        bars = min(cand, key=lambda n: ((0 if n % 4 == 0 else 1 if n % 2 == 0 else 2), abs(n * 240.0 / dur - want)))
    bpm = bars * 240.0 / dur
    return bpm, 60.0 / bpm, int(bars)


def bar_at(t, beat, per=4):
    """the bar line nearest to t on a grid that starts at 0 (per=1: the nearest beat): where a section changes"""
    return round(t / (per * beat)) * per * beat


def loop_groove(mus, dur, chords, gain=0.0, seed=0, lo=100.0, hi=128.0, bars=None, want=112.0, **kw):
    """groove() from 0 to `dur` at fit_loop's tempo, one chord a bar, so bar 1 comes round exactly when the Short loops.
    When the bar count is not a multiple of the chord loop, the last bar takes the loop's last chord (it leads back
    into bar 1). kw goes to groove() (kick_on, snaps, arp, bass, padv, half, cutoff, sixteen). Returns (bpm, beat, bars)."""
    bpm, beat, n = fit_loop(dur, lo, hi, bars, want)
    seq = [chords[b % len(chords)] for b in range(n)]
    if n % len(chords):
        seq[-1] = chords[-1]
    groove(mus, 0.0, dur - 1e-4, bpm, seq, gain=gain, seed=seed, **kw)
    return bpm, beat, n


def steel_pan(m, dur=0.42, seed=0):
    """a steel pan note (MIDI m): a bright bar with a wobbling second partial and a soft mallet (mono); a sunny hook"""
    f = mtof(m)
    n = int(dur * SR)
    t = ar(n)
    y = np.sin(2 * np.pi * f * t) + 0.55 * np.sin(2 * np.pi * 2.0 * f * t + 0.6 * np.sin(2 * np.pi * 5 * t)) + 0.22 * np.sin(2 * np.pi * 3.01 * f * t)
    y = y * expdecay(n, dur * 0.28) + 0.15 * filt(filt(white(n, seed), "highpass", 1800), "lowpass", 5200) * expdecay(n, 0.012)
    return fade(y / (np.abs(y).max() + 1e-9), 0.002, 0.04)


def riff(mus, notes, beat, t0=0.0, t1=None, every=8.0, inst=None, gain=-19.0, octave=-27.0, width=0.35):
    """a melodic hook that comes round every `every` beats from t0 to t1: notes = [(beat offset, MIDI note), ...]
    (two bars of F major: [(0, 77), (0.75, 81), (1.5, 84), (2.5, 82), (3, 81), (3.5, 77), (4, 79), (4.75, 82), (5.5, 86),
    (6.5, 84), (7, 82), (7.5, 79)]). inst(m, dur, seed) makes a note (steel_pan by default; marimba and music_box take a
    frequency: inst=lambda m, d, s: marimba(mtof(m), d, s)); `octave` is the gain in dB of a quiet copy an octave down
    (None = none). Notes on the off-beats lean right, the others left."""
    inst = inst or steel_pan
    t1 = L.N / SR if t1 is None else t1
    k = 0
    while t0 + k * every * beat < t1 - 0.05:
        for bt, m in notes:
            tn = t0 + (k * every + bt) * beat
            if tn >= t1 - 0.1:
                continue
            mus.add(inst(m, 0.42, int(tn * 50)), tn, db(gain), pan=width * (-1) ** int(bt * 2))
            if octave is not None:
                mus.add(inst(m - 12, 0.3, int(tn * 50) + 1), tn + 0.004, db(octave), pan=-0.3)
        k += 1


def shaker(mus, t0, t1, beat, gain=-31.0, seed=200):
    """a shaker in sixteenths from t0 to t1, the off-beats 4 dB louder (all of it above 6.5 kHz: it can run under words)"""
    k = 0
    while t0 + k * beat / 4 < t1 - 0.02:
        n = int(0.035 * SR)
        mus.add(filt(white(n, seed + k), "highpass", 6500) * expdecay(n, 0.012), t0 + k * beat / 4, db(gain + (4 if k % 2 else 0)), pan=0.5)
        k += 1


def claps(mus, t0, t1, beat, gain=-25.0, seed=300):
    """claps on beats 2 and 4 from t0 to t1 (a snare with its low end taken out)"""
    k = 1
    while t0 + k * beat < t1 - 0.02:
        mus.add(filt(snare(seed + k, 0.12), "highpass", 900), t0 + k * beat, db(gain), pan=-0.2)
        k += 2


def twang(f0=196.0, dur=0.6, seed=0, bend=-0.06):
    """a plucked string that bends (bend < 0 sags, > 0 tightens): a line going taut, a rope let go (mono; it lives in
    the speech band, so in a pause)"""
    n = int(dur * SR)
    t = ar(n)
    f = f0 * (1 + bend * np.minimum(1, t / 0.35)) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) * (0.8 ** k) for k in range(1, 9))
    y = filt(y, "lowpass", 2600) * expdecay(n, dur * 0.45)
    return fade(y / (np.abs(y).max() + 1e-9), 0.002, 0.06)


# ================================================================= a kitchen and a race (same-way-circles, 19 Dec 2026)
def eggbeater(dur, rate0=9.0, rate1=13.0, seed=0, edges=False, whirr=1.0):
    """a hand-cranked eggbeater: gear teeth ticking in pairs (`rate` pairs a second, gliding rate0 -> rate1) over a
    wiry whirr that swells once a turn (mono). edges=True keeps what is above 5.2 kHz, so it runs under a line."""
    n = int(dur * SR)
    t = ar(n)
    y = np.zeros(n)
    r = np.random.default_rng(seed)
    x, i, m = 0.0, 0, int(0.02 * SR)
    while x < dur - 0.03:
        f = (2300.0 if i % 2 else 1750.0) * (1 + 0.05 * r.standard_normal())
        k = np.sin(2 * np.pi * f * ar(m)) * expdecay(m, 0.004) + 0.5 * white(m, seed + i) * expdecay(m, 0.0016)
        a = int(x * SR)
        y[a:a + m] += k * (0.75 + 0.25 * r.random()) * (1.0 if i % 2 else 0.7)
        x += 0.5 / (rate0 + (rate1 - rate0) * x / dur) * (1.12 if i % 2 else 0.88)
        i += 1
    rate = rate0 + (rate1 - rate0) * t / dur
    ph = np.cumsum(rate) / SR / 4.5
    w = filt(filt(white(n, seed + 900), "highpass", 2600), "lowpass", 8200) * (0.45 + 0.55 * np.sin(np.pi * ph) ** 2)
    w += 0.12 * np.sin(2 * np.pi * np.cumsum(820 + 160 * np.sin(2 * np.pi * ph)) / SR)
    y = y / (np.abs(y).max() + 1e-9) + 0.22 * whirr * w / (np.abs(w).max() + 1e-9)
    y = filt(y, "highpass", 5200 if edges else 500)
    return fade(y / (np.abs(y).max() + 1e-9), 0.005, 0.03)


def whisk_beat(dur, rate=7.0, seed=0, edges=False):
    """cream being whisked: soft wet swishes, two a turn (`rate` swishes a second), with a wire tick on the bowl now and
    then (mono). edges=True keeps what is above 5.2 kHz."""
    n = int(dur * SR)
    t = ar(n)
    sw = 0.5 - 0.5 * np.cos(2 * np.pi * rate * t)
    y = filt(filt(pink(n, seed), "highpass", 900), "lowpass", 6500) * sw ** 2
    y += 0.5 * filt(filt(white(n, seed + 1), "highpass", 4800), "lowpass", 10500) * sw ** 4
    y = y / (np.abs(y).max() + 1e-9)
    r = np.random.default_rng(seed)
    m = int(0.05 * SR)
    for k in range(1, int(dur * rate), 3):
        a = int((k + 0.5) / rate * SR)
        if a + m < n:
            y[a:a + m] += 0.3 * np.sin(2 * np.pi * (3300 + 500 * r.random()) * ar(m)) * expdecay(m, 0.01)
    if edges:
        y = filt(y, "highpass", 5200)
    return fade(y / (np.abs(y).max() + 1e-9), 0.02, 0.05)


def snip(seed=0, edges=False):
    """scissors closing: two blades sliding (shhk) and the click where they meet (mono, 0.16 s)"""
    n = int(0.16 * SR)
    t = ar(n)
    up = np.clip(t / 0.07, 0, 1)
    y = filt(white(n, seed), "highpass", 3200) * up ** 2 * (t < 0.075)
    m = int(0.08 * SR)
    a = int(0.072 * SR)
    for f, g in ((3900.0, 1.0), (5600.0, 0.7), (7900.0, 0.5)):
        y[a:a + m] += 1.5 * g * np.sin(2 * np.pi * f * ar(m)) * expdecay(m, 0.012)
    y[a:a + m] += 1.2 * white(m, seed + 1) * expdecay(m, 0.002)
    y = filt(y, "highpass", 5200 if edges else 1500)
    return fade(y / (np.abs(y).max() + 1e-9), 0.002, 0.03)


def patter(dur, rate=8.0, seed=0, edges=False):
    """small quick feet in sneakers: a soft thud and a rubber tick for each step (`rate` steps a second; mono)"""
    n = int(dur * SR)
    y = np.zeros(n)
    m = int(0.06 * SR)
    for k in range(int(dur * rate)):
        a = int((k + 0.15) / rate * SR)
        if a + m >= n:
            break
        s = np.sin(2 * np.pi * (230.0 if k % 2 else 190.0) * ar(m)) * expdecay(m, 0.014)
        s += 0.55 * filt(white(m, seed + k), "bandpass", [1800, 6000]) * expdecay(m, 0.006)
        s += 0.25 * filt(white(m, seed + k + 50), "highpass", 6000) * expdecay(m, 0.004)
        y[a:a + m] += s
    if edges:
        y = filt(y, "lowpass", 260) * 0.9 + filt(y, "highpass", 5200)
    return fade(y / (np.abs(y).max() + 1e-9), 0.002, 0.02)


def tiny_crowd(dur, seed=0, edges=False, up=0.06, down=0.2):
    """a small high crowd going 'yaaay' (gingerbread men, mice): eighteen little voices and some clapping (mono).
    It lives in the speech band: whole in a pause; edges=True leaves only its air above 5.2 kHz, for under a line."""
    n = int(dur * SR)
    t = ar(n)
    r = np.random.default_rng(seed)
    y = np.zeros(n)
    for k in range(18):
        f0 = 420 * 2 ** (r.uniform(-0.45, 0.75)) * (1 + 0.05 * np.sin(2 * np.pi * r.uniform(4, 7) * t + r.uniform(0, 6)) + 0.10 * np.exp(-t / 0.12))
        ph = 2 * np.pi * np.cumsum(f0) / SR
        v = sum(np.sin(h * ph) / h for h in range(1, 7))
        a = r.uniform(0, 0.08)
        y += v * np.clip((t - a) / up, 0, 1) * r.uniform(0.6, 1.0)
    y = filt(y, "bandpass", [650, 3600]) + 0.6 * filt(y, "bandpass", [950, 1700])
    y = y / (np.abs(y).max() + 1e-9)
    cl = np.zeros(n)
    m = int(0.03 * SR)
    for k in range(int(dur * 42)):
        a = int(r.uniform(0.02, max(0.03, dur - 0.04)) * SR)
        cl[a:a + m] += filt(white(m, seed + 100 + k), "highpass", 1500)[:max(0, min(m, n - a))] * expdecay(m, 0.005)[:max(0, min(m, n - a))] * r.uniform(0.4, 1)
    y = y + 0.4 * cl / (np.abs(cl).max() + 1e-9)
    if edges:
        y = filt(y, "highpass", 5200)
    y *= np.minimum(1, (dur - t) / down)
    return fade(y / (np.abs(y).max() + 1e-9), 0.01, 0.04)


# ================================================================= a steamed window, a flower pot, a scanner (mirror-signature, 22 Dec 2026)
def glass_rub(dur=0.28, seed=0, f0=760.0, f1=1250.0, shake=0.0, edges=False):
    """a fingertip squeaking over wet glass from f0 to f1 Hz: a stick-slip tone with a wet hiss on top (`shake` > 0: a hand
    that can't write). It lives in the speech band: whole in a pause, edges=True (above 5.2 kHz only) under a line"""
    n = int(dur * SR)
    t = ar(n)
    u = t / dur
    r = np.random.default_rng(900 + seed)
    f = f0 * (f1 / f0) ** u * (1 + 0.02 * np.sin(2 * np.pi * 31 * t + r.uniform(0, 6)) + shake * 0.16 * np.sin(2 * np.pi * 11.5 * t + r.uniform(0, 6)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.22 * np.sin(3 * ph)
    y *= 0.62 + 0.38 * np.sin(2 * np.pi * 47 * t + r.uniform(0, 6)) ** 2
    y += 0.55 * filt(white(n, seed), "highpass", 5200) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t) ** 2)
    if edges:
        y = filt(y, "highpass", 5200)
    y *= np.sin(np.pi * np.clip(u, 0, 1)) ** 0.55
    return fade(y / (np.abs(y).max() + 1e-9), 0.003, 0.02)


def pot_smash(seed=0, dur=0.62):
    """a clay flower pot hitting the floor: a thud, a crack, a handful of shards and the soil after them (soft-clipped)"""
    n = int(dur * SR)
    r = np.random.default_rng(700 + seed)
    y = np.zeros(n)

    def put(x, t0, g):
        i = int(t0 * SR)
        x = np.asarray(x)[:max(0, n - i)]
        y[i:i + len(x)] += g * x
    put(thump(0.22, 190, 70, 0.06, seed), 0.0, 1.0)
    put(filt(white(int(0.09 * SR), seed + 1), "bandpass", [700, 5200]) * expdecay(int(0.09 * SR), 0.018), 0.0, 0.9)
    for k in range(9):
        d = 0.10 + 0.10 * r.random()
        m = int(d * SR)
        f = r.uniform(900, 2900)
        x = (np.sin(2 * np.pi * f * ar(m)) + 0.6 * np.sin(2 * np.pi * f * 2.41 * ar(m)) + 0.3 * np.sin(2 * np.pi * f * 4.1 * ar(m))) * expdecay(m, 0.022)
        put(fade(x, 0.0005, 0.01), 0.012 + 0.32 * r.random() ** 1.6, 0.34 * r.uniform(0.5, 1.0))
    s = int(0.4 * SR)
    put(filt(filt(white(s, seed + 2), "highpass", 1400), "lowpass", 7000) * attack_decay(s, 0.05, 0.12), 0.06, 0.22)
    y = np.tanh(2.4 * y / (np.abs(y).max() + 1e-9)) / np.tanh(2.4)
    return fade(y, 0.0005, 0.05)


def mri_knock(dur, rate=7.6, seed=0, edges=False):
    """an MRI scanner at work: hollow knocks, `rate` a second, over a mains hum. edges=True keeps what is under 250 Hz and
    above 5.2 kHz, so it can run under a line"""
    n = int(dur * SR)
    t = ar(n)
    ph = (t * rate) % 1.0
    g = np.exp(-ph / rate / 0.020)
    y = g * (np.sin(2 * np.pi * 118 * t) + 0.6 * np.sin(2 * np.pi * 236 * t) + 0.45 * np.sin(2 * np.pi * 590 * t) + 0.25 * np.sin(2 * np.pi * 1130 * t))
    y += 0.20 * np.exp(-ph / rate / 0.004) * filt(white(n, seed), "highpass", 5200) + 0.10 * np.sin(2 * np.pi * 100 * t)
    if edges:
        y = filt(y, "lowpass", 250) + filt(y, "highpass", 5200)
    return fade(y / (np.abs(y).max() + 1e-9), 0.02, 0.05)


def boop(dur=0.12, seed=0, f0=430.0, f1=610.0):
    """a nose being booped: a round little tone that hops up, with a soft pop in front (0.12 s; it can sit on a long vowel)"""
    n = int(dur * SR)
    t = ar(n)
    f = f0 + (f1 - f0) * np.clip(t / (0.45 * dur), 0, 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * np.minimum(1, t / 0.004) * np.exp(-t / (0.42 * dur))
    m = int(0.006 * SR)
    y[:m] += 0.5 * filt(white(m, seed), "bandpass", [900, 4200]) * expdecay(m, 0.002)
    return fade(y / (np.abs(y).max() + 1e-9), 0.0008, 0.02)


# ================================================================= a chimp, sleigh bells (flip-the-face, 24 Dec 2026)
def chimp_hoot(dur=0.2, f0=330.0, f1=470.0, seed=0, breathy=0.25):
    """one "ook" of a chimp's pant-hoot: a round "oo" that jumps up in pitch, with breath on it (mono). For a pause: it is
    in the speech band. Two or three with rising f0 say pleased, one with f1 < f0 says unsure."""
    n = int(dur * SR)
    t = ar(n)
    u = np.linspace(0, 1, n)
    f = (f0 + (f1 - f0) * np.sin(np.pi * np.minimum(1, u * 1.25) / 2) ** 1.4) * (1 + 0.012 * np.sin(2 * np.pi * 9 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph + 0.2 * k) / k ** 1.3 for k in range(1, 9))
    y = filt(src, "bandpass", [260, 760]) + 0.55 * filt(src, "bandpass", [760, 1250]) + 0.12 * filt(src, "bandpass", [2200, 3200])
    y += breathy * filt(white(n, 5200 + seed), "bandpass", [500, 2600]) * np.abs(y).max() * np.exp(-u * 3)
    env = np.minimum(1, t / 0.022) * np.minimum(1, (dur - t) / 0.06)
    return fade(np.tanh(1.6 * y / (np.abs(y).max() + 1e-9)) * env, 0.003, 0.02)


def chimp_scream(dur=0.6, seed=0, f0=760.0):
    """a chimp's panic: a rough scream that breaks upward and shakes, "eee-AAA" (mono). For a pause (speech band)."""
    n = int(dur * SR)
    t = ar(n)
    u = np.linspace(0, 1, n)
    f = f0 * (0.72 + 0.62 * np.minimum(1, u / 0.16) - 0.22 * u ** 1.5) * (1 + 0.055 * np.sin(2 * np.pi * 14 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph + 0.3 * k) / k for k in range(1, 10)) * (1 + 0.6 * np.sin(ph / 2 + 0.3))
    y = 0.9 * filt(src, "bandpass", [800, 1500]) + 1.7 * filt(src, "bandpass", [1900, 3200]) + 0.8 * filt(src, "bandpass", [3300, 4600])
    y += 0.2 * filt(white(n, 5300 + seed), "bandpass", [1500, 6000]) * np.abs(y).max()
    env = np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.12) * (0.82 + 0.18 * np.sin(2 * np.pi * 14 * t + 1))
    return fade(np.tanh(1.5 * y / (np.abs(y).max() + 1e-9)) * env, 0.003, 0.03)


def sleigh(dur=0.16, seed=0, lo=5400.0):
    """one shake of sleigh bells, all of it above `lo`: it can run under words as a beat (stereo)"""
    n = int(dur * SR)
    t = ar(n)
    r = np.random.default_rng(5400 + seed)
    out = []
    for ch in range(2):
        y = np.zeros(n)
        for _ in range(9):
            f, d0 = r.uniform(5600, 11500), int(r.uniform(0, 0.022) * SR)
            y[d0:] += np.sin(2 * np.pi * f * t[: n - d0] + r.uniform(0, 6)) * np.exp(-t[: n - d0] / r.uniform(0.02, 0.05)) * r.uniform(0.5, 1)
        out.append(filt(y, "highpass", lo))
    y = np.stack(out)
    return y / (np.abs(y).max() + 1e-9)
