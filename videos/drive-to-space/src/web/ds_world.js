// You Could DRIVE to Space in an Hour: the worlds and the props (27 Dec 2026).
//  - the road that stands on end: a highway through fields that bends straight up at z = 0 and climbs a wall to space.
//    Seen from the car's nose as the car tips up and climbs, it is a small live 3D ground (dsGround3: fields, tree lines,
//    a farm, a river, a village, fence posts, a cow), so the road really tips away; seen side-on it is a ribbon climbing
//    through the clouds to the black (dsRoadV), over the sky of each height (dsSky);
//  - the red car from the front (dsCarFront: the windscreen with him at the wheel, the dog's head out of the window, the
//    dash with the sat-nav, the bonnet) and from above (dsCarTop: the car climbing the ribbon);
//  - Biscuit the dog (dsDog): ears that fly in the wind and fall limp when the air runs out (dsWind);
//  - the stars, the Earth and its thin blue skin (dsEarth: the GPS-Einstein Short's gpEarth with an honest atmosphere),
//    the apple, the Moon; the sat-nav's screen; the cow, the mountaineer, the jumbo jet passenger, the crow; signs, tags.
'use strict';

const DS = {
  red: '#F0383E', redSh: '#B3202F', redHi: '#FF8E7E', redDk: '#76121F',
  glass: '#9FD8FF', glassHi: '#E6F6FF', chrome: '#DCE2EE', chromeSh: '#959FB4', tyre: '#1E1C28', rim: '#C9CED8',
  road: '#3E4360', roadSh: '#2A2E45', roadHi: '#585E80', dash: '#FFFFFF', edge: '#FFD447',
  grass: '#66C552', grassSh: '#3F9A3C',
  dog: '#E8A050', dogSh: '#BC722F', dogHi: '#FFC786', dogW: '#FFF8EE', dogWSh: '#E6D5C2', ear: '#7E4A24', earSh: '#56301A', earIn: '#B97B4E',
  nose: '#241A2C', tongue: '#FF7894', seat: '#3A3552', seatSh: '#252139', dashb: '#2B2940', dashHi: '#4A4764',
  sign: '#FFD21F', signSh: '#D8A200', green: '#1E8A4C', greenSh: '#13653A', ink: '#16132A',
};
const dsBump = (t, a, d) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * (t - a) / d));
const dsDamp = (t, t0, f = 9, dk = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * dk) * Math.cos((t - t0) * f * Math.PI * 2));
const dsWind = (km) => Math.exp(-Math.max(0, km) / 8);      // the air's density against sea level (scale height ~8 km)
const dsMod = (v, m) => ((v % m) + m) % m;
function dsFill(c, pts, col) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fillStyle = col; c.fill(); }

