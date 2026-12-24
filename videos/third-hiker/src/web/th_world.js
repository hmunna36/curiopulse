// th_world.js: Can You See the THIRD Hiker? 👀 (25 Dec 2026). Loaded after sv_cast.js / sv_world.js, before scenes.js.
// What is new here (borrow it):
// - THE TEST: a cross-eyed STEREO PAIR. Two 400 px pictures 440 px apart (`TH.L`, `TH.R`), drawn every frame into their own
//   canvases (`thPanels(t)`), each layer shifted by half its disparity: the LEFT picture is the RIGHT eye's view (a near
//   thing moves left), the right picture the left eye's (it moves right). Sky -6 px, far peaks -4, near peaks -2, the snow
//   field sheared from 0 at the horizon to +14 at the bottom (things standing on it take the disparity of their feet), the
//   snowman +5, the little hiker +10, snow -5..+24, a branch +22. Crossed (or with a fingertip half way), the middle of the
//   three pictures is 3D. `thCard(t, o)` lays the card on the finished frame (main.js post.overlay): no light, no drift, no
//   punch-in ever moves it, so the eyes can lock on; two dots above the pictures are the classic aim (three dots = fused).
// - the praying mantis (`thMantis`): lime, two big eyes with pseudopupils, little brows, folded raptorial forelegs; moods,
//   crossed eyes, a raised claw, a strike, tiny blue and green glasses. `thPerch` = it on its twig under the card.
// - `thCinema` (a 3D cinema: red/cyan screen, seats, popcorn), `thLab` (the bug cinema: a monitor, a perch, a desk lamp,
//   flasks), `thBubble` (a thought bubble: the two pictures slide together, glue, then pop up in depth layers),
//   `thCones` (what each eye sees: a cone from each eye to the opposite picture), `thAnaglyph` / `thBugGlasses`.
'use strict';

const TH = {
  card: [100, 452, 980, 892],                 // the card on the screen: x0, y0, x1, y1
  P: 400, L: [120, 472], R: [560, 472],       // the pictures: size and top-left corners (centres 440 px apart)
  hz: 236, dG: 14,                            // the horizon in the picture, and the snow field's disparity at its bottom edge
  perch: [186, 1032, 0.9],                    // the mantis on its twig under the card: x, y (its waist), scale
  cv: null, cx: null, back: null, front: null, layers: null, frame: -1,
};
const TH_COL = {
  body: '#86D23A', bodyLt: '#C8F46E', bodySh: '#4C9622', bodyDk: '#2F6A14', eye: '#EAFF92', eyeRim: '#5FA42A', pupil: '#1B2610',
  wing: '#B6EC6A', wingLn: '#6DB436', twig: '#8A5530', twigDk: '#5E361C', leaf: '#3FB45A',
  card: '#FFFDF6', cardLn: '#E6DCCB', ink: '#24204A', cyan: '#2EE6FF', red: '#FF3B5C', orange: '#FFA13A',
};
const thDG = (y) => (y <= TH.hz ? 0 : (TH.dG * (y - TH.hz)) / (TH.P - TH.hz));      // the snow field's disparity at picture y

