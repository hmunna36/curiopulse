// The spinning hiker in 3D (spinning-silhouette, 7 Dec 2026). The silhouette illusion (Kayahara 2003; Troje & McAdam,
// i-Perception 2010) needs a TRUE orthographic silhouette: no shading, no occlusion, nothing that says which side is
// near. So the hiker is a little 3D model of capsules and spheres. An orthographic capsule's outline is a 2D capsule (a
// round-capped thick line between its two projected ends), so the silhouette is exact and costs nothing.
//
// Two readings of one silhouette (the point of the Short):
//   A = the model spinning CLOCKWISE seen from above, camera a little ABOVE (el > 0): the brain's usual bet.
//   B = the model mirrored front-to-back (z -> -z), spinning the other way, camera a little BELOW (el < 0).
// They project to the same picture, pixel for pixel: x' = x cos th + z sin th is unchanged when z -> -z and th -> -th,
// and the height y cos el - z' sin el is unchanged when z' -> -z' and el -> -el. Only depth (who is in front) differs.
// spDraw(c, {mir: true}) draws reading B; the colours (face, backpack) then show which reading it is.
//
// Units: metres. Origin: the standing foot's contact point, on the spin axis. +z is where his face points.
'use strict';

const SPC = {
  sil: '#0B0714',                       // the silhouette: near-black, a touch of violet so it is not a hole
  skin: '#F2B892', hair: '#2A1B14', coat: '#FFC23A', coatSh: '#DE8C16', pants: '#2F3A78', shoe: '#EF4638', sole: '#F4F0E6',
  pack: '#1CB3A4', packDk: '#117F74', sock: '#E4E7F0', pupil: '#15132A', mouth: '#5A1522',
};
// the pose: standing on his left leg, the right leg out to the side and a little back, the left arm curved over his head,
// the right arm out (a pirouette a hiker could almost do)
const SP_PRIMS = (() => {
  const P = [];
  const cap = (a, b, r, col, part) => P.push({ k: 'cap', a, b, r, col, part });
  const sph = (c, r, col, part) => P.push({ k: 'sph', c, r, col, part });
  // standing leg (his left: +x)
  cap([0.02, 0.10, 0.00], [0.03, 0.52, 0.03], 0.075, SPC.pants, 'legL');
  cap([0.03, 0.52, 0.03], [0.02, 0.93, 0.00], 0.095, SPC.pants, 'legL');
  cap([0.02, 0.07, -0.03], [0.02, 0.05, 0.15], 0.065, SPC.shoe, 'shoeL');
  // raised leg (his right: -x), out to the side and a little back
  cap([-0.17, 0.94, 0.00], [-0.57, 0.97, -0.10], 0.095, SPC.pants, 'legR');
  cap([-0.57, 0.97, -0.10], [-0.97, 1.03, -0.17], 0.075, SPC.pants, 'legR');
  cap([-0.99, 1.05, -0.22], [-1.06, 0.98, -0.07], 0.065, SPC.shoe, 'shoeR');
  // hips and body
  cap([-0.16, 0.95, 0.00], [0.02, 0.95, 0.00], 0.12, SPC.pants, 'hips');
  cap([-0.07, 1.00, 0.00], [-0.06, 1.40, 0.01], 0.175, SPC.coat, 'body');
  // the backpack (behind him: -z)
  cap([-0.07, 1.16, -0.20], [-0.06, 1.44, -0.21], 0.15, SPC.pack, 'pack');
  // neck, head, hair, nose
  cap([-0.06, 1.48, 0.01], [-0.06, 1.56, 0.02], 0.06, SPC.skin, 'neck');
  sph([-0.06, 1.68, 0.02], 0.135, SPC.skin, 'head');
  sph([-0.06, 1.72, -0.025], 0.14, SPC.hair, 'hair');
  cap([-0.06, 1.67, 0.14], [-0.06, 1.645, 0.175], 0.028, SPC.skin, 'nose');
  // arms: left curved over his head, right out to the side
  cap([0.10, 1.43, 0.00], [0.31, 1.66, 0.05], 0.06, SPC.coat, 'armL');
  cap([0.31, 1.66, 0.05], [0.18, 1.96, 0.04], 0.052, SPC.coat, 'armL');
  sph([0.13, 2.00, 0.04], 0.055, SPC.skin, 'handL');
  cap([-0.22, 1.43, 0.00], [-0.52, 1.50, 0.07], 0.06, SPC.coat, 'armR');
  cap([-0.52, 1.50, 0.07], [-0.82, 1.58, 0.12], 0.052, SPC.coat, 'armR');
  sph([-0.87, 1.59, 0.13], 0.055, SPC.skin, 'handR');
  return P;
})();
const SP_HEAD = [-0.06, 1.68, 0.02];

