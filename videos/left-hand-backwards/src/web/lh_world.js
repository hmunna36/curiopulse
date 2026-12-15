// lh_world.js — Does Your Left Hand Write BACKWARDS? (16 Dec 2026). Two-beats' dusk camp (tb_world.js) seen through his
// eyes: his two hands up in the air (tp_world.js tpXf, s7_world.js s7Geo: a pointing hand), each pointer finger wearing a
// glowing light cap that leaves a trail, like a long exposure. New here (borrow it):
// - letters as paths in cm (`lhLetter`: a lowercase b with its stem at x 0 and its bowl toward +x; 'd' is the same path
//   mirrored; 'try' is the left hand forcing a real b: it stalls at the turn, kinks the wrong way, then crawls round);
//   `lhStrokeAt` (where one stroke's fingertip is at time tt), `lhTip` (the fingertip of a hand at any time: on its
//   stroke, or resting between strokes), `lhWrist` (the wrist that puts a pointing hand's fingertip on a point);
// - `lhTrail`: a stroke's glowing trail, drawn in the air where the fingertip went (a core, its colour and the glow);
// - `lhMirrorLine`: a vertical glowing line between his hands (it drops in, pulses, cracks into falling shards);
// - `lhCard`: the move-card (a rounded card with the b-stroke as an arrow) that drops from his head, splits and flips;
// - `lhPage`: a notebook page (parchment, a flying-screw sketch, a bearded doodle, lines of mirror script that write
//   themselves right to left); `lhStamp` (a stamp that lands mirror-written and flips to read right);
// - `lhBeret` (a tiny beret with a stalk), `lhBeard` (a curly white beard) for a fingertip.
// World frame (cm): X to his right, Y up (the table top is Y = 0), Z toward him (he sits at +Z = TB.heroZ).
'use strict';

const LH = {
  sc: 1.06,
  plane: 31,                    // the z of the letters in the air
  stemR: 6.5, stemL: -6.5,      // the x of each letter's stem (the bowls go outward: the right's to +x, the left's to -x)
  base: 22.5,                   // the y of the letters' baseline
  Hh: 14, r: 3.6,               // the letter's height and the bowl's radius
  head: 0.0, pitch: 1.2, roll: 0.0,
};
const LH_COL = { R: '#7FE9FF', L: '#FF9A3C', line: '#E9F6FF', bad: '#FF5A6E', ok: '#4DFFB4', gold: '#FFD447', ink: '#5A3418' };

