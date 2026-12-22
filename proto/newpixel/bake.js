// node bake.js → out/*.png + out/atlas.js
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads'), fs = require('fs'), PI = Math.PI;
const { render } = require('./render'), { png, grid } = require('./sheet'), D = require('./models'), M = D.MAT, mix = D.mix, B = D.BP;
const J = {};
J.walk = { w: 48, h: 56, cols: 21, n: 168, f: i => { const d = i / 21 | 0, k = i % 21, y = [0, .7, 1.16, 2.4, PI, -2.4, -1.16, -.7][d], P = k < 4 ? D.HERO.idle(k / 4 * 2 * PI) : k === 4 ? { ...D.HERO.idle(0), blink: 1 } : k < 13 ? D.HERO.walk((k - 5) / 8 * 2 * PI) : D.HERO.run((k - 13) / 8 * 2 * PI); return render(D.hero(P), M, { w: 48, h: 56, s: 1, yaw: y }); } };
const seq = []; const anim = {}; const add = (n, a) => { anim[n] = [seq.length, a.length]; seq.push(...a); };
add('idle', [0, 1, 2, 3, 4, 5].map(i => { const t = i / 6 * 2 * PI, s = Math.sin(t); return { ...B.stand, crouch: 1.6 + s * .5, handR: [-7.6, 12.4 + s * .4, 4], handL: [6.4, 14 + s * .4, 5], wave: t }; }));
const sl = (w, c, e) => [mix(B.stand, B[w], .6), B[w], mix(B[w], B[c], .55), B[c], B[e], { ...B[e], wave: 2, wind: .5 }, mix(B[e], B.stand, .55)];
add('s1', sl('wind1', 'cut1', 'end1')); add('s2', sl('wind2', 'cut2', 'end2')); add('s3', sl('wind3', 'cut3', 'cut3'));
add('charge', [mix(B.stand, B.wind3, .6), B.wind3, { ...B.wind3, wave: 2 }, { ...B.wind3, wave: 4, crouch: 4.4 }]);
add('guard', [mix(B.stand, B.guard, .6), B.guard]); add('hurt', [B.hurt, mix(B.hurt, B.stand, .5)]); add('dodge', [mix(B.stand, B.dodge, .5), B.dodge]);
add('win', [mix(B.stand, B.win, .5), B.win, { ...B.win, wave: 2 }, { ...B.win, wave: 4 }]); add('down', [mix(B.stand, B.down, .5), B.down]);
J.hero = { w: 128, h: 112, cols: 10, n: seq.length, anim, f: i => render(D.hero({ wave: 1, ...seq[i] }), M, { w: 128, h: 112, s: 1.7, yaw: PI - .55, pitch: .3, oy: 98 }) };
for (const k in D.MON) { const big = k === 'golem', w = big ? 136 : 112, h = big ? 124 : 104, s = big ? 1.5 : 1.7;
  J[k] = { w, h, cols: 10, n: 21, f: i => render(i < 8 ? D.MON[k]('idle', i / 8) : i < 18 ? D.MON[k]('atk', (i - 8) / 10) : D.MON[k]('hurt', (i - 18) / 2), M, { w, h, s, yaw: -.42, pitch: .3, oy: h - (big ? 26 : 20) }) };
  J['f_' + k] = { w: 64, h: 64, cols: 8, n: 8, f: i => render(D.MON[k]('idle', i / 8), M, { w: 64, h: 64, s: big ? .95 : .82, yaw: .5, oy: 56 }) }; }
J.prop = { w: 72, h: 72, cols: 5, n: 5, f: i => render([D.PROP.tree(0), D.PROP.tree(1), D.PROP.bush(), D.PROP.rock(), D.PROP.sign()][i], M, { w: 72, h: 72, s: 1.15, oy: 66 }) };
J.btree = { w: 104, h: 104, cols: 2, n: 2, f: i => render(D.PROP.tree(i), M, { w: 104, h: 104, s: 1.7, pitch: .2, oy: 98 }) };
if (!isMainThread) { const me = workerData; let q = 0; for (const n in J) for (let i = 0; i < J[n].n; i++) if (q++ % 2 === me) parentPort.postMessage([n, i, J[n].f(i)]); }
else { const res = {}; let left = 2; fs.mkdirSync('out', { recursive: true }); for (let i = 0; i < 2; i++) new Worker(__filename, { workerData: i }).on('message', ([n, i, d]) => (res[n] = res[n] || [])[i] = d).on('exit', () => { if (--left) return; const at = {}; for (const n in J) { const j = J[n], g = grid(res[n], j.w, j.h, j.cols); fs.writeFileSync('out/' + n + '.png', png(g.W, g.H, g.o)); at[n] = { w: j.w, h: j.h, c: j.cols, n: j.n, a: j.anim }; } fs.writeFileSync('out/atlas.js', '// 由 bake.js 產生\nconst ATLAS = ' + JSON.stringify(at) + ';\n'); console.log('done'); }); }
