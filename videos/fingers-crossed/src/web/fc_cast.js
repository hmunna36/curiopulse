// fc_cast.js — the raccoon hand doctor (pinky-bend's raccoon in thumb-pinky-twist's white coat and head mirror), for
// Can You Cross Your RING Finger Over the Middle? (25 Dec 2026). New: arms 'free' (hL / hR: where each paw is; `held(c, paws)`
// draws what it holds under the paws, `front` over them; `legs`: hanging legs, when the claw has it).
'use strict';

const PBR = { fur: '#8E96AC', furSh: '#6C738A', furHi: '#B8BFD2', belly: '#D9DCE6', mask: '#23242E', earIn: '#E7B7C0',
  nose: '#191920', paw: '#33343F', pawHi: '#4C4D5C', pad: '#5A5C6E', toe: '#7A7E96', toeHi: '#A9AEC6', ring: '#2B2D38', white: '#F6F6FA', tongue: '#E0616C',
  mouth: '#4A1420' };
function pbRaccoon(c, o = {}) {
  const t = o.t || 0, mood = o.mood || 'calm', lk = o.look || [0, 0], arms = o.arms || 'rest';
  c.save();
  // the tail, behind, curling up on its left (screen right)
  const sw = 0.12 * Math.sin(t * loopW(2.3));
  c.save(); c.translate(52, -40); c.rotate(-0.4 + sw);
  const tailPts = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; tailPts.push([u * 150, -Math.sin(u * 2.4) * 70 - u * 40]); }
  for (let i = 0; i < tailPts.length; i++) { const u = i / 12, [x, y] = tailPts[i], r = 30 - 6 * Math.abs(u - 0.45) * 2; circle(c, x, y, r + 2, PBR.furSh); }
  for (let i = 0; i < tailPts.length; i++) { const u = i / 12, [x, y] = tailPts[i], r = 30 - 6 * Math.abs(u - 0.45) * 2; circle(c, x, y, r, (Math.floor(u * 6.5) % 2) ? PBR.ring : PBR.fur); }
  c.restore();
  // the body, its feet
  const bow = clamp(o.bowK || 0);
  c.save(); c.translate(0, -10); c.rotate(-0.0); c.translate(0, 10);
  ellipse(c, 0, -92, 82, 98, PBR.furSh);
  ellipse(c, 0, -94, 78, 94, PBR.fur);
  ellipse(c, 0, -72, 50, 64, PBR.belly);
  ellipse(c, -40, -6, 26, 14, PBR.paw); ellipse(c, 40, -6, 26, 14, PBR.paw);
  c.restore();
  if (o.coat) pbCoat(c, o);                 // thumb-pinky-twist (21 Dec 2026): the hand doctor's white coat
  // the arms
  const shoulder = (sd) => [sd * 56, -138];
  const arm = (sd, hand, w0 = 34) => {
    const s0 = shoulder(sd), mx = (s0[0] + hand[0]) / 2 + sd * 18, my = (s0[1] + hand[1]) / 2 + 14;
    c.lineCap = 'round';
    c.strokeStyle = o.coat ? '#C3C7D4' : PBR.furSh; c.lineWidth = w0; c.beginPath(); c.moveTo(s0[0], s0[1]); c.quadraticCurveTo(mx, my, hand[0], hand[1]); c.stroke();
    c.strokeStyle = o.coat ? '#F4F5FA' : PBR.fur; c.lineWidth = w0 - 5; c.beginPath(); c.moveTo(s0[0], s0[1]); c.quadraticCurveTo(mx, my, hand[0], hand[1]); c.stroke();
    const dx = hand[0] - mx, dy = hand[1] - my, L = Math.hypot(dx, dy) || 1;
    line(c, hand[0] - dx / L * 24, hand[1] - dy / L * 24, hand[0], hand[1], 24, PBR.paw);
    return [dx / L, dy / L];
  };
  const restPaw = (sd) => { const h = [sd * 46, -44]; arm(sd, h); circle(c, h[0], h[1], 17, PBR.paw); for (const k of [-1.5, -0.5, 0.5, 1.5]) circle(c, h[0] + k * 7, h[1] + 12, 5.5, PBR.pawHi); };
  const res = {};
  if (arms === 'rest') { restPaw(-1); restPaw(1); }
  else if (arms === 'free') {                    // fingers-crossed (25 Dec 2026): each paw goes where the scene puts it
    const hs = [o.hL || [-46, -44], o.hR || [46, -44]];
    [-1, 1].forEach((sd, i) => { const h = hs[i]; arm(sd, h); res[i ? 'pawR' : 'pawL'] = h; });
    if (o.legs) for (const sd of [-1, 1]) { c.save(); c.translate(sd * 30, -16); c.rotate(-sd * 0.12 + 0.18 * Math.sin(t * 9 + sd)); rrect(c, -17, 0, 34, 56, 16); c.fillStyle = PBR.paw; c.fill(); ellipse(c, sd * 6, 56, 24, 13, PBR.paw); c.restore(); }
  }
  // the head (a bow dips it)
  c.save(); c.translate(0, -214 + 40 * bow); c.rotate((o.headRot || 0) + 0.25 * bow);
  for (const sd of [-1, 1]) {
    c.beginPath(); c.moveTo(sd * 30, -50); c.quadraticCurveTo(sd * 52, -104, sd * 76, -78); c.quadraticCurveTo(sd * 80, -50, sd * 66, -30); c.closePath();
    c.fillStyle = PBR.mask; c.fill();
    c.beginPath(); c.moveTo(sd * 40, -50); c.quadraticCurveTo(sd * 55, -86, sd * 68, -72); c.quadraticCurveTo(sd * 70, -52, sd * 60, -40); c.closePath();
    c.fillStyle = PBR.earIn; c.fill();
  }
  ellipse(c, 0, 0, 92, 70, PBR.furSh);
  ellipse(c, 0, -2, 88, 66, PBR.fur);
  for (const sd of [-1, 1]) {
    c.beginPath(); c.moveTo(sd * 60, -20); c.lineTo(sd * 104, 10); c.lineTo(sd * 76, 18); c.lineTo(sd * 98, 34); c.lineTo(sd * 56, 40); c.closePath(); c.fillStyle = PBR.white; c.fill();
  }
  paint(() => {
    ellipse(c, 0, -30, 66, 22, PBR.white);
    c.beginPath(); c.moveTo(-84, -4); c.quadraticCurveTo(-60, -30, -26, -18); c.quadraticCurveTo(0, -8, 26, -18); c.quadraticCurveTo(60, -30, 84, -4);
    c.quadraticCurveTo(62, 26, 30, 18); c.quadraticCurveTo(0, 8, -30, 18); c.quadraticCurveTo(-62, 26, -84, -4); c.closePath();
    c.fillStyle = PBR.mask; c.fill();
    ellipse(c, 0, 26, 40, 30, PBR.white);
    const lx = clamp(lk[0], -1, 1), ly = clamp(lk[1], -1, 1);
    const shut = mood === 'laugh' || mood === 'proud' || (o.blink || 0) > 0.5;
    for (const sd of [-1, 1]) {
      const ex = sd * 36, ey = -4;
      if (shut) { c.beginPath(); c.arc(ex, ey + 4, 11, Math.PI * 1.15, Math.PI * 1.85); c.lineWidth = 4.5; c.strokeStyle = PBR.white; c.lineCap = 'round'; c.stroke(); continue; }
      const big = mood === 'shock' ? 1.3 : mood === 'curious' ? 1.12 : 1;
      ellipse(c, ex, ey, 15 * big, 15 * big, PBR.white);
      circle(c, ex + lx * 5, ey + ly * 5, (mood === 'shock' ? 5.5 : 8.5), '#15131C');
      circle(c, ex + lx * 5 - 2.5, ey + ly * 5 - 3, 2.6, '#FFFFFF');
      const lid = mood === 'deadpan' ? 0.55 : mood === 'smirk' ? 0.38 : mood === 'focus' ? 0.45 : 0;
      if (lid > 0) { c.beginPath(); c.rect(ex - 17 * big, ey - 17 * big, 34 * big, 34 * big * lid); c.fillStyle = PBR.mask; c.fill(); }
    }
    c.beginPath(); c.moveTo(-11, 14); c.quadraticCurveTo(0, 8, 11, 14); c.quadraticCurveTo(8, 26, 0, 27); c.quadraticCurveTo(-8, 26, -11, 14); c.closePath(); c.fillStyle = PBR.nose; c.fill();
    circle(c, -3, 15, 2.4, 'rgba(255,255,255,0.7)');
    c.lineCap = 'round'; c.strokeStyle = PBR.mouth; c.lineWidth = 3;
    if (mood === 'laugh') { ellipse(c, 0, 40, 15, 12, PBR.mouth); ellipse(c, 0, 45, 9, 5, PBR.tongue); }
    else if (mood === 'shock') { ellipse(c, 0, 46, 11, 16, PBR.mouth); }
    else if (mood === 'smirk' || mood === 'proud') { c.beginPath(); c.moveTo(-12, 36); c.quadraticCurveTo(2, 42, 16, 30); c.stroke(); }
    else if (mood === 'focus') { c.beginPath(); c.moveTo(-10, 37); c.lineTo(10, 37); c.stroke(); ellipse(c, 7, 41, 5, 4, PBR.tongue); }
    else if (mood === 'deadpan') { c.beginPath(); c.moveTo(-11, 38); c.lineTo(11, 38); c.stroke(); }
    else { c.beginPath(); c.moveTo(0, 27); c.lineTo(0, 33); c.moveTo(-10, 36); c.quadraticCurveTo(0, 41, 10, 36); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.6;
    for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(sd * 22, 28 + k * 4); c.lineTo(sd * 58, 22 + k * 10); c.stroke(); }
    if (mood === 'shock') for (const sd of [-1, 1]) { ellipse(c, sd * 60, -36, 4, 7, rgba('#9FE8FF', 0.9)); }
  });
  if (o.mirror || o.marsh || o.bump || o.dazed) pbDoctorHead(c, o, t);
  c.restore();
  if (arms === 'free') { const hs = [res.pawL, res.pawR]; if (o.held) o.held(c, hs); [-1, 1].forEach((sd, i) => { const h = hs[i]; circle(c, h[0], h[1], 17, PBR.paw); for (const k of [-1.5, -0.5, 0.5, 1.5]) circle(c, h[0] + k * 7, h[1] - 11, 5.5, PBR.pawHi); }); if (o.front) o.front(c, hs); }
  c.restore();
  return res;
}
function pbCoat(c, o) {
  c.save();
  c.beginPath(); c.ellipse(0, -94, 80, 96, 0, 0, 7); c.clip();
  c.fillStyle = '#F4F5FA'; c.fillRect(-90, -200, 180, 210);
  c.fillStyle = 'rgba(120,126,150,0.22)'; c.fillRect(-90, -200, 20, 210); c.fillRect(70, -200, 20, 210);
  c.beginPath(); c.moveTo(-28, -192); c.lineTo(0, -100); c.lineTo(28, -192); c.closePath(); c.fillStyle = PBR.belly; c.fill();
  for (const sd of [-1, 1]) {
    c.beginPath(); c.moveTo(sd * 28, -192); c.lineTo(sd * 48, -152); c.lineTo(sd * 16, -130); c.lineTo(0, -100); c.closePath(); c.fillStyle = '#E1E3EE'; c.fill();
    c.beginPath(); c.moveTo(sd * 28, -192); c.lineTo(sd * 48, -152); c.lineTo(sd * 16, -130); c.lineWidth = 2.5; c.strokeStyle = '#C3C7D4'; c.stroke();
  }
  line(c, 0, -100, 0, 6, 2.5, '#C3C7D4');
  for (const y of [-76, -46, -16]) circle(c, 7, y, 4.2, '#B5B9C6');
  rrect(c, -60, -104, 32, 26, 4); c.fillStyle = '#E1E3EE'; c.fill(); line(c, -60, -104, -28, -104, 2.5, '#C3C7D4');
  line(c, -50, -122, -50, -100, 5, '#2F7FD8'); circle(c, -50, -122, 3.2, '#1E5FB0');
  c.restore();
}
function pbDoctorHead(c, o, t) {
  c.save();
  if (o.mirror) {
    c.beginPath(); c.moveTo(-90, -10); c.quadraticCurveTo(0, -78, 90, -10); c.lineWidth = 11; c.strokeStyle = '#2B2D38'; c.stroke();
    c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.moveTo(-84, -16); c.quadraticCurveTo(0, -80, 84, -16); c.stroke();
    c.save(); c.translate(-22, -58); c.rotate(-0.28);
    ellipse(c, 0, 0, 31, 27, '#3A3D4C'); ellipse(c, 0, 0, 27, 23, '#DDE4F2');
    ellipse(c, -8, -7, 11, 6, 'rgba(255,255,255,0.95)', -0.5); ellipse(c, 0, 0, 6, 5, '#3A3D4C');
    c.restore();
  }
  if (o.bump > 0.01) { const b = E.outBack(clamp(o.bump), 2.4); ellipse(c, 30, -60, 16 * b, 12 * b, '#F08AA0'); ellipse(c, 26, -65, 5 * b, 3.5 * b, 'rgba(255,255,255,0.8)'); }
  if (o.marsh > 0.01) {
    const k = E.outBack(clamp(o.marsh), 2.2), sq = 0.25 * (1 - clamp(o.marsh * 2 - 1));
    c.save(); c.translate(-20, -84 + 12 * (1 - k)); c.rotate(-0.42); c.scale(k * (1 + sq), k * (1 - sq));
    rrect(c, -22, -26, 44, 50, 13); c.fillStyle = '#E6DDCB'; c.fill(); rrect(c, -20, -26, 40, 47, 12); c.fillStyle = '#FFFDF7'; c.fill();
    ellipse(c, 0, -20, 19, 7, '#FFFFFF'); ellipse(c, -9, -2, 4, 11, 'rgba(255,255,255,0.9)');
    c.restore();
  }
  if (o.dazed > 0.01) {
    for (let i = 0; i < 3; i++) {
      const a = t * 5 + (i * Math.PI * 2) / 3, x = Math.cos(a) * 70, y = -104 + Math.sin(a) * 16;
      c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = clamp(o.dazed);
      c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 5 : 12, aa = (j * Math.PI) / 5; c.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); } c.closePath();
      c.fillStyle = '#FFE27A'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5A3608'; c.stroke();
      c.restore();
    }
  }
  c.restore();
}
