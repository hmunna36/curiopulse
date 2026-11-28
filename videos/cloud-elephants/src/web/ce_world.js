// That Cloud Weighs as Much as 100 ELEPHANTS: the worlds and props (prefix ce / CE).
// A sunny hilltop meadow over blue ranges and a lake, the sky with ONE big cumulus cloud that is a herd of a hundred
// cloud-elephants (sprites painted once), PUFF (the herd's front elephant, drawn live: a face, ears, a trunk that dangles a
// drop, waves, shades him), a water drop, a macro hair, warm air rising in glowing ribbons, a storm tower on the horizon
// with its own herd and lightning, and Earth from space with a hurricane spiral of elephants. Tags and counters.
// Sky space: 1080x1920 at sky zoom 1; a sky camera sk {x, y, zoom} puts sky point (sk.x, sk.y) at the screen centre.
'use strict';

const CE = {
  cloud: [560, 470], cw: 900, ch: 520,          // the cumulus: centre, width, height (sky units); its base is flat
  sun: [190, 250],
  puff: [560, 640],                              // PUFF's place in the herd (the front row, middle), sky units
};
const CE_COL = {
  skyTop: '#1C63F5', skyMid: '#3FA0FF', skyHz: '#AEE9FF',
  cloudLit: '#FFFFFF', cloudSh: '#C4D0F7', cloudDeep: '#9DAFEA', cloudLine: '#7C93DA',
  grass: '#46C152', grassHi: '#7FE36C', grassSh: '#2C9446', grassDk: '#1F7A3B',
  far: '#7E8CF2', farHi: '#A8B4FF', snow: '#F4F7FF', mid: '#2FAE62', midHi: '#4ED27A', lake: '#3CC6EC', lakeHi: '#A6F1FF',
  blanket: '#FF4D5E', blanketHi: '#FFFFFF', drop: '#7FD8FF', dropHi: '#FFFFFF', dropSh: '#2F9BE0',
  heat: '#FFB13D', heatHi: '#FFE08A',
};
let CE_CLOUD = null, CE_STORM = null, CE_SPR = [], CE_SPR_S = 2;
const CE_CS = 2;                                 // the painted cloud's resolution (px per sky unit)

// ---------------------------------------------------------------- the cumulus puffs (relative to the cloud's centre)
function ceCloudPuffs(seed, lobes, bumps) {
  const R = mulberry32(seed), P = [];
  for (const [x, y, r] of lobes) {
    P.push({ x, y, r });
    for (let i = 0; i < bumps; i++) {                // cauliflower bumps on the lobe's upper arc
      const a = -Math.PI * (0.08 + 0.84 * (i + 0.5) / bumps) + (R() - 0.5) * 0.2;
      const rr = r * (0.30 + 0.14 * R());
      P.push({ x: x + Math.cos(a) * r * 0.86, y: y + Math.sin(a) * r * 0.86, r: rr });
    }
  }
  return P;
}
const CE_LOBES = [[-350, 150, 120], [-235, 70, 165], [-60, -20, 215], [140, 30, 190], [320, 120, 140], [70, -170, 150],
  [-150, -130, 140], [-20, 150, 170], [230, 160, 120], [-300, 190, 90], [400, 190, 80]];
// paint a cloud (puffs) onto a canvas: the silhouette in shade, the lit puffs shifted up-left, a few highlights, a flat
// base at baseY (relative), an outline drawn under it all so it reads against the sky
function cePaintCloud(puffs, w, h, ox, oy, s, baseY, col, band = 120) {
  const cv = mkCanvas(Math.round(w * s), Math.round(h * s)), c = cv.getContext('2d');
  c.scale(s, s); c.translate(ox, oy);
  c.save(); c.beginPath(); c.rect(-ox, -oy, w, oy + baseY); c.clip();
  const all = (fn) => { c.beginPath(); for (const p of puffs) { const q = fn(p); c.moveTo(q[0] + q[2], q[1]); c.arc(q[0], q[1], q[2], 0, Math.PI * 2); } c.fill(); };
  c.fillStyle = col.line; all((p) => [p.x, p.y, p.r + 4]);
  c.fillStyle = col.deep; all((p) => [p.x, p.y, p.r]);
  c.fillStyle = col.sh; all((p) => [p.x - p.r * 0.05, p.y - p.r * 0.08, p.r * 0.95]);
  c.fillStyle = col.lit; all((p) => [p.x - p.r * 0.12, p.y - p.r * 0.17, p.r * 0.84]);
  // a warm highlight on the top lobes
  c.fillStyle = col.hi || '#FFFDF4';
  c.beginPath();
  for (const p of puffs) { if (p.y > -20) continue; c.moveTo(p.x - p.r * 0.25 + p.r * 0.42, p.y - p.r * 0.36); c.arc(p.x - p.r * 0.25, p.y - p.r * 0.36, p.r * 0.42, 0, Math.PI * 2); }
  c.fill();
  c.restore();
  // the flat base: a soft shade band along the bottom (inside the silhouette)
  c.save(); c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(0, baseY - band, 0, baseY);
  g.addColorStop(0, rgba(col.deep, 0)); g.addColorStop(1, rgba(col.deep, band > 200 ? 0.92 : 0.85));
  c.fillStyle = g; c.fillRect(-ox, baseY - band, w, band);
  c.restore();
  return cv;
}

