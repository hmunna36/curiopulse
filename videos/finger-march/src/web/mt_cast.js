// mt_cast.js — Can Your Fingers MARCH in Step? (1 Dec 2026): the cast round the drum. Everything is drawn in cm units at a
// screen point with a scale in px per cm (so a 3D world point and its projection place it):
// - `mtNut`: the nutcracker, the drill sergeant (front view): a hinged jaw that clacks (`jaw` 0..1; over 1 it drops to the table), a baton, a
//   megaphone, a salute, a facepalm, ballet arms, a tutu that pops on, a twirl; moods stern / shout / shock / blush / love / proud;
// - `mtBox` (a music box: the lid with a mirror in it, stars, a key that turns) and `mtBallerina` (a twirl by scale, front and back);
// - `mtBrain` (a brain at a craft desk: moods think / happy / wow, a pair of scissors), `mtWin` (the round window into his head: the opaque
//   disc first), `mtPaper` (a red sheet that folds in half, is cut into one dancer, and opens into TWO), `mtScissors`;
// - `mtParade` (five hundred toy soldiers in ranks on the cabin floor; a wave flips each into a dancer), `mtCounter`;
// - `mtMirrorLine` (a tall mirror's edge of light between the hands), `mtPoof`, `mtNote`, `mtHatFly`.
'use strict';

