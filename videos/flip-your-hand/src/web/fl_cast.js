// fl_cast.js — the raptors and the egg.
// Raptor facts the drawing keeps (README, science notes): feathers with wing feathers on the arms, three long clawed fingers,
// one raised sickle claw on each foot, and palms that FACE EACH OTHER: no pose here ever turns a raptor's palm up or down.
// - flEgg: a turquoise speckled egg whose speckles roll · flShell: the broken lower shell
// - flBaby(c, x, y, s, t, o): the hatchling from the front (feet at x, y; about 330 units tall), shell hat, clap 0..1
// - flMom(c, x, y, s, t, o): the grown raptor from the front (chest at x, y), two hands whose palms face each other
// - flRaptor(c, x, y, s, t, o): the grown raptor in profile, facing right (hip at x, y; ground at y + 330 s)
'use strict';

const FLR = { body: '#2E86E8', bodyDk: '#1E5CB4', bodyLt: '#6BB8FF', belly: '#FFE9C2', crest: '#FF8A3C', crestDk: '#E0601E', wing: '#1B4C9E', tip: '#FF9A3C',
  eye: '#FFD92E', pupil: '#17132A', claw: '#2B2440', palm: '#8CC8FF', foot: '#FFB04A', footDk: '#D98A2A', mouth: '#8E1F3C', tongue: '#FF7A90', teeth: '#FFFFFF' };
const FLB = { body: '#8FDCFF', bodyDk: '#5DB9EA', belly: '#FFF3D6', crest: '#FFA04A', wing: '#4FA9E4', eye: '#FFE14A', palm: '#D2F1FF', foot: '#FFB04A' };
const FLEGG = { shell: '#86E3D2', shellDk: '#4FB9A8', spot: '#7A4A78', in: '#E9FFF8' };

