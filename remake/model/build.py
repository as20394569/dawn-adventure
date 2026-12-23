"""三視圖 → 3D 模型。每個部件每隔幾像素切一片橢圓（寬度看正面圖、厚度看側面圖），貼圖直接用原圖，所以正面、側面、背面看起來就是原圖。
輸出 boy.png / girl.png（貼圖）、model.js（每片的大小＋貼圖位置）。單位＝原圖像素，y 往上，腳底＝0，臉朝 +z。"""
import cv2, numpy as np, json, os
D = os.path.dirname(os.path.abspath(__file__)); src = open(D + '/../doll/cut.py').read(); exec(src[src.index('import cv2'):src.index("out = {}; meta = {}")].replace('os.path.abspath(__file__)', "D + '/../doll/x'")); D = os.path.dirname(os.path.abspath(__file__)); LOADD = D + '/../doll'
EL = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n * 2 + 1, n * 2 + 1)); FOOT = 858
def loadp(f): global D; o = D; D = LOADD; r = load(f); D = o; return r
sh = lambda P, dx, dy=0: [(x + dx, y + dy) for x, y in P]
def cap_arm(C, A, dx, back, lim=225):
    """左手（畫面左邊）：袖子、手臂、手；袖子上緣補圓"""
    H, W = A.shape; q = lambda P: sh(P, dx); ys = np.arange(H, dtype=np.float32)[:, None]; xs = np.arange(W, dtype=np.float32)[None]
    cap = q([(250, 394), (263, 397), (271, 409), (271, 428), (265, 450), (258, 468)]); p = Pic(H, W).fill(q([(246, 396), (232, 420), (220, 448), (236, 459)]) + cap[::-1], SH)
    P = q([(251, 384), (241, 388), (170, 440), (170, 660), (232, 660), (232, 570), (243, 520), (252, 470), (258, 470), (257, 440), (253, 420), (252, 398)]); return p.over(C, poly((H, W), P) * A * (ys > 384 + (252 + dx - xs) * .15) * ((xs < lim + dx) | (ys < 556))).line(smo(cap), 6)
TL0 = [(284, 366), (283, 374), (273, 373), (258, 380), (241, 391), (246, 404), (250, 420), (254, 438), (252, 470), (247, 500), (236, 518), (242, 530), (234, 551), (250, 559), (275, 562), (304, 563)]
def half_leg(C, A, dx, cr):
    H, W = A.shape; q = lambda P: sh(P, dx); ys = np.arange(H, dtype=np.float32)[:, None]; p = Pic(H, W).over(C, poly((H, W), q([(200, 552)]) + [(cr, 552), (cr, 870)] + q([(200, 870)])) * A); p.erase(1 - np.clip(ys - (554 + 9 * np.sqrt(np.clip(1 - ((np.arange(W, dtype=np.float32)[None] - cr) / 63) ** 2, 0, 1))), 0, 1)); p.erase(poly((H, W), q([(166, 540), (236, 540), (222, 660), (166, 660)])))
    g = tuple(np.median(C[590:640, int(262 + dx):int(282 + dx)].reshape(-1, 3), 0)); u = Pic(H, W).fill(q([(246, 528)]) + [(cr, 528), (cr, 566)] + q([(244, 562)]), g).line(q([(247, 528), (245, 550), (244, 558)]), 4); return u.over(p.c, p.a)