// ---------------------------------------------------------------- the letters (cm, stem at x 0, baseline y 0, +x = the bowl)
function lhBuildB() {
  const P = [], H = LH.Hh, r = LH.r;
  for (let i = 0; i <= 24; i++) P.push([0, H - (H * i) / 24]);           // the stem, top to bottom
  for (let i = 1; i <= 6; i++) P.push([0, (r * i) / 6]);                 // back up to the bowl's height
  for (let a = 180; a >= -168; a -= 8) { const q = (a * Math.PI) / 180; P.push([r + r * Math.cos(q), r + r * Math.sin(q)]); }
  return P;
}
function lhBuildTry() {
  // the left hand forcing a real b (the bowl toward the middle): the stem, the retrace, a kink the wrong way (its habit:
  // a d's bowl), back to the stem, then the real bowl
  const P = [], H = LH.Hh, r = LH.r;
  for (let i = 0; i <= 24; i++) P.push([0, H - (H * i) / 24]);
  for (let i = 1; i <= 6; i++) P.push([0, (r * i) / 6]);
  const kink = P.length;
  for (let a = 0; a <= 70; a += 10) { const q = ((180 - a) * Math.PI) / 180; P.push([-(r + r * Math.cos(q)) * 0.9, r + r * Math.sin(q) * 0.9]); }
  for (let a = 60; a >= 0; a -= 12) { const q = ((180 - a) * Math.PI) / 180; P.push([-(r + r * Math.cos(q)) * 0.9, r + r * Math.sin(q) * 0.9]); }
  const back = P.length;
  for (let a = 180; a >= -168; a -= 8) { const q = (a * Math.PI) / 180; P.push([r + r * Math.cos(q), r + r * Math.sin(q)]); }
  return { P, kink, back };
}
const LH_B = lhBuildB();
const LH_TRY = lhBuildTry();
function lhCum(P) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return L; }
const LH_BL = lhCum(LH_B), LH_TL = lhCum(LH_TRY.P);
// the point at arc-length fraction u of a path, and how many whole points lie before it
function lhAt(P, L, u) {
  const s = clamp(u) * L[L.length - 1];
  let i = 1; while (i < L.length - 1 && L[i] < s) i++;
  const f = clamp((s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]));
  return { p: [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)], n: i };
}
// local (cm) -> world for a hand's letter. kind 'b' on the right: x out to +X; 'd' on the left: mirrored (-x); 'try' on
// the left: the real b's bowl toward the middle (+x)
function lhToW(hand, kind, p) {
  const stem = hand === 'R' ? LH.stemR : LH.stemL, sx = kind === 'd' ? -1 : 1;
  return [stem + sx * p[0], LH.base + p[1], LH.plane];
}
// a stroke's progress at tt: u (0..1 along its path) and a jitter amount (the try stalls and shakes)
function lhProg(S, tt) {
  if (S.kind !== 'try') return { u: E.inOutSine(clamp((tt - S.t0) / (S.t1 - S.t0))), jit: 0 };
  // the try: stem + retrace briskly (0 .. u1), a stall with a shake, the kink, then a slow crawl round the bowl
  const Lt = LH_TL[LH_TL.length - 1], u1 = LH_TL[LH_TRY.kink - 1] / Lt, u2 = LH_TL[LH_TRY.back] / Lt;
  const a = S.t0, b = S.t0 + 0.62, st = S.stall || (S.t0 + 0.9), k0 = st + 0.55, k1 = k0 + 0.5, e = S.t1;
  if (tt < b) return { u: u1 * E.inOutSine(clamp((tt - a) / (b - a))), jit: 0.15 };
  if (tt < k0) return { u: u1, jit: 0.9 };
  if (tt < k1) return { u: lerp(u1, u2, E.inOutSine(clamp((tt - k0) / (k1 - k0)))), jit: 0.5 };
  return { u: lerp(u2, 1, E.inOutSine(clamp((tt - k1) / (e - k1))) * 0.92), jit: 0.6 };
}
function lhPath(S) { return S.kind === 'try' ? [LH_TRY.P, LH_TL] : [LH_B, LH_BL]; }
// where a stroke's fingertip is at tt (world), with the shake of a forced stroke
function lhStrokeAt(S, tt) {
  const [P, L] = lhPath(S), g = lhProg(S, tt), q = lhAt(P, L, g.u).p;
  const j = g.jit * (0.32 * vnoise(tt * 23 + S.t0, 3) + 0.2 * vnoise(tt * 41, 9));
  return lhToW(S.hand, S.kind, [q[0] + j, q[1] + 0.7 * j * vnoise(tt * 31, 5)]);
}
// the fingertip of a hand at tt: on its stroke, or resting above the next letter's top between strokes
function lhTip(hand, tt) {
  const L = cu().strokes.filter((s) => s.hand === hand).sort((a, b) => a.t0 - b.t0);
  const o = hand === 'R' ? 1 : -1, home = [(hand === 'R' ? LH.stemR : LH.stemL) + o * (2 * LH.r + 2.4), LH.base - 4.8, LH.plane];
  let prev = null, next = null;
  for (const s of L) { if (s.t0 <= tt) prev = s; else { next = s; break; } }
  if (prev && tt <= prev.t1) return lhStrokeAt(prev, tt);
  let p = prev ? lhStrokeAt(prev, prev.t1) : home;
  if (prev) p = fv.add(p, fv.mul(fv.sub(home, p), E.inOutSine(clamp((tt - prev.t1) / 0.45))));
  if (next) { const s0 = lhStrokeAt(next, next.t0), k = E.inOutSine(clamp((tt - (next.t0 - 0.35)) / 0.35)); p = fv.add(p, fv.mul(fv.sub(s0, p), k)); }
  return p;
}

// ---------------------------------------------------------------- a pointing hand placed by its fingertip
function lhGeo(t, tr = 0) {
  const b = { I: S7P.straight, M: S7P.fist, R: S7P.fist, L: S7P.fist };
  const G = s7Geo({ b, lean: { I: -0.02, M: 0, R: 0.03, L: 0.06 }, thumb: 0, t, chunk: 1.14, tremble: tr ? { I: tr } : {} });
  G.thumb.pts = TP_THUMB.wrap.map((p) => p.slice());
  return G;
}
function lhXf(side, tip, o = {}) {
  const base = { head: (o.head || 0) + LH.head * side, pitch: LH.pitch + (o.pitch || 0), roll: LH.roll + (o.roll || 0), sc: o.sc || LH.sc };
  const G = o.G || lhGeo(0), X0 = tpXf(side, { x: 0, y: 0, z: 0, ...base }), off = X0.toW(fkTip(G, 'I', 0.35));
  return tpXf(side, { x: tip[0] - off[0], y: tip[1] - off[1], z: tip[2] - off[2], ...base });
}