// ---------------------------------------------------------------- the egg
function flEggPath(c, h) { const w = h * 0.385; c.beginPath(); c.moveTo(0, -h * 0.54); c.bezierCurveTo(w * 0.86, -h * 0.54, w * 1.04, h * 0.02, w, h * 0.13); c.bezierCurveTo(w * 0.92, h * 0.40, w * 0.46, h * 0.46, 0, h * 0.46); c.bezierCurveTo(-w * 0.46, h * 0.46, -w * 0.92, h * 0.40, -w, h * 0.13); c.bezierCurveTo(-w * 1.04, h * 0.02, -w * 0.86, -h * 0.54, 0, -h * 0.54); c.closePath(); }
function flEgg(c, x, y, h, rot, roll, o = {}) {
  actor(() => { c.save(); c.translate(x, y); c.rotate(rot); flEggPath(c, h); const g = c.createRadialGradient(-h * 0.12, -h * 0.2, h * 0.04, 0, 0, h * 0.62); g.addColorStop(0, '#C9FFF2'); g.addColorStop(0.4, FLEGG.shell); g.addColorStop(1, FLEGG.shellDk); c.fillStyle = g; c.fill(); c.restore(); });
  paint(() => {
    c.save(); c.translate(x, y); c.rotate(rot); flEggPath(c, h); c.clip();
    const r = mulberry32(5);
    for (let i = 0; i < 30; i++) {
      const lon = r() * Math.PI * 2, lat = (r() - 0.5) * 2.2, a = lon + roll, z = Math.cos(a) * Math.cos(lat), sz = h * (0.022 + 0.04 * r());
      if (z < 0.05) continue;
      ellipse(c, h * 0.36 * Math.sin(lat) * 0.98, h * 0.47 * Math.sin(a) * Math.cos(lat) * 0.98, sz * (0.5 + 0.5 * Math.cos(lat)), sz * (0.35 + 0.65 * z), rgba(FLEGG.spot, 0.85), r() * 3);
    }
    ellipse(c, -h * 0.13, -h * 0.27, h * 0.06, h * 0.1, 'rgba(255,255,255,0.75)', 0.35);
    if (o.eye) for (const s of [-1, 1]) { circle(c, s * h * 0.1, -h * 0.05, h * 0.05, '#FFF'); }
    if ((o.crack || 0) > 0.01) { c.strokeStyle = '#2E5C58'; c.lineWidth = h * 0.02; c.lineJoin = 'round'; c.beginPath(); const n = 9; for (let i = 0; i <= n * o.crack; i++) { const px = lerp(-h * 0.36, h * 0.36, i / n), py = -h * 0.02 + (i % 2 ? h * 0.05 : -h * 0.05); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
    c.restore();
  });
}
function flZig(c, w, y, a, n, dir) { for (let i = 0; i <= n; i++) { const u = dir > 0 ? i / n : 1 - i / n; c.lineTo(lerp(-w, w, u), y + (i % 2 ? a : -a)); } }
// half a shell: up = the hat (the pointed half), else the bowl it stands in. Origin at the broken edge's middle
function flShell(c, x, y, h, up, rot = 0) {
  const w = h * 0.385;
  actor(() => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(-w, 0);
    if (up) { c.bezierCurveTo(-w * 0.98, -h * 0.34, -w * 0.5, -h * 0.52, 0, -h * 0.52); c.bezierCurveTo(w * 0.5, -h * 0.52, w * 0.98, -h * 0.34, w, 0); flZig(c, w, 0, h * 0.045, 8, -1); }
    else { flZig(c, w, 0, h * 0.045, 8, 1); c.bezierCurveTo(w * 0.94, h * 0.3, w * 0.46, h * 0.44, 0, h * 0.44); c.bezierCurveTo(-w * 0.46, h * 0.44, -w * 0.94, h * 0.3, -w, 0); }
    c.closePath(); c.fillStyle = FLEGG.shell; c.fill(); c.restore(); });
  paint(() => { c.save(); c.translate(x, y); c.rotate(rot); const s = up ? -1 : 1; for (const [a, b, r] of [[-0.5, 0.18, 0.05], [0.1, 0.3, 0.06], [0.52, 0.16, 0.045], [-0.15, 0.13, 0.035], [0.3, 0.1, 0.03]]) ellipse(c, a * w * 1.3, s * b * h, r * h, r * h * 0.8, rgba(FLEGG.spot, 0.85), a); ellipse(c, -w * 0.45, s * h * 0.26, h * 0.03, h * 0.06, 'rgba(255,255,255,0.7)', 0.4); c.restore(); });
}

// ---------------------------------------------------------------- a hand seen from its edge: three clawed fingers, palm inward
// (0, 0) = the wrist, fingers up (-y); the palm faces +x (mirrored by the caller for the other hand). curl 0..1
function flRapHand(c, z, P, o = {}) {
  const cu0 = o.curl === undefined ? 0.3 : o.curl;
  c.save(); c.scale(z, z);
  // wing feathers off the back of the hand and the wrist, away from the palm
  for (let i = 5; i >= 0; i--) { c.save(); c.translate(-10, -14 + i * 17); c.rotate(-1.35 - i * 0.2 + (o.ruff || 0) * 0.06 * Math.sin(i)); rrect(c, -12, -118 + i * 5, 24, 122 - i * 5, 12); c.fillStyle = i % 2 ? P.wing : P.body; c.fill(); c.beginPath(); c.ellipse(0, -112 + i * 5, 12, 20, 0, 0, 7); c.fillStyle = P.tip || P.crest; c.fill(); c.restore(); }
  rrect(c, -26, -64, 48, 84, 22); c.fillStyle = P.body; c.fill();
  const fing = [[-8, -52, -0.14, 74], [4, -58, 0.05, 96], [14, -48, 0.26, 70]];
  for (const [fx, fy, a, L] of fing) {
    c.save(); c.translate(fx, fy); c.rotate(a + cu0 * 0.25);
    line(c, 0, 0, 0, -L * 0.55, 20, P.body); c.translate(0, -L * 0.55); c.rotate(cu0 * 0.8); line(c, 0, 0, 0, -L * 0.45, 17, P.body);
    c.beginPath(); c.moveTo(-9, -L * 0.45); c.quadraticCurveTo(-4, -L * 0.45 - 34, 24, -L * 0.45 - 40); c.quadraticCurveTo(10, -L * 0.45 - 16, 9, -L * 0.45); c.closePath(); c.fillStyle = P.claw || '#3A3350'; c.fill();
    c.restore();
  }
  paint(() => { c.beginPath(); c.moveTo(22, -56); c.quadraticCurveTo(4, -40, 4, -20); c.quadraticCurveTo(5, 8, 20, 14); c.lineTo(22, 6); c.closePath(); c.fillStyle = P.palm; c.fill(); });     // the palm: the paler inner side of the hand
  c.restore();
}

// ---------------------------------------------------------------- the hatchling (front view)
// o: {clap 0..1 (hands together), up 0..1 (hands raised), look [x, y], blink, mood 'happy' | 'awe' | 'sad' | 'proud' | 'yay', hat 0..1, squash,
// tilt, noLegs, wob}
function flBaby(c, x, y, s, t, o = {}) {
  const P = FLB, sq = o.squash || 0, cl = clamp(o.clap || 0), up = clamp(o.up === undefined ? 0.4 : o.up), mood = o.mood || 'happy', lk = o.look || [0, 0], bl = clamp(o.blink || 0);
  const bob = 4 * Math.sin(t * loopW(2.2));
  actor(() => {
    c.save(); c.translate(x, y); c.scale(s * (1 + 0.12 * sq), s * (1 - 0.14 * sq)); c.rotate(o.lean || 0);
    // tail tuft
    for (let i = 0; i < 4; i++) { c.save(); c.translate(52, -72); c.rotate(1.0 + i * 0.26 + 0.05 * Math.sin(t * 5 + i)); rrect(c, -10, -92, 20, 96, 10); c.fillStyle = i % 2 ? P.wing : P.body; c.fill(); c.restore(); }
    if (!o.noLegs) for (const k of [-1, 1]) { line(c, k * 30, -34, k * 34, -8, 17, P.foot); for (const d of [-20, 0, 20]) line(c, k * 34, -8, k * 34 + d, 4, 12, P.foot); }
    // body: a ball of down with a fringe
    for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2, px = 76 * Math.cos(a), py = -98 + 78 * Math.sin(a); c.beginPath(); c.moveTo(px - 15 * Math.sin(a), py + 15 * Math.cos(a)); c.lineTo(px + 24 * Math.cos(a), py + 24 * Math.sin(a) + 6); c.lineTo(px + 15 * Math.sin(a), py - 15 * Math.cos(a)); c.closePath(); c.fillStyle = P.body; c.fill(); }
    ellipse(c, 0, -98, 80, 80, P.body);
    c.restore();
  });
  paint(() => { c.save(); c.translate(x, y); c.scale(s * (1 + 0.12 * sq), s * (1 - 0.14 * sq)); c.rotate(o.lean || 0); ellipse(c, 0, -82, 50, 54, P.belly); for (const [a, b] of [[-14, -104], [14, -104], [0, -84], [-20, -76], [20, -76], [0, -58]]) { c.beginPath(); c.arc(a, b, 9, 0.2 * Math.PI, 0.8 * Math.PI); c.lineWidth = 3.5; c.strokeStyle = 'rgba(222,170,110,0.7)'; c.lineCap = 'round'; c.stroke(); } c.restore(); });
  actor(() => {
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, bob + 10 * sq); c.rotate((o.lean || 0) + (o.tilt || 0) * 0.4);
    // head
    c.save(); c.translate(0, -208); c.rotate(o.tilt || 0);
    for (let i = 0; i < 9; i++) { const a = -2.7 + i * 0.28, px = 92 * Math.cos(a), py = 76 * Math.sin(a); if (!(o.hat > 0.5 && Math.abs(a + 1.57) < 0.9)) { c.beginPath(); c.moveTo(px * 0.9 - 12, py * 0.9 + 4); c.lineTo(px * 1.2, py * 1.24); c.lineTo(px * 0.9 + 12, py * 0.9 + 4); c.closePath(); c.fillStyle = P.body; c.fill(); } }
    ellipse(c, 0, 0, 92, 80, P.body);
    c.restore(); c.restore();
  });
  // the face
  paint(() => {
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, bob + 10 * sq); c.rotate((o.lean || 0) + (o.tilt || 0) * 0.4); c.translate(0, -208); c.rotate(o.tilt || 0);
    ellipse(c, 0, 34, 50, 34, P.belly); ellipse(c, -56, 26, 14, 9, 'rgba(255,120,130,0.45)'); ellipse(c, 56, 26, 14, 9, 'rgba(255,120,130,0.45)');
    const big = mood === 'awe' || mood === 'sad' ? 1.14 : 1;
    for (const k of [-1, 1]) {
      const ex = k * 40, ey = -8, r = 31 * big;
      if (bl > 0.9 || mood === 'yay') { c.beginPath(); if (mood === 'yay') { c.arc(ex, ey + 8, 22, 1.12 * Math.PI, 1.88 * Math.PI); } else { c.moveTo(ex - 22, ey); c.quadraticCurveTo(ex, ey + 14, ex + 22, ey); } c.lineWidth = 9; c.strokeStyle = '#1D2A55'; c.lineCap = 'round'; c.stroke(); }
      else {
        circle(c, ex, ey, r + 4, '#1D2A55'); circle(c, ex, ey, r, P.eye); circle(c, ex + lk[0] * 8, ey + lk[1] * 8, r * 0.7, '#1A1430');
        circle(c, ex + lk[0] * 8 - 9, ey + lk[1] * 8 - 10, r * 0.28, '#FFF'); circle(c, ex + lk[0] * 8 + 8, ey + lk[1] * 8 + 9, r * 0.13, '#FFF');
        if (mood === 'sad') { circle(c, ex + lk[0] * 8 + 2, ey + lk[1] * 8 + 15, r * 0.24, 'rgba(180,230,255,0.9)'); line(c, ex - k * 22, ey - r - 16, ex + k * 20, ey - r - 5, 8, '#3F8FC6'); }
      }
    }
    circle(c, -11, 22, 4, '#3A4F7E'); circle(c, 11, 22, 4, '#3A4F7E');
    c.lineWidth = 6; c.strokeStyle = '#7A1E3A'; c.lineCap = 'round';
    if (mood === 'sad') { c.beginPath(); c.moveTo(-15, 52); c.quadraticCurveTo(0, 40, 15, 52); c.stroke(); }
    else if (mood === 'awe') { ellipse(c, 0, 48, 10, 13, '#7A1E3A'); ellipse(c, 0, 54, 6, 5, FLR.tongue); }
    else { c.beginPath(); c.moveTo(-26, 38); c.quadraticCurveTo(0, 74, 26, 38); c.closePath(); c.fillStyle = '#7A1E3A'; c.fill(); ellipse(c, 0, 53, 11, 6, FLR.tongue); for (const k of [-13, 13]) { c.beginPath(); c.moveTo(k - 6, 39); c.lineTo(k, 50); c.lineTo(k + 6, 39); c.closePath(); c.fillStyle = '#FFF'; c.fill(); } }
    c.restore();
  });
  if ((o.hat || 0) > 0.01) { const q = o.tilt || 0; c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, bob + 10 * sq); c.rotate((o.lean || 0) + q * 0.4); c.translate(0, -208); c.rotate(q); flShell(c, 0, -46, 235, true, 0.06); c.restore(); }
  // the arms last: small wings, palms facing each other whatever they do
  actor(() => {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.lean || 0);
    for (const k of [-1, 1]) {
      const sh = [k * 62, -124], hx = k * lerp(74, 13, E.inOutSine(cl)), hy = lerp(-76, -128, up), el = [k * 104, lerp(-82, -100, up)];
      line(c, sh[0], sh[1], el[0], el[1], 26, P.bodyDk); line(c, el[0], el[1], hx, hy, 23, P.body);
      c.save(); c.translate(hx, hy); c.scale(-k, 1); c.rotate(0.1); flRapHand(c, 0.44, P, { curl: 0.15 }); c.restore();
    }
    c.restore();
  });
}

