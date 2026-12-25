// ot_world.js: the place of "Can You Show Your Bottom Teeth on ONE Side?" (26 Dec 2026): a dentist's office on Boxing Day
// night. A teal wall with a snowy window strung with Christmas lights, a FLOSS poster, the dentist's diploma and a lucky
// horseshoe; a mint dentist's chair with its headrest behind him; the overhead lamp (the practical light); an instrument
// tray. The dentist is a horse, Dr. Neigh, in a white coat with a head mirror, a dental mirror in his hoof. And a fly.
// World coordinates: his head's middle at OTW.mh, OTW.ms pixels a head unit; the horse's neck base at OTW.ho, OTW.hs.
'use strict';
const OTW = { mh: [560, 900], ms: 2.4, ho: [40, 1210], hs: 1.7 };
const OTH = {
  coat: '#F6F9FF', coatSh: '#C6D1EA', coatDk: '#97A6CC', hide: '#C2733D', hideSh: '#94502A', hideHi: '#E39C63', muzzle: '#EDB98F',
  muzzleSh: '#C98C64', mane: '#3A2214', maneHi: '#6E4329', eye: '#2A1608', band: '#4F5D7E', mirror: '#E4EEF9', mirrorDk: '#8D9EB8',
  pen1: '#2F7BFF', pen2: '#FF3B5C', tag: '#FFD447',
};
const otHeadW = (hx, hy) => [OTW.mh[0] + hx * OTW.ms, OTW.mh[1] + hy * OTW.ms];     // a point of his head units, in the world
const otHorseW = (u, v) => [OTW.ho[0] + u * OTW.hs, OTW.ho[1] + v * OTW.hs];       // a point of the horse's units, in the world
const otCamHead = (hx, hy, zoom) => { const p = otHeadW(hx, hy); return { x: p[0], y: p[1], zoom, rot: 0 }; };