// ================================================================ painted once
let DS_STARS = null, DS_EARTH = null;
function dsPaintStars() {
  const w = 1400, h = 2400, cv = mkCanvas(w, h), x = cv.getContext('2d'), rnd = mulberry32(9);
  for (let i = 0; i < 240; i++) {               // the Milky Way: a soft diagonal band
    const u = rnd(), cx = w * (0.1 + 0.9 * u), cy = h * (0.95 - 0.8 * u) + (rnd() - 0.5) * 380, r = 60 + rnd() * 160;
    const gg = x.createRadialGradient(cx, cy, 0, cx, cy, r), col = rnd() < 0.3 ? '120,90,200' : rnd() < 0.5 ? '70,110,220' : '200,170,230';
    gg.addColorStop(0, `rgba(${col},0.08)`); gg.addColorStop(1, `rgba(${col},0)`);
    x.fillStyle = gg; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  }
  for (let i = 0; i < 2400; i++) {
    const u = rnd(), band = rnd() < 0.5;
    const sx = band ? w * (0.1 + 0.9 * u) + (rnd() - 0.5) * 120 : rnd() * w, sy = band ? h * (0.95 - 0.8 * u) + (rnd() - 0.5) * 420 * rnd() : rnd() * h;
    const r = rnd() < 0.04 ? 2.6 : rnd() < 0.22 ? 1.6 : 0.9;
    x.fillStyle = rnd() < 0.15 ? '#FFE2B8' : rnd() < 0.3 ? '#BFD4FF' : '#FFFFFF';
    x.globalAlpha = 0.5 + 0.5 * rnd(); x.beginPath(); x.arc(sx, sy, r, 0, Math.PI * 2); x.fill();
  }
  x.globalAlpha = 1;
  DS_STARS = cv;
}
// the Earth's surface as a flat map (wraps in x): ocean, continents from noise, deserts and forests, ice, clouds
function dsPaintEarth() {
  const w = 1536, h = 768, cv = mkCanvas(w, h), x = cv.getContext('2d');
  const img = x.createImageData(w, h), d = img.data;
  const n2 = (u, v) => sn2(u, v, 3);
  for (let j = 0; j < h; j++) {
    const lat = (j / h - 0.5) * Math.PI;
    for (let i = 0; i < w; i++) {
      const lon = (i / w) * Math.PI * 2, u = Math.cos(lon) * 1.6, v = Math.sin(lon) * 1.6, ww = lat * 2.2;
      let e = 0.55 * n2(u + 0.93 * ww, v + ww) + 0.3 * n2(u * 2.3 + 7, v * 2.3 - ww * 1.7) + 0.15 * n2(u * 5.1 - 2, v * 5.1 + ww * 3);
      e += 0.12 - 0.1 * Math.abs(lat);
      const k = (j * w + i) * 4;
      // no polar ice: at the skin shot's zoom a white cap under the air line read as a thick white air layer
      if (e > 0.27) {
        const dry = clamp((0.5 + 0.5 * n2(u * 1.2 + 11, v * 1.2 - 3) - 0.6 * Math.abs(Math.abs(lat) - 0.4) - 0.7) / 0.3), hi = clamp((e - 0.27) * 3);
        d[k] = lerp(lerp(72, 120, hi), 214, dry); d[k + 1] = lerp(lerp(172, 200, hi), 190, dry); d[k + 2] = lerp(lerp(78, 92, hi), 120, dry);
      } else {
        const deep = clamp((0.27 - e) * 3);
        d[k] = lerp(46, 18, deep); d[k + 1] = lerp(158, 92, deep); d[k + 2] = lerp(232, 196, deep);
      }
      d[k + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  const rnd = mulberry32(5);
  for (let i = 0; i < 110; i++) {
    const cx = rnd() * w, cy = h * (0.12 + 0.76 * rnd()), r = 14 + rnd() * 44, al = 0.07 + 0.14 * rnd(), rot = (rnd() - 0.5) * 0.6;
    x.fillStyle = `rgba(255,255,255,${al})`;
    for (const ox of [-w, 0, w]) { x.beginPath(); x.ellipse(cx + ox, cy, r * 2.2, r * 0.7, rot, 0, Math.PI * 2); x.fill(); }
  }
  DS_EARTH = cv;
}

// ================================================================ the sky of each height
const DS_SKY = [[0, '#3EA4FF', '#CFF0FF'], [4, '#2F8EF6', '#A6DDFF'], [10, '#2569E2', '#84C7FF'], [20, '#1C3EB2', '#5893EC'],
  [32, '#141E7A', '#3451B8'], [45, '#080B3A', '#1A2470'], [70, '#03041A', '#060A2A']];
function dsSkyAt(km) {
  const S = DS_SKY;
  if (km <= S[0][0]) return [S[0][1], S[0][2]];
  for (let i = 1; i < S.length; i++) if (km < S[i][0]) { const u = (km - S[i - 1][0]) / (S[i][0] - S[i - 1][0]); return [mixH(S[i - 1][1], S[i][1], u), mixH(S[i - 1][2], S[i][2], u)]; }
  const L = S[S.length - 1]; return [L[1], L[2]];
}
// fills the screen with the sky at a height (km); o: {y0, y1 (the gradient's span), stars (0..1 times the height's own),
// sx, sy (the stars' drift)}
function dsSky(km, o = {}) {
  screenSpace();
  const [a, b] = dsSkyAt(km);
  const g = ctx.createLinearGradient(0, o.y0 === undefined ? 0 : o.y0, 0, o.y1 === undefined ? H : o.y1);
  g.addColorStop(0, a); g.addColorStop(1, b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  dsStars(clamp((km - 20) / 28) * (o.stars === undefined ? 1 : o.stars), o.sx || 0, o.sy || 0);
}
function dsStars(a, sx = 0, sy = 0) {
  if (a <= 0.01) return;
  screenSpace();
  ctx.globalAlpha = clamp(a); ctx.drawImage(DS_STARS, -dsMod(sx * 0.2, 300) - 40, -dsMod(sy * 0.2, 300) - 140); ctx.globalAlpha = 1;
}

// ================================================================ the 3D ground behind the car (hook, snacks, loop)
// World metres: x across the road, y up, z along it. The car drives toward -z; at z = 0 the road bends straight up
// (radius DS_RB) and climbs the wall z = -DS_RB. The camera rides ahead of the car's nose, looking back at it.
const DS_RB = 16;
const DSG = { fields: [], trees: [], boxes: [], posts: [], river: [] };
function dsGroundInit() {
  const rnd = mulberry32(31);
  const cols = ['#92DA4E', '#5FC34C', '#F2CC45', '#D6A85A', '#AEE262', '#F6DC6E', '#72C046', '#E2BA5A', '#7CD05C', '#C8E26A'];
  for (let z = -1500; z < 3600;) {
    const dz = 55 + rnd() * 95;
    for (const sd of [-1, 1]) {
      for (let x = 14; x < 2000;) {
        const dx = 50 + rnd() * 150, j = () => (rnd() - 0.5) * 5, x0 = sd * x, x1 = sd * (x + dx);
        DSG.fields.push({ p: [[x0 + j(), 0, z + j()], [x1 + j(), 0, z + j()], [x1 + j(), 0, z + dz + j()], [x0 + j(), 0, z + dz + j()]],
          col: cols[(rnd() * cols.length) | 0], st: rnd() < 0.6 ? 1 + ((rnd() * 2) | 0) : 0 });
        x += dx + 3 + rnd() * 5;
      }
    }
    if (rnd() < 0.45) {                                       // a line of trees along this row's edge
      const sd = rnd() < 0.5 ? -1 : 1, x0 = 18 + rnd() * 300, n = 5 + ((rnd() * 10) | 0);
      for (let i = 0; i < n; i++) DSG.trees.push([sd * (x0 + i * (9 + rnd() * 5)), z - 2, 3.5 + rnd() * 2.8]);
    }
    z += dz + 4;
  }
  for (let i = 0; i < 120; i++) DSG.trees.push([(rnd() < 0.5 ? -1 : 1) * (40 + rnd() * 900), -1400 + rnd() * 4800, 4 + rnd() * 3]);
  // the farm by the road (a red barn and a white house) and a village further back
  DSG.boxes.push({ x: 36, z: 44, w: 16, d: 26, h: 8, roof: '#E3473C', wall: '#F4E6D2' }, { x: 62, z: 30, w: 12, d: 12, h: 6, roof: '#3F6FD8', wall: '#FFFFFF' });
  for (let i = 0; i < 30; i++) DSG.boxes.push({ x: -(130 + rnd() * 260), z: 520 + rnd() * 380, w: 8 + rnd() * 6, d: 9 + rnd() * 6, h: 4 + rnd() * 3,
    roof: ['#E3473C', '#F08A3A', '#3F6FD8', '#E3473C', '#B85CD6'][i % 5], wall: '#FFF4E4' });
  for (let z = 2; z < 260; z += 3.2) DSG.posts.push([9.5, z], [-9.5, z]);
  for (let i = 0; i <= 60; i++) { const u = i / 60; DSG.river.push([lerp(-2100, 2100, u), 1500 - 650 * u + 170 * Math.sin(u * 9.3) + 60 * Math.sin(u * 23)]); }
}
// the camera riding the car: the car is at path length `ell` (m; negative = still on the highway before the bend, 0..
// PI*RB/2 in the bend, more = climbing the wall). Returns {C, F, U, R, f, cx, cy, h (its height), phi}
function dsCarCam(ell, o = {}) {
  const bend = Math.PI * DS_RB / 2;
  let P, T, N, phi;
  if (ell <= 0) { phi = 0; P = [0, 0, -ell]; }
  else if (ell < bend) { phi = ell / DS_RB; P = [0, DS_RB * (1 - Math.cos(phi)), -DS_RB * Math.sin(phi)]; }
  else { phi = Math.PI / 2; P = [0, DS_RB + (ell - bend), -DS_RB]; }
  if (o.phi !== undefined) phi = o.phi;
  T = [0, Math.sin(phi), -Math.cos(phi)]; N = [0, Math.cos(phi), Math.sin(phi)];
  const a = o.ahead || 7, b = o.above || 1.2;
  const C = [P[0] + T[0] * a + N[0] * b, 0.8 + P[1] + T[1] * a + N[1] * b, P[2] + T[2] * a + N[2] * b];
  const F = [-T[0], -T[1], -T[2]], U = N.slice();
  const R = [F[1] * U[2] - F[2] * U[1], F[2] * U[0] - F[0] * U[2], F[0] * U[1] - F[1] * U[0]];
  return { C, F, U, R, f: o.f || 1371, cx: o.cx || 540, cy: o.cy || 900, h: C[1], phi };
}
function dsToCam(K, p) {
  const vx = p[0] - K.C[0], vy = p[1] - K.C[1], vz = p[2] - K.C[2];
  return [vx * K.R[0] + vy * K.R[1] + vz * K.R[2], vx * K.U[0] + vy * K.U[1] + vz * K.U[2], vx * K.F[0] + vy * K.F[1] + vz * K.F[2]];
}
function dsPt3(K, p) { const q = dsToCam(K, p); return q[2] < 0.3 ? null : [K.cx + (q[0] / q[2]) * K.f, K.cy - (q[1] / q[2]) * K.f, q[2]]; }
function dsPoly3(K, pts, near = 0.6) {          // a world polygon on screen, clipped at the near plane (null if gone)
  const cs = pts.map((p) => dsToCam(K, p)), out = [];
  for (let i = 0; i < cs.length; i++) {
    const a = cs[i], b = cs[(i + 1) % cs.length], ina = a[2] > near, inb = b[2] > near;
    if (ina) out.push(a);
    if (ina !== inb) { const u = (near - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, near]); }
  }
  if (out.length < 3) return null;
  const sp = out.map((q) => [K.cx + (q[0] / q[2]) * K.f, K.cy - (q[1] / q[2]) * K.f]);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of sp) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  if (x1 < -50 || x0 > W + 50 || y1 < -50 || y0 > H + 50) return null;
  sp.bb = [x0, y0, x1, y1];
  return sp;
}
function dsHorizonY(K) { return Math.abs(K.U[1]) < 1e-4 ? -1e5 : K.cy + (K.f * K.F[1]) / K.U[1]; }
// the whole background: sky, clouds on the horizon, the ground and everything on it. o: {t, cow: {look, jaw}}
function dsGround3(K, t, o = {}) {
  screenSpace();
  const hy = dsHorizonY(K);
  if (hy > -60) {                                  // the sky above the horizon, with clouds that ride it
    const g = ctx.createLinearGradient(0, hy - 900, 0, hy);
    g.addColorStop(0, '#3EA4FF'); g.addColorStop(0.75, '#9ED8FF'); g.addColorStop(1, '#D8F3FF');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, Math.max(0, hy + 2));
    for (const [cx, dy, s] of [[110, 150, 1.05], [460, 250, 0.75], [820, 130, 1.25], [1040, 300, 0.6], [300, 420, 0.55], [700, 500, 0.5]]) wkCloud(ctx, dsMod(cx - 9 * t, W + 300) - 150, hy - dy, s);
  }
  // the ground: a base colour, then every field, river, road, tree and building on it
  ctx.fillStyle = '#7FCC55'; ctx.fillRect(0, Math.max(0, hy), W, H);
  const fill = (sp, col) => { ctx.beginPath(); ctx.moveTo(sp[0][0], sp[0][1]); for (let i = 1; i < sp.length; i++) ctx.lineTo(sp[i][0], sp[i][1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  for (const F of DSG.fields) {
    const sp = dsPoly3(K, F.p); if (!sp) continue;
    fill(sp, F.col);
    const big = Math.max(sp.bb[2] - sp.bb[0], sp.bb[3] - sp.bb[1]);
    if (F.st && big > 60) {                         // crop rows on the near fields
      const n = 6, a = F.st === 1 ? [F.p[0], F.p[1], F.p[3], F.p[2]] : [F.p[0], F.p[3], F.p[1], F.p[2]];
      ctx.lineWidth = clamp(big / 260, 1, 5); ctx.strokeStyle = 'rgba(40,80,20,0.18)';
      ctx.beginPath();
      for (let i = 1; i < n; i++) {
        const u = i / n, p0 = [lerp(a[0][0], a[2][0], u), 0, lerp(a[0][2], a[2][2], u)], p1 = [lerp(a[1][0], a[3][0], u), 0, lerp(a[1][2], a[3][2], u)];
        const s0 = dsPt3(K, p0), s1 = dsPt3(K, p1); if (s0 && s1) { ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s1[0], s1[1]); }
      }
      ctx.stroke();
    }
  }
  for (let i = 0; i < DSG.river.length - 1; i++) {        // the river
    const a = DSG.river[i], b = DSG.river[i + 1], sp = dsPoly3(K, [[a[0], 0, a[1] - 11], [b[0], 0, b[1] - 11], [b[0], 0, b[1] + 11], [a[0], 0, a[1] + 11]]);
    if (sp) fill(sp, '#3DB4F0');
  }
  // the highway, its lines, the bend and the wall the car climbs
  let sp = dsPoly3(K, [[-8, 0, 0], [8, 0, 0], [8, 0, 3600], [-8, 0, 3600]]); if (sp) fill(sp, '#A7D98A');      // the verges
  sp = dsPoly3(K, [[-5.6, 0, 0], [5.6, 0, 0], [5.6, 0, 3600], [-5.6, 0, 3600]]); if (sp) fill(sp, DS.road);
  for (const ex of [-4.9, 4.9]) { sp = dsPoly3(K, [[ex - 0.18, 0, 0], [ex + 0.18, 0, 0], [ex + 0.18, 0, 3600], [ex - 0.18, 0, 3600]]); if (sp) fill(sp, DS.edge); }
  for (let z = 1; z < 900; z += 12) { sp = dsPoly3(K, [[-0.17, 0, z], [0.17, 0, z], [0.17, 0, z + 5], [-0.17, 0, z + 5]]); if (sp) fill(sp, '#FFFFFF'); }
  const bendPts = (x) => { const r = []; for (let i = 0; i <= 10; i++) { const ph = (i / 10) * Math.PI / 2; r.push([x, DS_RB * (1 - Math.cos(ph)), -DS_RB * Math.sin(ph)]); } return r; };
  const bl = bendPts(-5.6), br = bendPts(5.6);
  for (let i = 0; i < 10; i++) { sp = dsPoly3(K, [bl[i], br[i], br[i + 1], bl[i + 1]]); if (sp) fill(sp, i % 2 ? DS.road : '#41466A'); }
  sp = dsPoly3(K, [[-5.6, DS_RB, -DS_RB], [5.6, DS_RB, -DS_RB], [5.6, 4000, -DS_RB], [-5.6, 4000, -DS_RB]]); if (sp) fill(sp, DS.road);
  // fence posts and rails along the highway
  ctx.lineCap = 'round';
  for (const [px, pz] of DSG.posts) {
    const a = dsPt3(K, [px, 0, pz]), b = dsPt3(K, [px, 1.2, pz]); if (!a || !b) continue;
    line(ctx, a[0], a[1], b[0], b[1], clamp(K.f * 0.14 / a[2], 1, 14), '#8A5A36');
  }
  for (const px of [9.5, -9.5]) {
    const pts = []; for (let z = 2; z < 260; z += 6) { const p = dsPt3(K, [px, 0.95, z]); if (p) pts.push(p); }
    if (pts.length > 1) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts) ctx.lineTo(p[0], p[1]); ctx.lineWidth = clamp(K.f * 0.08 / pts[0][2], 1, 8); ctx.strokeStyle = '#B07A4A'; ctx.stroke(); }
  }
  // buildings: walls then roofs (far first)
  const bx = DSG.boxes.map((b) => ({ b, d: dsToCam(K, [b.x, 0, b.z])[2] })).filter((q) => q.d > 1).sort((p, q) => q.d - p.d);
  for (const { b } of bx) {
    const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2;
    const sh = dsPoly3(K, [[x0 + 3, 0, z0 + 4], [x1 + 3, 0, z0 + 4], [x1 + 3, 0, z1 + 4], [x0 + 3, 0, z1 + 4]]); if (sh) fill(sh, 'rgba(30,60,20,0.28)');
    for (const wq of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) {
      const s2 = dsPoly3(K, [[wq[0][0], 0, wq[0][1]], [wq[1][0], 0, wq[1][1]], [wq[1][0], b.h, wq[1][1]], [wq[0][0], b.h, wq[0][1]]]);
      if (s2) fill(s2, b.wall);
    }
    const rf = dsPoly3(K, [[x0 - 1, b.h, z0 - 1], [x1 + 1, b.h, z0 - 1], [x1 + 1, b.h, z1 + 1], [x0 - 1, b.h, z1 + 1]]); if (rf) fill(rf, b.roof);
  }
  // trees: a shadow, then the crown
  for (const [tx, tz, r] of DSG.trees) {
    const g0 = dsPt3(K, [tx + r * 0.6, 0, tz + r * 0.8]), c0 = dsPt3(K, [tx, r * 1.3, tz]); if (!g0 || !c0) continue;
    const rs = (K.f * r) / c0[2]; if (rs < 0.8 || c0[0] < -60 || c0[0] > W + 60 || c0[1] < -60 || c0[1] > H + 60) continue;
    ellipse(ctx, g0[0], g0[1], rs, rs * 0.7, 'rgba(30,60,20,0.3)');
    circle(ctx, c0[0], c0[1], rs, '#2F8A3A'); circle(ctx, c0[0] - rs * 0.25, c0[1] - rs * 0.25, rs * 0.6, '#47A845');
  }
  // the cow by the fence (a billboard standing on the ground)
  if (o.cow) {
    const a = dsPt3(K, [o.cow.x || 13, 0, o.cow.z || 7]);
    if (a && a[2] > 1) dsCow(ctx, a[0], a[1], (K.f * 0.0105) / a[2], t, o.cow);
  }
  // the air between: haze toward the horizon (or over everything, from high up)
  if (hy > -2000) {
    const g = ctx.createLinearGradient(0, hy, 0, hy + 260);
    g.addColorStop(0, 'rgba(214,240,255,0.85)'); g.addColorStop(1, 'rgba(214,240,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, Math.max(0, hy), W, 262);
  }
  const hz = clamp((K.h - 60) / 900) * 0.35; if (hz > 0.01) { ctx.fillStyle = `rgba(200,232,255,${hz})`; ctx.fillRect(0, Math.max(0, hy), W, H); }
}

// ================================================================ the side view: the road as a ribbon, clouds
// a vertical road ribbon (world coordinates): centre x, from y0 (top) to y1, width w; `scroll` moves the dashes (px).
// o: {slab: the side's depth, posts: reflector posts, alpha}
function dsRoadV(c, x, y0, y1, w, scroll = 0, o = {}) {
  const sl = o.slab === undefined ? 0.12 * w : o.slab;
  c.fillStyle = DS.roadSh; c.fillRect(x + w / 2 - 1, y0, sl, y1 - y0);                 // the slab's side, in shade
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, DS.roadHi); g.addColorStop(0.25, DS.road); g.addColorStop(1, '#353A55');
  c.fillStyle = g; c.fillRect(x - w / 2, y0, w, y1 - y0);
  wkPaint(() => {
    c.fillStyle = DS.edge; c.fillRect(x - w * 0.44, y0, w * 0.04, y1 - y0); c.fillRect(x + w * 0.40, y0, w * 0.04, y1 - y0);
    const per = w * 1.1, L = w * 0.5, off = dsMod(scroll, per);
    c.fillStyle = '#FFFFFF';
    for (let y = y0 - per + off; y < y1; y += per) { const a = Math.max(y, y0), b = Math.min(y + L, y1); if (b > a) c.fillRect(x - w * 0.02, a, w * 0.04, b - a); }
    if (o.posts !== false) for (let y = y0 - per + dsMod(scroll, per); y < y1; y += per) { circle(c, x - w * 0.5 - w * 0.03, y, w * 0.025, '#FF9A3C'); circle(c, x + w * 0.5 + sl + w * 0.03, y + per / 2, w * 0.025, '#FF9A3C'); }
  });
}

// ================================================================ Biscuit the dog
// Head on. s = 1: about 170 px across without the ears. o: {wind 0..1 (the air blowing the ears out), limp 0..1 (the
// ears fallen), look [x, y], blink, tongue 0..1, brow (-1 sad .. 1 up), mouth 'pant' | 'flat' | 'o', tilt, ph, beard 0..1,
// bag 0..1 (a bag of snacks in its mouth)}
function dsDogEar(c, sd, wind, limp, t, ph, back) {
  const w2 = wind * (1 - limp);
  const fl = (Math.sin(t * (19 + 4 * sd) + ph + sd * 1.3) * 0.34 + Math.sin(t * 33 + ph * 2) * 0.1) * w2;
  const ang = lerp(0.14, 1.9, w2) + fl + 0.06 * limp, L = 150 + 26 * w2;
  const bend = (Math.sin(t * 27 + ph + sd) * 0.22 + 0.12) * w2 - 0.05 * limp;
  c.save();
  if (back) { if (sd > 0) { c.translate(24, -52); c.rotate(ang * 0.9 + 0.35); } else { c.translate(-60, -30); c.rotate(ang); } }
  else { c.translate(sd * 60, -30); c.rotate(-sd * ang); }
  const tip = [sd * bend * L * 0.6, L], mid = [sd * bend * L * 0.25, L * 0.55];
  c.beginPath(); c.moveTo(-22, 0);
  c.bezierCurveTo(-40, L * 0.3, mid[0] - 40, mid[1], tip[0] - 26, tip[1] - 12);
  c.quadraticCurveTo(tip[0], tip[1] + 16, tip[0] + 26, tip[1] - 12);
  c.bezierCurveTo(mid[0] + 40, mid[1], 40, L * 0.3, 22, 0); c.closePath();
  c.fillStyle = DS.ear; c.fill();
  c.beginPath(); c.moveTo(-10, 10); c.bezierCurveTo(-22, L * 0.35, mid[0] - 20, mid[1], tip[0] - 12, tip[1] - 22); c.quadraticCurveTo(tip[0], tip[1] - 10, tip[0] + 12, tip[1] - 22);
  c.bezierCurveTo(mid[0] + 20, mid[1], 22, L * 0.35, 10, 10); c.closePath(); c.fillStyle = DS.earIn; c.fill();
  c.restore();
}
function dsDog(c, x, y, s, t, o = {}) {
  const wind = clamp(o.wind === undefined ? 1 : o.wind), limp = clamp(o.limp || 0), w2 = wind * (1 - limp);
  const lk = o.look || [0, 0], bl = clamp(o.blink || 0), br = o.brow || 0;
  c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.scale(s, s);
  actor(() => {
    for (const sd of [1, -1]) dsDogEar(c, sd, wind, limp, t, o.ph || 0, o.back);
    // the head: tan, a white blaze, a white muzzle; the cheeks ripple in the wind
    const rip = (k) => Math.sin(t * 41 + k) * 4 * w2;
    const g = c.createRadialGradient(-26, -30, 10, 0, 0, 100);
    g.addColorStop(0, DS.dogHi); g.addColorStop(0.5, DS.dog); g.addColorStop(1, DS.dogSh);
    c.beginPath(); c.moveTo(0, -78);
    c.bezierCurveTo(58, -78, 88 + rip(1), -40, 86 + rip(2), 4);
    c.bezierCurveTo(84 + rip(3), 52, 52, 82, 0, 84);
    c.bezierCurveTo(-52, 82, -84 - rip(4), 52, -86 - rip(5), 4);
    c.bezierCurveTo(-88 - rip(6), -40, -58, -78, 0, -78); c.closePath();
    c.fillStyle = g; c.fill();
    // the collar
    rrect(c, -58, 74, 116, 20, 9); c.fillStyle = '#E8283C'; c.fill();
  });
  paint(() => {
    // blaze and muzzle
    c.beginPath(); c.moveTo(-9, -74); c.quadraticCurveTo(0, -80, 9, -74); c.lineTo(20, -6); c.lineTo(-20, -6); c.closePath(); c.fillStyle = DS.dogW; c.fill();
    ellipse(c, 0, 34, 60, 44, DS.dogW);
    ellipse(c, -26, 44, 30, 26, DS.dogW); ellipse(c, 26, 44, 30, 26, DS.dogW);
    circle(c, 0, 92, 9, '#FFD447');                      // the collar's tag
    // eyes (with lids for a blink), brows
    for (const sd of [-1, 1]) {
      const ex = sd * 36, ey = -18;
      ellipse(c, ex, ey, 16, 18, '#2A1A14');
      circle(c, ex + lk[0] * 6 - 4, ey + lk[1] * 6 - 6, 5.5, '#FFFFFF');
      circle(c, ex + lk[0] * 6 + 5, ey + lk[1] * 6 + 4, 2.4, rgba('#FFFFFF', 0.8));
      if (bl > 0.02) { c.save(); c.beginPath(); c.ellipse(ex, ey, 18, 20, 0, 0, Math.PI * 2); c.clip(); c.fillStyle = DS.dog; c.fillRect(ex - 20, ey - 21, 40, 41 * bl); c.restore(); }
      c.save(); c.translate(ex, ey - 28 - 6 * Math.max(0, br)); c.rotate(sd * (0.25 * br - 0.05)); rrect(c, -14, -4, 28, 8, 4); c.fillStyle = DS.dogSh; c.fill(); c.restore();
    }
    // nose
    c.beginPath(); c.moveTo(-23, 6); c.quadraticCurveTo(0, -4, 23, 6); c.quadraticCurveTo(24, 22, 0, 30); c.quadraticCurveTo(-24, 22, -23, 6); c.closePath(); c.fillStyle = DS.nose; c.fill();
    ellipse(c, -7, 8, 7, 4, rgba('#FFFFFF', 0.55));
    // mouth: panting with the tongue out (it flaps in the wind), or flat, or an O
    const m = o.mouth || 'pant';
    c.lineWidth = 4; c.strokeStyle = '#5A2A22'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 30); c.lineTo(0, 42); c.stroke();
    if (m === 'pant' && !(o.bag > 0.5)) {
      c.beginPath(); c.moveTo(-30, 44); c.quadraticCurveTo(0, 74, 30, 44); c.quadraticCurveTo(0, 54, -30, 44); c.closePath(); c.fillStyle = '#5A1B24'; c.fill();
      const tg = clamp(o.tongue === undefined ? 1 : o.tongue), sw = (Math.sin(t * 23 + 1) * 26 * w2 + 30 * w2) * (o.back ? -1.3 : 1);
      c.beginPath(); c.moveTo(-16, 54); c.bezierCurveTo(-18 + sw * 0.4, 80 + 30 * tg, -10 + sw, 92 + 40 * tg, sw * 1.1, 96 + 44 * tg);
      c.bezierCurveTo(14 + sw, 92 + 40 * tg, 18 + sw * 0.4, 80 + 30 * tg, 16, 54); c.closePath(); c.fillStyle = DS.tongue; c.fill();
      line(c, sw * 0.2, 60, sw * 0.8, 84 + 30 * tg, 3, rgba('#C4405E', 0.6));
    } else if (m === 'o') { ellipse(c, 0, 56, 12, 14, '#5A1B24'); }
    else { c.beginPath(); c.moveTo(-26, 46); c.quadraticCurveTo(-12, 52, 0, 44); c.quadraticCurveTo(12, 52, 26, 46); c.stroke(); }
    if ((o.beard || 0) > 0.01) {                         // five months on the road
      const k = o.beard;
      c.beginPath(); c.moveTo(-40, 50); c.quadraticCurveTo(-30, 50 + 70 * k, 0, 60 + 90 * k); c.quadraticCurveTo(30, 50 + 70 * k, 40, 50); c.quadraticCurveTo(0, 66, -40, 50); c.closePath();
      c.fillStyle = '#D9D2C8'; c.fill();
    }
  });
  if ((o.bag || 0) > 0.01) dsSnackBag(c, 0, 70, 1.05 * E.outBack(clamp(o.bag), 2), t);
  c.restore();
}
// a bag of snacks (local coordinates of whatever holds it): red foil, a yellow star, crinkled top
function dsSnackBag(c, x, y, s, t) {
  if (s <= 0.01) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(0.06 * Math.sin(t * 6));
  actor(() => {
    c.beginPath(); c.moveTo(-74, -40); c.lineTo(74, -40); c.lineTo(84, 150); c.quadraticCurveTo(0, 166, -84, 150); c.closePath();
    const g = c.createLinearGradient(-84, 0, 84, 0); g.addColorStop(0, '#FF5A4E'); g.addColorStop(0.4, '#E8283C'); g.addColorStop(1, '#A8122A');
    c.fillStyle = g; c.fill();
    c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(-74 + i * 18.5, -40 - (i % 2 ? 12 : 0)); c.lineTo(74, -26); c.lineTo(-74, -26); c.closePath(); c.fillStyle = '#C81E32'; c.fill();
  });
  paint(() => {
    c.save(); c.translate(0, 60); c.rotate(-0.12);
    c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 26 : 58, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#FFD447'; c.fill();
    c.font = '900 30px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#B0122A'; c.fillText('YUM', 0, 4);
    c.restore();
    line(c, -50, -10, -40, 130, 6, rgba('#FFFFFF', 0.35));
  });
  c.restore();
}
// the dog seen from above (the wide shots): its head out of the right-hand window, nose forward (up), ears trailing
function dsDogTop(c, x, y, s, t, o = {}) {
  const w2 = clamp(o.wind === undefined ? 1 : o.wind) * (1 - clamp(o.limp || 0));
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const sd of [-1, 1]) {
    const fl = Math.sin(t * (21 + 3 * sd) + sd) * 0.45 * w2;
    c.save(); c.translate(sd * 15, 6); c.rotate(sd * (0.25 + 0.5 * (1 - w2)) + fl);
    ellipse(c, 0, 28 + 10 * w2, 11, 26 + 8 * w2, DS.ear); c.restore();
  }
  ellipse(c, 0, 0, 22, 26, DS.dog); ellipse(c, 0, -20, 12, 12, DS.dogW); circle(c, 0, -30, 5, DS.nose);
  rrect(c, -3, -16, 6, 22, 3); c.fillStyle = DS.dogW; c.fill();
  c.restore();
}

