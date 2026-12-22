const { V, Model } = require('./render');
const S = Math.sin, C = Math.cos, PI = Math.PI;
const MAT = {
  skin: { ramp: ['#b86a50', '#df9672', '#f6c59c', '#ffdfba'], line: '#5a2a2e', bias: .08 },
  hair: { ramp: ['#2e1a22', '#4a2a2a', '#6e4030', '#96603c', '#c08a50'], line: '#1e1018' },
  navy: { ramp: ['#161a3e', '#212c62', '#304488', '#4a68b0', '#7296d2'], line: '#0e1028' },
  gold: { ramp: ['#8a5420', '#c88a2c', '#f0bc48', '#ffe690'], line: '#4a2a14' },
  pants: { ramp: ['#2a2838', '#403e54', '#5c5c74', '#7c7e96'], line: '#181622' },
  boot: { ramp: ['#3e2018', '#623420', '#8c5230', '#b47844'], line: '#22100e' },
  white: { ramp: ['#8a8eb4', '#c0c4de', '#eceef8', '#ffffff'], line: '#3a3a58', bias: .06 },
  red: { ramp: ['#6a1428', '#a4222e', '#dc3c34', '#fc6e4c'], line: '#380a1a' },
  pack: { ramp: ['#7a2e1a', '#b04e22', '#e07830', '#f8a452'], line: '#3e140e' },
  steel: { ramp: ['#56607e', '#8894b4', '#c2cee2', '#f6faff'], line: '#262c44' },
  eye: { ramp: ['#241830'], line: '#241830', flat: 1 }, eyeHi: { ramp: ['#ffffff'], line: '#ffffff', flat: 1 }, iris: { ramp: ['#3a62b8'], line: '#241830', flat: 1 },
  blush: { ramp: ['#f49a80'], line: '#5a2a2e', flat: 1 }, mouth: { ramp: ['#a04a40'], line: '#5a2a2e', flat: 1 },
  // 怪物
  dew: { ramp: ['#1e5a78', '#2c88a0', '#48b8bc', '#80e0cc', '#d8fff0'], line: '#12304a', gloss: .965 },
  dewIn: { ramp: ['#e8fff8'], line: '#12304a', flat: 1 },
  leaf: { ramp: ['#1e5232', '#34803a', '#62b044', '#a8dc5c'], line: '#10301e' },
  petal: { ramp: ['#b0487a', '#e47aa0', '#ffb0c4', '#ffdce4'], line: '#5a1e44' },
  fox: { ramp: ['#7a2818', '#b8461e', '#ea742a', '#ffa648', '#ffd07a'], line: '#3e100e' },
  cream: { ramp: ['#b08468', '#e0ba94', '#fae6c4', '#fffaea'], line: '#5a3428' },
  sock: { ramp: ['#241420', '#3c222c', '#58343a'], line: '#160a14' },
  fire: { ramp: ['#f0501e', '#ff8c24', '#ffc83c', '#fff4a0'], line: '#a82414', bias: -.16 },
  rock: { ramp: ['#363850', '#535a74', '#7a8498', '#a6b0b8', '#d2dad4'], line: '#1c1c30' },
  rockD: { ramp: ['#2a2a40', '#403f5a', '#5c5e78', '#80849a'], line: '#161626' },
  moss: { ramp: ['#24482a', '#3c7034', '#68a03e', '#a4cc54'], line: '#142a1c' },
  core: { ramp: ['#46dcea'], line: '#0c4a6a', flat: 1 },
  bug: { ramp: ['#2c1c44', '#48306a', '#6c4c92', '#9a78b8'], line: '#180e2a' },
  amber: { ramp: ['#ffd84a'], line: '#5a2a14', flat: 1 }, dark: { ramp: ['#1a1224'], line: '#1a1224', flat: 1 }, ember: { ramp: ['#ff5a2a'], line: '#1a1224', flat: 1 },
  // 場景
  trunk: { ramp: ['#3a2430', '#5c3a38', '#845844', '#ac7e58'], line: '#22141e' },
  tree: { ramp: ['#174038', '#22604a', '#368450', '#5caa50', '#98cc58'], line: '#0e2a2c' },
  treeB: { ramp: ['#7a2e44', '#b04a50', '#e07a5c', '#f8ac6c', '#ffdc94'], line: '#481a34' },
};
// 兩段骨頭：從 a 到 b，中間往 pole 方向彎
function joint(a, b, L, pole) { const d = V.sub(b, a), l = V.len(d), m = V.mul(V.add(a, b), .5), h = Math.sqrt(Math.max(0, (L / 2) ** 2 - (l / 2) ** 2)); return V.add(m, V.mul(V.norm(pole), h)); }