// ---------------------------------------------------------------- an elephant made of cloud (unit: body ~100 long)
// facing left (the trunk at negative x). o: {legs (phase 0..1), ear (flap 0..1), lit, sh, deep, line, trunk: [tx, ty]}
function ceEleShapes(o) {
  const lp = (o.legs || 0) * Math.PI * 2, sw = (k) => 5 * Math.sin(lp + k * Math.PI);
  return {
    legs: [[-30 + sw(0), 6, -30 - sw(0) * 0.6, 40], [-12 + sw(1), 6, -12 - sw(1) * 0.6, 42], [14 + sw(1), 6, 14 - sw(1) * 0.6, 42], [31 + sw(0), 6, 31 - sw(0) * 0.6, 40]],
    body: [[0, -4, 36], [-20, -12, 27], [20, -12, 28], [2, -26, 24], [-4, 10, 30], [26, 4, 24], [-24, 4, 24]],
    head: [[-44, -20, 25], [-48, -34, 14], [-58, -10, 14]],
  };
}
function ceTrunkPath(c, x0, y0, tx, ty, w0, w1) {
  // a fat tapering trunk from (x0, y0) to (tx, ty), sagging first then curling at the tip
  const mx = lerp(x0, tx, 0.35) - 10, my = lerp(y0, ty, 0.6) + 6;
  const n = 14, L = [], Rr = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = 1 - u;
    const x = a * a * x0 + 2 * a * u * mx + u * u * tx, y = a * a * y0 + 2 * a * u * my + u * u * ty;
    const dx = 2 * a * (mx - x0) + 2 * u * (tx - mx), dy = 2 * a * (my - y0) + 2 * u * (ty - my), d = Math.hypot(dx, dy) || 1;
    const w = lerp(w0, w1, u) / 2;
    L.push([x - dy / d * w, y + dx / d * w]); Rr.push([x + dy / d * w, y - dx / d * w]);
  }
  c.beginPath(); c.moveTo(L[0][0], L[0][1]);
  for (const p of L) c.lineTo(p[0], p[1]);
  c.arc(tx, ty, w1 / 2, 0, Math.PI * 2);
  for (let i = Rr.length - 1; i >= 0; i--) c.lineTo(Rr[i][0], Rr[i][1]);
  c.closePath();
}
function ceEleDraw(c, o) {
  const S = ceEleShapes(o), col = o.col || { lit: CE_COL.cloudLit, sh: CE_COL.cloudSh, deep: CE_COL.cloudDeep, line: CE_COL.cloudLine };
  const tr = o.trunk || [-66, 30];
  const ear = 0.8 + 0.2 * (o.ear != null ? o.ear : 0.5);
  const pass = (grow, dx, dy, k, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    for (const [x1, y1, x2, y2] of S.legs) { rrectPath(c, Math.min(x1, x2) - 9 - grow, y1 - grow, Math.abs(x2 - x1) + 18 + 2 * grow, y2 - y1 + 2 * grow, 9 + grow); }
    c.fill();
    c.beginPath();
    for (const [x, y, r] of S.body.concat(S.head)) { c.moveTo(x + dx + (r * k + grow), y + dy); c.arc(x + dx, y + dy, r * k + grow, 0, Math.PI * 2); }
    c.fill();
    ceTrunkPath(c, -60 + dx, -14 + dy, tr[0] + dx, tr[1] + dy, 22 * k + 2 * grow, 14 * k + 2 * grow); c.fill();
    // tail
    c.beginPath(); c.moveTo(46, -8); c.quadraticCurveTo(58, 0, 54, 14); c.lineWidth = 5 + 2 * grow; c.strokeStyle = fill; c.stroke();
    c.beginPath(); c.arc(54 + dx * 0.5, 16 + dy * 0.5, 6 * k + grow, 0, Math.PI * 2); c.fill();
  };
  pass(3.5, 0, 0, 1, col.line);
  pass(0, 0, 0, 1, col.deep);
  pass(0, -1.5, -2.5, 0.94, col.sh);
  pass(0, -4, -6, 0.8, col.lit);
  // the ear: a flap over the head's back
  c.save(); c.translate(-30, -18); c.scale(ear, 1);
  ellipse(c, 0, 0, 19, 24, col.line); ellipse(c, 0, 0, 16, 21, col.sh); ellipse(c, -2, -3, 12, 16, col.lit);
  c.restore();
  // the eye
  if (!o.noEye) { circle(c, -52, -24, 4.2, '#26305E'); circle(c, -53.4, -25.6, 1.5, '#FFFFFF'); }
}
function rrectPath(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
}
// the herd's sprites: 4 leg phases x 2 facings, painted once (CE_SPR[dir][phase])
function ceMakeSprites() {
  const s = CE_SPR_S, out = [[], []];
  for (let d = 0; d < 2; d++) for (let ph = 0; ph < 4; ph++) {
    const cv = mkCanvas(150 * s, 110 * s), c = cv.getContext('2d');
    c.scale(s, s); c.translate(75, 58);
    if (d === 1) c.scale(-1, 1);
    ceEleDraw(c, { legs: ph / 4, ear: ph % 2, trunk: [-66 + (ph % 2) * 3, 30 - (ph % 2) * 4] });
    out[d].push(cv);
  }
  CE_SPR = out;
}
// a sprite at (x, y) on screen, size s (1 = 100 px long), facing d (0 left, 1 right), leg phase ph, alpha a
function ceSprite(c, x, y, s, d, ph, a = 1) {
  if (s <= 0.01 || a <= 0.01) return;
  const cv = CE_SPR[d][((ph % 4) + 4) % 4], w = 150 * s, h = 110 * s;
  c.globalAlpha = a; c.drawImage(cv, x - w / 2, y - h * 58 / 110, w, h); c.globalAlpha = 1;
}

