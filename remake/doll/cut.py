"""把玩家給的三視圖切成紙娃娃部件，並做出三套衣服、兩把劍、背包。
輸出 ../out/doll.png（所有部件拼在一起）、../out/doll.js（位置、關節）。座標都是原圖像素。"""
import cv2, numpy as np, json, os
D = os.path.dirname(os.path.abspath(__file__)); LN = (32, 20, 36)  # BGR 描邊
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
    n, l, st, _ = cv2.connectedComponentsWithStats((p.a > .25).astype(np.uint8)); big = max(q[4] for q in st[1:]); keep = np.isin(l, [i for i in range(1, n) if st[i][4] > big * .06]).astype(np.uint8)
    p = p.copy(); p.a = p.a * cv2.dilate(keep, np.ones((5, 5), np.uint8)); out[name] = (p, pv, tip)

EL = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n * 2 + 1, n * 2 + 1))
aa = lambda m, s=2.2: np.clip((cv2.GaussianBlur(m.astype(np.float32), (0, 0), s) - .5) * 2.2 + .5, 0, 1)
def limb(name, p, pv, tip):
    sil = cv2.morphologyEx((p.a > .5).astype(np.uint8), cv2.MORPH_CLOSE, EL(4)); core = aa(aa(cv2.erode(sil, EL(5)), 4) > .5, 1.2); edge = cv2.erode(sil, EL(12)) == 0
    dark = ((p.c.mean(2) < 125) & edge) | (p.a < .9); x0, y0 = int(pv[0]) - 130, max(0, int(pv[1]) - 90); sl = (slice(y0, y0 + 260), slice(max(0, x0), x0 + 260)); c8 = np.clip(p.c, 0, 255).astype(np.uint8)
    col = c8.copy(); col[sl] = cv2.inpaint(c8[sl], cv2.dilate((dark & (cv2.dilate(sil, EL(4)) > 0)).astype(np.uint8), EL(1))[sl], 4, cv2.INPAINT_TELEA); q = Pic(*p.a.shape); q.over(col.astype(np.float32), core); emit(name, q, pv, tip)
    o = Pic(*p.a.shape); o.over(LN, aa(cv2.dilate((core > .5).astype(np.uint8), EL(6)), 1.4)); emit(name + '.o', o, pv, tip)
def fist(p, v, tip, y0=580):  # 握拳的手
    p = p.copy(); H = p.a.shape[0]; p.a = p.a * (np.arange(H)[:, None] < y0); x, y = tip; y -= 8; p.fill([(x - 14, y0 - 12), (x + 14, y0 - 12), (x + 17, y), (x - 17, y)], SK); return p.fill(smooth([(x - 27, y - 6), (x - 16, y - 24), (x + 12, y - 25), (x + 27, y - 8), (x + 25, y + 16), (x + 8, y + 27), (x - 16, y + 24), (x - 28, y + 10)]), SK).line(smo([(x - 9, y + 2), (x - 9, y + 13)]), 4, B('#c07850')).line(smo([(x + 3, y + 3), (x + 3, y + 14)]), 4, B('#c07850'))
