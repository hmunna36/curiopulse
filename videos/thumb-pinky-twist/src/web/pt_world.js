// pt_world.js — Can Your PINKY Touch Your Thumb ALONE? 🤙 (7 Dec 2026). Loaded after camp.js, fist3d.js, bwhand.js,
// s7_world.js and pb_world.js (pinky-bend's / wrist-bend's campsite table, his 3D hand beside his face, the raccoon) and
// before scenes.js. What is new here (borrow it):
// - `ptBandana`: a red camp bandana (white dots) tied round two fingers of the 3D hand at their middle bones, a knot and
//   two tails that flap; it whips in from off frame (`k`) and cinches (`cinch`);
// - `ptMuscle`: inside the glass forearm, ONE red muscle (a striped spindle on the pinky side) whose two cords run over the
//   wrist to the ring and little fingertips; `pull` shortens and fattens it and lights both cords;
// - `ptCrinkle`: the skin on the pinky edge of the palm puckering into short creases and a dimple (`k`, staggered), and
//   `ptSkinMuscle`: the thin flat skin muscle under it (glass), its fibres across the edge, tugging the skin (`tug`);
// - the raccoon's 'six' arms (pb_world.js, pbRaccoon): one paw up, its pinky folded onto its thumb, three fingers up;
//   `ringBow` (its ring finger bows), `crinkle` (creases on its paw's edge), `band` (a mini bandana on ring and pinky);
//   and `puff` (its whole coat bristles).
// Hand frame (fist3d.js): origin = the middle of the wrist, +y toward the fingers, +x toward the thumb, +z out of the palm.
'use strict';

const PTC = { band: '#E8343C', bandDk: '#7A1018', bandHi: '#FF7A82', dot: '#FFF4EC', mus: '#D8404E', musDk: '#5A1018',
  musHi: '#FF8A94', cord: '#F4E6D2', cordDk: '#5A3A24', cordHot: '#FFE27A', crease: '#9A4E36', skinMus: '#E2566A' };

