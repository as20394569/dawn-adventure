const { Pix } = require('./paint');
const mir = r => r + [...r].reverse().join('');
// 頭（正面是左半邊，右半邊鏡射）
const HF = ['.....OOO', '...OOhhh', '..OhhhHH', '.OhhHHHH', '.OhhHHhh', 'OhhhHhhh', 'OhhhhhhH', 'Ohhhdhhd', 'Ohdhsdhs', 'OhsssEss', 'OSssiEss', '.OSsiEss', '..OSsssm', '...OOSSS'];
const HB = ['.....OOO', '...OOhhh', '..OhhhHH', '.OhhHHHH', '.OhHHhhh', 'OhhHhhHh', 'OhhhhhhH', 'Ohhhhhhh', 'Ohhhhhhh', 'Ohhhdhhh', 'Odhhdhhd', '.Odhddhd', '..Odddhd', '...OOSSS'];
const HS = ['.....OOOOOO.....', '...OOhhhhhhOO...', '..OhhHHHHhhhhO..', '.OhhHHHHhhhhhhO.', '.OhHHHhhhhhhhhO.', 'OhhHhhhhHhhhhhhO', 'OhhhhhhhhhhhhhhO', 'OhdhhdhhhhhhhhhO', 'OdsdsshhhhhhhhdO', '.OsEssshshhhhdO.', '.OsEissSshhhhdO.', '.OsEissssdhhdO..', '..OssssssSddO...', '...OOSSSSOOO....'];
const BODY = {
  coat: { f: ['...OcwrR', '..OcCwwr', '.OcCOcwr', '.OcCOccc', '.OsSOcgc', '..OOOppP'], b: ['...OcCCC', '..OcKKKK', '.OcOKkKK', '.OcOKkkk', '.OsOKKKK', '..OOOppP'],
    s: ['....OwrcccO.....', '....OrccCcOOO...', '....OccOCCOKKO..', '....OccOCCOKkO..', '....OgcOssOkkO..', '.....OppPPOOO...'] },
  plain: { f: ['...OcwwC', '..OcCccC', '.OcCOccC', '.OcCOccc', '.OsSOggg', '..OOOppP'], b: ['...OcCCC', '..OcCccc', '.OcCOccc', '.OcCOccc', '.OsSOggg', '..OOOppP'],
    s: ['....OwcccCO.....', '....OcccCcO.....', '....OccOCCO.....', '....OccOCCO.....', '....OggOssO.....', '.....OppPPO.....'] },
  dress: { f: ['...OcwwC', '..OcCcwC', '.OcCOaaA', '.OcCOaaA', '.OsSOaaA', '..OOcaaA'], b: ['...OcCCC', '..OcCccc', '.OcCOccc', '.OcCOaaa', '.OsSOccc', '..OOcccC'],
    s: ['....OwcccCO.....', '....OacccCO.....', '....OaaOCCO.....', '....OaaOCCO.....', '....OaaOssO.....', '....OaacOOcO....'], skirt: { f: ['..OccaaA', '..OcCaaA', '..OcCccc', '...OOOOO'], b: ['..OccccC', '..OcCccC', '..OcCccc', '...OOOOO'], s: ['...OaaccccCO....', '...OaacccCCO....', '...OccccccCO....', '....OOOOOOO.....'] } },
};
const LEG = ['...OpPO.', '...OpPO.', '...ObBO.', '....OO..'];
const LEGS = [['.....OppPO......', '.....OpPPO......', '....ObbBBO......', '.....OOOO.......'], ['....OppPpPO.....', '...OppPOOpPO....', '..ObbBO.ObbBO...', '...OOO...OOO....']];
const BASE = { O: '#1f1a30', s: '#ffd9b0', S: '#e0a07c', E: '#2a2038', m: '#c87860', w: '#f8f8ff', p: '#565c78', P: '#3c405c', b: '#5a3828', B: '#3e261e' };
function person(o, dir, fr) { // dir d/u/l；fr 0 站 1、2 跨步
  const P = new Pix(16, 25), pal = { ...BASE, H: o.hair[2], h: o.hair[1], d: o.hair[0], i: o.iris || '#5a78c8', c: o.top[0], C: o.top[1], r: '#e04848', R: '#b02c3c', g: '#f0c048', a: '#fff4e4', A: '#e4d4c4', K: '#e87838', k: '#b85424', ...(o.pal || {}) }, B = BODY[o.body], y0 = 1 + (fr ? 0 : 0), up = 0;
  if (dir === 'l') { const L = fr ? LEGS[1] : LEGS[0]; if (B.skirt) { P.map(0, 21, B.skirt.s, pal); if (fr) P.map(fr === 1 ? 4 : 7, 24, ['bbB'], pal); } else P.map(0, 21, L, pal); P.map(0, 15 - up, B.s, pal); if (fr === 2 && o.body !== 'dress') P.map(4, 18 - up, ['OCOccO', 'OssOgO'.replace('g', 'c')], pal); P.map(0, y0 - up, HS, pal); }
  else { const f = dir === 'd'; if (B.skirt) { P.map(0, 21, (f ? B.skirt.f : B.skirt.b).map(mir), pal); if (fr) P.map(fr === 1 ? 4 : 9, 24, ['bbb'], pal); } else { const l = LEG.map(r => r + '........'), rr = LEG.map(r => '........' + [...r].reverse().join('')); P.map(0, fr === 1 ? 20 : 21, l, pal); P.map(0, fr === 2 ? 20 : 21, rr, pal); }
    P.map(0, 15 - up, (f ? B.f : B.b).map(mir), pal); P.map(0, y0 - up, (f ? HF : HB).map(mir), pal);
    if (f && o.body === 'coat') P.map(3, 7 + y0 - up, ['..hh.hd..h', 'h.hhd..hhd'], pal); }
  const hy = y0 - up; if (o.style === 'long') { if (dir === 'd') { P.map(0, hy + 9, ['Oh', 'Ohd', 'Ohd', 'OhdO', 'OhdO', 'OhdO', '.OO'], pal); P.map(12, hy + 9, ['..hO', '.dhO', '.dhO', 'OdhO', 'OdhO', 'OdhO', '..OO'], pal); } else if (dir === 'u') P.map(0, hy + 9, ['OhhhhhhhhhhhhhhO', 'OhhhdhhhhhhdhhhO', 'OhhhdhhdhhhdhhhO', 'OhhhdhhdhhhdhhhO', '.OhhdhhdhhhdhhO.', '.OhhdhhdhhhdhhO.', '..OOOOOOOOOOOO..'], pal); else P.map(7, hy + 9, ['hhhhhhhO', '.hhhhhhO', '.dhhhhhO', '.OhhhhhO', '..OhhdhO', '..OhdhO.', '...OOO..'], pal); }
  if (o.style === 'bun') { if (dir === 'l') P.map(10, hy - 1, ['.OOO.', 'OhHhO', 'OhhdO', '.OOO.'], pal); else P.map(5, hy - 1, ['.OOOO.', 'OhHHhO', 'OdhhdO'], pal); }
  if (o.style === 'cap') { const c = { O: BASE.O, x: o.cap[0], X: o.cap[1], y: o.cap[2] }; if (dir === 'l') P.map(0, hy, ['.....OOOOOO.....', '...OOxxxXXxOO...', '..OxXXXXXxxxxO..', '.OxXXXXxxxxxxxO.', '.OxxxxxxxxxxxxO.', 'OyyyyyyyyyyyyyyO', 'OOOOOOOOOOOOOOO.'], c); else P.map(0, hy, ['.....OOO', '...OOxxX', '..OxXXXX', '.OxXXXxx', '.Oxxxxxx', 'Oyyyyyyy', '.OOOOOOO'].map(mir), c); }
  if (o.style === 'elder') { const c = { O: BASE.O, W: '#f4f2f8', w: '#c8c8dc', s: BASE.s, S: BASE.S, H: '#fff0d0' }; if (dir === 'd') { P.map(3, hy + 1, ['.SssHHHHss', 'ssssHHssssS'], c); P.map(3, hy + 11, ['WWWWWWWWWW', 'wWWWWWWWWw', 'OwWWWWWWwO', '.OwWWWWwO.', '..OwWWwO..', '...OOOO...'], c); P.map(3, hy + 8, ['.WWW..WWW.'], c); } else if (dir === 'l') { P.map(1, hy + 11, ['WWWWWWw', 'OWWWWWw', 'OwWWWw', '.OwWw', '..OO'], c); P.map(4, hy + 1, ['sssHHs', 'ssHHHsss'], c); } }
  return P;
}
const LOOK = {
  hero: { hair: ['#2c1e2c', '#4a3038', '#80584c'], top: ['#34468c', '#5270c0'], body: 'coat' },
  mom: { hair: ['#8a4420', '#c46a30', '#f09c50'], top: ['#4c9a78', '#78c49c'], body: 'dress', style: 'bun', iris: '#5a9a5a' },
  elder: { hair: ['#a8a8c0', '#d4d4e4', '#f6f4fc'], top: ['#7a4c9c', '#a478c4'], body: 'dress', style: 'elder', pal: { a: '#8a5cae', A: '#a478c4' } },
  girl: { hair: ['#a87820', '#e0b040', '#ffe07c'], top: ['#d4607c', '#f490a4'], body: 'dress', style: 'long', iris: '#50a078' },
  kid: { hair: ['#6a3a20', '#a05c30', '#d48c4c'], top: ['#d89030', '#f8c058'], body: 'plain' },
  guard: { hair: ['#3a2c30', '#5c4444', '#80605c'], top: ['#8c94b0', '#c0c8dc'], body: 'plain', style: 'cap', cap: ['#8088a8', '#c4ccdf', '#5c6484'] },
  clerk: { hair: ['#2e3e5a', '#48648c', '#7090bc'], top: ['#b8803c', '#dca85c'], body: 'plain', style: 'cap', cap: ['#3c8c6c', '#64b890', '#286850'] },
  inn: { hair: ['#5a2438', '#8c3c50', '#c46870'], top: ['#5870b8', '#80a0dc'], body: 'dress', style: 'long', iris: '#8a5040' },
  smith: { hair: ['#402018', '#703824', '#a05c38'], top: ['#8a3c34', '#b85c48'], body: 'plain', pal: { s: '#eebc8c', S: '#c88860' } },
};
/* ---------- 戰鬥裡的主角（背面，40×46） ---------- */
const LN = '#1f1a30', hr = ['#2c1e2c', '#4a3038', '#6c4844', '#96705c'], nv = ['#26326c', '#34468c', '#5270c0'], sk = ['#e0a07c', '#ffd9b0'], or = ['#b85424', '#e87838', '#ffa860'], gy = ['#3c405c', '#565c78', '#747c9c'], bt = ['#3e261e', '#5a3828', '#7c5038'], st = ['#7c88ac', '#c4d0e4', '#ffffff'];
function heroB(ps) { // idle0 idle1 wind cut end cast guard hurt win
  const P = new Pix(64, 60), Q = { idle0: [0, 0], idle1: [0, 1], wind: [-1, 1], cut: [3, 1], end: [4, 2], cast: [0, 0], guard: [-1, 2], hurt: [-4, 2], win: [0, 0] }[ps], x = 26 + Q[0], y = Q[1], lean = { cut: 2, end: 2, wind: -1, hurt: -2 }[ps] || 0, o = { line: LN };
  const sword = (hx, hy, a, L = 21) => { const c = Math.cos(a), s = Math.sin(a); P.cap(hx - c * 3, hy - s * 3, hx, hy, 1.1, 1.1, bt, o); P.poly([[hx + c * 3 - s * 1.9, hy + s * 3 + c * 1.9], [hx + c * L - s * 1.5, hy + s * L + c * 1.5], [hx + c * (L + 3.4), hy + s * (L + 3.4)], [hx + c * L + s * 1.5, hy + s * L - c * 1.5], [hx + c * 3 + s * 1.9, hy + s * 3 - c * 1.9]], st, o); P.cap(hx + c * 2.6 - s * 4, hy + s * 2.6 + c * 4, hx + c * 2.6 + s * 4, hy + s * 2.6 - c * 4, 1.1, 1.1, ['#c88a2c', '#f8d060'], o); };
  const R = { idle0: [x + 11, 40], idle1: [x + 11, 40.6], wind: [x + 15, 27], cut: [x + 13, 33], end: [x + 4, 42], cast: [x + 15, 25], guard: [x + 16, 36], hurt: [x + 13, 40], win: [x + 15, 23] }[ps], A = { idle0: -1.05, idle1: -1, wind: -1.05, cut: -.35, end: 2.75, cast: -1.5, guard: -1.62, hurt: .5, win: -1.4 }[ps], Ls = { cast: [x - 12, 31], cut: [x - 11, 41], guard: [x - 9, 37], hurt: [x - 13, 36] }[ps] || [x - 10.5, 41 + y * .5];
  // 腿
  const wide = { cut: 3, end: 3, wind: 2, guard: 2, hurt: 2 }[ps] || 0; for (const s of [-1, 1]) { P.cap(x + s * 3.6, 44 + y, x + s * (4 + wide), 49, 3.1, 2.8, gy, o); P.ell(x + s * (4.4 + wide), 52, 3.9, 3, bt, o); }
  if (ps === 'end') sword(R[0], R[1], A);
  // 左手、身體
  P.cap(x - 6.5 + lean, 34 + y, Ls[0], Ls[1] - 2, 3, 2.6, nv, o); P.ell(Ls[0], Ls[1], 2.4, 2.4, sk, o);
  P.poly([[x - 7 + lean, 30 + y], [x + 7 + lean, 30 + y], [x + 8.4, 45.5 + y], [x - 8.4, 45.5 + y]], nv, o); P.fill((X, Y) => Y > 44 + y && Y < 45.4 + y && Math.abs(X - x) < 8 ? 0 : null, ['#e0b040']);
  // 背包
  P.poly([[x - 5.4 + lean, 32 + y], [x + 5.4 + lean, 32 + y], [x + 5.8, 42.5 + y], [x - 5.8, 42.5 + y]], or, o); P.poly([[x - 5.4 + lean, 32 + y], [x + 5.4 + lean, 32 + y], [x + 4.6 + lean * .6, 36.6 + y], [x - 4.6 + lean * .6, 36.6 + y]], ['#e87838', '#ffa860'], o); P.fill((X, Y) => Math.abs(X - x - lean * .5) < 1.1 && Y > 35.5 + y && Y < 38 + y ? 0 : null, ['#f8d060']);
  // 右手
  P.cap(x + 6.5 + lean, 34 + y, R[0], R[1], 3, 2.6, nv, o); if (ps !== 'end') sword(R[0], R[1], A); P.ell(R[0], R[1], 2.5, 2.5, sk, o);
  // 頭：後腦勺＋翹髮
  const hx = x + lean * 1.6, hy = 18 + y; for (const s of [-1, 1]) P.ell(hx + s * 12.4, hy + 5, 2.2, 2.8, sk, o);
  for (const [a, b, c, d, e, f] of [[-7, -8, -14, -10, -10, -2], [8, -8, 14.4, -9, 11, -2], [-2, -11, -4.6, -17, 3, -12], [2, -11, 7.6, -15.4, 7, -9], [-11, 0, -15.4, 3.4, -10.6, 6], [11, 0, 15.6, 3, 10.6, 6]]) P.poly([[hx + a, hy + b], [hx + c, hy + d], [hx + e, hy + f]], hr, { ...o, b: .2 });
  P.ell(hx, hy, 12.8, 12.4, hr, o); for (const [a, w] of [[-8, 3], [-3, 3.4], [2.5, 3.4], [7.6, 3]]) P.poly([[hx + a - w, hy + 7], [hx + a + w, hy + 7], [hx + a + .5, hy + 14.6]], [hr[0], hr[1]], { b: -.1 });
  for (const [a, b, c, d] of [[-9, 0, -7, 8], [-3.5, 1, -3, 9.4], [3, 2, 3.4, 10], [8.6, -1, 7.6, 8]]) P.cap(hx + a, hy + b, hx + c, hy + d, .45, .6, [hr[0]]); P.poly([[hx - 6, hy - 8], [hx - 1, hy - 9.6], [hx + 1, hy - 7.4], [hx - 4, hy - 5.4], [hx - 8, hy - 2.6]], [hr[3]]); P.fill((X, Y) => { const u = X - hx - 1, v = Y - hy + 1; const d = Math.hypot(u, v * 1.2); return d > 4 && d < 5 && u > -1 && v > 0 ? 0 : null; }, [hr[1]]);
  return P.outline(LN);
}
module.exports = { person, LOOK, heroB };
