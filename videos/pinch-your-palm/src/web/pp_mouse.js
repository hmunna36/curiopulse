// pp_mouse.js — a very tiny camper: a violet mouse with a red scarf, a head lamp and a backpack with a rolled mat.
// ppMouse(c, x, y, s, t, o): feet at (x, y), about 150 units tall at s = 1, facing us. o: {look [x, y], blink, mood 'happy' | 'yay' | 'awe' | 'flat' |
// 'sad' | 'strain' | 'uhoh' | 'dizzy' | 'plead', armL, armR: [dx, dy] hand places from the shoulder (default down), item: fn(c, p) drawn at the right hand,
// lamp 0..1 (its head lamp on), pack, helmet 0..1, squash -1..1, lean, rot, ears (extra ear angle), wind, noLegs, walk}
'use strict';
const PPM = { fur: '#8F7BD8', furDk: '#6B57B8', belly: '#E9E2FF', ear: '#FFA3BE', nose: '#FF6F91', scarf: '#F0453C', scarfDk: '#B8262E', pack: '#27B587', packDk: '#16855F', mat: '#FFA53A', matDk: '#D9781A', boot: '#7A4526', strap: '#2B2552', lamp: '#FFF3B0', helmet: '#FFC62E', helmetDk: '#D9930A' };
function ppMouse(c, x, y, s, t, o = {}) {
  const sq = o.squash || 0, bob = o.still ? 0 : 1.6 * Math.sin(t * loopW(2.6)), lk = o.look || [0, 0], mood = o.mood || 'happy', bl = clamp(o.blink || 0), w = o.wind || 0;
  const T = (fn, kind = actor) => kind(() => { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s * (1 + 0.16 * sq), s * (1 - 0.18 * sq)); fn(); c.restore(); });
  T(() => {   // tail, pack, legs
    c.lineCap = 'round'; c.beginPath(); c.moveTo(18, -16); c.bezierCurveTo(62, -6 + 5 * Math.sin(t * 4), 66, -52, 92 + 8 * Math.sin(t * 5), -46 - w * 12); c.lineWidth = 7; c.strokeStyle = PPM.ear; c.stroke();
    if (o.pack !== false) { rrect(c, -40, -78, 80, 58, 18); c.fillStyle = PPM.pack; c.fill(); line(c, -34, -84, 34, -84, 20, PPM.mat); circle(c, -36, -84, 11, PPM.matDk); circle(c, 36, -84, 11, PPM.matDk); }
    if (!o.noLegs) for (const k of [-1, 1]) { const ph = o.walk ? Math.sin(o.walk + (k > 0 ? PI : 0)) : 0; line(c, k * 13, -20, k * 15 + ph * 9, -6 - Math.max(0, ph) * 5, 12, PPM.furDk); rrect(c, k * 15 - 11 + ph * 9 + k * 2, -11 - Math.max(0, ph) * 5, 23, 12, 6); c.fillStyle = PPM.boot; c.fill(); }
  });
  T(() => { c.rotate(o.lean || 0); c.beginPath(); c.moveTo(-17, -72); c.bezierCurveTo(-32, -58, -34, -14, -18, -10); c.lineTo(18, -10); c.bezierCurveTo(34, -14, 32, -58, 17, -72); c.closePath(); c.fillStyle = PPM.fur; c.fill(); });
  T(() => { c.rotate(o.lean || 0); ellipse(c, 0, -36, 16, 23, PPM.belly); if (o.pack !== false) for (const k of [-1, 1]) line(c, k * 19, -68, k * 21, -34, 5, PPM.packDk); }, paint);
  const hx = 0, hy = -96 + bob + 4 * sq;
  T(() => {   // ears and head
    c.rotate((o.lean || 0) * 1.2); c.translate(hx, hy); c.rotate(o.tilt || 0);
    for (const k of [-1, 1]) { c.save(); c.translate(k * 27, -22); c.rotate(k * 0.25 + (o.ears || 0) * k - w * 0.35); ellipse(c, k * 5, -20, 23, 25, PPM.fur); ellipse(c, k * 5, -18, 14, 16, PPM.ear); c.restore(); }
    c.beginPath(); c.moveTo(0, -34); c.bezierCurveTo(34, -36, 44, -8, 40, 8); c.bezierCurveTo(36, 26, 16, 30, 0, 30); c.bezierCurveTo(-16, 30, -36, 26, -40, 8); c.bezierCurveTo(-44, -8, -34, -36, 0, -34); c.closePath(); c.fillStyle = PPM.fur; c.fill();
  });
  T(() => {   // the face
    c.rotate((o.lean || 0) * 1.2); c.translate(hx, hy); c.rotate(o.tilt || 0);
    ellipse(c, 0, 16, 17, 12, PPM.belly);
    for (const k of [-1, 1]) ellipse(c, k * 27, 11, 7, 5, 'rgba(255,120,150,0.6)');
    const big = mood === 'awe' || mood === 'uhoh' || mood === 'plead' ? 1.2 : 1;
    for (const k of [-1, 1]) {
      const ex = k * 15.5, ey = -5;
      if (mood === 'dizzy') { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * PI * 3.6 + t * 9, r = 1.5 + i * 0.38; const px = ex + r * Math.cos(a), py = ey + r * Math.sin(a); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.lineWidth = 3.2; c.strokeStyle = '#1B1536'; c.stroke(); }
      else if (mood === 'yay' || (mood === 'strain' && !o.openEyes)) { c.beginPath(); if (mood === 'yay') c.arc(ex, ey + 5, 9.5, 1.12 * PI, 1.88 * PI); else { c.moveTo(ex - k * 9, ey - 6); c.lineTo(ex + k * 5, ey); c.lineTo(ex - k * 9, ey + 6); } c.lineWidth = 4.6; c.strokeStyle = '#1B1536'; c.lineJoin = 'round'; c.stroke(); }
      else if (bl > 0.8) { c.beginPath(); c.moveTo(ex - 9, ey); c.quadraticCurveTo(ex, ey + 6, ex + 9, ey); c.lineWidth = 4.4; c.strokeStyle = '#1B1536'; c.stroke(); }
      else {
        ellipse(c, ex, ey, 11.5 * big, 13.5 * big, '#FFFFFF'); const pr = mood === 'uhoh' ? 4.6 : mood === 'plead' ? 9.6 : 7.4; circle(c, ex + lk[0] * 4.4, ey + lk[1] * 5, pr, '#1B1536'); circle(c, ex + lk[0] * 4.4 - 2.4, ey + lk[1] * 5 - 3, pr * 0.34, '#FFFFFF'); if (mood === 'plead') circle(c, ex + lk[0] * 4 + 3, ey + lk[1] * 5 + 3.6, 2.4, '#FFFFFF');
        if (mood === 'flat') { c.save(); c.beginPath(); c.rect(ex - 15, ey - 17, 30, 14); c.clip(); ellipse(c, ex, ey, 12.4, 14.4, PPM.fur); c.restore(); line(c, ex - 11, ey - 3, ex + 11, ey - 3, 3.4, '#4A3A8C'); }
      }
      const by = { happy: -4, yay: -6, awe: -9, flat: 1, sad: -3, strain: 3, uhoh: -10, dizzy: -4, plead: -8 }[mood] || 0, bt = { sad: 0.45, plead: 0.5, strain: -0.45, uhoh: 0.25, flat: 0 }[mood] || 0;
      line(c, ex - 8, ey - 18 + by - bt * 6 * k, ex + 8, ey - 18 + by + bt * 6 * k, 3.6, '#4A3A8C');
    }
    ellipse(c, 0, 8.5, 6.4, 4.8, PPM.nose); ellipse(c, -1.8, 7, 1.8, 1.2, '#FFE1E8');
    for (const k of [-1, 1]) for (const d of [-3, 3]) line(c, k * 13, 14 + d, k * 36, 12 + d * 2.6 - w * 4, 1.8, 'rgba(60,45,120,0.55)');
    c.lineWidth = 3.2; c.strokeStyle = '#3B1540'; c.lineCap = 'round'; c.beginPath();
    if (mood === 'awe' || mood === 'uhoh') { ellipse(c, 0, 21, mood === 'uhoh' ? 8 : 5.5, mood === 'uhoh' ? 5 : 6.5, '#5A1540'); }
    else if (mood === 'yay' || mood === 'happy') { c.moveTo(-10, 16); c.quadraticCurveTo(0, 31, 10, 16); c.closePath(); c.fillStyle = '#5A1540'; c.fill(); rrect(c, -4.4, 16.4, 8.8, 6.4, 2); c.fillStyle = '#FFF'; c.fill(); }
    else if (mood === 'strain') { rrect(c, -10, 16, 20, 9, 3); c.fillStyle = '#FFF'; c.fill(); c.strokeRect(-10, 16, 20, 9); line(c, 0, 16, 0, 25, 2, '#3B1540'); }
    else if (mood === 'sad' || mood === 'plead') { c.arc(0, 26, 6.5, 1.15 * PI, 1.85 * PI); c.stroke(); }
    else if (mood === 'dizzy') { c.moveTo(-10, 20); c.quadraticCurveTo(-5, 14, 0, 20); c.quadraticCurveTo(5, 26, 10, 20); c.stroke(); }
    else { c.moveTo(-7, 20); c.lineTo(7, 20); c.stroke(); }
  }, paint);
  // head lamp (or the helmet)
  T(() => {
    c.rotate((o.lean || 0) * 1.2); c.translate(hx, hy); c.rotate(o.tilt || 0);
    const hk = clamp(o.helmet || 0);
    if (hk < 0.98) { c.beginPath(); c.moveTo(-38, -16); c.quadraticCurveTo(0, -30, 38, -16); c.lineWidth = 6; c.strokeStyle = PPM.strap; c.lineCap = 'butt'; c.stroke(); rrect(c, -11, -36, 22, 18, 6); c.fillStyle = PPM.strap; c.fill(); }
    if (hk > 0.02) { c.save(); c.translate(0, lerp(-90, 0, E.outBack(hk, 1.6))); c.beginPath(); c.moveTo(-43, -12); c.bezierCurveTo(-46, -58, 46, -58, 43, -12); c.closePath(); c.fillStyle = PPM.helmet; c.fill(); rrect(c, -48, -18, 96, 10, 5); c.fillStyle = PPM.helmetDk; c.fill(); c.restore(); }
  });
  if (!(o.helmet > 0.5)) { T(() => { c.rotate((o.lean || 0) * 1.2); c.translate(hx, hy); c.rotate(o.tilt || 0); circle(c, 0, -27, 6.6, o.lamp > 0.1 ? '#FFFBE0' : '#D8D2F0'); }, paint);
    if (o.lamp > 0.05) { const cs = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0), py = (hy - 27) * s; wkGlowAt(x - py * sn, y + py * cs, 34 * s, '#FFE79A', 0.8 * o.lamp); } }
  // scarf, then the arms last
  T(() => { c.rotate(o.lean || 0); rrect(c, -23, -78, 46, 14, 7); c.fillStyle = PPM.scarf; c.fill(); c.beginPath(); c.moveTo(12, -70); c.quadraticCurveTo(30 + w * 26, -62 - w * 8, 26 + w * 44, -40 - w * 26 + 3 * Math.sin(t * 9)); c.lineTo(12 + w * 38, -36 - w * 22); c.quadraticCurveTo(12 + w * 10, -56, 2, -68); c.closePath(); c.fillStyle = PPM.scarfDk; c.fill(); });
  const aL = o.armL || [-10, 28], aR = o.armR || [10, 28];
  T(() => { c.rotate(o.lean || 0); for (const [k, a] of [[-1, aL], [1, aR]]) { const sx = k * 21, sy = -60; line(c, sx, sy, sx + a[0], sy + a[1], 10.5, PPM.furDk); circle(c, sx + a[0], sy + a[1], 7.4, PPM.ear); } });
  if (o.item) T(() => { c.rotate(o.lean || 0); o.item(c, [21 + aR[0], -60 + aR[1]], [-21 + aL[0], -60 + aL[1]]); });
}

