// pr_mole.js — the palm reader: a very short-sighted mole in a wizard's hat who has to put its nose right INTO a palm to read it.
// prMole(c, x, y, s, t, o): (x, y) = under its feet, s = px per unit (100 units tall without the hat), looking to the right (o.flip: left).
// o: {nose: [x, y] the tip of the snout in units from the feet (default [60, -72]; far away = it stretches), pinch 0..1 (the nose squashed), hot 0..1 (red),
//     mood: calm awe shock cross love flat sly sad squint proud · look [x, y] -1..1 · blink · open 0..1 (mouth) · armN / armF: [x, y] where the near / far paw is
//     (null = at its side) · pawN / pawF (the paw's angle) · lean (rad) · squash · hat 0..1 · gear 0..1 (a surgeon's cap and lamp, and a mask worn the wrong way: nose out) · plaster (on the nose)
//     item(g, near, far): drawn in the paws · behind(g): drawn before the body}
// moQ(x, y, s, p) turns a screen point into its units. moHeart, moStar, moHonk (sound waves round a squeezed nose), moTape (a tape measure).
'use strict';
const MO = { fur: '#8E5B45', furLt: '#D7A588', furDk: '#63392B', pink: '#FF6F96', pinkDk: '#D9436F', pinkLt: '#FFD0DB', cape: '#2B50E2', capeDk: '#1B2FA0', capeLt: '#5C82FF', gold: '#FFD23F', goldDk: '#B97A10',
  lens: '#F4FBFF', claw: '#FFF6E0', mint: '#3FDDB8', mintDk: '#1A9C86', scrub: '#8FDCFF', scrubDk: '#3E9BD6', mask: '#BFF3FF', ink: '#1B1030' };