/* ---------- 主角 ----------
   P：root 位移、lean 前傾、twist 轉身、crouch 蹲、footL/footR、handL/handR、head [rx,ry,rz]、sword 'back'|{dir:[..]}、wind 圍巾、blink */
function hero(P = {}) {
  const M = new Model(), p = { root: [0, 0, 0], lean: 0, twist: 0, roll: 0, crouch: 0, footL: [3.1, 0, 0], footR: [-3.1, 0, 0], toeL: 0, toeR: 0, handL: [7.6, 11.6, 1], handR: [-7.6, 11.6, 1], head: [0, 0, 0], sword: 'back', wind: 0, wave: 0, blink: 0, ...P };
  M.push(p.root);
  const hipY = 10.4 - p.crouch;
  // 腿、靴子
  for (const [sx, f, toe] of [[1, p.footL, p.toeL], [-1, p.footR, p.toeR]]) { const hip = [sx * 2.7, hipY, 0], an = [f[0], f[1] + 2.4, f[2] - .3], kn = joint(hip, an, 9.2, [sx * .15, 0, 1]);
    M.cap(hip, kn, 2.75, 2.45, 'pants', { g: 'leg' + sx }); M.cap(kn, an, 2.4, 2.1, 'pants', { g: 'leg' + sx });
    M.cap(V.lerp(kn, an, .52), an, 2.65, 2.4, 'boot'); M.push([f[0], f[1], f[2]], [toe, 0, 0]); M.ell([0, 1.7, 1.1], [2.35, 1.75, 3.5], 'boot'); M.pop();
  }
  // 上半身
  M.push([0, hipY, 0], [p.lean, p.twist, p.roll]);
  M.cap([0, 1.2, 0], [0, 7.6, 0], 4.9, 4.2, 'navy', { g: 'tor', sm: 2 });
  M.ell([0, -.2, 0], [5.6, 2.9, 4.8], 'navy', { g: 'tor', sm: 2, paint: l => l[1] < -1.5 ? 'gold' : null });
  M.box([0, 1.5, 0], [4.55, .55, 4.35], .7, 'boot', { paint: l => l[2] > 3 && Math.abs(l[0]) < 1.3 ? 'gold' : null });
  M.ell([1.7, 4.6, 4.2], [.6, .6, .6], 'gold'); M.ell([1.6, 7, 3.9], [.6, .6, .6], 'gold');
  // 領子、紅圍巾
  M.ell([0, 9, .3], [4.5, 1.9, 4.2], 'red', { paint: null });
  M.ell([-1.4, 7.6, 4.1], [1.8, 1.5, 1.2], 'red');
  const wv = i => S(p.wave - i * .95) * (.5 + i * .28);
  let a = [-1.4, 9, -4]; for (let i = 1; i <= 5; i++) { const b = [-1.4 - i * .55 + wv(i) * .8, 9 - i * (1.9 - p.wind * 1.75) + wv(i) * p.wind * .8, -4.6 - i * (.5 + p.wind * 1.9)]; M.cap(a, b, 1.5 + i * .12, 1.6 + i * .12, 'red', { g: 'sc', sm: 1 }); a = b; }
  // 背包
  if (!p.nopack) { M.box([0, 4.4, -5.6], [2.7, 2.7, 1.1], 1.1, 'pack'); M.box([0, 6.6, -5.9], [2.9, .9, 1.2], .9, 'pack', { paint: l => l[1] < -1.0 ? 'boot' : null }); M.ell([0, 5.1, -7.9], [.8, .8, .5], 'gold');
    for (const s of [1, -1]) M.cap([s * 2.8, 8.4, 2.6], [s * 3.2, 3.6, 3.4], .65, .65, 'boot'); }
  // 頭
  M.push([0, 10.6, .2], p.head);
  const face = l => { const ax = Math.abs(l[0]); if (l[2] < 2.6) return null; if (p.blink) { if (ax > 2 && ax < 4.8 && l[1] < -.9 && l[1] > -1.9) return 'eye'; }
    else { if (ax > 2.35 && ax < 5.1 && l[1] < .9 && l[1] > -3) { if (l[1] > -.35 && l[0] * 1 < (l[0] > 0 ? 3.4 : -3.4) && l[1] < .5) return 'eyeHi'; return l[1] < -1.9 ? 'iris' : 'eye'; } }
    if (ax > 5.2 && ax < 7.2 && l[1] < -3 && l[1] > -4.2) return 'blush'; if (ax < .9 && l[1] < -4.3 && l[1] > -5.2) return 'mouth'; return null; };
  M.ell([0, 7.4, .4], [8.6, 7.7, 7.9], 'skin', { paint: face, noself: 1 });
  for (const s of [1, -1]) M.ell([s * 8.3, 6, -.6], [1.3, 1.8, 1.3], 'skin');
  // 頭髮：後腦殼＋瀏海＋翹毛
  M.ell([0, 9.6, -2.6], [9.3, 8.1, 8.2], 'hair', { g: 'h', sm: 1.2, noself: 1 });
  M.ell([0, 5.2, -5], [8, 5.8, 4.8], 'hair', { g: 'h', sm: 1.2, noself: 1 });
  const sp = (A, B, r, r2 = .35) => M.cap(A, B, r, r2, 'hair', { g: 'h', sm: 1.2, noself: 1 });
  sp([-3, 14.4, 5.2], [-7.4, 8.2, 7.4], 3); sp([.2, 14.6, 6], [-3.4, 9.2, 9], 2.9); sp([2.4, 14.4, 5.8], [1.2, 9.3, 9], 2.7); sp([4.4, 14, 5], [6.4, 8.6, 7.4], 2.9);
  sp([-7.4, 11, 1.4], [-8.9, 6.2, 2.6], 2); sp([7.4, 11, 1.4], [8.9, 6.2, 2.6], 2);
  sp([-1, 15, -2], [-3.6, 20.4, -2.4], 3.2); sp([2.4, 15, -2], [5.4, 19.4, -1.4], 3); sp([-5, 14, -3], [-9.8, 16.8, -3.8], 3); sp([6.4, 12, -3], [11, 14, -4.2], 2.9); sp([0, 12, -8], [1.4, 8.6, -13.4], 3.4);
  sp([-6, 9, -5], [-11, 7, -7], 2.8); sp([6, 9, -5], [11, 6.6, -7], 2.8); sp([-3, 3, -7], [-4.6, -.6, -9], 2.8); sp([3, 3, -7], [4.6, -.6, -9], 2.8); sp([0, 3, -8], [0, -1, -9.4], 2.8);
  M.pop();
  // 手臂
  const hands = {}; for (const [s, H] of [[1, p.handL], [-1, p.handR]]) { const sh = [s * 4.9, 7.6, 0], hd = V.sub(H, [0, 10.4, 0]), el = joint(sh, hd, 9.6, [s * .5, -.35, -1]);
    M.ell([s * 4.9, 7.9, 0], [2.5, 2.1, 2.5], 'navy', { paint: l => l[1] > .9 ? 'gold' : null }); M.cap(sh, el, 2.2, 2.1, 'navy', { g: 'a' + s }); M.cap(el, V.lerp(el, hd, .72), 2.1, 2.2, 'navy', { g: 'a' + s });
    M.cap(V.lerp(el, hd, .72), V.lerp(el, hd, .84), 2.35, 2.35, 'gold'); M.ell(hd, [2.15, 2.15, 2.15], 'skin'); hands[s] = hd; }
  // 劍
  const sword = (o, d, up) => { const D = V.norm(d), X = V.norm(V.cross(D, up || [0, 0, 1])), at = (t, x = 0) => V.add(o, V.add(V.mul(D, t), V.mul(X, x)));
    M.cap(at(-2.6), at(1.4), .85, .85, 'boot'); M.ell(at(-3.2), [1.15, 1.15, 1.15], 'gold'); M.cap(at(2, -3.1), at(2, 3.1), .9, .9, 'gold');
    for (const x of [-.55, .55]) M.cap(at(3, x), at(18.5, x), 1.05, .95, 'steel', { g: 'bl', sm: .8 }); M.cap(at(18), at(21.5), 1.3, .2, 'steel', { g: 'bl', sm: .8 }); };
  if (p.sword === 'back') { sword([-6.6, 12.4, -7.6], [.62, -.78, 0], [0, 0, 1]); }
  else if (p.sword) sword(hands[-1], p.sword, p.swordUp);
  M.pop(); M.pop(); return M;
}
const HERO = {
  idle: t => ({ root: [0, 0, 0], crouch: S(t) * .35 + .35, handL: [7.4, 11.4 + S(t) * .3, .8], handR: [-7.4, 11.4 + S(t) * .3, .8], head: [S(t) * .02, 0, 0], wave: t, wind: .12 }),
  walk: t => { const f = ph => [S(ph) * 5, Math.max(0, C(ph)) * 2.6]; const a = f(t), b = f(t + PI), bob = Math.abs(S(t)) * .9; return { crouch: bob, lean: .05, twist: -S(t) * .12, footL: [2.9, a[1], a[0]], footR: [-2.9, b[1], b[0]], toeL: -C(t) * (a[0] < 0 ? .5 : -.2), toeR: -C(t + PI) * (b[0] < 0 ? .5 : -.2), handL: [7.1, 11.6 + Math.abs(S(t)) * .8, -S(t) * 4.6], handR: [-7.1, 11.6 + Math.abs(S(t)) * .8, S(t) * 4.6], head: [0, S(t) * .06, S(t) * .03], wave: t * 1, wind: .42 }; },
  run: t => { const f = ph => [S(ph) * 7.6, Math.max(0, C(ph)) * 4.6 + (S(ph) < -.4 ? 2.2 : 0)]; const a = f(t), b = f(t + PI), hop = Math.abs(C(t)) * 1.8; return { root: [0, hop, 0], crouch: 1.2, lean: .26, twist: -S(t) * .22, footL: [2.6, a[1], a[0]], footR: [-2.6, b[1], b[0]], toeL: a[0] < 0 ? .8 : -.2, toeR: b[0] < 0 ? .8 : -.2, handL: [6.6, 13.4 + S(-t) * 1.6, 1 - S(t) * 6.4], handR: [-6.6, 13.4 + S(t) * 1.6, 1 + S(t) * 6.4], head: [-.16, S(t) * .08, 0], wave: t * 1, wind: .92 }; },
};
/* ---------- 戰鬥姿勢（關鍵格） ---------- */
const BP = {
  stand: { lean: .1, twist: .5, crouch: 1.6, footL: [4.4, 0, 3.4], footR: [-4.2, 0, -3], handL: [6.4, 14, 5], handR: [-7.6, 12.4, 4], sword: [-.35, .8, .62], head: [0, -.4, 0], wind: .4, nopack: 0 },
  wind1: { lean: .05, twist: -.7, crouch: 2.6, footL: [4.4, 0, 4], footR: [-4.4, 0, -4], handL: [6, 14, 6], handR: [-9, 18, -4], sword: [-.5, .7, -.7], head: [0, .5, 0], wind: .6 },
  cut1: { lean: .28, twist: .9, crouch: 3, footL: [3.4, 0, -4], footR: [-4.4, 0, 6.6], handL: [7, 12, -4], handR: [1, 14, 9.4], sword: [.95, -.1, .5], head: [0, -.6, 0], wind: 1 },
  end1: { lean: .3, twist: 1.3, crouch: 3.2, footL: [3.4, 0, -4], footR: [-4.4, 0, 6.6], handL: [7, 12, -5], handR: [5, 11.6, 7.4], sword: [.8, -.4, -.5], head: [0, -.9, 0], wind: .8 },
  wind2: { lean: .1, twist: 1.3, crouch: 2.6, footL: [3.8, 0, 2], footR: [-4.4, 0, -2], handL: [7, 12, 4], handR: [5.4, 13, 6], sword: [.9, .3, -.3], head: [0, -.8, 0], wind: .5 },
  cut2: { lean: .24, twist: -.5, crouch: 3, footL: [3.8, 0, 6.4], footR: [-4.4, 0, -4.4], handL: [7, 13, 0], handR: [-7, 15, 8.6], sword: [-.8, .25, .7], head: [0, .3, 0], wind: 1 },
  end2: { lean: .2, twist: -.9, crouch: 3, footL: [3.8, 0, 6.4], footR: [-4.4, 0, -4.4], handL: [7, 13, 2], handR: [-9.6, 16, 1], sword: [-.8, .5, -.6], head: [0, .6, 0], wind: .8 },
  wind3: { lean: -.18, twist: -.2, crouch: 4, footL: [4.6, 0, 4], footR: [-4.8, 0, -4], handL: [-1.4, 24, 1], handR: [-4.6, 25, 0], sword: [0, .55, -1], head: [-.1, .15, 0], wind: .5 },
  cut3: { lean: .5, twist: 0, crouch: 4.6, footL: [4.6, 0, -4], footR: [-4.8, 0, 6.6], handL: [1.4, 12, 9.6], handR: [-1.6, 11.4, 10], sword: [0, -.25, 1], head: [-.3, 0, 0], wind: 1 },
  guard: { lean: -.05, twist: .3, crouch: 3.4, footL: [4.6, 0, 3.6], footR: [-4.8, 0, -3.6], handL: [2, 19, 9], handR: [-8.4, 15, 7], sword: [-.12, .97, .2], head: [.08, -.2, 0], wind: .5 },
  hurt: { lean: -.42, twist: .2, crouch: 2.4, footL: [4.6, 0, 5], footR: [-4.8, 0, -2], handL: [10, 16, 3], handR: [-10.6, 15, 2], sword: [-.8, -.2, .5], head: [-.35, 0, .12], wind: .2, blink: 1 },
  dodge: { lean: .3, twist: .2, roll: -.4, crouch: 5, footL: [6.6, 0, 1], footR: [-3, 0, -2], handL: [8, 12, 2], handR: [-9, 12, -2], sword: [-.6, -.1, -.8], head: [-.1, 0, .2], wind: 1 },
  down: { lean: .5, crouch: 6, footL: [4.4, 0, 4], footR: [-4.4, 0, -5], handL: [5, 9, 7], handR: [-5, 14, 8], sword: [0, -1, .1], head: [.4, 0, 0], wind: .05, blink: 1 },
  win: { lean: -.06, twist: .2, crouch: .4, footL: [3.8, 0, 0], footR: [-3.8, 0, 0], handL: [7.4, 11.6, 1], handR: [-5.6, 25, 2], sword: [.1, 1, .1], head: [-.12, 0, 0], wind: .5 },
};
const mix = (a, b, t) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; o[k] = x === undefined ? y : y === undefined ? x : Array.isArray(x) ? V.lerp(x, y, t) : typeof x === 'number' ? (k === 'blink' || k === 'nopack' ? (t < .5 ? x : y) : x + (y - x) * t) : x; } return o; };