// ---------------------------------------------------------------- mom, from the front
// (x, y) = the middle of her chest; s = 1: about 900 units from the crest to the chest. o: {apart (px: half the gap between her palms), hy (the
// hands' height from the chest), look, blink, narrow 0..1 (eyes narrowed), jaw 0..1, tilt, mood 'scan' | 'fierce' | 'puzzled' | 'joy', noHands, crest 0..1}
function flMom(c, x, y, s, t, o = {}) {
  const P = FLR, lk = o.look || [0, 0], bl = clamp(o.blink || 0), nr = clamp(o.narrow || 0), jw = clamp(o.jaw || 0), ti = o.tilt || 0, cr = o.crest === undefined ? 0.4 : o.crest;
  const br = 6 * Math.sin(t * loopW(2.0)), joy = o.mood === 'joy';
  actor(() => {
    c.save(); c.translate(x, y + br); c.scale(s, s);
    // shoulders and chest
    for (const k of [-1, 1]) ellipse(c, k * 150, 30, 120, 150, P.bodyDk, k * 0.25);
    c.beginPath(); c.moveTo(-230, 1300); c.lineTo(-222, 420); c.bezierCurveTo(-260, 120, -170, -90, -92, -170); c.lineTo(92, -170); c.bezierCurveTo(170, -90, 260, 120, 222, 420); c.lineTo(230, 1300); c.closePath(); c.fillStyle = P.body; c.fill();
    // the neck, thick with feathers
    c.beginPath(); c.moveTo(-112, -120); c.quadraticCurveTo(-88, -260, -100 + ti * 60, -400); c.lineTo(100 + ti * 60, -400); c.quadraticCurveTo(88, -260, 112, -120); c.closePath(); c.fillStyle = P.body; c.fill();
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const yy = -330 + i * 62, xx = k * (92 + i * 7); c.beginPath(); c.moveTo(xx - k * 14, yy - 26); c.lineTo(xx + k * 30, yy + 16); c.lineTo(xx - k * 14, yy + 26); c.closePath(); c.fillStyle = P.body; c.fill(); }
    c.restore();
  });
  paint(() => { c.save(); c.translate(x, y + br); c.scale(s, s); c.beginPath(); c.moveTo(-130, 1300); c.lineTo(-128, 420); c.bezierCurveTo(-160, 120, -112, -60, -62 + ti * 20, -190); c.quadraticCurveTo(-50 + ti * 40, -290, -58 + ti * 60, -380); c.lineTo(58 + ti * 60, -380); c.quadraticCurveTo(50 + ti * 40, -290, 62 + ti * 20, -190); c.bezierCurveTo(112, -60, 160, 120, 128, 420); c.lineTo(130, 1300); c.closePath(); c.fillStyle = P.belly; c.fill();
    c.lineWidth = 7; c.strokeStyle = 'rgba(214,160,96,0.65)'; c.lineCap = 'round'; for (let r = -4; r < 8; r++) for (let i = -2; i <= 2; i++) { const px = i * 36 + (r % 2 ? 18 : 0), py = -70 + r * 58; if (Math.abs(px) < (r < 0 ? 40 : 56 + r * 11)) { c.beginPath(); c.arc(px, py, 15, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); } } c.restore(); });
  const headX = ti * 60, headY = -470;
  actor(() => {
    c.save(); c.translate(x, y + br); c.scale(s, s); c.translate(headX, headY); c.rotate(ti);
    // the crest
    for (let i = -3; i <= 3; i++) { c.save(); c.translate(i * 22, -76); c.rotate(i * (0.16 + 0.12 * cr) + 0.03 * Math.sin(t * 4 + i)); const L = 150 + 50 * cr - Math.abs(i) * 20; c.beginPath(); c.moveTo(-15, 20); c.quadraticCurveTo(-26, -L * 0.6, 0, -L); c.quadraticCurveTo(26, -L * 0.6, 15, 20); c.closePath(); c.fillStyle = i % 2 ? P.crestDk : P.crest; c.fill(); c.restore(); }
    // jaw, then the skull and the long snout coming at us
    if (jw > 0.02) { c.beginPath(); c.moveTo(-74, 70); c.quadraticCurveTo(-60, 150 + 90 * jw, 0, 166 + 96 * jw); c.quadraticCurveTo(60, 150 + 90 * jw, 74, 70); c.closePath(); c.fillStyle = P.bodyDk; c.fill(); }
    c.beginPath(); c.moveTo(0, -112); c.bezierCurveTo(96, -112, 150, -62, 142, 2); c.bezierCurveTo(136, 48, 92, 62, 84, 104); c.bezierCurveTo(76, 158, 42, 172, 0, 172); c.bezierCurveTo(-42, 172, -76, 158, -84, 104); c.bezierCurveTo(-92, 62, -136, 48, -142, 2); c.bezierCurveTo(-150, -62, -96, -112, 0, -112); c.closePath(); c.fillStyle = P.body; c.fill();
    c.restore();
  });
  paint(() => {
    c.save(); c.translate(x, y + br); c.scale(s, s); c.translate(headX, headY); c.rotate(ti);
    if (jw > 0.02) { c.beginPath(); c.moveTo(-60, 150); c.quadraticCurveTo(0, 176, 60, 150); c.quadraticCurveTo(48, 150 + 84 * jw, 0, 158 + 92 * jw); c.quadraticCurveTo(-48, 150 + 84 * jw, -60, 150); c.closePath(); c.fillStyle = P.mouth; c.fill(); ellipse(c, 0, 160 + 62 * jw, 26, 16 * jw + 4, P.tongue); }
    // the snout's lighter top, the nostrils, the lip line and teeth
    c.beginPath(); c.moveTo(-34, -40); c.quadraticCurveTo(-52, 60, -48, 120); c.quadraticCurveTo(0, 146, 48, 120); c.quadraticCurveTo(52, 60, 34, -40); c.closePath(); c.fillStyle = rgba(P.bodyLt, 0.75); c.fill();
    ellipse(c, -22, 118, 9, 13, '#12305E', 0.3); ellipse(c, 22, 118, 9, 13, '#12305E', -0.3);
    for (let i = -3; i <= 3; i++) { const px = i * 20, py = 163 - Math.abs(i) * 6; c.beginPath(); c.moveTo(px - 9, py - 4); c.lineTo(px, py + 19); c.lineTo(px + 9, py - 4); c.closePath(); c.fillStyle = P.teeth; c.fill(); }
    c.beginPath(); c.moveTo(-80, 118); c.quadraticCurveTo(-60, 164, 0, 170); c.quadraticCurveTo(60, 164, 80, 118); if (joy) { c.moveTo(-80, 118); c.quadraticCurveTo(-98, 108, -106, 88); c.moveTo(80, 118); c.quadraticCurveTo(98, 108, 106, 88); } c.lineWidth = 7; c.strokeStyle = '#12305E'; c.lineCap = 'round'; c.stroke();
    // eyes out at the sides, slit pupils, orange feather brows
    for (const k of [-1, 1]) {
      const ex = k * 88, ey = -22, open = joy ? 0.9 : 1 - 0.52 * nr;
      ellipse(c, ex, ey, 45, 45 * open + 4, '#0E2450', k * 0.2);
      ellipse(c, ex, ey, 39, 39 * open, P.eye, k * 0.2);
      if (bl > 0.85) { ellipse(c, ex, ey, 40, 40 * open, P.bodyDk, k * 0.2); line(c, ex - 34, ey + 6, ex + 34, ey + 6, 7, '#0E2450'); }
      else { ellipse(c, ex + lk[0] * 14, ey + lk[1] * 13, joy || o.mood === 'puzzled' ? 20 : 11, Math.min(31, 34 * open), P.pupil); circle(c, ex + lk[0] * 14 - 8, ey + lk[1] * 13 - 11 * open, 7, '#FFF'); }
      const bt = o.mood === 'puzzled' ? (k > 0 ? -22 : 4) : joy ? -16 : 10 + 10 * nr;
      c.beginPath(); c.moveTo(ex - k * 52, ey - 32 * open + bt * 0.9); c.quadraticCurveTo(ex, ey - 62 * open + bt * 0.3, ex + k * 56, ey - 44 * open - bt * 0.6); c.lineWidth = 19; c.strokeStyle = P.crest; c.lineCap = 'round'; c.stroke();
    }
    c.restore();
  });
  if (!o.noHands) flMomHands(c, x, y + br, s, t, o);
  return { head: [x + headX * s, y + br + headY * s] };
}
// her arms: always with the palms toward each other
function flMomHands(c, x, y, s, t, o = {}) {
  const P = FLR, ap = o.apart === undefined ? 200 : o.apart, hy = o.hy === undefined ? -60 : o.hy, z = o.hz || 1.45;
  actor(() => {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (const k of [-1, 1]) {
      const sh = [k * 178, -20], hx = k * (ap + 26 * z), el = [k * Math.max(330, ap + 150), 190];
      line(c, sh[0], sh[1], el[0], el[1], 78, P.bodyDk);
      for (let i = 0; i < 5; i++) { const u = i / 5, px = lerp(el[0], hx, u), py = lerp(el[1], hy + 40, u); c.save(); c.translate(px, py); c.rotate(k * (2.3 - 0.16 * i)); rrect(c, -16, -150, 32, 156, 16); c.fillStyle = i % 2 ? P.wing : P.body; c.fill(); ellipse(c, 0, -140, 16, 24, P.tip); c.restore(); }
      line(c, el[0], el[1], hx, hy + 40, 62, P.body);
      c.save(); c.translate(hx, hy + 20); c.scale(-k, 1); c.rotate(o.open || 0); flRapHand(c, z, P, { curl: o.curl === undefined ? 0.25 : o.curl }); c.restore();
    }
    c.restore();
  });
}

