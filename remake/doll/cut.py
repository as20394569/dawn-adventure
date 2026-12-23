"""把玩家給的三視圖切成紙娃娃部件，並做出三套衣服、兩把劍、背包。
手、腳、身體各是一整片，遊戲裡沿著骨頭彎曲（doll.js），站著不動時就跟原圖一樣。
輸出 ../out/doll.png、doll_s.png（地圖用，外框加粗）、../out/doll.js（位置）。座標都是原圖像素。"""
import cv2, numpy as np, json, os
D = os.path.dirname(os.path.abspath(__file__)); LN = (10, 14, 38)  # BGR 描邊
SH = (242, 247, 253); GR = (166, 162, 161); SK = (160, 206, 252)     # 衣服白、短褲灰、皮膚
A4 = 4
def poly(shape, P):
    m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.array(P, np.float32).__mul__(1).round().astype(np.int32)], 255, cv2.LINE_AA); return m.astype(np.float32) / 255
class Pic:
    def __init__(s, h, w): s.c = np.zeros((h, w, 3), np.float32); s.a = np.zeros((h, w), np.float32)
    def over(s, col, m):  # col: 顏色或圖
        col = np.asarray(col, np.float32); m3 = m[..., None]; na = m + s.a * (1 - m); s.c = np.where(na[..., None] > 1e-4, (col * m3 + s.c * (s.a * (1 - m))[..., None]) / np.maximum(na, 1e-4)[..., None], 0); s.a = na; return s
    def fill(s, P, col): return s.over(col, poly(s.a.shape, P))
    def circ(s, c, r, col): m = np.zeros(s.a.shape, np.uint8); cv2.circle(m, tuple(map(int, c)), r, 255, -1, cv2.LINE_AA); return s.over(col, m.astype(np.float32) / 255)
    def line(s, P, w=5, col=LN, closed=False): m = np.zeros(s.a.shape, np.uint8); cv2.polylines(m, [np.array(P, np.int32)], closed, 255, w, cv2.LINE_AA); return s.over(col, m.astype(np.float32) / 255)
    def shape(s, P, col, w=6): s.fill(P, col); return s.line(P, w, LN, True)
    def erase(s, m): s.a = s.a * (1 - m); return s
    def copy(s): p = Pic(*s.a.shape); p.c = s.c.copy(); p.a = s.a.copy(); return p
def smooth(P, n=8):  # Catmull-Rom 封閉曲線
    P = np.array(P, float); k = len(P); o = []
    for i in range(k):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % k], P[(i + 2) % k]
        for j in range(n): t = j / n; o.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3))
    return np.array(o)
def smo(P, n=10):  # 開放曲線
    P = [P[0]] + list(P) + [P[-1]]; P = np.array(P, float); o = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1], P[i], P[i + 1], P[i + 2]
        for j in range(n + 1): t = j / n; o.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3))
    return np.array(o)
def load(f):
    im = cv2.imread(os.path.join(D, f))[:, :, :3]; h, w = im.shape[:2]; m = np.zeros((h + 2, w + 2), np.uint8); t = im.copy()
    cv2.floodFill(t, m, (3, 3), (0, 0, 0), (9, 9, 9), (9, 9, 9), 4 | cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY | (255 << 8)); fg = (m[1:-1, 1:-1] == 0).astype(np.uint8)
    n, l, s, _ = cv2.connectedComponentsWithStats(fg); fg = np.isin(l, [i for i in range(1, n) if s[i][4] > 3000]).astype(np.uint8)
    f32 = im.astype(np.float32); inner = cv2.erode(fg, np.ones((3, 3), np.uint8), iterations=2); a = np.where(inner > 0, 1, np.clip((255 - f32.min(2)) / 205, 0, 1) * fg)  # 邊緣：白底去掉
    c = np.where(inner[..., None] > 0, f32, np.array(LN, np.float32)); return c, a.astype(np.float32)