// the camper doing the splits: feet at a and b (screen), s its scale; the body sinks as the feet go apart
function ppSplits(c, a, b, s, t, o = {}) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = 92 * s, hip = Math.sqrt(Math.max(0, L * L - d * d / 4)), hy = Math.min(m[1] - hip, m[1] - 10 * s), sh = o.shake || 0;
  actor(() => { for (const [e, k] of [[a, -1], [b, 1]]) { c.beginPath(); c.moveTo(m[0] + k * 10 * s, hy); c.quadraticCurveTo(lerp(m[0], e[0], 0.55), Math.min(hy, e[1]) - 6 * s + hip * 0.3, e[0], e[1] - 10 * s); c.lineCap = 'round'; c.lineWidth = 11 * s; c.strokeStyle = PPM.furDk; c.stroke(); rrect(c, e[0] - 12 * s + k * 3 * s, e[1] - 13 * s, 25 * s, 14 * s, 6 * s); c.fillStyle = PPM.boot; c.fill(); } });
  ppMouse(c, m[0] + sh, hy + 13 * s, s, t, Object.assign({ noLegs: true }, o));
}

// ---------------------------------------------------------------- its picnic on the back of the hand: a checked cloth from y0 to y1 (cm, toward the fingers), with a bowl, a cheese and a mug
function ppPicnicCloth(c, P2, y0, y1, o = {}) {
  const nx = 4, ny = 6, X0 = 1.5, X1 = -3.0, z = (i, j) => 0.10 + (o.ruck || 0) * 0.5 * Math.abs(Math.sin(j * 1.9)) , at = (i, j) => ppOn(P2, 'back', lerp(X0, X1, i / nx) + (o.skew || 0) * j * 0.05, lerp(y0, y1, j / ny), z(i, j));
  actor(() => { c.beginPath(); for (let j = 0; j <= ny; j++) { const q = at(0, j); j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } for (let j = ny; j >= 0; j--) { const q = at(nx, j); c.lineTo(q[0], q[1]); } c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); });
  paint(() => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if ((i + j) % 2) continue; const a = at(i, j), b = at(i + 1, j), d = at(i + 1, j + 1), e = at(i, j + 1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.fillStyle = '#2F7BFF'; c.fill(); } });
  return (u, v) => { const q = ppOn(P2, 'back', lerp(X0, X1, v), lerp(y0, y1, u), 0.12); return q; };
}
function ppCheese(c, x, y, s, r = 0) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); actor(() => { c.beginPath(); c.moveTo(-34, 0); c.lineTo(30, -40); c.lineTo(38, 0); c.closePath(); c.fillStyle = '#FFC93A'; c.fill(); c.beginPath(); c.moveTo(-34, 0); c.lineTo(38, 0); c.lineTo(38, 18); c.lineTo(-34, 16); c.closePath(); c.fillStyle = '#F2A21E'; c.fill(); }); paint(() => { circle(c, 14, -12, 6, '#E8931A'); circle(c, -6, -5, 4, '#E8931A'); circle(c, 20, 8, 5, '#D9820F'); circle(c, -14, 9, 4, '#D9820F'); }); c.restore(); }
function ppBowl(c, x, y, s, r = 0) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); actor(() => { c.beginPath(); c.moveTo(-43, -30); c.bezierCurveTo(-46, 14, 46, 14, 43, -30); c.closePath(); c.fillStyle = PPM.helmet; c.fill(); rrect(c, -48, -36, 96, 11, 5); c.fillStyle = PPM.helmetDk; c.fill(); }); c.restore(); }
function ppCup(c, x, y, s, r = 0) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); actor(() => { c.lineWidth = 7; c.strokeStyle = '#E8434F'; c.beginPath(); c.arc(20, -17, 10, -1.3, 1.3); c.stroke(); rrect(c, -20, -36, 40, 36, 7); c.fillStyle = '#E8434F'; c.fill(); }); paint(() => ellipse(c, 0, -34, 18, 4, '#FFF1DC')); c.restore(); }
// a thought bubble with a tent in it; (x, y) = its middle, k 0..1
function ppWish(c, x, y, s, k, t, dir = 1) {      // dir -1: the thinker is to the right
  if (k <= 0.02) return; c.save(); c.translate(x, y); c.scale(s * k, s * k); actor(() => { for (const [a, b, r] of [[-78, 14, 52], [-30, -34, 60], [38, -36, 62], [88, 8, 54], [36, 44, 56], [-30, 46, 54]]) circle(c, a, b, r, '#FFFFFF'); }); circle(c, -104 * dir, 112, 20, '#FFFFFF'); circle(c, -134 * dir, 148, 11, '#FFFFFF');
  paint(() => { c.beginPath(); c.moveTo(4, -56); c.lineTo(-62, 48); c.lineTo(66, 48); c.closePath(); c.fillStyle = '#FF8A2B'; c.fill(); c.beginPath(); c.moveTo(4, -30); c.lineTo(-18, 48); c.lineTo(28, 48); c.closePath(); c.fillStyle = '#7A2B12'; c.fill(); line(c, 4, -56, 4, -78, 5, '#7A4526'); c.beginPath(); c.moveTo(4, -80); c.lineTo(34 + 4 * Math.sin(t * 9), -70); c.lineTo(4, -60); c.closePath(); c.fillStyle = '#22C3B4'; c.fill(); }); c.restore();
}

