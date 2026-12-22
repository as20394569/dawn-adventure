const { render } = require('./render'), { png, grid } = require('./sheet'), D = require('./models'), fs = require('fs'), PI = Math.PI;
const what = process.argv[2]; let cells = [], w, h, cols; const t0 = Date.now();
if (what === 'hero') { w = 48; h = 56; cols = 8; for (let d = 0; d < 8; d++) cells.push(render(D.hero(D.HERO.idle(0)), D.MAT, { w, h, s: 1, yaw: d * PI / 4 })); for (const y of [0, 2]) for (let i = 0; i < 8; i++) cells.push(render(D.hero(D.HERO.walk(i / 8 * 2 * PI)), D.MAT, { w, h, s: 1, yaw: y * PI / 4 })); for (let i = 0; i < 8; i++) cells.push(render(D.hero(D.HERO.run(i / 8 * 2 * PI)), D.MAT, { w, h, s: 1, yaw: 1 * PI / 4 })); }
if (what === 'battle') { w = 128; h = 112; cols = 5; for (const k in D.BP) cells.push(render(D.hero({ wave: 1, ...D.BP[k] }), D.MAT, { w, h, s: 1.7, yaw: PI - .55, pitch: .3, oy: h - 14 })); }
if (what === 'mon') { w = 112; h = 104; cols = 4; for (const k in D.MON) for (const [a, t] of [['idle', 0], ['atk', .38], ['atk', .62], ['hurt', 0]]) cells.push(render(D.MON[k](a, t), D.MAT, { w, h, s: k === 'golem' ? 1.45 : 1.7, yaw: -.42, pitch: .3, oy: h - 18 })); }
if (what === 'prop') { w = 72; h = 72; cols = 5; cells = [D.PROP.tree(0), D.PROP.tree(1), D.PROP.bush(), D.PROP.rock(), D.PROP.sign()].map(m => render(m, D.MAT, { w, h, s: 1 })); }
const g = grid(cells, w, h, cols); for (let i = 0; i < g.o.length; i += 4) if (!g.o[i + 3]) { g.o[i] = 118; g.o[i + 1] = 160; g.o[i + 2] = 92; g.o[i + 3] = 255; }
fs.writeFileSync('/tmp/l_' + what + '.png', png(g.W, g.H, g.o)); console.log(what, g.W, g.H, cells.length, Date.now() - t0, 'ms');
