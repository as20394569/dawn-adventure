"""畫圖小工具：去背、多邊形、換色、劍"""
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
def sword(blade, guard, grip, L, wd, wood):
    p = Pic(140, 520); y = 70; x = 60; p.shape([(x - 44, y - 8), (x + 22, y - 8), (x + 22, y + 8), (x - 44, y + 8)], grip[0], 5); [p.line([(x - 34 + i * 14, y - 7), (x - 28 + i * 14, y + 7)], 4, grip[1]) for i in range(4)]; p.circ((x - 48, y), 12, LN).circ((x - 48, y), 8, guard[0])
    P = [(x + 32, y - wd), (x + L - 30, y - wd + 2), (x + L, y), (x + L - 30, y + wd - 2), (x + 32, y + wd)]; p.fill(P, blade[1]); p.fill([(x + 32, y - wd), (x + L - 30, y - wd + 2), (x + L, y), (x + 32, y)], blade[2]); p.fill([(x + 32, y + wd * .45), (x + L - 24, y + wd * .4), (x + L - 30, y + wd - 2), (x + 32, y + wd)], blade[0])
    if not wood: p.line([(x + 36, y), (x + L - 40, y)], 3, blade[0])
    else: [p.line([(x + a, y - 5 + b), (x + a + 34, y - 4 + b)], 3, blade[0]) for a, b in ((60, 2), (130, 7), (200, 0))]
    p.line(P, 6, LN, True); p.shape(smooth([(x + 18, y - 34), (x + 34, y - 32), (x + 36, y), (x + 34, y + 32), (x + 18, y + 34), (x + 22, y)]), guard[1], 5); return p