// the herd's layout in the cumulus: 100 places, rows from the base up (sky units relative to the cloud's centre)
const CE_ROWS = [11, 11, 11, 11, 10, 10, 9, 9, 7, 6, 5];
let CE_HERD = [];
function ceMakeHerd() {
  const R = mulberry32(31), H = [];
  const baseY = CE.ch * 0.42, rowH = 44;
  CE_ROWS.forEach((n, j) => {
    const span = 830 * Math.sqrt(1 - Math.pow(j / (CE_ROWS.length + 0.2), 1.6));
    for (let i = 0; i < n; i++) {
      const x = (n === 1 ? 0 : (i / (n - 1) - 0.5) * span) + (R() - 0.5) * 16 + (j % 2) * 18;
      const y = baseY - 30 - j * rowH + (R() - 0.5) * 10;
      H.push({ x, y, d: R() < 0.78 ? 0 : 1, ph: Math.floor(R() * 4), bob: R() * 6.28, s: 0.82 + 0.16 * R(), row: j });
    }
  });
  // PUFF's slot (the front row's middle) is drawn live: drop the sprite nearest to it
  let best = 0, bd = 1e9;
  H.forEach((e, i) => { const d = Math.hypot(e.x - (CE.puff[0] - CE.cloud[0]), e.y - (CE.puff[1] - CE.cloud[1])); if (d < bd) { bd = d; best = i; } });
  H[best].puff = true;
  H.forEach((e) => { e.dist = Math.hypot(e.x / 1.2, e.y); });
  CE_HERD = H.sort((a, b) => a.y - b.y);   // far rows (top) first
}

function ceWorldInit() {
  ceMakeSprites();
  const P = ceCloudPuffs(7, CE_LOBES, 6);
  CE.puffs = P;
  CE_CLOUD = cePaintCloud(P, 1300, 820, 650, 470, CE_CS, CE.ch * 0.42 + 40,
    { lit: CE_COL.cloudLit, sh: CE_COL.cloudSh, deep: CE_COL.cloudDeep, line: CE_COL.cloudLine });
  // the storm tower: a column of lobes and an anvil (relative to its foot's centre)
  const TL = [], TR = mulberry32(44);
  for (let i = 0; i < 10; i++) {                      // the column: wide at the foot, a little narrower up high
    const half = 300 - i * 12, y = -i * 108;
    for (let j = 0; j < 4; j++) TL.push([-half + j * (2 * half / 3) + (TR() - 0.5) * 40, y + (TR() - 0.5) * 30, 165 - i * 5 + 20 * TR()]);
  }
  for (let i = 0; i < 12; i++) TL.push([-620 + i * 113, -1150 - 26 * Math.sin(i * 1.3) + (i > 7 ? (i - 7) * 22 : 0), 115 + 20 * Math.sin(i * 2.1)]);
  for (let i = 0; i < 6; i++) TL.push([-430 + i * 172, -1060, 140]);
  for (let i = 0; i < 6; i++) TL.push([-360 + i * 144, -20, 160]);
  const SP = ceCloudPuffs(19, TL, 5);
  CE_STORM = cePaintCloud(SP, 1500, 1500, 750, 1350, 1.2, 70,
    { lit: '#F6F3FF', sh: '#B9B2EF', deep: '#3D35AE', line: '#2E2790', hi: '#FFFFFF' }, 900);
  // its herd, stamped into it (small, plain to see)
  const sc = CE_STORM.getContext('2d'), R = mulberry32(5);
  sc.save(); sc.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 640; i++) {
    const x = (R() * 1500) * 1.2, y = (R() * 1420) * 1.2;
    ceSprite(sc, x, y, 0.30 + 0.1 * R(), R() < 0.8 ? 0 : 1, i % 4, 0.62);
  }
  sc.restore();
  ceMakeHerd();
}