// ---------------------------------------------------------------- the picture: one eye's view, in layers
function thSky(c, e) {
  const g = c.createLinearGradient(0, 0, 0, TH.hz + 4);
  g.addColorStop(0, '#3626B4'); g.addColorStop(0.36, '#7A44E2'); g.addColorStop(0.72, '#FF78B2'); g.addColorStop(1, '#FFCB8C');
  c.fillStyle = g; c.fillRect(-20, -20, TH.P + 40, TH.hz + 30);
  c.save(); c.translate((e * -6) / 2, 0);
  const r = mulberry32(17);
  for (let i = 0; i < 22; i++) { const x = r() * 420 - 10, y = 8 + r() * 120, s = 1.2 + r() * 1.8; circle(c, x, y, s, `rgba(255,255,255,${0.55 + 0.4 * r()})`); }
  c.restore();
  c.save(); c.translate((e * -5) / 2, 0);
  softDot(c, 292, TH.hz - 14, 120, '#FFE28A', 0.55); circle(c, 292, TH.hz - 10, 30, '#FFF4BE');
  c.restore();
}
function thPeaks(c, e, d, list, col) {
  c.save(); c.translate((e * d) / 2, 0);
  for (const [x, w, h] of list) {
    const b = TH.hz + 6, tx = x, ty = b - h;
    svPoly(c, [[x - w / 2, b], [tx, ty], [x + w / 2, b]], col[0]);
    svPoly(c, [[tx, ty], [x + w / 2, b], [tx + w * 0.06, b]], col[1]);
    svPoly(c, [[tx, ty], [tx + w * 0.17, ty + h * 0.30], [tx + w * 0.07, ty + h * 0.24], [tx, ty + h * 0.34], [tx - w * 0.08, ty + h * 0.25], [tx - w * 0.16, ty + h * 0.31]], col[2]);
  }
  c.restore();
}
function thGround(c, e) {                       // the snow field, sheared: 0 px at the horizon, dG at the bottom edge
  const k = (e * TH.dG / 2) / (TH.P - TH.hz);
  c.save(); c.transform(1, 0, k, 1, -k * TH.hz, 0);
  const g = c.createLinearGradient(0, TH.hz, 0, TH.P);
  g.addColorStop(0, '#FFE6F2'); g.addColorStop(0.45, '#F2DCFF'); g.addColorStop(1, '#C7B2FF');
  c.beginPath(); c.moveTo(-60, TH.hz + 4); c.bezierCurveTo(80, TH.hz - 4, 220, TH.hz + 8, 460, TH.hz + 1); c.lineTo(460, TH.P + 40); c.lineTo(-60, TH.P + 40); c.closePath(); c.fillStyle = g; c.fill();
  for (const [x, y, w, a] of [[70, 262, 120, 0.5], [300, 258, 150, 0.45], [190, 290, 170, 0.45], [40, 322, 150, 0.4], [350, 318, 160, 0.42], [130, 372, 210, 0.4], [330, 384, 190, 0.38]]) {
    c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y - 14, x + w / 2, y); c.quadraticCurveTo(x, y + 7, x - w / 2, y); c.closePath(); c.fillStyle = `rgba(140,110,230,${a * 0.6})`; c.fill();
    c.beginPath(); c.moveTo(x - w * 0.42, y - 3); c.quadraticCurveTo(x, y - 15, x + w * 0.42, y - 3); c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.stroke();
  }
  c.restore();
}
function thPines(c, e) {
  for (const [x, y, s, f] of [[22, 250, 0.20], [60, 246, 0.15], [338, 248, 0.17, 1], [372, 254, 0.23, 1], [150, 243, 0.12]]) {
    c.save(); c.translate((e * thDG(y)) / 2, 0); svPine(c, x, y, s, { flip: f, col: '#2A6FA8', dk: '#2B4C9C', snow: '#FFEAF6' }); c.restore();
  }
}
function thSnowman(c, e) {
  const x = 96, y = 304;
  c.save(); c.translate((e * thDG(y)) / 2, 0);
  ellipse(c, x + 6, y + 2, 34, 7, 'rgba(110,80,200,0.35)');
  circle(c, x, y - 22, 26, '#FFFFFF'); circle(c, x, y - 60, 19, '#FFFFFF'); circle(c, x, y - 89, 14, '#FFFFFF');
  ellipse(c, x + 6, y - 20, 14, 20, 'rgba(190,170,255,0.45)'); ellipse(c, x + 5, y - 58, 10, 14, 'rgba(190,170,255,0.45)');
  svPoly(c, [[x + 2, y - 90], [x + 22, y - 87], [x + 2, y - 85]], '#FF8A2A');
  circle(c, x - 5, y - 94, 2.4, '#24204A'); circle(c, x + 5, y - 94, 2.4, '#24204A');
  svRR(c, x - 15, y - 106, 30, 6, 2, '#E0344E'); svRR(c, x - 10, y - 122, 20, 17, 3, '#E0344E');
  line(c, x - 18, y - 64, x - 40, y - 82, 3.5, '#7A4424'); line(c, x + 18, y - 64, x + 38, y - 80, 3.5, '#7A4424');
  for (const q of [-66, -56, -46]) circle(c, x, y + q + 6, 2.6, '#24204A');
  c.restore();
}
const TH_HIKER = { x: 236, y: 352, s: 0.36 };
function thHiker(c, e, t) {
  const H0 = TH_HIKER;
  c.save(); c.translate((e * thDG(H0.y)) / 2, 0);
  ellipse(c, H0.x + 6, H0.y + 2, 46, 8, 'rgba(110,80,200,0.38)');
  const w = Math.sin(t * loopW(5.2));
  let pose = JSON.parse(JSON.stringify(POSES.stand));
  pose = armAt(pose, 'R', [120, -400], [150 + 26 * w, -500]);
  pose = armAt(pose, 'L', [-86, -300], [-96, -214]);
  pose.hand = 'open'; pose.handR = 'spread';
  drawCharacterRig(c, { x: H0.x, y: H0.y, s: H0.s, pose, face: Object.assign({}, FACES.grin, { mouthOpen: 0.8, lookX: 0, lookY: 0.1 }), headRot: 0.03 * w }, t, PAL);
  c.restore();
}
const TH_FLAKES = (() => { const r = mulberry32(29); return [...Array(30)].map(() => ({ x: r() * 440 - 20, y0: r() * 460, d: -5 + r() * 29, ph: r() * 7, k: 1 + Math.floor(r() * 2) })); })();
function thFlakes(c, e, t) {
  const D = TLd.duration;
  for (const f of TH_FLAKES) {
    const y = ((f.y0 + (t / D) * 460 * f.k * 2) % 460) - 30, x = f.x + 10 * Math.sin(t * loopW(0.8) + f.ph) + (e * f.d) / 2;
    const s = 1.8 + (f.d + 5) * 0.16;
    circle(c, x, y, s, `rgba(255,255,255,${0.75 + 0.2 * clamp((f.d + 5) / 29)})`);
  }
}
function thBranch(c, e) {                       // a snowy pine branch hanging in front, from the top edge only
  c.save(); c.translate((e * 22) / 2, 0);
  c.lineCap = 'round';
  line(c, 150, -10, 250, 40, 9, '#6B3A1E'); line(c, 250, 40, 300, 58, 6, '#6B3A1E');
  for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(160, 296, u), y = lerp(-6, 56, u) + 2 * Math.sin(i * 1.7); for (const s of [-1, 1]) line(c, x, y, x + 16 * s - 6, y + 22 + 4 * (i % 2), 4.5, i % 2 ? '#1F7F86' : '#176C7A'); }
  for (const [x, y, rx, ry] of [[180, 2, 22, 9], [222, 22, 24, 9], [262, 40, 22, 8], [292, 52, 15, 6]]) ellipse(c, x, y, rx, ry, '#FFFFFF');
  c.restore();
}
// the two pictures for frame t (cached per frame): TH.cv = [left canvas, right canvas]
function thPanels(t) {
  const f = Math.round(t * FPS);
  if (TH.frame === f) return TH.cv;
  TH.frame = f;
  for (let i = 0; i < 2; i++) {
    const e = i === 0 ? -1 : 1, c = TH.cx[i];
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.drawImage(TH.back[i], 0, 0);
    thHiker(c, e, t);
    thFlakes(c, e, t);
    c.drawImage(TH.front[i], 0, 0);
  }
  return TH.cv;
}
// one layer of one eye's picture without disparity (the pop-up book): 0 sky, 1 peaks, 2 snow + pines, 3 snowman, 4 hiker, 5 branch
function thLayer(i, t) {
  if (i === 4) { const c = TH.layerHx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, TH.P, TH.P); thHiker(c, 0, t); return TH.layerH; }
  return TH.layers[i];
}
function thInitWorld() {
  TH.cv = [mkCanvas(TH.P, TH.P), mkCanvas(TH.P, TH.P)]; TH.cx = TH.cv.map((c) => c.getContext('2d'));
  TH.back = []; TH.front = [];
  for (let i = 0; i < 2; i++) {
    const e = i === 0 ? -1 : 1, b = mkCanvas(TH.P, TH.P), bx = b.getContext('2d'), fr = mkCanvas(TH.P, TH.P), fx = fr.getContext('2d');
    thSky(bx, e);
    thPeaks(bx, e, -4, [[60, 220, 120], [190, 200, 96], [330, 250, 140]], ['#A45FE0', '#FFA9C8', '#FFF1EA']);
    thPeaks(bx, e, -2, [[-10, 220, 82], [130, 190, 70], [262, 200, 88], [420, 210, 78]], ['#5A3CC4', '#F27FC0', '#FFFFFF']);
    thGround(bx, e); thPines(bx, e); thSnowman(bx, e);
    thBranch(fx, e);
    TH.back.push(b); TH.front.push(fr);
  }
  TH.layers = [];
  const mk = (fn) => { const c = mkCanvas(TH.P, TH.P), x = c.getContext('2d'); fn(x); return c; };
  TH.layers.push(mk((x) => thSky(x, 0)));
  TH.layers.push(mk((x) => { thPeaks(x, 0, 0, [[60, 220, 120], [190, 200, 96], [330, 250, 140]], ['#A45FE0', '#FFA9C8', '#FFF1EA']); thPeaks(x, 0, 0, [[-10, 220, 82], [130, 190, 70], [262, 200, 88], [420, 210, 78]], ['#5A3CC4', '#F27FC0', '#FFFFFF']); }));
  TH.layers.push(mk((x) => { thGround(x, 0); thPines(x, 0); }));
  TH.layers.push(mk((x) => thSnowman(x, 0)));
  TH.layers.push(null);
  TH.layers.push(mk((x) => thBranch(x, 0)));
  TH.layerH = mkCanvas(TH.P, TH.P); TH.layerHx = TH.layerH.getContext('2d');
  TH.tint = mkCanvas(TH.P, TH.P); TH.tintx = TH.tint.getContext('2d');
}

