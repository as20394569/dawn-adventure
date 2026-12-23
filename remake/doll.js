'use strict';
/* 紙娃娃：手、腳、身體是一整片圖（out/doll.png），沿著骨頭彎曲；動作在 pose.js。長度單位＝原圖像素，1 遊戲點 = 14.3 */
const DU = 14.3, DS = .07, DMip = [[], []];
const loadDoll = () => Promise.all(['doll', 'doll_s'].map((n, j) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { DMip[j][0] = i; for (let l = 1; l < 4; l++) { const p = DMip[j][l - 1], c = mk(p.width >> 1, p.height >> 1), x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(p, 0, 0, c.width, c.height); DMip[j][l] = c; } ok(); }; i.onerror = no; i.src = 'out/' + n + '.png'; })));
const look = q => ({ who: q && q.who || 'boy', kit: q && q.eq && q.eq.armor ? 'leather' : 'uni', wp: q && q.eq ? q.eq.sword ? 'iron' : q.eq.wood ? 'wood' : null : null, bag: 1, shut: time % 210 > 203 });
/* 沒動時的骨頭（原圖座標）：p 關節、b 彎曲的範圍、w 半寬、n 彎曲切幾片 */
const RIG = {
  arm: { f: { p: [[262, 378], [250, 416], [228, 489], [204, 590], [200, 646]], b: [4, 24, 6], w: [46, 42, 36], n: [1, 6, 1] }, s: { p: [[879, 380], [879, 418], [875, 487], [880, 592], [884, 652]], b: [4, 26, 6], w: [44, 40, 40], n: [1, 6, 1] } },
  leg: { f: { p: [[273, 524], [271, 590], [264, 702], [263, 806], [262, 862]], b: [30, 28, 8], w: [56, 40, 46], n: [5, 6, 2] }, s: { p: [[889, 524], [889, 590], [880, 702], [869, 808], [869, 864]], b: [34, 30, 8], w: [64, 46, 96], n: [5, 7, 3] } },
  torso: { f: { p: [[304.5, 566], [304.5, 500], [304.5, 362]], b: [40], w: [92], n: [6] }, s: { p: [[889, 566], [889, 500], [889, 362]], b: [40], w: [74], n: [6] } } };