// ---------------------------------------------------------------- the wall, painted once (wall coordinates = world at medium size)
function initOtWorld() {
  const cv = document.createElement('canvas'); cv.width = 2200; cv.height = 2800;   // covers world x -500..1700, y -300..2500
  const c = cv.getContext('2d'), rng = mulberry32(26);
  c.translate(500, 300);
  const g = c.createLinearGradient(0, -300, 0, 2500); g.addColorStop(0, '#2CC4BC'); g.addColorStop(0.45, '#1FAAA6'); g.addColorStop(1, '#147F86');
  c.fillStyle = g; c.fillRect(-500, -300, 2200, 2800);
  // wallpaper: soft vertical bands and little white tooth sprigs
  for (let x = -500; x < 1700; x += 90) { c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(x, -300, 36, 2800); }
  for (let y = -260; y < 2500; y += 150) for (let x = -470 + ((y / 150) % 2) * 45; x < 1700; x += 90) {
    c.save(); c.translate(x + 18, y); c.fillStyle = 'rgba(255,255,255,0.11)';
    c.beginPath(); c.moveTo(-8, -7); c.quadraticCurveTo(0, -12, 8, -7); c.quadraticCurveTo(10, 4, 5, 9); c.lineTo(2, 2); c.lineTo(-2, 2); c.lineTo(-5, 9); c.quadraticCurveTo(-10, 4, -8, -7); c.fill(); c.restore();
  }
  // a white tiled wainscot low down, with a chrome rail
  c.fillStyle = '#E9F7F6'; c.fillRect(-500, 1420, 2200, 1100);
  c.strokeStyle = 'rgba(80,140,150,0.35)'; c.lineWidth = 3;
  for (let y = 1420; y < 2500; y += 70) { c.beginPath(); c.moveTo(-500, y); c.lineTo(1700, y); c.stroke(); }
  for (let y = 1420, r = 0; y < 2500; y += 70, r++) for (let x = -500 + (r % 2) * 35; x < 1700; x += 70) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 70); c.stroke(); }
  c.fillStyle = '#B9C7D6'; c.fillRect(-500, 1404, 2200, 22); c.fillStyle = '#FFFFFF'; c.fillRect(-500, 1406, 2200, 5);
  // the window (the night outside is drawn live: snow, lights)
  c.fillStyle = '#FFFFFF'; rrect(c, 724, 404, 352, 512, 14); c.fill();
  c.fillStyle = '#D5E4EE'; rrect(c, 736, 416, 328, 488, 8); c.fill();
  // the diploma: DR. NEIGH, D.D.S.
  c.save(); c.translate(150, 380); c.rotate(-0.03);
  c.fillStyle = '#8A5A2B'; rrect(c, -120, -86, 240, 172, 8); c.fill(); c.fillStyle = '#C99A5A'; rrect(c, -110, -76, 220, 152, 5); c.fill();
  c.fillStyle = '#FFF8E6'; c.fillRect(-98, -64, 196, 128);
  c.fillStyle = '#7A4E22'; c.font = '700 22px Montserrat'; c.textAlign = 'center'; c.fillText('DR. NEIGH', 0, -26); c.font = '700 15px Montserrat'; c.fillText('D.D.S.', 0, -4);
  c.fillStyle = '#B8B0A0'; for (let i = 0; i < 3; i++) c.fillRect(-70, 14 + i * 12, 140, 4);
  c.beginPath(); c.arc(62, 42, 15, 0, Math.PI * 2); c.fillStyle = '#E0383F'; c.fill(); c.restore();
  // the horseshoe over the diploma, ends up (lucky)
  c.save(); c.translate(150, 238); c.lineCap = 'round';
  c.beginPath(); c.arc(0, 0, 36, Math.PI * 0.15, Math.PI * 0.85, true); c.lineWidth = 17; c.strokeStyle = '#7C8796'; c.stroke();
  c.lineWidth = 6; c.strokeStyle = '#B7C2D0'; c.stroke(); c.restore();
  // the FLOSS poster: a happy tooth with a string of floss
  c.save(); c.translate(400, 300); c.rotate(0.02);
  c.fillStyle = '#FFE14D'; rrect(c, -110, -140, 220, 280, 10); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-50, -70); c.bezierCurveTo(-60, -120, -10, -110, 0, -95); c.bezierCurveTo(10, -110, 60, -120, 50, -70);
  c.bezierCurveTo(48, -20, 34, 30, 22, 50); c.lineTo(8, 6); c.lineTo(-8, 6); c.lineTo(-22, 50); c.bezierCurveTo(-34, 30, -48, -20, -50, -70); c.fill();
  c.lineWidth = 5; c.strokeStyle = '#1C1440'; c.stroke();
  c.fillStyle = '#1C1440'; c.beginPath(); c.arc(-17, -62, 6, 0, Math.PI * 2); c.arc(17, -62, 6, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(0, -46, 13, 0.2, Math.PI - 0.2); c.lineWidth = 5; c.stroke();
  c.strokeStyle = '#2FB9FF'; c.lineWidth = 4; c.beginPath(); c.moveTo(-95, -118); c.quadraticCurveTo(0, -70, 95, -118); c.stroke();
  c.fillStyle = '#1C1440'; c.font = '900 50px Montserrat'; c.textAlign = 'center'; c.fillText('FLOSS!', 0, 112); c.restore();
  OTW.wall = cv;
  // the snow outside: fixed flakes that fall on a loop (positions seeded once)
  OTW.flakes = []; for (let i = 0; i < 70; i++) OTW.flakes.push([rng(), rng(), 2 + rng() * 5, 0.5 + rng()]);
}
// where the wall sits for a camera: it is a plane behind him, so it travels and zooms less than he does
function otWallCam(cam) {
  const k = 0.55, z = 1 + (cam.zoom - 1) * 0.42;
  return { x: OTW.mh[0] + (cam.x - OTW.mh[0]) * k, y: OTW.mh[1] + (cam.y - OTW.mh[1]) * k, zoom: z, rot: 0 };
}
function otBack(cam, t, o = {}) {
  screenSpace();
  ctx.fillStyle = '#147F86'; ctx.fillRect(0, 0, W, H);
  const wc = otWallCam(cam);
  applyCam(wc);
  ctx.drawImage(OTW.wall, -500, -300);
  // the night through the window: deep blue, a snowy roofline, snow falling, a string of coloured lights over the top
  ctx.save(); ctx.beginPath(); ctx.rect(736, 416, 328, 488); ctx.clip();
  const sk = ctx.createLinearGradient(0, 416, 0, 904); sk.addColorStop(0, '#1A2A78'); sk.addColorStop(1, '#4B5FC4'); ctx.fillStyle = sk; ctx.fillRect(736, 416, 328, 488);
  softDot(ctx, 1000, 500, 60, '#FFF6D8', 0.9); circle(ctx, 1000, 500, 26, '#FFF6D8');                // the moon
  ctx.fillStyle = '#2A3366'; ctx.beginPath(); ctx.moveTo(736, 904); ctx.lineTo(736, 760); ctx.lineTo(800, 712); ctx.lineTo(864, 760); ctx.lineTo(864, 730); ctx.lineTo(950, 730);
  ctx.lineTo(950, 690); ctx.lineTo(1010, 640); ctx.lineTo(1064, 690); ctx.lineTo(1064, 904); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#F4FAFF'; ctx.beginPath(); ctx.moveTo(736, 768); ctx.lineTo(800, 712); ctx.lineTo(864, 768); ctx.lineTo(864, 758); ctx.lineTo(800, 704); ctx.lineTo(736, 758); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(950, 698); ctx.lineTo(1010, 640); ctx.lineTo(1064, 698); ctx.lineTo(1064, 688); ctx.lineTo(1010, 630); ctx.lineTo(950, 688); ctx.closePath(); ctx.fill();
  for (const [wx, wy] of [[790, 790], [905, 770], [1000, 730]]) { ctx.fillStyle = '#FFD36A'; ctx.fillRect(wx, wy, 26, 30); softDot(gctx, wx + 13, wy + 15, 30, '#FFC860', 0.5); }
  for (const f of OTW.flakes) {
    const y = 416 + (((f[1] + t * 0.07 * f[3] * 2) % 1 + 1) % 1) * 488, x = 736 + f[0] * 328 + 8 * Math.sin(t * loopW(1.3) + f[0] * 20);
    circle(ctx, x, y, f[2], '#FFFFFF');
  }
  ctx.restore();
  // the window frame's cross bars over the night
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(894, 416, 12, 488); ctx.fillRect(736, 650, 328, 12);
  // the lights along the top of the window, twinkling on a loop
  const cols = ['#FF3B5C', '#FFD447', '#3BE07A', '#2FB9FF', '#FF8A2B'];
  ctx.beginPath(); ctx.moveTo(716, 412); for (let i = 0; i <= 12; i++) ctx.lineTo(716 + i * 31, 412 + 16 * Math.sin(i * Math.PI) + 10 * Math.abs(Math.sin(i * 0.5 * Math.PI)));
  ctx.lineWidth = 3; ctx.strokeStyle = '#1C3A2A'; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const x = 731 + i * 31, y = 424 + 6 * Math.abs(Math.sin((i + 0.5) * 0.5 * Math.PI)), col = cols[i % 5], tw = 0.6 + 0.4 * Math.sin(t * loopW(3.1) + i * 1.7);
    ellipse(ctx, x, y + 9, 7, 11, col); softDot(gctx, x, y + 9, 34, col, 0.55 * tw);
  }
  applyCam(cam);
}