// ---------------------------------------------------------------- the card (screen space, on the finished frame)
// o: {glowL, glowR: 0..1 outline of a picture in its eye's colour, k: 0..1 (it pops in), dim: 0..1}
function thCard(t, o = {}) {
  const [x0, y0, x1, y1] = TH.card, k = o.k === undefined ? 1 : o.k;
  if (k <= 0.001) return;
  const cv = thPanels(t);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  if (k < 1) { const s = E.outBack(k, 1.6), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); }
  ctx.fillStyle = 'rgba(10,6,40,0.30)'; rrect(ctx, x0 + 6, y0 + 12, x1 - x0, y1 - y0, 24); ctx.fill();
  ctx.fillStyle = TH_COL.card; rrect(ctx, x0, y0, x1 - x0, y1 - y0, 22); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = TH_COL.cardLn; rrect(ctx, x0 + 6, y0 + 6, x1 - x0 - 12, y1 - y0 - 12, 18); ctx.stroke();
  for (const [P, i] of [[TH.L, 0], [TH.R, 1]]) {
    ctx.drawImage(cv[i], P[0], P[1]);
    ctx.lineWidth = 4; ctx.strokeStyle = TH_COL.ink; ctx.strokeRect(P[0] - 1, P[1] - 1, TH.P + 2, TH.P + 2);
    circle(ctx, P[0] + TH.P / 2, y0 + 10, 5.5, TH_COL.ink);             // the aim: two dots; crossed right, there are three
  }
  const gl = [o.glowL || 0, o.glowR || 0];
  for (const [P, i, col] of [[TH.L, 0, TH_COL.orange], [TH.R, 1, TH_COL.cyan]]) {
    if (gl[i] <= 0.01) continue;
    ctx.globalAlpha = clamp(gl[i]); ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.strokeRect(P[0] - 6, P[1] - 6, TH.P + 12, TH.P + 12);
    ctx.globalAlpha = 1;
  }
  if (o.dim > 0) { ctx.fillStyle = `rgba(10,8,40,${0.55 * clamp(o.dim)})`; rrect(ctx, x0, y0, x1 - x0, y1 - y0, 22); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------- the praying mantis
// Local units: s 1 = about 190 tall. Origin = its waist (where the walking legs meet the body). Up is -y.
// o: {look: [x, y] -1..1, cross, blink, brow: -1..1 (frown .. raised), browTilt, mouth: 'smile'|'smug'|'o'|'flat'|'grin'|'open',
//     claw: 0..1 (its right claw rises in front of its face like a finger), strike: 0..1 (both claws shoot out to o.at [x, y]),
//     grab: 0..1 (the claws close), glasses: 0..1, headRot, lean, feet: 'twig'|'floor', flat (no light: drawn on the overlay)}
function thMantis(c, x, y, s, o = {}) {
  const C = TH_COL, lean = o.lean || 0;
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); c.rotate(lean);
  // walking legs (behind the body)
  const legs = o.feet === 'floor'
    ? [[[-8, -2], [-44, -26], [-58, 40]], [[8, -2], [44, -26], [58, 40]], [[-8, 12], [-40, 6], [-46, 52]], [[8, 12], [40, 6], [46, 52]]]
    : [[[-8, -2], [-40, -22], [-14, 18]], [[8, -2], [40, -22], [14, 18]], [[-8, 12], [-36, 34], [-12, 70]], [[8, 12], [36, 34], [12, 70]]];
  for (const [a, b, d] of legs) { line(c, a[0], a[1], b[0], b[1], 6, C.bodySh); line(c, b[0], b[1], d[0], d[1], 5, C.bodySh); line(c, a[0], a[1], b[0], b[1], 3.4, C.body); line(c, b[0], b[1], d[0], d[1], 2.8, C.body); }
  // abdomen + folded wings
  c.beginPath(); c.moveTo(-14, 0); c.bezierCurveTo(-34, 28, -30, 92, -4, 122); c.quadraticCurveTo(0, 128, 4, 122); c.bezierCurveTo(30, 92, 34, 28, 14, 0); c.closePath(); c.fillStyle = C.body; c.fill();
  c.beginPath(); c.moveTo(-12, 6); c.bezierCurveTo(-26, 30, -22, 84, -2, 112); c.lineTo(2, 112); c.bezierCurveTo(10, 80, 12, 30, 4, 6); c.closePath(); c.fillStyle = C.wing; c.fill();
  for (const q of [34, 56, 78, 98]) { c.beginPath(); c.moveTo(-20 + q * 0.06, q); c.quadraticCurveTo(-4, q + 6, 8, q - 2); c.lineWidth = 1.6; c.strokeStyle = C.wingLn; c.stroke(); }
  c.beginPath(); c.moveTo(14, 0); c.bezierCurveTo(34, 28, 30, 92, 4, 122); c.lineWidth = 3; c.strokeStyle = rgba(C.bodySh, 0.6); c.stroke();
  // prothorax (the long neck)
  svRR(c, -8, -64, 16, 70, 8, C.body); svRR(c, -8, -64, 6, 70, 3, C.bodyLt);
  // head
  c.save(); c.translate(0, -84); c.rotate(o.headRot || 0);
  const ant = 0.06 * Math.sin((o.t || 0) * 5.1);
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 6, -20); c.quadraticCurveTo(sd * 18, -64, sd * (44 + 6 * ant * sd), -86); c.lineWidth = 2.6; c.lineCap = 'round'; c.strokeStyle = C.bodySh; c.stroke(); }
  c.beginPath(); c.moveTo(-40, -16); c.quadraticCurveTo(-44, -30, -28, -32); c.lineTo(28, -32); c.quadraticCurveTo(44, -30, 40, -16); c.quadraticCurveTo(28, 10, 6, 30); c.quadraticCurveTo(0, 34, -6, 30); c.quadraticCurveTo(-28, 10, -40, -16); c.closePath();
  const hg = c.createLinearGradient(-30, -30, 30, 30); hg.addColorStop(0, C.bodyLt); hg.addColorStop(0.5, C.body); hg.addColorStop(1, C.bodySh);
  c.fillStyle = hg; c.fill();
  // eyes
  const bl = o.blink || 0;
  for (const sd of [-1, 1]) {
    const ex = sd * 27, ey = -18;
    circle(c, ex, ey, 18.5, C.eyeRim); circle(c, ex, ey, 16, C.eye);
    if (bl < 0.9) {
      const lx = o.cross > 0.5 ? -sd * 6 : (o.look ? o.look[0] : 0) * 6, ly = (o.look ? o.look[1] : 0) * 6;
      circle(c, ex + lx, ey + ly, 6.2, C.pupil); circle(c, ex + lx - 2, ey + ly - 2.4, 2.1, '#FFFFFF');
    }
    if (bl > 0.02) { c.save(); c.beginPath(); c.arc(ex, ey, 16.2, 0, 7); c.clip(); c.fillStyle = C.body; c.fillRect(ex - 18, ey - 18, 36, 34 * bl + 1); c.restore(); if (bl > 0.9) line(c, ex - 12, ey + 2, ex + 12, ey + 2, 2.6, C.bodyDk); }
    // a little brow (a cartoon one): raised, frowning or tilted
    const by = ey - 22 - 5 * (o.brow || 0), bt = (o.browTilt || 0) * 5;
    line(c, ex - 10, by + sd * bt, ex + 10, by - sd * bt, 3.6, C.bodyDk);
  }
  // tiny glasses: blue on one eye, green on the other (the 2016 mantis cinema)
  if (o.glasses > 0.01) {
    c.save(); c.translate(0, -160 * (1 - clamp(o.glasses)) - 30 * clamp(o.gup || 0));
    c.globalAlpha = clamp(o.glasses * 1.4);
    for (const [sd, col] of [[-1, 'rgba(40,120,255,0.55)'], [1, 'rgba(40,230,120,0.55)']]) { circle(c, sd * 27, -18, 20, col); c.beginPath(); c.arc(sd * 27, -18, 20, 0, 7); c.lineWidth = 3.4; c.strokeStyle = '#20263F'; c.stroke(); }
    line(c, -8, -20, 8, -20, 3.4, '#20263F');
    c.globalAlpha = 1; c.restore();
  }
  // mouth
  c.save(); c.translate(0, 18);
  const mo = o.mouth || 'smile';
  if (mo === 'o') { ellipse(c, 0, 2, 4.5, 6, '#2B1A12'); }
  else if (mo === 'open') { ellipse(c, 0, 1, 7, 5, '#2B1A12'); }
  else if (mo === 'flat') line(c, -6, 0, 6, 0, 2.4, '#2B1A12');
  else if (mo === 'smug') { c.beginPath(); c.moveTo(-7, -1); c.quadraticCurveTo(2, 5, 8, -3); c.lineWidth = 2.4; c.lineCap = 'round'; c.strokeStyle = '#2B1A12'; c.stroke(); }
  else if (mo === 'grin') { c.beginPath(); c.moveTo(-9, -2); c.quadraticCurveTo(0, 9, 9, -2); c.closePath(); c.fillStyle = '#2B1A12'; c.fill(); }
  else { c.beginPath(); c.moveTo(-7, -1); c.quadraticCurveTo(0, 5, 7, -1); c.lineWidth = 2.4; c.lineCap = 'round'; c.strokeStyle = '#2B1A12'; c.stroke(); }
  c.restore();
  c.restore();
  // the forelegs (raptorial): folded "praying" in front of the chest, one raised like a finger, or both shot out
  const st = clamp(o.strike || 0), cl = clamp(o.claw || 0), gr = clamp(o.grab || 0);
  for (const sd of [-1, 1]) {
    const sh = [sd * 7, -48];
    let kn, tip;
    if (st > 0.001) {
      const at = o.at || [sd * 10, -150], ext = [lerp(sd * 22, at[0] + sd * 10 * (1 - gr), st), lerp(-70, at[1], st)];
      kn = [lerp(sd * 22, (sh[0] + ext[0]) / 2 + sd * 16, st), lerp(-70, (sh[1] + ext[1]) / 2 - 18, st)];
      tip = ext;
    } else if (sd === 1 && cl > 0.001) {
      kn = [lerp(22, 10, cl), lerp(-70, -96, cl)]; tip = [lerp(10, 12, cl), lerp(-36, -150, cl)];
    } else { kn = [sd * 22, -70]; tip = [sd * 10, -36]; }
    line(c, sh[0], sh[1], kn[0], kn[1], 11, C.bodySh); line(c, sh[0], sh[1], kn[0], kn[1], 7.5, C.body);
    for (let i = 1; i <= 3; i++) { const u = i / 4, px = lerp(sh[0], kn[0], u), py = lerp(sh[1], kn[1], u), d = svN(sh, kn); svPoly(c, [[px, py], [px - d[1] * 7 * -sd + d[0] * 3, py + d[0] * 7 * -sd + d[1] * 3], [px + d[0] * 6, py + d[1] * 6]], C.bodyDk); }
    line(c, kn[0], kn[1], tip[0], tip[1], 7, C.bodySh); line(c, kn[0], kn[1], tip[0], tip[1], 4.5, C.bodyLt);
    const d2 = svN(kn, tip); line(c, tip[0], tip[1], tip[0] + d2[0] * 5 - d2[1] * 7 * sd, tip[1] + d2[1] * 5 + d2[0] * 7 * sd, 3.4, C.bodyDk);
  }
  c.restore();
}
// it on its twig, hanging under the card's lower left corner (screen space; drawn on the overlay, so it carries its own shading)
function thPerch(t, o = {}) {
  const [x, y, s] = TH.perch;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.lineCap = 'round';
  line(ctx, 136, 880, 176, 960, 12, TH_COL.twigDk); line(ctx, 176, 960, 196, 1120, 10, TH_COL.twigDk);
  line(ctx, 136, 878, 176, 958, 8, TH_COL.twig); line(ctx, 176, 958, 196, 1118, 6.5, TH_COL.twig);
  ctx.save(); ctx.translate(198, 1124); ctx.rotate(0.5 + 0.06 * Math.sin(t * loopW(1.3)));
  ellipse(ctx, 0, 14, 10, 18, TH_COL.leaf); line(ctx, 0, -2, 0, 30, 2, '#2A8A44'); ctx.restore();
  const bob = 2.2 * Math.sin(t * loopW(1.1));
  thMantis(ctx, x, y + bob, s, Object.assign({ t }, o));
  ctx.restore();
}

