// rs_cast.js: Bring Your Phone CLOSER. Does It SPIN? (22 Dec 2026): who is in it. Loaded after rs_world.js, before scenes.js.
// - `rsWinHero`: the hiker behind the round window: his nose pressed flat on the pane (`press`), the top of his head as a lid
//   with brain cells in it (`lid`, `cells`), a bottle of GLUE held up to the glass (`glue`);
// - `rsMk`: a snow monkey (a macaque) in a bobble hat: fluffy fur, a pink face, moods calm, greedy, strain, shock, deadpan,
//   dizzy, awe, squash; arms and feet to targets; the hat lifts (`hat`) and `under` draws what is beneath it;
// - `rsCell`: a brain cell with one big eye, a tuft of branches, a cardboard tube (`tube`), arms that point (`point`);
//   `fur: true` = the monkey's own;
// - `rsPeep`: the round picture a cell sees down its tube; `rsArrow`: a thick arrow round a circle; `rsWatch`: a stopwatch.
'use strict';

const MKC = {
  fur: '#E2CBA6', furSh: '#BE9F76', belly: '#F6EAD2', skin: '#F4776B', skinHi: '#FFA698', skinDk: '#CB4F4A', nose: '#7C2A2C', mouth: '#6A1524', tongue: '#FF8E9A',
  hat: '#17AFA8', hatD: '#0E7F7B', band: '#FFF6E8', bandSh: '#E3D3BC', dark: '#1C1420',
};
function rsFurPath(c, x, y, rx, ry, n, amp, ph = 0) {  // an oval with pointed tufts all round
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 + ph, m = ((i - 0.5) / n) * Math.PI * 2 + ph + 0.05, q = 1 + amp * (0.8 + 0.4 * hash(i % n + 3));
    if (!i) { c.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * ry); continue; }
    c.quadraticCurveTo(x + Math.cos(m - 0.09) * rx * (1 + amp * 0.35), y + Math.sin(m - 0.09) * ry * (1 + amp * 0.35), x + Math.cos(m) * rx * q, y + Math.sin(m) * ry * q);
    c.quadraticCurveTo(x + Math.cos(a - 0.05) * rx * (1 + amp * 0.1), y + Math.sin(a - 0.05) * ry * (1 + amp * 0.1), x + Math.cos(a) * rx, y + Math.sin(a) * ry);
  }
  c.closePath();
}
const rsFur = (c, x, y, rx, ry, n, amp, col, ph) => { rsFurPath(c, x, y, rx, ry, n, amp, ph); c.fillStyle = col; c.fill(); };
function rsSpiral(c, x, y, r, rot, w, col) { c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, a = rot + u * 1.8 * Math.PI * 2; c.lineTo(x + Math.cos(a) * r * u, y + Math.sin(a) * r * u); } c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); }