// ---------------------------------------------------------------- the sky (screen space), o: {hz, lapse 0..1, sunAt}
function ceSkyCols(ph) {
  // noon -> dusk -> night -> dawn -> noon
  const K = [[0, ['#1C63F5', '#3FA0FF', '#AEE9FF']], [0.22, ['#5B3FE0', '#C25BD8', '#FF9A4A']], [0.42, ['#0D1A66', '#18308F', '#2C46B4']],
    [0.62, ['#0D1A66', '#1D3596', '#3550BE']], [0.8, ['#4D6CFF', '#B78CFF', '#FFB476']], [1, ['#1C63F5', '#3FA0FF', '#AEE9FF']]];
  for (let i = 0; i < K.length - 1; i++) {
    if (ph <= K[i + 1][0]) {
      const k = E.inOutSine((ph - K[i][0]) / (K[i + 1][0] - K[i][0]));
      return K[i][1].map((c0, j) => mixH(c0, K[i + 1][1][j], k));
    }
  }
  return K[0][1];
}
function ceSky(sk, t, o = {}) {
  screenSpace();
  const hz = o.hz != null ? o.hz : 1300, ph = o.lapse || 0;
  const [top, mid, low] = ceSkyCols(ph);
  const g = ctx.createLinearGradient(0, 0, 0, Math.max(200, hz));
  g.addColorStop(0, top); g.addColorStop(0.62, mid); g.addColorStop(1, low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // stars at night
  const night = ph > 0.3 && ph < 0.75 ? Math.sin(Math.PI * (ph - 0.3) / 0.45) : 0;
  if (night > 0.01) {
    const R = mulberry32(77);
    for (let i = 0; i < 140; i++) {
      const x = R() * W, y = R() * hz * 0.95, r = 1 + 2.2 * R() * R();
      const tw = 0.6 + 0.4 * Math.sin(t * 3 + i);
      circle(ctx, x, y, r, rgba('#FFFFFF', night * tw * 0.9));
      if (r > 2.2) softDot(gctx, x, y, 8, '#CFE0FF', night * 0.5);
    }
  }
  // the sun (or, at night, the moon) on its arc
  if (o.sun !== false) {
    let sx, sy;
    if (o.lapse != null && o.lapse > 0) {
      const a = Math.PI * (0.15 + 1.7 * ph);            // a full turn: up and over, under, and back
      sx = 540 + Math.cos(a) * -620; sy = hz - Math.sin(a) * (hz * 0.78);
    } else { const p = toScreen(sk, CE.sun[0], CE.sun[1]); sx = p[0]; sy = p[1]; }
    if (sy < hz + 40) {
      const R0 = 62 * (o.sunS || 1) * Math.min(1.6, sk.zoom);
      softDot(ctx, sx, sy, R0 * 2.6, '#FFF6C8', 0.3);
      circle(ctx, sx, sy, R0, '#FFF4B8'); circle(ctx, sx - R0 * 0.18, sy - R0 * 0.2, R0 * 0.62, '#FFFFFF');
      softDot(gctx, sx, sy, R0 * 3.4, '#FFE9A0', 0.6);
    }
    if (night > 0.2) {
      const a = Math.PI * (0.15 + 1.7 * ph) + Math.PI;
      const mx = 540 + Math.cos(a) * -560, my = hz - Math.sin(a) * (hz * 0.7);
      if (my < hz) { circle(ctx, mx, my, 38, rgba('#F3F6FF', night)); circle(ctx, mx + 14, my - 8, 32, rgba(top, night * 0.95)); softDot(gctx, mx, my, 120, '#BFD2FF', night * 0.6); }
    }
  }
  // far small clouds drifting (loop-safe)
  if (o.far !== false) {
    const R = mulberry32(13);
    for (let i = 0; i < 5; i++) {
      const bx = R() * 1400 - 160, by = 120 + R() * (hz * 0.55), s = 0.16 + 0.12 * R();
      const x = ((bx + t * 6 * (1 + i * 0.2) + 200) % 1500) - 200;
      const p = [x + (540 - sk.x) * 0.15 * sk.zoom, by + (960 - sk.y) * 0.1];
      ctx.globalAlpha = 0.9 * (1 - night);
      ctx.drawImage(CE_CLOUD, p[0] - 650 * s, p[1] - 470 * s, 1300 * s, 820 * s);
      ctx.globalAlpha = 1;
    }
  }
}

// ---------------------------------------------------------------- the land: ranges, lake and hills (depth layers)
function ceRanges(cam, t, o = {}) {
  const hz = o.hz != null ? o.hz : 1250;
  wkLayers(cam, { hz }, [
    [0.22, (lc) => {   // far blue ranges with snow
      applyCam(lc);
      const R = mulberry32(3);
      ctx.fillStyle = CE_COL.far; ctx.beginPath(); ctx.moveTo(-900, hz + 60);
      const pk = [];
      for (let x = -900; x <= 2000; x += 120) { const y = hz - 120 - 150 * R(); pk.push([x, y]); ctx.lineTo(x, y); }
      ctx.lineTo(2000, hz + 60); ctx.closePath(); ctx.fill();
      for (const [x, y] of pk) {           // the lit faces and the snow caps
        ctx.fillStyle = CE_COL.farHi; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 60, y + 90); ctx.lineTo(x - 8, y + 70); ctx.closePath(); ctx.fill();
        if (y < hz - 200) { ctx.fillStyle = CE_COL.snow; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 26, y + 34); ctx.lineTo(x - 6, y + 26); ctx.lineTo(x + 6, y + 36); ctx.lineTo(x + 26, y + 30); ctx.closePath(); ctx.fill(); }
      }
    }],
    [0.45, (lc) => {   // the lake far below and green hills with trees
      applyCam(lc);
      ctx.fillStyle = CE_COL.lake; ctx.beginPath(); ctx.ellipse(700, hz + 50, 900, 60, 0, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 9; i++) { const y = hz + 25 + i * 8; line(ctx, 300 + 90 * Math.sin(i * 2.1 + t * 0.8), y, 520 + 90 * Math.sin(i * 2.1 + t * 0.8), y, 3, rgba(CE_COL.lakeHi, 0.7)); }
      ctx.fillStyle = CE_COL.mid; ctx.beginPath(); ctx.moveTo(-900, hz + 260);
      for (let x = -900; x <= 2000; x += 60) ctx.lineTo(x, hz + 60 + 40 * Math.sin(x / 210) + 26 * Math.sin(x / 77));
      ctx.lineTo(2000, hz + 400); ctx.lineTo(-900, hz + 400); ctx.closePath(); ctx.fill();
      const R = mulberry32(8);
      for (let i = 0; i < 46; i++) {
        const x = -800 + R() * 2700, y = hz + 70 + 40 * Math.sin(x / 210) + 26 * Math.sin(x / 77) + R() * 40;
        ctx.fillStyle = '#1E8A4A'; ctx.beginPath(); ctx.moveTo(x, y - 46); ctx.lineTo(x - 15, y); ctx.lineTo(x + 15, y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = CE_COL.midHi; ctx.beginPath(); ctx.moveTo(x, y - 46); ctx.lineTo(x - 4, y - 10); ctx.lineTo(x + 7, y - 4); ctx.closePath(); ctx.fill();
      }
    }],
  ]);
  applyCam(cam);
}
// the hilltop he sits on (his plane): crest at y = ceCrest(x)
const ceCrest = (x) => 1500 + 0.00012 * (x - 520) * (x - 520) + 8 * Math.sin(x / 90);
function ceMeadow(c, t, o = {}) {
  const x0 = o.x0 != null ? o.x0 : -700, x1 = o.x1 != null ? o.x1 : 1800, y1 = o.y1 || 2600;
  const g = c.createLinearGradient(0, 1450, 0, 2300);
  g.addColorStop(0, CE_COL.grassHi); g.addColorStop(0.25, CE_COL.grass); g.addColorStop(1, CE_COL.grassSh);
  c.fillStyle = g; c.beginPath(); c.moveTo(x0, y1);
  for (let x = x0; x <= x1; x += 40) c.lineTo(x, ceCrest(x));
  c.lineTo(x1, y1); c.closePath(); c.fill();
  // the herd's shadow on the meadow (payoff, over)
  if (o.shadow) { c.save(); c.globalAlpha = o.shadow; ellipse(c, o.shX || 620, o.shY || 1700, o.shRx || 620, o.shRy || 90, '#2A6AA8'); c.restore(); }
  // tufts and flowers, seeded
  const R = mulberry32(o.seed || 21), n = o.n || 160;
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), y = ceCrest(x) + 10 + R() * R() * 900, k = R();
    if (y > y1) continue;
    const sz = 0.7 + 0.9 * (y - 1500) / 900;
    if (k < 0.2) {
      const fc = ['#FFD447', '#FF6FA8', '#FFFFFF', '#B57BFF'][Math.floor(R() * 4)];
      line(c, x, y, x + 2, y - 20 * sz, 3 * sz, CE_COL.grassDk);
      for (let j = 0; j < 5; j++) circle(c, x + 2 + 7 * sz * Math.cos(j * 1.26), y - 22 * sz + 7 * sz * Math.sin(j * 1.26), 5 * sz, fc);
      circle(c, x + 2, y - 22 * sz, 4 * sz, fc === '#FFD447' ? '#FF8A2A' : '#FFD447');
      continue;
    }
    for (let j = -2; j <= 2; j++) line(c, x, y, x + j * 6 * sz + 3 * Math.sin(t * loopW(1.3) + i), y - (22 + 8 * Math.abs(j % 2)) * sz, 4 * sz, j % 2 ? CE_COL.grassHi : CE_COL.grassDk);
  }
}
// the picnic blanket (a gingham parallelogram), the backpack, the thermos, a sandwich; at (x, y) scale s
function ceBlanket(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const q = [[-260, -40], [240, -50], [300, 60], [-300, 70]];
  c.fillStyle = '#C92F42'; c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1] + 10) : c.moveTo(p[0], p[1] + 10))); c.closePath(); c.fill();
  c.fillStyle = CE_COL.blanket; c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill();
  c.save(); c.clip();
  c.globalAlpha = 0.5;
  for (let i = -6; i <= 6; i++) { line(c, i * 46, -60, i * 52, 80, 18, CE_COL.blanketHi); }
  for (let j = 0; j < 3; j++) { line(c, -320, -26 + j * 38, 320, -30 + j * 38, 16, CE_COL.blanketHi); }
  c.restore(); c.restore();
}
function ceBackpack(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -48, -120, 96, 120, 26); c.fillStyle = '#FF8A2A'; c.fill();
  rrect(c, -40, -60, 80, 52, 14); c.fillStyle = '#E2671A'; c.fill();
  rrect(c, -46, -128, 92, 40, 18); c.fillStyle = '#FFB13D'; c.fill();
  line(c, -30, -100, 30, -100, 5, '#B44E12');
  c.restore();
}
function ceThermos(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -18, -86, 36, 86, 12); c.fillStyle = '#3FA7FF'; c.fill();
  rrect(c, -20, -100, 40, 22, 8); c.fillStyle = '#1F5FD1'; c.fill();
  line(c, -8, -70, -8, -14, 5, 'rgba(255,255,255,0.6)');
  c.restore();
}
function ceTree(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  line(c, 0, 0, -6, -170, 34, '#7A4A2A'); line(c, -6, -120, 50, -190, 16, '#7A4A2A');
  const sw = 4 * Math.sin(t * loopW(2.2));
  for (const [cx, cy, r, col] of [[-40, -230, 90, '#1F8A44'], [50, -250, 80, '#1F8A44'], [0, -300, 95, '#2AA34F'], [-10, -235, 70, '#3DBE5C'], [40, -300, 55, '#5ED472']]) circle(c, cx + sw, cy, r, col);
  c.restore();
}

