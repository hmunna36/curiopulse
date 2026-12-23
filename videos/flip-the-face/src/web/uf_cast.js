// uf_cast.js (flip-the-face, 24 Dec 2026): who is in it besides him. Loaded after uf_world.js.
//   ufChimp(c, o)     a chimp in an elf's suit (origin between its feet, about 340 tall): moods calm, sly, love, unsure, scream, deadpan, shut;
//                     arms to targets (armL / armR = {to: [x, y], hand: 'fist' | 'flat' | 'point' | 'thumb'}), hat tip o.tip -1..1, o.head(c) = something held at its face
//   ufChimpAt(x, y, s, rot, o)   the same as an actor under the camera
//   ufBrain(c, x, y, s, t, o)    the brain as an elf who checks faces (hat, round glasses): moods read, alarm, relief, count, smug; arms to targets
//   ufStamper(c, x, y, s, rot)   its rubber stamp; ufBadge(c, x, y, s, rot, txt, k, col) the mark it leaves
'use strict';
const CHP = { fur: '#5B3626', furSh: '#3F241A', skin: '#F0C197', skinHi: '#FCE0C2', skinDk: '#C98B62', ear: '#E2A981', earIn: '#C27C5E', mouth: '#5E1220', tongue: '#FF7F8C', dark: '#1C1014',
  green: '#12A150', greenDk: '#0B7438', red: '#E8283A', gold: '#FFC93C', goldDk: '#D18F14' };
const ufRR = (c, x, y, w, h, r, col) => { rrect(c, x, y, w, h, r); c.fillStyle = col; c.fill(); };
function ufBell(c, x, y, r) { circle(c, x, y, r, CHP.gold); paint(() => { circle(c, x - r * 0.3, y - r * 0.32, r * 0.32, '#FFF1B8'); line(c, x - r * 0.62, y + r * 0.22, x + r * 0.62, y + r * 0.22, Math.max(1.6, r * 0.2), CHP.goldDk); circle(c, x, y + r * 0.45, r * 0.2, '#6A3B08'); }); }