// ---------------------------------------------------------------- the monkey (origin: between its feet; about 340 tall with the hat)
function rsMkArm(c, sd, A) {
  const s0 = [sd * 60, -146], h = A.to, mx = (s0[0] + h[0]) / 2 + sd * (A.el === undefined ? 26 : A.el), my = (s0[1] + h[1]) / 2 + (A.ey === undefined ? 20 : A.ey);
  c.lineCap = 'round';
  for (const [w, col] of [[46, MKC.furSh], [40, MKC.fur]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(s0[0], s0[1]); c.quadraticCurveTo(mx, my, h[0], h[1]); c.stroke(); }
  const L = Math.hypot(h[0] - mx, h[1] - my) || 1, d = [(h[0] - mx) / L, (h[1] - my) / L], ang = A.ang === undefined ? Math.atan2(d[1], d[0]) : A.ang;
  c.save(); c.translate(h[0] + d[0] * 10, h[1] + d[1] * 10); c.rotate(ang);
  if (A.hand === 'flat') { for (const q of [-0.75, -0.28, 0.2, 0.66]) line(c, 6, q * 12, 14 + Math.cos(q) * 30, Math.sin(q) * 36, 12, MKC.skin); line(c, -2, -10 * sd, 4, -30 * sd, 12, MKC.skin); }
  else if (A.hand === 'point') line(c, 8, -4, 48, -4, 12, MKC.skin);
  circle(c, 4, 0, 20, MKC.skin);
  paint(() => { if (A.hand === 'flat') circle(c, 6, 0, 11, MKC.skinHi); else for (const q of [-11, -3, 5, 13]) line(c, 14, q, 22, q, 6, MKC.skinDk); });
  c.restore();
}
function rsMkFoot(c, sd, to) {
  if (!to) { ellipse(c, sd * 44, -8, 32, 17, MKC.skin); paint(() => { for (const q of [-12, 0, 12]) line(c, sd * 44 + q, 0, sd * 44 + q, 6, 4, MKC.skinDk); }); return; }
  const a = [sd * 34, -46], kx = (a[0] + to[0]) / 2 + (to[2] || 0), ky = (a[1] + to[1]) / 2 - 26;
  for (const [w, col] of [[50, MKC.furSh], [44, MKC.fur]]) { c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(kx, ky, to[0], to[1]); c.stroke(); }
  c.save(); c.translate(to[0], to[1]); c.rotate(to[3] || 0); ellipse(c, 0, 0, 16, 32, MKC.skin); c.restore();
}
function rsMkMouth(c, mood, o, t) {
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = MKC.mouth; c.lineWidth = 5;
  if (mood === 'strain') { rrect(c, -30, 34, 60, 26, 11); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 4.5; c.stroke(); line(c, -28, 47, 28, 47, 3.2, MKC.mouth); for (const q of [-14, 0, 14]) line(c, q, 36, q, 58, 2.6, MKC.mouth); }
  else if (mood === 'greedy') { c.beginPath(); c.moveTo(-32, 34); c.quadraticCurveTo(0, 46, 32, 34); c.quadraticCurveTo(18, 70, 0, 70); c.quadraticCurveTo(-18, 70, -32, 34); c.closePath(); c.fillStyle = MKC.mouth; c.fill(); c.save(); c.clip(); c.fillStyle = '#FFFFFF'; c.fillRect(-32, 32, 64, 12); ellipse(c, 6, 66, 17, 11, MKC.tongue); c.restore(); }
  else if (mood === 'shock') { ellipse(c, 0, 50, 17, 20, MKC.mouth); ellipse(c, 0, 60, 11, 8, MKC.tongue); }
  else if (mood === 'awe' || mood === 'hypno') { ellipse(c, 0, 46, 12, 13, MKC.mouth); ellipse(c, 0, 52, 8, 5, MKC.tongue); }
  else if (mood === 'dizzy') { c.beginPath(); c.moveTo(-28, 46); c.bezierCurveTo(-18, 34, -10, 60, 0, 46); c.bezierCurveTo(10, 34, 18, 60, 28, 46); c.stroke(); ellipse(c, 17, 58, 9, 11, MKC.tongue); }
  else if (mood === 'deadpan') { c.beginPath(); c.moveTo(-24, 46); c.lineTo(24, 46); c.stroke(); }
  else if (mood === 'squash') { c.beginPath(); c.ellipse(4, 54, 36, 15, 0.08, 0, 7); c.fillStyle = MKC.mouth; c.fill(); c.save(); c.clip(); rsRR(c, -34, 38, 76, 13, 3, '#FFFFFF'); ellipse(c, 14, 64, 24, 10, MKC.tongue); c.restore(); }
  else { c.beginPath(); c.moveTo(-22, 42); c.quadraticCurveTo(0, 56, 22, 42); c.stroke(); }
}
// the head alone, middle of the face at (0, 0); o as in rsMk
function rsMkHead(c, o = {}) {
  const t = o.t || 0, mood = o.mood || 'calm', lk = o.look || [0, 0];
  for (const sd of [-1, 1]) { ellipse(c, sd * 108, 6, 23, 27, MKC.skinDk); ellipse(c, sd * 110, 6, 18, 22, MKC.skin); }
  rsFur(c, 0, -2, 108, 96, 22, 0.13, MKC.furSh); paint(() => rsFur(c, 0, -5, 103, 91, 22, 0.12, MKC.fur));
  c.beginPath(); c.moveTo(0, -42); c.bezierCurveTo(-20, -70, -80, -62, -74, -12); c.bezierCurveTo(-72, 16, -56, 28, -50, 46); c.bezierCurveTo(-40, 80, 40, 80, 50, 46); c.bezierCurveTo(56, 28, 72, 16, 74, -12); c.bezierCurveTo(80, -62, 20, -70, 0, -42); c.closePath(); c.fillStyle = MKC.skin; c.fill();
  paint(() => {
    ellipse(c, 0, 40, 47, 33, MKC.skinHi);
    const shut = mood === 'strain' || (o.blink || 0) > 0.6;
    for (const sd of [-1, 1]) {
      const ex = sd * 33, ey = -9;
      if (mood === 'dizzy') { circle(c, ex, ey, 23, '#FFFFFF'); rsSpiral(c, ex, ey, 20, -t * 9 * sd, 4.6, MKC.dark); continue; }
      if (mood === 'hypno') { circle(c, ex, ey, 25, '#FFFFFF'); rsSpiral(c, ex, ey, 21, t * 8 * sd, 4.8, '#4A2FB8'); continue; }
      if (shut) { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 6.5; c.strokeStyle = MKC.dark; c.beginPath(); if (mood === 'strain') { c.moveTo(ex - sd * 13, ey - 11); c.lineTo(ex + sd * -0 - sd * -8, ey); c.lineTo(ex - sd * 13, ey + 11); } else { c.moveTo(ex - 14, ey); c.quadraticCurveTo(ex, ey + 12, ex + 14, ey); } c.stroke(); continue; }
      const big = mood === 'shock' ? 1.32 : mood === 'awe' ? 1.36 : mood === 'greedy' ? 1.12 : 1.05, pr = (mood === 'shock' ? 5 : mood === 'awe' ? 13 : 9.5);
      ellipse(c, ex, ey, 16.5 * big, 17.5 * big, '#FFFFFF');
      const px = ex + clamp(lk[0], -1, 1) * 7 + (o.cross ? -sd * 8 * o.cross : 0), py = ey + clamp(lk[1], -1, 1) * 7;
      circle(c, px, py, pr, MKC.dark); circle(c, px - 3, py - 4, pr * 0.33, '#FFFFFF');
      const lid = mood === 'deadpan' ? 0.46 : mood === 'greedy' ? 0.16 : (o.lid || 0);
      if (lid > 0) { c.save(); c.beginPath(); c.ellipse(ex, ey, 17.5 * big, 18.5 * big, 0, 0, 7); c.clip(); c.fillStyle = MKC.skinDk; c.fillRect(ex - 26, ey - 26, 52, 26 - 18.5 * big + 37 * big * lid + 0.01); c.restore(); }
    }
    const by = -38 + (mood === 'shock' || mood === 'awe' ? -9 : 0) + (mood === 'strain' ? 7 : 0), bt = mood === 'strain' || mood === 'greedy' ? 7 : mood === 'dizzy' ? -7 : 0;
    for (const sd of [-1, 1]) line(c, sd * 13, by + bt, sd * 54, by - bt * 0.5 + 2, 8.5, MKC.skinDk);
    if (o.press) ellipse(c, 0, 24, 25 * o.press, 13 * o.press, '#FFCFC4');
    for (const sd of [-1, 1]) ellipse(c, sd * 8, 18, 4.6, 6, MKC.nose, sd * 0.3);
    rsMkMouth(c, mood, o, t);
  });
}
function rsMkHat(c, t, o = {}) {                       // sits on the head: call it in the head's own space
  c.save(); c.translate(0, -(o.hat || 0)); c.rotate(o.hatRot || 0);
  c.beginPath(); c.moveTo(-84, -62); c.quadraticCurveTo(-82, -152, 0, -158); c.quadraticCurveTo(82, -152, 84, -62); c.closePath(); c.fillStyle = MKC.hat; c.fill();
  paint(() => { for (const x of [-52, -26, 0, 26, 52]) { c.beginPath(); c.moveTo(x, -72); c.quadraticCurveTo(x * 0.92, -122, x * 0.5, -152); c.lineWidth = 5; c.strokeStyle = MKC.hatD; c.stroke(); } });
  rsRR(c, -96, -84, 192, 40, 19, MKC.band); paint(() => { for (let x = -80; x <= 80; x += 16) line(c, x, -76, x, -52, 3.4, MKC.bandSh); });
  rsFur(c, 0, -172, 27, 25, 12, 0.16, MKC.band);
  c.restore();
}
function rsMk(c, o = {}) {
  const t = o.t || 0;
  if (o.footL !== false) rsMkFoot(c, -1, o.footL); if (o.footR !== false) rsMkFoot(c, 1, o.footR);
  rsFur(c, 0, -96, 92, 104, 20, 0.10, MKC.furSh); paint(() => { rsFur(c, 0, -98, 87, 99, 20, 0.09, MKC.fur); rsFur(c, 0, -80, 52, 66, 14, 0.07, MKC.belly); });
  if (!o.armsTop) { rsMkArm(c, -1, o.armL || { to: [-74, -46] }); rsMkArm(c, 1, o.armR || { to: [74, -46] }); }
  c.save(); c.translate(o.headDX || 0, -236 + (o.headDY || 0)); c.rotate(o.headRot || 0);
  rsMkHead(c, o); if (o.under) o.under(c); if (o.hatOff !== true) rsMkHat(c, t, o);
  c.restore();
  if (o.armsTop) { rsMkArm(c, -1, o.armL || { to: [-74, -46] }); rsMkArm(c, 1, o.armR || { to: [74, -46] }); }
}
function rsMkAt(x, y, s, rot, o) { actor(() => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rsMk(ctx, o); ctx.restore(); }); }
// a world point in the monkey's own units (its origin at x, y, scale s, turned by rot)
function rsInv(x, y, s, rot, p) { const dx = (p[0] - x) / s, dy = (p[1] - y) / s, a = Math.cos(-rot), b = Math.sin(-rot); return [dx * a - dy * b, dx * b + dy * a]; }

