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
module.exports = { person, LOOK };