// ---------------------------------------------------------------- what each eye sees (scene space, before the lens)
// eyes: [[x, y] screen-left eye, [x, y] screen-right eye]; k: 0..1 each cone; it goes to the OTHER side's picture
function thCones(eyes, kL, kR) {
  svScreen((c) => {
    c.globalCompositeOperation = 'lighter';
    for (const [eye, P, col, k] of [[eyes[0], TH.R, TH_COL.cyan, kL], [eyes[1], TH.L, TH_COL.orange, kR]]) {
      if (k <= 0.01) continue;
      const a = [P[0] + 30, P[1] + TH.P - 6], b = [P[0] + TH.P - 30, P[1] + TH.P - 6], u = E.outCubic(clamp(k));
      const A = [lerp(eye[0], a[0], u), lerp(eye[1], a[1], u)], B = [lerp(eye[0], b[0], u), lerp(eye[1], b[1], u)];
      const g = c.createLinearGradient(eye[0], eye[1], (a[0] + b[0]) / 2, a[1]);
      g.addColorStop(0, rgba(col, 0.75)); g.addColorStop(1, rgba(col, 0.22));
      c.beginPath(); c.moveTo(eye[0], eye[1]); c.lineTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.closePath(); c.fillStyle = g; c.fill();
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      c.globalCompositeOperation = 'source-over';
      c.setLineDash([26, 16]); line(c, eye[0], eye[1], mx, my, 10, rgba(col, 0.95)); c.setLineDash([]);
      c.beginPath(); c.arc(eye[0], eye[1], 30, 0, 7); c.lineWidth = 6; c.strokeStyle = col; c.stroke();
      c.globalCompositeOperation = 'lighter';
    }
  });
  wkGl((g) => { for (const [eye, col, k] of [[eyes[0], TH_COL.cyan, kL], [eyes[1], TH_COL.orange, kR]]) if (k > 0.01) softDot(g, eye[0], eye[1], 40, col, 0.22 * k); });
}