// ---------------------------------------------------------------- a brain cell (origin: the middle of its body, 40 units in radius)
const RCELL = { b: '#FF5A9C', d: '#C92A74', h: '#FFA9CD', iris: '#6B3BE0' }, RCELLF = { b: '#C98D55', d: '#8D5C33', h: '#EBC08F', iris: '#4A2B16' };
function rsCell(c, x, y, s, t, o = {}) {
  if (s <= 0.02) return;
  const P = o.fur ? RCELLF : RCELL, ph = o.ph || 0, w = t * loopW(5) + ph, lk = o.look || [0, 0], mood = o.mood || 'calm', ey = -5;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s * (o.sx || 1), s * (o.sy || 1));
  if (o.feet !== false) for (const sd of [-1, 1]) { line(c, sd * 15, 30, sd * 17, 47, 11, P.d); ellipse(c, sd * 20, 50, 13, 7.5, P.d); }
  for (let i = -2; i <= 2; i++) {                      // its branches: each forks, as a nerve cell's do (no knobs: those read as a virus)
    const a = -Math.PI / 2 + i * 0.52 + 0.06 * Math.sin(w + i), L = i % 2 ? 53 : 58, m = [Math.cos(a) * L, Math.sin(a) * L];
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = P.d; c.lineWidth = 12; c.beginPath(); c.moveTo(Math.cos(a) * 28, Math.sin(a) * 28); c.lineTo(m[0], m[1]); c.stroke();
    c.lineWidth = 7.5; for (const q of [-0.62, 0.42]) { c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(m[0] + Math.cos(a + q) * 19, m[1] + Math.sin(a + q) * 19); c.stroke(); }
  }
  const arm = (sd, A) => {
    const a0 = [sd * 32, 10], to = A.to, mx = (a0[0] + to[0]) / 2 + (A.bend || 0), my = (a0[1] + to[1]) / 2 + 10;
    c.lineCap = 'round'; c.strokeStyle = P.d; c.lineWidth = 11; c.beginPath(); c.moveTo(a0[0], a0[1]); c.quadraticCurveTo(mx, my, to[0], to[1]); c.stroke();
    if (A.point !== undefined) line(c, to[0], to[1], to[0] + Math.cos(A.point) * 27, to[1] + Math.sin(A.point) * 27, 10, P.h);
    circle(c, to[0], to[1], 11.5, P.h);
  };
  circle(c, 0, 0, 40, P.b);
  paint(() => { ellipse(c, -15, -22, 12, 7, P.h, -0.6); ellipse(c, 0, 27, 18, 7, rgba(P.d, 0.25)); });
  if (o.armL && !o.armL.front) arm(-1, o.armL); if (o.armR && !o.armR.front) arm(1, o.armR);
  paint(() => {
    const sh = o.lid || 0, R = mood === 'shock' || mood === 'shout' ? 25 : 22;
    circle(c, 0, ey, R + 2.4, P.d); circle(c, 0, ey, R, '#FFFFFF');
    const px = clamp(lk[0], -1, 1) * 9, py = ey + clamp(lk[1], -1, 1) * 9; circle(c, px, py, 12, P.iris); circle(c, px, py, 7, '#140E22'); circle(c, px - 4, py - 5, 3.6, '#FFFFFF');
    if (sh > 0) { c.save(); c.beginPath(); c.arc(0, ey, R + 1, 0, 7); c.clip(); c.fillStyle = P.b; c.fillRect(-R - 2, ey - R - 2, 2 * R + 4, (2 * R + 4) * sh); line(c, -R, ey - R - 2 + (2 * R + 4) * sh, R, ey - R - 2 + (2 * R + 4) * sh, 4, P.d); c.restore(); }
    c.lineCap = 'round'; c.strokeStyle = '#6A1038'; c.lineWidth = 4;
    const my = 28;
    if (mood === 'shout') { ellipse(c, 0, my + 2, 11, 9.5, '#6A1038'); ellipse(c, 0, my + 7, 7, 4, '#FF9FB6'); }
    else if (mood === 'yawn') { ellipse(c, 0, my + 1, 8, 9, '#6A1038'); }
    else if (mood === 'flat') { c.beginPath(); c.moveTo(-8, my); c.lineTo(8, my); c.stroke(); }
    else if (mood === 'pant') { ellipse(c, 0, my, 9, 6, '#6A1038'); ellipse(c, 2, my + 6, 6, 8, '#FF9FB6'); }
    else { c.beginPath(); c.moveTo(-9, my - 2); c.quadraticCurveTo(0, my + 8, 9, my - 2); c.stroke(); }
  });
  if (o.tube) {                                        // a brass spyglass on the eye, three pulls long
    const { a, L } = o.tube, W0 = [25, 31, 38];
    c.save(); c.translate(Math.cos(a) * 5, ey + Math.sin(a) * 5); c.rotate(a);
    for (let i = 0; i < 3; i++) { const x0 = (L * i) / 3 - (i ? 3 : 0), x1 = (L * (i + 1)) / 3, w = W0[i]; rrect(c, x0, -w / 2, Math.max(2, x1 - x0), w, 4); c.fillStyle = ['#E9A72C', '#F6BE45', '#E9A72C'][i]; c.fill(); paint(() => { c.fillStyle = 'rgba(255,246,200,0.75)'; c.fillRect(x0 + 3, -w * 0.33, Math.max(1, x1 - x0 - 6), w * 0.15); rsRR(c, x1 - 6, -w / 2 - 2, 6, w + 4, 3, i === 2 ? '#8A4F12' : '#C98A1C'); }); }
    ellipse(c, L + 1, 0, 6, 21, '#8A4F12'); paint(() => { ellipse(c, L + 2, 0, 4, 16, '#BDE9FF'); });
    rsRR(c, -7, -20, 12, 40, 6, '#8A4F12'); c.restore();
  }
  if (o.armL && o.armL.front) arm(-1, o.armL); if (o.armR && o.armR.front) arm(1, o.armR);
  c.restore();
}

