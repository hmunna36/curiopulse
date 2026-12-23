// hp_cast.js — There's a HOLE in Your Phone 🕳️ (19 Dec 2026). Loaded after worldkit.js and before hp_world.js.
// What is new here (borrow it):
// - `hpHole`: a cartoon portable HOLE (a black disc with a rim and a lit far wall) that can sit on a phone, on a forehead
//   or in a coat; `hpPeel` peels it off like a sticker (a circle folded over a moving line, its grey underside showing);
// - `hpFist`: a hand curled into a telescope, seen from the front, his eye inside the tunnel (`curl` 0..1 closes it);
//   `hpPhoneBack` (the back of a phone, a hole with his eye in it) and `hpPhoneGrip` (the hand round its edge);
//   `hpHero`: the hiker doing the test with all of that on his own layer (phone, fist, the hole in his forehead with the
//   brain looking out, a mouth of its own that can sit beside the phone);
// - `hpRac`: pinky-bend's raccoon as a phone doctor: white coat, head mirror, a talking mouth, free arms (a target and a
//   paw each), a coat that opens on a lining full of holes with price tags;
// - `hpCat`: a gold lucky cat that waves; `hpBrain`: blind-spot's brain, with a pointing finger and scissors.
// Units: the rig's (a head is 128 wide) unless a line says otherwise. Nothing here is timed.
'use strict';

const HPC = {
  skin: PAL.skin, skinSh: PAL.skinSh, skinHi: PAL.skinHi, skinDk: '#A65B40', nail: '#FFE3D3',
  coat: PAL.coat, coatSh: PAL.coatSh,
  ph: '#7A5CFF', phSh: '#5A3FE0', phDk: '#2C1F86', phHi: '#B9A8FF', lens: '#14122A',
  hole: '#0A0914', wall: '#473C86', rim: '#8E86C8', under: '#6B659E', underSh: '#4B467A',
  gold: '#FFB92E', goldSh: '#D98718', goldHi: '#FFE596', red: '#EE3B4C', cream: '#FFF3DA',
  white: '#F7F8FD', whiteSh: '#CFD6E8', line: '#2B2D38',
  fur: '#8E96AC', furSh: '#6C738A', belly: '#D9DCE6', mask: '#23242E', earIn: '#E7B7C0', nose: '#191920',
  paw: '#33343F', pawHi: '#565869', ring: '#2B2D38', tongue: '#F0707C', mouth: '#4A1420',
};
const hpN = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };

