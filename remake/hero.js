// 戰鬥主角：2D 骨架（背面・側面・正面）＋關鍵格補間。格子 96×88，腳底原點 (48,78)
const { Pix } = require('./paint'); const CW = 96, CH = 88, OX = 48, OY = 78;
const LN = '#1f1a30', hr = ['#2c1e2c', '#4a3038', '#6c4844', '#96705c'], nv = ['#26326c', '#34468c', '#5270c0'], sk = ['#e0a07c', '#ffd9b0'], or = ['#b85424', '#e87838', '#ffa860'], gy = ['#3c405c', '#565c78', '#747c9c'], bt = ['#3e261e', '#5a3828', '#7c5038'], st = ['#7c88ac', '#c4d0e4', '#ffffff'], gd = ['#c88a2c', '#f8d060'];
const D = { v: 'b', dx: 0, up: 0, cr: 0, ln: 0, hx: 0, hy: 0, R: [12, -15], L: [-11, -14], A: -1.05, SL: 24, SB: 0, fL: [-5, 0], fR: [5, 0], hs: 0, hv: 0, e: 'n', fl: 0 };
function rig(q) {
  const p = { ...D, ...q }, P = new Pix(CW, CH), o = { line: LN }, x = OX + p.dx, y = OY - p.up, hip = y - 10 + p.cr, top = y - 24.5 + p.cr * 1.05, side = p.v === 's', front = p.v === 'f', sx = x + p.ln, w = side ? 5.6 : 7;
  const hand = h => [x + h[0], y + h[1]], R = hand(p.R), Lh = hand(p.L);
  const sword = () => { const [hx, hy] = R, c = Math.cos(p.A), s = Math.sin(p.A), L = p.SL; P.cap(hx - c * 3, hy - s * 3, hx, hy, 1.1, 1.1, bt, o); P.poly([[hx + c * 3 - s * 2, hy + s * 3 + c * 2], [hx + c * L - s * 1.7, hy + s * L + c * 1.7], [hx + c * (L + 4), hy + s * (L + 4)], [hx + c * L + s * 1.7, hy + s * L - c * 1.7], [hx + c * 3 + s * 2, hy + s * 3 - c * 2]], st, o); P.cap(hx + c * 2.6 - s * 4, hy + s * 2.6 + c * 4, hx + c * 2.6 + s * 4, hy + s * 2.6 - c * 4, 1.1, 1.1, gd, o); };
  const armR = () => { P.cap(sx + (side ? 1 : front ? -6.5 : 6.5), top + 4, R[0], R[1], 3, 2.6, nv, o); sword(); P.ell(R[0], R[1], 2.6, 2.6, sk, o); }, armL = () => { P.cap(sx + (side ? -1 : front ? 6.5 : -6.5), top + 4, Lh[0], Lh[1], 3, 2.6, nv, o); P.ell(Lh[0], Lh[1], 2.5, 2.5, sk, o); };
  const leg = (f, s) => { const fx = x + f[0], fy = y + f[1]; P.cap(x + s * (side ? 1.4 : 3.6), hip, fx, fy - 5, 3.2, 2.8, gy, o); P.ell(fx + (side ? 1.2 : 0), fy - 2.2, side ? 4.6 : 4, 2.9, bt, o); };
  const pack = () => { if (side) { P.poly([[sx - 11, top + 2], [sx - 4, top + 1], [sx - 4, hip + 1], [sx - 11, hip]], or, o); P.fill((X, Y) => X > sx - 11 && X < sx - 4 && Y > top + 1 && Y < top + 6 ? 1 : null, [or[1], or[2]], { clip: 1 }); } else { P.poly([[sx - 5.4, top + 2], [sx + 5.4, top + 2], [x + p.ln * .4 + 5.8, hip - 1], [x + p.ln * .4 - 5.8, hip - 1]], or, o); P.poly([[sx - 5.4, top + 2], [sx + 5.4, top + 2], [sx + 4.6, top + 6.6], [sx - 4.6, top + 6.6]], ['#e87838', '#ffa860'], o); P.fill((X, Y) => Math.abs(X - sx) < 1.1 && Y > top + 5.5 && Y < top + 8 ? 0 : null, ['#f8d060']); } };
  if (side) { armL(); leg(p.fL, -1); leg(p.fR, 1); } else { leg(p.fL, -1); leg(p.fR, 1); }
  if (side) pack(); if (p.SB) armR(); if (!side && !front && p.LB) armL();
  P.poly([[sx - w, top], [sx + w, top], [x + p.ln * .3 + w + 1.4, hip + 1.6], [x + p.ln * .3 - w - 1.4, hip + 1.6]], nv, o); P.fill((X, Y) => Y > hip && Y < hip + 1.5 && Math.abs(X - x - p.ln * .3) < w + 1.2 ? 0 : null, ['#e0b040']);
  if (front) { P.poly([[sx - 4, top], [sx + 4, top], [sx, top + 7]], ['#c8cce4', '#ffffff']); P.poly([[sx - 1.6, top + 1], [sx + 1.6, top + 1], [sx + 2, top + 7], [sx, top + 9], [sx - 2, top + 7]], ['#b02c3c', '#e84848']); P.set(sx + 3, top + 9, '#f8d060'); P.set(sx + 3, top + 12, '#f8d060'); }
  if (side) { P.poly([[sx + 2, top], [sx + 6, top], [sx + 5, top + 6]], ['#ffffff']); P.poly([[sx + 4, top + 1], [sx + 6.4, top + 1], [sx + 6, top + 7]], ['#b02c3c', '#e84848']); }
  if (!side && !front) pack(); if (!side && !p.LB) armL(); if (!p.SB) armR();
  // 頭
  const hx = x + p.ln * 1.6 + p.hx, hy = top - 11.8 + p.hy, S = p.hs * 3, U = p.hv * -5, tuft = L => { for (const [a, b, c, d, e, f] of L) P.poly([[hx + a, hy + b], [hx + c + S, hy + d + U], [hx + e, hy + f]], hr, { ...o, b: .2 }); };
  if (!side) for (const s of [-1, 1]) P.ell(hx + s * 12.4, hy + 5, 2.2, 2.8, sk, o);
  const spikes = [[-7, -8, -14, -10, -10, -2], [8, -8, 14.4, -9, 11, -2], [-2, -11, -4.6, -17, 3, -12], [2, -11, 7.6, -15.4, 7, -9], [-11, 0, -15.4, 3.4, -10.6, 6], [11, 0, 15.6, 3, 10.6, 6]];
  if (side) tuft([[-7, -8, -16, -10, -10, -2], [-10, -2, -17, 1, -10, 5], [-9, 3, -15, 9, -6, 10], [-2, -11, -8, -17, 3, -12], [3, -11, 5, -16.4, 8, -9]]); else tuft(spikes);
  P.ell(hx, hy, 12.8, 12.4, hr, o); const hl = () => { P.poly([[hx - 6, hy - 8], [hx - 1, hy - 9.6], [hx + 1, hy - 7.4], [hx - 4, hy - 5.4], [hx - 8, hy - 2.6]], [hr[3]]); };
  if (front || side) { const f = side ? 5 : 0, fw = side ? 8 : 10.6; P.ell(hx + f, hy + 4.4, fw, 7.8, sk, { cut: [-.75], where: (X, Y) => ((X - hx) / 12.4) ** 2 + ((Y - hy) / 12.4) ** 2 < 1 });
    const bang = side ? [[-3, -3, 1.4, 6, 4, -3], [2, -4, 7, 4.4, 9, -4], [7, -5, 11.4, 2.4, 11.6, -4]] : [[-11, -4, -9.4, 5.4, -5, -3], [-7, -5, -4.4, 4, 0, -4], [-1, -5, 1.6, 3.4, 5, -4], [4, -5, 8.6, 5, 11, -4]]; P.fill((X, Y) => { const u = (X - hx) / 12.4, v = (Y - hy) / 12; return u * u + v * v < 1 && Y < hy - 1.6 ? -(u * .6 + v * .8) + .1 : null; }, hr); for (const [a, b, c, d, e, g] of bang) P.poly([[hx + a, hy + b], [hx + c + S * .4, hy + d + U * .3], [hx + e, hy + g]], [hr[1], hr[2]], {});
    if (side) { P.poly([[hx - 5, hy - 2], [hx - 1, hy - 2], [hx - 2, hy + 9], [hx - 7, hy + 9]], [hr[1], hr[2]], {}); P.ell(hx - 1, hy + 4.6, 1.8, 2.4, sk, {}); }
    const eye = ex => { if (p.e === 'c') P.fill((X, Y) => Math.abs(X - ex) < 2.1 && Math.abs(Y - hy - 5) < .8 ? 0 : null, [LN]); else if (p.e === 's') P.map(ex - 2, hy + 3, ['.OO.', 'O..O'], { O: LN }); else { P.fill((X, Y) => Math.abs(X - ex) < 1.5 && Y > hy + 2 && Y < hy + 7.6 ? (Y > hy + 5.4 ? 1 : -1) : null, [LN, '#5a78c8'], { cut: [0] }); P.set(ex - 1.2, hy + 2.6, '#ffffff'); } };
    if (side) eye(hx + 8); else { eye(hx - 5); eye(hx + 5); if (p.e === 's') { P.map(hx - 2, hy + 8, ['OrrO', '.OO.'], { O: '#8c3440', r: '#e87078' }); for (const s of [-1, 1]) P.ell(hx + s * 8, hy + 7.4, 1.6, 1, ['#f8a890']); } else P.map(hx - 1, hy + 9, ['mm'], { m: '#c87860' }); } hl(); }
  else { for (const [a, w2] of [[-8, 3], [-3, 3.4], [2.5, 3.4], [7.6, 3]]) P.poly([[hx + a - w2, hy + 7], [hx + a + w2, hy + 7], [hx + a + .5 + S * .5, hy + 14.6 + U * .5]], [hr[0], hr[1]], { b: -.1 }); for (const [a, b, c, d] of [[-9, 0, -7, 8], [-3.5, 1, -3, 9.4], [3, 2, 3.4, 10], [8.6, -1, 7.6, 8]]) P.cap(hx + a, hy + b, hx + c, hy + d, .45, .6, [hr[0]]); hl(); }
  P.outline(LN); if (p.fl) { const Q = new Pix(CW, CH); for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) Q.c[j * CW + i] = P.c[j * CW + (CW - 1 - i)]; return Q; } return P;
}
const mix = (a, b, t) => { const o = {}, A = { ...D, ...a }, B = { ...D, ...b }; for (const k in B) o[k] = Array.isArray(B[k]) ? B[k].map((v, i) => A[k][i] + (v - A[k][i]) * t) : typeof B[k] === 'number' && !['SB', 'LB', 'fl'].includes(k) ? (A[k] || 0) + (B[k] - (A[k] || 0)) * t : t < .5 ? A[k] : B[k]; return o; };
const T = { stand: { ln: 1, cr: .6, fL: [-5, 0], fR: [5.4, -.6] },
  // 斬 1：右上 → 左下
  w1: { ln: -3, cr: 3, R: [16, -31], A: -.75, L: [-9, -19], fL: [-6, 0], fR: [6, 0], hs: .6 }, m1: { ln: 3, cr: 2.4, R: [10, -31], A: -1.9, SB: 1, L: [-12, -16], fL: [-6, 0], fR: [5, -3], hs: -1 }, e1: { ln: -5, cr: 4, R: [-13, -15], A: -3.53, SB: 1, L: [-13, -21], fL: [-7, 0], fR: [6, 0], hs: -1.4 },
  // 斬 2：左下 → 右上
  m2: { ln: 1, cr: 2, R: [-2, -28], A: -2.1, SB: 1, L: [-13, -18], fL: [-5, -2], fR: [6, 0], hs: .8 }, e2: { ln: 5, cr: 2, R: [18, -26], A: -.35, L: [-13, -11], fL: [-7, 0], fR: [7, 0], hs: 1.5 },
  // 劈：雙手舉高 → 砸下
  up3: { ln: 0, cr: -1, R: [5, -48], L: [-2, -46], A: -1.3, fL: [-5, -7], fR: [5, -5], hs: 0, hv: 1 }, m3: { ln: 3, cr: 1, R: [13, -30], L: [3, -28], A: -.5, fL: [-4, -4], fR: [5, -2], hv: 1.6 }, e3: { ln: 4, cr: 7, hy: 1, R: [14, -11], L: [5, -12], A: .85, fL: [-8, 0], fR: [8, 0], hv: -.6 },
  crouch: { ln: 0, cr: 6, hy: 1, R: [14, -10], A: .2, L: [-12, -9], fL: [-6, 0], fR: [6, 0], hv: -.6 }, air: { ln: 0, cr: -1, R: [15, -26], A: -.2, L: [-14, -27], fL: [-4, -6], fR: [5, -3], hv: 1.3 }, fall: { cr: 0, R: [15, -31], A: -.9, L: [-15, -31], fL: [-6, -2], fR: [6, -5], hv: 1.8 },
  guard: { ln: -1, cr: 3.4, R: [17, -20], A: -1.8, SL: 22, L: [-6, -22], fL: [-7, 0], fR: [7, 0] }, guard2: { ln: -2, cr: 5, dx: 0, R: [16, -19], A: -1.95, SL: 22, L: [-5, -21], fL: [-8, 0], fR: [8, 0], hs: .8, hv: .4 },
  hurt: { ln: -6, cr: 0, hy: 2, R: [17, -27], A: .35, L: [-18, -28], fL: [-4, -5], fR: [7, -2], hs: 1.6, hv: .8 }, hurt2: { ln: -3, cr: 4, hy: 2, R: [16, -14], A: .7, L: [-14, -16], fL: [-7, 0], fR: [6, 0], hs: -.8 },
  dodge: { ln: -7, dx: -5, cr: 4, R: [12, -16], A: .1, L: [-17, -20], fL: [-9, 0], fR: [6, -4], hs: 1.6 },
  cast: { cr: -.6, R: [13, -42], A: -1.5, L: [-14, -26], fL: [-7, 0], fR: [7, 0], hv: 1.6 }, iai: { ln: 4, cr: 6, hy: 1, R: [-12, -13], A: -3.38, SB: 1, L: [-9, -12], fL: [-9, 0], fR: [8, 0], hs: -1 }, iaiE: { ln: -4, cr: 5, R: [19, -20], A: -.12, L: [-14, -15], fL: [-9, 0], fR: [9, 0], hs: 1.8 },
  down: { ln: 1, cr: 9, hy: 3, R: [14, -14], A: 1.35, SL: 12, L: [-10, -8], fL: [-7, 0], fR: [7, 0] } };