// ---------------------------------------------------------------- the cloud and its herd (screen space through sk)
// o: {pop 0..1 (all elephants out), pops: per-elephant function (e) -> 0..1, cloudA, sag 0..1, puff: options, mist}
function ceHerdCloud(sk, t, o = {}) {
  const cp = toScreen(sk, CE.cloud[0], CE.cloud[1]), z = sk.zoom;
  screenSpace();
  const sag = o.sag || 0;
  // the cloud body (fades as the herd pops out); a sag squashes it down for a beat
  const ca = o.cloudA != null ? o.cloudA : 1;
  if (ca > 0.01) {
    const sy = 1 - 0.05 * sag, sx = 1 + 0.03 * sag;
    ctx.globalAlpha = ca;
    ctx.drawImage(CE_CLOUD, cp[0] - 650 * z * sx, cp[1] - 470 * z * sy + 30 * sag * z, 1300 * z * sx, 820 * z * sy);
    ctx.globalAlpha = 1;
    softDot(gctx, cp[0] - 120 * z, cp[1] - 140 * z, 360 * z, '#FFFFFF', 0.18 * ca);
  }
  // the herd
  const pk = (e) => (o.pops ? o.pops(e) : (o.pop != null ? o.pop : 0));
  const bobT = t * loopW(2.4);
  for (const e of CE_HERD) {
    if (e.puff) continue;
    const k = pk(e);
    if (k <= 0.01) continue;
    const x = cp[0] + e.x * z, y = cp[1] + (e.y + (o.bobA || 4) * Math.sin(bobT + e.bob)) * z;
    const ph = e.ph + Math.floor(t * 5 + e.bob);
    ceSprite(ctx, x, y, e.s * z * k, e.d, ph, Math.min(1, k * 1.2));
  }
  // a mist round them once the cloud is gone
  if (o.mist) softDot(ctx, cp[0], cp[1] + 40 * z, 520 * z, '#FFFFFF', 0.12 * o.mist);
  return cp;
}
// PUFF: the front elephant, live. (x, y) its body centre on screen, s its size (1 = 100 px long).
// o: {face: 'smug' | 'oops' | 'happy' | 'shock' | 'sleepy' | 'proud', trunk: [tx, ty] (local units), drop: k (a drop at
// the trunk tip), ear: 0..1 flap, legs, look: [x, y], hideBody (only the trunk shows, out of the cloud), a}
function cePuff(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  const tr = o.trunk || [-70, 34];
  const ear = o.ear != null ? o.ear : 0.5 + 0.5 * Math.sin(t * loopW(1.1));
  if (o.hideBody) {
    // just the trunk, hanging out of the cloud's belly
    const col = CE_COL;
    if (!o.noTrunk) for (const [grow, dx, dy, k, f] of [[3, 0, 0, 1, col.cloudLine], [0, 0, 0, 1, col.cloudDeep], [0, -1.5, -2.5, 0.94, col.cloudSh], [0, -4, -6, 0.8, col.cloudLit]]) {
      c.fillStyle = f; ceTrunkPath(c, -60 + dx, -14 + dy, tr[0] + dx, tr[1] + dy, 22 * k + 2 * grow, 14 * k + 2 * grow); c.fill();
    }
  } else {
    actor(() => ceEleDraw(c, { legs: o.legs || 0, ear, trunk: tr, noEye: true }));
    // the face (paint: no drawn shadow round the eyes)
    paint(() => {
      const f = o.face || 'smug', lk = o.look || [0, 0];
      const eo = { smug: 0.55, oops: 1, happy: 0.2, shock: 1.3, sleepy: 0.08, proud: 0.45, wave: 0.85 }[f] || 0.8;
      // the eye: white, an iris, a lid
      ellipse(c, -52, -25, 8.5, 9.5 * Math.max(0.15, eo), '#FFFFFF');
      if (eo > 0.12) { circle(c, -53 + 2.5 * lk[0], -25 + 2.5 * lk[1], 4.6 * Math.min(1, eo), '#26305E'); circle(c, -54.5 + 2.5 * lk[0], -27 + 2.5 * lk[1], 1.7, '#FFFFFF'); }
      if (f === 'happy' || f === 'sleepy') { c.beginPath(); c.arc(-52, -23, 7, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 3; c.strokeStyle = '#26305E'; c.stroke(); }
      // the brow
      const bt = { smug: -0.4, oops: 0.5, happy: 0.1, shock: 0.6, sleepy: 0, proud: -0.25, wave: 0.2 }[f] || 0;
      line(c, -61, -38 + 6 * bt, -44, -38 - 6 * bt, 3.2, '#5C6AA8');
      // the mouth under the trunk's root, and a blush
      ellipse(c, -40, -8, 6, 3.5, 'rgba(255,120,150,0.45)');
      c.beginPath();
      if (f === 'shock') { ellipse(c, -50, 2, 4, 5.5, '#4A3366'); }
      else { c.moveTo(-54, 0); c.quadraticCurveTo(-48, f === 'oops' ? 1 : 6, -42, 0); c.lineWidth = 2.6; c.strokeStyle = '#4A3366'; c.stroke(); }
    });
  }
  // the trunk's tip: a rim and two nostrils
  if (!o.noTrunk) paint(() => {
    ellipse(c, tr[0], tr[1] + 4, 7.5, 3.6, CE_COL.cloudDeep);
    circle(c, tr[0] - 2.6, tr[1] + 4, 1.6, '#5C6AA8'); circle(c, tr[0] + 2.6, tr[1] + 4, 1.6, '#5C6AA8');
  });
  // peeking: only the eye and brow on the cloud's face, above the trunk (frame 0: there is an elephant in there)
  if (o.hideBody && o.peek) paint(() => {
    ellipse(c, -52, -25, 8.5, 9.5, '#FFFFFF'); circle(c, -51, -22, 4.6, '#26305E'); circle(c, -52.5, -24, 1.7, '#FFFFFF');
    line(c, -61, -37, -44, -41, 3.2, '#5C6AA8');
  });
  // the drop at the trunk tip
  if (o.drop > 0.01) ceDrop(c, tr[0], tr[1] + 15 + 6 * o.drop, 7 * o.drop, 1);
  c.restore();
}
// a water drop (a teardrop) centred at (x, y), radius r
function ceDrop(c, x, y, r, a = 1) {
  if (r <= 0.2 || a <= 0.01) return;
  c.save(); c.globalAlpha = a;
  c.beginPath(); c.moveTo(x, y - r * 1.9);
  c.bezierCurveTo(x + r * 0.5, y - r * 1.1, x + r, y - r * 0.4, x + r, y + r * 0.1);
  c.arc(x, y + r * 0.1, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * 0.4, x - r * 0.5, y - r * 1.1, x, y - r * 1.9);
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r * 1.4);
  g.addColorStop(0, '#E8FAFF'); g.addColorStop(0.5, CE_COL.drop); g.addColorStop(1, CE_COL.dropSh);
  c.fillStyle = g; c.fill();
  c.lineWidth = Math.max(1.2, r * 0.12); c.strokeStyle = rgba('#1E6FB8', 0.7); c.stroke();
  ellipse(c, x - r * 0.38, y - r * 0.2, r * 0.22, r * 0.36, 'rgba(255,255,255,0.95)', -0.4);
  c.restore();
}