LIMB = ('armU', 'armL', 'legU', 'legL')
for who, f, dF, dS, dB in (('boy', 'boy_src.png', 0, 0, 0), ('girl', 'girl_src.png', -6, -7, -4)):
    C, A = load(f); H, W = A.shape; new = lambda: Pic(H, W)
    def cut(P, only=None): m = poly((H, W), P) * A; m = m * only if only is not None else m; return new().over(C, m)
    sh = lambda P, dx: [(x + dx, y) for x, y in P]
    part = {}
    for v, dx, da in (('f', dF, 0), ('b', dB + 1159, -5)):
        S = lambda P: sh(P, dx); SA = lambda P: sh(P, dx + da)
        p = new().circ((250 + dx + da * .5, 409), 28, SH); p.over(C, poly((H, W), SA([(262, 374), (246, 380), (228, 392), (202, 446), (202, 470), (186, 500), (186, 514), (247, 514), (249, 470), (262, 466), (268, 420)])) * A); part['armU_' + v] = (p, (250 + dx + da * .5, 406), (221 + dx + da, 502))
        p = new().circ((221 + dx + da, 502), 24, SK).over(C, poly((H, W), SA([(182, 494), (244, 494), (241, 530), (228, 560), (229, 648), (172, 648), (172, 560)])) * A); part['armL_' + v] = (p, (221 + dx + da, 502), (203 + dx + da, 607))
        p = cut(S([(262, 374), (246, 383), (250, 420), (257, 470), (253, 505), (240, 545), (240, 561), (369, 561), (369, 545), (357, 505), (353, 470), (360, 420), (364, 383), (348, 374)])); p.line(S([(246, 384), (251, 425), (257, 470)])).line(S([(364, 384), (359, 425), (353, 470)])); part['torso_' + v] = (p, (304.5 + dx, 556), (304.5 + dx, 378))
        p = new().fill(S([(246, 556), (364, 556), (374, 604), (236, 604)]), GR); q = poly((H, W), S([(238, 560), (372, 560), (386, 612), (224, 612)])) * A; p.over(C, q); part['pelvis_' + v] = (p, (304.5 + dx, 556), None)
        p = new().circ((264 + dx, 703), 24, SK).fill(S([(246, 552), (305, 552), (305, 600), (240, 600)]), GR); p.over(C, poly((H, W), S([(238, 553), (306, 553), (306, 664), (296, 669), (293, 704), (236, 704), (236, 669), (220, 662)])) * A); part['legU_' + v] = (p, (270 + dx, 575), (264 + dx, 703))
        p = new().circ((264 + dx, 703), 24, SK).over(C, poly((H, W), S([(234, 700), (294, 700), (291, 803), (234, 803)])) * A); part['legL_' + v] = (p, (264 + dx, 703), (263 + dx, 797))
        p = cut(S([(218, 789), (294, 789), (294, 862), (218, 862)])); part['foot_' + v] = (p, (263 + dx, 797), None)
        part['neck_' + v] = (new().shape(S([(285, 340), (324, 340), (326, 392), (283, 392)]), SK, 5), (304.5 + dx, 380), None)
    # 側面（臉朝右）：手臂擋住的地方補起來
    S = lambda P: sh(P, dS); sk_ = skinny(C).astype(np.uint8); near = cv2.dilate(sk_, np.ones((13, 13), np.uint8)); dark = C.mean(2) < 120; skinP = ((sk_ > 0) | (dark & (near > 0))).astype(np.float32)
    armP = S([(866, 372), (846, 392), (843, 462), (850, 474), (850, 530), (852, 600), (880, 650), (918, 650), (916, 600), (900, 550), (906, 470), (914, 464), (912, 420), (902, 385), (890, 374)])
    p = new().circ((881 + dS, 408), 31, SH).over(C, poly((H, W), S([(866, 374), (850, 392), (844, 458), (851, 470), (852, 530), (898, 530), (900, 470), (912, 464), (912, 425), (902, 390), (888, 376)])) * A); part['armU_s'] = (p, (881 + dS, 406), (875 + dS, 522))
    p = new().circ((875 + dS, 522), 24, SK).over(C, poly((H, W), S([(850, 514), (900, 514), (902, 560), (916, 600), (916, 650), (876, 650), (852, 600)])) * A * skinP); part['armL_s'] = (p, (875 + dS, 522), (885 + dS, 612))
    T = S([(868, 376), (852, 396), (847, 450), (849, 505), (836, 543), (838, 555), (941, 555), (942, 543), (934, 480), (929, 420), (914, 386), (900, 376)]); arm = cv2.dilate(poly((H, W), armP), np.ones((5, 5), np.uint8)); p = new().shape(smooth(T), SH, 5); p.over(C, poly((H, W), S([(862, 370), (835, 545), (835, 561), (946, 561), (946, 540), (930, 400), (905, 370)])) * A * (1 - arm)); part['torso_s'] = (p, (889 + dS, 556), (889 + dS, 378))
    L = S([(839, 553), (940, 553), (939, 610), (934, 661), (836, 661), (836, 610)]); p = new().circ((878 + dS, 703), 26, SK).over(C, poly((H, W), S([(850, 655), (914, 655), (912, 704), (840, 704)])) * A); p.shape(L, GR, 5); p.over(C, poly((H, W), S([(832, 556), (945, 556), (945, 668), (830, 668)])) * A * (1 - arm)); part['legU_s'] = (p, (888 + dS, 575), (878 + dS, 703))
    p = new().circ((878 + dS, 703), 26, SK).over(C, poly((H, W), S([(834, 700), (914, 700), (900, 803), (836, 803)])) * A); part['legL_s'] = (p, (878 + dS, 703), (868 + dS, 797)); part['foot_s'] = (cut(S([(834, 789), (900, 789), (956, 830), (956, 862), (834, 862)])), (868 + dS, 797), None)
    p = new().fill(S([(842, 556), (938, 556), (937, 600), (840, 600)]), GR); part['pelvis_s'] = (p, (889 + dS, 556), None); part['neck_s'] = (new().shape(S([(868, 330), (908, 330), (906, 394), (870, 394)]), SK, 5), (889 + dS, 380), None)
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
    # ---------- 衣服 ----------
    ys = np.arange(H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32); smat = lambda p: skinny(p.c).astype(np.float32); blur = lambda m: cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0)
    ALL = np.ones((H, W), np.float32)
    put = lambda kn, k, p, pv, tip: limb(f'{kn}.{k}', fist(p, k[-1], (pv[0] + tip[0] - pv[0], tip[1])) if k.startswith('armL') else p, pv, tip) if k.split('_')[0] in LIMB else emit(f'{kn}.{k}', p, pv, tip)
    for k, (p, pv, tip) in part.items(): put('base', k, p, pv, tip)
    KIT = {'uni': dict(top=('#202a5e', '#34468c', '#5674c4'), sleeve=('#202a5e', '#34468c', '#5674c4'), long=1, pants=('#363a54', '#545a78', '#7c84a2'), shoe=('#3e2418', '#6a4028', '#9a6640')),
           'leather': dict(top=('#6a3820', '#a4602f', '#d08c4c'), sleeve=('#b0a488', '#e4d8b8', '#fff8e0'), long=0, pants=('#2c4038', '#48665a', '#6c9080'), shoe=('#3a2018', '#603820', '#8c5a34'))}
    for kn, K in KIT.items():
        rc = lambda p, m, base, c: recolor(p, m, base, B(c[0]), B(c[1]), B(c[2]))
        for k, (p0, pv, tip) in part.items():
            p = p0.copy(); n, v = k.split('_'); cx = {'f': 304.5, 'b': 1463.5, 's': 889}[v]; skm = smat(p)
            if n == 'torso':
                body = 1 - blur(skm); rc(p, body, SH, K['top'])
                if kn == 'uni':
                    if v == 'f':
                        p.shape([(cx - 27, 377), (cx, 462), (cx + 27, 377), (cx, 392)], B('#f4f4fa'), 3); p.shape([(cx - 8, 393), (cx + 8, 393), (cx + 6, 407), (cx + 11, 448), (cx, 462), (cx - 11, 448), (cx - 6, 407)], B('#d83c40'), 3)
                        for s in (-1, 1): p.shape([(cx + s * 25, 376), (cx + s * 42, 384), (cx + s * 36, 420), (cx + s * 25, 424), (cx + s * 2, 466)], B('#445ca8'), 3)
                        p.line([(cx + 1, 468), (cx + 2, 548)], 4); [p.circ((cx + 13, y), 6, LN).circ((cx + 13, y), 4, B('#f8c848')) for y in (486, 512)]
                    if v == 's': p.shape([(895 , 377), (914, 384), (929, 424), (931, 452), (917, 430)], B('#f4f4fa'), 3); p.shape([(913, 392), (922, 400), (933, 452), (927, 456)], B('#d83c40'), 3); p.shape([(888, 376), (902, 382), (922, 452), (908, 440)], B('#445ca8'), 3)
                    if v == 'b': p.shape([(cx - 40, 382), (cx - 22, 376), (cx + 22, 376), (cx + 40, 382), (cx + 30, 398), (cx - 30, 398)], B('#445ca8'), 3)
                    e = p0.a * (ys > 541) * (ys < 552) * (p.c.mean(2) > 62); p.over(B('#e8b440'), e.astype(np.float32) * (p.a > .9))
                else:
                    w = 60 if v != 's' else 50
                    if v == 'f': p.shape([(cx - 26, 377), (cx, 420), (cx + 26, 377), (cx, 392)], B('#efe4c4'), 3); [p.line([(cx - 8, y), (cx + 8, y + 9)], 4, B('#f0dca0')).line([(cx + 8, y), (cx - 8, y + 9)], 4, B('#f0dca0')) for y in (424, 442, 460)]; p.line([(cx, 420), (cx, 545)], 3)
                    m = p.a * (ys > 508) * (ys < 528) * (p.c.mean(2) > 50); p.over(B('#4a2818'), m.astype(np.float32)); bx = cx if v != 's' else 928
                    if v != 'b': p.shape([(bx - 13, 505), (bx + 13, 505), (bx + 13, 531), (bx - 13, 531)], B('#f0c048'), 4)
            elif n == 'armU':
                if K['long']: rc(p, blur(skm), SK, K['sleeve'])
                rc(p, 1 - blur(skm) if not K['long'] else (1 - blur(skm)), SH, K['sleeve'])
                if kn == 'leather': x, y = pv; dxx = -14 if v != 's' else 0; p.shape(smooth([(x - 34 + dxx * .4, y + 22), (x - 22, y - 18), (x + 6, y - 28), (x + 24 - dxx * .2, y - 6), (x + 20, y + 22), (x - 6 + dxx * .4, y + 34)]), B('#8c4c28'), 5); p.circ((x - 4 + dxx * .3, y + 6), 5, B('#f0c048'))
            elif n == 'armL':
                y1 = 578 if v != 's' else 584; m = blur(skm * (ys < y1))
                if K['long']: rc(p, m, SK, K['sleeve']); c = p.a * (ys >= y1 - 7) * (ys < y1 + 3) * (p.c.mean(2) > 50); p.over(B('#f4f4fa'), c.astype(np.float32)); c = p.a * (ys >= y1 - 10) * (ys < y1 - 6); p.over(LN, c.astype(np.float32))
                else: m = blur(skm * (ys < y1) * (ys > 528)); rc(p, m, SK, K['top']); [p.over(LN, (p.a * (ys >= q) * (ys < q + 4)).astype(np.float32)) for q in (528, 550, y1 - 3)]
            elif n in ('legU', 'pelvis'): rc(p, 1 - blur(skm), GR, K['pants'])
            elif n == 'legL':
                if kn == 'uni': put(kn, k, p, pv, tip); continue
                y1 = 742; m = p.a * (ys >= y1) * (p.c.mean(2) > 50); q = p.copy(); q.c = p0.c.copy(); rc(q, blur(smat(p0)), SK, K['shoe']); rc(q, 1 - blur(smat(p0)), SH, K['shoe']); p.over(q.c, m.astype(np.float32)); p.over(LN, (p.a * (ys >= y1) * (ys < y1 + 5)).astype(np.float32))
            elif n == 'foot': top = 818 if kn == 'uni' else 0; rc(p, (ys >= top).astype(np.float32), SH, K['shoe']); p.over(LN, (p.a * (ys >= top) * (ys < top + 4)).astype(np.float32)); p.over(LN, (p.a * (ys >= 838) * (ys < 841)).astype(np.float32)); 
            put(kn, k, p, pv, tip)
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
# ---------- 拼圖（縮 1/2） ----------
Q = 2; items = []
for n, (p, pv, tip) in out.items():
    ys_, xs_ = np.where(p.a > .02); x0, x1, y0, y1 = max(0, xs_.min() - 3) // Q * Q, xs_.max() + 4, max(0, ys_.min() - 3) // Q * Q, ys_.max() + 4; w = -(-(x1 - x0) // Q); h = -(-(y1 - y0) // Q); pm = np.dstack([p.c * p.a[..., None], p.a * 255])[y0:y0 + h * Q, x0:x0 + w * Q]; pm = np.pad(pm, ((0, h * Q - pm.shape[0]), (0, w * Q - pm.shape[1]), (0, 0))); s = cv2.resize(pm, (w, h), interpolation=cv2.INTER_AREA); a = s[..., 3:] / 255; s[..., :3] = np.where(a > .003, s[..., :3] / np.maximum(a, .003), 0); items.append((n, np.clip(s, 0, 255).astype(np.uint8), (pv[0] - x0, pv[1] - y0), (tip[0] - pv[0], tip[1] - pv[1]) if tip else None))