// ---------------------------------------------------------------- the trail of one stroke (screen space)
function lhTrail(V, S, tt, a = 1, o = {}) {
  if (a <= 0.01 || tt < S.t0) return null;
  const [P, Lc] = lhPath(S), g = lhProg(S, Math.min(tt, S.t1)), q = lhAt(P, Lc, g.u);
  const pts = [];
  for (let i = 0; i < q.n; i++) {
    const j = S.kind === 'try' && i > 6 ? 0.22 * vnoise(i * 1.7 + S.t0, 4) : 0;
    pts.push(fpP(V, lhToW(S.hand, S.kind, [P[i][0] + j, P[i][1]])));
  }
  pts.push(fpP(V, lhStrokeAt(S, Math.min(tt, S.t1))));
  if (pts.length < 2) return null;
  const k = pts[pts.length - 1][2], w = Math.max(8, 0.72 * k) * (o.w || 1), col = o.col || LH_COL[S.hand];
  const XY = pts.map((p) => [p[0], p[1]]);
  paint(() => {
    poly(ctx, XY, w * 1.9, rgba(col, 0.28 * a));
    poly(ctx, XY, w, rgba(col, 0.95 * a));
    poly(ctx, XY, w * 0.38, rgba('#FFFFFF', 0.92 * a));
  });
  gctx.save(); poly(gctx, XY, w * 2.6, rgba(col, 0.42 * a)); gctx.restore();
  return { end: XY[XY.length - 1], mid: XY[Math.floor(XY.length * 0.55)], pts: XY, k };
}
// the light cap on a fingertip (screen space), glowing in the hand's colour
function lhCap(x, y, k, col, a = 1) {
  if (a <= 0.01) return;
  const r = Math.max(6, 0.75 * k);
  paint(() => { circle(ctx, x, y, r * 1.15, rgba('#FFFFFF', 0.95 * a)); circle(ctx, x, y, r * 0.8, rgba(col, a)); });
  softDot(gctx, x, y, r * 3.4, col, 0.55 * a);
}

// ---------------------------------------------------------------- the mirror line between his hands (world X = 0)
// k: drawn down from the top (0..1), glow 0..1 (a flare), red 0..1 (strained), crack: time since the crack (s) or < 0
function lhMirrorLine(V, t, o = {}) {
  const k = clamp(o.k || 0); if (k <= 0.01) return null;
  const y0 = LH.base - 4, y1 = LH.base + LH.Hh + 7, z = LH.plane;
  const A = fpP(V, [0, y1, z]), B = fpP(V, [0, lerp(y1, y0, k), z]);
  const col = mixH(LH_COL.line, LH_COL.bad, clamp(o.red || 0)), wd = Math.max(6, A[2] * 0.42) * (1 + 0.6 * (o.glow || 0));
  const cr = o.crack === undefined ? -1 : o.crack;
  if (cr < 0) {
    const pul = 0.8 + 0.2 * Math.sin(t * 9);
    paint(() => {
      line(ctx, A[0], A[1], B[0], B[1], wd * 2.2, rgba(col, 0.25));
      line(ctx, A[0], A[1], B[0], B[1], wd, rgba(col, 0.95));
      line(ctx, A[0], A[1], B[0], B[1], wd * 0.35, '#FFFFFF');
      // little tick marks: it is a mirror (glass), not a wire
      for (let i = 1; i < 6; i++) { const u = i / 6; if (u > k) break; const x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u); line(ctx, x - wd * 1.2, y + wd * 0.6, x + wd * 1.2, y - wd * 0.6, wd * 0.28, rgba('#FFFFFF', 0.55)); }
    });
    gctx.save(); line(gctx, A[0], A[1], B[0], B[1], wd * (4 + 3 * (o.glow || 0)), rgba(col, (0.45 + 0.4 * (o.glow || 0)) * pul)); gctx.restore();
    return { top: [A[0], A[1]], bot: [B[0], B[1]], mid: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], k: A[2] };
  }
  // cracked: the line breaks into zigzag shards that fall and spin out
  const n = 9, rng = mulberry32(1612), fall = cr;
  paint(() => {
    for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = (i + 1) / n, x0 = lerp(A[0], B[0], u0), y0q = lerp(A[1], B[1], u0), x1 = lerp(A[0], B[0], u1), y1q = lerp(A[1], B[1], u1);
      const dx = (rng() - 0.5) * 2, vy = 300 + rng() * 500, spin = (rng() - 0.5) * 9;
      const ox = dx * 260 * fall, oy = vy * fall * fall * 1.6 + 40 * fall, al = clamp(1 - fall / 0.9);
      if (al <= 0.01) continue;
      const cx = (x0 + x1) / 2 + ox, cy = (y0q + y1q) / 2 + oy, hl = Math.hypot(x1 - x0, y1q - y0q) / 2;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(spin * fall + (i % 2 ? 0.18 : -0.18));
      ctx.beginPath(); ctx.moveTo(-wd * 0.9, -hl); ctx.lineTo(wd * 0.7, -hl * 0.4); ctx.lineTo(wd * 0.9, hl); ctx.lineTo(-wd * 0.6, hl * 0.5); ctx.closePath();
      ctx.fillStyle = rgba('#DFF3FF', 0.9 * al); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = rgba('#FFFFFF', al); ctx.stroke();
      ctx.restore();
      softDot(gctx, cx, cy, wd * 3, '#CFEFFF', 0.5 * al);
    }
    // the crack's flash and its zigzag at the moment it breaks
    if (fall < 0.18) {
      const al = 1 - fall / 0.18, Z = [];
      for (let i = 0; i <= 10; i++) { const u = i / 10; Z.push([lerp(A[0], B[0], u) + (i % 2 ? 1 : -1) * wd * 2.2, lerp(A[1], B[1], u)]); }
      poly(ctx, Z, wd * 0.7, rgba('#FFFFFF', al));
    }
  });
  if (fall < 0.25) softDot(gctx, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 420, '#FFFFFF', 0.7 * (1 - fall / 0.25));
  return { top: [A[0], A[1]], bot: [B[0], B[1]], mid: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], k: A[2] };
}