// ---------------------------------------------------------------- the nutcracker
// (x, y) = between his feet. o: {mood, jaw 0..1.6, look [x, y], baton 0..1 (raised beat), arms 'down' | 'baton' | 'salute' | 'palm' | 'horn' | 'ballet' | 'hold',
// tutu 0..1, spin (rad: a twirl, scaleX = cos), lean, hop, blink, sweat}
const NUT = { red: '#E0243C', redDk: '#A81226', skin: '#F7C79C', gold: '#FFC83A', white: '#FFF8EC', black: '#1E1A28', blue: '#2B4FC0', beard: '#FFFFFF', cheek: '#FF5A6E' };
function mtNut(c, x, y, s, t, o = {}) {
  const mood = o.mood || 'stern', jaw = o.jaw || 0, lk = o.look || [0, 0], arms = o.arms || 'down', tu = clamp(o.tutu || 0);
  const sx = o.spin === undefined ? 1 : Math.cos(o.spin), back = sx < 0;
  c.save(); c.translate(x, y - (o.hop || 0) * s); c.rotate(o.lean || 0); c.scale(s * (Math.abs(sx) < 0.12 ? 0.12 * Math.sign(sx || 1) : sx), s);
  const leg = o.leg || 0;                                        // 0 stands on both .. 1 one leg up (a ballet retire)
  // the stand (only when he stands at his post), boots, trousers
  if (o.stand !== false) { actor(() => { rrect(c, -5.2, -1.6, 14.8, 2.6, 0.7); c.fillStyle = '#5A2F16'; c.fill(); }); paint(() => { c.font = '900 2.05px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFD447'; if (o.plate !== false) c.fillText('SERGEANT', 2.2, -0.22); }); }
  if (tu <= 0.5) {
    actor(() => { c.fillStyle = NUT.white; c.fillRect(-4.0, -12.4, 3.6, 4.4); c.fillRect(0.4, -12.4, 3.6, 4.4); });
    actor(() => { c.fillStyle = NUT.black; rrect(c, -4.4, -8.6, 4.2, 7.2, 1.0); c.fill(); rrect(c, 0.2, -8.6, 4.2, 7.2, 1.0); c.fill(); });
    paint(() => { c.fillStyle = NUT.gold; c.fillRect(-4.5, -8.8, 4.4, 1.0); c.fillRect(0.1, -8.8, 4.4, 1.0); });
  } else {
    // ballet legs: white stockings, pink slippers; one leg up with the toes at the knee
    actor(() => { line(c, -1.9, -11.6, -1.9, -1.6, 2.9, NUT.white); });
    actor(() => { c.lineWidth = 2.8; c.strokeStyle = NUT.white; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(1.9, -11.6); c.lineTo(lerp(1.9, 7.4, leg), lerp(-6.6, -9.0, leg)); c.lineTo(lerp(1.9, 1.2, leg), lerp(-1.6, -4.6, leg)); c.stroke(); });
    actor(() => { ellipse(c, -1.9, -0.9, 1.7, 1.3, '#FF6AB4'); ellipse(c, lerp(1.9, 0.6, leg), lerp(-0.9, -4.0, leg), 1.7, 1.2, '#FF6AB4'); });
  }
  // the coat
  actor(() => { c.beginPath(); c.moveTo(-5.0, -20.4); c.lineTo(5.0, -20.4); c.lineTo(4.4, -14.2); c.lineTo(5.6, -11.2); c.lineTo(-5.6, -11.2); c.lineTo(-4.4, -14.2); c.closePath(); c.fillStyle = NUT.red; c.fill(); });
  paint(() => {
    c.lineWidth = 1.0; c.strokeStyle = NUT.white; c.beginPath(); c.moveTo(-4.4, -20); c.lineTo(4.4, -12.6); c.moveTo(4.4, -20); c.lineTo(-4.4, -12.6); c.stroke();
    c.fillStyle = NUT.gold; c.fillRect(-5.0, -14.6, 10.0, 1.2); rrect(c, -1.0, -15.0, 2.0, 2.0, 0.4); c.fill();
    for (const yy of [-18.6, -16.9]) { circle(c, -1.3, yy, 0.42, NUT.gold); circle(c, 1.3, yy, 0.42, NUT.gold); }
  });
  // epaulettes
  actor(() => { for (const sd of [-1, 1]) { rrect(c, sd * 5.2 - 1.8, -21.0, 3.6, 1.6, 0.8); c.fillStyle = NUT.gold; c.fill(); } });
  paint(() => { for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) line(c, sd * 5.2 - 1.3 + i * 0.85, -19.6, sd * 5.2 - 1.3 + i * 0.85, -18.6, 0.4, '#E09A1C'); });
  // the tutu
  if (tu > 0.01) {
    const k = E.outBack(tu, 2.4);
    actor(() => { for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, -12.2 + i * 0.7, (8.6 - i * 0.9) * k, (2.5 - i * 0.2) * k, 0, 0, 7); c.fillStyle = ['#FF8AC6', '#FFA6D6', '#FFC4E6'][i]; c.fill(); } });
    paint(() => { for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; line(c, Math.cos(a) * 3 * k, -12.2 + Math.sin(a) * 0.8 * k, Math.cos(a) * 8 * k, -12.2 + Math.sin(a) * 2.2 * k, 0.22, rgba('#FFFFFF', 0.6)); } });
  }
  // arms: shoulder -> elbow -> hand
  const arm = (sd, ex, ey, hx, hy) => {
    actor(() => { const a = [sd * 5.4, -19.2]; line(c, a[0], a[1], ex, ey, 2.5, NUT.red); line(c, ex, ey, hx, hy, 2.4, NUT.red); });
    paint(() => { if (!back) for (let i = 0; i < 3; i++) { const u = 0.28 + 0.2 * i, px = lerp(sd * 5.4, ex, u), py = lerp(-19.2, ey, u); c.lineWidth = 0.42; c.strokeStyle = NUT.gold; c.lineCap = 'round'; c.beginPath(); c.moveTo(px - 1.05, py - 0.35); c.lineTo(px, py + 0.45); c.lineTo(px + 1.05, py - 0.35); c.stroke(); } });
    actor(() => { const dx = hx - ex, dy = hy - ey, L = Math.hypot(dx, dy) || 1; line(c, hx - dx / L * 1.2, hy - dy / L * 1.2, hx - dx / L * 0.6, hy - dy / L * 0.6, 2.7, NUT.gold); circle(c, hx, hy, 1.35, NUT.white); });
  };
  const sway = 0.3 * Math.sin(t * 2.1);
  const drawArms = () => {
    if (arms === 'down') { arm(-1, -6.8, -15.6, -6.6, -11.8); arm(1, 6.8, -15.6, 6.6, -11.8); }
    else if (arms === 'baton') {
      const b = clamp(o.baton || 0);
      arm(-1, -6.8, -15.6, -6.4, -11.8);
      const hx = 8.8, hy = -20.6 - 4.2 * b; arm(1, 8.2, -16.6 - 1.2 * b, hx, hy);
      actor(() => line(c, hx - 1.2, hy + 2.4, hx + 1.6, hy - 5.4, 0.8, '#6A3A1C')); paint(() => { circle(c, hx + 1.7, hy - 5.6, 0.85, NUT.gold); });
    } else if (arms === 'salute') { arm(-1, -6.8, -15.6, -6.4, -11.8); arm(1, 9.4, -22.0, 4.6, -30.2); }
    else if (arms === 'palm') {
      // the glove: four fingers fanned over both eyes, the thumb under the cheekbone
      arm(-1, -6.8, -15.6, -6.4, -11.8); arm(1, 9.6, -20.2, 4.6, -26.2);
      const FG = [[-4.9, -30.4, 1.15], [-5.6, -28.5, 1.2], [-5.3, -26.6, 1.15], [-3.9, -25.1, 1.0]], K0 = [[2.6, -28.6], [2.2, -27.7], [2.2, -26.8], [2.6, -26.0]];
      paint(() => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#2A2238'; for (let i = 0; i < 4; i++) { c.lineWidth = 2 * FG[i][2] + 0.75; c.beginPath(); c.moveTo(K0[i][0], K0[i][1]); c.lineTo(FG[i][0], FG[i][1]); c.stroke(); } c.lineWidth = 2.7; c.beginPath(); c.moveTo(3.2, -25.4); c.lineTo(0.9, -23.3); c.stroke(); circle(c, 3.0, -27.0, 2.65, '#2A2238'); });
      actor(() => { for (let i = 3; i >= 0; i--) line(c, K0[i][0], K0[i][1], FG[i][0], FG[i][1], 2 * FG[i][2], NUT.white); line(c, 3.2, -25.4, 0.9, -23.3, 2.0, NUT.white); circle(c, 3.0, -27.0, 2.3, NUT.white); });
      paint(() => { for (let i = 0; i < 3; i++) line(c, (K0[i][0] + K0[i + 1][0]) / 2 - 0.4, (K0[i][1] + K0[i + 1][1]) / 2, lerp(K0[i][0], FG[i][0], 0.72), (lerp(K0[i][1], FG[i][1], 0.72) + lerp(K0[i + 1][1], FG[i + 1][1], 0.72)) / 2, 0.36, '#2A2238'); });
    }
    else if (arms === 'horn') {
      arm(-1, -6.8, -15.6, -6.4, -11.8); arm(1, 7.6, -19.4, 3.6, -23.0);
      actor(() => { c.beginPath(); c.moveTo(0.6, -24.6); c.lineTo(0.6, -21.8); c.lineTo(9.8, -17.4); c.lineTo(9.8, -28.4); c.closePath(); c.fillStyle = '#FF9A3C'; c.fill(); c.beginPath(); c.ellipse(9.8, -22.9, 1.3, 5.5, 0, 0, 7); c.fillStyle = '#FFD0A0'; c.fill(); });
    } else if (arms === 'ballet') { arm(-1, -9.2, -23.6, -2.6, -38.6 + sway); arm(1, 9.2, -23.6, 2.6, -38.6 + sway); }
    else if (arms === 'hold') { arm(-1, -8.8, -18.6, -12.6, -21.2 + sway); arm(1, 8.8, -22.6, 11.8, -26.8 + sway); }
  };
  if (arms !== 'palm' && arms !== 'horn' && arms !== 'salute') drawArms();
  // the head: hair, the face block, ears
  actor(() => { rrect(c, -5.6, -30.4, 11.2, 9.0, 3.4); c.fillStyle = '#F3F3F7'; c.fill(); });
  actor(() => { rrect(c, -4.5, -30.6, 9.0, 8.4, 1.8); c.fillStyle = back ? '#F3F3F7' : NUT.skin; c.fill(); });
  // the jaw: a dark mouth, the upper teeth, the lower block that drops with the beard
  const jd = 0.2 + 3.1 * Math.min(1, jaw) + (jaw > 1 ? (jaw - 1) * 10.5 : 0);
  if (!back) {
    paint(() => { c.fillStyle = '#5A1020'; c.fillRect(-2.5, -24.2, 5.0, Math.min(jd, 4.2) + 1.4); });
    actor(() => { c.beginPath(); c.moveTo(-4.8, -24.4 + jd); c.quadraticCurveTo(-5.0, -19.4 + jd, 0, -18.2 + jd); c.quadraticCurveTo(5.0, -19.4 + jd, 4.8, -24.4 + jd); c.lineTo(2.7, -24.0 + jd); c.lineTo(2.7, -22.4 + jd); c.lineTo(-2.7, -22.4 + jd); c.lineTo(-2.7, -24.0 + jd); c.closePath(); c.fillStyle = NUT.beard; c.fill(); });
    actor(() => { rrect(c, -2.6, -24.1 + jd, 5.2, 2.2, 0.4); c.fillStyle = NUT.skin; c.fill(); });
    paint(() => {
      c.fillStyle = '#FFFFFF'; c.fillRect(-2.2, -24.3 + 0.1, 4.4, 1.1); c.fillRect(-2.2, -24.1 + jd, 4.4, 1.0);
      c.lineWidth = 0.16; c.strokeStyle = '#8A6A5A'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 1.1, -24.2); c.lineTo(i * 1.1, -23.1); c.moveTo(i * 1.1, -24.1 + jd); c.lineTo(i * 1.1, -23.1 + jd); c.stroke(); }
      for (let i = 0; i < 5; i++) { const px = -3.4 + i * 1.7; c.beginPath(); c.moveTo(px, -20.6 + jd); c.quadraticCurveTo(px + 0.5, -19.8 + jd, px - 0.1, -19.2 + jd); c.lineWidth = 0.22; c.strokeStyle = '#D6DAE6'; c.stroke(); }
    });
    // the face
    paint(() => {
      const eo = mood === 'shock' ? 1.4 : (mood === 'blush' ? 1.1 : 1);
      for (const sd of [-1, 1]) {
        const ex = sd * 2.1, ey = -27.6;
        if (mood === 'love' || mood === 'proud') { c.beginPath(); c.arc(ex, ey + 0.4, 0.9, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = 0.5; c.strokeStyle = '#1A1020'; c.lineCap = 'round'; c.stroke(); }
        else { ellipse(c, ex, ey, 1.15, 1.35 * eo * (1 - 0.9 * (o.blink || 0)), '#FFFFFF'); circle(c, ex + lk[0] * 0.5, ey + lk[1] * 0.5, mood === 'shock' ? 0.42 : 0.62, '#1A1020'); circle(c, ex + lk[0] * 0.5 - 0.2, ey + lk[1] * 0.5 - 0.22, 0.17, '#FFFFFF'); }
        const bt = mood === 'stern' || mood === 'shout' ? 0.38 : (mood === 'shock' || mood === 'blush' ? -0.28 : -0.08), by = ey - 2.0 * eo - (mood === 'shock' ? 0.5 : 0);
        c.save(); c.translate(ex, by); c.rotate(sd * bt); rrect(c, -1.35, -0.36, 2.7, 0.72, 0.3); c.fillStyle = NUT.black; c.fill(); c.restore();
        ellipse(c, sd * 3.5, -25.4, 0.95, 0.75, rgba(NUT.cheek, mood === 'blush' || mood === 'love' ? 0.95 : 0.6));
      }
      // nose and the big curled moustache
      c.beginPath(); c.moveTo(-0.7, -25.2); c.quadraticCurveTo(0, -28.0, 0.7, -25.2); c.quadraticCurveTo(0, -24.8, -0.7, -25.2); c.fillStyle = '#F0A878'; c.fill();
      c.fillStyle = NUT.black; c.beginPath(); c.moveTo(0, -24.9); c.quadraticCurveTo(1.8, -25.6, 3.4, -24.2); c.quadraticCurveTo(4.6, -23.4, 4.5, -25.0); c.quadraticCurveTo(5.4, -23.0, 3.3, -23.0); c.quadraticCurveTo(1.4, -23.2, 0, -24.1); c.quadraticCurveTo(-1.4, -23.2, -3.3, -23.0); c.quadraticCurveTo(-5.4, -23.0, -4.5, -25.0); c.quadraticCurveTo(-4.6, -23.4, -3.4, -24.2); c.quadraticCurveTo(-1.8, -25.6, 0, -24.9); c.fill();
    });
  }
  // the hat: tall, blue, gold band and badge, a red pompon (it hops when the jaw clacks)
  const hh = (o.hatHop || 0);
  c.save(); c.translate(0, -hh); c.rotate((o.hatTilt || 0));
  actor(() => { c.beginPath(); c.moveTo(-4.7, -30.2); c.lineTo(-5.3, -37.6); c.quadraticCurveTo(0, -39.0, 5.3, -37.6); c.lineTo(4.7, -30.2); c.quadraticCurveTo(0, -29.2, -4.7, -30.2); c.fillStyle = NUT.blue; c.fill(); });
  paint(() => { c.beginPath(); c.moveTo(-4.8, -30.8); c.quadraticCurveTo(0, -29.7, 4.8, -30.8); c.lineWidth = 1.1; c.strokeStyle = NUT.gold; c.stroke(); c.beginPath(); c.moveTo(-5.2, -37.0); c.quadraticCurveTo(0, -38.3, 5.2, -37.0); c.lineWidth = 0.8; c.stroke(); if (!back) { c.save(); c.translate(0, -34.0); c.fillStyle = NUT.gold; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.8 : 1.8; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); } });
  actor(() => circle(c, 0, -39.6, 1.7, '#FF4D5E'));
  c.restore();
  if (arms === 'palm' || arms === 'horn' || arms === 'salute') drawArms();
  if ((o.sweat || 0) > 0.02) paint(() => { c.fillStyle = rgba('#8FD8FF', clamp(o.sweat)); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 6.4, -31); c.quadraticCurveTo(sd * 6.4 + 1, -28.6, sd * 6.4, -28); c.quadraticCurveTo(sd * 6.4 - 1, -28.6, sd * 6.4, -31); c.fill(); } });
  c.restore();
}