// ---------------------------------------------------------------- glasses (head space of the rig: a head is 128 wide)
function thAnaglyph(c, k = 1) {
  if (k <= 0.01) return;
  c.save(); c.translate(0, -70 * (1 - k));
  for (const [sd, col] of [[-1, 'rgba(40,220,255,0.62)'], [1, 'rgba(255,40,70,0.62)']]) {
    svRR(c, sd * 25 - 19, -16, 38, 28, 6, col);
    c.lineWidth = 5; c.strokeStyle = '#FFFFFF'; rrect(c, sd * 25 - 19, -16, 38, 28, 6); c.stroke();
    line(c, sd * 44, -8, sd * 64, -12, 5, '#FFFFFF');
  }
  line(c, -6, -6, 6, -6, 5, '#FFFFFF');
  c.restore();
}

// ---------------------------------------------------------------- the 3D cinema (world = screen at CAM0)
// the screen shows the snowy picture twice, red and cyan, as a 3D film does without the glasses
function thCinema(cam, t, o = {}) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1A1150'); g.addColorStop(0.5, '#2A1460'); g.addColorStop(1, '#12082E');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  applyCam(cam);
  // curtains
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? -260 : 1080;
    ctx.fillStyle = '#B0123A'; ctx.fillRect(x0, 120, 260, 1100);
    paint(() => { for (let i = 0; i < 6; i++) { const x = x0 + 20 + i * 42; line(ctx, x, 130, x + 6 * Math.sin(i), 1210, 14, i % 2 ? '#7E0A2A' : '#D8285A'); } });
  }
  // the screen
  const S = [60, 240, 1020, 900];
  paint(() => {
    ctx.fillStyle = '#0C0A1E'; ctx.fillRect(S[0] - 14, S[1] - 14, S[2] - S[0] + 28, S[3] - S[1] + 28);
    ctx.save(); ctx.beginPath(); ctx.rect(S[0], S[1], S[2] - S[0], S[3] - S[1]); ctx.clip();
    const lay = TH.layers;
    const draw = (dx, tint) => {
      ctx.save(); ctx.globalAlpha = 0.95; ctx.translate(S[0] + dx, S[1]); ctx.scale((S[2] - S[0]) / TH.P, (S[3] - S[1]) / TH.P);
      for (const i of [0, 1, 2, 3]) ctx.drawImage(lay[i], 0, 0);
      ctx.restore();
      if (tint) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(S[0], S[1], S[2] - S[0], S[3] - S[1]); ctx.restore(); }
    };
    draw(0, null);
    for (const [dx, col] of [[-16, '#FF2A50'], [16, '#22E0FF']]) {
      const q = TH.tint, qx = TH.tintx; qx.setTransform(1, 0, 0, 1, 0, 0); qx.globalCompositeOperation = 'source-over'; qx.clearRect(0, 0, TH.P, TH.P);
      for (const i of [1, 2, 3]) qx.drawImage(lay[i], 0, 0);
      qx.globalCompositeOperation = 'source-atop'; qx.fillStyle = col; qx.fillRect(0, 0, TH.P, TH.P);
      ctx.save(); ctx.globalAlpha = 0.42; ctx.translate(S[0] + dx, S[1]); ctx.scale((S[2] - S[0]) / TH.P, (S[3] - S[1]) / TH.P); ctx.drawImage(q, 0, 0); ctx.restore();
    }
    // the snowball that will fly out (o.ball 0..1 = how far out of the screen; drawn on the screen until it leaves)
    if (o.ball !== undefined && o.ball < 0.08) { const bx = 560, by = 640; circle(ctx, bx - 9, by, 34, 'rgba(255,60,90,0.8)'); circle(ctx, bx + 9, by, 34, 'rgba(40,230,255,0.8)'); circle(ctx, bx, by, 32, '#FFFFFF'); }
    ctx.restore();
  });
  wkGl((gg) => { gg.fillStyle = 'rgba(150,200,255,0.10)'; gg.fillRect(S[0], S[1], S[2] - S[0], S[3] - S[1]); });
  // the beam from the projector, over the audience
  svScreen((c) => { c.globalCompositeOperation = 'lighter'; const bg = c.createLinearGradient(540, 1900, 540, 300); bg.addColorStop(0, 'rgba(160,200,255,0.0)'); bg.addColorStop(1, 'rgba(160,200,255,0.10)'); c.fillStyle = bg; c.beginPath(); c.moveTo(500, 1960); c.lineTo(40, 260); c.lineTo(1040, 260); c.lineTo(580, 1960); c.closePath(); c.fill(); });
}
function thSeats(cam, y, n, t, o = {}) {        // a row of red seats (their backs), world y = the top of the backs
  applyCam(cam);
  for (let i = 0; i < n; i++) {
    const x = (o.x0 || -60) + i * (o.w || 200);
    svRR(ctx, x, y, (o.w || 200) - 18, 230, 34, '#8E1030');
    paint(() => { svRR(ctx, x + 10, y + 10, (o.w || 200) - 38, 90, 26, '#C81E48'); svRR(ctx, x + 14, y + 14, 40, 70, 18, 'rgba(255,140,170,0.35)'); });
  }
}
function thPopcorn(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot || 0);
  c.beginPath(); c.moveTo(-60, -70); c.lineTo(60, -70); c.lineTo(44, 70); c.lineTo(-44, 70); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill();
  c.save(); c.clip(); for (let i = -3; i <= 3; i++) { c.fillStyle = '#F2304E'; c.fillRect(i * 34 - 9, -80, 18, 160); } c.restore();
  const r = mulberry32(o.seed || 3);
  for (let i = 0; i < 16; i++) { const px = -54 + r() * 108, py = -74 - r() * 26; circle(c, px, py, 12 + r() * 6, i % 3 ? '#FFF4C2' : '#FFE07A'); }
  c.restore();
}