def skinny(c): return ((c[..., 2] - c[..., 0]) > 38) & (c[..., 2] > 150)
def recolor(p, mask, base, dark, mid, light):
    """依照原本的明暗換色；描邊（很暗的）保留"""
    lum = p.c.mean(2) / np.mean(base); t = np.clip((lum - .55) / .45, 0, 1)[..., None]; col = np.where(t < .7, np.array(dark) + (np.array(mid) - np.array(dark)) * t / .7, np.array(mid) + (np.array(light) - np.array(mid)) * (t - .7) / .3)
    k = np.clip((lum - .42) / .16, 0, 1) * mask; p.c = p.c * (1 - k[..., None]) + col * k[..., None]; return p
B = lambda s: tuple(int(s[i:i + 2], 16) for i in (5, 3, 1))
out = {}; meta = {}
def emit(name, p, pv, tip=None):
    n, l, st, _ = cv2.connectedComponentsWithStats((p.a > .25).astype(np.uint8)); big = max(q[4] for q in st[1:]); keep = np.isin(l, [i for i in range(1, n) if st[i][4] > big * (.3 if 'torso' in name else .02)]).astype(np.uint8)
    p = p.copy(); p.a = p.a * cv2.dilate(keep, np.ones((5, 5), np.uint8)); out[name] = (p, pv, tip)