// ---------------------------------------------------------------- warm air rising (screen space)
// o: {x0, x1, yb (ground), yt (top), n, k (0..1 grown), a}
function ceThermals(t, o = {}) {
  screenSpace();
  const n = o.n || 5, k = o.k != null ? o.k : 1, a = o.a != null ? o.a : 1;
  for (let j = 0; j < n; j++) {
    const xc = lerp(o.x0 || 160, o.x1 || 920, n === 1 ? 0.5 : j / (n - 1)) + 20 * Math.sin(j * 2.3);
    const yb = o.yb || 1600, top = lerp(yb, o.yt || 300, k);
    const w = (o.w || 70) * (0.8 + 0.3 * Math.sin(j * 1.7));
    const pts = [];
    for (let y = yb; y >= top; y -= 24) pts.push([xc + 28 * Math.sin(y / 90 + t * 3.2 + j * 1.9), y]);
    if (pts.length < 2) continue;
    const g = ctx.createLinearGradient(0, yb, 0, top);
    g.addColorStop(0, rgba(CE_COL.heat, 0)); g.addColorStop(0.25, rgba(CE_COL.heat, 0.42 * a)); g.addColorStop(1, rgba(CE_COL.heatHi, 0.05 * a));
    paint(() => {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = g; ctx.lineWidth = w;
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
      ctx.strokeStyle = rgba('#FFF2C0', 0.35 * a); ctx.lineWidth = w * 0.18; ctx.stroke();
      ctx.restore();
    });
    // the glow
    gctx.save(); gctx.lineCap = 'round'; gctx.strokeStyle = rgba(CE_COL.heat, 0.22 * a); gctx.lineWidth = w * 1.1;
    gctx.beginPath(); pts.forEach((p, i) => (i ? gctx.lineTo(p[0], p[1]) : gctx.moveTo(p[0], p[1]))); gctx.stroke(); gctx.restore();
    // chevrons rising along it
    for (let m = 0; m < 3; m++) {
      const u = ((t * 0.55 + m / 3 + j * 0.17) % 1);
      const idx = Math.floor(u * (pts.length - 1)), p = pts[idx];
      if (!p) continue;
      const s = 14, al = a * Math.sin(Math.PI * u) * k;
      paint(() => { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = rgba('#FFF6D8', 0.85 * al); ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(p[0] - s, p[1] + s * 0.6); ctx.lineTo(p[0], p[1] - s * 0.4); ctx.lineTo(p[0] + s, p[1] + s * 0.6); ctx.stroke(); ctx.restore(); });
    }
  }
}