/* ---------- 怪物 ----------  a: 動作 idle|atk|hurt、t:0..1 */
const ease = (t, a, b) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const eyes = (l, x0, x1, y0, y1, zmin, mat = 'dark', hi = 'eyeHi') => { const ax = Math.abs(l[0]); if (l[2] > zmin && ax > x0 && ax < x1 && l[1] > y0 && l[1] < y1) return l[1] > y1 - (y1 - y0) * .38 && (l[0] > 0 ? ax < (x0 + x1) / 2 : ax > (x0 + x1) / 2) ? hi : mat; return null; };
const MON = {
  // 露珠芽：一顆露水，頭上頂著花苞
  dew(a, t) { const M = new Model(); let sq = S(t * 2 * PI) * .07, z = 0, y = 0, hurt = 0; if (a === 'atk') { const w = ease(t, 0, .4) - ease(t, .4, .55), h = ease(t, .4, .6) - ease(t, .8, 1); sq = -w * .28 + h * .2; y = h * 7; z = h * 6; } if (a === 'hurt') { hurt = 1; sq = -.24 + t * .16; }
    const sx = 1 - sq * .6, sy = 1 + sq; M.push([0, y, z]);
    M.ell([0, 8.6 * sy, 0], [12.6 * sx, 8.8 * sy, 11.4 * sx], 'dew', { g: 'b', sm: 5, paint: l => { const e = hurt ? (() => { const ax = Math.abs(l[0]); return l[2] > 4 && ax > 2.6 && ax < 6.6 && Math.abs(l[1] - 1 - (ax - 4.6) * .0) < .75 ? 'dark' : null; })() : eyes([l[0] / sx, l[1] / sy, l[2]], 3, 5.7, -1.8, 3, 4); if (e) return e; if (l[2] > 5 && Math.abs(l[0]) < 1.4 && l[1] / sy < -2.2 && l[1] / sy > -3.9) return 'mouth'; if (l[2] > 5 && Math.abs(l[0]) > 6 && Math.abs(l[0]) < 8.4 && l[1] < -1.6 && l[1] > -3.2) return 'petal'; return null; } });
    M.cap([0, 12 * sy, 0], [0, 20 * sy, 0], 6 * sx, 1.6, 'dew', { g: 'b', sm: 5 }); M.ell([0, 2.4, 0], [13.6 * sx, 2.6, 12.4 * sx], 'dew', { g: 'b', sm: 5 });
    const sway = S(t * 2 * PI + 1) * .14 + (a === 'atk' ? -.2 : 0); M.push([0, 19.6 * sy, 0], [sway, 0, sway]); M.cap([0, -1, 0], [0, 3.4, 0], .95, .8, 'leaf');
    for (const s of [1, -1]) M.ell([s * 4.6, 2.6, .4], [4.8, 1.2, 2.5], 'leaf', { rot: [.3, 0, s * .5] });
    for (let i = 0; i < 5; i++) { const an = i / 5 * 2 * PI; M.ell([C(an) * 2.3, 6.2, S(an) * 2.3], [2.5, 3.1, 2.5], 'petal'); } M.ell([0, 8.2, 0], [1.9, 1.9, 1.9], 'gold'); M.pop();
    M.pop(); return M; },
  // 焰尾狐
  fox(a, t) { const M = new Model(), br = S(t * 2 * PI); let cr = br * .3 + .3, z = 0, y = 0, pit = 0, hd = 0, hurt = a === 'hurt'; if (a === 'atk') { const w = ease(t, 0, .4) - ease(t, .42, .55), h = ease(t, .42, .6) - ease(t, .82, 1); cr = w * 3.4; z = -w * 4 + h * 11; y = h * 6; pit = -w * .1 - h * .22; hd = w * .3; } if (hurt) { z = -3; pit = -.16; hd = -.3; }
    M.push([0, y, z], [pit, 0, 0]);
    for (const [x, zz, ph] of [[3.4, 7.4, 0], [-3.4, 7.4, 1], [3.6, -6.4, 1], [-3.6, -6.4, 0]]) { const fz = zz + (y > 2 ? (zz > 0 ? 4 : -4) : 0); M.cap([x, 10 - cr, zz], [x * 1.05, 4.4, fz * .98], 2.7, 1.9, 'fox', { g: 'bd', sm: 2 }); M.cap([x * 1.05, 4.8, fz * .98], [x * 1.08, 1.5, fz], 1.95, 1.75, 'sock'); M.ell([x * 1.08, 1.3, fz + .9], [2, 1.4, 2.6], 'sock'); }
    M.cap([0, 11.6 - cr, 6], [0, 11 - cr, -6], 5.4, 5.2, 'fox', { g: 'bd', sm: 2 }); M.ell([0, 10.8 - cr, 9.6], [4.6, 5, 3.6], 'cream', { bump: 1.6, bf: .7 });
    M.push([0, 18.4 - cr, 10.4], [hd, S(t * 2 * PI) * .06, 0]);
    M.ell([0, 0, 0], [7.4, 6.2, 6.2], 'fox', { g: 'hd', sm: 1.5, paint: l => { const ax = Math.abs(l[0]); if (hurt) { if (l[2] > 2 && ax > 2.6 && ax < 5.4 && Math.abs(l[1] - .6) < .6) return 'dark'; } else { const e = eyes(l, 2.7, 4.9, -1, 2.5, 2.2); if (e) return e; } if (l[1] < -1.2 && l[2] > 0 && ax < 6.4) return 'cream'; if (l[1] > 2.4 && ax < 1.4 && l[2] > 2) return 'cream'; return null; } });
    M.cap([0, -1.8, 4], [0, -2, 8], 2.9, 1.7, 'cream', { g: 'mz' }); M.ell([0, -1, 9.5], [1.2, 1, .9], 'dark');
    for (const s of [1, -1]) { M.cap([s * 4.3, 3.6, -.6], [s * 6.6, 11, -1.4], 2.9, .5, 'fox'); M.cap([s * 4.4, 4.4, 1], [s * 6.2, 9, .3], 1.6, .3, 'sock'); M.cap([s * 5.4, -1.6, 1], [s * 9.2, -3, 0], 2.4, .3, 'cream'); }
    M.pop();
    // 尾巴＝火
    let p0 = [0, 13 - cr, -9]; for (let i = 1; i <= 6; i++) { const q = [S(t * 2 * PI - i * .8) * i * .55, 13 - cr + i * i * .52 + i * 1.2, -9 - i * 2.4 + i * i * .16], r = [2, 3.3, 4.3, 4.6, 3.8, 2.4, .5]; M.cap(p0, q, r[i - 1], r[i], i < 2 ? 'fox' : 'fire', { g: i < 2 ? 'bd' : 'tl', sm: 2, bump: i > 2 ? 1.6 : 0, bf: .45, noself: 1 }); p0 = q; }
    for (let i = 0; i < 3; i++) { const u = (t + i / 3) % 1; M.ell([S(i * 9 + t * 6) * 4, 27 - cr + u * 14, -17 + i * 2], [1.5 * (1 - u) + .3, 1.9 * (1 - u) + .3, 1.5 * (1 - u) + .3], 'fire', { noself: 1, nosh: 1 }); }
    M.pop(); return M; },
  // 岩角蟲
  beetle(a, t) { const M = new Model(), br = S(t * 2 * PI); let z = 0, y = br * .35, pit = 0; if (a === 'atk') { const w = ease(t, 0, .42) - ease(t, .44, .56), h = ease(t, .44, .6) - ease(t, .8, 1); z = -w * 5 + h * 11; pit = w * .22 - h * .32; } if (a === 'hurt') { z = -3; pit = -.2; }
    M.push([0, y, z], [pit, 0, 0]);
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const zz = 6 - i * 6.6, st = a === 'idle' ? 0 : S(t * 20 + i * 2 + s) * 1.4; const k = [s * 13.4, 8.4, zz * 1.15 + st]; M.cap([s * 7, 6.4, zz], k, 1.9, 1.6, 'bug'); M.cap(k, [s * 15.6, .8 - y, zz * 1.35 + st], 1.6, .7, 'bug'); }
    M.ell([0, 6.4, 0], [9.6, 4.6, 12], 'bug');
    M.ell([0, 9.4, -2], [12, 9.6, 12.6], 'rock', { g: 'sh', sm: 2, bump: 2.4, bf: .24, paint: l => Math.abs(l[0]) < .55 && l[1] > 0 ? 'rockD' : (l[1] > 6.4 + S(l[0] * .8) * 1.2 + C(l[2] * .7)) ? 'moss' : null });
    for (const [x, yy, zz, r] of [[-6, 15, -4, 3.4], [6.4, 14.6, 0, 3], [2, 18, -7, 3.2], [-7.4, 11, 5, 2.8], [7.6, 11, -8, 3]]) M.ell([x, yy, zz], [r, r * .9, r], 'rock', { g: 'sh', sm: 2, bump: 1.4, bf: .4 });
    M.push([2, 20.4, -7]); M.cap([0, 0, 0], [0, 2.4, 0], .5, .5, 'leaf'); M.ell([1.5, 2.8, 0], [1.9, .8, 1.2], 'leaf', { rot: [0, 0, .4] }); M.ell([-1.4, 2.6, 0], [1.8, .8, 1.2], 'leaf', { rot: [0, 0, -.4] }); M.pop();
    M.push([0, 7, 11.6], [a === 'atk' ? -.1 : br * .05, 0, 0]); M.ell([0, 0, 0], [6.4, 5, 4.8], 'bug', { paint: l => { const ax = Math.abs(l[0]); if (a === 'hurt') return l[2] > 1 && ax > 2.6 && ax < 5.2 && Math.abs(l[1]) < .6 ? 'amber' : null; return l[2] > .6 && ax > 2.6 && ax < 5.2 && l[1] > -1.4 && l[1] < 1.5 ? (ax > 3.3 && ax < 4.5 && Math.abs(l[1]) < .9 ? 'dark' : 'amber') : null; } });
    M.cap([0, 3, 2], [0, 7.6, 7.6], 2.6, 2, 'rockD', { g: 'hn', sm: 1.5 }); M.cap([0, 7.6, 7.6], [0, 14.6, 9.4], 2, .4, 'rock', { g: 'hn', sm: 1.5 }); for (const s of [1, -1]) M.cap([s * 2.6, -2.6, 3.6], [s * 1.2, -3.8, 7], 1.2, .4, 'rockD'); M.pop();
    M.pop(); return M; },
  // 苔心巨像
  golem(a, t) { const M = new Model(), br = S(t * 2 * PI); let lean = 0, tw = 0, dz = 0, R = [-17, 9 + br * .6, 5], L = [17, 9 - br * .6, 5], y = br * .4; if (a === 'atk') { const w = ease(t, 0, .42) - ease(t, .46, .58), h = ease(t, .46, .6) - ease(t, .84, 1); lean = -w * .24 + h * .36; R = V.lerp(V.lerp(R, [-14, 42, -4], w), [-7, 5, 21], h); L = V.lerp(V.lerp(L, [14, 42, -4], w), [7, 5, 21], h); dz = h * 4; } if (a === 'hurt') { lean = -.24; tw = .16; dz = -3; }
    M.push([0, 0, dz]); for (const s of [1, -1]) { M.box([s * 7, 4.4, 0], [3.2, 3.4, 3.6], 1.5, 'rockD', { bump: 1.2, bf: .3 }); M.box([s * 7.2, 1.8, 1], [3.8, 1, 4.6], 1.2, 'rock', { bump: 1, bf: .3 }); }
    M.push([0, 10 + y, 0], [lean, tw, 0]);
    M.box([0, 2, 0], [6, 3, 4.6], 2, 'rockD', { bump: 1.4, bf: .3 });
    M.box([0, 13.4, 0], [10.6, 6.8, 6.4], 3.2, 'rock', { bump: 2.8, bf: .2, paint: l => { const d = Math.hypot(l[0], l[1] + .5); if (l[2] > 4 && d < 3.5) return d < 1.5 ? 'eyeHi' : 'core'; if (l[2] > 4 && d < 4.9) return 'rockD'; return l[1] > 5.4 + S(l[0] * .7) * 1.6 + C(l[2] * .6) * 1.2 ? 'moss' : null; } });
    M.ell([0, 25.6, 5], [6.8, 6, 6], 'rock', { bump: 1.6, bf: .3, paint: l => { const ax = Math.abs(l[0]); if (l[2] > 1.4 && l[1] > -2 && l[1] < 1 && ax < 5.4) return a !== 'hurt' && ax > 1.6 && ax < 3.9 && l[1] > -1.5 && l[1] < .6 ? 'core' : 'dark'; return l[1] > 2.6 + S(l[0]) * .8 ? 'moss' : null; } });
    M.cap([-3, 29, 1], [-3.6, 34, 0], 1, .7, 'trunk'); M.cap([-3.5, 32.4, .4], [-6, 35, .6], .7, .4, 'trunk'); M.ell([-3.6, 35.4, 0], [3, 2.2, 2.6], 'leaf', { bump: 1.4, bf: .7 }); M.ell([-7, 35.6, .8], [1.9, 1.5, 1.7], 'leaf');
    for (const [s, H] of [[1, L], [-1, R]]) { const sh = [s * 14, 18, 0], h = V.sub(H, [0, 10, 0]), el = joint(sh, h, 22, [s, -.2, -.6]); M.ell(sh, [5.6, 5.2, 5.6], 'rock', { bump: 2, bf: .28, paint: l => l[1] > 2.6 + S(l[0] * 1.1) ? 'moss' : null }); M.cap(sh, el, 3, 2.7, 'rockD', { bump: .8, bf: .4 }); M.cap(el, h, 3.4, 4.4, 'rock', { bump: 1.6, bf: .3 }); M.box(h, [3.4, 3.2, 3.6], 1.8, 'rock', { bump: 1.6, bf: .3 }); }
    M.pop(); M.pop(); return M; },
};
/* ---------- 場景物件 ---------- */
const PROP = {
  tree(v) { const M = new Model(), m = v === 1 ? 'treeB' : 'tree'; M.cap([0, 0, 0], [0, 20, 0], 4.2, 2.9, 'trunk', { g: 't', bump: 1, bf: .5 }); for (const [x, z] of [[4, 2], [-4.4, 1], [1, 4]]) M.cap([0, 3, 0], [x, .3, z], 2.4, 1, 'trunk', { g: 't', sm: 2 });
    for (const [x, y, z, r] of [[0, 31, 0, 13], [-10, 26, 2, 8.6], [10, 27, 1, 9], [3, 24, 8, 8], [-5, 39, 0, 8.4], [6, 38, -1, 8]]) M.ell([x, y, z], [r, r * .84, r], m, { bump: 5, bf: .34, g: 'f', sm: 1.5 }); return M; },
  bush() { const M = new Model(); for (const [x, z, r] of [[0, 0, 6.4], [-6, 1, 4.8], [6, .6, 5]]) M.ell([x, r * .7, z], [r, r * .84, r], 'tree', { bump: 3, bf: .45, g: 'f', sm: 1 }); for (const [x, y, z] of [[-3, 7, 5], [3, 9, 4], [6, 5, 5], [-7, 5, 5]]) M.ell([x, y, z], [1.2, 1.2, 1.2], 'petal'); return M; },
  rock() { const M = new Model(); M.ell([0, 4, 0], [8.4, 6.6, 6.4], 'rock', { bump: 4, bf: .22, g: 'r', sm: 2, paint: l => l[1] > 3.2 + S(l[0]) * .8 ? 'moss' : null }); M.ell([6.4, 2.2, 2.4], [4.4, 3.4, 3.8], 'rock', { bump: 2, bf: .3, g: 'r', sm: 2 }); return M; },
  sign() { const M = new Model(); M.cap([0, 0, 0], [0, 10, 0], 1.3, 1.3, 'trunk'); M.box([0, 11, 1], [7, 3.4, .6], .7, 'trunk', { paint: l => (Math.abs(l[1] - 1.3) < .5 && Math.abs(l[0]) < 5) || (Math.abs(l[1] + 1.2) < .5 && Math.abs(l[0]) < 3.6) ? 'dark' : null }); return M; },
};
module.exports = { MAT, hero, HERO, BP, mix, MON, PROP };