// ---------------------------------------------------------------- the bandana round ring finger and pinky
// o: {k 0..1 (in), cinch 0..1, t, a: 'R', b: 'L' (the two fingers), seg (bone), u}
function ptBandana(c, g, P2, G, o = {}) {
  const k = clamp(o.k || 0);
  if (k <= 0.01) return null;
  const t = o.t || 0, A = o.a || 'R', B = o.b || 'L', seg = o.seg === undefined ? 1 : o.seg, u = o.u === undefined ? 0.45 : o.u;
  const fa = P2.ph(fkSegPt(G, A, seg, u, 'front', 0.0)), fb = P2.ph(fkSegPt(G, B, seg, u, 'front', 0.0));
  const da = P2.ph(fkSegPt(G, A, seg, u + 0.2, 'front', 0.0)), db_ = P2.ph(fkSegPt(G, B, seg, u + 0.2, 'front', 0.0));
  const rA = G.f[A].rad[seg] * fa[2], rB = G.f[B].rad[seg] * fb[2];
  const cin = clamp(o.cinch || 0), e = E.outBack(k, 1.8), fly = 1 - E.outCubic(k);
  const mid = [(fa[0] + fb[0]) / 2, (fa[1] + fb[1]) / 2];
  const off = [fly * 520, -fly * 380];
  const out = { mid: [mid[0] + off[0], mid[1] + off[1]], s: (fa[2] + fb[2]) / 2 };
  // one cloth ring round a finger: a band across it, its two sides curving round the finger, a fold
  const wrap = (p, d, r) => {
    const ax = d[0] - p[0], ay = d[1] - p[1], al = Math.hypot(ax, ay) || 1, ux = ax / al, uy = ay / al, nx = -uy, ny = ux;
    const w = r * 1.05 * (1 - 0.12 * cin), h = r * 0.62;
    const pts = (sd) => [[p[0] + nx * w * 1.12 + ux * h * sd, p[1] + ny * w * 1.12 + uy * h * sd], [p[0] + ux * h * sd * 1.35, p[1] + uy * h * sd * 1.35], [p[0] - nx * w * 1.12 + ux * h * sd, p[1] - ny * w * 1.12 + uy * h * sd]];
    const t0 = pts(1), b0 = pts(-1);
    c.beginPath(); c.moveTo(t0[0][0], t0[0][1]); c.quadraticCurveTo(t0[1][0], t0[1][1], t0[2][0], t0[2][1]);
    c.lineTo(b0[2][0], b0[2][1]); c.quadraticCurveTo(b0[1][0], b0[1][1], b0[0][0], b0[0][1]); c.closePath();
    c.lineWidth = Math.max(3, r * 0.14); c.strokeStyle = PTC.bandDk; c.stroke(); c.fillStyle = PTC.band; c.fill();
    c.beginPath(); c.moveTo(p[0] + nx * w * 0.9, p[1] + ny * w * 0.9); c.quadraticCurveTo(p[0] + ux * h * 0.5, p[1] + uy * h * 0.5, p[0] - nx * w * 0.9, p[1] - ny * w * 0.9);
    c.lineWidth = Math.max(2, r * 0.1); c.strokeStyle = rgba(PTC.bandDk, 0.6); c.stroke();
    c.beginPath(); c.moveTo(t0[0][0], t0[0][1]); c.quadraticCurveTo(t0[1][0], t0[1][1], t0[2][0], t0[2][1]); c.lineWidth = Math.max(2, r * 0.1); c.strokeStyle = PTC.bandHi; c.stroke();
  };
  actor(() => {
    c.save(); c.translate(off[0], off[1]);
    c.translate(mid[0], mid[1]); c.rotate(fly * 2.2); c.scale(e, e); c.translate(-mid[0], -mid[1]);
    wrap(fa, da, rA); wrap(fb, db_, rB);
    // the strip between them and the knot, with two tails that flap
    const r = (rA + rB) / 2;
    line(c, fa[0], fa[1], fb[0], fb[1], r * 0.9, PTC.bandDk); line(c, fa[0], fa[1], fb[0], fb[1], r * 0.72, PTC.band);
    for (const sd of [-1, 1]) {
      const fl = Math.sin(t * 13 + sd) * 0.3 + Math.sin(t * 7.3 + sd * 2) * 0.15, an = Math.PI / 2 + sd * 0.55 + fl;
      const tip = [mid[0] + Math.cos(an) * r * 2.4, mid[1] + Math.sin(an) * r * 2.4];
      c.beginPath(); c.moveTo(mid[0] - r * 0.25, mid[1]); c.quadraticCurveTo((mid[0] + tip[0]) / 2 + sd * r * 0.4, (mid[1] + tip[1]) / 2, tip[0], tip[1]);
      c.quadraticCurveTo((mid[0] + tip[0]) / 2 - sd * r * 0.2, (mid[1] + tip[1]) / 2, mid[0] + r * 0.25, mid[1]); c.closePath();
      c.fillStyle = PTC.band; c.fill(); c.lineWidth = Math.max(2, r * 0.1); c.strokeStyle = PTC.bandDk; c.stroke();
    }
    ellipse(c, mid[0], mid[1], r * 0.62, r * 0.52, PTC.bandDk); ellipse(c, mid[0], mid[1], r * 0.5, r * 0.4, PTC.band);
    circle(c, mid[0] - r * 0.15, mid[1] - r * 0.12, r * 0.13, PTC.bandHi);
    c.restore();
  });
  return out;
}