// the spin: one turn every SP_PERIOD s, a whole number of turns in the Short, so the last frame is frame 0 again.
// A turns clockwise seen from above: th falls with time (th rising is counter-clockwise from above in this frame).
function spPeriod() { const D = (window.TL && TL.duration > 5) ? TL.duration : 29; return D / Math.max(1, Math.round(D / 1.62)); }
function spTheta(t) { return 0.35 - (Math.PI * 2 * t) / spPeriod(); }

// model point -> [screen x offset (units), height (units, up), depth toward the camera]
function spXf(p, th, el, mir) {
  const z0 = mir ? -p[2] : p[2], tt = mir ? -th : th, e = mir ? -el : el;
  const c = Math.cos(tt), s = Math.sin(tt);
  const x1 = p[0] * c + z0 * s, z1 = -p[0] * s + z0 * c;
  const ce = Math.cos(e), se = Math.sin(e);
  return [x1, p[1] * ce - z1 * se, z1 * ce + p[1] * se];
}
function spScr(o, p) { const q = spXf(p, o.th, o.el, o.mir); return [o.x + q[0] * o.s, o.y - q[1] * o.s, q[2]]; }

// o: {x, y: screen point of the standing foot's contact; s: px per metre; th; el (radians); mir; col: 0 = silhouette,
// 1 = coloured; silCol}. Returns the head's screen point and its facing (+1 = face to camera).
function spDraw(c, o) {
  const items = [];
  // (the silhouette is a prop in the shape map unless o.decal: then the sun's rays stop at him)
  for (const p of SP_PRIMS) {
    if (p.k === 'cap') {
      const a = spScr(o, p.a), b = spScr(o, p.b);
      items.push({ p, a, b, d: (a[2] + b[2]) / 2 });
    } else {
      const a = spScr(o, p.c);
      items.push({ p, a, d: a[2] });
    }
  }
  const head = spScr(o, SP_HEAD), nose = spScr(o, [-0.06, 1.68, 0.2]);
  const facing = (nose[2] - head[2]) / 0.18;
  if (!o.col) {
    // the silhouette: one flat colour, no order, no edges. Drawn as paint (no light, no rim: no depth cue at all).
    const col = o.silCol || SPC.sil;
    const fn = () => {
      c.lineCap = 'round'; c.strokeStyle = col; c.fillStyle = col;
      for (const it of items) {
        const r = it.p.r * o.s;
        if (it.p.k === 'cap') { c.lineWidth = 2 * r; c.beginPath(); c.moveTo(it.a[0], it.a[1]); c.lineTo(it.b[0], it.b[1]); c.stroke(); }
        else { c.beginPath(); c.arc(it.a[0], it.a[1], r, 0, Math.PI * 2); c.fill(); }
      }
    };
    if (o.decal || c !== ctx) paint(fn); else fn();
    return { head, facing };
  }
  // coloured: painter's order by depth, a dark outline round each part, flat colour (the light stage adds the shading)
  items.sort((u, v) => u.d - v.d);
  const ol = Math.max(2.5, o.s * 0.012);
  actor(() => {
    for (const it of items) {
      const r = it.p.r * o.s;
      if (it.p.k === 'cap') {
        c.lineCap = 'round';
        c.lineWidth = 2 * r + 2 * ol; c.strokeStyle = '#1A1030'; c.beginPath(); c.moveTo(it.a[0], it.a[1]); c.lineTo(it.b[0], it.b[1]); c.stroke();
        c.lineWidth = 2 * r; c.strokeStyle = it.p.col; c.beginPath(); c.moveTo(it.a[0], it.a[1]); c.lineTo(it.b[0], it.b[1]); c.stroke();
      } else {
        c.fillStyle = '#1A1030'; c.beginPath(); c.arc(it.a[0], it.a[1], r + ol, 0, Math.PI * 2); c.fill();
        c.fillStyle = it.p.col; c.beginPath(); c.arc(it.a[0], it.a[1], r, 0, Math.PI * 2); c.fill();
      }
      if (it.p.part === 'head') spFace(c, o, head);
      if (it.p.part === 'pack') spPackStrap(c, o, it);
    }
  });
  return { head, facing };
}
// his face: eyes and a grin on the side of the head that faces the camera (drawn right after the head sphere, so the
// hair drawn later covers it when he turns away)
function spFace(c, o, head) {
  const pts = { eL: [0.0, 1.70, 0.135], eR: [-0.12, 1.70, 0.135], m: [-0.06, 1.615, 0.135] };
  const P = {};
  for (const k in pts) P[k] = spScr(o, pts[k]);
  const fwd = spScr(o, [-0.06, 1.68, 0.3]);
  const vis = (fwd[2] - head[2]) / 0.28;      // 1 = looking straight at us
  if (vis <= 0.12) return;
  const sq = clamp((vis - 0.12) / 0.5);
  paint(() => {
    for (const k of ['eL', 'eR']) {
      const p = P[k];
      if (p[2] < head[2] + 0.02) continue;
      const op = 1 - 0.92 * clamp(o.blink || 0);   // a blink squashes the eye to a line
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(p[0], p[1], o.s * 0.026 * (0.35 + 0.65 * sq), Math.max(1, o.s * 0.032 * op), 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = SPC.pupil; c.beginPath(); c.ellipse(p[0], p[1] + o.s * 0.004 * op, o.s * 0.016 * (0.35 + 0.65 * sq), Math.max(1, o.s * 0.02 * op), 0, 0, Math.PI * 2); c.fill();
    }
    const m = P.m;
    c.strokeStyle = SPC.mouth; c.lineWidth = Math.max(2, o.s * 0.012); c.lineCap = 'round';
    c.beginPath(); c.ellipse(m[0], m[1], o.s * 0.045 * (0.3 + 0.7 * sq), o.s * 0.022, 0, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  });
}
function spPackStrap(c, o, it) {
  // a darker flap on the backpack, so its back reads as a backpack
  const a = spScr(o, [-0.06, 1.38, -0.355]), b = spScr(o, [-0.07, 1.22, -0.35]);
  if (a[2] < it.d + 0.02) return;
  c.lineCap = 'round'; c.lineWidth = o.s * 0.09; c.strokeStyle = SPC.packDk;
  c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
}

// a ring round him at height y (metres), radius R, drawn in the same projection: the far half before him (call with
// back = true before spDraw), the near half after him (back = false). Arrowheads show the reading's way round.
function spRing(c, o, y, R, col, back, k = 1, t = 0, dir = 1) {
  if (k <= 0.01) return;
  const N = 72, pts = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    pts.push(spScr({ ...o, th: 0 }, [Math.cos(a) * R * k, y, Math.sin(a) * R * k]));
  }
  const cz = spScr({ ...o, th: 0 }, [0, y, 0])[2];
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, cc] of [[o.s * 0.06, '#140A24'], [o.s * 0.035, col]]) {
    c.lineWidth = w; c.strokeStyle = cc; c.beginPath();
    let on = false;
    for (let i = 0; i < pts.length; i++) {
      const near = pts[i][2] > cz;
      if (near === !back) { if (!on) { c.moveTo(pts[i][0], pts[i][1]); on = true; } else c.lineTo(pts[i][0], pts[i][1]); }
      else on = false;
    }
    c.stroke();
  }
  // arrowheads running round the ring, on the half being drawn (dir: +1 = the way reading A turns)
  const sp = (Math.PI * 2) / spPeriod();
  for (let j = 0; j < 3; j++) {
    const a = dir * sp * t + (j * Math.PI * 2) / 3;
    const p0 = spScr({ ...o, th: 0 }, [Math.cos(a) * R * k, y, Math.sin(a) * R * k]);
    const p1 = spScr({ ...o, th: 0 }, [Math.cos(a + dir * 0.12) * R * k, y, Math.sin(a + dir * 0.12) * R * k]);
    if ((p0[2] > cz) !== !back) continue;
    const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), L = o.s * 0.11;
    c.fillStyle = col; c.strokeStyle = '#140A24'; c.lineWidth = o.s * 0.018;
    c.beginPath(); c.moveTo(p1[0] + Math.cos(ang) * L * 0.6, p1[1] + Math.sin(ang) * L * 0.6);
    c.lineTo(p1[0] + Math.cos(ang + 2.4) * L, p1[1] + Math.sin(ang + 2.4) * L);
    c.lineTo(p1[0] + Math.cos(ang - 2.4) * L, p1[1] + Math.sin(ang - 2.4) * L); c.closePath(); c.stroke(); c.fill();
  }
  c.restore();
}