// ---------------------------------------------------------------- the ballerina and the music box
// (x, y) = the tip of her standing foot; about 14 cm tall at s = 1 cm. o: {spin, arms 'up' | 'hold', mood, spring 0..1 (a spring under her), hop}
function mtBallerina(c, x, y, s, t, o = {}) {
  const cs = Math.cos(o.spin || 0), sx = Math.abs(cs) < 0.16 ? 0.16 * Math.sign(cs || 1) : cs, back = cs < 0;
  if ((o.spring || 0) > 0.02) paint(() => { const n = 7, hgt = 2.6 * s * o.spring; c.beginPath(); for (let i = 0; i <= n * 8; i++) { const u = i / (n * 8), px = x + Math.sin(u * n * Math.PI * 2) * 0.8 * s, py = y - u * hgt; c[i ? 'lineTo' : 'moveTo'](px, py); } c.lineWidth = Math.max(2, 0.32 * s); c.strokeStyle = '#D9DEE8'; c.stroke(); });
  c.save(); c.translate(x, y - 2.6 * s * (o.spring || 0) - (o.hop || 0) * s); c.rotate(o.lean || 0); c.scale(s * sx, s);
  // legs
  actor(() => { line(c, 0, -0.2, 0, -6.0, 0.8, '#FFD9C2'); c.beginPath(); c.moveTo(0, -6.0); c.lineTo(2.2, -4.6); c.lineTo(0.2, -3.4); c.lineWidth = 0.75; c.strokeStyle = '#FFD9C2'; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); });
  paint(() => { ellipse(c, 0, -0.35, 0.42, 0.6, '#FF86C2'); ellipse(c, 0.25, -3.35, 0.5, 0.36, '#FF86C2'); });
  // tutu
  actor(() => { for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, -6.4 + i * 0.22, 4.3 - i * 0.5, 1.15 - i * 0.12, 0, 0, 7); c.fillStyle = ['#FF7ABF', '#FF9FD2', '#FFC6E6'][i]; c.fill(); } });
  paint(() => { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; line(c, Math.cos(a) * 1.2, -6.3 + Math.sin(a) * 0.3, Math.cos(a) * 3.9, -6.3 + Math.sin(a) * 1.0, 0.12, rgba('#FFFFFF', 0.7)); } });
  actor(() => { c.beginPath(); c.moveTo(-1.0, -9.2); c.lineTo(1.0, -9.2); c.lineTo(0.75, -6.4); c.lineTo(-0.75, -6.4); c.closePath(); c.fillStyle = '#FF5AAE'; c.fill(); });
  // arms
  actor(() => {
    c.lineWidth = 0.62; c.strokeStyle = '#FFD9C2'; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const sd of [-1, 1]) {
      c.beginPath(); c.moveTo(sd * 0.95, -9.0);
      if (o.arms === 'hold') { if (sd < 0) { c.quadraticCurveTo(-2.6, -9.6, -4.4, -10.6); } else { c.quadraticCurveTo(2.8, -10.6, 2.4, -13.8); } }
      else c.quadraticCurveTo(sd * 3.2, -11.4, sd * 0.5, -14.2);
      c.stroke();
    }
  });
  // head
  actor(() => { circle(c, 0, -10.6, 1.35, back ? '#6A3A1C' : '#FFD9C2'); });
  actor(() => { c.beginPath(); c.arc(0, -10.9, 1.4, Math.PI * 1.02, Math.PI * 1.98); c.fillStyle = '#6A3A1C'; c.fill(); circle(c, 0, -12.5, 0.65, '#6A3A1C'); });
  paint(() => {
    ellipse(c, 0, -12.0, 0.72, 0.2, '#FFC83A');
    if (!back) { for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * 0.5, -10.5, 0.24, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 0.14; c.strokeStyle = '#1A1020'; c.stroke(); ellipse(c, sd * 0.78, -10.1, 0.24, 0.17, rgba('#FF5A8A', 0.8)); } c.beginPath(); c.arc(0, -10.15, 0.36, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = 0.14; c.strokeStyle = '#B0244A'; c.stroke(); }
  });
  c.restore();
}
// the music box: (x, y) = the middle of its base; about 16 x 8 cm, the lid behind it. o: {open 0..1, spin, up 0..1 (the ballerina out of it), glow, gone (she is elsewhere), shake}
function mtBox(c, x, y, s, t, o = {}) {
  const op = clamp(o.open || 0), up = clamp(o.up || 0), sh = (o.shake || 0) * 0.35 * Math.sin(t * 58);
  c.save(); c.translate(x + sh * s, y); c.scale(s, s);
  // the lid: up and back, a mirror inside it
  if (op > 0.02) {
    const k = E.outBack(op, 2.2), top = -8.4 - 9.4 * k;
    actor(() => { c.beginPath(); c.moveTo(-7.6, -8.2); c.lineTo(-6.6, top); c.lineTo(6.6, top); c.lineTo(7.6, -8.2); c.closePath(); c.fillStyle = '#D9479A'; c.fill(); });
    paint(() => { c.beginPath(); c.moveTo(-6.5, -8.6); c.lineTo(-5.7, top + 0.9); c.lineTo(5.7, top + 0.9); c.lineTo(6.5, -8.6); c.closePath(); const g = c.createLinearGradient(-6, top, 6, -8); g.addColorStop(0, '#5AA8E8'); g.addColorStop(0.5, '#9AD4FA'); g.addColorStop(1, '#4A90D8'); c.fillStyle = g; c.fill(); c.lineWidth = 0.5; c.strokeStyle = '#FFC83A'; c.stroke(); line(c, -3.6, -9.6, -0.6, top + 2, 0.5, rgba('#FFFFFF', 0.8)); line(c, -1.8, -9.6, 0.8, top + 3, 0.3, rgba('#FFFFFF', 0.7)); });
    softDot(gctx, x, y + (top * 0.5 - 5) * s, 12 * s * k, '#8FD0FF', 0.08 * k);
  }
  c.restore();
  if (up > 0.02 && !o.gone) mtBallerina(c, x + sh * s, y - 7.4 * s + (1 - up) * 12 * s, s * 1.22, t, { spin: o.spin, spring: up });
  c.save(); c.translate(x + sh * s, y); c.scale(s, s);
  // the body
  actor(() => { rrect(c, -8.0, -8.2, 16.0, 8.2, 1.0); c.fillStyle = '#FF86C0'; c.fill(); });
  if (op <= 0.02) actor(() => { rrect(c, -8.5, -9.8, 17.0, 2.4, 1.0); c.fillStyle = '#E85AA6'; c.fill(); });
  paint(() => {
    c.fillStyle = '#FFC83A'; c.fillRect(-8.0, -1.3, 16.0, 0.7); c.fillRect(-8.0, -7.4, 16.0, 0.6);
    for (const [px, py, r] of [[-5.2, -4.4, 1.0], [0, -4.2, 1.5], [5.2, -4.4, 1.0]]) { c.fillStyle = '#FFF2B8'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; c[i ? 'lineTo' : 'moveTo'](px + Math.cos(a) * rr, py + Math.sin(a) * rr); } c.fill(); }
  });
  // the key
  actor(() => { const a = (o.key || 0); line(c, 8.0, -4.4, 10.0, -4.4, 0.7, '#E0A028'); ellipse(c, 10.8, -4.4, 0.5 + 0.9 * Math.abs(Math.cos(a)), 1.3, '#FFC83A'); });
  c.restore();
}
function mtNote(x, y, s, k, rot, col = '#FFE08A') { if (k <= 0.01) return; paint(() => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k); ellipse(ctx, 0, 0, 13, 10, col, -0.4); line(ctx, 11, -4, 11, -52, 6, col); ctx.beginPath(); ctx.moveTo(11, -54); ctx.quadraticCurveTo(34, -46, 30, -22); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); }); softDot(gctx, x, y - 20 * s, 34 * s, col, 0.35 * k); }