EL = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n * 2 + 1, n * 2 + 1))
C3 = lambda v: B(v)
for who, f, dF, dS, dB in (('boy', 'boy_src.png', 0, 0, 0), ('girl', 'girl_src.png', -6, -7, -4)):
    C, A = load(f); H, W = A.shape; new = lambda: Pic(H, W)
    def cut(P): return new().over(C, poly((H, W), P) * A)
    sh = lambda P, dx: [(x + dx, y) for x, y in P]; part = {}
    # 頭
    hd = {'f': (cut([(0, 0), (590, 0), (590, 374), (0, 374)]), 304.5 + dF), 's': (cut([(600, 0), (1180, 0), (1180, 368), (600, 368)]), 889 + dS), 'b': (cut([(1200, 0), (W, 0), (W, 374), (1200, 374)]), 1463.5 + dB)}
    if who == 'girl':
        for v, L in (('f', [[(188, 370), (230, 370), (230, 392), (188, 392)], [(352, 370), (394, 370), (394, 392), (352, 392)]]), ('b', [[(1340, 370), (1382, 370), (1382, 392), (1340, 392)], [(1530, 370), (1572, 370), (1572, 392), (1530, 392)]])):
            for q in L: hd[v][0].over(C, poly((H, W), q) * A)
    hair = C[150, 1460 + (0 if who == 'boy' else -90)]; hair = np.median(C[120:200, 1420:1440].reshape(-1, 3), 0)
    if who == 'boy':
        ah = [(252, 38), (368, 38), (368, 96), (356, 114), (338, 116), (331, 96), (300, 82), (252, 76)]
        for v, P, pv in (('f', ah, (345, 108)), ('s', sh(ah, 582), (927, 108)), ('b', [(1766 - x + 3, y) for x, y in ah], (1424, 108))):
            p = cut(P); part['tail_' + v] = (p, pv, None); hd[v][0].erase(poly((H, W), P))
    else:
        t = smooth([(1428, 92), (1410, 130), (1402, 180), (1392, 243), (1412, 247), (1430, 285), (1450, 316), (1474, 290), (1490, 250), (1519, 246), (1506, 190), (1497, 140), (1482, 95)]); part['tail_b'] = (cut(t), (1455, 100), None); hd['b'][0].over(hair, cv2.erode(poly((H, W), t), np.ones((7, 7), np.uint8)) * (np.arange(H)[:, None] > 100))
        t = [(850, 84), (836, 60), (800, 46), (760, 60), (712, 100), (672, 225), (700, 240), (735, 300), (770, 312), (768, 250), (771, 210), (781, 170), (800, 138), (816, 118), (826, 98)]; part['tail_s'] = (cut(t), (818, 104), None); hd['s'][0].erase(cv2.erode(poly((H, W), t), np.ones((7, 7), np.uint8)))
    for v in 'fsb': part['head_' + v] = (hd[v][0], (hd[v][1], 366), None)
    # 笑臉（勝利、眨眼用）
    for nm in ('happy', 'shut'):
        p = hd['f'][0].copy()
        for ex in (261 + (0 if who == 'boy' else -22), 351 + (0 if who == 'boy' else -17)):
            m = np.zeros((H, W), np.uint8); cv2.ellipse(m, (ex, 291), (33, 31), 0, 0, 360, 255, -1, cv2.LINE_AA); m = m.astype(np.float32) / 255; skin = np.median(C[335:345, 295:312].reshape(-1, 3), 0); p.over(skin, m); p.line(smo([(ex + a, (295 - b) if nm == 'happy' else (296 + b * .5)) for a, b in ((-23, -5), (-13, 8), (0, 13), (13, 8), (23, -5))]), 8)
        bang = poly((H, W), [(200, 200), (410, 200), (410, 262), (200, 262)]) * A; dk = (C.mean(2) < 112).astype(np.float32); p.over(C, bang * cv2.GaussianBlur(dk, (3, 3), 0) * (np.arange(H)[:, None] < 262)); part[nm + '_f'] = (p, (hd['f'][1], 366), None)
    for k in [k for k in part if k.split('_')[0] in ('head', 'tail', 'neck', 'happy', 'shut')]: p, pv, tip = part.pop(k); emit(f'{who}.{k}', p, pv, tip)
    if who == 'girl': continue   # 身體兩人共用（同一套比例），只換頭
    ys = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32); xs = np.arange(W, dtype=np.float32)[None] * np.ones((H, 1), np.float32); blur = lambda m: cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0); SKL = B('#c07850')
    L = {}; GR = tuple(np.median(C[580:640, 262:282].reshape(-1, 3), 0))
    def fist(p, x, y0, wl, wr, y):  # 握拳：手腕 y0 以下換掉
        p = p.copy(); p.erase((ys > y0).astype(np.float32)); p.shape(smooth([(x - 23, y - 8), (x - 14, y - 25), (x + 12, y - 25), (x + 23, y - 10), (x + 23, y + 9), (x + 10, y + 23), (x - 12, y + 23), (x - 24, y + 9)]), SK, 6); p.fill([(wl + 4, y0 - 12), (wr - 4, y0 - 12), (x + 13, y - 12), (x - 13, y - 12)], SK)
        for a in (-10, 0, 10): p.line(smo([(x + a, y + 6), (x + a - 1, y + 16)]), 4, SKL)
        return p.line(smo([(x - 16, y + 3), (x, y - 2), (x + 15, y + 2)]), 4, SKL)
    for v, dx, cx, da in (('f', 0, 304.5, 0), ('b', 1155, 1462.5, 0)):
        mir = lambda P: P + [(2 * cx - x, y) for x, y in P[::-1]]; q = lambda P: sh(P, dx)
        TL = q([(284, 366), (283, 374), (273, 373), (258, 380), (241, 391), (246, 404), (250, 420), (254, 438), (252, 470), (247, 500), (236, 518), (242, 530), (234, 551), (250, 559), (275, 562)]); RX = (356, 357, 357, 359, 363, 366, 367, 371) if v == 'f' else (1513, 1514, 1514, 1516, 1520, 1524, 1525, 1529); T = TL + [(2 * cx - x, y) for x, y in TL[::-1] if y > 552 or y < 440]; k = len(TL) + sum(y > 552 for _, y in TL); T = T[:k] + [(x, y) for x, y in zip(RX, (460, 472, 484, 496, 508, 520, 532, 548))][::-1] + T[k:]
        L['torso_' + v] = cut(T); tm = poly((H, W), T)
        cap = q([(250, 394), (263, 397), (271, 409), (271, 428), (265, 450), (258, 468)]); p = new().fill(q([(246, 396), (232, 420), (220, 448), (236, 459)]) + cap[::-1], SH)
        p.over(C, poly((H, W), q([(251, 384), (241, 388), (170, 440), (170, 660), (232, 660), (232, 570), (243, 520), (252, 470), (258, 470), (257, 440), (253, 420), (252, 398)])) * A * ((xs < 225 + dx) | (ys < 556)) * (1 - tm * (ys > 441))); p.line(smo(cap), 6)
        L['arm_' + v] = p; w = (191, 219) if v == 'f' else (1345, 1374); L['armF_' + v] = fist(p, sum(w) / 2 - 1, 563, w[0], w[1], 588)
        lx = 0 if v == 'f' else 1158; q2 = lambda P: sh(P, lx); p = new().over(C, poly((H, W), q2([(200, 552), (304.5, 552), (304.5, 870), (200, 870)])) * A); p.erase(1 - np.clip(ys - 566, 0, 1)); p.erase(poly((H, W), q2([(176, 540), (236, 540), (222, 660), (176, 660)])))
        p.fill(q2([(246, 528), (304.5, 528), (304.5, 568), (243, 568)]), GR); p.line(q2([(247, 528), (245, 552), (242, 568)]), 4); p.line(q2([(302, 606), (301, 630), (300, 654)]), 5); L['leg_' + v] = p
    # 側面：手擋住的地方補起來
    AP = [(852, 467), (849, 440), (852, 412), (861, 397), (879, 387), (897, 397), (906, 412), (909, 440), (910, 465), (897, 470), (897, 500), (895, 520), (892, 545), (892, 561), (902, 574), (910, 588), (912, 606), (908, 619), (903, 620), (903, 634), (896, 645), (886, 647), (875, 642), (865, 634), (857, 620), (853, 600), (855, 580), (857, 564), (855, 545), (852, 520), (851, 500), (855, 470)]
    am = poly((H, W), AP); L['arm_s'] = new().over(C, cv2.erode(am, EL(2)) * A); L['armF_s'] = fist(L['arm_s'], 878, 566, 858, 893, 592)
    T = [(866, 366), (912, 366), (922, 384), (936, 420), (942, 500), (950, 546), (940, 557), (889, 561), (842, 556), (830, 549), (838, 500), (842, 470), (842, 400), (856, 372)]; p = new().over(C, poly((H, W), T) * A); hole = cv2.dilate(am, EL(4)); hole = hole * (ys < 548) * (xs > 852) * (1 - ((xs < 858) & (ys > 470) & (ys < 548) & (C.mean(2) < 90)))
    sil = poly((H, W), smooth([(866, 384), (853, 405), (849, 440), (852, 478), (845, 503), (848, 516), (840, 540), (840, 547), (889, 552), (938, 546), (936, 520), (931, 470), (927, 430), (912, 390)])); p.over(SH, hole * sil); p.over(SH, sil * am); p.line(smo([(850, 552), (872, 554.5), (898, 555.5)]), 6); L['torso_s'] = p
    p = new().over(C, poly((H, W), [(826, 556), (948, 556), (945, 668), (960, 800), (960, 870), (826, 870)]) * A); g = cv2.dilate(am, EL(9)) * (ys < 654) * poly((H, W), [(843, 540), (936, 540), (931, 657), (842, 657)]); p.over(GR, g); p.erase(1 - np.clip(ys - 566, 0, 1)); p.fill([(841, 528), (938, 528), (938, 568), (838, 568)], GR); p.line([(842, 528), (839, 550), (837, 568)], 4); p.line([(937, 528), (939, 550), (939, 568)], 4); L['leg_s'] = p
    for v, cx in (('f', 304.5), ('b', 1462.5), ('s', 889)): L['neck_' + v] = new().shape([(cx - 19, 340), (cx + 19, 340), (cx + 20, 396), (cx - 20, 396)], SK, 5)
    # ---------- 衣服（換色＋加畫），形狀照原圖 ----------
    KIT = {'base': None, 'uni': dict(top=('#202a5e', '#34468c', '#5674c4'), pants=('#363a54', '#545a78', '#7c84a2'), shoe=('#3e2418', '#6a4028', '#9a6640')), 'leather': dict(top=('#6a3820', '#a4602f', '#d08c4c'), sleeve=('#b0a488', '#e4d8b8', '#fff8e0'), pants=('#2c4038', '#48665a', '#6c9080'), shoe=('#3a2018', '#603820', '#8c5a34'))}
    for kn, K in KIT.items():
        rc = lambda p, m, base, c: recolor(p, m.astype(np.float32), base, B(c[0]), B(c[1]), B(c[2]))
        for k, p0 in L.items():
            p = p0.copy(); n, v = k.split('_'); cx = {'f': 304.5, 'b': 1462.5, 's': 889}[v]; sk = blur(skinny(p.c)); on = (p.a > .9)
            if K and n == 'torso':
                keep = sk.copy()
                if kn == 'uni': keep = np.maximum(keep, poly((H, W), [(cx - 32, 372), (cx + 32, 372), (cx + 24, 398), (cx, 462), (cx - 24, 398)] if v == 'f' else [(cx - 40, 370), (cx + 40, 370), (cx + 28, 390), (cx, 393), (cx - 28, 390)] if v == 'b' else [(850, 360), (880, 368), (908, 384), (934, 440), (960, 440), (960, 360)]))
                if kn == 'leather' and v == 'f': keep = np.maximum(keep, poly((H, W), [(cx - 24, 378), (cx + 24, 378), (cx + 18, 396), (cx, 426), (cx - 18, 396)]))
                rc(p, 1 - keep, SH, K['top'])
                if v != 's':
                    d = 0 if v == 'f' else 1155
                    for s in (0, 1): P = [(247 + d, 399), (250 + d, 418), (255 + d, 441)]; p.line(smo([(2 * cx - x, y) for x, y in P] if s else P), 5)
                if kn == 'uni':
                    p.over(B('#e8b440'), blur((ys > 538) & (ys < 545) & (p.c.mean(2) > 50) & on) * (p.a > .9))
                    if v == 'f': p.line([(cx - 30, 386), (cx - 22, 402), (cx, 462), (cx + 22, 402), (cx + 30, 386)], 5); p.shape([(cx - 8, 394), (cx + 8, 394), (cx + 5, 407), (cx + 10, 440), (cx, 455), (cx - 10, 440), (cx - 5, 407)], B('#d83c40'), 4); p.line([(cx, 464), (cx, 550)], 4); [p.circ((cx + 13, y), 6, LN).circ((cx + 13, y), 4, B('#f8c848')) for y in (484, 512)]
                    if v == 's': p.line([(884, 372), (908, 386), (931, 440)], 5); p.fill([(915, 392), (921, 396), (931, 424), (934, 438), (927, 432)], B('#d83c40'))
                else:
                    p.over(B('#4a2818'), blur((ys > 506) & (ys < 526) & (p.c.mean(2) > 50) & on) * (p.a > .9)); bx = cx if v != 's' else 922
                    if v != 'b': p.shape([(bx - 12, 503), (bx + 12, 503), (bx + 12, 529), (bx - 12, 529)], B('#f0c048'), 5)
                    if v == 'f': p.line([(cx - 24, 390), (cx, 428), (cx + 24, 390)], 5); p.line([(cx, 428), (cx, 500)], 4); [p.line([(cx - 8, y), (cx + 8, y + 9)], 4, B('#f0dca0')).line([(cx + 8, y), (cx - 8, y + 9)], 4, B('#f0dca0')) for y in (440, 458, 476)]
            if K and n in ('arm', 'armF') and kn == 'leather':
                rc(p, (1 - sk) * (ys < 475), SH, K['sleeve']); t = (ys + (xs - cx + 80) * (.3 if v != 's' else 0)); y0 = 508 if v != 's' else 505; y1 = y0 + 42; m = (t > y0) & (t < y1); rc(p, blur(sk * m), SK, K['top']); [p.over(LN, blur((np.abs(t - q) < 2.6) & on) * p.a) for q in (y0, y1)]
            if K and v == 's' and n in ('arm', 'armF'): p.line(smo([(853, 442), (855, 414), (863, 400), (879, 391), (895, 400), (903, 414), (907, 442)]), 4)
            if K and n == 'leg':
                rc(p, (1 - sk) * (ys < 668), GR, K['pants'])
                if kn == 'uni': top = 822 + (((xs - 868) / 30) ** 2 * -3 if v == 's' else 0) + (np.maximum(0, xs - 890) * .3 if v == 's' else 0); m = ys > top; rc(p, m, SH, K['shoe']); p.over(LN, blur((np.abs(ys - top) < 2.4) & on) * p.a)
                else: q = p.copy(); rc(q, blur(sk), SK, K['shoe']); rc(q, 1 - blur(sk), SH, K['shoe']); p.over(q.c, blur((ys > 748) & on) * p.a); p.over(LN, blur((np.abs(ys - 749) < 2.8) & on) * p.a)
                p.over(LN, blur((np.abs(ys - 846) < 1.6) & on) * p.a)
            emit(f'{kn}.{k}', p, (cx, 378) if n == 'neck' else (0, 0))
            if v == 's' and n != 'torso' and n != 'neck': d = p.copy(); d.c = d.c * np.array([.9, .86, .86], np.float32); emit(f'{kn}.{k}2', d, (0, 0))