// ================================================================ the car seen from above (it climbs the ribbon, nose up)
// s = 1: 240 long, 124 wide. o: {wind, limp, lights (headlights 0..1), puff 0..1 (exhaust), rot, shake}
function dsCarTop(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y + (o.shake || 0) * Math.sin(t * 60)); c.rotate(o.rot || 0); c.scale(s, s);
  const pf = o.puff === undefined ? 1 : o.puff;
  if (pf > 0.01) paint(() => { for (let i = 0; i < 6; i++) { const u = dsMod(t * 2.2 + i / 6, 1); softDot(c, 30 + 10 * Math.sin(i * 2.1), 130 + 220 * u, 18 + 40 * u, '#F2F2F8', 0.55 * (1 - u) * pf); } });
  actor(() => {
    for (const [wx, wy] of [[-64, -74], [64, -74], [-64, 74], [64, 74]]) { rrect(c, wx - 14, wy - 28, 28, 56, 8); c.fillStyle = DS.tyre; c.fill(); }
    rrect(c, -62, -120, 124, 240, 44);
    const g = c.createLinearGradient(-62, 0, 62, 0); g.addColorStop(0, DS.redHi); g.addColorStop(0.3, DS.red); g.addColorStop(1, DS.redSh);
    c.fillStyle = g; c.fill();
    for (const sd of [-1, 1]) { ellipse(c, sd * 66, -40, 12, 8, DS.red); }       // wing mirrors
  });
  paint(() => {
    // bonnet crease, windscreen, roof with a rack and a suitcase, rear window, lights
    line(c, 0, -112, 0, -58, 3, rgba('#FFFFFF', 0.25));
    dsFill(c, [[-48, -54], [48, -54], [54, -16], [-54, -16]], DS.glass);
    dsFill(c, [[-30, -50], [-12, -50], [-34, -20], [-46, -20]], rgba('#FFFFFF', 0.45));
    circle(c, -22, -30, 14, '#2A1B14');                  // the top of his head through the glass
    rrect(c, -54, -12, 108, 86, 20); c.fillStyle = DS.redSh; c.fill();
    line(c, -40, 0, -40, 62, 5, '#33354A'); line(c, 40, 0, 40, 62, 5, '#33354A');
    rrect(c, -34, 6, 68, 48, 8); c.fillStyle = '#3E7BE0'; c.fill(); line(c, -34, 30, 34, 30, 5, '#2A55A8'); rrect(c, -8, 2, 16, 8, 3); c.fillStyle = '#20263F'; c.fill();
    dsFill(c, [[-46, 82], [46, 82], [40, 104], [-40, 104]], DS.glass);
    for (const sd of [-1, 1]) { rrect(c, sd * 40 - 12, 108, 24, 10, 4); c.fillStyle = '#FF2A3A'; c.fill(); ellipse(c, sd * 40, -114, 13, 7, '#FFF4B0'); }
  });
  dsDogTop(c, 74, -20, 1.0, t, o);
  c.restore();
  if ((o.lights || 0) > 0.01) {                       // the headlight beams, in the glow layer
    wkGl((g2) => {
      g2.save(); g2.translate(x, y); g2.rotate(o.rot || 0); g2.scale(s, s);
      for (const sd of [-1, 1]) {
        const gr = g2.createLinearGradient(0, -110, 0, -420); gr.addColorStop(0, `rgba(255,244,190,${0.55 * o.lights})`); gr.addColorStop(1, 'rgba(255,244,190,0)');
        g2.fillStyle = gr; g2.beginPath(); g2.moveTo(sd * 40 - 10, -114); g2.lineTo(sd * 40 + 10, -114); g2.lineTo(sd * 40 + 70, -420); g2.lineTo(sd * 40 - 70, -420); g2.closePath(); g2.fill();
      }
      g2.restore();
    });
  }
}