items.sort(key=lambda t: -t[1].shape[0]); WW = 1400; x = y = rh = 0; pos = []
for it in items:
    h, w = it[1].shape[:2]
    if x + w > WW: x = 0; y += rh + 2; rh = 0
    pos.append((x, y)); x += w + 2; rh = max(rh, h)
S = np.zeros((y + rh, WW, 4), np.uint8); R = {}
for (n, im, pv, tip), (x, y) in zip(items, pos): h, w = im.shape[:2]; S[y:y + h, x:x + w] = im; R[n] = [x, y, w, h, round(float(pv[0]), 1), round(float(pv[1]), 1)] + ([round(float(tip[0]), 1), round(float(tip[1]), 1)] if tip else [])
os.makedirs(D + '/../out', exist_ok=True); cv2.imwrite(D + '/../out/doll.png', S); open(D + '/../out/doll.js', 'w').write('// 由 doll/cut.py 產生：[x, y, w, h, 關節x, 關節y, 末端dx, 末端dy]（後四個是原圖像素，圖縮 1/2）\nconst DOLL = ' + json.dumps(R) + ';\n'); print(S.shape, len(R))
bg = np.full(S.shape[:2] + (3,), (120, 190, 110), np.float32); a = S[..., 3:] / 255.; cv2.imwrite('/tmp/doll.png', (bg * (1 - a) + S[..., :3] * a).astype(np.uint8))