function ufChArm(c, sd, A) {
  const s0 = [sd * 62, -150], h = A.to, mx = (s0[0] + h[0]) / 2 + sd * (A.el === undefined ? 34 : A.el), my = (s0[1] + h[1]) / 2 + (A.ey === undefined ? 22 : A.ey);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = CHP.fur; c.lineWidth = 38; c.beginPath(); c.moveTo(s0[0], s0[1]); c.quadraticCurveTo(mx, my, h[0], h[1]); c.stroke();
  { const u = 0.34, q = (a, b, d) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * b + u * u * d; c.strokeStyle = CHP.green; c.lineWidth = 48; c.beginPath(); c.moveTo(s0[0], s0[1]); c.quadraticCurveTo(lerp(s0[0], mx, u), lerp(s0[1], my, u), q(s0[0], mx, h[0]), q(s0[1], my, h[1])); c.stroke(); }
  const L = Math.hypot(h[0] - mx, h[1] - my) || 1, d = [(h[0] - mx) / L, (h[1] - my) / L], ang = A.ang === undefined ? Math.atan2(d[1], d[0]) : A.ang;
  c.save(); c.translate(h[0] + d[0] * 8, h[1] + d[1] * 8); c.rotate(ang);
  if (A.hand === 'flat') { for (const q of [-0.7, -0.25, 0.2, 0.62]) line(c, 6, q * 13, 14 + Math.cos(q) * 34, Math.sin(q) * 38, 12.5, CHP.skin); line(c, -2, -10 * sd, 6, -31 * sd, 12.5, CHP.skin); }
  else if (A.hand === 'point') line(c, 8, -4, 54, -4, 13, CHP.skin);
  else if (A.hand === 'thumb') { c.save(); c.rotate(-ang + (A.up || -Math.PI / 2)); line(c, 4, 0, 40, 0, 15, CHP.skin); c.restore(); }
  ellipse(c, 3, 0, 22, 20, CHP.skin);
  paint(() => { if (A.hand !== 'flat') for (const q of [-9, -1, 7]) line(c, 13, q, 22, q, 4, CHP.skinDk); });
  c.restore();
}
function ufChMouth(c, m, o) {
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = CHP.mouth; c.lineWidth = 5.5;
  if (m === 'scream') {
    c.beginPath(); c.ellipse(0, 57, 33, 42, 0, 0, Math.PI * 2); c.fillStyle = CHP.mouth; c.fill(); c.save(); c.clip();
    ufRR(c, -30, 12, 60, 15, 4, '#FFFFFF'); ufRR(c, -26, 88, 52, 14, 4, '#FFFFFF'); ellipse(c, 0, 82, 21, 17, CHP.tongue); ellipse(c, 0, 36, 6, 9, '#B03A4C'); c.restore();
  } else if (m === 'love') { c.beginPath(); c.moveTo(-34, 34); c.quadraticCurveTo(0, 48, 34, 34); c.quadraticCurveTo(20, 74, 0, 74); c.quadraticCurveTo(-20, 74, -34, 34); c.closePath(); c.fillStyle = CHP.mouth; c.fill(); c.save(); c.clip(); c.fillStyle = '#FFFFFF'; c.fillRect(-34, 32, 68, 13); ellipse(c, 0, 72, 19, 12, CHP.tongue); c.restore(); }
  else if (m === 'sly') { c.beginPath(); c.moveTo(-26, 46); c.quadraticCurveTo(6, 62, 34, 34); c.stroke(); line(c, 34, 34, 41, 28, 4.5, CHP.mouth); }
  else if (m === 'unsure') { c.beginPath(); c.moveTo(-24, 50); c.bezierCurveTo(-12, 38, -6, 60, 6, 50); c.bezierCurveTo(14, 42, 20, 56, 27, 49); c.stroke(); }
  else if (m === 'deadpan' || m === 'shut') { c.beginPath(); c.moveTo(-24, 50); c.lineTo(24, 50); c.stroke(); }
  else if (m === 'shh') { ellipse(c, 0, 50, 9, 10, CHP.mouth); }
  else { c.beginPath(); c.moveTo(-26, 44); c.quadraticCurveTo(0, 62, 26, 44); c.stroke(); }
}
function ufChHead(c, o = {}) {
  const m = o.mood || 'calm', lk = o.look || [0, 0], sc = m === 'scream';
  for (const sd of [-1, 1]) { ellipse(c, sd * 112, 2, 31, 35, CHP.ear); paint(() => ellipse(c, sd * 115, 4, 18, 22, CHP.earIn)); }
  c.beginPath(); c.moveTo(-100, 8); c.bezierCurveTo(-108, -70, -60, -104, 0, -104); c.bezierCurveTo(60, -104, 108, -70, 100, 8); c.bezierCurveTo(98, 70, 52, 102 + (sc ? 14 : 0), 0, 102 + (sc ? 14 : 0)); c.bezierCurveTo(-52, 102 + (sc ? 14 : 0), -98, 70, -100, 8); c.closePath(); c.fillStyle = CHP.fur; c.fill();
  c.beginPath(); c.moveTo(0, -50); c.bezierCurveTo(-18, -78, -82, -68, -76, -14); c.bezierCurveTo(-74, 12, -64, 26, -60, 46); c.bezierCurveTo(-52, 92 + (sc ? 20 : 0), 52, 92 + (sc ? 20 : 0), 60, 46); c.bezierCurveTo(64, 26, 74, 12, 76, -14); c.bezierCurveTo(82, -68, 18, -78, 0, -50); c.closePath(); c.fillStyle = CHP.skin; c.fill();
  paint(() => {
    ellipse(c, 0, 42 + (sc ? 10 : 0), 55, 40 + (sc ? 12 : 0), CHP.skinHi);
    const shut = m === 'shut' || (o.blink || 0) > 0.6;
    for (const sd of [-1, 1]) {
      const ex = sd * 34, ey = -12;
      if (m === 'love') { c.save(); c.translate(ex, ey); c.beginPath(); c.moveTo(-17, 6); c.quadraticCurveTo(0, -20, 17, 6); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = CHP.dark; c.stroke(); c.restore(); continue; }
      if (shut) { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 6.5; c.strokeStyle = CHP.dark; c.beginPath(); c.moveTo(ex - sd * 14, ey - 10); c.lineTo(ex + sd * 6, ey); c.lineTo(ex - sd * 14, ey + 10); c.stroke(); continue; }
      const big = sc ? 1.5 : m === 'unsure' ? 1.14 : 1.04; ellipse(c, ex, ey, 17.5 * big, 19 * big, '#FFFFFF');
      const px = ex + clamp(lk[0], -1, 1) * 7.5, py = ey + clamp(lk[1], -1, 1) * 8, pr = sc ? 4.6 : 10.5; circle(c, px, py, pr, CHP.dark); if (!sc) circle(c, px - 3.4, py - 4, 3.6, '#FFFFFF');
      const lid = m === 'sly' ? 0.4 : m === 'deadpan' ? 0.48 : (o.lid || 0);
      if (lid > 0) { c.save(); c.beginPath(); c.ellipse(ex, ey, 18.5 * big, 20 * big, 0, 0, 7); c.clip(); c.fillStyle = CHP.skinDk; c.fillRect(ex - 28, ey - 30, 56, 30 - 20 * big + 40 * big * lid); c.restore(); }
    }
    const by = -46 + (sc ? -8 : 0), bt = m === 'sly' ? 6 : m === 'unsure' ? -7 : sc ? -6 : 0;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 12, by + bt); c.quadraticCurveTo(sd * 34, by - 9, sd * 58, by - bt * 0.6 + 5); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = CHP.furSh; c.stroke(); }
    for (const sd of [-1, 1]) ellipse(c, sd * 8, 18, 4.4, 5.6, '#6E3A28', sd * 0.35);
    ufChMouth(c, m, o);
  });
}
function ufChHat(c, o = {}) {                            // sits on the head, in the head's own space
  const tp = o.tip === undefined ? 0.6 : o.tip, T = [tp * 122, -196 + Math.abs(tp) * 74];
  c.save(); c.translate(0, -(o.hat || 0)); c.rotate(o.hatRot || 0);
  c.beginPath(); c.moveTo(-88, -66); c.bezierCurveTo(-80, -150, -20 + tp * 30, -200, T[0], T[1]); c.bezierCurveTo(40 + tp * 40, -150, 86, -120, 88, -66); c.closePath(); c.fillStyle = CHP.green; c.fill();
  c.beginPath(); c.moveTo(-98, -84); for (let i = 0; i <= 6; i++) { const x = -98 + i * 32.6; c.lineTo(x, -84); if (i < 6) c.lineTo(x + 16.3, -36); } c.lineTo(98, -84); c.quadraticCurveTo(0, -112, -98, -84); c.closePath(); c.fillStyle = CHP.red; c.fill();
  for (let i = 0; i < 6; i++) ufBell(c, -98 + i * 32.6 + 16.3, -34, 6.5);
  ufBell(c, T[0], T[1] + 8, 16); c.restore();
}
function ufChimp(c, o = {}) {
  if (!o.noFeet) for (const sd of [-1, 1]) {
    const f = sd < 0 ? o.footL : o.footR;
    if (f) { c.lineCap = 'round'; c.strokeStyle = CHP.fur; c.lineWidth = 42; c.beginPath(); c.moveTo(sd * 34, -40); c.quadraticCurveTo((sd * 34 + f[0]) / 2 + sd * 22, (f[1] - 40) / 2 - 14, f[0], f[1]); c.stroke(); ellipse(c, f[0], f[1], 24, 19, CHP.skin); }
    else { line(c, sd * 38, -34, sd * 44, -14, 42, CHP.fur); ellipse(c, sd * 52, -8, 36, 16, CHP.skin); }
  }
  c.beginPath(); c.moveTo(-58, -168); c.bezierCurveTo(-92, -130, -92, -70, -86, -26); for (let i = 0; i <= 5; i++) { const x = -86 + i * 34.4; c.lineTo(x, -26); if (i < 5) c.lineTo(x + 17.2, 0); } c.bezierCurveTo(92, -70, 92, -130, 58, -168); c.closePath(); c.fillStyle = CHP.green; c.fill();
  ufRR(c, -88, -72, 176, 22, 5, '#23140E'); ufRR(c, -19, -78, 38, 34, 6, CHP.gold); paint(() => ufRR(c, -9, -69, 18, 16, 3, '#23140E'));
  if (!o.armsTop) { ufChArm(c, -1, o.armL || { to: [-92, -40] }); ufChArm(c, 1, o.armR || { to: [92, -40] }); }
  c.beginPath(); c.moveTo(-76, -176); for (let i = 0; i <= 5; i++) { const x = -76 + i * 30.4; c.lineTo(x, -170); if (i < 5) c.lineTo(x + 15.2, -128); } c.lineTo(76, -176); c.closePath(); c.fillStyle = CHP.red; c.fill(); for (let i = 0; i < 5; i++) ufBell(c, -76 + i * 30.4 + 15.2, -126, 6.5);
  c.save(); c.translate(o.headDX || 0, -242 + (o.headDY || 0)); c.rotate(o.headRot || 0); ufChHead(c, o); if (o.hatOff !== true) ufChHat(c, o); c.restore();
  if (o.armsTop) { ufChArm(c, -1, o.armL || { to: [-92, -40] }); ufChArm(c, 1, o.armR || { to: [92, -40] }); }
  if (o.held) o.held(c);
}
function ufChimpAt(x, y, s, rot, o) { actor(() => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ufChimp(ctx, o); ctx.restore(); }); }