// ================================================================ the car from the front (windscreen view)
// Drawn in the shot's world coordinates (identity camera = screen). Base layout: roof y 672, windscreen y 712..1228,
// bonnet to 1560, headlights at y 1552, bumper 1640..1720. o: {t, sky (the colour behind the rear window), lights (0..1),
// dog: {...dsDog options} | null, dogOut (0..1: its head out of the window), nav: fn(c, x, y) (the sat-nav's screen),
// hero: fn() (draws him, between the seats and the dash), shake}
function dsCarFront(t, o = {}) {
  const c = ctx;
  c.save();
  // the body behind the glass: roof, pillars, the cabin's inside
  actor(() => {
    c.beginPath(); c.moveTo(250, 708); c.quadraticCurveTo(262, 668, 320, 664); c.lineTo(760, 664); c.quadraticCurveTo(818, 668, 830, 708);
    c.lineTo(896, 1236); c.lineTo(184, 1236); c.closePath();
    const g = c.createLinearGradient(0, 660, 0, 1240); g.addColorStop(0, DS.redHi); g.addColorStop(0.12, DS.red); g.addColorStop(1, DS.redSh);
    c.fillStyle = g; c.fill();
  });
  // the glass opening: the cabin inside it
  const glass = (np = true) => { if (np) c.beginPath(); c.moveTo(300, 714); c.lineTo(780, 714); c.quadraticCurveTo(806, 716, 810, 740); c.lineTo(858, 1206); c.quadraticCurveTo(860, 1228, 836, 1228); c.lineTo(244, 1228); c.quadraticCurveTo(220, 1228, 222, 1206); c.lineTo(270, 740); c.quadraticCurveTo(274, 716, 300, 714); c.closePath(); };
  c.save(); glass(); c.clip();
  const gi = c.createLinearGradient(0, 714, 0, 1228); gi.addColorStop(0, '#4A4868'); gi.addColorStop(1, '#2C2A40');
  c.fillStyle = gi; c.fillRect(200, 700, 680, 540);
  // the rear window behind the seats shows the sky behind the car
  rrect(c, 300, 742, 480, 120, 30); c.fillStyle = o.sky || '#8FD0FF'; c.fill();
  rrect(c, 300, 742, 480, 120, 30); c.fillStyle = 'rgba(30,30,60,0.25)'; c.fill();
  // seats (headrests behind each of them)
  rrect(c, 300, 800, 200, 360, 60); c.fillStyle = DS.seat; c.fill();
  rrect(c, 580, 820, 200, 340, 60); c.fillStyle = DS.seat; c.fill();
  if (o.dog) {                                         // the dog's body on the passenger seat, its neck out of the window
    actor(() => { ellipse(c, 690, 1120, 120, 110, DS.dog); ellipse(c, 676, 1150, 64, 80, DS.dogW); line(c, 720, 1050, 860, 990, 80, DS.dog); });
  }
  c.restore();
  if (o.hero) o.hero();
  // the steering wheel's column hides under the dash; the dash, the sat-nav, the mirror and its air freshener
  c.save(); glass(); c.clip();
  actor(() => {
    rrect(c, 200, 1168, 680, 90, 26); const gd = c.createLinearGradient(0, 1168, 0, 1240); gd.addColorStop(0, DS.dashHi); gd.addColorStop(0.3, DS.dashb); gd.addColorStop(1, '#1E1C2E'); c.fillStyle = gd; c.fill();
  });
  c.restore();
  if (o.nav) o.nav(c, 562, 1168);
  // the mirror and the air freshener, swinging with the car's moves
  rrect(c, 470, 726, 150, 42, 16); c.fillStyle = '#2A283C'; c.fill(); rrect(c, 478, 732, 134, 30, 12); c.fillStyle = '#7FA9D8'; c.fill();
  const sw = o.swing || 0;
  c.save(); c.translate(520, 768); c.rotate(sw);
  line(c, 0, 0, 0, 52, 2.5, '#E8E8F0');
  paint(() => { c.beginPath(); c.moveTo(0, 46); c.lineTo(24, 86); c.lineTo(12, 86); c.lineTo(30, 116); c.lineTo(-30, 116); c.lineTo(-12, 86); c.lineTo(-24, 86); c.closePath(); c.fillStyle = '#2FCB6B'; c.fill(); rrect(c, -5, 116, 10, 12, 2); c.fillStyle = '#8A5A36'; c.fill(); });
  c.restore();
  // the glass: a cool sheen and two streaks of reflection
  paint(() => {
    c.save(); glass(); c.clip();
    c.fillStyle = 'rgba(170,220,255,0.10)'; c.fillRect(200, 700, 680, 540);
    c.globalCompositeOperation = 'screen';
    dsFill(c, [[560, 714], [650, 714], [470, 1228], [380, 1228]], 'rgba(255,255,255,0.10)');
    dsFill(c, [[690, 714], [720, 714], [540, 1228], [510, 1228]], 'rgba(255,255,255,0.08)');
    c.restore();
  });
  // the window frame (pillars) over the glass edges
  c.save(); c.beginPath(); c.rect(0, 600, W, 700); glass(false); c.clip('evenodd');
  actor(() => {
    c.beginPath(); c.moveTo(250, 708); c.quadraticCurveTo(262, 668, 320, 664); c.lineTo(760, 664); c.quadraticCurveTo(818, 668, 830, 708);
    c.lineTo(896, 1236); c.lineTo(184, 1236); c.closePath(); c.fillStyle = DS.red; c.fill();
    c.beginPath(); c.moveTo(830, 708); c.lineTo(896, 1236); c.lineTo(870, 1236); c.lineTo(808, 712); c.closePath(); c.fillStyle = DS.redSh; c.fill();
  });
  c.restore();
  // the dog's head out of the passenger window
  if (o.dog && (o.dogOut === undefined || o.dogOut > 0)) {
    const d = o.dog, dx = d.x === undefined ? 905 : d.x, dyy = d.y === undefined ? 975 : d.y;
    dsDog(c, dx, dyy, d.s || 1, t, d);
  }
  // wing mirrors
  for (const sd of [-1, 1]) {
    const mx = 540 + sd * 392;
    actor(() => { c.beginPath(); c.ellipse(mx, 1176, 56, 40, sd * 0.12, 0, Math.PI * 2); c.fillStyle = DS.red; c.fill(); });
    paint(() => { c.beginPath(); c.ellipse(mx + sd * 4, 1178, 40, 26, sd * 0.12, 0, Math.PI * 2); c.fillStyle = '#9FC8EE'; c.fill(); });
  }
  // the bonnet, the lights, the grille, the bumper, the plate, the wheels
  actor(() => {
    for (const wx of [196, 884]) { rrect(c, wx - 70, 1690, 140, 170, 40); c.fillStyle = DS.tyre; c.fill(); }
    c.beginPath(); c.moveTo(170, 1236); c.lineTo(910, 1236); c.quadraticCurveTo(990, 1300, 996, 1560); c.lineTo(996, 1660); c.lineTo(84, 1660); c.lineTo(84, 1560); c.quadraticCurveTo(90, 1300, 170, 1236); c.closePath();
    const gb = c.createLinearGradient(0, 1236, 0, 1660); gb.addColorStop(0, DS.redHi); gb.addColorStop(0.18, DS.red); gb.addColorStop(0.85, DS.redSh); gb.addColorStop(1, DS.redDk);
    c.fillStyle = gb; c.fill();
    rrect(c, 70, 1630, 940, 96, 46); const gc = c.createLinearGradient(0, 1630, 0, 1726); gc.addColorStop(0, '#F4F7FC'); gc.addColorStop(0.5, DS.chrome); gc.addColorStop(1, DS.chromeSh); c.fillStyle = gc; c.fill();
  });
  paint(() => {
    line(c, 540, 1250, 540, 1520, 5, rgba('#FFFFFF', 0.16));
    ellipse(c, 360, 1300, 160, 26, rgba('#FFFFFF', 0.16), -0.08);
    // headlights (round, a little cross-eyed), the grille's smile, the plate
    for (const sd of [-1, 1]) {
      const hx = 540 + sd * 314;
      circle(c, hx, 1552, 74, '#C9CED8'); circle(c, hx, 1552, 62, '#FFF6C8'); circle(c, hx - 16, 1536, 22, '#FFFFFF');
    }
    c.beginPath(); c.moveTo(372, 1588); c.quadraticCurveTo(540, 1660, 708, 1588); c.quadraticCurveTo(540, 1626, 372, 1588); c.closePath(); c.fillStyle = '#2A2236'; c.fill();
    rrect(c, 428, 1650, 224, 60, 10); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#2A2236'; c.stroke();
    c.font = '900 40px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2A2236'; c.fillText('GO UP', 540, 1682);
  });
  const lt = o.lights === undefined ? 0.6 : o.lights;
  for (const sd of [-1, 1]) wkGlowAt(540 + sd * 314, 1552, 130, '#FFF2B0', 0.55 * lt);
  c.restore();
}
// the steering wheel (drawn on his layer, over his body) and his hands again on top of it
function dsWheel(lc, cx, cy, rx, ry, rot, col = '#2A2840') {
  lc.save(); lc.translate(cx, cy); lc.rotate(rot);
  lc.beginPath(); lc.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); lc.lineWidth = 26; lc.strokeStyle = col; lc.stroke();
  lc.beginPath(); lc.ellipse(0, -3, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); lc.lineWidth = 7; lc.strokeStyle = rgba('#FFFFFF', 0.25); lc.stroke();
  lc.restore();
}