// ---------------------------------------------------------------- mom in profile, facing right
// (x, y) = the hip; the ground is 330 s below. o: {neck (rad, + = head down/forward), head (rad), jaw, look [x, y], narrow, blink, reach 0..1 (arms
// forward), clap 0..1, walk (phase), glassArm (leave the near arm out), crest}
function flRaptor(c, x, y, s, t, o = {}) {
  const P = FLR, ph = o.walk || 0, nk = o.neck || 0, br = 5 * Math.sin(t * loopW(2.0));
  const leg = (sd, col, foot) => {
    const a = 0.32 * Math.sin(ph + sd); c.save(); c.translate(sd ? 26 : -4, 6); c.rotate(a);
    c.beginPath(); c.moveTo(-72, -46); c.quadraticCurveTo(-78, 82, 10, 132); c.lineTo(56, 112); c.quadraticCurveTo(92, 26, 66, -46); c.closePath(); c.fillStyle = col; c.fill();
    c.translate(30, 118); c.rotate(0.62 - a * 0.6); line(c, 0, 0, 0, 108, 34, col); c.translate(0, 108); c.rotate(-0.95 - a * 0.4); line(c, 0, 0, 0, 98, 25, foot); c.translate(0, 98); c.rotate(0.33);
    line(c, 0, 0, 62, 6, 21, foot); line(c, 0, 0, 44, 14, 19, foot);
    c.beginPath(); c.moveTo(8, -14); c.quadraticCurveTo(24, -62, 60, -54); c.quadraticCurveTo(40, -40, 30, -8); c.closePath(); c.fillStyle = P.claw; c.fill();   // the raised sickle claw
    for (const [px, py] of [[62, 6], [44, 14]]) { c.beginPath(); c.moveTo(px, py - 10); c.lineTo(px + 26, py + 8); c.lineTo(px, py + 10); c.closePath(); c.fillStyle = P.claw; c.fill(); }
    c.restore();
  };
  const arm = (dy, col, front) => {
    const rc = clamp(o.reach || 0), wv = 0.05 * Math.sin(t * 6 + dy), sh = [196, -44 + dy], a1 = lerp(1.25, 0.72, rc) + wv, e = [sh[0] + Math.cos(a1) * 92, sh[1] + Math.sin(a1) * 92], a2 = lerp(-0.15, -0.38, rc) + wv, w = [e[0] + Math.cos(a2) * 96, e[1] + Math.sin(a2) * 96];
    for (let i = 0; i < 7; i++) { const u = i / 6, px = lerp(e[0], w[0], u), py = lerp(e[1], w[1], u); c.save(); c.translate(px, py); c.rotate(2.5 + 0.12 * i + wv); rrect(c, -12, -118 - 10 * Math.sin(u * 3), 24, 124, 12); c.fillStyle = i % 2 ? P.wing : P.body; c.fill(); ellipse(c, 0, -112, 12, 20, P.tip); c.restore(); }
    line(c, sh[0], sh[1], e[0], e[1], 48, col); line(c, e[0], e[1], w[0], w[1], 38, col);
    for (const d of [-0.32, 0, 0.32]) { const f = [w[0] + Math.cos(a2 + d) * 52, w[1] + Math.sin(a2 + d) * 52]; line(c, w[0], w[1], f[0], f[1], 17, col); c.beginPath(); c.moveTo(f[0] - 6, f[1] - 9); c.quadraticCurveTo(f[0] + 30, f[1] - 6, f[0] + 30, f[1] + 24); c.quadraticCurveTo(f[0] + 8, f[1] + 14, f[0] - 4, f[1] + 9); c.closePath(); c.fillStyle = P.claw; c.fill(); }
  };
  actor(() => {
    c.save(); c.translate(x, y + br); c.scale(s, s);
    leg(Math.PI, P.bodyDk, P.footDk); arm(-16, P.bodyDk, false);
    // the tail: long and stiff, a fan of feathers at the end
    const tw = 16 * Math.sin(t * loopW(1.6));
    for (let i = 0; i < 6; i++) { c.save(); c.translate(-470 + i * 26, -70 + tw * (0.9 - i * 0.05)); c.rotate(-1.95 + i * 0.17); rrect(c, -17, -190, 34, 200, 17); c.fillStyle = i % 2 ? P.crest : P.wing; c.fill(); c.restore(); }
    c.beginPath(); c.moveTo(-40, -92); c.quadraticCurveTo(-260, -112, -500, -84 + tw); c.quadraticCurveTo(-260, -36, -40, 52); c.closePath(); c.fillStyle = P.body; c.fill();
    // the body
    c.beginPath(); c.moveTo(-96, -70); c.bezierCurveTo(0, -150, 160, -140, 236, -84); c.bezierCurveTo(280, -30, 240, 60, 160, 78); c.bezierCurveTo(40, 104, -70, 82, -104, 24); c.closePath(); c.fillStyle = P.body; c.fill();
    for (let i = 0; i < 7; i++) { const px = -60 + i * 38, py = 74 + 8 * Math.sin(i); c.beginPath(); c.moveTo(px - 20, py - 18); c.lineTo(px - 12, py + 24); c.lineTo(px + 18, py - 14); c.closePath(); c.fillStyle = P.body; c.fill(); }
    leg(0, P.body, P.foot);                                                   // straight after the body: one shape, no seam at the hip
    // neck and head
    c.save(); c.translate(206, -84); c.rotate(nk);
    c.beginPath(); c.moveTo(-74, 6); c.bezierCurveTo(-30, -90, -8, -150, 24, -214); c.lineTo(112, -178); c.bezierCurveTo(80, -110, 70, -40, 34, 66); c.closePath(); c.fillStyle = P.body; c.fill();
    c.translate(70, -196); c.rotate((o.head || 0) - nk);
    for (let i = 0; i < 6; i++) { c.save(); c.translate(-46 + i * 9, -46 - i * 4); c.rotate(-1.15 + i * 0.2 + 0.04 * Math.sin(t * 5 + i)); const L = 128 - i * 8; c.beginPath(); c.moveTo(-12, 10); c.quadraticCurveTo(-20, -L * 0.6, 0, -L); c.quadraticCurveTo(20, -L * 0.6, 12, 10); c.closePath(); c.fillStyle = i % 2 ? P.crestDk : P.crest; c.fill(); c.restore(); }
    const jw = clamp(o.jaw || 0) * 0.42;
    c.save(); c.translate(-6, 26); c.rotate(jw); c.beginPath(); c.moveTo(-30, -14); c.lineTo(196, 6); c.quadraticCurveTo(200, 26, 172, 30); c.quadraticCurveTo(60, 42, -30, 26); c.closePath(); c.fillStyle = P.bodyDk; c.fill(); c.restore();
    c.beginPath(); c.moveTo(-66, -4); c.quadraticCurveTo(-62, -66, 10, -72); c.quadraticCurveTo(70, -72, 116, -40); c.quadraticCurveTo(178, -28, 210, -8); c.quadraticCurveTo(222, 14, 196, 24); c.lineTo(10, 30); c.quadraticCurveTo(-58, 34, -66, -4); c.closePath(); c.fillStyle = P.body; c.fill();
    c.restore();
    if (!o.glassArm) arm(0, P.body, true);
    c.restore();
  });
  paint(() => {
    c.save(); c.translate(x, y + br); c.scale(s, s);
    c.beginPath(); c.moveTo(-60, 52); c.bezierCurveTo(30, 84, 140, 66, 196, 20); c.lineWidth = 38; c.lineCap = 'round'; c.strokeStyle = rgba(P.belly, 0.95); c.stroke();
    for (let i = 0; i < 5; i++) line(c, -20 + i * 44, -116 + 3 * i, -30 + i * 44, -72, 15, rgba(P.wing, 0.7));
    for (let i = 0; i < 5; i++) line(c, -110 - i * 66, -84 + 2 * i, -118 - i * 66, -48 - 4 * i, 13, rgba(P.wing, 0.7));
    c.translate(206, -84); c.rotate(nk); c.beginPath(); c.moveTo(106, -170); c.bezierCurveTo(74, -106, 66, -38, 30, 64); c.lineTo(-22, 66); c.bezierCurveTo(22, -30, 34, -104, 66, -176); c.closePath(); c.fillStyle = P.belly; c.fill();
    c.translate(70, -196); c.rotate((o.head || 0) - nk);
    for (let i = 0; i < 8; i++) { const px = 40 + i * 20; c.beginPath(); c.moveTo(px - 7, 25); c.lineTo(px + 1, 40); c.lineTo(px + 8, 25); c.closePath(); c.fillStyle = P.teeth; c.fill(); }
    line(c, 8, 26, 204, 22, 6, '#12305E'); ellipse(c, 194, -8, 8, 5, '#12305E', 0.3);
    const nr = clamp(o.narrow || 0), lk = o.look || [1, 0], op = 1 - 0.5 * nr;
    ellipse(c, 34, -28, 31, 31 * op + 3, '#0E2450'); ellipse(c, 34, -28, 26, 26 * op, P.eye);
    if ((o.blink || 0) > 0.85) { ellipse(c, 34, -28, 27, 27 * op, P.bodyDk); line(c, 12, -24, 56, -24, 5, '#0E2450'); }
    else { ellipse(c, 34 + 8 * lk[0], -28 + 8 * lk[1], o.wide ? 13 : 8, 21 * op, P.pupil); circle(c, 29 + 8 * lk[0], -36 + 8 * lk[1], 5, '#FFF'); }
    c.beginPath(); c.moveTo(-2, -56 + 16 * nr); c.quadraticCurveTo(30, -76 + 16 * nr, 72, -44 + 10 * nr); c.lineWidth = 14; c.strokeStyle = P.crest; c.stroke();
    c.restore();
  });
}