// ---------------------------------------------------------------- the bug cinema (a lab; world = screen at CAM0)
const TH_LAB = { mon: [120, 700, 560, 1060], perch: [800, 1220] };     // the monitor (x0, y0, x1, y1), the perch's top
function thLab(cam, t, o = {}) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2B8FA0'); g.addColorStop(0.6, '#1D6C86'); g.addColorStop(1, '#134A66');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  applyCam(cam);
  // tiles
  paint(() => { ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 3; for (let x = -200; x < 1300; x += 120) { ctx.beginPath(); ctx.moveTo(x, -200); ctx.lineTo(x, 1300); ctx.stroke(); } for (let y = -200; y < 1300; y += 120) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(1400, y); ctx.stroke(); } });
  // a shelf with flasks that glow
  svRR(ctx, 40, 470, 1000, 22, 6, '#E9D9C2');
  for (const [x, col, h] of [[110, '#FF4FA0', 90], [210, '#5BFF9E', 120], [330, '#FFD447', 80], [760, '#7FE9FF', 110], [880, '#FF8A3D', 95], [980, '#C79BFF', 70]]) {
    paint(() => { ctx.fillStyle = 'rgba(230,245,255,0.55)'; ctx.beginPath(); ctx.moveTo(x - 14, 470 - h); ctx.lineTo(x + 14, 470 - h); ctx.lineTo(x + 14, 470 - h * 0.55); ctx.lineTo(x + 36, 470); ctx.lineTo(x - 36, 470); ctx.lineTo(x - 14, 470 - h * 0.55); ctx.closePath(); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 22, 470 - h * 0.30); ctx.lineTo(x + 22, 470 - h * 0.30); ctx.lineTo(x + 34, 468); ctx.lineTo(x - 34, 468); ctx.closePath(); ctx.fill(); });
    wkGlowAt(x, 470 - h * 0.15, 70, col, 0.5);
  }
  // the desk lamp (a practical light)
  line(ctx, 1010, 1290, 960, 860, 14, '#2A2F4A'); line(ctx, 960, 860, 820, 760, 12, '#2A2F4A');
  ctx.save(); ctx.translate(820, 760); ctx.rotate(0.5); svPoly(ctx, [[-60, -10], [60, -10], [36, -70], [-36, -70]], '#FF5A6E'); ctx.restore();
  wkGlowAt(800, 800, 260, '#FFE6A8', 0.55);
  if (o.behind) { o.behind(); applyCam(cam); }
  // the table
  const tg = ctx.createLinearGradient(0, 1260, 0, 1500); tg.addColorStop(0, '#D99A5A'); tg.addColorStop(1, '#9A5E2A');
  ctx.fillStyle = tg; ctx.fillRect(-300, 1260, 1700, 900);
  paint(() => { line(ctx, -300, 1262, 1400, 1262, 6, '#F2C58E'); });
  // on the table: a notebook, a petri dish, a beaker
  svRR(ctx, 560, 1300, 150, 100, 8, '#FFFFFF'); paint(() => { for (let i = 0; i < 4; i++) line(ctx, 580, 1324 + i * 18, 690, 1324 + i * 18, 3, '#9FB4E0'); line(ctx, 566, 1300, 566, 1400, 5, '#FF5A6E'); });
  paint(() => { ellipse(ctx, 360, 1340, 70, 24, 'rgba(220,245,255,0.7)'); ellipse(ctx, 360, 1336, 56, 16, 'rgba(120,230,170,0.6)'); });
  paint(() => { ctx.fillStyle = 'rgba(230,245,255,0.6)'; ctx.fillRect(930, 1230, 70, 110); ctx.fillStyle = '#FF86C8'; ctx.fillRect(934, 1290, 62, 46); });
  wkGlowAt(965, 1310, 60, '#FF86C8', 0.4);
}
// the monitor with the target: a fly on a pale screen. o: {fly: [x, y] on the screen (0..1), ghost: 0..1 the fly that seems to float out}
function thMonitor(cam, t, o = {}) {
  applyCam(cam);
  const [x0, y0, x1, y1] = TH_LAB.mon;
  svRR(ctx, x0 - 26, y0 - 26, x1 - x0 + 52, y1 - y0 + 52, 22, '#1C2033');
  svRR(ctx, (x0 + x1) / 2 - 40, y1 + 20, 80, 200, 10, '#2A2F4A');
  paint(() => {
    const sg = ctx.createLinearGradient(x0, y0, x1, y1); sg.addColorStop(0, '#EFFFF4'); sg.addColorStop(1, '#C9F2DD');
    ctx.fillStyle = sg; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    const f = o.fly || [0.55, 0.45], fx = lerp(x0, x1, f[0]), fy = lerp(y0, y1, f[1]);
    thFly(ctx, fx, fy, 1.0, t);
  });
  wkGlowAt((x0 + x1) / 2, (y0 + y1) / 2, 300, '#C8FFE4', 0.35);
}
function thFly(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = o.a === undefined ? 1 : o.a;
  const fl = Math.sin(t * 90) * 0.3;
  for (const sd of [-1, 1]) { c.save(); c.rotate(sd * (0.5 + fl)); ellipse(c, sd * 22, -12, 22, 11, o.wing || 'rgba(200,230,255,0.85)'); c.restore(); }
  ellipse(c, 0, 0, 16, 22, o.col || '#20222E'); circle(c, 0, -20, 12, o.col || '#20222E');
  circle(c, -6, -24, 5.5, o.eye || '#E0344E'); circle(c, 6, -24, 5.5, o.eye || '#E0344E');
  c.restore();
}