// ================================================================ the hero at the wheel (or anywhere)
// like the Everest Short's evHero: the rig on its own layer, arms where they are told (armAt), his shape cut out of
// the glow layer. A: {x, y, s, face, pose, lean, armL: {e, w}, armR: {e, w}, hand, headRot, headDX, headDY, frizz,
// post: fn(lc, r, st) (drawn on his layer after him), pre, beard 0..1}
function dsHero(cam, t, A) {
  const st = { x: A.x, y: A.y, s: A.s || 1, face: A.face, headRot: A.headRot || 0, headDX: A.headDX || 0, headDY: A.headDY || 0, noLegs: A.noLegs !== false, frizz: A.frizz || 0 };
  let pose = JSON.parse(JSON.stringify(A.pose || POSES.sit));
  if (A.lean !== undefined) pose.lean = A.lean;
  if (A.armL) pose = armAt(pose, 'L', A.armL.e, A.armL.w);
  if (A.armR) pose = armAt(pose, 'R', A.armR.e, A.armR.w);
  for (const k of ['hand', 'handL', 'handR']) if (A[k] !== undefined) pose[k] = A[k];
  st.pose = pose;
  const r = charLayer(cam, st, t, {
    pal: A.pal || PAL, pre: A.pre ? (lc) => A.pre(lc, st) : undefined,
    post: (lc, r2, st2) => { if ((A.hair || 0) > 0.01) dsOnHead(lc, r2, st2, (c2) => dsLongHair(c2, A.hair)); if ((A.beard || 0) > 0.01) dsOnHead(lc, r2, st2, (c2) => dsBeard(c2, A.beard)); if (A.post) A.post(lc, r2, st2); },
  });
  gctx.save(); gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'destination-out'; gctx.drawImage(layerC, 0, 0, W / 2, H / 2); gctx.restore();
  applyCam(cam);
  return { r, st };
}
function dsOnHead(lc, r, st, fn) {                     // draw in his head's own frame (the head ellipse is rx 64, ry 70)
  lc.save(); lc.translate(st.x, st.y); lc.scale(st.s, st.s);
  lc.translate(r.head[0] + (st.headDX || 0), r.head[1] + (st.headDY || 0)); lc.rotate(r.lean + (st.headRot || 0));
  fn(lc); lc.restore();
}
function dsHands(lc, r, st, t, kind = 'open') {           // his hands again, on top of whatever he holds
  lc.save(); lc.translate(st.x, st.y); lc.scale(st.s, st.s);
  actor(() => { drawHand(lc, r.wrL, r.armDirL, kind, PAL, -1, t); drawHand(lc, r.wrR, r.armDirR, kind, PAL, 1, t); });
  lc.restore();
}
function dsBeard(c, k) {                                 // five months on the road: a beard that grows in a blink
  const L = 40 + 70 * k;
  c.save(); c.globalAlpha = clamp(k * 3);
  c.beginPath(); c.moveTo(-62, 0); c.quadraticCurveTo(-66, 40 + L * 0.5, -20, 50 + L); c.quadraticCurveTo(0, 60 + L * 1.05, 20, 50 + L); c.quadraticCurveTo(66, 40 + L * 0.5, 62, 0);
  c.quadraticCurveTo(52, 34, 30, 40); c.quadraticCurveTo(0, 30, -30, 40); c.quadraticCurveTo(-52, 34, -62, 0); c.closePath();
  c.fillStyle = '#4A3020'; c.fill();
  c.beginPath(); c.moveTo(-30, 34); c.quadraticCurveTo(0, 22, 30, 34); c.quadraticCurveTo(0, 30, -30, 34); c.lineWidth = 14; c.strokeStyle = '#4A3020'; c.stroke();
  for (let i = 0; i < 7; i++) line(c, -40 + i * 13, 60 + L * 0.4, -44 + i * 14, 70 + L * 0.8, 3, rgba('#2A1A10', 0.5));
  c.restore();
}
// a big cartoon hand (screen or world: the current transform): kind 'point' | 'palm' | 'cup'; the yellow sleeve trails
// along `rot` (0 = the arm comes from below)
function dsHand(c, x, y, s, rot, kind = 'point') {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  actor(() => {
    rrect(c, -46, 60, 92, 260, 40); const g = c.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, PAL.coatHi); g.addColorStop(0.4, PAL.coat); g.addColorStop(1, PAL.coatSh); c.fillStyle = g; c.fill();
    rrect(c, -50, 52, 100, 30, 12); c.fillStyle = PAL.coatSh; c.fill();
    if (kind === 'palm' || kind === 'cup') {
      ellipse(c, 0, 0, 92, 62, PAL.skinSh); ellipse(c, 0, -4, 86, 56, PAL.skin);
      for (let i = 0; i < 4; i++) { const fx = -60 + i * 40; rrect(c, fx - 17, -96 + Math.abs(i - 1.5) * 10, 34, 92, 17); c.fillStyle = PAL.skin; c.fill(); }
      rrect(c, -122, -40, 80, 32, 16); c.fillStyle = PAL.skin; c.fill();
    } else {
      ellipse(c, 0, 0, 60, 54, PAL.skinSh); ellipse(c, -2, -3, 56, 50, PAL.skin);
      rrect(c, -18, -150, 36, 140, 18); c.fillStyle = PAL.skin; c.fill();            // the pointing finger
      rrect(c, -70, -26, 60, 30, 15); c.fillStyle = PAL.skin; c.fill();             // the thumb
    }
  });
  paint(() => {
    if (kind === 'point') { ellipse(c, 0, -134, 12, 9, rgba('#FFFFFF', 0.5)); line(c, -10, -60, 10, -60, 3, PAL.skinSh); }
    else for (let i = 0; i < 3; i++) line(c, -40 + i * 40, -20, -40 + i * 40, -6, 3, PAL.skinSh);
  });
  c.restore();
}

// ================================================================ the cow, the mountaineer, the jet passenger, the crow
// the cow, side on, facing left (feet at x, y; s = 1 is about 150 px tall). o: {look 0..1 (head up to the sky), jaw 0..1}
function dsCow(c, x, y, s, t, o = {}) {
  if (s < 0.05) return;
  const look = clamp(o.look || 0), jaw = clamp(o.jaw || 0);
  c.save(); c.translate(x, y); c.scale(s, s);
  actor(() => {
    for (const lx of [-60, -36, 34, 58]) { rrect(c, lx - 9, -64, 18, 64, 7); c.fillStyle = '#F4F1EA'; c.fill(); rrect(c, lx - 10, -12, 20, 12, 4); c.fillStyle = '#3A3036'; c.fill(); }
    ellipse(c, 0, -96, 92, 50, '#FAF8F2');
    // the head on its neck, tipping up to watch the car go
    c.save(); c.translate(-78, -118); c.rotate(-0.25 - 1.05 * look);
    rrect(c, -64, -26, 70, 54, 24); c.fillStyle = '#FAF8F2'; c.fill();
    ellipse(c, -66, 10 + 8 * jaw, 26, 20, '#FFB6B6');
    c.restore();
  });
  paint(() => {
    ellipse(c, 20, -110, 30, 22, '#2A2430', 0.3); ellipse(c, -30, -84, 20, 16, '#2A2430', -0.2); ellipse(c, 60, -90, 18, 24, '#2A2430');
    c.save(); c.translate(-78, -118); c.rotate(-0.25 - 1.05 * look);
    circle(c, -34, -6, 7, '#1C1820'); circle(c, -36, -8, 2.5, '#FFFFFF');
    circle(c, -76, 6 + 8 * jaw, 3, '#7A2A3A'); circle(c, -64, 4 + 8 * jaw, 3, '#7A2A3A');
    line(c, -10, -26, -2, -44, 7, '#EDE2C6'); line(c, -26, -26, -36, -42, 7, '#EDE2C6');
    if (jaw > 0.3) { line(c, -70, 34, -76, 58, 4, '#4E9A3A'); line(c, -64, 34, -60, 60, 4, '#4E9A3A'); }
    else { line(c, -80, 20, -96, 30, 4, '#4E9A3A'); line(c, -80, 20, -98, 18, 4, '#4E9A3A'); }
    c.restore();
    c.save(); c.translate(88, -110); c.rotate(0.3 + 0.2 * Math.sin(t * 5)); line(c, 0, 0, 10, 60, 5, '#3A3036'); ellipse(c, 10, 64, 8, 12, '#3A3036'); c.restore();
  });
  c.restore();
}
// a snowy peak whose summit is at (x, y), base width w, foot at y + h
function dsMountain(c, x, y, w, h) {
  dsFill(c, [[x, y], [x + w * 0.18, y + h * 0.22], [x + w * 0.3, y + h * 0.2], [x + w * 0.62, y + h], [x - w * 0.6, y + h], [x - w * 0.34, y + h * 0.4], [x - w * 0.2, y + h * 0.3]], '#6F7BB8');
  wkPaint(() => {
    dsFill(c, [[x, y], [x + w * 0.62, y + h], [x + w * 0.1, y + h], [x + w * 0.04, y + h * 0.4]], '#535EA0');
    dsFill(c, [[x, y], [x + w * 0.18, y + h * 0.22], [x + w * 0.12, y + h * 0.26], [x + w * 0.04, y + h * 0.2], [x - w * 0.06, y + h * 0.3], [x - w * 0.14, y + h * 0.24], [x - w * 0.2, y + h * 0.3], [x - w * 0.12, y + h * 0.12]], '#FFFFFF');
    dsFill(c, [[x, y], [x + w * 0.18, y + h * 0.22], [x + w * 0.12, y + h * 0.26], [x + w * 0.04, y + h * 0.2]], '#D8E2F6');
  });
}
// the mountaineer on the summit (feet at x, y; s = 1 about 220 px tall): orange suit, goggles, the flag he just planted.
// o: {look 0..1 (his head turns up after the car), droop 0..1 (the flag droops), plant 0..1}
function dsClimber(c, x, y, s, t, o = {}) {
  const look = clamp(o.look || 0), dr = clamp(o.droop || 0), pl = o.plant === undefined ? 1 : o.plant;
  c.save(); c.translate(x, y); c.scale(s, s);
  // the flag on its pole (planted at his side)
  c.save(); c.translate(52, -12 - 40 * (1 - pl)); line(c, 0, 0, 0, -190, 7, '#C9CED8');
  paint(() => { const wv = Math.sin(t * 9) * 8 * (1 - dr); dsFill(c, dr > 0.5 ? [[0, -188], [22, -186], [26, -100], [4, -96]] : [[0, -188], [80, -178 + wv], [86, -146 + wv], [0, -142]], '#FF3B4E'); });
  c.restore();
  actor(() => {
    rrect(c, -28, -70, 22, 70, 9); c.fillStyle = '#E8642C'; c.fill(); rrect(c, 6, -70, 22, 70, 9); c.fill();
    rrect(c, -40, -160, 80, 100, 30); c.fillStyle = '#FF7A2E'; c.fill();
    rrect(c, -50, -168, 30, 84, 12); c.fillStyle = '#3E7BE0'; c.fill();                    // the backpack
    line(c, 30, -140, 52, -100, 18, '#FF7A2E');
    c.save(); c.translate(0, -186); c.rotate(-0.9 * look);
    circle(c, 0, 0, 34, '#F2B892'); rrect(c, -36, -38, 72, 30, 14); c.fillStyle = '#2F3A78'; c.fill();
    c.restore();
  });
  paint(() => {
    c.save(); c.translate(0, -186); c.rotate(-0.9 * look);
    rrect(c, -30, -10, 60, 20, 9); c.fillStyle = '#20263F'; c.fill(); ellipse(c, -12, 0, 9, 6, '#7FE9FF'); ellipse(c, 12, 0, 9, 6, '#7FE9FF');
    ellipse(c, 0, 20, 10, 6 + 6 * look, '#5A1522');
    c.restore();
  });
  c.restore();
}
// the jumbo jet passenger's window, close (centre x, y; s = 1: the window 300 x 420). o: {look 0..1 (her eyes and head
// follow the car up), spill 0..1 (her drink flies up)}
function dsJetWindow(c, x, y, s, t, o = {}) {
  const lk = clamp(o.look || 0), sp = clamp(o.spill || 0);
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -170, -230, 340, 460, 150); c.fillStyle = '#C9D2E2'; c.fill();
  c.save(); rrect(c, -140, -200, 280, 400, 130); c.clip();
  c.fillStyle = '#3A3F5E'; c.fillRect(-150, -210, 300, 420);
  actor(() => {
    // her: grey bun, glasses, cardigan; she turns up to follow it
    c.save(); c.translate(6, 60); c.rotate(-0.25 * lk);
    ellipse(c, 0, 140, 120, 90, '#8E5CC8');
    circle(c, 0, 0, 78, '#F6C9A8'); circle(c, -6, -82, 34, '#D8D8E4'); ellipse(c, 0, -52, 80, 34, '#D8D8E4');
    c.restore();
  });
  paint(() => {
    c.save(); c.translate(6, 60); c.rotate(-0.25 * lk);
    for (const sd of [-1, 1]) { circle(c, sd * 30, -6, 24, '#FFFFFF'); c.lineWidth = 6; c.strokeStyle = '#7A3AB8'; c.beginPath(); c.arc(sd * 30, -6, 26, 0, 7); c.stroke(); circle(c, sd * 30 + 4 * lk, -6 - 12 * lk, 9, '#1C1820'); }
    line(c, -4, -6, 4, -6, 5, '#7A3AB8');
    ellipse(c, 0, 40, 16, 10 + 18 * lk, '#7A2030');
    c.restore();
    // the cup and the drink flying out of it
    c.save(); c.translate(-80, 150); c.rotate(-0.5 * sp);
    dsFill(c, [[-22, -30], [22, -30], [16, 20], [-16, 20]], '#FFFFFF');
    if (sp > 0.05) for (let i = 0; i < 6; i++) circle(c, -10 + 8 * i, -40 - 120 * sp * (0.6 + 0.12 * i), 8 - i * 0.6, '#A86A3A');
    c.restore();
  });
  c.restore();
  paint(() => { c.beginPath(); c.moveTo(-120, -160); c.lineTo(-60, -200); c.lineTo(-130, -40); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.10)'; c.fill(); });
  c.restore();
}
// a crow perched on a sign; o: {blown 0..1 (it is blown off, feathers fly)}
function dsCrow(c, x, y, s, t, o = {}) {
  const b = clamp(o.blown || 0);
  c.save(); c.translate(x + 260 * b * b, y - 380 * b); c.rotate(-2.4 * b); c.scale(s, s);
  actor(() => { ellipse(c, 0, -26, 34, 24, '#24223A'); circle(c, -26, -50, 18, '#24223A'); dsFill(c, [[18, -30], [52, -40], [48, -20]], '#24223A'); });
  paint(() => { dsFill(c, [[-42, -52], [-62, -46], [-42, -42]], '#FFB02E'); circle(c, -30, -54, 6, '#FFFFFF'); circle(c, -31, -54, 3, '#000'); if (b < 0.1) { line(c, -6, 0, -6, 12, 3, '#FFB02E'); line(c, 8, 0, 8, 12, 3, '#FFB02E'); } });
  c.restore();
  if (b > 0.02 && b < 0.9) paint(() => { for (let i = 0; i < 7; i++) { const a = i * 0.9; ellipse(c, x + Math.cos(a) * 140 * b + 60 * b, y - 40 + Math.sin(a) * 90 * b - 60 * b, 14 * s, 5 * s, '#24223A', a); } });
}