AP = [(852, 467), (849, 440), (852, 412), (861, 397), (879, 387), (897, 397), (906, 412), (909, 440), (910, 465), (897, 470), (897, 500), (895, 520), (892, 545), (892, 561), (902, 574), (910, 588), (912, 606), (908, 619), (903, 620), (903, 634), (896, 645), (886, 647), (875, 642), (865, 634), (857, 620), (853, 600), (855, 580), (857, 564), (855, 545), (852, 520), (851, 500), (855, 470)]
OUT = {}
for who, f, cx, aX, tX, lX, crx in (('boy', 'boy_src.png', dict(f=304.5, b=1462, s=889), dict(f=0, b=1155, s=0), dict(f=0, b=1155, s=0), dict(f=0, b=1157, s=0), dict(f=304.5, b=1462.5)), ('girl', 'girl_src.png', dict(f=297, b=1457, s=882), dict(f=-9, b=1147, s=-7), dict(f=-9, b=1147, s=-7), dict(f=-6, b=1152, s=-7), dict(f=297.5, b=1456.5))):
    C, A = loadp(f); H, W = A.shape; FC, FA = C[:, ::-1].copy(), A[:, ::-1].copy(); ys = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32); xs = np.arange(W, dtype=np.float32)[None] * np.ones((H, 1), np.float32)
    def flip(p): p.c = p.c[:, ::-1].copy(); p.a = p.a[:, ::-1].copy(); return p
    L = {}; NOH = lambda v: ((np.abs(xs - cx[v]) > 72) & (ys < 396)).astype(np.float32)
    for v in 'fb':
        fd = lambda dx: W - 1 - 2 * cx[v] - dx + 2 * (304.5 + (dx if 0 else 0)) - 609 + 0  # 右邊：把圖左右翻，再用同一組座標
        m = 2 * cx[v] - (W - 1); near = 'L' if v == 'f' else 'R'; far = 'R' if v == 'f' else 'L'  # 背面圖左右相反
        L['arm' + near + '_' + v] = cap_arm(C, A, aX[v], v == 'b', 229 if who == 'girl' else 225); L['arm' + far + '_' + v] = flip(cap_arm(FC, FA, aX[v] - m, v == 'b', 229 if who == 'girl' else 225))
        L['leg' + near + '_' + v] = half_leg(C, A, lX[v], crx[v]); L['leg' + far + '_' + v] = flip(half_leg(FC, FA, lX[v] - m, W - 1 - crx[v]))
        T1 = poly((H, W), sh(TL0, tX[v]) + [(cx[v] + 1, 563), (cx[v] + 1, 366)]); T2 = poly((H, W), sh(TL0, tX[v] - m) + [(W - 1 - cx[v] + 1, 563), (W - 1 - cx[v] + 1, 366)])[:, ::-1]; p = Pic(H, W).over(C, np.maximum(T1, T2) * A); g = cv2.connectedComponentsWithStats((p.a > .4).astype(np.uint8)); k = 1 + g[2][1:, 4].argmax(); p.a *= cv2.dilate((g[1] == k).astype(np.uint8), EL(2)); p.erase(NOH(v)); ci = int(cx[v])
        for yy in range(474, 556):
            row = p.a[yy]; e = np.where(row[ci:] < .3)[0]; row[ci + (e[0] if len(e) else 0) + 1:] = 0 if len(e) else row[ci + 1:]; e = np.where(row[:ci][::-1] < .3)[0]; row[:ci - (e[0] if len(e) else ci)] = 0
        L['torso_' + v] = p; L['armL_' + v].erase(NOH(v)); L['armR_' + v].erase(NOH(v))
    dx = aX['s']; am = poly((H, W), sh(AP, dx)); 
    lum = C.mean(2); zone = cv2.dilate(am, EL(4)) * A; fl = np.where((lum > 105) | (zone < .5), 255, 0).astype(np.uint8); fl[zone < .5] = 255; mk_ = np.zeros((H + 2, W + 2), np.uint8); cv2.floodFill(fl, mk_, (3, 3), 0, 0, 0, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8)); outside = cv2.dilate((mk_[1:-1, 1:-1] > 0).astype(np.uint8), EL(1)); low = ys > 470  # 袖子以下：沿著黑線剪
    a_ = np.where(low, zone * (1 - outside), cv2.erode(am, EL(1)) * A).astype(np.float32); a_ = cv2.GaussianBlur(a_, (3, 3), 0); L['armL_s'] = Pic(H, W).over(C, a_)
    q = lambda P: sh(P, tX['s']); T = q([(866, 366), (912, 366), (922, 384), (936, 420), (942, 500), (950, 546), (940, 557), (889, 561), (842, 556), (830, 549), (838, 500), (842, 470), (842, 400), (856, 372)]); p = Pic(H, W).over(C, poly((H, W), T) * A); xx = xs - dx; hole = cv2.dilate(am, EL(4)) * (ys < 548) * (xx > 852) * (1 - ((xx < 858) & (ys > 470) & (ys < 548) & (C.mean(2) < 90)))
    sil = poly((H, W), smooth(q([(866, 384), (853, 405), (849, 440), (852, 478), (845, 503), (848, 516), (840, 540), (840, 547), (889, 552), (938, 546), (936, 520), (931, 470), (927, 430), (912, 390)]))); p.over(SH, hole * sil).over(SH, sil * am).line(smo(q([(850, 551.5), (872, 554), (898, 555)])), 4); L['torso_s'] = p
    q = lambda P: sh(P, lX['s']); g = tuple(np.median(C[580:640, 917 + int(lX['s']):927 + int(lX['s'])].reshape(-1, 3), 0)); p = Pic(H, W).over(C, poly((H, W), q([(826, 556), (948, 556), (945, 668), (960, 800), (960, 870), (826, 870)])) * A); p.over(g, cv2.dilate(am, EL(9)) * (ys < 654) * poly((H, W), q([(843, 540), (936, 540), (931, 657), (842, 657)]))); p.erase(1 - np.clip(ys - 556, 0, 1)); u = Pic(H, W).fill(q([(841, 528), (938, 528), (939, 560), (838, 560)]), g).line(q([(842, 528), (839, 556)]), 4).line(q([(937, 528), (939, 556)]), 4); L['legL_s'] = u.over(p.c, p.a)
    for n in ('arm', 'leg'): L[n + 'R_s'] = L[n + 'L_s']
    # 頭：直接照剪；會飄的頭髮另外一片
    cut = lambda P: Pic(H, W).over(C, poly((H, W), P) * A); hd = {'f': cut([(0, 0), (590, 0), (590, 374), (0, 374)]), 's': cut([(600, 0), (1180, 0), (1180, 368), (600, 368)]), 'b': cut([(1200, 0), (W, 0), (W, 374), (1200, 374)])}
    hair = np.median(C[120:200, 1420:1440].reshape(-1, 3), 0)
    if who == 'boy':
        ah = [(252, 38), (368, 38), (368, 96), (356, 114), (338, 116), (331, 96), (300, 82), (252, 76)]
        for v, P in (('f', ah), ('s', sh(ah, 582)), ('b', [(1769 - x, y) for x, y in ah])): L['tail_' + v] = cut(P); hd[v].erase(poly((H, W), P))
    else:
        for v, c0 in (('f', cx['f']), ('b', cx['b'])):
            for s in (-1, 1):
                P = [(c0 + s * 74, 338), (c0 + s * 135, 338), (c0 + s * 135, 396), (c0 + s * 74, 396)]; nm = 'lock' + (('L' if s < 0 else 'R') if v == 'f' else ('R' if s < 0 else 'L')); L[nm + '_' + v] = cut([(c0 + s * 74, 322), (c0 + s * 135, 322), (c0 + s * 135, 396), (c0 + s * 74, 396)]); hd[v].erase(poly((H, W), P))
        t = smooth([(1428, 92), (1410, 130), (1402, 180), (1392, 243), (1412, 247), (1430, 285), (1450, 316), (1474, 290), (1490, 250), (1519, 246), (1506, 190), (1497, 140), (1482, 95)]); L['tail_b'] = cut(t); mt = ((cv2.dilate(poly((H, W), t), EL(4)) > 0) & (ys > 104)).astype(np.uint8); y0_ = slice(80, 370); x0_ = slice(1330, 1580); hd['b'].c[y0_, x0_] = cv2.inpaint(np.clip(hd['b'].c[y0_, x0_], 0, 255).astype(np.uint8), mt[y0_, x0_], 5, cv2.INPAINT_TELEA)
        t = [(850, 84), (836, 60), (800, 46), (760, 60), (712, 100), (672, 225), (700, 240), (735, 300), (770, 312), (768, 250), (771, 210), (781, 170), (800, 138), (816, 118), (826, 98)]; L['tail_s'] = cut(t); hd['s'].erase(cv2.erode(poly((H, W), t), np.ones((7, 7), np.uint8)))
    for v in 'fsb': g = cv2.connectedComponentsWithStats((hd[v].a > .3).astype(np.uint8)); hd[v].a *= cv2.dilate((g[1] == 1 + g[2][1:, 4].argmax()).astype(np.uint8), EL(1)); L['head_' + v] = hd[v]
    p = hd['f'].copy()  # 眨眼
    for ex in (261 + (0 if who == 'boy' else -22), 351 + (0 if who == 'boy' else -17)): m = np.zeros((H, W), np.uint8); cv2.ellipse(m, (ex, 291), (33, 31), 0, 0, 360, 255, -1, cv2.LINE_AA); p.over(np.median(C[335:345, 295:312].reshape(-1, 3), 0), m.astype(np.float32) / 255).line(smo([(ex - 23, 295), (ex - 13, 301), (ex, 304), (ex + 13, 301), (ex + 23, 295)]), 8)
    p.over(C, poly((H, W), [(200, 200), (410, 200), (410, 262), (200, 262)]) * A * cv2.GaussianBlur((C.mean(2) < 112).astype(np.float32), (3, 3), 0) * (ys < 262)); L['head_shut'] = p
    for n in ('tail_b', 'tail_s') + (('lockL_f', 'lockR_f', 'lockL_b', 'lockR_b') if who == 'girl' else ()): g = cv2.connectedComponentsWithStats((L[n].a > .3).astype(np.uint8)); L[n].a *= cv2.dilate((g[1] == 1 + g[2][1:, 4].argmax()).astype(np.uint8), EL(2))
    if who == 'girl':
        for v in 'fb':
            for a in 'LR': [L[n + '_' + v].erase(cv2.dilate((L[f'lock{a}_{v}'].a > .2).astype(np.uint8), EL(4)).astype(np.float32)) for n in ('torso', 'armL', 'armR')]
    # 每個部件切片：寬看正面、厚看側面
    def rng(p, y0, y1, c, s):  # 每列左右邊界（換成模型座標）
        a = p.a[y0:y1] > .3; o = np.full((y1 - y0, 2), np.nan)
        for i, r in enumerate(a):
            k = np.where(r)[0]
            if len(k): e = sorted((s * (k[0] - c), s * (k[-1] - c))); o[i] = e
        return o
    def fillnan(o):
        i = np.arange(len(o)); ok = ~np.isnan(o[:, 0])
        for j in (0, 1): o[:, j] = np.interp(i, i[ok], o[ok, j])
        return o
    parts = {}
    for n in ['torso', 'head', 'armL', 'armR', 'legL', 'legR', 'tail'] + (['lockL', 'lockR'] if who == 'girl' else []):
        V = {v: L.get(n + '_' + v) for v in 'fbs'}; ya = [np.where(p.a.max(1) > .3)[0] for p in V.values() if p is not None]; y0 = min(y[0] for y in ya) - 2; y1 = max(y[-1] for y in ya) + 3; X = None
        for v, s in (('f', 1), ('b', -1)):
            if V[v] is None: continue
            r = rng(V[v], y0, y1, cx[v], s); r = r if (~np.isnan(r[:, 0])).any() else None; X = r if X is None else np.stack([np.fmin(X[:, 0], r[:, 0]), np.fmax(X[:, 1], r[:, 1])], 1)
        Z = rng(V['s'], y0, y1, cx['s'], 1) if V['s'] is not None else np.tile([[20., 46.]], (y1 - y0, 1)); 
        if n == 'head' and who == 'girl': k = np.isnan(Z[:, 0]) & (np.arange(len(Z)) < 60); Z[k] = [-105, -25]
        X, Z = fillnan(X), fillnan(Z)
        if n == 'tail' and who == 'girl': X = X * .9
        step = 5 if n == 'head' else 6; S = []
        for y in list(range(y0, y1, step)) + [y1 - 1]:
            w = slice(max(0, y - y0 - step // 2 - 1), y - y0 + step // 2 + 2); e = 2.5; S.append([round(float(t), 1) for t in (FOOT - y, X[w, 0].min() - e, X[w, 1].max() + e, Z[w, 0].min() - e, Z[w, 1].max() + e)])
        if n == 'head':  # 斜角看的時候用比較圓滑的形狀（髮尖收進去）
            G = cv2.GaussianBlur(np.float32([t[1:] for t in S]).T, (21, 1), 2.6, borderType=cv2.BORDER_REPLICATE).T; G = G * np.float32([.97, .97, .97, .97]); 
            if who == 'girl': G[[t[0] > FOOT - 96 for t in S]] = [-3, 3, -63, -57]
            S = [t + [round(float(u), 1) for u in w] + ([FOOT - 98] if who == 'girl' and t[0] > FOOT - 96 else []) for t, w in zip(S, G)]
        parts[n] = S
    # 拼貼圖
    it = []; seen = {}
    for n, p in L.items():
        if id(p) in seen: continue
        yy, xx_ = np.where(p.a > .01); b = (max(0, xx_.min() - 6), max(0, yy.min() - 6), xx_.max() + 7, yy.max() + 7); seen[id(p)] = n; it.append((n, p, b))
    it.sort(key=lambda t: -(t[2][3] - t[2][1])); T = np.zeros((2048, 2048, 4), np.uint8); T[..., :3] = LN; x = y = rh = 0; R = {}
    for n, p, (a, b, c, d) in it:
        w, h = c - a, d - b
        if x + w > 2048: x = 0; y += rh; rh = 0
        al = p.a[b:d, a:c]; col = np.where(al[..., None] > .02, p.c[b:d, a:c], np.array(LN)); T[y:y + h, x:x + w] = np.dstack([np.clip(col, 0, 255), al * 255]).astype(np.uint8); v = n.split('_')[1]; c0 = cx['f' if v == 'shut' else v]; R[n] = [int(x), int(y), int(w), int(h), round(float(a - c0), 1), int(FOOT - b)]; x += w; rh = max(rh, h)
    for n, p in L.items(): R[n] = R[seen[id(p)]]
    hh = y + rh; hh = 1024 if hh <= 1024 else 2048; print(who, y + rh, hh, {k: len(v) for k, v in parts.items()}); cv2.imwrite(f'{D}/{who}.png', T[:hh]); OUT[who] = dict(h=hh, parts=parts, tex=R)
    o = np.full((900, 1774, 3), 255, np.float32)
    for n in [k for k in L if k != 'head_shut']: p = L[n]; o[:H] = o[:H] * (1 - p.a[..., None]) + p.c * p.a[..., None]
    cv2.imwrite(f'/tmp/chk_{who}.png', o.astype(np.uint8))
open(D + '/model.js', 'w').write('// 由 build.py 產生。parts：每片 [高度, x左, x右, z後, z前]；tex：[貼圖x, y, 寬, 高, 左邊界, 上緣高度]\nconst MODEL = ' + json.dumps(OUT) + ';\n')