// ---------------------------------------------------------------- the hole
function hpBlob(c, rx, ry, jig = 0, ph = 0) {
  c.beginPath();
  for (let i = 0; i <= 44; i++) {
    const a = (i / 44) * Math.PI * 2, r = 1 + 0.016 * Math.sin(3 * a + 1.1) + 0.010 * Math.sin(5 * a + 0.4) + jig * Math.sin(2 * a + ph);
    const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r;
    if (i) c.lineTo(x, y); else c.moveTo(x, y);
  }
  c.closePath();
}
// o: {k: 0..1+ open, rot, sx, sy, jig, ph, rim (width), inside: (c, rx, ry) => what is in it}
function hpHole(c, x, y, rx, ry, o = {}) {
  const k = o.k === undefined ? 1 : o.k;
  if (k <= 0.02) return;
  const jig = o.jig || 0, ph = o.ph || 0, rim = o.rim === undefined ? rx * 0.085 : o.rim;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(k * (o.sx || 1), k * (o.sy || 1));
  hpBlob(c, rx + rim, ry + rim, jig, ph); c.fillStyle = HPC.rim; c.fill();
  hpBlob(c, rx, ry, jig, ph); c.fillStyle = HPC.hole; c.fill();
  paint(() => {
    c.save(); hpBlob(c, rx, ry, jig, ph); c.clip();
    hpBlob(c, rx, ry, jig, ph); c.fillStyle = HPC.wall; c.fill();
    ellipse(c, rx * 0.03, -ry * 0.13, rx * 0.985, ry * 0.94, HPC.hole);
    if (o.inside) o.inside(c, rx, ry);
    c.restore();
  });
  c.restore();
}
// the hole peeled off like a sticker: u 0..1; ang: the direction it is pulled in. Returns the tip the paw holds.
function hpPeel(c, x, y, R, u, ang) {
  const f = lerp(R, -R, clamp(u)), big = R * 3;
  c.save(); c.translate(x, y); c.rotate(ang);
  // what is still stuck (the side the pull has not reached)
  c.save(); c.beginPath(); c.rect(-big, -big, big + f, big * 2); c.clip();
  circle(c, 0, 0, R * 1.08, HPC.rim); circle(c, 0, 0, R, HPC.hole);
  paint(() => { c.save(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip(); circle(c, 0, 0, R, HPC.wall); c.rotate(-ang); circle(c, 0, -R * 0.13, R * 0.97, HPC.hole); c.restore(); });
  c.restore();
  // the part folded over the line
  if (u > 0.01) {
    c.save(); c.beginPath(); c.rect(-big, -big, big + f, big * 2); c.clip();
    paint(() => { c.beginPath(); c.arc(0, 0, R * 1.04, 0, 7); c.clip(); const g = c.createLinearGradient(f - R * 0.5, 0, f, 0); g.addColorStop(0, 'rgba(5,4,16,0)'); g.addColorStop(1, 'rgba(5,4,16,0.45)'); c.fillStyle = g; c.fillRect(f - R * 0.5, -big, R * 0.5, big * 2); });
    const g2 = c.createLinearGradient(2 * f - R, 0, f, 0); g2.addColorStop(0, '#9A94CC'); g2.addColorStop(0.6, HPC.under); g2.addColorStop(1, HPC.underSh);
    c.beginPath(); c.arc(2 * f, 0, R * 1.08, 0, 7); c.fillStyle = g2; c.fill();
    c.restore();
  }
  c.restore();
  const tx = 2 * f - R * 1.02;
  return [x + Math.cos(ang) * tx, y + Math.sin(ang) * tx];
}

// ---------------------------------------------------------------- eyes and mouths
// an eye like the rig's, at any size: r = half its width. o: {look: [x, y], shut: 0..1, open: 1, pupil: 1, lid: colour}
function hpEye(c, x, y, r, o = {}) {
  const sh = clamp(o.shut || 0), ry = r * 1.14 * (o.open || 1), lk = o.look || [0, 0], lid = o.lid || mixH(HPC.skin, HPC.skinSh, 0.35);
  if (sh > 0.93) {
    ellipse(c, x, y, r * 1.04, r * 1.1, lid);
    c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y + r * 0.78, x + r, y); c.lineWidth = r * 0.26; c.lineCap = 'round'; c.strokeStyle = '#5A2E22'; c.stroke();
    for (const s of [-1, 0, 1]) line(c, x + s * r * 0.6, y + r * (s ? 0.30 : 0.42), x + s * r * 0.82, y + r * (s ? 0.62 : 0.80), r * 0.15, '#5A2E22');
    return;
  }
  ellipse(c, x, y, r, ry, '#FFFFFF');
  const px = x + lk[0] * r * 0.36, py = y + lk[1] * ry * 0.34, pr = r * 0.55 * (o.pupil || 1);
  circle(c, px, py, pr, '#15132A');
  circle(c, px - pr * 0.32, py - pr * 0.38, pr * 0.36, '#FFFFFF'); circle(c, px + pr * 0.34, py + pr * 0.4, pr * 0.16, 'rgba(255,255,255,0.75)');
  if (sh > 0.01) {
    c.save(); c.beginPath(); c.ellipse(x, y, r * 1.06, ry * 1.06, 0, 0, 7); c.clip();
    const yl = y - ry * 1.06 + 2.12 * ry * sh;
    c.fillStyle = lid; c.fillRect(x - r * 1.2, y - ry * 1.2, r * 2.4, yl - (y - ry * 1.2));
    line(c, x - r * 1.1, yl, x + r * 1.1, yl, r * 0.24, '#6A3526');
    c.restore();
  }
}
// a mouth of its own (his, beside the phone): kind o | flat | grin | gasp | wavy | grit; k = how far open
function hpMouth(c, x, y, kind, k = 1, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (kind === 'o' || kind === 'gasp') {
    const rx = (kind === 'gasp' ? 13 : 8) * (0.6 + 0.4 * k), ry = (kind === 'gasp' ? 19 : 11) * k + 2;
    ellipse(c, 0, 0, rx, ry, PAL.mouth); ellipse(c, 0, ry * 0.55, rx * 0.66, ry * 0.36, PAL.tongue);
  } else if (kind === 'grin') {
    c.beginPath(); c.moveTo(-24, -7); c.quadraticCurveTo(0, 4 + 24 * k, 24, -7); c.closePath(); c.fillStyle = PAL.mouth; c.fill();
    c.save(); c.clip(); c.fillStyle = '#FFFFFF'; c.fillRect(-26, -9, 52, 8); ellipse(c, 0, 13 * k, 10, 5, PAL.tongue); c.restore();
  } else if (kind === 'grit') {
    rrect(c, -20, -8, 40, 17, 7); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3.2; c.strokeStyle = PAL.mouth; c.stroke(); line(c, -18, 1, 18, 1, 2.4, PAL.mouth);
    for (const q of [-9, 1, 11]) line(c, q, -7, q, 8, 1.8, 'rgba(90,21,34,0.6)');
  } else {
    c.beginPath(); c.moveTo(-15, 0);
    if (kind === 'wavy') { c.bezierCurveTo(-8, -8, -3, 8, 2, 0); c.bezierCurveTo(7, -8, 11, 7, 16, 0); } else c.quadraticCurveTo(0, 3 + 7 * k, 15, 0);
    c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = PAL.mouth; c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------- the telescope fist (origin = the tunnel's centre; wrist at lower LEFT; mirror it for his left hand)
function hpFist(c, o = {}) {
  const cu = clamp(o.curl === undefined ? 1 : o.curl), R = 20 + 8 * (1 - cu), dk = HPC.skinDk, wr = o.wrist || [-21, 40];
  const sweep = (i) => { const ci = clamp(cu * 1.3 - 0.1 * i), a0 = Math.PI * 0.90; return { r: R + i * 0.8 + 5 * (1 - ci), a0, a1: a0 + Math.PI * lerp(0.80, 1.60, ci) }; };
  const arc = (i, w, col) => { const q = sweep(i); c.lineCap = 'round'; c.beginPath(); c.arc(-i * 2.2, -i * 2.8, q.r, q.a0, q.a1); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  // the hand itself, up from the wrist, then the three fingers behind (only their outer edges show)
  line(c, wr[0], wr[1], -13, 13, 33, dk); line(c, wr[0], wr[1], -13, 13, 29.6, HPC.skin);
  for (let i = 3; i >= 1; i--) { arc(i, 14, dk); arc(i, 11.2, mixH(HPC.skin, HPC.skinSh, 0.16 * i)); }
  // the tunnel through it, his eye at the far end
  circle(c, 0, 0, R + 1, '#4A1E18');
  paint(() => {
    const g = c.createRadialGradient(0, 3, 2, 0, 0, R); g.addColorStop(0, '#1B0B0C'); g.addColorStop(0.62, '#2A100F'); g.addColorStop(1, '#8A4632');
    circle(c, 0, 0, R, g);
    if (o.eye) hpEye(c, 0, 0.6, 11.6, o.eye);
    c.beginPath(); c.arc(0, 0, R - 5.6, Math.PI * 1.12, Math.PI * 1.88); c.lineWidth = 4; c.strokeStyle = 'rgba(20,6,8,0.50)'; c.stroke();   // the shade the hand drops on his eye
  });
  // the edge of the palm closes the ring, and the little finger, nearest us, tucks its tip over it
  if (cu > 0.5) { c.beginPath(); c.arc(0, 0, R, Math.PI * 0.40, Math.PI * 1.05); c.lineCap = 'round'; c.lineWidth = 14; c.strokeStyle = dk; c.stroke(); c.lineWidth = 11.2; c.strokeStyle = HPC.skin; c.stroke(); }
  arc(0, 14, dk); arc(0, 11.2, HPC.skin);
  paint(() => {
    const q = sweep(0), e = q.a1 - 0.10;
    c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, q.r + 2.6, q.a0 + 0.5, q.a0 + Math.PI * 1.05); c.lineWidth = 2.6; c.strokeStyle = rgba(HPC.skinHi, 0.9); c.stroke();
    ellipse(c, Math.cos(e) * (q.r + 1.0), Math.sin(e) * (q.r + 1.0), 4.8, 3.3, HPC.nail, e + Math.PI / 2);
  });
}
// a jacket sleeve: shoulder, elbow, wrist
function hpSleeve(c, sh, el, wr, w = 1) {
  line(c, sh[0], sh[1], el[0], el[1], 42 * w, HPC.coat); line(c, el[0], el[1], wr[0], wr[1], 38 * w, HPC.coat);
  const d = hpN(el, wr); line(c, wr[0] - d[0] * 5, wr[1] - d[1] * 5, wr[0] + d[0] * 1.5, wr[1] + d[1] * 1.5, 42 * w, HPC.coatSh);
}

// ---------------------------------------------------------------- the phone, from behind (origin = its centre; about 68 x 138 units)
const HPP = { w: 68, h: 138, hx: 3, hy: 31, hr: 21.5 };        // the hole sits at (hx, hy), radius hr
function hpPhoneBack(c, o = {}) {
  const w = HPP.w, h = HPP.h, r = 12.5;
  rrect(c, -w / 2 - 1.6, -h / 2 - 1.6, w + 3.2, h + 3.2, r + 1.6); c.fillStyle = HPC.phDk; c.fill();
  rrect(c, -w / 2, -h / 2, w, h, r); const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#9A82FF'); g.addColorStop(0.45, HPC.ph); g.addColorStop(1, HPC.phSh); c.fillStyle = g; c.fill();
  paint(() => {   // a band of light across the glass, and a sticker
    c.save(); rrect(c, -w / 2, -h / 2, w, h, r); c.clip();
    c.beginPath(); c.moveTo(-w * 0.1, -h / 2); c.lineTo(w * 0.28, -h / 2); c.lineTo(-w * 0.36, h / 2); c.lineTo(-w * 0.74, h / 2); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.13)'; c.fill();
    c.restore();
  });
  // the camera block
  rrect(c, 2, -h / 2 + 6, 27, 27, 7); c.fillStyle = HPC.phSh; c.fill();
  for (const [lx, ly, lr] of [[10.5, -h / 2 + 14.5, 5.6], [10.5, -h / 2 + 27, 4.2], [22.5, -h / 2 + 14.5, 4.2]]) {
    circle(c, lx, ly, lr, HPC.lens); paint(() => { circle(c, lx, ly, lr * 0.62, '#2B3F8C'); circle(c, lx - lr * 0.3, ly - lr * 0.32, lr * 0.24, '#CFE4FF'); });
  }
  circle(c, 22.5, -h / 2 + 26, 2.4, '#FFF2C0');
  if (o.draw) o.draw(c);
  if (o.hole) hpHole(c, HPP.hx, HPP.hy, HPP.hr, HPP.hr * 1.04, Object.assign({ inside: o.hole.eye && !(o.hole.eye.eyeK < 0.04) ? (k) => hpEye(k, 0.4, 0.2, 15.2 * (o.hole.eye.eyeK === undefined ? 1 : o.hole.eye.eyeK), Object.assign({ lid: HPC.skin }, o.hole.eye)) : null }, o.hole));
}
// his hand round the phone's edge (side -1 = its left edge): palm behind, then the four fingers over the back
function hpGripPalm(c, side) {
  c.save(); c.scale(side, 1); c.translate(HPP.w / 2, 0);
  ellipse(c, 7, 30, 15.5, 25, HPC.skinDk); ellipse(c, 7, 30, 13.6, 23, HPC.skinSh);
  c.restore();
}
function hpGripFingers(c, side) {
  c.save(); c.scale(side, 1); c.translate(HPP.w / 2, 0);
  [[8, 15], [21.4, 18.5], [34.8, 17.5], [47.4, 13]].forEach(([y, L], i) => {
    line(c, 10, y + 2, -L, y, 13.8, HPC.skinDk); line(c, 10, y + 2, -L, y, 11.2, HPC.skin);
    paint(() => { ellipse(c, -L - 0.6, y - 0.4, 3.8, 3.2, HPC.nail); line(c, -2, y - 3.6, -9, y - 3.8, 1.8, rgba(HPC.skinHi, 0.85)); });
  });
  c.restore();
}

// ---------------------------------------------------------------- the brain (blind-spot's, with hands that can point and cut)
// o: {mood, look, armL, armR: [x, y] targets, handL / handR: 'ball' | 'point' | fn(c, x, y), noArms, still, bob, lean, shut, talk}
function hpBrain(c, x, y, s, t, o = {}) {
  const mood = o.mood || 'calm', look = o.look || [0, 0];
  const bob = (o.still ? 0 : 5 * Math.sin(t * loopW(2.4))) + (o.bob || 0);
  c.save(); c.translate(x, y + bob); c.scale(s * (o.sx || 1), s * (o.sy || 1)); c.rotate(o.lean || 0);
  const arm = (sd, target, hand) => {
    const sx = sd * 138, sy = 30, tx = target ? target[0] : sd * 176, ty = target ? target[1] : 118;
    const mx = (sx + tx) / 2 + sd * 22, my = (sy + ty) / 2 + 30;
    c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, tx, ty); c.lineWidth = 19; c.lineCap = 'round'; c.strokeStyle = '#E0688E'; c.stroke();
    if (typeof hand === 'function') hand(c, tx, ty, sd);
    if (hand === 'point') { line(c, tx, ty, tx + sd * 4, ty - 66, 25, '#FFA9C0'); circle(c, tx, ty, 32, '#FFA9C0'); for (const q of [-15, 1, 16]) circle(c, tx + q, ty + 6, 11, '#F78FB0'); }
    else { circle(c, tx, ty, 23, '#FFA9C0'); circle(c, tx + sd * 13, ty - 15, 9.5, '#FFA9C0'); }
  };
  if (!o.noArms) { arm(-1, o.armL, o.handL); arm(1, o.armR, o.handR); }
  if (!o.noStem) { rrect(c, -12, 96, 58, 74, 22); c.fillStyle = '#D9688A'; c.fill(); }
  const lumps = [[-150, 20, 62], [-126, -50, 66], [-64, -98, 70], [16, -112, 74], [92, -86, 68], [144, -26, 62], [150, 40, 56], [96, 84, 60], [10, 100, 66], [-84, 88, 62]];
  c.beginPath(); for (const [lx, ly, lr] of lumps) { c.moveTo(lx + lr, ly); c.arc(lx, ly, lr, 0, 7); } c.ellipse(0, 0, 150, 96, 0, 0, 7);
  c.fillStyle = '#FF93B0'; c.fill();
  paint(() => {
    c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = 'rgba(176,60,104,0.6)';
    for (const [x0, y0, x1, y1, x2, y2] of [[-150, -24, -108, -66, -70, -26], [-56, -122, -20, -74, 22, -112], [40, -130, 84, -86, 128, -98], [-176, 44, -150, 78, -116, 60], [110, 96, 148, 76, 176, 30], [-30, 132, 6, 110, 44, 136]]) {
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.stroke();
    }
    const lx = look[0] * 10, ly = look[1] * 8, shut = o.shut || 0, wide = mood === 'worried' || mood === 'wow';
    const ry = mood === 'squint' ? 15 : wide ? 36 : mood === 'grin' ? 27 : mood === 'sad' ? 25 : 30;
    for (const ex of [-46, 40]) {
      if (shut > 0.6 || mood === 'happy') { c.beginPath(); if (mood === 'happy') { c.moveTo(ex - 22, 12); c.quadraticCurveTo(ex, -18, ex + 22, 12); } else { c.moveTo(ex - 22, 2); c.quadraticCurveTo(ex, 18, ex + 22, 2); } c.lineWidth = 8; c.strokeStyle = '#7E2748'; c.stroke(); continue; }
      ellipse(c, ex, 4, 27, ry * (1 - 0.5 * shut), '#FFFFFF'); c.lineWidth = 4.5; c.strokeStyle = '#7E2748'; c.beginPath(); c.ellipse(ex, 4, 27, ry * (1 - 0.5 * shut), 0, 0, 7); c.stroke();
      circle(c, ex + lx, 4 + ly * (ry / 30), wide ? 9.5 : 12, '#231028'); circle(c, ex + lx - 3.5, 0 + ly * (ry / 30), 4, '#FFFFFF');
    }
    const bt = mood === 'worried' || mood === 'sad' ? 1 : mood === 'squint' ? -0.8 : mood === 'think' || mood === 'shrug' ? 0.5 : 0, by = wide ? -50 : mood === 'squint' ? -26 : -42;
    line(c, -72, by + bt * 10, -26, by - bt * 8 + (mood === 'think' ? -12 : 0), 10, '#7E2748'); line(c, 18, by - bt * 8, 66, by + bt * 10, 10, '#7E2748');
    const tk = o.talk || 0;
    if (tk > 0.02) ellipse(c, -2, 62, 16, 5 + 15 * tk, '#5A1522');
    else if (wide) ellipse(c, -2, 66, mood === 'wow' ? 20 : 15, mood === 'wow' ? 19 : 12, '#5A1522');
    else if (mood === 'grin' || mood === 'happy') { c.beginPath(); c.moveTo(-32, 52); c.quadraticCurveTo(-2, 92, 28, 52); c.closePath(); c.fillStyle = '#5A1522'; c.fill(); }
    else if (mood === 'sad') { c.beginPath(); c.moveTo(-18, 68); c.quadraticCurveTo(0, 54, 18, 68); c.lineWidth = 7; c.strokeStyle = '#5A1522'; c.stroke(); }
    else if (mood === 'squint' || mood === 'think' || mood === 'shrug') { c.beginPath(); c.moveTo(-18, 62); c.quadraticCurveTo(0, 54, 18, 64); c.lineWidth = 7; c.strokeStyle = '#5A1522'; c.stroke(); }
    else { c.beginPath(); c.moveTo(-16, 58); c.quadraticCurveTo(0, 70, 16, 58); c.lineWidth = 7; c.strokeStyle = '#5A1522'; c.stroke(); }
  });
  c.restore();
}
// a pair of scissors: origin = the rivet, blades along +x; open 0..1
function hpScissors(c, x, y, s, rot, open) {
  const a = 0.06 + 0.44 * clamp(open);
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (const q of [-1, 1]) {
    c.save(); c.rotate(q * a);
    c.beginPath(); c.moveTo(-6, -q * 2); c.lineTo(118, q * 1); c.quadraticCurveTo(60, q * 17, -6, q * 13); c.closePath(); c.fillStyle = q > 0 ? '#E9EFFA' : '#C3CEE4'; c.fill();
    line(c, -4, q * 4, -44, -q * 12, 13, HPC.red);
    c.beginPath(); c.ellipse(-70, -q * 22, 30, 21, q * 0.35, 0, 7); c.lineWidth = 13; c.strokeStyle = HPC.red; c.stroke();
    c.restore();
  }
  circle(c, 0, 0, 7.5, '#7F8AA6'); paint(() => circle(c, -2, -2, 2.6, '#FFFFFF'));
  c.restore();
}

// ---------------------------------------------------------------- the hiker doing the test, on his own layer
// o: {x, y, s (his feet, scale), face, headDX, headDY, headRot, lean, breath,
//     mouth: [kind, k, x, y] (from his head's centre),
//     phone: {x, y, rot, s, hole, el: [x, y], draw} | null   (its centre, from his head's centre; `el` his elbow, rig units),
//     fist: {x, y, rot, s, curl, eye, el} | null,
//     fore: {k, jig, ph, brain: {mood, look, y, ...}, arm: {k, w (-1..1)}} | null, postHead: fn(c, hd), post: fn(c, hd)}
function hpHero(cam, t, o) {
  const pose = Object.assign({}, POSES.stand, { lean: o.lean || 0, hipY: POSES.stand.hipY + (o.breath || 0) });
  const st = { x: o.x, y: o.y, s: o.s, pose, face: o.mouth ? Object.assign({}, o.face, { mouth: 'none' }) : o.face, noLegs: true, noArms: true, headDX: o.headDX || 0, headDY: o.headDY || 0, headRot: o.headRot || 0 };
  const R = charLayer(cam, st, t, {
    post: (c, r) => {
      c.save(); c.translate(st.x, st.y); c.scale(st.s, st.s);
      const hd = [r.head[0] + st.headDX, r.head[1] + st.headDY], a = pose.lean + st.headRot;
      const onHead = (fn) => { c.save(); c.translate(hd[0], hd[1]); c.rotate(a); fn(); c.restore(); };
      if (o.fore && o.fore.k > 0.02) onHead(() => {
        const F = o.fore;
        hpHole(c, 0, -49, 43, 31, { k: F.k, jig: F.jig, ph: F.ph, sx: F.sx, sy: F.sy, rim: 3.4, inside: (q) => {
          const g = q.createRadialGradient(0, -6, 4, 0, 0, 46); g.addColorStop(0, '#FFB45E'); g.addColorStop(0.55, '#B23A6E'); g.addColorStop(1, '#3A123F'); q.fillStyle = g; q.fillRect(-60, -50, 120, 100);
          if (F.brain) hpBrain(q, 0, F.brain.y === undefined ? 6 : F.brain.y, 0.17, t, F.brain);
          q.beginPath(); q.ellipse(0, -2, 43, 31, 0, Math.PI * 1.05, Math.PI * 1.95); q.lineWidth = 8; q.strokeStyle = 'rgba(12,4,24,0.45)'; q.stroke();
        } });
        if (F.arm && F.arm.k > 0.02) {   // the brain's arm, out over the rim, waving
          const k = F.arm.k, hx = -lerp(22, 45 + 9 * F.arm.w, k), hy = lerp(-54, -99 + 2 * Math.abs(F.arm.w), k);
          c.beginPath(); c.moveTo(-20, -50); c.quadraticCurveTo(-lerp(24, 42, k), lerp(-58, -70, k), hx, hy); c.lineCap = 'round'; c.lineWidth = 7.4; c.strokeStyle = '#E0688E'; c.stroke();
          const a = -0.22 - 0.30 * F.arm.w; for (const d of [0.62, 0.05, -0.5]) line(c, hx, hy, hx + Math.sin(a + d) * 15, hy - Math.cos(a + d) * 15, 6.6, '#FFA9C0'); line(c, hx, hy, hx + Math.sin(a + 1.5) * 12, hy - Math.cos(a + 1.5) * 12, 6, '#FFA9C0'); circle(c, hx, hy, 8.6, '#FFA9C0');
        }
      });
      if (o.mouth) onHead(() => paint(() => hpMouth(c, o.mouth[2] || 0, o.mouth[3] === undefined ? 42 : o.mouth[3], o.mouth[0], o.mouth[1])));
      if (o.postHead) onHead(() => o.postHead(c));
      const P = o.phone;
      if (P) {
        const px = hd[0] + P.x, py = hd[1] + P.y, sc = P.s || 1, wr = [px - (HPP.w / 2 + 16) * sc, py + 52 * sc], el = P.el || [-132, -322];
        hpSleeve(c, r.shL, el, wr);
        line(c, wr[0], wr[1], wr[0] + 10 * sc, wr[1] - 12 * sc, 24 * sc, HPC.skinSh);
        c.save(); c.translate(px, py); c.rotate(P.rot || 0); c.scale(sc, sc);
        hpGripPalm(c, -1); hpPhoneBack(c, { hole: P.hole, draw: P.draw }); hpGripFingers(c, -1);
        c.restore();
      }
      const F = o.fist;
      if (F) {
        const fx = hd[0] + F.x, fy = hd[1] + F.y, sc = F.s || 1, el = F.el || [130, -318], rr = F.rot || 0;
        const wl = [21 * sc, 40 * sc], wr = [fx + wl[0] * Math.cos(rr) - wl[1] * Math.sin(rr), fy + wl[0] * Math.sin(rr) + wl[1] * Math.cos(rr)];
        hpSleeve(c, r.shR, el, [wr[0] + 3, wr[1] + 5]);
        c.save(); c.translate(fx, fy); c.rotate(rr); c.scale(-sc, sc); hpFist(c, { curl: F.curl, eye: F.eye ? Object.assign({}, F.eye, { look: [-(F.eye.look || [0, 0])[0], (F.eye.look || [0, 0])[1]] }) : null }); c.restore();
      }
      if (o.post) o.post(c, hd);
      c.restore();
    },
  });
  applyCam(cam);
  return R;
}

// ---------------------------------------------------------------- the phone doctor
// o: {t, mood, look, blink, talk: 0..1, headRot, headDY, sy (squash), armL, armR: {to: [x, y], paw: 'ball' | 'point' | 'flat', ang, hold: fn(c)},
//     coat: 0..1 (open), tail: false, back: true (seen from behind)}
function hpRac(c, o = {}) {
  const t = o.t || 0, mood = o.mood || 'calm', lk = o.look || [0, 0], open = clamp(o.coat || 0), W2 = HPC.white;
  c.save(); if (o.sy) c.scale(1 / Math.sqrt(o.sy), o.sy);
  if (o.tail !== false) {   // a ringed brush that curls up behind him, on the side away from the scene
    const sd = o.tailSide || 1, sw = 0.07 * Math.sin(t * loopW(2.3)), B = [[44, -22], [156, 6], [186, -132], [126, -232]], n = 44;
    const at = (u) => { const v = 1 - u, q = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1].map((i) => q[0] * B[0][i] + q[1] * B[1][i] + q[2] * B[2][i] + q[3] * B[3][i]); };
    const rad = (u) => (u < 0.55 ? lerp(15, 34, Math.sin((u / 0.55) * Math.PI / 2)) : 34 * Math.sqrt(Math.max(0.03, 1 - Math.pow((u - 0.55) / 0.46, 2))));
    c.save(); c.scale(sd, 1); c.translate(44, -22); c.rotate(sw); c.translate(-44, 22);
    for (let i = 0; i <= n; i++) { const [x, y] = at(i / n); circle(c, x, y, rad(i / n) + 3, HPC.furSh); }
    for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = at(u); circle(c, x, y, rad(u), u > 0.90 || Math.floor(u * 9.4) % 2 ? HPC.ring : HPC.fur); }
    c.restore();
  }
  ellipse(c, 0, -92, 82, 98, HPC.furSh); ellipse(c, 0, -94, 78, 94, HPC.fur); ellipse(c, 0, -76, 50, 66, HPC.belly);
  ellipse(c, -40, -6, 27, 15, HPC.paw); ellipse(c, 40, -6, 27, 15, HPC.paw);
  // the coat's two panels: closed over the sides, or held open to show the lining
  const flap = (sd) => {
    const ox = lerp(90, 178, open), oy = lerp(-20, 6, open);
    if (open > 0.04) {
      c.beginPath(); c.moveTo(sd * 26, -172); c.quadraticCurveTo(sd * lerp(80, 120, open), -206, sd * ox, lerp(-120, -196, open));
      c.quadraticCurveTo(sd * (ox + 10), -90, sd * (ox - 4), oy); c.quadraticCurveTo(sd * 100, 18, sd * 34, 2); c.closePath();
      c.fillStyle = W2; c.fill();
      c.beginPath(); c.moveTo(sd * 32, -164); c.quadraticCurveTo(sd * lerp(80, 120, open), -194, sd * (ox - 8), lerp(-114, -184, open));
      c.quadraticCurveTo(sd * (ox + 1), -90, sd * (ox - 12), oy - 8); c.quadraticCurveTo(sd * 100, 8, sd * 40, -6); c.closePath();
      const g = c.createLinearGradient(sd * 30, 0, sd * ox, 0); g.addColorStop(0, '#8E1238'); g.addColorStop(1, '#D62A55'); c.fillStyle = g; c.fill();
      if (o.wares && open > 0.5) o.wares(c, sd, clamp((open - 0.5) * 2));
    } else {
      c.beginPath(); c.moveTo(sd * 24, -170); c.quadraticCurveTo(sd * 76, -164, sd * 88, -96); c.quadraticCurveTo(sd * 100, -34, sd * 80, 0);
      c.lineTo(sd * 10, -2); c.lineTo(sd * 8, -96); c.closePath(); c.fillStyle = W2; c.fill();
      paint(() => { c.beginPath(); c.moveTo(sd * 8, -96); c.lineTo(sd * 10, -2); c.lineWidth = 3; c.strokeStyle = HPC.whiteSh; c.stroke(); });
    }
  };
  flap(-1); flap(1);
  if (open < 0.04) {
    // a pocket with a thermometer, two buttons
    rrect(c, 28, -78, 38, 34, 6); c.fillStyle = '#E6EBF7'; c.fill(); line(c, 40, -78, 44, -104, 7, '#FFFFFF'); circle(c, 40, -76, 5, HPC.red);
    for (const y of [-72, -40]) circle(c, 0, y, 5, '#8B93AE');
  }
  // arms: white sleeves, dark paws
  const arm = (sd, A, w0 = 36) => {
    const s0 = [sd * 58, -140], h = A && A.to ? A.to : [sd * 50, -46], mx = (s0[0] + h[0]) / 2 + sd * (A && A.el !== undefined ? A.el : 20), my = (s0[1] + h[1]) / 2 + 14;
    c.lineCap = 'round';
    c.strokeStyle = HPC.whiteSh; c.lineWidth = w0 + 4; c.beginPath(); c.moveTo(s0[0], s0[1]); c.quadraticCurveTo(mx, my, h[0], h[1]); c.stroke();
    c.strokeStyle = W2; c.lineWidth = w0; c.beginPath(); c.moveTo(s0[0], s0[1]); c.quadraticCurveTo(mx, my, h[0], h[1]); c.stroke();
    const d = hpN([mx, my], h), kind = (A && A.paw) || 'ball', ang = A && A.ang !== undefined ? A.ang : Math.atan2(d[1], d[0]);
    if (A && A.holdUnder) { c.save(); c.translate(h[0], h[1]); A.holdUnder(c); c.restore(); }
    line(c, h[0] - d[0] * 4, h[1] - d[1] * 4, h[0] + d[0] * 8, h[1] + d[1] * 8, 30, HPC.paw);
    c.save(); c.translate(h[0] + d[0] * 12, h[1] + d[1] * 12); c.rotate(ang);
    circle(c, 4, 0, 19, HPC.paw);
    if (kind === 'point') { line(c, 8, -4, 44, -4, 11.5, HPC.paw); circle(c, 44, -4, 3.4, HPC.pawHi); for (const q of [4, 12]) circle(c, 17, q, 7, HPC.pawHi); }
    else if (kind === 'flat') { for (const q of [-15, -5, 5, 15]) line(c, 12, q, 33, q * 1.25, 10, HPC.paw); circle(c, 3, 0, 9, HPC.pawHi); }
    else for (const q of [-12, -4, 4, 12]) circle(c, 17, q, 6.4, HPC.pawHi);
    c.restore();
    if (A && A.hold) { c.save(); c.translate(h[0], h[1]); A.hold(c); c.restore(); }
  };
  if (!o.armsTop) { arm(-1, o.armL); arm(1, o.armR); }
  // the head
  c.save(); c.translate(0, -214 + (o.headDY || 0)); c.rotate(o.headRot || 0);
  for (const sd of [-1, 1]) {
    c.beginPath(); c.moveTo(sd * 30, -50); c.quadraticCurveTo(sd * 52, -104, sd * 76, -78); c.quadraticCurveTo(sd * 80, -50, sd * 66, -30); c.closePath(); c.fillStyle = HPC.mask; c.fill();
    c.beginPath(); c.moveTo(sd * 40, -50); c.quadraticCurveTo(sd * 55, -86, sd * 68, -72); c.quadraticCurveTo(sd * 70, -52, sd * 60, -40); c.closePath(); c.fillStyle = HPC.earIn; c.fill();
  }
  ellipse(c, 0, 0, 92, 70, HPC.furSh); ellipse(c, 0, -2, 88, 66, HPC.fur);
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 60, -20); c.lineTo(sd * 104, 10); c.lineTo(sd * 76, 18); c.lineTo(sd * 98, 34); c.lineTo(sd * 56, 40); c.closePath(); c.fillStyle = HPC.white; c.fill(); }
  paint(() => {
    ellipse(c, 0, -30, 66, 22, HPC.white);
    c.beginPath(); c.moveTo(-84, -4); c.quadraticCurveTo(-60, -30, -26, -18); c.quadraticCurveTo(0, -8, 26, -18); c.quadraticCurveTo(60, -30, 84, -4);
    c.quadraticCurveTo(62, 26, 30, 18); c.quadraticCurveTo(0, 8, -30, 18); c.quadraticCurveTo(-62, 26, -84, -4); c.closePath(); c.fillStyle = HPC.mask; c.fill();
    ellipse(c, 0, 28, 42, 33, HPC.white);
    const lx = clamp(lk[0], -1, 1), ly = clamp(lk[1], -1, 1), shut = mood === 'laugh' || (o.blink || 0) > 0.5;
    for (const sd of [-1, 1]) {
      const ex = sd * 36, ey = -4;
      if (shut || (mood === 'wink' && sd > 0)) { c.beginPath(); c.arc(ex, ey + 4, 12, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = 5; c.strokeStyle = HPC.white; c.lineCap = 'round'; c.stroke(); continue; }
      const big = mood === 'shock' ? 1.34 : mood === 'curious' ? 1.16 : 1.06;
      ellipse(c, ex, ey, 15.5 * big, 15.5 * big, HPC.white);
      circle(c, ex + lx * 5.5, ey + ly * 5.5, mood === 'shock' ? 5.5 : 9, '#15131C'); circle(c, ex + lx * 5.5 - 2.6, ey + ly * 5.5 - 3.2, 2.9, '#FFFFFF');
      const lid = mood === 'deadpan' ? 0.52 : mood === 'smirk' || mood === 'wink' ? 0.34 : mood === 'focus' ? 0.4 : 0;
      if (lid > 0) { c.beginPath(); c.rect(ex - 18 * big, ey - 17.5 * big, 36 * big, 35 * big * lid); c.fillStyle = HPC.mask; c.fill(); }
      if (mood === 'sad') { c.beginPath(); c.moveTo(ex - sd * 18, ey - 24); c.lineTo(ex + sd * 20, ey - 10); c.lineTo(ex + sd * 20, ey - 26); c.closePath(); c.fillStyle = HPC.mask; c.fill(); }
    }
    c.beginPath(); c.moveTo(-12, 13); c.quadraticCurveTo(0, 7, 12, 13); c.quadraticCurveTo(9, 26, 0, 27); c.quadraticCurveTo(-9, 26, -12, 13); c.closePath(); c.fillStyle = HPC.nose; c.fill();
    circle(c, -3.4, 14.6, 2.6, 'rgba(255,255,255,0.75)');
    const tk = clamp(o.talk || 0);
    c.lineCap = 'round'; c.strokeStyle = HPC.mouth; c.lineWidth = 3.4;
    if (tk > 0.05) { ellipse(c, 0, 40, 13 + 3 * (1 - tk), 4 + 12 * tk, HPC.mouth); ellipse(c, 0, 43 + 5 * tk, 8, 2 + 4.4 * tk, HPC.tongue); }
    else if (mood === 'laugh') { ellipse(c, 0, 41, 17, 13, HPC.mouth); ellipse(c, 0, 46, 10, 5.5, HPC.tongue); }
    else if (mood === 'shock') ellipse(c, 0, 45, 11, 15, HPC.mouth);
    else if (mood === 'grin' || mood === 'wink') {
      c.beginPath(); c.moveTo(-25, 32); c.quadraticCurveTo(0, 62, 25, 32); c.quadraticCurveTo(0, 40, -25, 32); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3; c.stroke();
      if (o.gold) { rrect(c, 6, 40, 9, 8, 2); c.fillStyle = HPC.gold; c.fill(); }
    }
    else if (mood === 'smirk') { c.beginPath(); c.moveTo(-13, 37); c.quadraticCurveTo(3, 45, 18, 31); c.stroke(); }
    else if (mood === 'deadpan') { c.beginPath(); c.moveTo(-12, 39); c.lineTo(12, 39); c.stroke(); }
    else if (mood === 'sad') { c.beginPath(); c.moveTo(-13, 45); c.quadraticCurveTo(0, 33, 13, 45); c.stroke(); }
    else if (mood === 'focus') { c.beginPath(); c.moveTo(-10, 38); c.lineTo(10, 38); c.stroke(); ellipse(c, 7, 42, 5, 4.4, HPC.tongue); }
    else { c.beginPath(); c.moveTo(0, 27); c.lineTo(0, 34); c.moveTo(-11, 36); c.quadraticCurveTo(0, 43, 11, 36); c.stroke(); }
    c.strokeStyle = 'rgba(60,64,84,0.45)'; c.lineWidth = 1.8;
    for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(sd * 28, 29 + k * 4); c.lineTo(sd * 62, 24 + k * 10); c.stroke(); }
  });
  if (o.mirror !== false) {   // the doctor's head mirror
    c.beginPath(); c.moveTo(-74, -34); c.quadraticCurveTo(0, -72, 74, -34); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = '#3B4262'; c.stroke();
    circle(c, 0, -60, 23, '#5B6488'); circle(c, 0, -60, 20, '#DDEBFF');
    paint(() => { c.beginPath(); c.arc(0, -60, 14, Math.PI * 1.05, Math.PI * 1.55); c.lineWidth = 5; c.strokeStyle = '#FFFFFF'; c.stroke(); circle(c, 0, -60, 5.4, '#3B4262'); });
  }
  c.restore();
  // a collar and a red bow tie under the chin
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 3, -152); c.lineTo(sd * 40, -166); c.lineTo(sd * 30, -130); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); }
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, -147); c.lineTo(sd * 24, -159); c.lineTo(sd * 24, -134); c.closePath(); c.fillStyle = HPC.red; c.fill(); }
  circle(c, 0, -147, 6, '#C2203A');
  if (o.armsTop) { arm(-1, o.armL); arm(1, o.armR); }
  c.restore();
}
function hpRacAt(x, y, s, o) { if (!o.tailSide) o = Object.assign({ tailSide: x < 480 ? -1 : 1 }, o); actor(() => { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.rot || 0); hpRac(ctx, o); ctx.restore(); }); }