// ================================================================ signs and tags
// the green motorway sign (post feet at x, y; s = 1: 420 x 250 board)
function dsSignGreen(c, x, y, s, post = 330) {
  c.save(); c.translate(x, y); c.scale(s, s);
  line(c, -150, 0, -150, -post, 14, '#A5ADBE'); line(c, 150, 0, 150, -post, 14, '#A5ADBE');
  c.translate(0, 330 - post);
  actor(() => { rrect(c, -210, -560, 420, 250, 26); c.fillStyle = DS.green; c.fill(); });
  paint(() => {
    rrect(c, -196, -546, 392, 222, 18); c.lineWidth = 7; c.strokeStyle = '#FFFFFF'; c.stroke();
    c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 78px Montserrat'; c.fillText('SPACE', -30, -490);
    c.font = '800 60px Montserrat'; c.fillText('100 km', -30, -390);
    dsFill(c, [[150, -530], [190, -470], [164, -470], [164, -400], [136, -400], [136, -470], [110, -470]], '#FFFFFF');
  });
  c.restore();
}
// the yellow STEEP sign (centre x, y; s = 1: a 440 px diamond): a car going straight up a wall, an arrow, the plate
function dsSignSteep(c, x, y, s, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  actor(() => {
    c.save(); c.rotate(Math.PI / 4); rrect(c, -160, -160, 320, 320, 30); c.fillStyle = DS.sign; c.fill(); c.lineWidth = 16; c.strokeStyle = DS.ink; c.stroke(); c.restore();
    rrect(c, -190, 252, 380, 96, 14); c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 10; c.strokeStyle = DS.ink; c.stroke();
  });
  paint(() => {
    c.fillStyle = DS.ink;
    c.fillRect(52, -160, 24, 300);                                      // the road on end
    c.fillRect(-90, 116, 166, 24);                                      // the road it came from
    c.save(); c.translate(42, -10); c.rotate(-Math.PI / 2); c.scale(0.24, 0.24);   // the car, nose up, wheels on the wall
    c.beginPath(); c.moveTo(-300, -44); c.lineTo(-324, -80); c.lineTo(-324, -190); c.lineTo(-240, -204); c.lineTo(-150, -354); c.lineTo(40, -354); c.lineTo(152, -216); c.lineTo(300, -204); c.lineTo(338, -150); c.lineTo(338, -50); c.closePath(); c.fill();
    c.fillStyle = DS.sign; c.beginPath(); c.moveTo(-8, -330); c.lineTo(30, -330); c.lineTo(118, -228); c.lineTo(-8, -228); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-30, -330); c.lineTo(-30, -228); c.lineTo(-206, -228); c.lineTo(-140, -330); c.closePath(); c.fill();
    c.fillStyle = DS.ink; circle(c, -195, -30, 70, DS.ink); circle(c, 195, -30, 70, DS.ink); circle(c, -195, -30, 30, DS.sign); circle(c, 195, -30, 30, DS.sign);
    c.restore();
    dsFill(c, [[-130, -50], [-100, -100], [-70, -50], [-90, -50], [-90, 50], [-110, 50], [-110, -50]], DS.ink);
    c.font = '900 52px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = DS.ink; c.fillText('NEXT 100 KM', 0, 302);
  });
  c.restore();
}
// a label pill in screen space (the GPS-Einstein Short's gpTag)
function dsTag(txt, x, y, col, k, size = 40, rot = 0, fill = 'rgba(14,16,32,0.86)') {
  if (k <= 0.01) return;
  screenSpace();
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const sc = E.outBack(clamp(k)); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + size * 1.1, h = size * 1.55;
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
  gctx.save(); gctx.setTransform(0.5, 0, 0, 0.5, 0, 0); gctx.translate(x, y); gctx.rotate(rot);
  rrect(gctx, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, h / 2 + 14); gctx.fillStyle = 'rgba(0,0,0,1)'; gctx.fill(); gctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.fillText(txt, 0, size * 0.04);
  ctx.restore();
}

// ================================================================ the sat-nav's screen (local: top-left at x, y; w x h)
// o: {dest 'SPACE' | 'MOON', k (the route drawn 0..1), pin 0..1 (the pin pops), eta, dist, recalc 0..1, car (0..1 up the route)}
function dsNavScreen(c, x, y, w, h, t, o = {}) {
  c.save(); c.translate(x, y);
  rrect(c, -18, -18, w + 36, h + 36, 34); c.fillStyle = '#16151F'; c.fill();
  c.save(); rrect(c, 0, 0, w, h, 20); c.clip();
  const g = c.createLinearGradient(0, 0, 0, h);
  if (o.dest === 'MOON') { g.addColorStop(0, '#0B0D2E'); g.addColorStop(1, '#1F2A66'); } else { g.addColorStop(0, '#13206A'); g.addColorStop(0.55, '#3B7FE0'); g.addColorStop(1, '#9ED8FF'); }
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  paint(() => {
    // the ground strip at the bottom, the road straight up the middle
    c.fillStyle = '#5FC34C'; c.fillRect(0, h - 90, w, 90);
    const rx = w / 2, top = 120, bot = h - 60, k = clamp(o.k === undefined ? 1 : o.k);
    c.fillStyle = '#2D3148'; c.fillRect(rx - 34, top, 68, bot - top);
    c.fillStyle = '#4FA8FF'; c.fillRect(rx - 16, lerp(bot, top, k), 32, (bot - top) * k);
    for (let yy = top + 30; yy < bot; yy += 60) { c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(rx - 4, yy, 8, 26); }
    for (let i = 0; i < 18; i++) circle(c, (i * 97) % w, 20 + ((i * 53) % 110), i % 3 ? 2 : 3.5, rgba('#FFFFFF', 0.85));
    // the car icon on the route, the destination pin
    const cy = lerp(bot - 20, top + 20, clamp(o.car || 0));
    c.save(); c.translate(rx, cy); dsFill(c, [[0, -30], [24, 22], [0, 10], [-24, 22]], '#FFFFFF'); c.restore();
    const pk = clamp(o.pin === undefined ? 1 : o.pin), pb = E.outBack(pk, 2.6);
    c.save(); c.translate(rx, top - 6 - 30 * dsBump(pk, 0.2, 0.6)); c.scale(pb, pb);
    c.beginPath(); c.arc(0, -52, 34, Math.PI * 0.85, Math.PI * 2.15); c.lineTo(0, 0); c.closePath(); c.fillStyle = '#FF3B4E'; c.fill(); circle(c, 0, -54, 13, '#FFFFFF');
    c.restore();
    c.font = '900 44px Montserrat'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF';
    if (pk > 0.3) c.fillText(o.dest || 'SPACE', rx + 52, top - 50);
    // the ETA box
    rrect(c, 18, h - 78, w - 36, 60, 14); c.fillStyle = 'rgba(10,12,30,0.82)'; c.fill();
    c.font = '900 38px Montserrat'; c.fillStyle = '#7FFFB4'; c.textAlign = 'left'; c.fillText(o.eta || '60 MIN', 38, h - 47);
    c.fillStyle = '#FFFFFF'; c.textAlign = 'right'; c.fillText(o.dist || '100 KM', w - 38, h - 47);
    if ((o.recalc || 0) > 0.01) {
      c.fillStyle = `rgba(10,12,30,${0.7 * o.recalc})`; c.fillRect(0, h * 0.38, w, 70);
      c.font = '800 32px Montserrat'; c.fillStyle = rgba('#FFD447', o.recalc); c.textAlign = 'center'; c.fillText('RECALCULATING', w / 2, h * 0.38 + 36);
    }
  });
  c.restore();
  wkGlowAt(x + w / 2, y + h / 2, Math.max(w, h) * 0.6, o.dest === 'MOON' ? '#6F7BFF' : '#7FC4FF', 0.22);
  c.restore();
}

