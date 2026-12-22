// 小型 3D→像素 烘焙器：用圓角圖元組模型，正交投影到小格子，分色階上色＋描邊。
// 世界座標：y 向上，x 向右，z 朝鏡頭（yaw=0 時角色面向鏡頭）。
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
// 3x3 旋轉矩陣（列向量存成列陣列），依序 Z→X→Y
function rotM(rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const X = [1, 0, 0, 0, cx, -sx, 0, sx, cx], Y = [cy, 0, sy, 0, 1, 0, -sy, 0, cy], Z = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  return mm(Y, mm(X, Z));
}
function mm(a, b) { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; }
const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const mt = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

// 模型：收集圖元，支援巢狀座標
class Model {
  constructor() { this.p = []; this.st = [{ m: I3, t: [0, 0, 0] }]; }
  get top() { return this.st[this.st.length - 1]; }
  push(t, r = [0, 0, 0]) { const T = this.top; this.st.push({ m: mm(T.m, rotM(...r)), t: V.add(T.t, mv(T.m, t)) }); return this; }
  pop() { this.st.pop(); return this; }
  w(v) { const T = this.top; return V.add(T.t, mv(T.m, v)); }
  ell(c, r, mat, o = {}) { const T = this.top, m = o.rot ? mm(T.m, rotM(...o.rot)) : T.m; this.p.push({ k: 0, c: this.w(c), r, inv: mt(m), mat, b: Math.max(...r), ...o }); return this; }
  box(c, h, rd, mat, o = {}) { const T = this.top, m = o.rot ? mm(T.m, rotM(...o.rot)) : T.m; this.p.push({ k: 2, c: this.w(c), h, rd, inv: mt(m), mat, b: Math.hypot(...h) + rd, ...o }); return this; }
  cap(a, b, ra, rb, mat, o = {}) { const A = this.w(a), B = this.w(b); this.p.push({ k: 1, A, B, ba: V.sub(B, A), ra, rb, c: V.mul(V.add(A, B), .5), b: V.len(V.sub(B, A)) / 2 + Math.max(ra, rb), mat, ...o }); return this; }
}
function hash(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function noise3(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - xi), v = f(y - yi), w = f(z - zi); let r = 0;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) r += hash(xi + i, yi + j, zi + k) * (i ? u : 1 - u) * (j ? v : 1 - v) * (k ? w : 1 - w); return r; }
function local(p, q) { const m = p.inv, x = q[0] - p.c[0], y = q[1] - p.c[1], z = q[2] - p.c[2]; return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; }
function dist(p, q) {
  let d;
  if (p.k === 1) { const x = q[0] - p.A[0], y = q[1] - p.A[1], z = q[2] - p.A[2], ba = p.ba; let h = (x * ba[0] + y * ba[1] + z * ba[2]) / (ba[0] * ba[0] + ba[1] * ba[1] + ba[2] * ba[2] || 1); h = h < 0 ? 0 : h > 1 ? 1 : h;
    d = Math.hypot(x - ba[0] * h, y - ba[1] * h, z - ba[2] * h) - (p.ra + (p.rb - p.ra) * h); }
  else { const l = local(p, q);
    if (p.k === 0) { const a = l[0] / p.r[0], b = l[1] / p.r[1], c = l[2] / p.r[2], k0 = Math.hypot(a, b, c), k1 = Math.hypot(a / p.r[0], b / p.r[1], c / p.r[2]); d = k1 > 1e-6 ? k0 * (k0 - 1) / k1 : -Math.min(...p.r); }
    else { const a = Math.abs(l[0]) - p.h[0], b = Math.abs(l[1]) - p.h[1], c = Math.abs(l[2]) - p.h[2]; d = Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - p.rd; } }
  if (p.bump) d += (noise3(q[0] * p.bf + 40, q[1] * p.bf + 40, q[2] * p.bf + 40) - .5) * p.bump;
  return d;
}
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
// mats: { name: { ramp:[暗…亮], line:'#', flat?, bias?, gloss? } }
function render(model, mats, o) {
  const { w, h, s, ox = w / 2, oy = h - 6, yaw = 0, pitch = .42 } = o, L = V.norm(o.light || [-.55, .75, .6]);
  const cam = mm(rotM(pitch, 0, 0), rotM(0, yaw, 0)), P = model.p.map(p => { const q = { ...p, c: mv(cam, p.c) }; if (p.k === 1) { q.A = mv(cam, p.A); q.B = mv(cam, p.B); q.ba = V.sub(q.B, q.A); } else q.inv = mm(p.inv, mt(cam)); q.R = p.b + (p.bump || 0) + (p.sm || 0); return q; });
  const N = w * h, Z = new Float32Array(N).fill(-1e9), M = new Array(N).fill(null), T = new Int8Array(N), G = new Int16Array(N).fill(-1);
  const field = (q, list) => { let d = 1e9, best = null; const sm = {}; for (const p of list) { const e = dist(p, q); if (p.g) { const a = sm[p.g]; if (!a) sm[p.g] = { d: e, p, near: e }; else { const k = p.sm || 1.5, x = Math.max(k - Math.abs(a.d - e), 0) / k; if (e < a.near) { a.near = e; a.p = p; } a.d = Math.min(a.d, e) - x * x * k * .25; } } else if (e < d) { d = e; best = p; } } for (const g in sm) if (sm[g].d < d) { d = sm[g].d; best = sm[g].p; } return [d, best]; };
  const SL = P.filter(p => !p.nosh);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const wx = (x + .5 - ox) / s, wy = (oy - y - .5) / s; let zt = -1e9, zb = 1e9; const list = [];
    for (const p of P) { const dx = wx - p.c[0], dy = wy - p.c[1], r2 = p.R * p.R - dx * dx - dy * dy; if (r2 > 0) { const r = Math.sqrt(r2); list.push(p); if (p.c[2] + r > zt) zt = p.c[2] + r; if (p.c[2] - r < zb) zb = p.c[2] - r; } }
    if (!list.length) continue;
    const q = [wx, wy, zt]; let hit = null;
    for (let i = 0; i < 70; i++) { const [d, b] = field(q, list); if (d < .04) { hit = b; break; } q[2] -= d * .85; if (q[2] < zb) break; }
    if (!hit) continue;
    const i = y * w + x, e = .12, n = V.norm([field([q[0] + e, q[1], q[2]], list)[0] - field([q[0] - e, q[1], q[2]], list)[0], field([q[0], q[1] + e, q[2]], list)[0] - field([q[0], q[1] - e, q[2]], list)[0], field([q[0], q[1], q[2] + e], list)[0] - field([q[0], q[1], q[2] - e], list)[0]]);
    let mat = hit.mat; if (hit.paint) { const l = hit.k === 1 ? (() => { const a = V.sub(q, hit.A), L2 = V.dot(hit.ba, hit.ba) || 1; return [0, V.dot(a, hit.ba) / L2, 0]; })() : local(hit, q); mat = hit.paint(l, q) || mat; }
    const m = mats[mat]; if (!m) throw new Error('mat ' + mat);
    let li = V.dot(n, L) * .5 + .5; 
    if (!m.flat && !hit.noself) { const sp = [q[0] + n[0] * .5, q[1] + n[1] * .5, q[2] + n[2] * .5]; let t = .4; for (let k = 0; k < 14; k++) { const r = [sp[0] + L[0] * t, sp[1] + L[1] * t, sp[2] + L[2] * t]; let d = 1e9; for (const p of SL) { const bd = Math.hypot(r[0] - p.c[0], r[1] - p.c[1], r[2] - p.c[2]) - p.R; if (bd < d) { const e2 = dist(p, r); if (e2 < d) d = e2; } } if (d < .08) { li *= .66; break; } t += Math.max(d, .35); if (t > 26) break; } }
    li += (m.bias || 0); const R = m.ramp.length; let tone = m.flat ? R - 1 : Math.max(0, Math.min(R - 1, Math.floor((li - .22) / .74 * R)));
    if (m.gloss) { const hv = V.norm([L[0], L[1], L[2] + 1]); if (V.dot(n, hv) > m.gloss) tone = R - 1; else if (tone === R - 1) tone = R - 2; }
    Z[i] = q[2]; M[i] = m; T[i] = tone; G[i] = P.indexOf(hit);
  }
  const out = new Uint8Array(N * 4), put = (i, c) => { out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = 255; };
  const nb = [[0, -1], [-1, 0], [1, 0], [0, 1]], gap = o.gap || 2.6;
  // 去掉落單的色點
  const T2 = Int8Array.from(T);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!M[i] || M[i].flat || M[i].gloss) continue; let same = 0, cnt = {}, c = 0; for (const [a, b] of nb) { const j = i + b * w + a; if (M[j] === M[i]) { c++; if (T[j] === T[i]) same++; cnt[T[j]] = (cnt[T[j]] || 0) + 1; } } if (c >= 3 && !same) T2[i] = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x;
    if (M[i]) { let front = null, fd = gap; for (const [a, b] of nb) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (M[j] && Z[j] - Z[i] > fd * (P[G[j]].g && P[G[j]].g === P[G[i]].g ? 2.2 : 1) && G[j] !== G[i]) { fd = Z[j] - Z[i]; front = M[j]; } }
      const m = M[i]; if (front && !m.flat && !m.noline) put(i, fd > gap * 1.8 ? hex(m.line) : hex(m.ramp[0])); else put(i, hex(m.ramp[T2[i]])); }
    else if (o.outline !== false) { let c = null, z = -1e9; for (const [a, b] of nb) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (M[j] && Z[j] > z && !M[j].noout) { z = Z[j]; c = M[j]; } } if (c) put(i, hex(c.line)); } }
  return out;
}
module.exports = { V, Model, render, rotM, mv, mm, hash, noise3 };
