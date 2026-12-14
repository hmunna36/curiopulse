// Borrowed unchanged from twelve-dots (5 Dec 2026); used here: erBrain.
// Borrowed: fist-edge-palm's goat (fp_world.js, fpGoat) and blind-spot's brain (brainpaint.js, erBrain), unchanged.
'use strict';
// ---------------------------------------------------------------- the goat (front view, sitting behind the table)
// origin: the middle of its chest where it meets the table top; units: about 1 = 0.1 cm (it is ~700 units tall).
// o: {mood: chew | stop | smug | shock | cross | focus, chew (a clock), look: [x, y], tap: {shape 'F'|'E'|'P', lift 0..1}
// (its right hoof, on our left), mirror 0..1 (the doctor's head mirror), board 0..1 (the clipboard), glasses 0..1,
// daisy 0..1, sweat 0..1, blink 0..1, tilt (head), t}
const GOAT = { fur: '#F4F1EA', furSh: '#D8D1C4', furHi: '#FFFFFF', horn: '#2B2622', hornHi: '#5C534C', hoof: '#2B2622',
  nose: '#C9A39A', noseDk: '#7E5A52', eye: '#F2C447', pupil: '#141018', earIn: '#F0B3B0', beard: '#ECE7DD' };
function fpGoat(c, x, y, s, o = {}) {
  const t = o.t || 0, mood = o.mood || 'chew', tilt = o.tilt || 0, part = o.part || 'all';
  const BK = part !== 'front', FR = part !== 'back', hb = o.hoofY === undefined ? -8 : o.hoofY;
  c.save(); c.translate(x, y); c.scale(s, s);
  // the body: a shaggy white mass behind the table
  if (BK) actor(() => {
    c.fillStyle = GOAT.fur;
    c.beginPath(); c.moveTo(-190, 40); c.bezierCurveTo(-215, -120, -170, -250, -80, -285); c.lineTo(80, -285);
    c.bezierCurveTo(170, -250, 215, -120, 190, 40); c.closePath(); c.fill();
  });
  if (BK) paint(() => {
    for (let i = 0; i < 18; i++) { const a = i / 17, px = lerp(-180, 180, a), py = -40 - 160 * Math.sin(a * Math.PI); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 8, py + 24, px - 4, py + 44); c.lineWidth = 5; c.strokeStyle = rgba(GOAT.furSh, 0.8); c.lineCap = 'round'; c.stroke(); }
  });
  // the front legs, hooves on the table: the left one (screen right) rests; the right one (screen left) taps
  const leg = (sx, shape, lift) => {
    const hx = sx * 112, hy = hb - lift * 70;
    const legPath = (g) => { c.beginPath(); c.moveTo(sx * (78 + g), -175); c.quadraticCurveTo(sx * (132 + g), -96, hx + sx * (24 + g), hy - 22); c.lineTo(hx - sx * (28 + g), hy - 26); c.quadraticCurveTo(sx * (62 - g), -104, sx * (36 - g), -175); c.closePath(); };
    actor(() => { legPath(5); c.fillStyle = GOAT.furSh; c.fill(); legPath(0); c.fillStyle = GOAT.fur; c.fill(); });
    paint(() => { const kx = lerp(sx * 98, hx, 0.45), ky = lerp(-130, hy, 0.45); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(kx - 18 + i * 14, ky - 8); c.quadraticCurveTo(kx - 22 + i * 14, ky + 10, kx - 12 + i * 14, ky + 20); c.lineWidth = 5; c.strokeStyle = GOAT.furSh; c.lineCap = 'round'; c.stroke(); } });
    // the hoof: a black split hoof; 'F' upright (its front to us), 'E' on its side, 'P' flat
    actor(() => {
      c.save(); c.translate(hx, hy);
      const sh = shape || 'P';
      if (sh === 'P') { rrect(c, -34, -26, 68, 30, 12); c.fillStyle = GOAT.hoof; c.fill(); line(c, 0, -22, 0, 2, 4, '#55504A'); }
      else if (sh === 'E') { c.rotate(sx * 0.15); rrect(c, -16, -44, 32, 48, 10); c.fillStyle = GOAT.hoof; c.fill(); }
      else { rrect(c, -30, -46, 60, 50, 18); c.fillStyle = GOAT.hoof; c.fill(); line(c, 0, -40, 0, 0, 4, '#55504A'); }
      c.restore();
    });
  };
  const tp = o.tap || {};
  if (FR) { leg(-1, tp.shape, clamp(tp.lift || 0)); if (!(o.board > 0.01)) leg(1, 'P', 0); }
  // the neck and head (tilted about the neck)
  if (BK) {
  c.save(); c.translate(0, -300); c.rotate(tilt); c.translate(0, 300);
  actor(() => { c.fillStyle = GOAT.fur; c.beginPath(); c.moveTo(-85, -270); c.quadraticCurveTo(-95, -360, -70, -400); c.lineTo(70, -400); c.quadraticCurveTo(95, -360, 85, -270); c.closePath(); c.fill(); });
  // horns (behind the head)
  actor(() => {
    for (const sx of [-1, 1]) {
      c.beginPath(); c.moveTo(sx * 30, -560); c.quadraticCurveTo(sx * 40, -650, sx * 92, -660); c.quadraticCurveTo(sx * 66, -640, sx * 58, -556); c.closePath();
      c.fillStyle = GOAT.horn; c.fill();
    }
  });
  // ears
  actor(() => { for (const sx of [-1, 1]) { c.save(); c.translate(sx * 98, -500); c.rotate(sx * (0.25 + 0.05 * Math.sin(t * 2.3))); ellipse(c, sx * 46, 0, 58, 22, GOAT.fur); ellipse(c, sx * 50, 2, 40, 12, GOAT.earIn); c.restore(); } });
  // the head: wide at the eyes, a long muzzle
  actor(() => {
    c.fillStyle = GOAT.fur; c.beginPath(); c.moveTo(-100, -500); c.bezierCurveTo(-110, -590, 110, -590, 100, -500);
    c.bezierCurveTo(98, -420, 62, -330, 40, -300); c.quadraticCurveTo(0, -278, -40, -300); c.bezierCurveTo(-62, -330, -98, -420, -100, -500);
    c.closePath(); c.fill();
  });
  // the beard
  actor(() => { c.fillStyle = GOAT.beard; c.beginPath(); c.moveTo(-34, -300); c.quadraticCurveTo(-24, -230, 0, -205 + 6 * Math.sin(t * 3)); c.quadraticCurveTo(24, -230, 34, -300); c.closePath(); c.fill(); });
  // the face
  paint(() => {
    // tuft on the forehead
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-40 + i * 20, -560); c.quadraticCurveTo(-30 + i * 20, -540, -44 + i * 20, -520); c.lineWidth = 6; c.strokeStyle = GOAT.furSh; c.lineCap = 'round'; c.stroke(); }
    // eyes: amber with a sideways bar pupil
    const look = o.look || [0, 0], blink = clamp(o.blink || 0);
    let open = 1, browL = 0, browR = 0, pupW = 1;
    if (mood === 'stop') { browL = -26; open = 1.08; }
    if (mood === 'smug') { open = 0.55; browL = 6; browR = 6; }
    if (mood === 'shock') { open = 1.3; browL = -20; browR = -20; pupW = 0.6; }
    if (mood === 'focus') { open = 0.8; browL = 12; browR = 12; }
    if (mood === 'cross') { open = 1.05; browL = -10; browR = 10; }
    for (const sx of [-1, 1]) {
      const ex = sx * 52, ey = -478, rx = 30, ry = 27 * open * (1 - blink);
      ellipse(c, ex, ey, rx + 5, Math.max(4, ry + 5), '#3A332E');
      if (ry > 2) {
        ellipse(c, ex, ey, rx, ry, '#FFFFFF');
        let lx = look[0] * 9, ly = look[1] * 7;
        if (mood === 'cross') lx = -sx * 11;
        c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.clip();
        circle(c, ex + lx, ey + ly, 19, GOAT.eye);
        rrect(c, ex + lx - 13 * pupW, ey + ly - 5, 26 * pupW, 10, 5); c.fillStyle = GOAT.pupil; c.fill();
        circle(c, ex + lx - 7, ey + ly - 8, 4.5, '#FFFFFF');
        c.restore();
        if (open < 0.8) { c.fillStyle = GOAT.furSh; c.beginPath(); c.ellipse(ex, ey - ry * 0.4, rx + 4, ry * 0.75, 0, Math.PI, 2 * Math.PI); c.fill(); }
      }
      const by = sx < 0 ? browL : browR;
      line(c, ex - 26, ey - 40 + by + (mood === 'focus' ? sx * 6 : 0), ex + 22, ey - 44 + by - (mood === 'focus' ? sx * 6 : 0), 9, '#9C948A');
    }
    // the nose and the mouth (chewing: the lower lip slides side to side)
    ellipse(c, 0, -332, 34, 20, GOAT.nose);
    ellipse(c, -13, -334, 6, 4, GOAT.noseDk); ellipse(c, 13, -334, 6, 4, GOAT.noseDk);
    const ch = mood === 'chew' ? Math.sin((o.chew || t) * 11) * 10 : 0;
    c.beginPath();
    if (mood === 'shock') { ellipse(c, 0, -300, 16, 20, '#5A2A2A'); }
    else if (mood === 'smug') { c.moveTo(-26, -306); c.quadraticCurveTo(0 + ch, -294, 28, -310); c.lineWidth = 6; c.strokeStyle = GOAT.noseDk; c.lineCap = 'round'; c.stroke(); }
    else if (mood === 'cross') { c.moveTo(-22, -304); c.lineTo(22, -304); c.lineWidth = 6; c.strokeStyle = GOAT.noseDk; c.stroke(); ellipse(c, 10, -296, 9, 12, '#E87A86'); }
    else { c.moveTo(-24 + ch, -303); c.quadraticCurveTo(ch, -296, 24 + ch, -303); c.lineWidth = 6; c.strokeStyle = GOAT.noseDk; c.lineCap = 'round'; c.stroke(); }
    // the daisy in the corner of its mouth
    if ((o.daisy || 0) > 0.01) fpDaisy(c, 34 + ch, -312, 0.9 * clamp(o.daisy), -0.9 + 0.08 * Math.sin((o.chew || t) * 11));
    if ((o.sweat || 0) > 0.01) { c.fillStyle = rgba('#8FD8FF', clamp(o.sweat)); c.beginPath(); c.moveTo(96, -540); c.quadraticCurveTo(112, -510, 96, -500); c.quadraticCurveTo(80, -510, 96, -540); c.fill(); }
  });
  // the doctor's head mirror: a band round the forehead, a silver disc with a hole and a glint
  const mk = clamp(o.mirror || 0);
  if (mk > 0.01) {
    const pop = E.outBack(mk, 2.2);
    actor(() => { c.save(); c.translate(0, -540); c.scale(pop, pop);
      c.beginPath(); c.ellipse(0, 8, 110, 26, 0, Math.PI * 0.05, Math.PI * 0.95, true); c.lineWidth = 14; c.strokeStyle = '#2B2F3A'; c.stroke();
      circle(c, -22, -26, 50, '#8A93A3'); circle(c, -22, -26, 43, '#D9E1EC'); circle(c, -22, -26, 9, '#3A404C');
      c.restore(); });
    paint(() => { const g2 = Math.max(0, Math.sin(t * 3.1)); circle(c, -40, -584, 10 * (0.6 + g2), rgba('#FFFFFF', 0.9)); });
    softDot(gctx, x + (-22) * s, y + (-566) * s, 60 * s, '#FFFFFF', 0.3 * mk);
  }
  // big round glasses
  const gk = clamp(o.glasses || 0);
  if (gk > 0.01) {
    const gy = -478 - (1 - E.outBack(gk, 2)) * 160;
    paint(() => {
      for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 52, gy, 46, 0, 7); c.lineWidth = 11; c.strokeStyle = '#1B1820'; c.stroke(); c.fillStyle = rgba('#CFEFFF', 0.22); c.fill(); }
      line(c, -8, gy - 4, 8, gy - 4, 9, '#1B1820'); line(c, -98, gy - 8, -120, gy - 16, 8, '#1B1820'); line(c, 98, gy - 8, 120, gy - 16, 8, '#1B1820');
      circle(c, -68, gy - 18, 7, rgba('#FFFFFF', 0.85)); circle(c, 36, gy - 18, 7, rgba('#FFFFFF', 0.85));
    });
  }
  c.restore();   // the head's tilt
  }
  // the clipboard, held up in its left hoof (screen right)
  const bk = clamp(o.board || 0);
  if (FR && bk > 0.01) {
    const by = 40 - E.outBack(bk, 1.8) * 300;
    actor(() => { c.save(); c.translate(116, by); c.rotate(0.08);
      rrect(c, -95, -130, 190, 250, 14); c.fillStyle = '#9A6A3A'; c.fill();
      rrect(c, -80, -110, 160, 218, 6); c.fillStyle = '#FBF8F0'; c.fill();
      rrect(c, -34, -142, 68, 34, 8); c.fillStyle = '#AEB6C2'; c.fill();
      c.restore(); });
    paint(() => { c.save(); c.translate(116, by); c.rotate(0.08);
      c.fillStyle = '#1A1430'; c.font = '900 40px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('BRAIN', 0, -72); c.fillText('TEST', 0, -26);
      for (let i = 0; i < 3; i++) { rrect(c, -60, 12 + i * 30, 22, 22, 4); c.lineWidth = 4; c.strokeStyle = '#1A1430'; c.stroke(); line(c, -28, 23 + i * 30, 58, 23 + i * 30, 5, '#B8B0A4'); }
      line(c, -56, 26, -50, 32, 5, '#2FAE5A'); line(c, -50, 32, -38, 16, 5, '#2FAE5A');
      c.restore(); });
    // the hoof holding it
    actor(() => { rrect(c, 53, by + 60, 56, 40, 14); c.fillStyle = GOAT.hoof; c.fill(); });
  }
  c.restore();
}