# ---------- 背包、劍 ----------
p = Pic(260, 260); p.shape(smooth([(74, 70), (186, 70), (198, 110), (196, 196), (170, 212), (90, 212), (64, 196), (62, 110)]), B('#e07830'), 6); p.fill(smooth([(76, 160), (190, 150), (190, 194), (168, 206), (92, 206), (70, 194)]), B('#b85424')); p.shape(smooth([(72, 66), (188, 66), (194, 110), (180, 142), (130, 150), (80, 142), (66, 110)]), B('#f49c50'), 6); p.line(smo([(84, 82), (100, 76), (124, 75)]), 7, B('#ffd098')); p.shape([(119, 136), (141, 136), (141, 168), (119, 168)], B('#f8d060'), 5); emit('bag.b', p, (130, 60))
p = Pic(260, 260); p.shape(smooth([(100, 70), (142, 74), (146, 130), (140, 204), (98, 208), (82, 180), (84, 100)]), B('#e07830'), 6); p.shape(smooth([(98, 66), (142, 70), (142, 120), (112, 136), (82, 126), (82, 92)]), B('#f49c50'), 6); emit('bag.s', p, (142, 60))
def sword(blade, guard, grip, L, wd, wood):
    p = Pic(140, 520); y = 70; x = 60; p.shape([(x - 44, y - 8), (x + 22, y - 8), (x + 22, y + 8), (x - 44, y + 8)], grip[0], 5); [p.line([(x - 34 + i * 14, y - 7), (x - 28 + i * 14, y + 7)], 4, grip[1]) for i in range(4)]; p.circ((x - 48, y), 12, LN).circ((x - 48, y), 8, guard[0])
    P = [(x + 32, y - wd), (x + L - 30, y - wd + 2), (x + L, y), (x + L - 30, y + wd - 2), (x + 32, y + wd)]; p.fill(P, blade[1]); p.fill([(x + 32, y - wd), (x + L - 30, y - wd + 2), (x + L, y), (x + 32, y)], blade[2]); p.fill([(x + 32, y + wd * .45), (x + L - 24, y + wd * .4), (x + L - 30, y + wd - 2), (x + 32, y + wd)], blade[0])
    if not wood: p.line([(x + 36, y), (x + L - 40, y)], 3, blade[0])
    else: [p.line([(x + a, y - 5 + b), (x + a + 34, y - 4 + b)], 3, blade[0]) for a, b in ((60, 2), (130, 7), (200, 0))]
    p.line(P, 6, LN, True); p.shape(smooth([(x + 18, y - 34), (x + 34, y - 32), (x + 36, y), (x + 34, y + 32), (x + 18, y + 34), (x + 22, y)]), guard[1], 5); return p