const moQ = (x, y, s, p) => [(p[0] - x) / s, (p[1] - y) / s];
function moStar(c, x, y, r, col, rot = 0, n = 5, inner = 0.46) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -PI / 2 + rot + i * PI / n, q = i % 2 ? r * inner : r; c[i ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a)); } c.closePath(); c.lineJoin = 'round'; c.fillStyle = col; c.fill(); }
function moHeartP(c, x, y, s) { c.beginPath(); c.moveTo(x, y + 0.62 * s); c.bezierCurveTo(x - 1.05 * s, y - 0.05 * s, x - 0.72 * s, y - 0.92 * s, x, y - 0.42 * s); c.bezierCurveTo(x + 0.72 * s, y - 0.92 * s, x + 1.05 * s, y - 0.05 * s, x, y + 0.62 * s); c.closePath(); }
function moHeart(c, x, y, s, col = '#FF3D78', rot = 0, dk = '#8E0F3E') { if (s < 0.5) return; c.save(); c.translate(x, y); c.rotate(rot); moHeartP(c, 0, 0, s * 1.16); c.fillStyle = dk; c.fill(); moHeartP(c, 0, 0, s); c.fillStyle = col; c.fill(); paint(() => ellipse(c, -0.36 * s, -0.36 * s, 0.17 * s, 0.11 * s, 'rgba(255,255,255,0.85)', -0.6)); c.restore(); }
function moPaw(c, x, y, a, s = 1, open = 0.6) {   // a digging paw: a broad pink palm and four claws; a = the way it points
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  for (let i = 0; i < 4; i++) { const b = (i - 1.5) * lerp(0.26, 0.42, open), x1 = 7 * Math.cos(b), y1 = 9 * Math.sin(b) + (i - 1.5) * 1.6, x2 = 16.5 * Math.cos(b), y2 = 15 * Math.sin(b) + (i - 1.5) * 1.6; line(c, x1, y1, lerp(x1, x2, 0.55), lerp(y1, y2, 0.55), 5.4, MO.pink); line(c, lerp(x1, x2, 0.62), lerp(y1, y2, 0.62), x2, y2, 3.2, MO.claw); }
  ellipse(c, 1.5, 0, 9.4, 10.2, MO.pink); paint(() => ellipse(c, 0.2, 0, 5.2, 5.8, MO.pinkLt)); c.restore();
}
function moEye(c, x, y, r, m, L, bl, t, far) {
  circle(c, x, y, r + 2.5, MO.gold); circle(c, x, y, r, MO.lens);
  if (m === 'love') { moHeart(c, x, y + 0.5, r * (0.86 + 0.09 * Math.sin(t * loopW(12))), '#FF2F6E', 0, '#B40E46'); return; }
  if (bl > 0.6 || m === 'squint' || m === 'proud') { c.lineCap = 'round'; c.lineWidth = 2.6; c.strokeStyle = MO.ink; c.beginPath(); if (m === 'squint') { const d = far ? -1 : 1; c.moveTo(x - d * r * 0.5, y - r * 0.42); c.lineTo(x + d * r * 0.42, y); c.lineTo(x - d * r * 0.5, y + r * 0.42); } else c.arc(x, y + (m === 'proud' ? r * 0.3 : -r * 0.2), r * 0.52, m === 'proud' ? PI * 1.12 : PI * 0.1, m === 'proud' ? PI * 1.88 : PI * 0.9); c.stroke(); return; }
  const wide = m === 'shock' || m === 'cross', pr = r * (wide ? 0.30 : m === 'awe' ? 0.62 : 0.52), ly = m === 'flat' || m === 'sly' ? 0.12 : 0, ox = clamp(L[0], -1, 1) * (r - pr) * 0.72, oy = clamp(L[1] + ly, -1, 1) * (r - pr) * 0.72;
  circle(c, x + ox, y + oy, pr, MO.ink); circle(c, x + ox - pr * 0.32, y + oy - pr * 0.36, pr * 0.34, '#FFFFFF');
  const lid = { flat: 0.46, sly: 0.42, sad: 0.26 }[m] || 0;      // the upper lid, in fur
  if (lid) { c.save(); c.beginPath(); c.arc(x, y, r + 0.4, 0, 7); c.clip(); c.fillStyle = MO.fur; c.beginPath(); const tl = m === 'sad' ? -0.30 : m === 'sly' ? 0.26 : 0; c.moveTo(x - r * 1.3, y - r * 1.3); c.lineTo(x + r * 1.3, y - r * 1.3); c.lineTo(x + r * 1.3, y - r + 2 * r * lid - tl * r); c.lineTo(x - r * 1.3, y - r + 2 * r * lid + tl * r); c.closePath(); c.fill(); c.lineWidth = 1.8; c.strokeStyle = MO.furDk; c.stroke(); c.restore(); }
}
function prMole(c, x, y, s, t, o = {}) {
  const m = o.mood || 'calm', N = o.nose || [60, -72], L = o.look || [0.6, 0], pn = clamp(o.pinch || 0), hot = clamp(o.hot || 0), g = clamp(o.gear || 0), sq = o.squash || 0, bob = o.still ? 0 : 0.8 * Math.sin(t * loopW(2.4) + 1), op = o.open === undefined ? { awe: 0.4, shock: 1, love: 0.7, cross: 0.6, proud: 0.35 }[m] || 0 : o.open;
  const cape = g > 0.5 ? MO.scrub : MO.cape, capeDk = g > 0.5 ? MO.scrubDk : MO.capeDk;
  c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); c.rotate(o.lean || 0); c.scale(s * (1 + 0.35 * sq), s * (1 - sq)); c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.behind) o.behind(c);
  if (c === ctx) { const m = c.getTransform(); gctx.save(); gctx.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2); gctx.globalCompositeOperation = 'destination-out'; gctx.globalAlpha = 0.9; ellipse(gctx, 0, -31, 40, 34, '#000'); ellipse(gctx, 4, -80, 31, 28, '#000'); gctx.beginPath(); gctx.moveTo(-25, -100); gctx.lineTo(23, -100); gctx.lineTo(4, -170); gctx.lineTo(-22, -172); gctx.closePath(); gctx.fill(); gctx.restore(); }   // its outline out of the glow layer (pr_hand.js, prShut)
  const sN = [0, -50 + bob * 0.4], sF = [22, -50 + bob * 0.4], aN = o.armN || [-16, -20], aF = o.armF || [36, -22];
  const arm = (sh, h, pa, near, el) => { if (el) { line(c, sh[0], sh[1], el[0], el[1], 14.5, near ? cape : capeDk); sh = el; } const dx = h[0] - sh[0], dy = h[1] - sh[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, an = pa === undefined || pa === null ? Math.atan2(uy, ux) : pa; line(c, h[0] - ux * 14, h[1] - uy * 14, h[0] - ux * 4, h[1] - uy * 4, 9.5, MO.fur); line(c, sh[0], sh[1], h[0] - ux * 14, h[1] - uy * 14, 14.5, near ? cape : capeDk); line(c, h[0] - ux * 14.5, h[1] - uy * 14.5, h[0] - ux * 14, h[1] - uy * 14, 17, g > 0.5 ? MO.scrubDk : MO.gold); moPaw(c, h[0], h[1], an, 1, o.grip ? 0.1 : 0.6); };
  if (o.armOnly) { actor(() => arm(sF, aF, o.pawF, true, o.elbowF)); if (o.item) o.item(c, aN, aF); c.restore(); return; }   // (its far arm alone, over a hand that hides the rest of it)
  actor(() => {
    if (!o.noArmF) arm(sF, aF, o.pawF, false, o.elbowF);
    for (const [fx, d] of [[20, 1], [-10, 0]]) { ellipse(c, fx, -3, 13, 6, MO.pinkDk); ellipse(c, fx, -4.2, 12, 5.2, MO.pink); }
    // the cape: a bell that hangs from the neck
    c.beginPath(); c.moveTo(-15, -62 + bob); c.bezierCurveTo(-34, -46, -42, -20, -45, -3); c.quadraticCurveTo(-22, 5, 2, 0); c.quadraticCurveTo(26, 5, 43, -3); c.bezierCurveTo(40, -24, 34, -46, 26, -60 + bob); c.closePath(); c.fillStyle = cape; c.fill();
  });
  paint(() => { c.beginPath(); c.moveTo(-45, -4); c.quadraticCurveTo(-22, 4, 2, -1); c.quadraticCurveTo(26, 4, 43, -4); c.lineWidth = 3.6; c.strokeStyle = g > 0.5 ? MO.scrubDk : MO.gold; c.stroke();
    if (g < 0.5) { moStar(c, -24, -22, 6.2, MO.gold, 0.2); moStar(c, 24, -16, 5.2, MO.gold, -0.2); moStar(c, -10, -36, 3.8, MO.gold, 0.5); moStar(c, 6, -20, 3.4, MO.gold, 0.1); } else { rrect(c, 6, -34, 18, 15, 3); c.fillStyle = MO.scrubDk; c.fill(); line(c, 12, -40, 12, -28, 2.4, '#FF4F6E'); line(c, 17, -40, 17, -28, 2.4, '#FFD23F'); }
    c.beginPath(); c.moveTo(4, -56); c.quadraticCurveTo(-2, -28, 3, -4); c.lineWidth = 2.2; c.strokeStyle = capeDk; c.stroke(); });
  const hy = -80 + bob, hx = 4 + (o.headX || 0);
  actor(() => {
    ellipse(c, hx, hy, 29, 27, MO.fur); ellipse(c, hx - 24, hy + 13, 9, 10, MO.fur);
    // the snout: from the face to the nose, thinner as it stretches
    const B = [hx + 15, hy + 5], d = Math.hypot(N[0] - B[0], N[1] - B[1]), th = clamp(46 / Math.max(d, 30), 0.55, 1.05), M = [lerp(B[0], N[0], 0.55), lerp(B[1], N[1], 0.55) - (o.sag === undefined ? 1.5 : o.sag)];
    fkCap(c, B, M, 18.5, 12.2 * th, MO.fur); fkCap(c, M, N, 12.2 * th, 7.6, MO.fur);
  });
  paint(() => { const B = [hx + 15, hy + 5], M = [lerp(B[0], N[0], 0.62), lerp(B[1], N[1], 0.62)]; fkCap(c, [M[0], M[1] + 1], [N[0], N[1] + 0.5], 7.2, 6.4, MO.furLt);
    for (const [k, a] of [[0.62, -0.5], [0.62, 0.55], [0.72, 0.95]]) { const p = [lerp(B[0], N[0], k), lerp(B[1], N[1], k) + 5]; line(c, p[0], p[1], p[0] - 17 * Math.cos(a), p[1] + 15 * Math.sin(a) + 5, 1.2, 'rgba(60,30,22,0.65)'); }
    // the mouth, under the snout
    const mx = hx + 17, my = hy + 21; if (g < 0.5) { if (op > 0.05) { c.beginPath(); c.moveTo(mx - 10, my - 3); c.quadraticCurveTo(mx + 3, my + 1, mx + 15, my - 5); c.bezierCurveTo(mx + 15, my + 6 + 10 * op, mx + 8, my + 5 + 13 * op, mx + 1, my + 5 + 13 * op); c.bezierCurveTo(mx - 7, my + 5 + 13 * op, mx - 11, my + 4 + 6 * op, mx - 10, my - 3); c.closePath(); c.fillStyle = '#4A0F26'; c.fill(); ellipse(c, mx + 1.5, my + 3.2 + 5.6 * op, 5.6, 2.0 + 2.0 * op, '#FF7C95'); }
      else { c.beginPath(); const dn = m === 'sad' || m === 'flat' ? (m === 'sad' ? -5 : 0) : m === 'sly' ? 4 : 6; c.moveTo(mx - 10, my - 2 - dn * 0.2); c.quadraticCurveTo(mx + 2, my + dn, mx + 14, my - 5 - (m === 'sly' ? 3 : 0)); c.lineWidth = 2.8; c.strokeStyle = MO.ink; c.stroke(); } }
    if (m === 'proud') ellipse(c, hx - 6, hy + 11, 7.5, 5, 'rgba(255,90,130,0.6)');
    // glasses as thick as jam-jar bottoms
    line(c, hx - 25, hy - 6, hx - 3, hy - 8, 3, MO.gold); moEye(c, hx + 26, hy - 11, 9.4, m, L, o.blink || 0, t, true); moEye(c, hx + 6, hy - 9, 12.2, m, L, o.blink || 0, t, false); c.beginPath(); c.arc(hx + 17.6, hy - 12, 3.6, PI * 1.1, PI * 1.9); c.lineWidth = 2.6; c.strokeStyle = MO.gold; c.stroke();
    if (m !== 'love') { c.beginPath(); c.arc(hx + 6, hy - 9, 9.2, PI * 1.12, PI * 1.42); c.lineWidth = 2.2; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.stroke(); } });
  // the nose
  const na = Math.atan2(N[1] - hy, N[0] - hx); actor(() => { c.save(); c.translate(N[0], N[1]); c.rotate(na); ellipse(c, 2, 0, 9.4 * (1 - 0.40 * pn), 8.8 * (1 + 0.55 * pn), mixH(MO.pink, '#FF1F3D', hot)); c.restore(); });
  paint(() => { c.save(); c.translate(N[0], N[1]); c.rotate(na); ellipse(c, 3.2, -3.6 * (1 + 0.5 * pn), 2.8, 1.8, 'rgba(255,255,255,0.9)'); if (o.plaster) { c.rotate(0.5); for (const r of [0.7, -0.7]) { c.save(); c.rotate(r); rrect(c, -9, -2.6, 18, 5.2, 2.4); c.fillStyle = '#FFE3B8'; c.fill(); c.lineWidth = 0.8; c.strokeStyle = '#D79B5A'; c.stroke(); c.restore(); } } c.restore(); });
  // the hat (or a surgeon's cap, mask and lamp)
  const hk = o.hat === undefined ? 1 : o.hat; if (hk > 0.02 && g < 0.5) { c.save(); c.translate(hx - 5 + (o.hatX || 0), hy - 22 - (o.hatUp || 0)); c.rotate(-0.16 + (o.hatRot || 0)); c.scale(hk, hk);
    actor(() => { ellipse(c, 0, 0, 33, 8.5, MO.capeDk); c.beginPath(); c.moveTo(-21, -2); c.quadraticCurveTo(-15, -34, -6, -52); c.quadraticCurveTo(-2, -64, -20, -70); c.quadraticCurveTo(8, -76, 14, -52); c.quadraticCurveTo(18, -26, 22, -2); c.quadraticCurveTo(0, 6, -21, -2); c.closePath(); c.fillStyle = MO.cape; c.fill(); });
    paint(() => { c.beginPath(); c.moveTo(-20.5, -5); c.quadraticCurveTo(0, 3, 21.5, -5); c.lineWidth = 5; c.strokeStyle = MO.gold; c.stroke(); moStar(c, 3, -22, 7.4, MO.gold, 0.15); moStar(c, 6, -43, 4.4, MO.gold, 0.5); moStar(c, -9, -36, 3, MO.gold, 0.1); circle(c, -21, -70, 4.6, MO.gold); }); c.restore(); }
  if (g > 0.02) { const k = E.outBack(g, 1.8); c.save(); c.translate(hx, hy); c.scale(k, k);
    actor(() => { c.beginPath(); c.moveTo(-30, -9); c.bezierCurveTo(-36, -44, 26, -52, 30, -16); c.quadraticCurveTo(2, -24, -30, -9); c.closePath(); c.fillStyle = MO.scrub; c.fill(); });
    paint(() => { for (const [q, u] of [[-14, -29], [2, -34], [17, -27]]) moStar(c, q, u, 4, '#FFFFFF', 0.2); });
    // the mask: a flat square of pleated cloth over the mouth, two loops round the ear, the nose left out of it
    actor(() => { c.save(); c.translate(17, 21); c.rotate(-0.10); rrect(c, -19, -9.5, 38, 24, 3.5); c.fillStyle = '#F4FBFF'; c.fill(); c.restore(); });
    paint(() => { c.save(); c.translate(17, 21); c.rotate(-0.10); rrect(c, -16.5, -7, 33, 19, 2.5); c.fillStyle = '#7FD8E8'; c.fill(); for (const q of [-2, 3.2, 8.4]) line(c, -14.5, q, 14.5, q, 1.7, '#4FB3C9'); c.restore(); line(c, -24, 6, -1, 14, 2, '#FFFFFF'); line(c, -24, 14, -2, 30, 2, '#FFFFFF'); });
    paint(() => { circle(c, -2, -24, 9.6, '#8B97B8'); circle(c, -2, -24, 7.6, '#FFFDF0'); circle(c, -2, -24, 3, '#FFE79A'); }); c.restore(); }
  actor(() => arm(sN, aN, o.pawN, true));
  if (o.item) o.item(c, aN, aF);
  c.restore();
}
// honk: three short waves off a squeezed nose (screen space), u 0..1
function moHonk(x, y, r, u, dir = -PI / 2) { if (u <= 0 || u >= 1) return; screenSpace(); paint(() => { for (const c of [ctx, gctx]) for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const q = r * (1 + 0.62 * i + 0.8 * E.outCubic(u)), a = dir + sd * 0.85; c.beginPath(); c.arc(x, y, q, a - 0.42, a + 0.42); c.lineCap = 'round'; c.lineWidth = 15 * (1 - u) + 3; c.strokeStyle = rgba('#FFE14A', (c === ctx ? 1 : 0.35) * (1 - 0.6 * u)); c.stroke(); } }); }
// a word that bursts out (screen space): HONK!
function moWord(txt, x, y, size, k, rot = -0.08, col = '#FFE14A', edge = '#4A1238') { if (k <= 0.02) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); const z = E.outBack(clamp(k), 2.2); prShut((g) => { g.translate(x, y); g.rotate(rot); g.fillRect(-size * 1.05 * z, -size * 0.60 * z, size * 2.1 * z, size * 1.2 * z); }, 1); ctx.scale(z, z); ctx.font = `400 ${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; paint(() => { ctx.lineWidth = size * 0.30; ctx.strokeStyle = '#FFFFFF'; ctx.strokeText(txt, 0, 0); ctx.lineWidth = size * 0.17; ctx.strokeStyle = edge; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); }); ctx.restore(); }
// a label pill with a pointer (screen space). to = the point it names (or null)
function moTag(txt, x, y, k, bg, to, size = 58, ink = '#FFFFFF') {
  if (k <= 0.02) return; screenSpace(); const z = E.outBack(clamp(k), 1.9); ctx.save(); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(txt).width + size * 0.95, h = size * 1.52;
  if (to) { const dx = to[0] - x, dy = to[1] - y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, b = size * 0.36, e = [lerp(x, to[0], z), lerp(y, to[1], z)]; for (const [g, cc] of [[7, MO.ink], [0, bg]]) { ctx.beginPath(); ctx.moveTo(x + nx * (b + g), y + ny * (b + g)); ctx.lineTo(e[0] + dx / l * g, e[1] + dy / l * g); ctx.lineTo(x - nx * (b + g), y - ny * (b + g)); ctx.closePath(); ctx.fillStyle = cc; ctx.fill(); } }
  prShut((g) => { g.translate(x, y); g.scale(z, z); rrect(g, -w / 2 - 7, -h / 2 - 7, w + 14, h + 14, h * 0.32 + 7); g.fillStyle = '#000'; g.fill(); }, 1);
  ctx.translate(x, y); ctx.scale(z, z); rrect(ctx, -w / 2 - 7, -h / 2 - 7, w + 14, h + 14, h * 0.32 + 7); ctx.fillStyle = MO.ink; ctx.fill(); rrect(ctx, -w / 2, -h / 2, w, h, h * 0.32); ctx.fillStyle = bg; ctx.fill();
  paint(() => { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ink; ctx.fillText(txt, 0, size * 0.05); }); ctx.restore();
}
// a sticking plaster (two strips crossed) at a point, under the current transform
function moPlaster(c, x, y, s, rot = 0.5) { paint(() => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); for (const r of [0.7, -0.7]) { c.save(); c.rotate(r); rrect(c, -14, -4.4, 28, 8.8, 4); c.fillStyle = '#FFE3B8'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#C98A45'; c.stroke(); c.restore(); } rrect(c, -4.4, -4.4, 8.8, 8.8, 2); c.fillStyle = '#FFD39A'; c.fill(); c.restore(); }); }
