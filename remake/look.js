const { Pix } = require('./paint'), { png } = require('./sheet'), H = require('./people'), M = require('./mons'), fs = require('fs');
const A = new Pix(352, 430); A.c.fill('#6cc060'); let y = 4; Object.keys(H.LOOK).forEach((k, i) => { const X = (i % 2) * 176 + 4, Y = 4 + (i / 2 | 0) * 28; let n = 0; for (const d of ['d', 'l', 'u']) for (const f of [0, 1, 2]) A.put(H.person(H.LOOK[k], d, f), X + n++ * 18, Y); });
y = 146; ['idle0', 'idle1', 'wind', 'cut', 'end', 'cast', 'guard', 'hurt', 'win'].forEach((p, i) => A.put(H.heroB(p), (i % 6) * 58, y + (i / 6 | 0) * 60)); let x = 176; y = 210;
['slime', 'bee', 'stump', 'wolf'].forEach((k, j) => ['idle0', 'idle1', 'atk', 'hurt'].forEach((p, i) => { if (j < 2) A.put(M[k](p), (j * 4 + i) * 44 - 3, 270); else A.put(M[k](p), ((j - 2) * 4 + i) * 44 - 6, 318); })); ['idle0', 'atk', 'hurt'].forEach((p, i) => A.put(M.golem(p), i * 82, 356));
fs.writeFileSync('/tmp/art.png', png(A.w, A.h, A.rgba()));