// ---------------------------------------------------------------- her arm as glass: two bones like stiff legs in boots that will not cross
// elbow at (x, y), hanging down; z = scale (1: the forearm is 560 px long). o: {k glass 0..1, try -1..1 (the strain), glow, squeeze}
function flStiff(c, x, y, z, t, o = {}) {
  const P = FLR, k = clamp(o.k === undefined ? 1 : o.k), tr = o.try || 0, L = 560;
  actor(() => {
    c.save(); c.translate(x, y); c.scale(z, z); c.rotate(o.rot || 0);
    if (!o.noUpper) line(c, -70, -300, 0, -6, 200, P.bodyDk);
    // wing feathers off the back of the arm (her outer side), long ones low
    for (let i = 0; i < 9; i++) { const u = i / 8; c.save(); c.translate(70, 20 + u * 560); c.rotate(-1.12 + 0.62 * u + 0.018 * Math.sin(t * 4 + i)); const LL = 250 + 150 * Math.sin(u * 2.4); rrect(c, -25, 0, 50, LL, 25); c.fillStyle = i % 2 ? P.wing : P.body; c.fill(); ellipse(c, 0, LL - 22, 25, 42, P.tip); c.restore(); }
    c.beginPath(); c.moveTo(-108, -30); c.bezierCurveTo(-140, 200, -96, 420, -78, L); c.lineTo(78, L); c.bezierCurveTo(98, 420, 140, 200, 112, -30); c.quadraticCurveTo(0, -110, -108, -30); c.closePath(); c.fillStyle = P.body; c.fill();
    // the hand, edge on: the palm looks sideways (to the left)
    rrect(c, -74, L - 40, 142, 150, 52); c.fillStyle = P.body; c.fill();
    for (const [fx, a, l] of [[-40, 0.2, 160], [6, 0.02, 200], [46, -0.16, 158]]) { c.save(); c.translate(fx, L + 90); c.rotate(a); line(c, 0, 0, 0, l * 0.62, 42, P.body); c.translate(0, l * 0.62); c.rotate(0.35); line(c, 0, 0, 0, l * 0.36, 35, P.body); c.beginPath(); c.moveTo(-18, l * 0.36); c.quadraticCurveTo(-14, l * 0.36 + 62, -58, l * 0.36 + 84); c.quadraticCurveTo(10, l * 0.36 + 80, 18, l * 0.36); c.closePath(); c.fillStyle = P.claw; c.fill(); c.restore(); }
    c.restore();
  });
  paint(() => { c.save(); c.translate(x, y); c.scale(z, z); c.rotate(o.rot || 0); 
    if (k > 0.01) { c.globalAlpha = 0.93 * k; c.beginPath(); c.moveTo(-98, -26); c.bezierCurveTo(-128, 200, -86, 420, -68, L + 10); c.lineTo(68, L + 10); c.bezierCurveTo(88, 420, 128, 200, 102, -26); c.quadraticCurveTo(0, -96, -98, -26); c.closePath(); const g = c.createLinearGradient(-120, 0, 120, 0); g.addColorStop(0, '#2B2A78'); g.addColorStop(0.5, '#4C49B4'); g.addColorStop(1, '#2B2A78'); c.fillStyle = g; c.fill(); c.lineWidth = 9; c.strokeStyle = '#CFE6FF'; c.stroke(); }
    c.restore(); });
  if (k > 0.3) {
    const sh = 7 * tr * Math.sin(t * 46), sh2 = 5 * tr * Math.sin(t * 46 + 2), s = z, rot = o.rot || 0, W2 = (px, py) => [x + (px * Math.cos(rot) - py * Math.sin(rot)) * s, y + (px * Math.sin(rot) + py * Math.cos(rot)) * s, s, 0];
    const bone = (x0, x1, r0, r1, bow, sk) => { const S = []; for (let i = 0; i <= 26; i++) { const v = i / 26, q = W2(lerp(x0, x1, v) + bow * Math.sin(Math.PI * v) + sk * v, lerp(0, L - 26, v)); q.r = (lerp(r0, r1, Math.pow(v, 1.2)) + 9 * Math.exp(-Math.pow(v / 0.05, 2))) * s; S.push(q); } return S; };
    const U = bone(42, 40, 34, 27, 14, sh2), R = bone(-42, -40, 24, 30, -9, sh + 13 * tr);
    actor(() => { flBoneDraw(c, U, FLC.bone, FLC.boneDk, o.glow || 0); flShoe(c, U[26], rot, k, 1.75 * s, 1, FL_BOOT); });
    actor(() => { flBoneDraw(c, R, FLC.bone2, FLC.boneDk, o.glow || 0); flShoe(c, R[26], rot - 0.12 * tr, k, 1.75 * s, -1, FL_BOOT); });
  }
}