// ---------------------------------------------------------------- the chair, the lamp, the tray (world coordinates)
function otChair(c) {
  const [x, y] = otHeadW(0, -12);
  // the chair back, behind his shoulders
  rrect(c, x - 250, y + 230, 500, 1500, 120); const gb = c.createLinearGradient(x - 250, 0, x + 250, 0); gb.addColorStop(0, '#4FC9AE'); gb.addColorStop(0.5, '#7FE6CC'); gb.addColorStop(1, '#45B89F'); c.fillStyle = gb; c.fill();
  // the headrest: a soft mint cushion on a chrome post
  c.fillStyle = '#9AA8B8'; c.fillRect(x - 22, y + 140, 44, 140);
  rrect(c, x - 236, y - 170, 472, 360, 150); const g = c.createLinearGradient(x - 236, 0, x + 236, 0); g.addColorStop(0, '#46BFA4'); g.addColorStop(0.45, '#8BF0D6'); g.addColorStop(1, '#3FB399'); c.fillStyle = g; c.fill();
  paint(() => { c.lineWidth = 4; c.strokeStyle = 'rgba(20,110,90,0.5)'; rrect(c, x - 214, y - 148, 428, 316, 132); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; rrect(c, x - 150, y - 150, 220, 26, 13); c.fill(); });
}
// the overhead lamp: a round reflector on an arm from the ceiling; on = how bright its face is
function otLamp(c, t, o = {}) {
  const x = o.x || 720, y = o.y || 360, s = o.s || 1;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.25);
  c.lineCap = 'round'; line(c, 40, -60, 140, -620, 26, '#C9D3E0'); line(c, 40, -60, 140, -620, 10, '#F1F5FA');
  c.beginPath(); c.ellipse(0, 0, 150, 92, 0, 0, Math.PI * 2); c.fillStyle = '#E9EEF5'; c.fill();
  c.beginPath(); c.ellipse(0, 8, 128, 72, 0, 0, Math.PI * 2); c.fillStyle = '#FFF4C8'; c.fill();
  c.beginPath(); c.ellipse(0, 8, 70, 38, 0, 0, Math.PI * 2); c.fillStyle = '#FFFFFF'; c.fill();
  c.restore();
  const p = [x, y + 8 * s]; softDot(gctx, p[0], p[1], 260 * s, '#FFE9A8', 0.75); softDot(gctx, p[0], p[1], 120 * s, '#FFFFFF', 0.6);
}
function otTray(c, t) {
  const x = 930, y = 1400;
  c.save(); c.translate(x, y); c.rotate(-0.06);
  rrect(c, -170, -26, 340, 52, 10); c.fillStyle = '#B9C6D6'; c.fill(); rrect(c, -170, -30, 340, 20, 8); c.fillStyle = '#E8EEF6'; c.fill();
  for (let i = 0; i < 4; i++) { const xx = -120 + i * 70; line(c, xx, -36, xx + 50, -46, 7, '#7D8DA6'); line(c, xx, -36, xx + 50, -46, 3, '#FFFFFF'); }
  // a little cup of mint mouthwash
  rrect(c, 110, -110, 60, 80, 8); c.fillStyle = '#E8F7FF'; c.fill(); c.fillStyle = '#4FE3B8'; c.fillRect(114, -80, 52, 46);
  c.restore();
}