// ---------------------------------------------------------------- the macro: a drop beside one of his hairs
function ceMacro(t, o = {}) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2C7CFF'); g.addColorStop(0.6, '#66B8FF'); g.addColorStop(1, '#BDEBFF');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const R = mulberry32(4);
  for (let i = 0; i < 16; i++) { const x = R() * W, y = R() * H, r = 40 + 120 * R(); softDot(ctx, x + 10 * Math.sin(t + i), y, r, '#FFFFFF', 0.10 + 0.12 * R()); }
  // the hair: a thick strand crossing the frame (scales on it, a shine)
  const k = o.hairK != null ? o.hairK : 1, z = o.z || 1, cx = o.cx || 540, cy = o.cy || 960;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.rotate(-0.42);
  const hw = 230, slide = (1 - k) * 1400;
  ctx.translate(-slide, 0);
  actor(() => {
    const hg = ctx.createLinearGradient(0, -hw / 2, 0, hw / 2);
    hg.addColorStop(0, '#3A2414'); hg.addColorStop(0.3, '#8A5A34'); hg.addColorStop(0.45, '#C08A5A'); hg.addColorStop(0.62, '#7A4A28'); hg.addColorStop(1, '#2E1B0E');
    ctx.fillStyle = hg; ctx.fillRect(-1400, -hw / 2, 2800, hw);
  });
  paint(() => {
    for (let x = -1400; x < 1400; x += 70) {   // the cuticle's overlapping scales
      ctx.beginPath(); ctx.moveTo(x, -hw / 2); ctx.quadraticCurveTo(x + 34, 0, x, hw / 2);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(40,20,8,0.45)'; ctx.stroke();
    }
    line(ctx, -1400, -hw * 0.12, 1400, -hw * 0.12, 10, 'rgba(255,230,190,0.35)');
  });
  ctx.restore();
  // the drop beside it (about a sixth of its width), drifting down slowly
  const dk = o.dropK != null ? o.dropK : 1;
  const dx = o.dx || 300, dy = (o.dy || 640) + (o.fall || 0);
  if (dk > 0.01) {
    const r = 30 * z * dk;
    ceDrop(ctx, dx, dy, r, 1);
    softDot(gctx, dx, dy, 90 * z, '#E8FAFF', 0.4 * dk);
    for (let i = 0; i < 9; i++) { const R3 = mulberry32(60 + i); ceDrop(ctx, 80 + R3() * 920, 200 + R3() * 1500, 8 + 10 * R3(), 0.35); }
  }
  return { dx, dy };
}