// ---------------------------------------------------------------- the window into his head, the brain, the paper
function mtWin(wc, R, t, fn) {
  if (R <= 1) return;
  screenSpace();
  ctx.beginPath(); ctx.arc(wc[0], wc[1], R, 0, 7); ctx.fillStyle = '#2B1A66'; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(wc[0], wc[1], R, 0, 7); ctx.clip();
  gctx.save(); gctx.beginPath(); gctx.arc(wc[0], wc[1], R, 0, 7); gctx.clip();
  mtRoom(wc[0], wc[1], R, t);
  if (fn) fn();
  ctx.restore(); gctx.restore();
  screenSpace();
  ctx.lineWidth = Math.max(8, R * 0.08); ctx.strokeStyle = '#E8B930'; ctx.beginPath(); ctx.arc(wc[0], wc[1], R, 0, 7); ctx.stroke();
  paint(() => { ctx.lineWidth = Math.max(3, R * 0.022); ctx.strokeStyle = '#9A7418'; ctx.beginPath(); ctx.arc(wc[0], wc[1], R * 1.03, 0, 7); ctx.stroke(); });
}
// the craft room in his head: violet wall with pinned paper snowflakes, a lamp, a wooden desk
function mtRoom(x, y, R, t) {
  const g = ctx.createLinearGradient(0, y - R, 0, y + R);
  g.addColorStop(0, '#4A2FB0'); g.addColorStop(0.64, '#8A5AE0'); g.addColorStop(0.645, '#D98A4A'); g.addColorStop(1, '#A85A2C');
  ctx.fillStyle = g; ctx.fillRect(x - R * 1.6, y - R * 1.6, 3.2 * R, 3.2 * R);
  for (const [dx, dy, r, a] of [[-0.62, -0.5, 0.15, 0.2], [0.66, -0.56, 0.18, 0.7], [0.4, -0.12, 0.1, 1.4], [-0.78, -0.02, 0.11, 2.2], [-0.2, -0.78, 0.1, 0.9], [0.86, 0.08, 0.1, 0.1]]) {
    ctx.save(); ctx.translate(x + dx * R, y + dy * R); ctx.rotate(a); ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.lineWidth = r * R * 0.16; ctx.strokeStyle = rgba('#FFFFFF', 0.75); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * R, 0); ctx.moveTo(r * R * 0.6, 0); ctx.lineTo(r * R * 0.85, r * R * 0.25); ctx.moveTo(r * R * 0.6, 0); ctx.lineTo(r * R * 0.85, -r * R * 0.25); ctx.stroke(); }
    ctx.restore();
  }
  softDot(ctx, x, y + R * 0.1, R * 0.95, '#FFE6A0', 0.28); softDot(gctx, x, y - R * 0.1, R * 0.8, '#E0C8FF', 0.16);
}
// the brain: (x, y) = its middle, s scale (about 200 units wide). o: {mood 'think' | 'happy' | 'wow' | 'focus', look, armL [x, y], armR [x, y] (hand targets in its own units)}
function mtBrain(c, x, y, s, t, o = {}) {
  const mood = o.mood || 'think', lk = o.look || [0, 0.4], pk = '#FF8FB4', dk = '#E0608E';
  c.save(); c.translate(x, y + 3 * Math.sin(t * 3)); c.scale(s, s);
  const arm = (sx, to) => { if (!to) return; actor(() => { c.lineCap = 'round'; c.lineWidth = 16; c.strokeStyle = pk; c.beginPath(); c.moveTo(sx * 74, 34); c.quadraticCurveTo(sx * 118, 60, to[0], to[1]); c.stroke(); circle(c, to[0], to[1], 15, pk); }); };
  actor(() => {
    c.fillStyle = pk;
    for (const [dx, dy, r] of [[-58, -10, 48], [58, -10, 48], [-30, -46, 46], [30, -46, 46], [0, -20, 66], [-44, 28, 42], [44, 28, 42], [0, 36, 48]]) { c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fill(); }
  });
  paint(() => {
    c.lineWidth = 7; c.strokeStyle = dk; c.lineCap = 'round';
    for (const P of [[[0, -88], [4, -60], [-3, -40]], [[-70, -40], [-46, -50], [-40, -28]], [[70, -40], [46, -50], [40, -28]], [[-92, 4], [-70, -2], [-66, 18]], [[92, 4], [70, -2], [66, 18]], [[-36, -78], [-22, -66], [-28, -52]], [[36, -78], [22, -66], [28, -52]]]) { c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]); c.stroke(); }
    const eo = mood === 'wow' ? 1.35 : 1;
    for (const sd of [-1, 1]) {
      const ex = sd * 27, ey = -2;
      if (mood === 'happy') { c.beginPath(); c.arc(ex, ey + 5, 13, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = 7; c.strokeStyle = '#3A1030'; c.stroke(); }
      else { ellipse(c, ex, ey, 17, 20 * eo, '#FFFFFF'); circle(c, ex + lk[0] * 6, ey + lk[1] * 7, 9, '#3A1030'); circle(c, ex + lk[0] * 6 - 3, ey + lk[1] * 7 - 3, 3, '#FFFFFF'); }
      c.save(); c.translate(ex, ey - 28 * eo); c.rotate(sd * (mood === 'focus' ? 0.3 : -0.12)); rrect(c, -14, -3.5, 28, 7, 3); c.fillStyle = '#B03A6A'; c.fill(); c.restore();
      ellipse(c, sd * 50, 24, 11, 8, rgba('#FF3A7A', 0.5));
    }
    c.lineWidth = 6; c.strokeStyle = '#8A1E4A'; c.beginPath();
    if (mood === 'wow') { c.ellipse(0, 38, 11, 14, 0, 0, 7); c.fillStyle = '#6A1030'; c.fill(); }
    else if (mood === 'happy') { c.arc(0, 28, 16, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke(); }
    else if (mood === 'focus') { c.moveTo(-11, 36); c.lineTo(11, 36); c.stroke(); ellipse(c, 9, 41, 6, 8, '#FF5A7A', 0.3); }
    else { c.moveTo(-10, 36); c.quadraticCurveTo(2, 42, 12, 33); c.stroke(); }
  });
  arm(-1, o.armL); arm(1, o.armR);
  c.restore();
}
// craft scissors with yellow handles: (x, y) the pivot, open 0..1, rot = where the tips point (0 = right)
function mtScissors(c, x, y, s, open, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (const sg of [-1, 1]) {
    c.save(); c.rotate(sg * (0.05 + 0.34 * open));
    actor(() => { c.beginPath(); c.moveTo(-6, -7 * sg); c.quadraticCurveTo(50, -11 * sg, 96, -1 * sg); c.lineTo(96, 1 * sg); c.quadraticCurveTo(50, 4 * sg, -6, 7 * sg); c.closePath(); c.fillStyle = '#E4EAF2'; c.fill(); c.beginPath(); c.ellipse(-48, 14 * sg, 26, 18, 0.3 * sg, 0, 7); c.lineWidth = 12; c.strokeStyle = '#FFC21A'; c.stroke(); line(c, -4, 0, -26, 8 * sg, 12, '#FFC21A'); });
    c.restore();
  }
  paint(() => circle(c, 0, 0, 6, '#7A8494'));
  c.restore();
}
// one paper dancer, in sheet units (the fold is x = 0, she stands at the left of it, her inside hand ON the fold). leg 0..1: her inside leg kicks
function mtDancerShapes(c, col, grow, leg, lift = 0) {
  c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  const L = (pts, w) => { c.lineWidth = w + grow * 2; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
  const C = (x, y, r) => { c.beginPath(); c.arc(x, y, r + grow, 0, 7); c.fill(); };
  // legs first: the standing one, the inside one that kicks toward the fold
  L([[-88, 30], [-90, 92], [-88, 142]], 20);
  const a = lerp(0.12, 0.85, leg), kx = -70 + Math.sin(a) * 58, ky = 30 + Math.cos(a) * 58, fx = kx + Math.sin(a * 1.15) * 56, fy = ky + Math.cos(a * 1.15) * 56;
  L([[-70, 30], [kx, ky], [fx, fy]], 20);
  // the skirt, scalloped
  c.beginPath(); c.moveTo(-92, -22); c.lineTo(-146 - grow, 30 + grow); for (let i = 0; i < 4; i++) { const x0 = -146 + i * 32; c.quadraticCurveTo(x0 + 16, 50 + grow, x0 + 32, 32 + grow); } c.lineTo(-64 + grow, -22); c.closePath(); c.fill(); if (grow) { c.lineWidth = grow * 2; c.stroke(); }
  L([[-80, -62], [-80, -20]], 30);
  // arms: the outside one up, the inside one to the fold
  L([[-92, -64], [-124, -84], [-138, -122 - lift * 10]], 16);
  L([[-68, -64], [-36, -50], [0, -54]], 16);
  C(-80, -100, 25); C(-80, -132, 12);
}
// the sheet. (x, y) = the fold's middle on screen; s scale. o: {fold 0..1, cut 0..1, off 0..1, open 0..1, kick 0..1, t}
function mtPaper(c, x, y, s, t, o = {}) {
  const fold = clamp(o.fold || 0), cut = clamp(o.cut || 0), off = clamp(o.off || 0), open = clamp(o.open || 0), RED = '#FF3B52', RD = '#D81F3A', HI = '#FFE3E6';
  c.save(); c.translate(x, y); c.scale(s, s);
  const sheetHalf = (sx, col) => { c.save(); c.scale(sx, 1); actor(() => { c.beginPath(); c.rect(-168, -168, 168, 336); c.fillStyle = col; c.fill(); }); c.restore(); };
  if (off < 0.999 && open <= 0.001) {
    // the whole sheet, or the part that falls away
    c.save(); if (off > 0) { c.translate(-50 * off, 520 * off * off); c.rotate(-0.5 * off); c.globalAlpha = 1 - 0.0 * off; }
    if (fold < 0.999) { sheetHalf(1, RED); const k = Math.cos(Math.PI * fold); sheetHalf(-(Math.abs(k) < 0.02 ? 0.02 * Math.sign(k || 1) : k), k > 0 ? RED : RD); paint(() => { c.setLineDash([16, 12]); line(c, 0, -164, 0, 164, 6, rgba('#FFFFFF', 0.9)); c.setLineDash([]); c.beginPath(); c.moveTo(-168, -168); c.lineTo(-110, -168); c.lineTo(-168, -110); c.closePath(); c.fillStyle = '#FFC2CA'; c.fill(); for (let i = 0; i < 5; i++) line(c, -140, -70 + i * 44, -40, -70 + i * 44, 4, rgba('#FFFFFF', 0.28)); }); }
    else paint(() => {
      const gone = off > 0;
      c.save(); c.translate(16, 20); c.beginPath(); c.rect(-176, -160, 176, 330); c.fillStyle = 'rgba(50,14,90,0.28)'; c.fill(); c.restore();          // its shadow on the desk
      c.beginPath(); c.moveTo(-188, -158); c.lineTo(-2, -168); c.lineTo(-2, 168); c.lineTo(-190, 158); c.closePath(); c.fillStyle = gone ? '#F2A3B0' : '#FFB3BE'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#FFFFFF'; c.stroke();      // the lower layer: its pale back
      c.beginPath(); c.moveTo(-168, -168); c.lineTo(0, -168); c.quadraticCurveTo(8, -160, 8, -140); c.lineTo(8, 140); c.quadraticCurveTo(8, 160, 0, 168); c.lineTo(-112, 168); c.lineTo(-168, 112); c.closePath(); c.fillStyle = gone ? '#C0182F' : RED; c.fill();
      const g = c.createLinearGradient(-46, 0, 8, 0); g.addColorStop(0, rgba('#8E0F24', 0)); g.addColorStop(0.75, rgba('#8E0F24', 0.4)); g.addColorStop(0.9, rgba('#FF97A6', 0.9)); g.addColorStop(1, rgba('#8E0F24', 0.5)); c.fillStyle = g; c.fillRect(-46, -150, 54, 300);      // the round crease
      for (let i = 0; i < 6; i++) line(c, -150, -126 + i * 44, -34, -126 + i * 44, 3, rgba('#FFFFFF', 0.26));                        // ruled lines
      c.beginPath(); c.moveTo(-112, 168); c.lineTo(-168, 112); c.quadraticCurveTo(-118, 104, -112, 168); c.closePath(); c.fillStyle = '#FFE3E6'; c.fill();   // the curled corner
      if (gone) mtDancerShapes(c, '#5A3AA8', 2, 0.15);
    });
    c.restore();
  }
  if (fold >= 0.999 && open <= 0.001) {
    // the pencil outline, cut from the top down; then the figure by itself
    if (off <= 0.001) paint(() => { c.save(); c.globalAlpha = 0.45; mtDancerShapes(c, '#FFFFFF', 4, 0.15); mtDancerShapes(c, RED, 0, 0.15); c.restore(); });
    if (cut > 0.001) { c.save(); if (off <= 0.001) { c.beginPath(); c.rect(-190, -170, 200, 340 * cut); c.clip(); } if (off > 0.001) { actor(() => mtDancerShapes(c, RED, 0, 0.15)); } else paint(() => { mtDancerShapes(c, '#FFFFFF', 7, 0.15); mtDancerShapes(c, RED, 0, 0.15); }); c.restore(); }
  }
  if (open > 0.001) {
    const k = -Math.cos(Math.PI * open), kick = o.kick || 0, bob = (o.bob || 0);
    c.translate(0, -bob);
    const one = (sx, col) => { c.save(); c.scale(Math.abs(sx) < 0.03 ? 0.03 * Math.sign(sx || 1) : sx, 1); paint(() => mtDancerShapes(c, HI, 6, lerp(0.15, 1, kick), kick)); actor(() => mtDancerShapes(c, col, 0, lerp(0.15, 1, kick), kick)); c.restore(); };
    one(1, RED); one(-k, k > 0 ? '#FF5A70' : RD);
    paint(() => line(c, 0, -62, 0, -46, 3, rgba('#FFFFFF', 0.7)));
  }
  c.restore();
}

// ---------------------------------------------------------------- five hundred toy soldiers
let MT_TOK = null;
function mtTokens() {
  if (MT_TOK) return MT_TOK;
  const mk = (fn) => { const cv = mkCanvas(160, 240), c = cv.getContext('2d'); c.translate(80, 232); c.scale(12.5, 12.5); fn(c); return cv; };
  const soldier = mk((c) => {
    ellipse(c, 0, 0, 3.6, 0.7, 'rgba(20,10,30,0.35)');
    c.fillStyle = '#1E1A28'; c.fillRect(-2.2, -4.2, 1.9, 4.2); c.fillRect(0.3, -4.2, 1.9, 4.2);
    c.fillStyle = '#FFF8EC'; c.fillRect(-2.1, -6.0, 4.2, 2.0);
    c.fillStyle = '#E0243C'; c.beginPath(); c.moveTo(-2.6, -11.0); c.lineTo(2.6, -11.0); c.lineTo(2.4, -5.8); c.lineTo(-2.4, -5.8); c.fill();
    c.fillRect(-3.8, -11.0, 1.3, 4.6); c.fillRect(2.5, -11.0, 1.3, 4.6);
    c.lineWidth = 0.6; c.strokeStyle = '#FFF8EC'; c.beginPath(); c.moveTo(-2.3, -10.8); c.lineTo(2.3, -6.2); c.moveTo(2.3, -10.8); c.lineTo(-2.3, -6.2); c.stroke();
    c.fillStyle = '#FFC83A'; c.fillRect(-2.5, -6.6, 5, 0.7);
    circle(c, 0, -12.6, 1.9, '#F7C79C'); circle(c, -0.7, -12.8, 0.28, '#1A1020'); circle(c, 0.7, -12.8, 0.28, '#1A1020'); c.fillStyle = '#4A2A16'; c.fillRect(-1.1, -12.1, 2.2, 0.5);
    c.fillStyle = '#23202E'; c.beginPath(); c.moveTo(-1.7, -13.6); c.lineTo(-1.9, -17.2); c.lineTo(1.9, -17.2); c.lineTo(1.7, -13.6); c.fill(); c.fillStyle = '#FFC83A'; c.fillRect(-1.9, -16.9, 3.8, 0.5); circle(c, 0, -15.2, 0.6, '#FFC83A');
  });
  const dancer = mk((c) => {
    ellipse(c, 0, 0, 3.0, 0.6, 'rgba(20,10,30,0.35)');
    line(c, 0, -0.3, 0, -5.4, 0.9, '#FFD9C2'); c.lineWidth = 0.8; c.strokeStyle = '#FFD9C2'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, -5.4); c.lineTo(2.2, -4.2); c.lineTo(0.3, -3.0); c.stroke();
    for (let i = 0; i < 3; i++) { c.fillStyle = ['#FF6AB8', '#FF96CE', '#FFC6E6'][i]; c.beginPath(); c.ellipse(0, -6.2 + i * 0.3, 4.4 - i * 0.5, 1.4 - i * 0.15, 0, 0, 7); c.fill(); }
    c.fillStyle = '#FF4DA6'; c.beginPath(); c.moveTo(-1.3, -9.6); c.lineTo(1.3, -9.6); c.lineTo(0.9, -6.2); c.lineTo(-0.9, -6.2); c.fill();
    c.lineWidth = 0.8; c.strokeStyle = '#FFD9C2'; c.lineCap = 'round'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 1.2, -9.4); c.quadraticCurveTo(sd * 3.6, -12.0, sd * 0.6, -15.2); c.stroke(); }
    circle(c, 0, -11.2, 1.7, '#FFD9C2'); c.fillStyle = '#6A3A1C'; c.beginPath(); c.arc(0, -11.5, 1.75, Math.PI, 0); c.fill(); circle(c, 0, -13.4, 0.8, '#6A3A1C'); circle(c, -0.6, -11.0, 0.25, '#1A1020'); circle(c, 0.6, -11.0, 0.25, '#1A1020'); ellipse(c, 0, -12.6, 0.9, 0.25, '#FFC83A');
  });
  MT_TOK = { soldier, dancer };
  return MT_TOK;
}
const MTP = { cols: 25, rows: 20, dx: 7.4, dz: 9.2, z0: -6 };       // the grid, in cm
// the floor, the rug and the ranks, seen by V. o: {k (the wave 0..1.15: the share that has flipped), beat, scared}
function mtParade(V, t, o = {}) {
  mtBack(V, t, { soft: 1 });
  screenSpace();
  // the floor boards (running away from us) and the rug
  actor(() => tpQuad(V, [[-260, -0.2, -120], [260, -0.2, -120], [260, -0.2, 330], [-260, -0.2, 330]], '#8A4F2C'));
  paint(() => { for (let x = -260; x <= 260; x += 26) { tpQuad(V, [[x - 0.5, -0.1, -120], [x + 0.5, -0.1, -120], [x + 0.5, -0.1, 330], [x - 0.5, -0.1, 330]], rgba('#4A2410', 0.55)); } });
  const nr = o.near === undefined ? -36 : o.near;
  actor(() => tpQuad(V, [[-118, 0, nr], [118, 0, nr], [118, 0, 196], [-118, 0, 196]], '#12703E'));
  paint(() => { for (const [a, b, w] of [[-112, 112, 2.4]]) { tpQuad(V, [[a, 0.1, nr + 5], [b, 0.1, nr + 5], [b, 0.1, nr + 7.5], [a, 0.1, nr + 7.5]], '#FFC83A'); tpQuad(V, [[a, 0.1, 188], [b, 0.1, 188], [b, 0.1, 191], [a, 0.1, 191]], '#FFC83A'); for (const x of [a, b]) tpQuad(V, [[x - w / 2, 0.1, nr + 5], [x + w / 2, 0.1, nr + 5], [x + w / 2, 0.1, 191], [x - w / 2, 0.1, 191]], '#FFC83A'); } });
  const K = mtTokens(), list = [];
  for (let r = 0; r < MTP.rows; r++) for (let q = 0; q < MTP.cols; q++) {
    const x = (q - (MTP.cols - 1) / 2) * MTP.dx, z = MTP.z0 + r * MTP.dz;
    const P = fpP(V, [x, 0, z]); if (P[3] < 8 || P[0] < -160 || P[0] > W + 160) { continue; }
    const j = hash(r * 31 + q * 7), d = (MTP.cols - 1 - q) / MTP.cols * 0.42 + (MTP.rows - 1 - r) / MTP.rows * 0.5 + j * 0.08;   // the wave runs from the back left corner to the front
    list.push([P, d, r, q, j]);
  }
  list.sort((a, b) => b[0][3] - a[0][3]);
  paint(() => {
    for (const [P, d, r, q, j] of list) {
      const s = P[2] * 11 / 225, fl = clamp(((o.k || 0) - d) / 0.09), step = Math.abs(Math.sin(t * Math.PI / cu().beat + (q % 2) * Math.PI / 2));
      const img = fl < 0.5 ? K.soldier : K.dancer, cs = Math.cos(Math.PI * fl), hop = fl > 0 && fl < 1 ? 30 * Math.sin(Math.PI * fl) : (fl <= 0 ? 7 * step : 10 * Math.abs(Math.sin(t * 5.2 + j * 6.28)));
      const sx = Math.abs(cs) < 0.08 ? 0.08 : Math.abs(cs), tw = fl >= 1 ? Math.cos(t * 4.2 + j * 6.28) : 1;
      ctx.save(); ctx.translate(P[0], P[1] - hop * s); ctx.scale(s * sx * (Math.abs(tw) < 0.25 ? 0.25 * Math.sign(tw || 1) : tw), s); ctx.drawImage(img, -80, -232); ctx.restore();
    }
  });
  return list.length;
}
// how many of the 500 have flipped at wave k
function mtFlipped(k) { let n = 0; for (let r = 0; r < MTP.rows; r++) for (let q = 0; q < MTP.cols; q++) { const j = hash(r * 31 + q * 7), d = (MTP.cols - 1 - q) / MTP.cols * 0.42 + (MTP.rows - 1 - r) / MTP.rows * 0.5 + j * 0.08; if (k - d >= 0.045) n++; } return n; }