emit('sword.wood', sword((B('#8c5a30'), B('#c08848'), B('#e4b878')), (B('#8c5a30'), B('#a87040')), (B('#5a3420'), B('#c8a070')), 300, 13, 1), (60, 70)); emit('sword.iron', sword((B('#8490b4'), B('#c4d0e4'), B('#ffffff')), (B('#f0c048'), B('#f0c048')), (B('#5a3420'), B('#c88a50')), 335, 16, 0), (60, 70))
# ---------- 拼圖（縮 1/2；doll_s 外框加粗） ----------
Q = 2; items = []
for n, (p, pv, tip) in out.items():
    o = Pic(*p.a.shape); yy, xx = np.where(p.a > .02); sl = (slice(max(0, yy.min() - 14), yy.max() + 14), slice(max(0, xx.min() - 14), xx.max() + 14)); d = cv2.dilate(p.a[sl], EL(7)); o.a[sl] = cv2.GaussianBlur(d, (3, 3), 0); o.c[:] = LN
    if n.split('.')[-1].startswith('neck'): o.a[:] = 0
    c2 = p.c.copy(); nn = n.split('.')[-1]
    if nn in ('head_f', 'head_s'):  # 縮小也看得清楚的眼睛
        for ex, ey, rx, ry in ([(261 + (-22 if n[0] == 'g' else 0), 291, 34, 36), (351 + (-17 if n[0] == 'g' else 0), 291, 34, 36)] if nn == 'head_f' else [(966, 288, 24, 34)]):
            m = np.zeros(p.a.shape, np.uint8); cv2.ellipse(m, (ex, ey), (rx - 1, ry), 0, 0, 360, 255, -1, cv2.LINE_AA); m = cv2.GaussianBlur(m / 255., (7, 7), 0)[..., None]
            e = cv2.warpAffine(p.c, np.float32([[1.16, 0, -.16 * ex], [0, 1.16, -.16 * (ey + 6)]]), (p.a.shape[1], p.a.shape[0]), flags=cv2.INTER_LINEAR); lum = e.mean(2, keepdims=True); br = np.clip((lum - 28) / 30, 0, 1) * np.clip((150 - lum) / 40, 0, 1); e = e * (1 - br) + np.clip(e * np.array([1.1, 1.2, 1.25]) + np.array([6, 12, 20]), 0, 255) * br; c2 = (c2 * (1 - m) + e * m).astype(np.float32)
    o.over(c2, p.a); x0, x1, y0, y1 = sl[1].start // Q * Q, xx.max() + 14, sl[0].start // Q * Q, yy.max() + 14; w = -(-(x1 - x0) // Q); h = -(-(y1 - y0) // Q); r = []
    for z in (p, o):
        pm = np.dstack([z.c * z.a[..., None], z.a * 255])[y0:y0 + h * Q, x0:x0 + w * Q]; pm = np.pad(pm, ((0, h * Q - pm.shape[0]), (0, w * Q - pm.shape[1]), (0, 0))); s = cv2.resize(pm, (w, h), interpolation=cv2.INTER_AREA); a = s[..., 3:] / 255; s[..., :3] = np.where(a > .003, s[..., :3] / np.maximum(a, .003), 0); r.append(np.clip(s, 0, 255).astype(np.uint8))
    items.append((n, r, (pv[0] - x0, pv[1] - y0)))