// ---------------------------------------------------------------- the move-card (screen space)
// (x, y) its middle, s scale, flip: 1 (as sent) .. -1 (mirrored), col, k (its pop), label
function lhCard(x, y, s, flip, col, k = 1, label = 'ONE MOVE') {
  if (k <= 0.01 || s <= 0.01) return;
  const sc = E.outBack(clamp(k), 2.2) * s;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(sc * flip, sc);
  paint(() => {
    rrect(ctx, -105, -150, 210, 300, 30); ctx.fillStyle = '#141428'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.stroke();
    // the b stroke as an arrow: down the stem, back up, round the bowl
    const P = LH_B.map((p) => [-38 + p[0] * 13, 60 - p[1] * 13]);
    poly(ctx, P, 15, col);
    const a = P[P.length - 1], b = P[P.length - 3], an = Math.atan2(a[1] - b[1], a[0] - b[0]);
    ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(an);
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, -15); ctx.lineTo(-10, 15); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    ctx.restore();
    circle(ctx, P[0][0], P[0][1], 12, '#FFFFFF');
  });
  ctx.restore();
  if (label) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y + 150 * sc + 34 * sc); ctx.scale(sc, sc);
    ctx.font = '900 40px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 8; ctx.strokeStyle = '#141428'; ctx.strokeText(label, 0, 0); ctx.fillText(label, 0, 0);
    ctx.restore();
  }
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); softDot(gctx, x, y, 260 * sc, col, 0.35 * clamp(k)); gctx.restore();
}