// ---------------------------------------------------------------- the storm tower on the horizon (sky space)
function ceStorm(sk, t, o = {}) {
  const p = toScreen(sk, o.x || 600, o.y || 1250), z = sk.zoom * (o.s || 1);
  const rise = o.rise != null ? o.rise : 1;
  screenSpace();
  const w = 1500 * z, h = 1500 * z;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, p[1] + 2);  ctx.clip();
  ctx.drawImage(CE_STORM, p[0] - w / 2, p[1] - h * (1350 / 1500) + (1 - rise) * h * 0.7, w, h);
  ctx.restore();
  // the rain shafts under it
  const rs = o.rain || 0;
  if (rs > 0.01) {
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const x = p[0] - 300 * z + i * 24 * z, y0 = p[1] - 10 * z;
      line(ctx, x, y0, x - 30 * z, y0 + (240 + 40 * Math.sin(i * 1.7)) * z, 3 * z, rgba('#8E94F0', 0.55 * rs));
    }
    ctx.restore();
  }
  return p;
}

// ---------------------------------------------------------------- Earth from space with a hurricane of elephants
function ceSpace(t, o = {}) {
  screenSpace();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#060A2A'); g.addColorStop(1, '#14206A');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const R = mulberry32(91);
  for (let i = 0; i < 180; i++) { const x = R() * W, y = R() * H, r = 0.8 + 2 * R() * R(); circle(ctx, x, y, r, rgba('#FFFFFF', 0.5 + 0.5 * R())); }
  const z = o.z || 1, ex = o.ex || 540, ey = o.ey || 1500, er = 1100 * z;
  // the Earth's limb: ocean, land, its blue air glow
  softDot(gctx, ex, ey, er * 1.2, '#4DA8FF', 0.45);
  ctx.save();
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.clip();
  const og = ctx.createRadialGradient(ex - er * 0.3, ey - er * 0.5, er * 0.1, ex, ey, er);
  og.addColorStop(0, '#3FA0FF'); og.addColorStop(0.7, '#1C5FD8'); og.addColorStop(1, '#0E2E8A');
  ctx.fillStyle = og; ctx.fillRect(ex - er, ey - er, 2 * er, 2 * er);
  const LR = mulberry32(12);
  for (let i = 0; i < 7; i++) {
    const lx = ex - er * 0.8 + LR() * er * 1.6, ly = ey - er * 0.9 + LR() * er * 0.5;
    ctx.fillStyle = i % 2 ? '#3DBE5C' : '#C9A55A';
    ctx.beginPath(); ctx.ellipse(lx, ly, (80 + 120 * LR()) * z, (40 + 60 * LR()) * z, LR() * 3, 0, Math.PI * 2); ctx.fill();
  }
  // the hurricane: spiral arms of cloud with elephants along them
  const hx = o.hx || ex + 60 * z, hy = o.hy || ey - er * 0.72, hs = (o.hs || 1) * z, spin = (o.spin || 0);
  for (let arm = 0; arm < 4; arm++) {
    for (let i = 46; i >= 0; i--) {
      const th = i * 0.17, rad = (34 + i * 8.6) * hs, a = arm * Math.PI / 2 + th - spin;
      const x = hx + Math.cos(a) * rad, y = hy + Math.sin(a) * rad * 0.62;
      const pr = (16 + i * 0.9) * hs;
      circle(ctx, x, y, pr, rgba('#FFFFFF', 0.5 + 0.4 * (1 - i / 46)));
      if (i % 3 === 0 && o.eles !== false) ceSprite(ctx, x, y - pr * 0.2, 0.22 * hs * (1 + i / 30), (i + arm) % 2, i + arm + Math.floor(t * 5), 0.95);
    }
  }
  circle(ctx, hx, hy, 22 * hs, '#1C5FD8'); circle(ctx, hx, hy, 12 * hs, '#123E9E');
  ctx.restore();
  // the limb's glow ring
  ctx.save(); ctx.lineWidth = 14 * z; ctx.strokeStyle = 'rgba(140,200,255,0.55)'; ctx.beginPath(); ctx.arc(ex, ey, er + 4, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  return { hx, hy };
}

// ---------------------------------------------------------------- words on screen
function ceTag(txt, x, y, col, k, size = 44, rot = 0, bg = 'rgba(12,18,52,0.78)') {
  if (k <= 0.01) return;
  screenSpace();
  paint(() => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(txt).width + size * 1.0, h = size * 1.55;
    rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = rgba(col, 0.9); ctx.stroke();
    ctx.fillStyle = col; ctx.fillText(txt, 0, size * 0.04);
    ctx.restore();
  });
}
// a big counter: the number (Anton) with a label under it
function ceCounter(x, y, k, num, label, col = '#FFD447', size = 150) {
  if (k <= 0.01) return;
  screenSpace();
  const iy = y - size * 1.0, ir = size * 0.52 * k;
  paint(() => { circle(ctx, x, iy, ir + 6, rgba('#FFD447', 0.95)); circle(ctx, x, iy, ir, '#1B2466'); });
  ceSprite(ctx, x, iy + ir * 0.05, 1.05 * k * size / 150, 0, 0, 1);
  bigWord(num, x, y, size, col, k);
  if (label) ceTag(label, x, y + size * 0.78, '#FFFFFF', k, Math.round(size * 0.26));
}