// ================================================================ Earth, its skin, the apple, the Moon
// the Earth: centre (x, y), radius R (from the GPS-Einstein Short's gpEarth), with an HONEST atmosphere: the band to
// 100 km is R x 100 / 6371 thick (1.6 %), dense at the bottom. o: {rot, sunA, night, skin (0..1 how bright the band),
// skinK (its thickness against the honest one: 1 = true), glow}
function dsEarth(c, x, y, R, t, o = {}) {
  const rot = o.rot || 0, sunA = o.sunA != null ? o.sunA : -2.3, sk = o.skin === undefined ? 1 : o.skin;
  const th = Math.max(1.5, R * (100 / 6371) * (o.skinK || 1));
  // the skin: a band from R to R + th, brightest at the ground
  const ag = c.createRadialGradient(x, y, R, x, y, R + th);
  ag.addColorStop(0, `rgba(110,195,255,${0.95 * sk})`); ag.addColorStop(0.45, `rgba(70,150,255,${0.6 * sk})`); ag.addColorStop(1, 'rgba(50,110,255,0)');
  c.fillStyle = ag; c.beginPath(); c.arc(x, y, R + th, 0, Math.PI * 2); c.fill();
  circle(c, x, y, R, '#1F6FC0');
  c.save(); c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.clip();
  const mw = R * 3.4, mh = R * 2.04, off = (((rot % 1) + 1) % 1) * mw, cy0 = y + (o.lat || 0) * R;
  for (let k = -1; k <= 1; k++) c.drawImage(DS_EARTH, x - mw / 2 - off + k * mw, cy0 - mh / 2, mw, mh);
  const lx = x + Math.cos(sunA) * R * 0.9, ly = y + Math.sin(sunA) * R * 0.9, night = o.night != null ? o.night : 0.7;
  const g = c.createLinearGradient(lx, ly, x - Math.cos(sunA) * R, y - Math.sin(sunA) * R);
  g.addColorStop(0, 'rgba(255,240,210,0.12)'); g.addColorStop(0.5, 'rgba(4,8,30,0)'); g.addColorStop(0.7, `rgba(4,8,30,${0.6 * night})`); g.addColorStop(1, `rgba(2,4,18,${0.85 * night})`);
  c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R);
  const rin = Math.max(R - Math.max(3 * th, R * 0.03), R * 0.5);
  const rg = c.createRadialGradient(x, y, rin, x, y, R);
  rg.addColorStop(0, 'rgba(90,170,255,0)'); rg.addColorStop(1, `rgba(120,195,255,${0.45 * sk})`);
  c.fillStyle = rg; c.fillRect(x - R, y - R, 2 * R, 2 * R);
  c.restore();
  // the skin's line in the glow layer: thin, never a blooming disc
  if (th < 40) { c.beginPath(); c.arc(x, y, R + th * 0.45, 0, Math.PI * 2); c.lineWidth = th * 0.9; c.strokeStyle = `rgba(140,215,255,${0.9 * sk})`; c.stroke(); }
  wkGl((g2) => { g2.lineWidth = Math.max(2, Math.min(th, 30) * 0.9); g2.strokeStyle = `rgba(110,190,255,${0.6 * sk * (o.glow === undefined ? 1 : o.glow)})`; g2.beginPath(); g2.arc(x, y, R + th * 0.4, 0, Math.PI * 2); g2.stroke(); });
}
// the apple: centre (x, y), radius r. o: {rot, leaf (0..1 its wiggle), shine}
function dsApple(c, x, y, r, t, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(r / 100, r / 100);
  actor(() => {
    c.beginPath(); c.moveTo(0, -78);
    c.bezierCurveTo(30, -104, 104, -96, 104, -12); c.bezierCurveTo(104, 64, 52, 104, 22, 100);
    c.quadraticCurveTo(0, 96, -22, 100); c.bezierCurveTo(-52, 104, -104, 64, -104, -12); c.bezierCurveTo(-104, -96, -30, -104, 0, -78); c.closePath();
    const g = c.createRadialGradient(-36, -40, 10, 0, 0, 120); g.addColorStop(0, '#FF6A5E'); g.addColorStop(0.5, '#E8283C'); g.addColorStop(1, '#9C1228');
    c.fillStyle = g; c.fill();
  });
  paint(() => {
    ellipse(c, -44, -42, 22, 34, rgba('#FFFFFF', 0.45), -0.5); circle(c, -30, -72, 6, rgba('#FFFFFF', 0.5));
    line(c, 0, -76, 8, -122, 9, '#6A4426');
    c.save(); c.translate(10, -108); c.rotate(-0.5 + 0.25 * Math.sin(t * 7) * (o.leaf || 0));
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(34, -34, 74, -10); c.quadraticCurveTo(34, 12, 0, 0); c.closePath(); c.fillStyle = '#3FC85A'; c.fill(); line(c, 4, -2, 60, -10, 3, '#2A9A44');
    c.restore();
  });
  c.restore();
}
function dsMoon(c, x, y, r) {
  circle(c, x, y, r, '#D8D6E4');
  wkPaint(() => {
    c.save(); c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
    for (const [cx, cy, cr] of [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.18], [-0.05, 0.4, 0.14], [0.35, -0.38, 0.1], [-0.45, 0.25, 0.1]]) circle(c, x + cx * r, y + cy * r, cr * r, '#B6B3C8');
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0.5, 'rgba(0,0,20,0)'); g.addColorStop(1, 'rgba(0,0,20,0.45)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.restore();
  });
  wkGlowAt(x, y, Math.max(r * 2.2, 40), '#E8E6FF', 0.45);
}

function dsWorldInit() { dsPaintStars(); dsPaintEarth(); dsGroundInit(); }