// ---------------------------------------------------------------- the notebook page (screen space)
const LH_LINES = (() => {
  // mirror script: each line a run of "letters" (loops and humps) written right to left, slanting left
  const rng = mulberry32(1452), L = [];
  for (let i = 0; i < 7; i++) {
    const words = [], n = 3 + Math.floor(rng() * 3);
    for (let w = 0; w < n; w++) { const g = []; const m = 2 + Math.floor(rng() * 5); for (let j = 0; j < m; j++) g.push([rng(), rng(), rng()]); words.push(g); }
    L.push(words);
  }
  return L;
})();
// (x, y) the page's middle, s scale, rot; o: {write 0..1 (the script written so far), sketch 0..1, k pop}
function lhPage(x, y, s, rot, t, o = {}) {
  const k = clamp(o.k === undefined ? 1 : o.k); if (k <= 0.01) return null;
  const sc = s * E.outBack(k, 1.8);
  const Wp = 620, Hp = 800;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  actor(() => {
    ctx.fillStyle = '#E8D3A6'; rrect(ctx, -Wp / 2, -Hp / 2, Wp, Hp, 16); ctx.fill();
  });
  paint(() => {
    // age: darker edges, stains
    const g = ctx.createRadialGradient(0, 0, Hp * 0.2, 0, 0, Hp * 0.7);
    g.addColorStop(0, 'rgba(255,240,205,0.0)'); g.addColorStop(1, 'rgba(120,70,20,0.35)');
    ctx.fillStyle = g; rrect(ctx, -Wp / 2, -Hp / 2, Wp, Hp, 16); ctx.fill();
    ellipse(ctx, 170, -300, 60, 40, 'rgba(150,95,40,0.14)');
    ellipse(ctx, -200, 280, 80, 50, 'rgba(150,95,40,0.12)');
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(110,70,30,0.6)'; rrect(ctx, -Wp / 2, -Hp / 2, Wp, Hp, 16); ctx.stroke();
    const ink = LH_COL.ink;
    // the sketch: his flying screw (a spiral sail on a mast, on a round deck), top left
    const sk = clamp(o.sketch === undefined ? 1 : o.sketch);
    if (sk > 0.01) {
      ctx.save(); ctx.translate(-130, -200); ctx.globalAlpha = sk;
      ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(0, 110, 120, 26, 0, 0, Math.PI * 2); ctx.stroke();
      line(ctx, 0, 110, 0, -120, 5, ink);
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const u = i / 60, a = u * Math.PI * 4.2, r = 115 * (1 - 0.55 * u); const xx = Math.cos(a) * r, yy = 80 - 190 * u + Math.sin(a) * r * 0.22; if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
      ctx.stroke();
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; line(ctx, Math.cos(a) * 110, 110 + Math.sin(a) * 24, Math.cos(a) * 110, 150 + Math.sin(a) * 20, 3, ink); }
      ctx.restore();
      // a bearded old man in a cap, top right (the doodle of himself)
      ctx.save(); ctx.translate(170, -220); ctx.globalAlpha = sk; ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(0, -10, 50, 62, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-58, -40); ctx.quadraticCurveTo(0, -110, 58, -40); ctx.quadraticCurveTo(0, -70, -58, -40); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-48, 10); for (let i = 0; i <= 12; i++) { const u = i / 12; ctx.lineTo(-48 + 96 * u, 10 + 90 * Math.sin(u * Math.PI) + 10 * Math.sin(u * 30)); } ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-20, -18); ctx.lineTo(-8, -16); ctx.moveTo(8, -16); ctx.lineTo(20, -18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -12); ctx.lineTo(-4, 6); ctx.lineTo(4, 8); ctx.stroke();
      ctx.restore();
    }
    // the lines of mirror script: cursive glyphs (loops, humps, cups, tall loops) written right to left, leaning left
    const wr = clamp(o.write === undefined ? 1 : o.write), total = LH_LINES.length;
    let pen = null;
    ctx.lineWidth = 4.4; ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let li = 0; li < total; li++) {
      const lw = clamp(wr * total - li); if (lw <= 0) break;
      const y0 = 40 + li * 50, xr = 255, xl = -255;
      const pts = [];
      let xx = xr;
      for (const wd of LH_LINES[li]) {
        if (xx < xl + 40) break;
        for (const [a, b2, c2] of wd) {
          const w = 15 + a * 10, kind = c2 < 0.3 ? 'e' : c2 < 0.55 ? 'n' : c2 < 0.8 ? 'u' : 'l';
          const h = kind === 'l' ? 34 + b2 * 8 : 13 + b2 * 5;
          for (let j = 0; j <= 12; j++) {
            const u = j / 12;
            let px, py;
            if (kind === 'e' || kind === 'l') { px = xx - w * u + (kind === 'l' ? 5 : 4.2) * Math.sin(u * Math.PI * 2); py = y0 - (h / 2) * (1 - Math.cos(u * Math.PI * 2)); }
            else if (kind === 'n') { px = xx - w * u; py = y0 - h * Math.sin(u * Math.PI); }
            else { px = xx - w * u; py = y0 - h * (1 - Math.sin(u * Math.PI)); }
            pts.push([px - (y0 - py) * 0.3, py]);       // Leonardo's script leans left
          }
          xx -= w;
          if (xx < xl) break;
        }
        pts.push(null);                                 // a gap between words
        xx -= 24;
      }
      const nShow = Math.round(lw * pts.length);
      ctx.beginPath();
      let lift = true;
      for (let i = 0; i < nShow; i++) {
        const q = pts[i];
        if (!q) { lift = true; continue; }
        if (lift) { ctx.moveTo(q[0], q[1]); lift = false; } else ctx.lineTo(q[0], q[1]);
        pen = q;
      }
      ctx.stroke();
    }
    o.penOut = pen;
  });
  ctx.restore();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.globalCompositeOperation = 'destination-out';
  gctx.fillStyle = 'rgba(0,0,0,0.9)'; gctx.translate(x, y); gctx.rotate(rot); gctx.fillRect(-Wp / 2 * sc, -Hp / 2 * sc, Wp * sc, Hp * sc); gctx.restore();
  // the pen's tip on screen
  const pen = o.penOut ? [x + (o.penOut[0] * Math.cos(rot) - o.penOut[1] * Math.sin(rot)) * sc, y + (o.penOut[0] * Math.sin(rot) + o.penOut[1] * Math.cos(rot)) * sc] : null;
  return { pen, sc, w: Wp * sc, h: Hp * sc };
}
// a quill (screen space): its nib at (x, y)
function lhQuill(x, y, s, rot, t) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  actor(() => {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -120, 150, -260); ctx.quadraticCurveTo(70, -130, 10, -6); ctx.closePath();
    ctx.fillStyle = '#F4F0E8'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(150, -260); ctx.quadraticCurveTo(120, -120, 10, -6); ctx.quadraticCurveTo(110, -150, 150, -260); ctx.fillStyle = '#D9D2C4'; ctx.fill();
  });
  paint(() => { line(ctx, 0, 0, 150, -260, 3, '#8A7E6A'); line(ctx, 0, 0, 14, -22, 6, '#3A2A1A'); });
  ctx.restore();
}
// a stamp (screen space): lands with `k`, written mirrored until `flip` turns it (0 mirrored .. 1 reads right)
function lhStamp(txt, x, y, size, col, k, flip, rot = -0.07) {
  if (k <= 0.01) return;
  const s = E.outBack(clamp(k * 1.2), 2.4), fx = Math.cos(clamp(flip) * Math.PI);          // 1 -> -1 is mirrored -> right
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `400 ${size}px Anton`; const tw = ctx.measureText(txt).width; ctx.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * -fx, s);
  paint(() => {
    rrect(ctx, -tw / 2 - 44, -size * 0.72, tw + 88, size * 1.44, 26); ctx.fillStyle = rgba('#141428', 0.86); ctx.fill();
    ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.stroke();
    ctx.font = `400 ${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col;
    ctx.fillText(txt, 0, size * 0.04);
  });
  ctx.restore();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.globalCompositeOperation = 'destination-out';
  gctx.fillStyle = 'rgba(0,0,0,0.85)'; gctx.translate(x, y); gctx.rotate(rot); gctx.fillRect((-tw / 2 - 50) * s, -size * 0.8 * s, (tw + 100) * s, size * 1.6 * s); gctx.restore();
}

// ---------------------------------------------------------------- a fingertip's Leonardo kit (screen space)
// the beret: (x, y) where it sits on the fingertip, s px per cm, k pop, tilt
function lhBeret(x, y, s, k, tilt = -0.25, col = '#3A2A6A') {
  if (k <= 0.01) return;
  const sc = E.outBack(clamp(k), 2.6) * s;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(sc, sc);
  actor(() => {
    ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 0.9, 0, 0, Math.PI * 2); ctx.fillStyle = mixH(col, '#000000', 0.25); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.3, -0.5, 2.4, 1.2, 0, Math.PI, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.3, -0.5, 2.4, 0.5, 0, 0, Math.PI); ctx.fill();
  });
  paint(() => { line(ctx, 0.4, -1.6, 0.6, -2.3, 0.35, mixH(col, '#000000', 0.3)); ellipse(ctx, -0.8, -1.0, 0.8, 0.3, rgba('#FFFFFF', 0.25), -0.2); });
  ctx.restore();
}
// a fingertip's face (screen space): eyes at (x, y), s px per cm, k pop, look [x, y]
function lhFingerFace(x, y, s, k, t, look = [0, 0]) {
  if (k <= 0.01) return;
  const sc = E.outBack(clamp(k), 2.0) * s, bl = (Math.sin(t * 2.3) > 0.985) ? 0.15 : 1;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(sc, sc);
  paint(() => {
    for (const sd of [-1, 1]) {
      ellipse(ctx, sd * 0.36, 0, 0.3, 0.36 * bl, '#FFFFFF');
      ellipse(ctx, sd * 0.36 + look[0] * 0.1, 0.04 + look[1] * 0.08, 0.15, 0.18 * bl, '#1A1030');
      ellipse(ctx, sd * 0.36 + look[0] * 0.1 - 0.05, -0.04, 0.05, 0.05 * bl, '#FFFFFF');
      // a bushy white brow
      ctx.beginPath(); ctx.ellipse(sd * 0.38, -0.46, 0.34, 0.12, sd * 0.25, 0, Math.PI * 2); ctx.fillStyle = '#F4F4F8'; ctx.fill();
    }
  });
  ctx.restore();
}
// a curly white beard hanging from (x, y), w its width (px), k pop
function lhBeard(x, y, w, k, t) {
  if (k <= 0.01) return;
  const sc = E.outBack(clamp(k), 2.2);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(sc, sc);
  actor(() => {
    ctx.beginPath(); ctx.moveTo(-w / 2, 0);
    for (let i = 0; i <= 8; i++) { const u = i / 8, xx = -w / 2 + w * u, yy = w * 0.9 * Math.sin(u * Math.PI) + (i % 2 ? w * 0.08 : 0); ctx.lineTo(xx, yy); }
    ctx.lineTo(w / 2, 0); ctx.closePath(); ctx.fillStyle = '#F2F2F5'; ctx.fill();
  });
  paint(() => {
    // soft strands down the beard (no curls: they read as letters)
    ctx.lineWidth = Math.max(2, w * 0.035); ctx.strokeStyle = 'rgba(170,170,190,0.55)'; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const xx = -w * 0.32 + i * w * 0.16; ctx.beginPath(); ctx.moveTo(xx, w * 0.12); ctx.quadraticCurveTo(xx + w * 0.06, w * 0.4, xx * 0.6, w * (0.62 + 0.12 * Math.sin(i * 1.7))); ctx.stroke(); }
    // a nose over the mustache
    ellipse(ctx, 0, -w * 0.13, w * 0.12, w * 0.1, '#F2A98A');
    // the mustache
    ctx.beginPath(); ctx.ellipse(-w * 0.2, -w * 0.02, w * 0.22, w * 0.08, 0.2, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * 0.2, -w * 0.02, w * 0.22, w * 0.08, -0.2, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

// ---------------------------------------------------------------- the retest's targets, the mirror's arrows, a curved arrow
// a dashed outline of a letter in the air (the target to trace): hand 'R' | 'L', kind 'b' (the real b) .. at alpha a
function lhStencil(V, hand, kind, a, col, t, fl = 0) {
  if (a <= 0.01) return null;
  const P = LH_B.map((p) => fpP(V, lhToW(hand, kind, p))).map((q) => [q[0], q[1]]);
  const k = fpP(V, lhToW(hand, kind, [0, LH.Hh / 2]))[2];
  paint(() => {
    ctx.save(); ctx.setLineDash([k * 0.9, k * 0.7]); ctx.lineDashOffset = -t * k * 3;
    poly(ctx, P, Math.max(6, k * 0.4) * (1 + 0.5 * fl), rgba('#141428', 0.5 * a));
    poly(ctx, P, Math.max(5, k * 0.32) * (1 + 0.5 * fl), rgba(mixH(col, '#FFFFFF', 0.5 * fl), 0.95 * a));
    ctx.restore();
  });
  gctx.save(); poly(gctx, P, Math.max(10, k * 0.9) * (1 + fl), rgba(col, (0.22 + 0.4 * fl) * a)); gctx.restore();
  const xs = P.map((q) => q[0]), ys = P.map((q) => q[1]);
  return { cx: (Math.min(...xs) + Math.max(...xs)) / 2, top: Math.min(...ys), bot: Math.max(...ys) };
}
// little double arrows across the mirror line (it reflects: what is on one side comes back on the other)
function lhMirrorArrows(V, a, t) {
  if (a <= 0.01) return;
  for (const y of [LH.base + 3, LH.base + 9]) {
    const A = fpP(V, [-3.4, y, LH.plane]), B = fpP(V, [3.4, y, LH.plane]), k = A[2];
    const wob = 0.12 * Math.sin(t * 4 + y);
    const ax = A[0] + (B[0] - A[0]) * (0.08 + wob * 0.2), bx = B[0] - (B[0] - A[0]) * (0.08 - wob * 0.2), yy = (A[1] + B[1]) / 2;
    paint(() => {
      line(ctx, ax, yy, bx, yy, Math.max(4, k * 0.22), rgba('#E9F6FF', 0.85 * a));
      for (const [x, d] of [[ax, -1], [bx, 1]]) {
        ctx.beginPath(); ctx.moveTo(x + d * k * 0.55, yy); ctx.lineTo(x - d * k * 0.15, yy - k * 0.45); ctx.lineTo(x - d * k * 0.15, yy + k * 0.45); ctx.closePath();
        ctx.fillStyle = rgba('#E9F6FF', 0.9 * a); ctx.fill();
      }
    });
  }
}
// a dotted arc from a to b (screen space), drawn on with k (0..1), with an arrow head
function lhArc(a, b, lift, k, col) {
  if (k <= 0.01) return;
  const n = 26, P = [];
  for (let i = 0; i <= n * k; i++) { const u = i / n; P.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - lift * Math.sin(Math.PI * u)]); }
  if (P.length < 2) return;
  paint(() => {
    ctx.save(); ctx.setLineDash([14, 12]); poly(ctx, P, 7, rgba(col, 0.9)); ctx.restore();
    const e = P[P.length - 1], f = P[P.length - 2], an = Math.atan2(e[1] - f[1], e[0] - f[0]);
    ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(an);
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-12, -14); ctx.lineTo(-12, 14); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    ctx.restore();
  });
}
// a tiny framed portrait in the manner of the Mona Lisa (screen space): (x, y) its middle, s its height in px, rot
function lhMona(x, y, s, rot, k) {
  if (k <= 0.01) return;
  const sc = E.outBack(clamp(k), 2.0) * s / 100;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  actor(() => { rrect(ctx, -40, -52, 80, 104, 6); ctx.fillStyle = '#C9962E'; ctx.fill(); });
  paint(() => {
    ctx.lineWidth = 3; ctx.strokeStyle = '#8A6214'; rrect(ctx, -40, -52, 80, 104, 6); ctx.stroke();
    // the canvas: a hazy green-brown landscape
    const g = ctx.createLinearGradient(0, -44, 0, 44); g.addColorStop(0, '#7E9A7A'); g.addColorStop(0.5, '#5E6E48'); g.addColorStop(1, '#3E3220');
    ctx.fillStyle = g; ctx.fillRect(-32, -44, 64, 88);
    // dark dress and folded hands
    ctx.beginPath(); ctx.moveTo(-30, 44); ctx.quadraticCurveTo(-26, 6, 0, 2); ctx.quadraticCurveTo(26, 6, 30, 44); ctx.closePath(); ctx.fillStyle = '#2A2218'; ctx.fill();
    ellipse(ctx, 4, 34, 13, 5, '#E3B98C', -0.2);
    // the hair, centre-parted, falling past the shoulders
    ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(-22, -34, -20, 14); ctx.lineTo(-11, 14); ctx.quadraticCurveTo(-12, -22, 0, -24); ctx.quadraticCurveTo(12, -22, 11, 14); ctx.lineTo(20, 14); ctx.quadraticCurveTo(22, -34, 0, -36); ctx.fillStyle = '#20160E'; ctx.fill();
    // the face, the neck and the famous half smile
    ellipse(ctx, 0, -14, 10, 13, '#E8C190');
    ctx.fillStyle = '#E8C190'; ctx.fillRect(-4, -3, 8, 8);
    ellipse(ctx, -4, -16, 1.6, 1.1, '#3A2414'); ellipse(ctx, 4, -16, 1.6, 1.1, '#3A2414');
    ctx.beginPath(); ctx.moveTo(-4, -6); ctx.quadraticCurveTo(0, -4.2, 4.5, -6.6); ctx.lineWidth = 1.6; ctx.strokeStyle = '#8A4A34'; ctx.stroke();
  });
  ctx.restore();
}
// long white hair falling either side of a fingertip face (screen space): (x, y) the top of the head, w its width
function lhHair(x, y, w, k) {
  if (k <= 0.01) return;
  const sc = E.outBack(clamp(k), 2.0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(sc, sc);
  actor(() => {
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sd * w * 0.32, 0); ctx.quadraticCurveTo(sd * w * 0.78, w * 0.4, sd * w * 0.62, w * 1.3);
      ctx.quadraticCurveTo(sd * w * 0.5, w * 1.36, sd * w * 0.4, w * 1.18); ctx.quadraticCurveTo(sd * w * 0.5, w * 0.5, sd * w * 0.22, w * 0.1); ctx.closePath();
      ctx.fillStyle = '#EDEDF2'; ctx.fill();
    }
  });
  ctx.restore();
}

// ---------------------------------------------------------------- a letter sticker (screen space)
// a round badge with a letter, flip: 1 (as written) .. -1 (mirrored: a b reads as a d), k pop, r radius px
function lhSticker(x, y, r, col, letter, flip, k, rot = 0) {
  if (k <= 0.01 || r <= 1) return;
  const s = E.outBack(clamp(k), 2.4);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * flip, s);
  paint(() => {
    circle(ctx, 0, 0, r * 1.08, '#141428');
    circle(ctx, 0, 0, r, '#FFF8EC');
    ctx.lineWidth = r * 0.12; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2); ctx.stroke();
    ctx.font = `900 ${Math.round(r * 1.5)}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col;
    ctx.fillText(letter, 0, r * 0.02);
  });
  ctx.restore();
  softDot(gctx, x, y, r * 2.2, col, 0.35 * clamp(k));
}
