// 平面像素繪圖：圖形＋明暗色階（左上光）＋每塊自己的描邊。沒有立體模型，也不用外部圖。
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.c = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = c; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.c[y * this.w + x] : null; }
  // 填一個形狀。f(x,y) → null 或亮度 -1..1；ramp 由暗到亮；cut 是分界
  fill(f, ramp, o = {}) { const m = new Uint8Array(this.w * this.h), cut = o.cut || (ramp.length === 4 ? [-.55, -.1, .55] : ramp.length === 3 ? [-.3, .45] : ramp.length === 2 ? [-.2] : []); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { if (o.clip && !this.c[y * this.w + x]) continue; let v = f(x + .5, y + .5); if (v === null) continue; v += o.b || 0; let i = 0; while (i < cut.length && v > cut[i]) i++; m[y * this.w + x] = i + 1; }
    if (o.line) for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { if (m[y * this.w + x]) continue; for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < this.w && Y < this.h && m[Y * this.w + X] && (!o.inner || this.c[y * this.w + x])) { this.c[y * this.w + x] = o.line; break; } } }
    for (let i = 0; i < m.length; i++) if (m[i]) this.c[i] = ramp[m[i] - 1]; return this; }
  ell(cx, cy, rx, ry, ramp, o = {}) { const a = o.rot || 0, C = Math.cos(a), S = Math.sin(a); return this.fill((x, y) => { const dx = x - cx, dy = y - cy, u = (dx * C + dy * S) / rx, v = (-dx * S + dy * C) / ry; if (u * u + v * v > 1) return null; if (o.where && !o.where(x, y)) return null; return -(dx / rx * .62 + dy / ry * .8); }, ramp, o); }
  poly(p, ramp, o = {}) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1; return this.fill((x, y) => { let s = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) s = !s; return s ? -((x - cx) / rx * .6 + (y - cy) / ry * .6) : null; }, ramp, o); }
  cap(x0, y0, x1, y1, r0, r1, ramp, o = {}) { const bx = x1 - x0, by = y1 - y0, L = bx * bx + by * by || 1; return this.fill((x, y) => { const t = Math.max(0, Math.min(1, ((x - x0) * bx + (y - y0) * by) / L)), dx = x - x0 - bx * t, dy = y - y0 - by * t, r = r0 + (r1 - r0) * t; return Math.hypot(dx, dy) <= r ? -(dx * .62 + dy * .8) / r : null; }, ramp, o); }
  map(x, y, rows, pal) { rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.' && c !== ' ') { if (!pal[c]) throw new Error('色 ' + c); this.set(x + i, y + j, pal[c]); } })); return this; }
  outline(c) { const o = this.c.slice(); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!o[y * this.w + x]) for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < this.w && Y < this.h && o[Y * this.w + X]) { this.c[y * this.w + x] = c; break; } } return this; }
  put(p, x, y, flip) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const c = p.c[j * p.w + (flip ? p.w - 1 - i : i)]; if (c) this.set(x + i, y + j, c); } return this; }
  rgba() { const o = new Uint8Array(this.w * this.h * 4); this.c.forEach((c, i) => { if (c) { const q = hex(c); o[i * 4] = q[0]; o[i * 4 + 1] = q[1]; o[i * 4 + 2] = q[2]; o[i * 4 + 3] = 255; } }); return o; }
}
module.exports = { Pix, hex };