// its own little tent: striped, A-frame; (x, y) = the middle of its foot
function ppPupTent(c, x, y, s, rot, t, w = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); const fl = 5 * w * Math.sin(t * 24);
  actor(() => { c.beginPath(); c.moveTo(-8, -96); c.lineTo(44, -90); c.lineTo(98 + fl, 0); c.lineTo(48, 2); c.closePath(); c.fillStyle = '#D8362F'; c.fill(); c.beginPath(); c.moveTo(-8, -96); c.lineTo(-64 - fl, 0); c.lineTo(48, 2); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); });
  paint(() => { for (const [a, b] of [[-64, -44], [-22, -4], [16, 34]]) { c.beginPath(); c.moveTo(-8, -96); c.lineTo(a, 0.5); c.lineTo(b, 1); c.closePath(); c.fillStyle = '#F0453C'; c.fill(); } c.beginPath(); c.moveTo(-8, -58); c.lineTo(-27, 1); c.lineTo(11, 1); c.closePath(); c.fillStyle = '#4A1F4E'; c.fill(); });
  line(c, -8, -96, -8, -116, 4, '#7A4526'); c.beginPath(); c.moveTo(-8, -117); c.lineTo(16, -109 + fl); c.lineTo(-8, -101); c.closePath(); c.fillStyle = '#FFD447'; c.fill(); c.restore();
}