// ---------------------------------------------------------------- the one muscle and its two cords (inside the glass)
// o: {k 0..1 (drawn), pull 0..1, t, cordK 0..1 (the cords grow from the muscle to the fingertips)}
const PT_MUS = { a: [-1.1, -12.2, 1.0], b: [-0.9, -3.2, 1.15] };       // the belly's ends (arm frame, cm)
function ptCordPts(P2, G, k, from) {
  const F = FK_F[k];
  const pts = [from];
  const wr = P2.ph([-1.0 + F.x * 0.12, 0.9, 1.35]);
  pts.push([wr[0], wr[1]]);
  for (const p of [[F.x * 0.5 - 0.35, 3.6, 1.3], [F.x * 0.86, 6.6, 1.1], [F.x, F.y - 0.2, 0.95]]) { const q = P2.ph(p); pts.push([q[0], q[1]]); }
  for (const [i, u] of [[0, 0.25], [0, 0.7], [1, 0.2], [1, 0.7], [2, 0.25], [2, 0.75]]) { const q = P2.ph(fkSegPt(G, k, i, u, 'front', 0.45)); pts.push([q[0], q[1]]); }
  return pts;
}
function ptMuscle(c, g, P2, G, o = {}) {
  const k = clamp(o.k || 0), pull = clamp(o.pull || 0), t = o.t || 0;
  const out = { belly: null, split: null, s: 1 };
  if (k <= 0.01) return out;
  // the belly shortens toward the elbow and fattens as it pulls
  const a = PT_MUS.a, b0 = PT_MUS.b, b = [b0[0], b0[1] - 1.1 * pull, b0[2]];
  const qa = P2.pa(a), qb = P2.pa(b), s = (qa[2] + qb[2]) / 2;
  out.s = s;
  const dx = qb[0] - qa[0], dy = qb[1] - qa[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const wMax = s * (1.05 + 0.45 * pull) * (0.6 + 0.4 * E.outBack(k, 2));
  const outline = [];
  for (let i = 0; i <= 16; i++) { const v = i / 16, w = wMax * Math.pow(Math.sin(Math.PI * v), 0.75); outline.push([qa[0] + dx * v + nx * w, qa[1] + dy * v + ny * w]); }
  for (let i = 16; i >= 0; i--) { const v = i / 16, w = wMax * Math.pow(Math.sin(Math.PI * v), 0.75); outline.push([qa[0] + dx * v - nx * w, qa[1] + dy * v - ny * w]); }
  paint(() => {
    c.save(); c.globalAlpha = clamp(k * 1.6);
    c.beginPath(); outline.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0] + nx * 0, q[1])); c.closePath();
    c.lineWidth = Math.max(4, s * 0.22); c.strokeStyle = PTC.musDk; c.stroke();
    c.fillStyle = mixH(PTC.mus, PTC.musHi, 0.35 * pull); c.fill();
    // stripes along it (the fibres) and a highlight
    c.save(); c.clip();
    for (let i = -3; i <= 3; i++) {
      const off = i * wMax * 0.28;
      c.beginPath(); c.moveTo(qa[0] + nx * off, qa[1] + ny * off); c.quadraticCurveTo(qa[0] + dx * 0.5 + nx * off * 1.3, qa[1] + dy * 0.5 + ny * off * 1.3, qb[0] + nx * off, qb[1] + ny * off);
      c.lineWidth = Math.max(2, s * 0.09); c.strokeStyle = rgba(i % 2 ? '#FFB0B8' : PTC.musDk, 0.5); c.stroke();
    }
    line(c, qa[0] + dx * 0.2 - nx * wMax * 0.45, qa[1] + dy * 0.2 - ny * wMax * 0.45, qa[0] + dx * 0.75 - nx * wMax * 0.5, qa[1] + dy * 0.75 - ny * wMax * 0.5, Math.max(3, s * 0.2), rgba('#FFFFFF', 0.35));
    c.restore();
    // white tendon caps at both ends (a muscle, not a wound)
    for (const [q, d] of [[qa, -1], [qb, 1]]) { const e = [q[0] + ux * d * wMax * 0.9, q[1] + uy * d * wMax * 0.9]; line(c, q[0] - ux * d * wMax * 0.2, q[1] - uy * d * wMax * 0.2, e[0], e[1], Math.max(5, s * 0.42), PTC.cordDk); line(c, q[0] - ux * d * wMax * 0.2, q[1] - uy * d * wMax * 0.2, e[0], e[1], Math.max(3, s * 0.3), '#F6EEE2'); }
    c.restore();
  });
  if (pull > 0.05) softDot(g, qa[0] + dx * 0.5, qa[1] + dy * 0.5, wMax * 2.2, '#FF6070', 0.35 * pull);
  out.belly = [qa[0] + dx * 0.45, qa[1] + dy * 0.45];
  // the two cords: from the belly's end, over the wrist, to the ring and little fingertips
  const ck = clamp(o.cordK === undefined ? k : o.cordK);
  if (ck > 0.01) {
    const w = Math.max(4, s * 0.34);
    const from = [qb[0], qb[1]];
    paint(() => {
      for (const kk of ['R', 'L']) {
        const P = ptCordPts(P2, G, kk, from);
        const Q = pbRope(c, g, P, w, PTC.cord, PTC.cordDk, PTC.cordHot, ck, pull);
        if (Q && kk === 'R') out.ringMid = Q[Math.min(Q.length - 1, 5)];
        if (Q && kk === 'L') out.pinkyMid = Q[Math.min(Q.length - 1, 5)];
      }
      // where they leave the muscle: one knot of tendon
      circle(c, from[0], from[1], w * 1.1, PTC.cordDk); circle(c, from[0], from[1], w * 0.8, mixH(PTC.cord, PTC.cordHot, pull));
    });
    const wq = P2.ph([-1.2, 0.9, 1.35]);
    out.split = [wq[0], wq[1]];
  }
  return out;
}