items.sort(key=lambda t: -t[1][0].shape[0]); WW = 1536; G = 8; x = y = rh = 0; pos = []
for it in items:
    h, w = it[1][0].shape[:2]
    if x + w > WW: x = 0; y += -(-(rh + 4) // G) * G; rh = 0
    pos.append((x, y)); x += -(-(w + 4) // G) * G; rh = max(rh, h)
R = {}; SS = [np.zeros((-(-(y + rh) // G) * G, WW, 4), np.uint8) for _ in (0, 1)]
for (n, im, pv), (x, y) in zip(items, pos):
    h, w = im[0].shape[:2]; R[n] = [x, y, w, h, round(float(pv[0]), 1), round(float(pv[1]), 1)]
    for S, i in zip(SS, im): S[y:y + h, x:x + w] = i
cv2.imwrite(D + '/../out/doll.png', SS[0]); cv2.imwrite(D + '/../out/doll_s.png', SS[1]); open(D + '/../out/doll.js', 'w').write('// 由 doll/cut.py 產生：[x, y, w, h, 原點x, 原點y]（圖縮 1/2；原點是原圖像素，手腳身體的原點＝原圖左上角）\nconst DOLL = ' + json.dumps(R) + ';\n'); print(SS[0].shape, len(R))
bg = np.full(SS[0].shape[:2] + (3,), (120, 190, 110), np.float32); a = SS[0][..., 3:] / 255.; cv2.imwrite('/tmp/doll.png', (bg * (1 - a) + SS[0][..., :3] * a).astype(np.uint8))