// her side in a close-up, at the left of the frame: blue feathers in rows, the cream front at the edge (screen space)
function flFlank(c, t) {
  const P = FLR, b = 5 * Math.sin(t * loopW(2.0));
  actor(() => { c.beginPath(); c.moveTo(-80, -60); c.lineTo(700, -60); c.bezierCurveTo(690, 220, 560, 470, 455, 760 + b); c.bezierCurveTo(390, 960, 330, 1240, 330, 1980); c.lineTo(-80, 1980); c.closePath(); c.fillStyle = P.body; c.fill();
    for (let i = 0; i < 9; i++) { const y = 700 + i * 130 + b, x = 470 - 150 * (1 - Math.exp(-i * 0.32)); c.beginPath(); c.moveTo(x - 60, y - 60); c.lineTo(x + 34, y + 34); c.lineTo(x - 70, y + 60); c.closePath(); c.fillStyle = P.body; c.fill(); } });
  paint(() => { c.beginPath(); c.moveTo(-80, 120); c.bezierCurveTo(150, 300, 150, 900, 110, 1980); c.lineTo(-80, 1980); c.closePath(); c.fillStyle = P.belly; c.fill();
    c.lineCap = 'round'; c.lineWidth = 9; for (let r = 0; r < 16; r++) for (let i = 0; i < 6; i++) { const x = 175 + i * 74 + (r % 2 ? 37 : 0), y = 90 + r * 112; if (x > (y < 700 ? 640 - y * 0.32 : 420 - (y - 700) * 0.12)) continue; c.beginPath(); c.arc(x, y, 30, 0.15 * Math.PI, 0.85 * Math.PI); c.strokeStyle = rgba(P.wing, 0.55); c.stroke(); } });
}