// ---------------------------------------------------------------- small things
// the mirror line between the hands (screen space): x, y0, y1, k 0..1 (drops in), t
function mtMirrorLine(x, y0, y1, k, t, rot = 0) {
  if (k <= 0.01) return;
  const e = E.outBack(clamp(k), 1.6), ya = lerp(y0 - 700, y0, Math.min(1, e)), yb = lerp(y0 - 500, y1, Math.min(1, e));
  screenSpace();
  ctx.save(); ctx.translate(x, 0); ctx.rotate(rot);
  paint(() => {
    const g = ctx.createLinearGradient(-26, 0, 26, 0); g.addColorStop(0, rgba('#9FF1FF', 0)); g.addColorStop(0.5, rgba('#DFFBFF', 0.6)); g.addColorStop(1, rgba('#9FF1FF', 0));
    ctx.fillStyle = g; ctx.fillRect(-26, ya, 52, yb - ya);
    line(ctx, 0, ya, 0, yb, 9, '#FFC83A'); line(ctx, 0, ya + 8, 0, yb - 8, 4, '#FFF6D8');
    for (const yy of [ya, yb]) { circle(ctx, 0, yy, 17, '#FFC83A'); circle(ctx, -4, yy - 4, 6, '#FFF6D8'); }
  });
  ctx.restore();
  gctx.save(); gctx.translate(x, 0); gctx.rotate(rot); line(gctx, 0, ya, 0, yb, 20, rgba('#9FF1FF', 0.16)); gctx.restore();
}
function mtPoof(x, y, s, u, col = '#FFB8DC') { if (u <= 0 || u >= 1) return; const r2 = mulberry32(9); screenSpace(); for (let i = 0; i < 16; i++) { const a = r2() * 6.28, d = (70 + 190 * r2()) * E.outCubic(u) * s, rr = (30 + 34 * r2()) * s * (1 - u); circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, rr, i % 3 ? col : '#FFFFFF'); } softDot(gctx, x, y, 240 * s, col, 0.14 * (1 - u)); }
// a counter plate (screen space): two lines, the number the largest thing
function mtCounter(x, y, k, label, num, col, size = 170) {
  if (k <= 0.01) return; const s = E.outBack(clamp(k), 2), hh = size * 0.74 + 4; screenSpace(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = '900 42px Montserrat'; const lw = ctx.measureText(label).width; ctx.font = `400 ${size}px Anton`; const w = Math.max(ctx.measureText(String(num)).width, 240, lw) + 84;
  rrect(ctx, -w / 2, -hh, w, 2 * hh, 40); ctx.fillStyle = '#141428'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 42px Montserrat'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, 0, -hh + 44);
  ctx.font = `400 ${size}px Anton`; ctx.fillStyle = col; ctx.fillText(String(num), 0, 32); ctx.restore();
  gctx.save(); gctx.globalCompositeOperation = 'destination-out'; gctx.fillStyle = 'rgba(0,0,0,0.85)'; rrect(gctx, x - w * s / 2, y - hh * s, w * s, 2 * hh * s, 40 * s); gctx.fill(); gctx.restore();
}