for (const k in RIG) RIG[k].b = { ...RIG[k].f, p: RIG[k].f.p.map(([x, y]) => [x + (k === 'arm' ? 1155 : 1158), y]) };
// 折線 → 圓滑的中心線：每一站的位置和方向
function spine(P, R) { const o = [], n = P.length - 1, L = [], Q = []; for (let i = 0; i < n; i++) { L[i] = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) || .01; Q[i] = Math.hypot(R.p[i + 1][0] - R.p[i][0], R.p[i + 1][1] - R.p[i][1]); } const d = i => [(P[i + 1][0] - P[i][0]) / L[i], (P[i + 1][1] - P[i][1]) / L[i]]; let D = d(0); o.push([P[0][0], P[0][1], D[0], D[1], R.w[0]]); for (let j = 1; j < n; j++) { const a = d(j - 1), c = d(j), b1 = R.b[j - 1] * L[j - 1] / Q[j - 1], b2 = R.b[j - 1] * L[j] / Q[j], [x, y] = P[j], m = R.n[j - 1]; for (let i = 0; i <= m; i++) { const t = i / m, u = 1 - t, ex = x - a[0] * b1, ey = y - a[1] * b1, fx = x + c[0] * b2, fy = y + c[1] * b2; let tx = u * a[0] * b1 + t * c[0] * b2, ty = u * a[1] * b1 + t * c[1] * b2; const h = Math.hypot(tx, ty) || 1; o.push([u * u * ex + 2 * u * t * x + t * t * fx, u * u * ey + 2 * u * t * y + t * t * fy, tx / h, ty / h, R.w[j - 1] + (R.w[Math.min(j, R.w.length - 1)] - R.w[j - 1]) * t]); } } D = d(n - 1); o.push([P[n][0], P[n][1], D[0], D[1], R.w[R.w.length - 1]]); return o; }
for (const k in RIG) for (const v in RIG[k]) RIG[k][v].s = spine(RIG[k][v].p, RIG[k][v]);
let dMip = null, dQ = .5, dE = 1;
// 把一整片圖沿著新的骨頭彎過去（一片一片貼）
function ribbon(c, name, R, P, m) {
  const d = DOLL[name], A = R.s, B = spine(P, R), q = dQ;
  for (let i = 0; i < A.length - 1; i++) { const a = A[i], b = A[i + 1], e = B[i], f = B[i + 1], lr = Math.hypot(b[0] - a[0], b[1] - a[1]), lp = Math.hypot(f[0] - e[0], f[1] - e[1]); if (lp < .05) continue;
    let rx = a[2] + b[2], ry = a[3] + b[3], h = Math.hypot(rx, ry) || 1; rx /= h; ry /= h; let px = e[2] + f[2], py = e[3] + f[3]; h = Math.hypot(px, py); if (h < .01) { px = f[2]; py = f[3]; } else { px /= h; py /= h; }
    const k = lp / lr, W1 = a[4], W2 = b[4], E = dE; c.save(); c.beginPath(); c.moveTo(e[0] - e[3] * W1 * m - px * E, e[1] + e[2] * W1 * m - py * E); c.lineTo(e[0] + e[3] * W1 * m - px * E, e[1] - e[2] * W1 * m - py * E); c.lineTo(f[0] + f[3] * W2 * m + px * E, f[1] - f[2] * W2 * m + py * E); c.lineTo(f[0] - f[3] * W2 * m + px * E, f[1] + f[2] * W2 * m + py * E); c.closePath(); c.clip();
    // 仿射：中點對中點，切線、法線對齊（m＝左右翻）
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = (e[0] + f[0]) / 2, ny = (e[1] + f[1]) / 2, xx = px * k * rx + py * ry * m, xy = py * k * rx - px * ry * m, yx = px * k * ry - py * rx * m, yy = py * k * ry + px * rx * m; c.transform(xx, xy, yx, yy, nx - xx * mx - yx * my, ny - xy * mx - yy * my);
    c.drawImage(dMip, d[0] * q * 2, d[1] * q * 2, d[2] * q * 2, d[3] * q * 2, -d[4], -d[5], d[2] * 2, d[3] * 2); c.restore(); }
}
// L.q = [身體寬, 身體高, 頭]：地圖用的 Q 版比例
function dollRaw(c, p, L) {
  const Qx = L.q ? L.q[0] : 1, Qy = L.q ? L.q[1] : 1, Qh = L.q ? L.q[2] : 1; c.save(); c.scale(Qx, Qy);
  const q = dQ * 2, v = p.v, side = v === 's', X = p.dx * DU, up = p.up * DU, ang = clamp(Math.atan2(p.ln * DU, 178), -.5, .5), hy = -358 - up + p.cr * DU * .85, cx = side ? 889 : v === 'f' ? 304.5 : 1462.5, kit = L.kit + '.', hand = p.SL > 0 ? 'armF_' : 'arm_';
  const part = (n, x, y, r = 0, sx = 1, sy = 1) => { const d = DOLL[n]; if (!d) return; c.save(); c.translate(x, y); if (r) c.rotate(r); if (sx !== 1 || sy !== 1) c.scale(sx, sy); c.drawImage(dMip, d[0] * q, d[1] * q, d[2] * q, d[3] * q, -d[4], -d[5], d[2] * 2, d[3] * 2); c.restore(); };
  // 身體：下面固定在腰，上面跟著傾斜
  const ca = Math.cos(ang), sa = Math.sin(ang), T = (x, y) => { const a = x - cx, b = y - 500; return [X + a * ca - b * sa, hy + a * sa + b * ca]; }, tors = () => ribbon(c, kit + 'torso_' + v, RIG.torso[v], [[X, hy + 66], [X, hy], T(cx, 362)], 1);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const ik = (a, t, A, B, px, py) => { let dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy) || 1; const mx = (A + B) * .998, mn = Math.abs(A - B) + (A + B) * .42; if (d > mx || d < mn) { const k = clamp(d, mn, mx) / d; dx *= k; dy *= k; d *= k; } const u = (A * A - B * B + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A * A - u * u)), nx = -dy / d * h, ny = dx / d * h, s = nx * px + ny * py >= 0 ? 1 : -1; return [[a[0] + dx / d * u + nx * s, a[1] + dy / d * u + ny * s], [a[0] + dx, a[1] + dy]]; };
  const ext = (a, b, l) => { const d = dist(a, b) || 1; return [b[0] + (b[0] - a[0]) / d * l, b[1] + (b[1] - a[1]) / d * l]; };
  // 手：手的位置（點）→ 方向＋伸展。手往下垂時伸直，手肘往下、往外
  const arm = (h, sg) => { const R = RIG.arm[v], r = R.p, m = side ? 1 : -sg, mx = x => m > 0 ? x : 2 * cx - x, S = side ? T(r[1][0] + sg * 6, r[1][1]) : T(mx(r[1][0]), r[1][1]), S0 = side ? T(r[0][0] + sg * 6, r[0][1]) : T(mx(r[0][0]), r[0][1]), rx = h[0] - ((side ? sg : sg * 6.5) + p.ln), ry = h[1] + 20.5 - p.cr * 1.05, d = Math.hypot(rx, ry) || .01, A = dist(r[1], r[2]), B = dist(r[2], r[3]), e = 1 - Math.exp(-d / 6), ux = rx / d, uy = ry / d; let k = 1, f = e, P = [-1, .4];
    if (!side) { const out = ux * sg, w = uy > 0 ? clamp(Math.abs(out) / .7, 0, 1) : 1; f = 1 - (1 - e) * w; k = 1 - (1 - e) * (1 - w) * .8; const s = uy > 0 ? Math.sign(out) || 1 : out < -.7 ? -1 : 1; P = [-uy * s * sg, ux * s * sg]; }
    const D = (A + B) * f * k, [E, H] = ik(S, [S[0] + ux * D, S[1] + uy * D], A * k, B * k, ...P); S0[0] = S[0] - (E[0] - S[0]) / dist(E, S) * 38, S0[1] = S[1] - (E[1] - S[1]) / dist(E, S) * 38; return { P: [S0, S, E, H, ext(E, H, dist(r[3], r[4]))], m, H, S, D }; };
  const sword = o => { if (p.SL > 0 && L.wp) part('sword.' + L.wp, o.H[0], o.H[1], p.A, p.SL / 24 * 1.15, 1.15); };
  const drawArm = (o, sw, far) => { if (sw) sword(o); ribbon(c, kit + hand + v + (far ? '2' : ''), RIG.arm[v], o.P, o.m); };
  const leg = (f, sg, far) => { const R = RIG.leg[v], r = R.p, m = side ? 1 : -sg, mx = x => (m > 0 ? x : 2 * cx - x) - cx + X, y = q => hy + q - 500, o = side ? sg * 4 : 0, H0 = [mx(r[0][0]) + o, y(r[0][1])], H = [mx(r[1][0]) + o, y(r[1][1])], A = dist(r[1], r[2]), B = dist(r[2], r[3]), F = side ? [X + f[0] * DU - 20, -52 - up + f[1] * DU * 1.1] : [mx(r[3][0]) + (f[0] - sg * 5) * DU, -52 - up + f[1] * DU * 1.1], d = dist(F, H), all = A + B, k = side ? 1 : clamp((d + (all - d) * .12) / all, .3, 1), [N, E] = ik(H, F, A * k, B * k, side ? 1 : sg, side ? -.2 : 0), lift = side && f[1] < -.3 ? clamp((E[0] - N[0]) * -.008, -.15, .8) : 0, Z = dist(r[3], r[4]); ribbon(c, kit + 'leg_' + v + (far ? '2' : ''), R, [H0, H, N, E, [E[0] - Math.sin(lift) * Z, E[1] + Math.cos(lift) * Z]], m); };
  const sw = v === 'f' && p.R[0] < p.L[0] ? -1 : 1, aR = arm(p.R, sw), aL = arm(p.L, -sw), w = L.who + '.', bag = () => { if (!L.bag) return; const [x, y] = side ? T(cx - 38, 396) : T(cx, 398); part('bag.' + (side ? 's' : 'b'), x, y, ang, side ? .8 : .78, .78); };
  if (side) { drawArm(aL, 0, 1); leg(p.fL, -1, 1); if (p.SB) drawArm(aR, 1); leg(p.fR, 1); bag(); } else { drawArm(aL); drawArm(aR, 1); leg(p.fL, -1); leg(p.fR, 1); }
  const [nx, ny] = T(cx, 372), hr = ang * .6 + p.hs * .03; part(kit + 'neck_' + v, ...T(cx, 378), ang * .8 + hr * .2); tors(); if (v === 'b') bag();
  // 頭（頭髮另外擺）
  c.restore(); c.save(); c.translate((nx + p.hx * DU * .6) * Qx, (ny - 6 + p.hy * DU * .45) * Qy); c.rotate(hr); c.scale(Qh, Qh); const tn = w + 'tail_' + v, girl = L.who === 'girl', tr = girl ? (side ? -p.hs * .2 + p.hv * .22 : p.hs * .24) : p.hs * .16 * (side ? 1.4 : 1), tk = girl ? 1 : 1 + p.hv * .12, tp = TAIL[tn], tail = () => tp && part(tn, tp[0], tp[1], tr, 1, tk);
  if (!girl || side) tail(); part(w + (v === 'f' && (p.e !== 'n' || L.shut) ? (p.e === 's' ? 'happy_f' : 'shut_f') : 'head_' + v), 0, 0); if (girl && !side) tail(); c.restore();
  if (side && !p.SB) { c.save(); c.scale(Qx, Qy); drawArm(aR, 1); c.restore(); }
}
// 頭髮的接點（相對脖子）
const TAIL = { 'boy.tail_f': [40.5, -258], 'boy.tail_s': [38, -258], 'boy.tail_b': [-39.5, -258], 'girl.tail_b': [-4.5, -266], 'girl.tail_s': [-64, -262] };
// 先畫在另一張小畫布：殘影、變白、半透明用
const DW = 180, DH = 140, DX = 90, DY = 104; let DTmp = null;
function dollSnap(p, L, k, white, cv0) { const s = cv0 || mk(DW * K, DH * K), c = s.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, s.width, s.height); c.setTransform(K * k, 0, 0, K * k, DX * K, DY * K); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; dollRaw(c, p, L); if (white) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = white; c.fillRect(0, 0, s.width, s.height); } return s; }
// 畫在遊戲座標 (x, y)＝腳底；k 大小倍率；其他和 spr() 一樣；o.f＝殘影（只算一次）
function doll(p, L, x, y, o = {}) {
  const k = (o.k || 1) * DS, z = k * K, fl = (o.flip ? -1 : 1) * (p.fl ? -1 : 1), fx = o.white || (o.a !== undefined && o.a < 1); let l = 0; while (l < 3 && .25 / (1 << l) >= z) l++; dMip = DMip[z < .2 ? 1 : 0][l]; dQ = .5 / (1 << l); dE = .7 / z;
  g.save(); g.translate(x, y); if (o.rot) { g.translate(0, -24 * (o.k || 1)); g.rotate(o.rot); g.translate(0, 24 * (o.k || 1)); } g.scale(fl * (o.sx || 1), o.sy || 1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (!fx) { g.scale(k, k); dollRaw(g, p, L); } else { const w = o.white ? '#fff' : ''; let s; if (o.f) s = o.f.im || (o.f.im = dollSnap(p, L, k, w)); else { if (!DTmp || DTmp.width !== DW * K) DTmp = mk(DW * K, DH * K); s = dollSnap(p, L, k, w, DTmp); } g.globalAlpha = o.a === undefined ? 1 : clamp(o.a, 0, 1); g.drawImage(s, -DX, -DY, DW, DH); }
  g.restore(); g.imageSmoothingEnabled = false;
}