// ================================================================ the side view of the bend (the hook and the loop)
// World px: the road's surface at y DSS.G; at x DSS.X0 it bends up (radius DSS.R) and climbs the wall x = X0 + R.
// T: the slab's thickness; WB: half the car's wheelbase (car units); K: the car's scale.
const DSS = { G: 1500, X0: 700, R: 520, T: 70, WB: 195, K: 1.15 };
function dssPath(s) {     // the road's surface at path length s (0 = where the bend starts)
  const { G, X0, R } = DSS, q = Math.PI * R / 2;
  if (s <= 0) return [X0 + s, G];
  if (s < q) { const a = s / R; return [X0 + R * Math.sin(a), G - R * (1 - Math.cos(a))]; }
  return [X0 + R, G - R - (s - q)];
}
function dssAng(s) { const q = Math.PI * DSS.R / 2; return s <= 0 ? 0 : s < q ? -s / DSS.R : -Math.PI / 2; }
// the car's pose with its middle at path length s: the point between its wheels' contact points and its angle
function dssCarPose(s) {
  const wb = DSS.WB * DSS.K, a = dssPath(s - wb), b = dssPath(s + wb);
  return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
function dssLocal(P, lx, ly) {   // a point of the car (car units) in the world
  const k = DSS.K, c = Math.cos(P.ang), s = Math.sin(P.ang);
  return [P.x + (lx * c - ly * s) * k, P.y + (lx * s + ly * c) * k];
}
// the camera for things drawn in the car's own units (him): see camTransform
function dssCarCam(cam, P) {
  const k = DSS.K, dx = P.x - cam.x, dy = P.y - cam.y, c = Math.cos(-P.ang), s = Math.sin(-P.ang);
  return { x: -(dx * c - dy * s) / k, y: -(dx * s + dy * c) / k, zoom: cam.zoom * k, rot: (cam.rot || 0) + P.ang, sx: cam.sx || 0, sy: cam.sy || 0 };
}
// a layer of the side view at depth p (1 = the road's plane), turning with the camera
function dssLayerCam(cam, p) {
  return { x: lerp(DSS.X0 + 200, cam.x, p), y: lerp(DSS.G - 40, cam.y, p), zoom: 1 + (cam.zoom - 1) * p, rot: cam.rot || 0, sx: (cam.sx || 0) * p, sy: (cam.sy || 0) * p };
}
// everything behind the car: the sky, far hills, clouds, the fields, the ramp and the road with its rail
function dssWorld(cam, t, o = {}) {
  const { G, X0, R, T } = DSS;
  screenSpace();
  const up = clamp((G - 400 - cam.y) / 4000);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, mixH('#3FA6FF', '#2C7FEA', up)); g.addColorStop(0.7, mixH('#A8E0FF', '#7CC2FF', up)); g.addColorStop(1, mixH('#DDF5FF', '#B8E4FF', up));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // far hills and a farm on the horizon
  applyCam(dssLayerCam(cam, 0.3));
  ctx.fillStyle = '#8FB8F0'; ctx.beginPath(); ctx.moveTo(-3000, G + 400);
  for (let x = -3000; x <= 5000; x += 80) ctx.lineTo(x, G - 60 - 90 * Math.abs(Math.sin(x * 0.0031)) - 40 * Math.sin(x * 0.011));
  ctx.lineTo(5000, G + 400); ctx.closePath(); ctx.fill();
  applyCam(dssLayerCam(cam, 0.55));
  ctx.fillStyle = '#6FC25A'; ctx.beginPath(); ctx.moveTo(-3000, G + 400);
  for (let x = -3000; x <= 5000; x += 60) ctx.lineTo(x, G - 18 - 26 * Math.abs(Math.sin(x * 0.006 + 1)));
  ctx.lineTo(5000, G + 400); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 14; i++) { const x = -900 + i * 260 + 40 * Math.sin(i * 3.1), r = 26 + 10 * (i % 3); circle(ctx, x, G - 30 - r * 0.6, r, '#3E9A48'); circle(ctx, x - r * 0.3, G - 36 - r * 0.8, r * 0.6, '#55B356'); }
  // clouds, all the way up (the climb passes them)
  applyCam(dssLayerCam(cam, 0.65));
  for (let i = 0; i < 26; i++) { const cy = G - 420 - i * 330, cx = X0 + ((i * 397) % 1500) - 650; wkCloud(ctx, cx, cy, 0.9 + 0.35 * ((i * 7) % 3), 0.95); }
  applyCam(cam);
  // the ground in front of the road: a grassy bank with a fence and flowers
  const gg = ctx.createLinearGradient(0, G + T, 0, G + 900); gg.addColorStop(0, '#5FBF4A'); gg.addColorStop(1, '#3E9A3A');
  ctx.fillStyle = gg; ctx.fillRect(-6000, G + T - 2, 14000, 3000);
  wkPaint(() => { for (let x = -2000; x < 3000; x += 37) { const h = 10 + 8 * Math.sin(x * 0.7); line(ctx, x, G + T + 40 + (x % 3) * 30, x + 4, G + T + 40 + (x % 3) * 30 - h, 4, '#4BAA3E'); } });
  // the ramp's body under the bend
  ctx.beginPath(); ctx.moveTo(X0, G + T); ctx.arc(X0, G - R, R + T, Math.PI / 2, 0, true); ctx.lineTo(X0 + R + T, G + T); ctx.closePath();
  const gr = ctx.createLinearGradient(X0, 0, X0 + R, 0); gr.addColorStop(0, '#B7BFD2'); gr.addColorStop(1, '#8E97AE'); ctx.fillStyle = gr; ctx.fill();
  wkPaint(() => { for (let i = 1; i < 6; i++) { const x = X0 + (R + T) * (i / 6); line(ctx, x, G + T, x, G - R + Math.sqrt(Math.max(0, (R + T) ** 2 - (x - X0) ** 2)), 6, 'rgba(60,66,90,0.18)'); } });
  // the slab: flat, the bend, the wall to the sky (its side is what we see)
  const slab = DS.road;
  ctx.fillStyle = slab; ctx.fillRect(-6000, G, 6000 + X0 + 1, T);
  ctx.beginPath(); ctx.arc(X0, G - R, R + T, Math.PI / 2, 0, true); ctx.arc(X0, G - R, R, 0, Math.PI / 2, false); ctx.closePath(); ctx.fill();
  ctx.fillRect(X0 + R, -30000, T, 30000 + G - R + 1);
  wkPaint(() => {
    ctx.fillStyle = DS.roadSh; ctx.fillRect(-6000, G + T - 16, 6000 + X0 + 1, 16);
    ctx.beginPath(); ctx.arc(X0, G - R, R + T, Math.PI / 2, 0, true); ctx.arc(X0, G - R, R + T - 16, 0, Math.PI / 2, false); ctx.closePath(); ctx.fill();
    ctx.fillRect(X0 + R + T - 16, -30000, 16, 30000 + G - R + 1);
    ctx.fillStyle = DS.edge; ctx.fillRect(-6000, G + 9, 6000 + X0 + 1, 7);
    ctx.beginPath(); ctx.arc(X0, G - R, R + 16, Math.PI / 2, 0, true); ctx.arc(X0, G - R, R + 9, 0, Math.PI / 2, false); ctx.closePath(); ctx.fill();
    ctx.fillRect(X0 + R + 9, -30000, 7, 30000 + G - R + 1);
  });
  // reflector posts and a rail on the far edge (behind the car)
  const s0 = Math.floor((o.s0 === undefined ? -1500 : o.s0) / 150) * 150, s1 = o.s1 === undefined ? 6000 : o.s1;
  const rail = [];
  for (let s = s0; s < s1; s += 150) {
    const P = dssPath(s), a = dssAng(s), N = [Math.sin(a), -Math.cos(a)];
    line(ctx, P[0], P[1], P[0] + N[0] * 58, P[1] + N[1] * 58, 9, '#E9EDF5');
    wkPaint(() => line(ctx, P[0] + N[0] * 40, P[1] + N[1] * 40, P[0] + N[0] * 52, P[1] + N[1] * 52, 10, '#FF8A2A'));
    rail.push([P[0] + N[0] * 46, P[1] + N[1] * 46]);
  }
  if (rail.length > 1) { ctx.beginPath(); ctx.moveTo(rail[0][0], rail[0][1]); for (const p of rail) ctx.lineTo(p[0], p[1]); ctx.lineWidth = 7; ctx.strokeStyle = '#C9D0DE'; ctx.stroke(); }
}
// the car in profile, facing +x, in its own units: the origin between the wheels' contact points, y up negative.
// o: {spin (the wheels' turn, rad), lights, puff (exhaust 0..1), dust, hero: fn() (him, drawn in the front window),
// dog: {...} (its head out of the rear window), t}
function dsCarSide(c, t, o = {}) {
  const body = () => {
    c.beginPath(); c.moveTo(-300, -44); c.quadraticCurveTo(-324, -44, -324, -70); c.lineTo(-324, -168); c.quadraticCurveTo(-324, -200, -290, -202);
    c.lineTo(-240, -204); c.bezierCurveTo(-226, -300, -196, -352, -140, -354); c.lineTo(36, -354); c.bezierCurveTo(84, -352, 118, -300, 152, -216);
    c.lineTo(292, -204); c.quadraticCurveTo(338, -198, 338, -150); c.lineTo(338, -72); c.quadraticCurveTo(338, -44, 308, -44); c.closePath();
  };
  const frontWin = (cc = c) => { cc.beginPath(); cc.moveTo(-8, -336); cc.lineTo(30, -336); cc.bezierCurveTo(70, -334, 100, -290, 128, -222); cc.lineTo(-8, -222); cc.closePath(); };
  const rearWin = () => { c.beginPath(); c.moveTo(-26, -336); c.lineTo(-26, -222); c.lineTo(-214, -222); c.bezierCurveTo(-204, -286, -184, -334, -140, -336); c.closePath(); };
  // exhaust puffs behind the car
  const pf = o.puff === undefined ? 0.6 : o.puff;
  if (pf > 0.01) paint(() => { for (let i = 0; i < 7; i++) { const u = dsMod(t * 2.4 + i / 7, 1); softDot(c, -340 - 260 * u, -56 - 30 * u + 14 * Math.sin(i * 2.3), 20 + 50 * u, '#F4F4FA', 0.6 * (1 - u) * pf); } });
  actor(() => {
    // roof rack and a suitcase
    line(c, -120, -360, 30, -360, 8, '#2A2840');
    rrect(c, -104, -424, 112, 62, 12); c.fillStyle = '#3E7BE0'; c.fill(); line(c, -48, -424, -48, -362, 7, '#2A55A8');
    body();
    const g = c.createLinearGradient(0, -354, 0, -44); g.addColorStop(0, DS.redHi); g.addColorStop(0.16, DS.red); g.addColorStop(0.8, DS.redSh); g.addColorStop(1, DS.redDk);
    c.fillStyle = g; c.fill();
  });
  // the cabin through the windows: dark inside, the dog's body behind, him in front
  c.save(); rearWin(); c.fillStyle = '#3A3852'; c.fill(); c.clip();
  if (o.dog) actor(() => { ellipse(c, -120, -230, 80, 60, DS.dog); ellipse(c, -118, -214, 40, 36, DS.dogW); });
  c.restore();
  c.save(); frontWin(); c.fillStyle = '#3A3852'; c.fill(); c.restore();
  rrect(c, -10, -300, 22, 84, 10); c.fillStyle = DS.seat; c.fill();          // the headrest's edge
  if (o.hero) o.hero(frontWin);
  // glass sheen
  paint(() => {
    for (const w of [frontWin, rearWin]) { c.save(); w(); c.clip(); c.fillStyle = 'rgba(170,220,255,0.12)'; c.fillRect(-240, -360, 400, 160); dsFill(c, [[-60, -340], [-20, -340], [-110, -220], [-150, -220]], 'rgba(255,255,255,0.10)'); dsFill(c, [[60, -340], [80, -340], [10, -220], [-10, -220]], 'rgba(255,255,255,0.10)'); c.restore(); }
  });
  paint(() => {
    // door lines, handles, a white stripe, the mirror, bumpers, lights
    line(c, -20, -216, -20, -60, 4, rgba(DS.redDk, 0.6)); line(c, 140, -206, 136, -60, 4, rgba(DS.redDk, 0.6));
    rrect(c, -90, -186, 40, 12, 6); c.fillStyle = rgba('#FFFFFF', 0.7); c.fill(); rrect(c, 70, -186, 40, 12, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.moveTo(-322, -128); c.lineTo(336, -128); c.lineTo(336, -114); c.lineTo(-322, -114); c.closePath(); c.fill();
    rrect(c, 140, -246, 34, 26, 10); c.fillStyle = DS.redSh; c.fill();
    rrect(c, 300, -96, 50, 32, 14); c.fillStyle = DS.chrome; c.fill(); rrect(c, -336, -96, 40, 32, 14); c.fill();
    ellipse(c, 334, -156, 11, 28, '#FFF4B0'); ellipse(c, -322, -152, 8, 20, '#FF2A3A');
    line(c, -330, -58, -350, -58, 12, '#5A5E70');
  });
  wkGlowAt(338, -156, 60, '#FFF2B0', 0.5 * (o.lights === undefined ? 0.6 : o.lights));
  // wheel arches and wheels
  for (const wx of [-195, 195]) {
    c.beginPath(); c.arc(wx, -64, 82, Math.PI, 0); c.closePath(); c.fillStyle = '#2A1420'; c.fill();
    actor(() => { circle(c, wx, -64, 64, DS.tyre); });
    paint(() => {
      circle(c, wx, -64, 38, DS.rim); circle(c, wx, -64, 12, '#6A7086');
      for (let i = 0; i < 5; i++) { const a = (o.spin || 0) + i * Math.PI * 2 / 5; line(c, wx + Math.cos(a) * 14, -64 + Math.sin(a) * 14, wx + Math.cos(a) * 34, -64 + Math.sin(a) * 34, 6, '#8D94A8'); }
    });
  }
  // the dog's head out of the rear window, ears streaming back
  if (o.dog) dsDog(c, -112, -262, 0.62, t, { ...o.dog, back: true });
}
// the trip's clock and height (top of the frame, screen space)
function dsTrip(min, km, k) {
  if (k <= 0.01) return;
  const txt = `${Math.round(min)} MIN  \u00B7  ${Math.round(km)} KM UP`;
  dsTag(txt, 540, 560, '#FFFFFF', k, 40);
}
// his hair after five months: a mop over the head and down past the ears (head frame, see dsOnHead)
function dsLongHair(c, k) {
  if (k <= 0.01) return;
  const L = 60 + 120 * k;
  c.save(); c.globalAlpha = clamp(k * 3);
  c.beginPath(); c.moveTo(-70, -10); c.bezierCurveTo(-96, -60, -70, -112, 0, -114); c.bezierCurveTo(70, -112, 96, -60, 70, -10);
  c.quadraticCurveTo(84, L * 0.6, 60, L); c.quadraticCurveTo(52, L * 0.4, 46, -18); c.quadraticCurveTo(0, -60, -46, -18); c.quadraticCurveTo(-52, L * 0.4, -60, L); c.quadraticCurveTo(-84, L * 0.6, -70, -10); c.closePath();
  c.fillStyle = '#3A2418'; c.fill();
  for (let i = 0; i < 6; i++) line(c, -60 + i * 24, -96 + Math.abs(i - 2.5) * 6, -64 + i * 25, -50, 3, 'rgba(20,10,6,0.35)');
  c.restore();
}

// the side view's foreground: a fence, tall grass and flowers nearer than the road (after the car)
function dssFore(cam, t) {
  const fc = { x: lerp(DSS.X0 + 200, cam.x, 1.35), y: lerp(DSS.G - 40, cam.y, 1.35), zoom: 1 + (cam.zoom - 1) * 1.35, rot: cam.rot || 0, sx: (cam.sx || 0) * 1.35, sy: (cam.sy || 0) * 1.35 };
  applyCam(fc);
  const G = DSS.G + 430;
  ctx.fillStyle = '#3E9A3A'; ctx.fillRect(-4000, G + 40, 9000, 2000);
  actor(() => {
    for (let x = -2000; x < 3200; x += 230) { rrect(ctx, x - 13, G - 120, 26, 170, 8); ctx.fillStyle = '#9A6A42'; ctx.fill(); }
    for (const yy of [G - 92, G - 40]) { rrect(ctx, -2000, yy, 5200, 18, 8); ctx.fillStyle = '#B07A4A'; ctx.fill(); }
  });
  wkPaint(() => {
    for (let i = 0; i < 160; i++) {
      const x = -2000 + i * 33 + 9 * Math.sin(i * 2.1), h = 60 + 50 * Math.abs(Math.sin(i * 1.7)), sw = 8 * Math.sin(t * 2.2 + i);
      ctx.beginPath(); ctx.moveTo(x - 9, G + 50); ctx.quadraticCurveTo(x + sw * 0.5, G + 50 - h * 0.6, x + sw, G + 50 - h); ctx.quadraticCurveTo(x + 4 + sw * 0.5, G + 50 - h * 0.5, x + 9, G + 50); ctx.closePath();
      ctx.fillStyle = i % 3 ? '#4FB043' : '#3C9638'; ctx.fill();
      if (i % 7 === 3) { circle(ctx, x + sw, G + 46 - h, 13, ['#FFD447', '#FF7AA8', '#FFFFFF'][i % 3]); circle(ctx, x + sw, G + 46 - h, 5, '#FF9A2E'); }
    }
  });
  applyCam(cam);
}