// ---------------------------------------------------------------- the crinkle on the pinky edge of the palm
// hand-frame points of the edge's skin (the palm side, just in from the edge)
const PT_EDGE = { x0: -3.7, x1: -1.7, z: 1.45, ys: [1.5, 2.15, 2.8, 3.45, 4.1, 4.75, 5.4] };
function ptEdgePt(y) { return [-2.85, y, 1.5]; }
// k 0..1: the creases come in, staggered; dim 0..1 the dimple
function ptCrinkle(c, P2, k, o = {}) {
  if (k <= 0.01 && !(o.dim > 0.01)) return null;
  const t = o.t || 0, out = { at: null };
  const ys = PT_EDGE.ys;
  // everything is clipped to the palm's own outline: the folds are IN the skin of the pinky edge, never in the air
  const hull = fkHull(fkPalmPts().map(P2.ph).map((q) => [q[0], q[1]]));
  paint(() => {
    c.save();
    fkSmooth(c, hull); c.clip();
    // the dimple: a soft shadow pulled into the middle of the edge
    const dim = clamp(o.dim === undefined ? k : o.dim);
    const dq = P2.ph([-3.0, 3.3, 1.5]);
    if (dim > 0.01) {
      const g2 = c.createRadialGradient(dq[0], dq[1], 0, dq[0], dq[1], dq[2] * 2.2);
      g2.addColorStop(0, rgba('#8A3E2A', 0.5 * dim)); g2.addColorStop(1, rgba('#8A3E2A', 0));
      c.fillStyle = g2; c.beginPath(); c.ellipse(dq[0], dq[1], dq[2] * 1.7, dq[2] * 2.6, 0, 0, 7); c.fill();
    }
    // soft, uneven skin wrinkles: different lengths, spacing and depth, all bowing the same way (toward the wrist), thin
    // dark creases with a faint lit edge; they deepen with k (seeded, so every frame draws the same wrinkles)
    const W = [[1.55, 0.75, 0.9, 0.1], [2.1, 1.0, 0.7, -0.15], [2.6, 0.6, 1.0, 0.2], [3.1, 1.0, 0.85, -0.05], [3.5, 0.8, 0.6, 0.18], [4.0, 0.65, 0.95, -0.2], [4.55, 0.9, 0.75, 0.08], [5.1, 0.55, 0.55, -0.1]];
    W.forEach(([y, ln, dep, tilt], i) => {
      const kk = clamp(k * 1.4 - Math.abs(y - 3.3) * 0.14);
      if (kk <= 0.01) return;
      const len = ln * lerp(0.45, 1, kk), wob = 0.03 * Math.sin(t * 15 + i * 2.1) * kk;
      const P = [];
      for (let j = 0; j <= 10; j++) {
        const v = j / 10, x = lerp(-3.7, -3.7 + 2.3 * len, v);
        const jit = 0.05 * Math.sin(v * 9 + i * 3.7);
        P.push(P2.ph([x, y + tilt * v * 2.0 - 0.22 * Math.sin(v * Math.PI) * (0.6 + 0.4 * dep) + jit + wob, PT_EDGE.z + 0.1 * Math.sin(v * Math.PI)]));
      }
      const w = Math.max(2.5, P[0][2] * lerp(0.07, 0.17, kk) * (0.7 + 0.5 * dep));
      c.lineCap = 'round'; c.lineJoin = 'round';
      // one smooth tapered shape per crease (thin at both ends), never segments (they read as stitches)
      const taper = (col, ww, dy) => {
        const L2 = [], R2 = [];
        for (let j = 0; j < P.length; j++) {
          const a0 = P[Math.max(0, j - 1)], a1 = P[Math.min(P.length - 1, j + 1)], tx = a1[0] - a0[0], ty = a1[1] - a0[1], tl = Math.hypot(tx, ty) || 1;
          const nx = -ty / tl, ny = tx / tl, hw = 0.5 * ww * Math.pow(Math.sin(Math.PI * j / (P.length - 1)), 0.8);
          L2.push([P[j][0] + nx * hw, P[j][1] + ny * hw + dy]); R2.push([P[j][0] - nx * hw, P[j][1] - ny * hw + dy]);
        }
        const Q = L2.concat(R2.reverse());
        c.beginPath(); c.moveTo(Q[0][0], Q[0][1]);
        for (let j = 1; j < Q.length - 1; j++) { const m = [(Q[j][0] + Q[j + 1][0]) / 2, (Q[j][1] + Q[j + 1][1]) / 2]; c.quadraticCurveTo(Q[j][0], Q[j][1], m[0], m[1]); }
        c.closePath(); c.fillStyle = col; c.fill();
      };
      taper(rgba('#FFE6D6', 0.3 * kk), w * 1.1, -w * 0.85);
      taper(rgba('#A0573E', 0.8 * kk * (0.7 + 0.3 * dep)), w * 1.25, 0);
    });
    c.restore();
    out.at = [dq[0], dq[1]];
  });
  return out;
}
// the thin skin muscle under the crinkle (drawn over the glass): a flat sheet from the middle of the palm's heel to the
// skin of the edge, its fibres across; tug 0..1 pulls the edge's skin in
function ptSkinMuscle(c, g, P2, k, o = {}) {
  if (k <= 0.01) return null;
  const tug = clamp(o.tug || 0), t = o.t || 0, out = { at: null };
  // a short flat muscle across the heel of the palm, from the middle (x -0.7) to the skin of the pinky edge (x -3.2); its
  // outer end is stitched to the skin, which it tugs inward (tug)
  const z = 1.6, y0 = 3.4;
  const qa = P2.ph([-0.7, y0 + 0.2, z]), qb = P2.ph([lerp(-3.0, -2.75, tug), y0, z]);
  const s = (qa[2] + qb[2]) / 2, dx = qb[0] - qa[0], dy = qb[1] - qa[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const wMax = s * (1.25 + 0.25 * tug) * (0.6 + 0.4 * E.outBack(clamp(k), 2));
  const outline = [];
  for (let i = 0; i <= 16; i++) { const v = i / 16, w = wMax * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * v)), 0.7); outline.push([qa[0] + dx * v + nx * w, qa[1] + dy * v + ny * w]); }
  for (let i = 16; i >= 0; i--) { const v = i / 16, w = wMax * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * v)), 0.7); outline.push([qa[0] + dx * v - nx * w, qa[1] + dy * v - ny * w]); }
  const hull = fkHull(fkPalmPts().map(P2.ph).map((q) => [q[0], q[1]]));
  paint(() => {
    c.save(); c.globalAlpha = clamp(k * 1.5);
    fkSmooth(c, hull); c.clip();
    c.beginPath(); outline.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath();
    c.lineWidth = Math.max(4, s * 0.2); c.strokeStyle = PTC.musDk; c.stroke();
    c.fillStyle = mixH(PTC.mus, PTC.musHi, 0.35 * tug); c.fill();
    c.save(); c.clip();
    for (let i = -3; i <= 3; i++) {
      const off = i * wMax * 0.28;
      c.beginPath(); c.moveTo(qa[0] + nx * off, qa[1] + ny * off); c.quadraticCurveTo(qa[0] + dx * 0.5 + nx * off * 1.3, qa[1] + dy * 0.5 + ny * off * 1.3, qb[0] + nx * off, qb[1] + ny * off);
      c.lineWidth = Math.max(2, s * 0.09); c.strokeStyle = rgba(i % 2 ? '#FFB0B8' : PTC.musDk, 0.5); c.stroke();
    }
    c.restore();
    // its inner end: a white tendon cap; its outer end: white fibres into the skin
    const ea = [qa[0] - ux * wMax * 0.9, qa[1] - uy * wMax * 0.9];
    line(c, qa[0], qa[1], ea[0], ea[1], Math.max(5, s * 0.42), PTC.cordDk); line(c, qa[0], qa[1], ea[0], ea[1], Math.max(3, s * 0.3), '#F6EEE2');
    c.restore();
  });
  if (tug > 0.05) softDot(g, (qa[0] + qb[0]) / 2, (qa[1] + qb[1]) / 2, wMax * 2.4, '#FF7A8A', 0.3 * tug);
  out.at = [qa[0] + dx * 0.45, qa[1] + dy * 0.45];
  return out;
}