// ---------------------------------------------------------------- Dr. Neigh, the horse dentist (horse units; neck base at 0,0)
// o: lid (0 open .. 1 shut), look [x, y], smirk 0..1, laugh 0..1, ear (twitch 0..1), twitch {k, at: [u, v]} (the skin shiver),
//    glass 0..1 (the neck as glass: his skin muscle), ripple 0..1 (that muscle twitching), hoof {x, y} mirror at, noArm
function otHorseNeckPath(c, w = 0) {
  c.beginPath(); c.moveTo(-64, 30);
  c.bezierCurveTo(-70 + w, -60, -46 + w, -150, -4, -220);
  c.lineTo(72, -172);
  c.bezierCurveTo(62 + w * 0.6, -110, 60, -40, 66, 30); c.closePath();
}
function otHorseHeadPath(c) {
  c.beginPath(); c.moveTo(-4, -222);
  c.bezierCurveTo(-10, -276, 36, -322, 86, -306);
  c.bezierCurveTo(124, -294, 164, -246, 194, -204);
  c.bezierCurveTo(212, -182, 210, -150, 188, -140);
  c.bezierCurveTo(166, -128, 130, -134, 110, -150);
  c.bezierCurveTo(94, -160, 82, -160, 70, -176);
  c.bezierCurveTo(40, -168, 8, -186, -4, -222); c.closePath();
}
function otHorse(c, t, o = {}) {
  const lid = o.lid === undefined ? 0.42 : o.lid, look = o.look || [0.6, 0.3], tw = o.twitch || null;
  // the white coat
  c.beginPath(); c.moveTo(-66, 8); c.bezierCurveTo(-160, 24, -200, 90, -210, 210); c.lineTo(-222, 560); c.lineTo(240, 560); c.lineTo(222, 210); c.bezierCurveTo(212, 92, 160, 24, 70, 8); c.closePath();
  const gc = c.createLinearGradient(-200, 0, 230, 0); gc.addColorStop(0, OTH.coatSh); gc.addColorStop(0.45, OTH.coat); gc.addColorStop(1, OTH.coatSh); c.fillStyle = gc; c.fill();
  // the neck (with its shiver when the skin twitches)
  const wob = tw && tw.k > 0 ? 3.5 * Math.sin(t * 95) * Math.sin(Math.PI * clamp(tw.k)) : 0;
  otHorseNeckPath(c, wob);
  const gn = c.createLinearGradient(-60, 0, 70, 0); gn.addColorStop(0, OTH.hideSh); gn.addColorStop(0.5, OTH.hide); gn.addColorStop(1, OTH.hideSh); c.fillStyle = gn; c.fill();
  // the mane along the back of the neck
  c.fillStyle = OTH.mane;
  c.beginPath(); c.moveTo(-6, -226);
  for (let i = 0; i <= 9; i++) { const u = i / 9, x = lerp(-6, -66, u) - 6 * Math.sin(u * 3), y = lerp(-226, 26, u); c.lineTo(x - 26 - 8 * ((i % 2) * 1.2), y + 10); c.lineTo(x - 4, y + 22); }
  c.lineTo(-56, 30); c.bezierCurveTo(-50, -60, -36, -150, -6, -226); c.closePath(); c.fill();
  paint(() => { c.lineWidth = 3; c.strokeStyle = OTH.maneHi; for (let i = 1; i < 8; i++) { const u = i / 9, x = lerp(-6, -66, u), y = lerp(-226, 26, u); c.beginPath(); c.moveTo(x - 4, y); c.quadraticCurveTo(x - 18, y + 8, x - 24, y + 22); c.stroke(); } });
  // the skin shiver: little ticks round the spot that twitched
  if (tw && tw.k > 0.02 && tw.k < 0.98) paint(() => {
    const [u, v] = tw.at, a = Math.sin(Math.PI * tw.k);
    c.lineWidth = 4.5; c.lineCap = 'round'; c.strokeStyle = OTH.hideHi;
    for (let i = 0; i < 5; i++) { const dy = (i - 2) * 15, dx = 7 * Math.sin(t * 90 + i * 2); c.beginPath(); c.moveTo(u - 26 + dx, v + dy); c.quadraticCurveTo(u + dx, v + dy - 8 * a, u + 26 + dx, v + dy); c.stroke(); }
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 3.5; for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2 + 0.3, r0 = 30 + 14 * a, r1 = r0 + 16 * a; c.beginPath(); c.moveTo(u + Math.cos(an) * r0, v + Math.sin(an) * r0); c.lineTo(u + Math.cos(an) * r1, v + Math.sin(an) * r1); c.stroke(); }
  });
  if (o.glass > 0.01) otHorseGlass(c, t, o);
  // the head
  otHorseHeadPath(c);
  const gh = c.createRadialGradient(70, -250, 10, 100, -220, 150); gh.addColorStop(0, OTH.hideHi); gh.addColorStop(0.55, OTH.hide); gh.addColorStop(1, OTH.hideSh); c.fillStyle = gh; c.fill();
  // the far ear, the near ear
  const ear = (o.ear || 0) * Math.sin(t * 40);
  c.save(); c.translate(52, -300); c.rotate(0.15 + 0.12 * ear);
  c.beginPath(); c.moveTo(-10, 4); c.quadraticCurveTo(-6, -40, 4, -58); c.quadraticCurveTo(18, -36, 16, 4); c.closePath(); c.fillStyle = OTH.hideSh; c.fill(); c.restore();
  c.save(); c.translate(26, -296); c.rotate(-0.12 + 0.18 * ear);
  c.beginPath(); c.moveTo(-12, 6); c.quadraticCurveTo(-10, -42, 0, -62); c.quadraticCurveTo(16, -40, 16, 6); c.closePath(); c.fillStyle = OTH.hide; c.fill();
  c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(-3, -32, 2, -46); c.quadraticCurveTo(10, -30, 9, 0); c.closePath(); c.fillStyle = '#F2A3A0'; c.fill(); c.restore();
  paint(() => {
    // the muzzle, lighter, and its nostril
    c.beginPath(); c.ellipse(170, -172, 38, 32, 0.55, 0, Math.PI * 2); c.fillStyle = OTH.muzzle; c.fill();
    c.beginPath(); c.ellipse(183, -186, 7, 11, 0.4, 0, Math.PI * 2); c.fillStyle = '#5A2A18'; c.fill();
    // the mouth: a smug line that curls up at the back, or wide open laughing
    const lg = o.laugh || 0, sm = o.smirk === undefined ? 0.6 : o.smirk;
    if (lg > 0.05) {
      c.beginPath(); c.moveTo(192, -150); c.quadraticCurveTo(160, -112 - 10 * lg, 128, -146); c.quadraticCurveTo(160, -140, 192, -150); c.fillStyle = '#5A1420'; c.fill();
      for (let i = 0; i < 4; i++) { c.fillStyle = '#FFFBEF'; c.fillRect(150 + i * 10, -148, 8, 7); }
    } else {
      c.beginPath(); c.moveTo(194, -150); c.quadraticCurveTo(162, -143, 132, -148 + 2 * sm); c.quadraticCurveTo(126, -152, 124, -158 - 6 * sm); c.lineWidth = 3.4; c.lineCap = 'round'; c.strokeStyle = '#6A3220'; c.stroke();
    }
    // the cheek's round jowl
    c.beginPath(); c.arc(52, -212, 34, Math.PI * 0.35, Math.PI * 1.3); c.lineWidth = 3; c.strokeStyle = rgba(OTH.hideSh, 0.9); c.stroke();
    // the eye: big, under a heavy lid (smug)
    const ex = 92, ey = -260;
    c.beginPath(); c.ellipse(ex, ey, 17, 15, -0.2, 0, Math.PI * 2); c.fillStyle = '#FFFFFF'; c.fill();
    c.save(); c.beginPath(); c.ellipse(ex, ey, 17, 15, -0.2, 0, Math.PI * 2); c.clip();
    circle(c, ex + 6 * look[0], ey + 5 * look[1], 9.5, OTH.eye); circle(c, ex + 6 * look[0] - 3, ey + 5 * look[1] - 3.5, 3, '#FFFFFF');
    c.fillStyle = OTH.hide; c.fillRect(ex - 20, ey - 18, 40, 34 * lid);
    c.restore();
    c.beginPath(); c.moveTo(ex - 18, ey - 18 + 34 * lid); c.quadraticCurveTo(ex, ey - 22 + 34 * lid, ex + 18, ey - 15 + 34 * lid); c.lineWidth = 3.6; c.strokeStyle = '#4A2414'; c.stroke();
    c.beginPath(); c.moveTo(ex - 18, ey - 30 - 6 * (o.brow || 0)); c.quadraticCurveTo(ex, ey - 37 - 6 * (o.brow || 0), ex + 20, ey - 28 - 4 * (o.brow || 0)); c.lineWidth = 4; c.strokeStyle = OTH.mane; c.stroke();
  });
  // the forelock over the forehead
  c.fillStyle = OTH.mane; c.beginPath(); c.moveTo(30, -306); c.quadraticCurveTo(62, -318, 80, -296); c.quadraticCurveTo(66, -292, 74, -276); c.quadraticCurveTo(56, -286, 52, -272); c.quadraticCurveTo(40, -290, 30, -306); c.fill();
  // the head mirror on its band
  paint(() => { c.beginPath(); c.moveTo(14, -280); c.quadraticCurveTo(70, -312, 130, -284); c.lineWidth = 9; c.strokeStyle = OTH.band; c.stroke(); });
  c.save(); c.translate(98, -300); c.rotate(-0.3);
  c.beginPath(); c.ellipse(0, 0, 26, 24, 0, 0, Math.PI * 2); c.fillStyle = OTH.mirrorDk; c.fill();
  const gm = c.createLinearGradient(-20, -20, 20, 20); gm.addColorStop(0, '#FFFFFF'); gm.addColorStop(1, OTH.mirror);
  c.beginPath(); c.ellipse(0, 0, 21, 19, 0, 0, Math.PI * 2); c.fillStyle = gm; c.fill(); circle(c, 0, 0, 4.5, '#3A4560');
  c.restore();
  { const gp = otHorseW(92, -306); softDot(gctx, gp[0], gp[1], 22 * OTW.hs, '#FFFFFF', 0.5); }
  // the coat's collar, lapels, pocket with pens, and the name tag
  c.beginPath(); c.moveTo(-66, 8); c.lineTo(-20, 150); c.lineTo(-90, 60); c.closePath(); c.fillStyle = OTH.coat; c.fill();
  c.beginPath(); c.moveTo(70, 8); c.lineTo(24, 150); c.lineTo(96, 60); c.closePath(); c.fillStyle = OTH.coat; c.fill();
  paint(() => {
    c.lineWidth = 3; c.strokeStyle = OTH.coatDk; c.beginPath(); c.moveTo(-66, 8); c.lineTo(-20, 150); c.lineTo(-90, 60); c.stroke(); c.beginPath(); c.moveTo(70, 8); c.lineTo(24, 150); c.lineTo(96, 60); c.stroke();
    c.fillStyle = OTH.coatSh; c.fillRect(100, 170, 74, 8); line(c, 116, 176, 116, 140, 7, OTH.pen1); line(c, 134, 176, 132, 146, 7, OTH.pen2);
    rrect(c, -170, 150, 100, 40, 6); c.fillStyle = OTH.tag; c.fill(); c.fillStyle = '#1C1440'; c.font = '800 19px Montserrat'; c.textAlign = 'center'; c.fillText('DR. NEIGH', -120, 177);
  });
  // the near foreleg in its sleeve, the hoof, the dental mirror
  if (!o.noArm) {
    const hx = o.hoof ? o.hoof[0] : 236, hy = o.hoof ? o.hoof[1] : -64;
    c.lineCap = 'round';
    poly(c, [[118, 52], [176, 94], [hx - 6, hy + 26]], 52, OTH.coatSh); poly(c, [[118, 52], [176, 94], [hx - 6, hy + 26]], 43, OTH.coat);
    c.save(); c.translate(hx, hy); c.rotate(-0.5);
    rrect(c, -26, -20, 52, 44, 14); c.fillStyle = '#3A2A26'; c.fill(); c.fillStyle = '#5C4740'; c.fillRect(-22, -16, 44, 8);
    c.restore();
    const mx = hx + (o.mirrorAt ? o.mirrorAt[0] : 52), my = hy + (o.mirrorAt ? o.mirrorAt[1] : -38);
    line(c, hx + 10, hy - 8, mx, my, 6, '#9AA8BC'); line(c, hx + 10, hy - 8, mx, my, 2.4, '#FFFFFF');
    c.beginPath(); c.arc(mx + 6, my - 4, 13, 0, Math.PI * 2); c.fillStyle = '#8D9EB8'; c.fill();
    c.beginPath(); c.arc(mx + 6, my - 4, 10, 0, Math.PI * 2); c.fillStyle = '#E8F4FF'; c.fill();
  }
}
// the horse's neck as glass: one big skin muscle, its fibres running the length of the neck; ripple = it twitches
function otHorseGlass(c, t, o) {
  const k = clamp(o.glass), rp = o.ripple || 0;
  c.save(); otHorseNeckPath(c); c.clip();
  c.globalAlpha = 1;
  const Y1 = lerp(-230, 40, k);
  c.beginPath(); c.rect(-90, -240, 180, Y1 + 240); c.clip();
  c.fillStyle = '#D9F2FF'; c.fillRect(-90, -240, 180, 290);
  // the vertebrae, faint
  for (let i = 0; i < 6; i++) { const u = i / 5; ellipse(c, lerp(-14, -36, u), lerp(-180, 0, u), 13, 11, '#FFF1D6'); }
  // the sheet: fibres from the head down to the shoulder, each displaced by the ripple travelling down
  c.fillStyle = '#E5394A'; otHorseNeckPath(c); c.fill();
  c.lineWidth = 2.6; c.strokeStyle = '#FF9A9A'; c.lineCap = 'round';
  for (let j = 0; j < 11; j++) {
    const f = j / 10; c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, x0 = lerp(lerp(-50, 64, f), lerp(-60, 62, f), u) + lerp(0, 8, f) * (1 - u), y0 = lerp(lerp(-200, -176, f), 26, u);
      const ph = (u * 3 - rp * 4.5) * Math.PI * 2, a = rp > 0 && rp < 1 ? 7 * Math.sin(ph) * Math.sin(Math.PI * rp) * Math.sin(Math.PI * u) : 0;
      if (i === 0) c.moveTo(x0 + a, y0); else c.lineTo(x0 + a, y0);
    }
    c.stroke();
  }
  c.restore();
  if (k < 0.99) paint(() => { c.beginPath(); c.moveTo(-80, Y1); c.lineTo(80, Y1); c.lineWidth = 3; c.strokeStyle = '#FFFFFF'; c.stroke(); });
  if (k > 0.05) paint(() => { c.save(); otHorseNeckPath(c); c.clip(); c.beginPath(); c.rect(-90, -240, 180, Y1 + 240); c.clip(); c.lineCap = 'round'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; c.beginPath(); c.moveTo(30, -150); c.lineTo(52, -176); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(34, -122); c.lineTo(60, -152); c.stroke(); c.restore();
    otHorseNeckPath(c); c.lineWidth = 8 * k; c.strokeStyle = '#7CC8EE'; c.stroke(); c.lineWidth = 3.4 * k; c.strokeStyle = '#FFFFFF'; c.stroke(); });
}
function otHorseAt(c, t, o) {
  actor(() => { c.save(); c.translate(OTW.ho[0], OTW.ho[1]); c.scale(OTW.hs, OTW.hs); otHorse(c, t, o); c.restore(); });
}