const run = i => { const t = i / 6 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); return { up: Math.abs(c) * 3, ln: s * 1.4, cr: 1, R: [13, -15 + s * 5], A: .55 + s * .25, L: [-12, -16 - s * 6], fL: [-4, Math.min(0, -s * 9)], fR: [4.4, Math.min(0, s * 9)], hs: -s * .7, hv: .7 }; };
const srun = i => { const t = i / 6 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); return { v: 's', up: Math.abs(c) * 3, ln: 5, cr: 1, R: [-9 - s * 3, -14], A: 2.75, L: [7 + s * 5, -17], fL: [s * 10 - 1, Math.min(0, c * 6)], fR: [-s * 10 - 1, Math.min(0, -c * 6)], hs: -1.8, hv: .4 }; };
const spin = [{ v: 'b', cr: 3, R: [17, -21], A: -.1, L: [-14, -21], fL: [-6, 0], fR: [6, 0], hs: -1.8 }, { v: 's', fl: 0, cr: 3, R: [6, -19], A: .55, SL: 15, L: [-6, -19], fL: [-5, 0], fR: [6, 0], hs: -1.8 }, { v: 'f', cr: 3, R: [-17, -21], A: 3.24, L: [14, -21], fL: [-6, 0], fR: [6, 0], hs: -1.8 }, { v: 's', fl: 1, cr: 3, R: [2, -23], A: -.6, SB: 1, SL: 15, L: [-6, -19], fL: [-5, 0], fR: [6, 0], hs: -1.8 }];
const A = {}, F = []; const add = (n, L, d = 3, loop = 0) => { A[n] = [F.length, L.length, d, loop]; F.push(...L); }, S = T.stand;
add('idle', [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const t = i / 8 * Math.PI * 2, s = Math.sin(t), c = Math.sin(t - .9); return { ...S, cr: .8 + s * .9, hy: c * .5, R: [12.2, -15 - c * .9], A: -1.05 + c * .07, L: [-11, -14 - c * .8], hs: Math.sin(t - 1.6) * .35 }; }), 7, 1);
add('run', [0, 1, 2, 3, 4, 5].map(run), 3, 1); add('srun', [0, 1, 2, 3, 4, 5].map(srun), 3, 1);
add('s1', [mix(S, T.w1, .6), T.w1, T.w1, T.m1, T.e1, { ...T.e1, hs: .8 }, mix(T.e1, S, .5)], 2);
add('s2', [T.e1, mix(T.e1, T.m2, .5), T.m2, T.e2, { ...T.e2, hs: -.6 }, mix(T.e2, S, .5)], 2);
add('up', [mix(S, T.crouch, .6), T.crouch], 3); add('air', [T.air, { ...T.air, hv: 1.7, hs: .5 }], 4, 1); add('fall', [T.fall, { ...T.fall, hs: .5 }], 4, 1); add('land', [T.crouch, mix(T.crouch, S, .5)], 4);
add('raise', [mix(T.air, T.up3, .5), T.up3, { ...T.up3, hs: .6 }], 3); add('chop', [T.m3, T.e3, { ...T.e3, hv: .2 }, T.e3, mix(T.e3, S, .5)], 2);
add('spin', [...spin], 2, 1); add('guard', [mix(S, T.guard, .6), T.guard], 3); add('block', [T.guard2, mix(T.guard2, T.guard, .6), T.guard], 4);
add('hurt', [T.hurt, { ...T.hurt, hs: .6 }, T.hurt2, mix(T.hurt2, S, .5)], 6); add('dodge', [mix(S, T.dodge, .6), T.dodge, { ...T.dodge, hs: .4 }, mix(T.dodge, S, .5)], 4);
add('cast', [mix(S, T.cast, .5), T.cast, { ...T.cast, hs: .8, hv: 2 }, { ...T.cast, hs: -.8, hv: 1.8 }], 4, 2); add('iai', [mix(S, T.iai, .6), T.iai, { ...T.iai, hs: .4 }], 4); add('iaiE', [T.iaiE, { ...T.iaiE, hs: .8 }, { ...T.iaiE, hs: .2 }], 5);
add('down', [mix(S, T.down, .5), T.down], 6);
const wf = { v: 'f', cr: .5, L: [11, -13], fL: [-5, 0], fR: [5, 0] }; add('win', [{ v: 's', fl: 1, cr: 1, R: [4, -16], A: -.6 }, { ...wf, R: [-14, -22], A: 3.1 }, { ...wf, R: [-14, -24], A: 1.4 }, { ...wf, R: [-14, -26], A: -.2 }, { ...wf, R: [-14, -28], A: -1.7 }, { ...wf, cr: 3, R: [-14, -24], A: -1.9, e: 's' }, { ...wf, cr: -1, up: 3, R: [-13, -43], A: -1.62, e: 's', hv: 1.2 }, { ...wf, R: [-13, -41], A: -1.62, e: 's' }, { ...wf, cr: 1, R: [-13, -40], A: -1.6, e: 's', hs: .4 }], 4);
module.exports = { frames: () => F.map(rig), A, CW, CH, OX, OY };