// what SHE sees: her own two arms coming up from the bottom corners, palms facing each other (screen space). (cx, cy) = between the wrists;
// ap = half the gap between the palms (px); up 0..1 (they rise into the frame); snout: the tip of her own nose at the bottom
function flPovHands(c, cx, cy, z, t, o = {}) {
  const P = FLR, ap = o.ap, dy = (1 - clamp(o.up === undefined ? 1 : o.up)) * 900;
  actor(() => {
    for (const k of [-1, 1]) {
      const wx = cx + k * (ap + 30 * z), wy = cy + dy + 22 * z, ex = cx + k * (ap + 300 + 60 * z), ey = cy + dy + 640;
      for (let i = 0; i < 7; i++) { const u = i / 6.5, px = lerp(ex, wx, u), py = lerp(ey, wy, u); c.save(); c.translate(px, py); c.rotate(k * (1.72 - 0.10 * i + 0.02 * Math.sin(t * 5 + i))); rrect(c, -24, -250, 48, 262, 24); c.fillStyle = i % 2 ? P.wing : P.body; c.fill(); ellipse(c, 0, -230, 24, 38, P.tip); c.restore(); }
      line(c, ex, ey, wx, wy, 98, P.bodyDk); line(c, lerp(ex, wx, 0.35), lerp(ey, wy, 0.35), wx, wy, 88, P.body);
      c.save(); c.translate(wx, wy); c.scale(-k, 1); c.rotate(k * 0 + (o.tilt || 0)); flRapHand(c, z, P, { curl: 0.10 }); c.restore();
    }
  });
  if (o.snout) { const sy = 1760 + 8 * Math.sin(t * 2) + (o.nod || 0); actor(() => { c.beginPath(); c.moveTo(300, 2000); c.bezierCurveTo(330, sy - 60, 420, sy - 150, 540, sy - 150); c.bezierCurveTo(660, sy - 150, 750, sy - 60, 780, 2000); c.closePath(); c.fillStyle = P.body; c.fill(); }); paint(() => { for (const s of [-1, 1]) ellipse(c, 540 + s * 44, sy - 96, 14, 22, '#12305E', s * 0.4); ellipse(c, 540, sy - 60, 60, 70, rgba(P.bodyLt, 0.5)); }); }
}
