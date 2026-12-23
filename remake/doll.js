'use strict';
/* 紙娃娃：out/doll.png 的部件照 pose.js 的動作拼起來（兩段式骨架）。長度單位＝原圖像素，1 遊戲點 = 14.3 */
const DU = 14.3, DS = .07, DImg = []; const loadDoll = () => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const c = mk(i.width >> 1, i.height >> 1), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); DImg.push(i, c); ok(); }; i.onerror = no; i.src = 'out/doll.png'; });
const look = q => ({ who: q && q.who || 'boy', kit: q && q.eq && q.eq.armor ? 'leather' : 'uni', wp: q && q.eq ? q.eq.sword ? 'iron' : q.eq.wood ? 'wood' : null : null, bag: 1 });
function dollRaw(c, p, L, small) {
  const im = DImg[small ? 1 : 0], q = small ? .5 : 1, v = p.v, side = v === 's', X = p.dx * DU, up = p.up * DU, ang = clamp(Math.atan2(p.ln * DU, 178), -.52, .52), hy = -302 - up + p.cr * DU * .85;
  const part = (n, x, y, r = 0, sx = 1, sy = 1) => { const d = DOLL[n]; if (!d) return; c.save(); c.translate(x, y); if (r) c.rotate(r); if (sx !== 1 || sy !== 1) c.scale(sx, sy); c.drawImage(im, d[0] * q, d[1] * q, d[2] * q, d[3] * q, -d[4], -d[5], d[2] * 2, d[3] * 2); c.restore(); };
  const ca = Math.cos(ang), sa = Math.sin(ang), T = (x, y) => [X + x * ca - y * sa, hy + x * sa + y * ca], len = n => Math.hypot(DOLL[n][6], DOLL[n][7]), kit = L.kit + '.';
  // 一節骨頭：從 a 指到 b；m = 左右翻的那一邊
  const bone = (n, a, b, m, k = 1) => { const d = DOLL[n], w = (b[0] - a[0]) * m, h = b[1] - a[1]; c.save(); c.translate(a[0], a[1]); if (m < 0) c.scale(-1, 1); const r = Math.atan2(h, w) - Math.atan2(d[7], d[6]); c.rotate(r); if (k !== 1) c.scale(1, k); c.drawImage(im, d[0] * q, d[1] * q, d[2] * q, d[3] * q, -d[4], -d[5], d[2] * 2, d[3] * 2); c.restore(); };
  const ik = (a, t, A, B, px, py) => { let dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy) || 1; const mx = (A + B) * .995, mn = Math.abs(A - B) + 4; if (d > mx || d < mn) { const k = clamp(d, mn, mx) / d; dx *= k; dy *= k; d *= k; } const u = (A * A - B * B + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A * A - u * u)), ex = a[0] + dx / d * u, ey = a[1] + dy / d * u, nx = -dy / d * h, ny = dx / d * h, s = nx * px + ny * py >= 0 ? 1 : -1; return [[ex + nx * s, ey + ny * s], [a[0] + dx, a[1] + dy]]; };
  // 手：舊的手位置（點）→ 方向＋伸展程度
  const arm = (h, sg, back) => { const S = side ? T(sg * 6 - 8, -150) : T(sg * 54, -150), rx = h[0] - ((side ? sg : sg * 6.5) + p.ln), ry = h[1] + 20.5 - p.cr * 1.05, d = Math.hypot(rx, ry) || .01, A = len('base.armU_' + v), B = len('base.armL_' + v), R = (A + B) * (1 - Math.exp(-d / 6)), [E, H] = ik(S, [S[0] + rx / d * R, S[1] + ry / d * R], A, B, ...(side ? [-1, .4] : ry / d > .1 ? [sg, sg * rx > 0 ? -rx * sg / (ry + .01) : 0] : [sg * .3, 1])), m = side ? 1 : -sg; return { S, E, H, m }; };
  const drawArm = (o, sw) => { bone(kit + 'armU_' + v, o.S, o.E, o.m); if (sw && p.SL > 0 && L.wp) { const k = p.SL / 24 * 1.12; part('sword.' + L.wp, o.H[0], o.H[1], p.A, k, 1.12); } bone(kit + 'armL_' + v, o.E, o.H, o.m); };
  const leg = (f, sg) => { const U = len('base.legU_' + v), Lw = len('base.legL_' + v), H = side ? [X + sg * 5, hy + 19] : [X + sg * 34.5, hy + 19], F = [X + f[0] * DU - (side ? 10 : sg * 29), -61 - up + f[1] * DU * 1.1]; if (side) F[0] = X + f[0] * DU - 20; const d = Math.hypot(F[0] - H[0], F[1] - H[1]), all = U + Lw, k = side ? 1 : clamp((d + (all - d) * .22) / all, .35, 1), [K, E] = ik(H, F, U * k, Lw * k, side ? 1 : sg, side ? -.2 : 0), m = side ? 1 : -sg, lift = side && f[1] < -.5 ? clamp((E[0] - K[0]) * -.006, 0, .7) : 0; part(kit + 'foot_' + v, E[0], E[1], lift, m); bone(kit + 'legL_' + v, K, E, m, k); bone(kit + 'legU_' + v, H, K, m, k); };
  const aR = arm(p.R, 1), aL = arm(p.L, -1), w = L.who + '.', bag = () => { if (!L.bag) return; const [bx, by] = side ? T(-40, -160) : T(0, -158); part('bag.' + (side ? 's' : 'b'), bx, by, ang, side ? .8 : .78, .78); };
  if (side) { drawArm(aL); leg(p.fL, -1); if (p.SB) drawArm(aR, 1); leg(p.fR, 1); } else { if (p.SB) drawArm(aR, 1); if (p.LB) drawArm(aL); leg(p.fL, -1); leg(p.fR, 1); }
  part(kit + 'pelvis_' + v, X, hy, 0); if (side) bag(); const [nx, ny] = T(0, -178), hr = ang * .55 + p.hs * .035; part(w + 'neck_' + v, ...T(0, -176), ang * .8); part(kit + 'torso_' + v, X, hy, ang); if (v === 'b') bag();
  if (!side && !p.LB) drawArm(aL); if (!side && !p.SB) drawArm(aR, 1);
  // 頭（頭髮另外擺）
  c.save(); c.translate(nx + p.hx * DU * .6, ny + p.hy * DU * .45); c.rotate(hr); if (L.hd) c.scale(L.hd, L.hd); const tn = w + 'tail_' + v, tl = DOLL[tn], girl = L.who === 'girl', tr = girl ? (side ? -p.hs * .2 + p.hv * .22 : p.hs * .24) : p.hs * .16 * (side ? 1.4 : 1), tk = girl ? 1 : 1 + p.hv * .12, tp = TAIL[tn], tail = () => tl && part(tn, tp[0], tp[1], tr, 1, tk);
  if (tl && (girl ? side : true)) tail(); part(w + (v === 'f' && p.e !== 'n' ? 'happy_f' : 'head_' + v), 0, 0); if (tl && girl && !side) tail(); c.restore();
  if (side && !p.SB) drawArm(aR, 1);
}
// 頭髮的接點（相對脖子）
const TAIL = { 'boy.tail_f': [40.5, -258], 'boy.tail_s': [38, -258], 'boy.tail_b': [-39.5, -258], 'girl.tail_b': [-4.5, -266], 'girl.tail_s': [-64, -262] };
let DB2 = null;
// 畫在遊戲座標 (x, y)＝腳底；k 大小倍率；其他和 spr() 一樣
function doll(p, L, x, y, o = {}) {
  const k = (o.k || 1) * DS, fl = (o.flip ? -1 : 1) * (p.fl ? -1 : 1), small = k * K < .26, fx = o.white || o.tint || (o.a !== undefined && o.a < 1); let c = g; g.save(); g.translate(x, y); if (o.rot) { g.translate(0, -24 * (o.k || 1)); g.rotate(o.rot); g.translate(0, 24 * (o.k || 1)); } g.scale(fl * (o.sx || 1), o.sy || 1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (!fx) { g.scale(k, k); dollRaw(g, p, L, small); } else { const w = 180, h = 140, ox = 90, oy = 104; if (!DB2 || DB2.width !== w * K) { DB2 = mk(w * K, h * K); } c = DB2.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w * K, h * K); c.setTransform(K * k, 0, 0, K * k, ox * K, oy * K); c.imageSmoothingEnabled = true; dollRaw(c, p, L, small); if (o.white || o.tint) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = o.white ? '#fff' : '#ff3c3c'; c.fillRect(0, 0, w * K, h * K); c.globalCompositeOperation = 'source-over'; } g.globalAlpha = o.a === undefined ? 1 : clamp(o.a, 0, 1); g.drawImage(DB2, -ox, -oy, w, h); }
  g.restore(); g.imageSmoothingEnabled = false;
}
