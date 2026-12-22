// 把很多格拼成一張 PNG
const zlib = require('zlib');
const crcT = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc = b => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function png(w, h, rgba) { // 調色盤 PNG（顏色少，檔案小）
  const map = new Map(), idx = new Uint8Array(w * h), pal = []; let over = false;
  for (let i = 0; i < w * h; i++) { const k = rgba[i * 4 + 3] ? (rgba[i * 4] << 16 | rgba[i * 4 + 1] << 8 | rgba[i * 4 + 2]) : -1; let j = map.get(k); if (j === undefined) { j = pal.length; if (j > 255) { over = true; break; } map.set(k, j); pal.push(k); } idx[i] = j; }
  const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), L = Buffer.alloc(4), C = Buffer.alloc(4); L.writeUInt32BE(d.length); C.writeUInt32BE(crc(b)); return Buffer.concat([L, b, C]); };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = over ? 6 : 3; const bpp = over ? 4 : 1, src = over ? rgba : idx, raw = Buffer.alloc((w * bpp + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(src.buffer, src.byteOffset + y * w * bpp, w * bpp).copy(raw, y * (w * bpp + 1) + 1);
  const parts = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', hd)];
  if (!over) { const P = Buffer.alloc(pal.length * 3), A = Buffer.alloc(pal.length, 255); pal.forEach((k, i) => { if (k < 0) A[i] = 0; else { P[i * 3] = k >> 16; P[i * 3 + 1] = k >> 8 & 255; P[i * 3 + 2] = k & 255; } }); parts.push(ch('PLTE', P), ch('tRNS', A)); }
  parts.push(ch('IDAT', zlib.deflateSync(raw, { level: 9 })), ch('IEND', Buffer.alloc(0))); return Buffer.concat(parts);
}
function grid(cells, w, h, cols) { const rows = Math.ceil(cells.length / cols), W = w * cols, H = h * rows, o = new Uint8Array(W * H * 4); cells.forEach((c, n) => { const X = n % cols * w, Y = (n / cols | 0) * h; for (let y = 0; y < h; y++) o.set(c.subarray(y * w * 4, (y + 1) * w * 4), ((Y + y) * W + X) * 4); }); return { W, H, o }; }
module.exports = { png, grid };
