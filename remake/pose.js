'use strict';
/* 主角的動作（關鍵格）。數字是遊戲格子的點，原點在兩腳中間：v 視角(b背 f正 s側) dx/up/cr/ln 位移・跳・蹲・傾、R/L 右左手、A 劍的角度、SL 劍長(0=沒拿)、SB 劍在身後、fL/fR 腳、hs/hv 頭髮、e 表情、fl 左右翻 */
const POSE = (() => {
const D = { v: 'b', dx: 0, up: 0, cr: 0, ln: 0, hx: 0, hy: 0, R: [12.2, -11], L: [-10.6, -8.5], A: -1.05, SL: 24, SB: 0, fL: [-5, 0], fR: [5, 0], hs: 0, hv: 0, e: 'n', fl: 0 };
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
  down: { ln: 1, cr: 9, hy: 3, R: [14, -14], A: 1.35, SL: 17, L: [-10, -8], fL: [-7, 0], fR: [7, 0] } };
const run = i => { const t = i / 6 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); return { up: Math.abs(c) * 3, ln: s * 1.4, cr: 1, R: [13, -14 + s * 4], A: .55 + s * .25, L: [-10, -13 - s * 5], fL: [-4, Math.min(0, -s * 9)], fR: [4.4, Math.min(0, s * 9)], hs: -s * .7, hv: .7 }; };
const srun = i => { const t = i / 6 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); return { v: 's', up: Math.abs(c) * 3, ln: 5, cr: 1, R: [-9 - s * 3, -14], A: 2.75, L: [7 + s * 5, -17], fL: [s * 10 - 1, Math.min(0, c * 6)], fR: [-s * 10 - 1, Math.min(0, -c * 6)], hs: -1.8, hv: .4 }; };
const spin = [{ v: 'b', cr: 3, R: [17, -21], A: -.1, L: [-14, -21], fL: [-6, 0], fR: [6, 0], hs: -1.8 }, { v: 's', fl: 0, cr: 3, R: [6, -19], A: .55, SL: 15, L: [-6, -19], fL: [-5, 0], fR: [6, 0], hs: -1.8 }, { v: 'f', cr: 3, R: [-17, -21], A: 3.24, L: [14, -21], fL: [-6, 0], fR: [6, 0], hs: -1.8 }, { v: 's', fl: 1, cr: 3, R: [2, -23], A: -.6, SB: 1, SL: 15, L: [-6, -19], fL: [-5, 0], fR: [6, 0], hs: -1.8 }];
const A = {}, F = [], add = (n, L, d = 3, loop = 0) => { A[n] = [F.length, L.length, d, loop]; F.push(...L.map(q => ({ ...D, ...q }))); }, S = T.stand;
add('idle', [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const t = i / 8 * Math.PI * 2, s = Math.sin(t), c = Math.sin(t - .9); return { ...S, cr: .8 + s * .9, hy: c * .5, R: [12.2, -11 - c * .9], A: -1.05 + c * .07, L: [-10.6, -8.5 - c * .8], hs: Math.sin(t - 1.6) * .35 }; }), 7, 1);
add('run', [0, 1, 2, 3, 4, 5].map(run), 3, 1); add('srun', [0, 1, 2, 3, 4, 5].map(srun), 3, 1);
add('s1', [mix(S, T.w1, .6), T.w1, T.w1, T.m1, T.e1, { ...T.e1, hs: .8 }, mix(T.e1, S, .5)], 2);
add('s2', [T.e1, mix(T.e1, T.m2, .5), T.m2, T.e2, { ...T.e2, hs: -.6 }, mix(T.e2, S, .5)], 2);
add('up', [mix(S, T.crouch, .6), T.crouch], 3); add('air', [T.air, { ...T.air, hv: 1.7, hs: .5 }], 4, 1); add('fall', [T.fall, { ...T.fall, hs: .5 }], 4, 1); add('land', [T.crouch, mix(T.crouch, S, .5)], 4);
add('raise', [mix(T.air, T.up3, .5), T.up3, { ...T.up3, hs: .6 }], 3); add('chop', [T.m3, T.e3, { ...T.e3, hv: .2 }, T.e3, mix(T.e3, S, .5)], 2);
add('spin', [...spin], 2, 1); add('guard', [mix(S, T.guard, .6), T.guard], 3); add('block', [T.guard2, mix(T.guard2, T.guard, .6), T.guard], 4);
add('hurt', [T.hurt, { ...T.hurt, hs: .6 }, T.hurt2, mix(T.hurt2, S, .5)], 6); add('dodge', [mix(S, T.dodge, .6), T.dodge, { ...T.dodge, hs: .4 }, mix(T.dodge, S, .5)], 4);
add('cast', [mix(S, T.cast, .5), T.cast, { ...T.cast, hs: .8, hv: 2 }, { ...T.cast, hs: -.8, hv: 1.8 }], 4, 2); add('iai', [mix(S, T.iai, .6), T.iai, { ...T.iai, hs: .4 }], 4); add('iaiE', [T.iaiE, { ...T.iaiE, hs: .8 }, { ...T.iaiE, hs: .2 }], 5);
add('down', [mix(S, T.down, .5), T.down], 6);
const wf = { v: 'f', cr: .5, L: [10.4, -8], fL: [-5, 0], fR: [5, 0] }; add('win', [{ v: 's', fl: 1, cr: 1, R: [4, -16], A: -.6 }, { ...wf, R: [-14, -22], A: 3.1 }, { ...wf, R: [-14, -24], A: 1.4 }, { ...wf, R: [-14, -26], A: -.2 }, { ...wf, R: [-14, -28], A: -1.7 }, { ...wf, cr: 3, R: [-19, -26], A: -1.9, e: 's' }, { ...wf, cr: -1, up: 3, R: [-22, -37], A: -1.85, e: 's', hv: 1.2 }, { ...wf, R: [-22, -35], A: -1.85, e: 's' }, { ...wf, cr: 1, R: [-22, -34], A: -1.83, e: 's', hs: .4 }], 4);
// 走路（地圖）：正面・背面・側面；站著時手自然垂下
const wk = v => i => { const t = i / 8 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t), sd = v === 's'; return sd ? { v, up: Math.abs(c) * .8, ln: .3, R: [1 - s * 8, -6 - Math.abs(s) * 2], L: [1 + s * 8, -6 - Math.abs(s) * 2], fL: [s * 6.5, Math.min(0, c * 3.4)], fR: [-s * 6.5, Math.min(0, -c * 3.4)], hs: -.3 - s * .3, hv: .2, SL: 0 } : { v, up: Math.abs(c) * .8, ln: s * .5, R: [11.4 - Math.max(0, -s) * 3, -5 + s * 6], L: [-11.4 + Math.max(0, s) * 3, -5 - s * 6], fL: [-4.4, Math.min(0, -s * 4.6)], fR: [4.4, Math.min(0, s * 4.6)], hs: s * .5, SL: 0 }; };
for (const v of 'fbs') { add('w' + v, [0, 1, 2, 3, 4, 5, 6, 7].map(wk(v)), 4, 1); add('n' + v, [0, 1, 2, 3].map(i => { const s = Math.sin(i / 4 * Math.PI * 2); return { v, cr: .25 + s * .25, R: v === 's' ? [1, -4] : [11.6, -4], L: v === 's' ? [0, -4] : [-11.6, -4], fL: v === 's' ? [-1, 0] : [-5, 0], fR: v === 's' ? [1, 0] : [5, 0], hs: s * .25, SL: 0 }; }), 26, 1); }
// t 幀時的姿勢：關鍵格之間補間，動作才會順
const at = (n, t) => { const [s, c, d, l] = A[n], f = t / d, i = Math.floor(f), k = f - i, id = j => s + (l === 1 ? j % c : l === 2 && j >= c ? c - 2 + (j % 2) : Math.min(j, c - 1)), a = F[id(i)], b = F[id(i + 1)]; return a === b || a.v !== b.v || a.fl !== b.fl ? a : mix(a, b, k); };
return { A, F, at }; })();