// ---------------------------------------------------------------- the hiker at his window
function rsBrain(c, u, y0) {                           // two pink halves and their folds, u = how far it has come up, y0 = its foot (head units)
  const H0 = 50 * u; if (u < 0.03) return;
  c.beginPath(); c.moveTo(-52, y0); c.bezierCurveTo(-64, y0 - H0 * 0.62, -40, y0 - H0 * 1.06, -14, y0 - H0 * 0.98); c.bezierCurveTo(-7, y0 - H0 * 1.10, 7, y0 - H0 * 1.10, 14, y0 - H0 * 0.98); c.bezierCurveTo(40, y0 - H0 * 1.06, 64, y0 - H0 * 0.62, 52, y0); c.closePath(); c.fillStyle = '#FFB3C7'; c.fill();
  paint(() => {
    c.lineWidth = 3.6; c.lineCap = 'round'; c.strokeStyle = '#E8759A'; const p = (x, v) => [x, y0 - H0 * v];
    for (const [a, m, b] of [[[-46, 0.34], [-36, 0.62], [-22, 0.40]], [[-40, 0.72], [-26, 0.92], [-10, 0.66]], [[-26, 0.20], [-14, 0.42], [-7, 0.16]]]) for (const sd of [1, -1]) { c.beginPath(); c.moveTo(...p(sd * a[0], a[1])); c.quadraticCurveTo(...p(sd * m[0], m[1]), ...p(sd * b[0], b[1])); c.stroke(); }
    line(c, 0, y0 - H0 * 0.98, 0, y0, 3.6, '#E8759A'); ellipse(c, -30, y0 - H0 * 0.86, 9, 3.4, 'rgba(255,255,255,0.65)', -0.35);
  });
}
function rsTag(x, y, txt, k, size = 46) {              // a name on a dark pill (screen space)
  if (k <= 0.02) return;
  paint(() => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(txt).width; rsRR(ctx, -w / 2 - 30, -size * 0.78, w + 60, size * 1.56, size * 0.78, 'rgba(16,10,34,0.90)'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(txt, 0, size * 0.05); ctx.restore(); });
}
function rsHeadSpace(c, r, st, fn) {
  c.save(); c.translate(st.x + (r.head[0] + (st.headDX || 0)) * st.s, st.y + (r.head[1] + (st.headDY || 0)) * st.s);
  c.rotate(r.lean + (st.headRot || 0)); c.scale(st.s, st.s); fn(c); c.restore();
}
function rsNose(c, k) {                                // head units: his nose flat on the pane: a plain pale patch, like the ones on his palms
  paint(() => { ellipse(c, 0, 16.5, 8 + 6 * k, 6 + 4 * k, '#FFD3BB'); ellipse(c, 0, 16.5, 6 + 4.6 * k, 4.4 + 2.8 * k, '#FFEEE4'); });
}
function rsPalms(c, t, o = {}) {                       // both hands flat on the pane, either side of his chin (world units)
  for (const sd of [-1, 1]) {
    const x = RS.C[0] + sd * 146, y = RS.C[1] + 112 + (o.dy || 0) + 3 * Math.sin(t * loopW(5.2) + sd);
    c.save(); c.translate(x, y); c.rotate(-Math.PI / 2 + sd * 0.30); c.scale(1.62, 1.62);
    line(c, -34, 0, -8, 0, 34, PAL.coat);
    for (const q of [-0.75, -0.28, 0.2, 0.66]) line(c, 6, q * 12, 15 + Math.cos(q) * 30, Math.sin(q) * 36, 12.5, PAL.skin);
    line(c, 0, -10 * sd, 6, -31 * sd, 12.5, PAL.skin); circle(c, 4, 0, 20, PAL.skin);
    paint(() => { ellipse(c, 6, 0, 13, 14, '#FFE9DC'); for (const q of [-0.75, -0.28, 0.2, 0.66]) circle(c, 15 + Math.cos(q) * 29, Math.sin(q) * 35, 4.6, '#FFE9DC'); });
    c.restore();
  }
}
function rsGlue(c, x, y, s, rot) {                     // a white bottle with an orange cap, GLUE on it
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rsRR(c, -13, -158, 26, 40, 9, '#FF7A1F'); rsRR(c, -25, -126, 50, 24, 7, '#E35F0A');
  c.beginPath(); c.moveTo(-28, -104); c.quadraticCurveTo(-66, -92, -66, -56); c.lineTo(-66, 74); c.quadraticCurveTo(-66, 90, -50, 90); c.lineTo(50, 90); c.quadraticCurveTo(66, 90, 66, 74); c.lineTo(66, -56); c.quadraticCurveTo(66, -92, 28, -104); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  paint(() => { rsRR(c, -66, -38, 132, 78, 0, '#1D6FE0'); c.font = '900 45px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText('GLUE', 0, 3); });
  c.restore();
}
// o: {s, dx, dy, face, press, rot, lid: 0..1, cells: fn(c) in head units, over: fn(c) in world units, pal}. His nose lands on RS.C at dx = dy = 0
function rsWinHero(cam, t, o = {}) {
  const s = o.s || 2.62, hx = RS.C[0] + (o.dx || 0), hy = RS.C[1] - 16 * s + (o.dy || 0);
  const st = { x: hx, y: hy + 470 * s, s, noLegs: true, noArms: true, pose: POSES.stand, face: o.face || FACES.calm, headRot: o.rot || 0 };
  charLayer(cam, st, t, { pal: o.pal || PAL, post: (lc, r) => {
    rsHeadSpace(lc, r, st, (c) => {
      if (o.press) rsNose(c, o.press);
      if (o.lid > 0) {                                 // the top of his head comes off like a lid
        c.clearRect(-96, -130, 192, 98);
        ellipse(c, 0, -32, 62, 15, PAL.hair); ellipse(c, 0, -32, 54, 11, '#FFD56A');
        if (o.cells) o.cells(c);
        rsBrain(c, clamp(o.lid * 1.1), -27);
        c.beginPath(); c.moveTo(-63, -33); c.quadraticCurveTo(0, -9, 63, -33); c.lineTo(66, 6); c.quadraticCurveTo(60, -20, 32, -31); c.quadraticCurveTo(2, -21, -20, -33); c.quadraticCurveTo(-52, -24, -66, 8); c.closePath(); c.fillStyle = PAL.hair; c.fill();
        c.save(); c.translate(60, -36); c.rotate(1.05 * o.lid); c.translate(-60 + 5 * o.lid, 36 - 16 * o.lid);
        ellipse(c, 0, -34, 62, 13, '#E9A17E');
        c.beginPath(); c.moveTo(-64, -34); c.quadraticCurveTo(-68, -60, -30, -71); c.quadraticCurveTo(12, -89, 48, -65); c.quadraticCurveTo(70, -52, 64, -34); c.quadraticCurveTo(0, -18, -64, -34); c.closePath(); c.fillStyle = PAL.hair; c.fill();
        line(c, -26, -58, 6, -68, 5, PAL.hairHi); c.restore();
      }
      if (o.head) o.head(c);
    });
    if (o.press && o.palms !== false) rsPalms(lc, t);
    if (o.over) o.over(lc);
  } });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  applyCam(cam);
}
function rsHand(c, x, y, ang, s = 1) {                 // his hand round something (the bottle): fingers across the front
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  for (const q of [-27, -9, 9, 27]) line(c, -44, q, 26, q - 3, 18, PAL.skin);
  paint(() => { for (const q of [-18, 0, 18]) line(c, -36, q, 22, q - 3, 2.6, PAL.skinSh); });
  c.restore();
}

// ---------------------------------------------------------------- what a cell sees down its tube: one leaning cookie, its ends out of sight
// (x, y, R) on screen; u: how far the wreath has come closer, 0..1. The cookie at the top of the outer ring: "closer" is straight
// up, and the cookie leans 36 degrees; through the hole that is the same as a slide to the left.
function rsPeep(x, y, R, u, o = {}) {
  const c = ctx, z = R / 300, lean = o.lean === undefined ? RS.tilt : o.lean, k = 1 + 0.10 * u, up = 470 * u;
  screenSpace();
  circle(c, x, y, R + 30 * z, '#5A3310'); circle(c, x, y, R + 22 * z, '#F0BE5C'); circle(c, x, y, R + 6 * z, '#8A5520'); circle(c, x, y, R, '#1B0E12');
  paint(() => {
    c.save(); c.beginPath(); c.arc(x, y, R - 4 * z, 0, 7); c.clip();
    c.fillStyle = RSC.fir; c.fillRect(x - R, y - R, 2 * R, 2 * R);
    c.translate(x, y); c.scale(z * k, z * k); c.translate(0, 235 - up);
    const r = mulberry32(23), S = 16;                  // needles, as on the wreath, seen close
    for (let i = 0; i < 900; i++) { const a = r() * 6.2832, L = 60 + r() * 70, px = (r() - 0.5) * 1500, py = (r() - 0.5) * 1900; line(c, px - Math.cos(a) * L / 2, py - Math.sin(a) * L / 2, px + Math.cos(a) * L / 2, py + Math.sin(a) * L / 2, S, RSC.firs[Math.floor(r() * 5)]); }
    c.rotate(-Math.PI / 2 + lean); rsCookie(c, 2600, 300, 74);
    for (const q of [-760, -420, -90, 260, 610]) { circle(c, q, -18 + 40 * hash(q), 11, RSC.bodyD); circle(c, q + 150, 46 - 60 * hash(q + 1), 8, RSC.bodyD); }
    c.restore();
    const g = c.createRadialGradient(x, y, R * 0.72, x, y, R); g.addColorStop(0, 'rgba(20,6,10,0)'); g.addColorStop(1, 'rgba(20,6,10,0.62)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R - 3 * z, 0, 7); c.fill();
    c.beginPath(); c.arc(x, y, R - 26 * z, Math.PI * 1.1, Math.PI * 1.42); c.lineWidth = 11 * z; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.45)'; c.stroke();
  });
}
// a thick arrow along a circle (current transform): from angle a0, `sweep` rad (its sign is the way it turns)
function rsArrow(c, x, y, R, a0, sweep, w, col) {
  if (Math.abs(sweep) < 0.05) return;
  const sg = Math.sign(sweep), a1 = a0 + sweep, hd = w * 1.9 / R, b = a1 - sg * hd * 0.7;
  const body = (ww, cc, hh) => {
    c.beginPath(); c.arc(x, y, R, a0, b, sg < 0); c.lineWidth = ww; c.lineCap = 'round'; c.strokeStyle = cc; c.stroke();
    const p = (r, a) => [x + Math.cos(a) * r, y + Math.sin(a) * r]; c.beginPath(); for (const [i, q] of [p(R - hh, b), p(R + hh, b), p(R, a1 + sg * hd * 0.75)].entries()) (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = cc; c.fill(); if (ww > w) { c.lineJoin = 'round'; c.lineWidth = ww - w; c.strokeStyle = cc; c.stroke(); }
  };
  body(w + 14, '#1A0E22', w * 1.25); body(w, col, w * 1.25);
}
function rsWatch(c, x, y, s, k, txt) {                 // a stopwatch; k = how far its hand has gone (turns)
  c.save(); c.translate(x, y); c.scale(s, s);
  rsRR(c, -13, -98, 26, 26, 6, '#8A90A8'); circle(c, 0, 0, 78, '#4B5170'); circle(c, 0, 0, 70, '#F7F8FF');
  paint(() => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(c, Math.cos(a) * 56, Math.sin(a) * 56, Math.cos(a) * 64, Math.sin(a) * 64, 5, '#2B2F4A'); } const a = -Math.PI / 2 + k * Math.PI * 2; line(c, 0, 0, Math.cos(a) * 48, Math.sin(a) * 48, 8, '#EE3B4C'); circle(c, 0, 0, 9, '#2B2F4A'); });
  c.restore();
}