function erBrain(c, x, y, s, t, o = {}) {
  const mood = o.mood || 'calm', look = o.look || [0, 0];
  const bob = (o.still ? 0 : 5 * Math.sin(t * 2.4)) + (o.bob || 0);
  c.save(); c.translate(x, y + bob); c.scale(s, s); c.rotate(o.lean || 0);
  const arm = (sd, target) => {
    const sx = sd * 138, sy = 30, tx = target ? target[0] : sd * 176, ty = target ? target[1] : 118;
    const mx = (sx + tx) / 2 + sd * 22, my = (sy + ty) / 2 + 30;
    c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, tx, ty); c.lineWidth = 17; c.lineCap = 'round'; c.strokeStyle = '#E0688E'; c.stroke();
    circle(c, tx, ty, 21, '#FFA9C0'); circle(c, tx + sd * 12, ty - 14, 9, '#FFA9C0');
  };
  if (!o.noArms) { arm(-1, o.armL); arm(1, o.armR); }
  rrect(c, -12, 96, 58, 74, 22); c.fillStyle = '#D9688A'; c.fill();                      // the stem
  const lumps = [[-150, 20, 62], [-126, -50, 66], [-64, -98, 70], [16, -112, 74], [92, -86, 68], [144, -26, 62], [150, 40, 56], [96, 84, 60], [10, 100, 66], [-84, 88, 62]];
  c.beginPath(); for (const [lx, ly, lr] of lumps) { c.moveTo(lx + lr, ly); c.arc(lx, ly, lr, 0, 7); } c.ellipse(0, 0, 150, 96, 0, 0, 7);
  c.fillStyle = '#FF93B0'; c.fill();
  paint(() => {
    c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = 'rgba(176,60,104,0.55)';
    for (const [x0, y0, x1, y1, x2, y2] of [[-150, -24, -108, -66, -70, -26], [-56, -122, -20, -74, 22, -112], [40, -130, 84, -86, 128, -98], [-176, 44, -150, 78, -116, 60], [110, 96, 148, 76, 176, 30], [-30, 122, 6, 100, 44, 126]]) {
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.stroke();
    }
    const lx = look[0] * 9, ly = look[1] * 7, shut = o.shut || 0;
    const ry = mood === 'squint' ? 13 : mood === 'worried' || mood === 'wow' ? 34 : mood === 'grin' ? 24 : mood === 'sad' ? 25 : 28;
    for (const ex of [-44, 38]) {
      if (shut > 0.6) { c.beginPath(); c.moveTo(ex - 22, 2); c.quadraticCurveTo(ex, 18, ex + 22, 2); c.lineWidth = 6; c.strokeStyle = '#7E2748'; c.stroke(); continue; }
      ellipse(c, ex, 4, 25, ry * (1 - 0.5 * shut), '#FFFFFF'); c.lineWidth = 4; c.strokeStyle = '#7E2748'; c.beginPath(); c.ellipse(ex, 4, 25, ry * (1 - 0.5 * shut), 0, 0, 7); c.stroke();
      circle(c, ex + lx, 4 + ly * (ry / 28), mood === 'worried' || mood === 'wow' ? 8 : 10.5, '#231028'); circle(c, ex + lx - 3, 1 + ly * (ry / 28), 3.4, '#FFFFFF');
    }
    const bt = mood === 'worried' || mood === 'sad' ? 1 : mood === 'squint' ? -0.8 : mood === 'think' || mood === 'shrug' ? 0.5 : 0, by = mood === 'worried' || mood === 'wow' ? -46 : mood === 'squint' ? -24 : -38;
    line(c, -70, by + bt * 10, -24, by - bt * 8 + (mood === 'think' ? -10 : 0), 9, '#7E2748'); line(c, 16, by - bt * 8, 64, by + bt * 10, 9, '#7E2748');
    if (mood === 'worried' || mood === 'wow') ellipse(c, -2, 64, mood === 'wow' ? 19 : 15, mood === 'wow' ? 17 : 12, '#5A1522');
    else if (mood === 'grin') { c.beginPath(); c.moveTo(-28, 54); c.quadraticCurveTo(-2, 84, 24, 54); c.closePath(); c.fillStyle = '#5A1522'; c.fill(); }
    else if (mood === 'sad') { c.beginPath(); c.moveTo(-18, 68); c.quadraticCurveTo(0, 54, 18, 68); c.lineWidth = 6; c.strokeStyle = '#5A1522'; c.stroke(); }
    else if (mood === 'squint' || mood === 'think' || mood === 'shrug') { c.beginPath(); c.moveTo(-18, 62); c.quadraticCurveTo(0, 54, 18, 64); c.lineWidth = 6; c.strokeStyle = '#5A1522'; c.stroke(); }
    else { c.beginPath(); c.moveTo(-16, 58); c.quadraticCurveTo(0, 68, 16, 58); c.lineWidth = 6; c.strokeStyle = '#5A1522'; c.stroke(); }
  });
  c.restore();
}