// ---------------------------------------------------------------- the fly: a round blue-black body, red eyes, glassy wings
// s = its size in world px (the body is about s wide); o: sit (wings down), walk (legs step), pole (the tightrope pole), dizzy
function otFly(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s / 30, s / 30); c.rotate(o.rot || 0);
  const buzz = o.sit ? 0 : Math.sin(t * 160) * 0.6;
  // the wings: pale blue, solid (they would turn grey half-transparent)
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 4, -10); c.rotate(sd * (o.sit ? 0.5 : 0.9 + buzz)); c.beginPath(); c.ellipse(sd * 10, -12, 9, 17, sd * 0.35, 0, Math.PI * 2); c.fillStyle = '#DDF3FF'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#7FB6E0'; c.stroke(); c.restore(); }
  // the legs
  c.lineWidth = 2.4; c.strokeStyle = '#1A1A2E'; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const st = o.walk ? 4 * Math.sin(t * 30 + i * 2 + (sd > 0 ? Math.PI : 0)) : 0; c.beginPath(); c.moveTo(sd * 6, 2 + i * 5); c.quadraticCurveTo(sd * 15, 4 + i * 6, sd * 18 + st, 12 + i * 4); c.stroke(); }
  // the body and the head
  c.beginPath(); c.ellipse(0, 4, 12, 15, 0, 0, Math.PI * 2); const g = c.createRadialGradient(-4, -2, 2, 0, 4, 16); g.addColorStop(0, '#4A5B9A'); g.addColorStop(1, '#141A33'); c.fillStyle = g; c.fill();
  c.beginPath(); c.arc(0, -11, 9, 0, Math.PI * 2); c.fillStyle = '#1C2140'; c.fill();
  // the big red eyes with a shine
  for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 7, -13, 6.5, 7.5, sd * 0.3, 0, Math.PI * 2); c.fillStyle = '#E52E3A'; c.fill(); circle(c, sd * 7 - 1.5, -15.5, 2, '#FFB5B5'); }
  if (o.pole) { line(c, -34, 0, 34, -2, 2.4, '#8A5A2B'); circle(c, -34, 0, 3, '#FFD447'); circle(c, 34, -2, 3, '#FFD447'); }
  c.restore();
}
// where the fly is, in the world, at video time t: {x, y, s, sit, walk, pole, rot} or null (off the stage)
function otFlyAt(t) {
  const c = cu(), H1 = otHorseW(18, -96), out = [1250, 600];
  if (t >= c.fly1_in && t < c.fly1_land) {        // beat 1: in from the top left onto the horse's neck
    const u = E.outCubic(inv(c.fly1_in, c.fly1_land, t)); return { x: lerp(-120, H1[0], u) + 30 * Math.sin(u * 9), y: lerp(560, H1[1], u) + 26 * Math.sin(u * 13), s: 46 };
  }
  if (t >= c.fly1_land && t < c.fly1_twitch) return { x: H1[0], y: H1[1], s: 46, sit: true, rot: -0.4, walk: true };
  if (t >= c.fly1_twitch && t < c.fly1_twitch + 0.7) {   // flung off by the twitch, tumbling up and away
    const u = (t - c.fly1_twitch) / 0.7; return { x: H1[0] - 40 * u, y: H1[1] - 520 * u + 300 * u * u, s: 46, rot: u * 14 };
  }
  // beat 2: down onto his neck cord (his left side, screen right), then walking it like a tightrope
  const C2a = otHeadW(22.4, 93.1), C2b = otHeadW(27.8, 125.8);
  if (t >= c.fly2_land - 0.55 && t < c.fly2_land) { const u = E.outCubic(inv(c.fly2_land - 0.55, c.fly2_land, t)); return { x: lerp(C2a[0] + 220, C2a[0], u), y: lerp(C2a[1] - 160, C2a[1], u) + 18 * Math.sin(u * 12), s: 30 }; }
  if (t >= c.fly2_land && t < c.they) { const u = inv(c.fly2_land, c.they, t), wob = t > c.fly2_wob ? 0.35 * Math.sin((t - c.fly2_wob) * 18) * clamp(1.4 - (t - c.fly2_wob)) : 0;
    return { x: lerp(C2a[0], C2b[0], u), y: lerp(C2a[1], C2b[1], u) - 14, s: 30, sit: true, walk: true, pole: true, rot: wob }; }
  // beat 3: on the horse's neck when the shot opens; flung off on "twitches", over to him
  const H3 = otHorseW(14, -110);
  if (t >= c.its - 0.1 && t < c.fly3_launch) return { x: H3[0], y: H3[1], s: 30, sit: true, rot: -0.3, walk: t > c.muscle && t < c.horse_w };
  const N3 = otHeadW(-26, 104);
  if (t >= c.fly3_launch && t < c.land3) { const u = inv(c.fly3_launch, c.land3, t); return { x: lerp(H3[0], N3[0], u), y: lerp(H3[1], N3[1], u) - 300 * Math.sin(Math.PI * u), s: 30, rot: u * 18 }; }
  if (t >= c.land3 && t < c.cut_still) {
    const sit = t > c.land3 + 0.12, hop = t > c.flies && t < c.flies + 0.25 ? -14 * Math.sin(Math.PI * (t - c.flies) / 0.25) : 0;
    return { x: N3[0], y: N3[1] + hop - 4, s: 30, sit, rot: 0.25, rub: t > c.peek };
  }
  return null;
}