// ---------------------------------------------------------------- the raccoon's paw for this Short (pinky to thumb)
// palm to us; o: {side, touch 0..1 (the pinky folds onto the thumb), ringBow 0..1, crinkle 0..1, band 0..1, t}
function ptRacPawSix(c, x, y, s, ang, o) {
  const sd = o.side || 1, tch = E.inOutSine(clamp(o.touch || 0)), rb = clamp(o.ringBow || 0), t = o.t || 0;
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  const F = [[-13, 25], [-4.4, 28], [4.4, 26], [13, 20]];
  // index, middle straight; the ring finger bows toward us (shorter, a knuckle shadow) as rb grows
  F.forEach(([fx, L], i) => {
    const X = fx * sd;
    if (i === 3) return;
    let Lh = L;
    if (i === 2) Lh = L * (1 - 0.42 * rb);
    rrect(c, X - 4.6, -18 - Lh, 9.2, Lh + 8, 4.6); c.fillStyle = '#1D1E26'; c.fill();
    rrect(c, X - 3.7, -17 - Lh, 7.4, Lh + 6, 3.7); c.fillStyle = PBR.toe; c.fill();
    circle(c, X, -14 - Lh, 3.0, i === 2 && rb > 0.3 ? mixH(PBR.toeHi, '#FFB0B8', rb) : PBR.toeHi);
    if (i === 2 && rb > 0.05) { ellipse(c, X, -14 - Lh + 3, 4.2, 3.0 * rb, rgba('#15131C', 0.35 * rb)); }
  });
  // the palm, then the pinky folded across it to the thumb's tip
  ellipse(c, 0, -6, 21, 19, '#1D1E26'); ellipse(c, 0, -7, 19, 17, PBR.toe);
  ellipse(c, 0, -4, 9, 7, PBR.toeHi);
  // the thumb from the inner side, its tip swinging in to meet the pinky
  const thA = lerp(-0.7, -1.35, tch) * sd;
  c.save(); c.translate(-17 * sd, -2); c.rotate(thA);
  rrect(c, -4.4, -18, 8.8, 20, 4.4); c.fillStyle = '#1D1E26'; c.fill(); rrect(c, -3.6, -17, 7.2, 18, 3.6); c.fillStyle = PBR.toe; c.fill();
  c.restore();
  // the pinky: from its base on the outer side, bending toward the palm's middle
  const base = [13 * sd, -16], pa = lerp(0, 2.0, tch) * -sd;
  c.save(); c.translate(base[0], base[1]); c.rotate(pa);
  rrect(c, -4.4, -12, 8.8, 15, 4.4); c.fillStyle = '#1D1E26'; c.fill(); rrect(c, -3.6, -11, 7.2, 13, 3.6); c.fillStyle = PBR.toe; c.fill();
  c.translate(0, -10); c.rotate(lerp(0, 0.9, tch) * -sd);
  rrect(c, -4.0, -11, 8.0, 13, 4.0); c.fillStyle = '#1D1E26'; c.fill(); rrect(c, -3.3, -10, 6.6, 11, 3.3); c.fillStyle = PBR.toe; c.fill();
  circle(c, 0, -8, 2.8, PBR.toeHi);
  c.restore();
  // creases on the paw's outer edge
  const ck = clamp(o.crinkle || 0);
  if (ck > 0.01) for (let i = 0; i < 4; i++) {
    const yy = -14 + i * 5, w = 9 * clamp(ck * 1.5 - i * 0.15);
    if (w <= 0) continue;
    c.beginPath(); c.moveTo(19 * sd, yy); c.quadraticCurveTo(15 * sd, yy - 2, (19 - w) * sd, yy + 1);
    c.lineWidth = 2.6; c.strokeStyle = '#15131C'; c.lineCap = 'round'; c.stroke();
  }
  // a mini bandana on its ring finger and pinky
  const bk = clamp(o.band || 0);
  if (bk > 0.01) {
    const bx = 7.5 * sd, by = -22 - 8 * (1 - bk);
    c.save(); c.translate(bx, by); c.scale(1.9 * E.outBack(bk, 2), 1.9 * E.outBack(bk, 2));
    rrect(c, -10, -4.5, 20, 9, 4.5); c.fillStyle = PTC.bandDk; c.fill(); rrect(c, -9, -3.6, 18, 7.2, 3.6); c.fillStyle = PTC.band; c.fill();
    ellipse(c, 0, 0, 3.4, 3.0, PTC.bandDk); ellipse(c, 0, 0, 2.6, 2.2, PTC.band);
    for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, 3); c.lineTo(q * 7, 11 + 2 * Math.sin(t * 12 + q)); c.lineTo(q * 2, 4); c.closePath(); c.fillStyle = PTC.band; c.fill(); }
    c.restore();
  }
  c.restore();
}
// bristles round the raccoon's body (its coat puffs up): drawn behind it, k 0..1
function ptRacPuff(c, k, t) {
  if (k <= 0.01) return;
  const n = 34;
  c.save();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, rx = 82 + 26 * k, ry = 98 + 26 * k;
    const x0 = Math.cos(a) * 70, y0 = -94 + Math.sin(a) * 86;
    const x1 = Math.cos(a) * rx * (1 + 0.06 * Math.sin(t * 30 + i)), y1 = -94 + Math.sin(a) * ry;
    c.beginPath(); c.moveTo(x0 + Math.cos(a + 1.57) * 10, y0 + Math.sin(a + 1.57) * 10); c.lineTo(x1, y1); c.lineTo(x0 - Math.cos(a + 1.57) * 10, y0 - Math.sin(a + 1.57) * 10); c.closePath();
    c.fillStyle = i % 2 ? PBR.furSh : PBR.fur; c.fill();
  }
  c.restore();
}