// ---------------------------------------------------------------- the thought bubble (screen space, in the scene)
// cx, cy = its middle; tail = [x, y] where the little bubbles start (his head). ph: 0..1 the two pictures slide together,
// glue: 0..1 the bottle squeezes, pop: 0..1 the glued picture opens up in depth layers
function thBubble(t, cx, cy, tail, o = {}) {
  const k = o.k === undefined ? 1 : o.k;
  if (k <= 0.01) return;
  svScreen((c) => {
    c.save(); c.translate(cx, cy); const sk = E.outBack(clamp(k), 1.7); c.scale(sk, sk); c.translate(-cx, -cy);
    paint(() => {
      for (const [u, r] of [[0.25, 16], [0.55, 26]]) circle(c, lerp(tail[0], cx - 150, u), lerp(tail[1], cy + 150, u), r, '#FFFFFF');
      c.beginPath();
      for (const [dx, dy, r] of [[-170, 20, 120], [-60, -90, 140], [90, -80, 140], [180, 30, 120], [60, 120, 140], [-90, 120, 130]]) { c.moveTo(cx + dx + r, cy + dy); c.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); }
      c.fillStyle = '#FFFFFF'; c.fill();
    });
    const cv = thPanels(t), ph = E.inOutCubic(clamp(o.ph || 0)), pop = clamp(o.pop || 0), S = 190;
    if (pop < 0.02) {
      const gap = lerp(230, 0, ph);
      for (const [i, sd] of [[0, -1], [1, 1]]) {
        c.save(); c.globalAlpha = ph > 0.98 && i === 1 ? 0.5 : 1;
        c.drawImage(cv[i], cx + sd * gap / 2 - S / 2, cy - S / 2, S, S);
        c.lineWidth = 5; c.strokeStyle = i ? TH_COL.cyan : TH_COL.orange; c.strokeRect(cx + sd * gap / 2 - S / 2, cy - S / 2, S, S);
        c.restore();
      }
      if (o.glue > 0.01) thGlue(c, cx + 70, cy - 150 + 30 * Math.sin(clamp(o.glue) * Math.PI), o.glue, o.drop || 0);
    } else {
      // into DEPTH: the glued picture becomes a window into a real place. Its layers spread in depth (the near ones grow
      // and swing more as his point of view sways, the far ones less: parallax), and the hiker and the branch step OUT
      // of the window toward us
      const u = E.outBack(pop, 1.5), sway = (0.9 * Math.sin(t * loopW(1.1)) + 0.35 * Math.sin(t * loopW(2.3))) * clamp(pop * 1.5);
      const S2 = lerp(S, 240, clamp(u)), x0 = cx - S2 / 2, y0 = cy - S2 / 2;
      const Z = [0.9, 0.6, 0.25, 0.05, -1.0, -0.9];
      const drawL = (i) => {
        const z = Z[i], sc = (S2 / TH.P) / (1 + z * 0.42 * u), sh = -z * 50 * sway * u, lift = -z * 6 * u;
        c.save(); c.translate(cx + sh, cy + lift); c.scale(sc, sc); c.drawImage(thLayer(i, t), -TH.P / 2, -TH.P / 2); c.restore();
      };
      c.save(); c.fillStyle = '#FFFFFF'; c.fillRect(x0 - 10, y0 - 10, S2 + 20, S2 + 20);
      c.beginPath(); c.rect(x0, y0, S2, S2); c.clip();
      c.save(); c.translate(cx, cy); const s0 = (S2 / TH.P) * 1.12; c.scale(s0, s0); c.drawImage(thLayer(0, t), -TH.P / 2, -TH.P / 2); c.restore();
      for (const i of [1, 2, 3]) drawL(i);
      c.restore();
      c.lineWidth = 6; c.strokeStyle = '#24204A'; c.strokeRect(x0, y0, S2, S2);
      // his shadow on the frame's bottom edge, then him, out of the picture
      paint(() => ellipse(c, cx + 0.15 * S2 + 50 * sway * u, y0 + S2 + 4, 46 * clamp(u), 9 * clamp(u), 'rgba(36,32,74,0.35)'));
      for (const i of [4, 5]) drawL(i);
    }
    c.restore();
  });
}
function thGlue(c, x, y, k, drop) {
  c.save(); c.translate(x, y); c.scale(1.7, 1.7); c.rotate(2.5 - 0.3 * Math.sin(k * Math.PI));
  svRR(c, -26, -40, 52, 80, 12, '#FFFFFF'); c.lineWidth = 4; c.strokeStyle = '#24204A'; rrect(c, -26, -40, 52, 80, 12); c.stroke();
  svRR(c, -20, -10, 40, 24, 4, '#FF8A3D'); svPoly(c, [[-10, -40], [10, -40], [3, -70], [-3, -70]], '#FF8A3D');
  c.font = '400 15px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText('GLUE', 0, 2);
  c.restore();
  if (drop > 0.01) { const dx = x - 60 * clamp(drop), dy = y + 70 + 70 * clamp(drop); c.beginPath(); c.moveTo(dx, dy - 14); c.quadraticCurveTo(dx + 9, dy, dx, dy + 6); c.quadraticCurveTo(dx - 9, dy, dx, dy - 14); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#B9C4E6'; c.stroke(); }
}