// ---------------------------------------------------------------- the lucky cat (feet on y = 0, about 190 wide and 300 tall)
function hpCat(c, t, o = {}) {
  const w = o.wave === undefined ? 0.5 + 0.5 * Math.sin(t * loopW(5.2)) : o.wave, hi = o.look || 0;
  rrect(c, -104, -24, 208, 34, 16); c.fillStyle = '#B3203A'; c.fill(); rrect(c, -104, -24, 208, 12, 6); c.fillStyle = '#E8475C'; c.fill();
  ellipse(c, 0, -96, 86, 84, HPC.goldSh); ellipse(c, 0, -98, 82, 81, HPC.gold); ellipse(c, 0, -82, 48, 52, HPC.cream);
  ellipse(c, -46, -24, 32, 16, HPC.gold); ellipse(c, 46, -24, 32, 16, HPC.gold);
  // the paw with the coin
  ellipse(c, -34, -92, 24, 38, '#FFF0A0', 0.16); paint(() => { c.beginPath(); c.ellipse(-34, -92, 17, 30, 0.16, 0, 7); c.lineWidth = 4; c.strokeStyle = HPC.goldSh; c.stroke(); c.save(); c.translate(-34, -92); c.rotate(0.16); star5(c, 0, 0, 11, HPC.goldSh); c.restore(); });
  line(c, -72, -122, -48, -104, 34, HPC.gold); circle(c, -46, -102, 17, HPC.goldHi);
  // the head
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 26, -262); c.lineTo(sd * 70, -300); c.lineTo(sd * 78, -226); c.closePath(); c.fillStyle = HPC.gold; c.fill(); c.beginPath(); c.moveTo(sd * 42, -262); c.lineTo(sd * 64, -282); c.lineTo(sd * 68, -240); c.closePath(); c.fillStyle = HPC.red; c.fill(); }
  ellipse(c, 0, -216, 84, 66, HPC.goldSh); ellipse(c, 0, -218, 80, 63, HPC.gold);
  paint(() => {
    ellipse(c, 0, -196, 34, 24, HPC.cream);
    c.lineWidth = 6.5; c.lineCap = 'round'; c.strokeStyle = '#4A2410';
    for (const sd of [-1, 1]) {
      if (o.eyes === 'wide') { ellipse(c, sd * 36, -222, 13, 15, '#FFFFFF'); circle(c, sd * 36 + hi * 4, -221, 8, '#2A1408'); circle(c, sd * 36 + hi * 4 - 2, -224, 2.6, '#FFFFFF'); }
      else { c.beginPath(); c.moveTo(sd * 36 - 15, -218); c.quadraticCurveTo(sd * 36, -238, sd * 36 + 15, -218); c.stroke(); }
      ellipse(c, sd * 54, -200, 12, 8, 'rgba(255,90,90,0.55)');
      c.lineWidth = 2.8; for (const q of [-1, 0, 1]) { c.beginPath(); c.moveTo(sd * 44, -192 + q * 6); c.lineTo(sd * 86, -196 + q * 13); c.stroke(); } c.lineWidth = 6.5;
    }
    c.beginPath(); c.moveTo(-7, -206); c.lineTo(7, -206); c.lineTo(0, -198); c.closePath(); c.fillStyle = HPC.red; c.fill();
    c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -191); c.quadraticCurveTo(-7, -182, 0, -192); c.quadraticCurveTo(7, -182, 14, -191); c.stroke();
  });
  // the collar and its bell
  c.beginPath(); c.moveTo(-58, -166); c.quadraticCurveTo(0, -136, 58, -166); c.lineWidth = 15; c.lineCap = 'round'; c.strokeStyle = HPC.red; c.stroke();
  circle(c, 0, -143, 14, HPC.goldHi); paint(() => { line(c, -10, -141, 10, -141, 2.6, HPC.goldSh); circle(c, 0, -135, 3.2, '#7A4A10'); });
  // the waving paw
  c.save(); c.translate(70, -134); c.rotate(lerp(-0.10, 0.42, w));
  line(c, 0, 0, 12, -104, 36, HPC.goldSh); line(c, 0, 0, 12, -104, 32, HPC.gold);
  c.save(); c.translate(12, -106); c.rotate(lerp(0.5, -0.35, w)); ellipse(c, 0, -12, 23, 25, HPC.gold); paint(() => { ellipse(c, 0, -8, 9, 8, '#FF9DA8'); for (const q of [-11, 0, 11]) circle(c, q, -23 + Math.abs(q) * 0.35, 4.4, '#FF9DA8'); }); c.restore();
  c.restore();
}
function star5(c, x, y, r, col) {
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill();
}