// ---------------------------------------------------------------- the brain at its desk (time-flies' brain, in an elf's hat; never a police cap: see videos.md)
function ufBrain(c, x, y, s, t, o = {}) {
  const m = o.mood || 'read', lk = o.look || [0, 0];
  c.save(); c.translate(x, y + (o.still ? 0 : 4 * Math.sin(t * loopW(2.4)))); c.scale(s, s); c.rotate(o.lean || 0);
  const arm = (sd, T) => { const a = [sd * 138, 34], b = T || [sd * 186, 126], mx = (a[0] + b[0]) / 2 + sd * (o.el || 26), my = (a[1] + b[1]) / 2 + 26; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(mx, my, b[0], b[1]); c.lineWidth = 34; c.lineCap = 'round'; c.strokeStyle = CHP.green; c.stroke(); { const L = Math.hypot(b[0] - mx, b[1] - my) || 1, ux = (b[0] - mx) / L, uy = (b[1] - my) / L; line(c, b[0] - ux * 26, b[1] - uy * 26, b[0] - ux * 22, b[1] - uy * 22, 46, CHP.red); }
    if (T && T[2] === 'point') { const L = Math.hypot(b[0] - mx, b[1] - my) || 1; line(c, b[0], b[1], b[0] + (b[0] - mx) / L * 46, b[1] + (b[1] - my) / L * 46, 15, '#FFB3C8'); }
    if (T && T[2] === 'up') { line(c, b[0], b[1], b[0], b[1] - 46, 15, '#FFB3C8'); if (T[3] > 1) line(c, b[0] + 17, b[1], b[0] + 25, b[1] - 42, 15, '#FFB3C8'); }
    circle(c, b[0], b[1], 25, '#FFB3C8'); };
  if (o.armL !== false) arm(-1, o.armL); if (o.armR !== false && !o.armRTop) arm(1, o.armR);
  c.beginPath(); for (const [a, b, r] of [[-150, 20, 62], [-126, -50, 66], [-64, -98, 70], [16, -112, 74], [92, -86, 68], [144, -26, 62], [150, 40, 56], [96, 84, 60], [10, 100, 66], [-84, 88, 62]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); } c.moveTo(150, 0); c.ellipse(0, 0, 150, 96, 0, 0, 7); c.fillStyle = '#FF93B0'; c.fill();
  paint(() => {
    c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = 'rgba(186,60,108,0.55)';
    for (const [a, b, d, e, f, g] of [[-190, -4, -150, -34, -120, 0], [-176, 44, -150, 78, -116, 60], [110, 96, 148, 76, 176, 30], [-30, 138, 6, 116, 44, 142], [150, -60, 176, -24, 196, -30], [-112, 104, -86, 122, -58, 108]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); c.stroke(); }
    const al = m === 'alarm', re = m === 'relief' || m === 'smug';
    for (const ex of [-46, 46]) {
      if (re) { c.beginPath(); c.moveTo(ex - 24, 8); c.quadraticCurveTo(ex, -20, ex + 24, 8); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#5B1838'; c.stroke(); continue; }
      const rx = al ? 34 : 29, ry = al ? 40 : m === 'read' ? 27 : 30; ellipse(c, ex, 0, rx, ry, '#FFFFFF'); c.lineWidth = 4.5; c.strokeStyle = '#7E2748'; c.beginPath(); c.ellipse(ex, 0, rx, ry, 0, 0, 7); c.stroke();
      const pr = al ? 7 : 13; circle(c, ex + lk[0] * 13, lk[1] * 12, pr, '#231028'); if (!al) circle(c, ex + lk[0] * 13 - 4, lk[1] * 12 - 4.5, 4.4, '#FFFFFF');
    }
    const by = al ? -58 : -42, bt = al ? 10 : m === 'read' ? -7 : m === 'count' ? 3 : 0; if (!re || m === 'smug') for (const sd of [-1, 1]) line(c, sd * 20, by - bt, sd * 72, by + bt, 11, '#7E2748');
    if (al) { c.beginPath(); c.ellipse(0, 72, 27, 25, 0, 0, 7); c.fillStyle = '#5A1522'; c.fill(); ellipse(c, 0, 84, 16, 10, '#E0616C'); }
    else if (re) { c.beginPath(); c.moveTo(-32, 48); c.quadraticCurveTo(0, 90, 32, 48); c.closePath(); c.fillStyle = '#5A1522'; c.fill(); }
    else if (m === 'count') ellipse(c, 0, 62, 11, 9, '#5A1522');
    else { c.beginPath(); c.moveTo(-20, 62); c.quadraticCurveTo(0, 54, 20, 62); c.lineWidth = 7; c.strokeStyle = '#5A1522'; c.stroke(); }
  });
  const hk = o.cap === undefined ? 0 : o.cap;                                 // px the hat has jumped
  paint(() => { if (m === 'relief' || m === 'smug') return; const gx = m === 'alarm' ? 6 : 0; c.lineWidth = 7; c.strokeStyle = '#FFC93C'; for (const ex of [-46, 46]) { c.beginPath(); c.ellipse(ex, 2 + gx, 41, 43, 0, 0, Math.PI * 2); c.stroke(); } c.beginPath(); c.moveTo(-6, -4 + gx); c.quadraticCurveTo(0, -12 + gx, 6, -4 + gx); c.stroke(); });   // round glasses
  c.save(); c.translate(4, -52 - hk); c.rotate(o.capRot || 0); c.scale(1.42, 1.18); ufChHat(c, { tip: o.tip === undefined ? -0.62 : o.tip }); c.restore();
  if (o.armR !== false && o.armRTop) arm(1, o.armR);
  c.restore();
}
function ufStamper(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  ufRR(c, -17, -128, 34, 84, 15, '#B5682C'); circle(c, 0, -138, 29, '#D9853C'); paint(() => ellipse(c, -9, -147, 8, 6, 'rgba(255,240,214,0.8)'));
  ufRR(c, -78, -50, 156, 34, 9, '#8C4A1C'); ufRR(c, -84, -18, 168, 18, 5, '#0FA968'); c.restore();
}
function ufBadge(c, x, y, s, rot, txt, k, col = '#0FA968') {
  if (k <= 0.01) return;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * k, s * k); c.font = '400 104px Anton'; const w = c.measureText(txt).width + 66;
  ufRR(c, -w / 2 - 9, -83, w + 18, 166, 34, '#FFFFFF'); ufRR(c, -w / 2, -74, w, 148, 27, col);
  paint(() => { rrect(c, -w / 2 + 11, -63, w - 22, 126, 19); c.lineWidth = 4.5; c.strokeStyle = 'rgba(255,255,255,0.65)'; c.stroke(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText(txt, 0, 7); });
  c.restore();
}