// a round arrow icon (screen space): dir +1 = clockwise (reading A), -1 = counter-clockwise (reading B)
function spSpinIcon(x, y, r, dir, col, k, t) {
  if (k <= 0.01) return;
  const rot = dir * t * 2.2;
  for (const [cc, w, cl, sc] of [[ctx, 0.34, '#140A24', 1], [ctx, 0.2, col, 1], [gctx, 0.3, col, 0.5]]) {
    cc.save(); cc.translate(x, y); cc.scale(k, k); cc.rotate(rot);
    cc.lineCap = 'round'; cc.lineWidth = r * w; cc.strokeStyle = cl;
    const a0 = dir > 0 ? -2.7 : -0.45, a1 = dir > 0 ? 0.45 : 2.7;
    cc.beginPath(); cc.arc(0, 0, r, Math.min(a0, a1), Math.max(a0, a1)); cc.stroke();
    const ae = dir > 0 ? a1 : a0, hx = Math.cos(ae) * r, hy = Math.sin(ae) * r, tg = ae + dir * Math.PI / 2;
    cc.fillStyle = cl; cc.beginPath();
    cc.moveTo(hx + Math.cos(tg) * r * 0.42, hy + Math.sin(tg) * r * 0.42);
    cc.lineTo(hx + Math.cos(ae) * r * 0.36, hy + Math.sin(ae) * r * 0.36);
    cc.lineTo(hx - Math.cos(ae) * r * 0.36, hy - Math.sin(ae) * r * 0.36); cc.closePath(); cc.fill();
    cc.restore();
  }
}
