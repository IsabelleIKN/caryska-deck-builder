"""Backdrops, 480 wide. The framed view is the top 270 rows with the horizon at 205;
play areas carry 70 extra rows of ground underneath for tall phone screens."""
import math, random
from pix import Pix, dither, shift
from parts import *
from outfits import *

W, H = 480, 270
EXTRA = 70
GY = 205
SKYCLOUD = ('#ffffff', '#f7fbff', '#cfe6f7')


def wave(p, y, amps, col=None):
    ys = y + sum(a * __import__('numpy').sin(p.X / l + o) for a, l, o in amps)
    return p.Y >= ys


def cloud(p, x, y, s=1.0, r=SKYCLOUD):
    m = p.ell(x, y, 12 * s, 8 * s) | p.ell(x + 12 * s, y - 4 * s, 13 * s, 11 * s) | p.ell(x + 27 * s, y - 1 * s, 12 * s, 8 * s) | p.rrect(int(x - 12 * s), int(y), int(x + 39 * s), int(y + 7 * s), 3)
    m &= p.Y <= y + 7 * s
    p.paint(m, r, d=2)


def tree(p, x, y, r=GREEN, s=1.0):
    p.paint(p.poly((x - 6 * s, y), (x + 6 * s, y), (x + 4 * s, y - 40 * s), (x - 4 * s, y - 40 * s)), BROWN, d=2)
    m = p.none()
    for dx, dy, q in ((0, -62, 24), (-20, -48, 18), (20, -48, 18), (-10, -74, 16), (12, -74, 15)):
        m |= p.ell(x + dx * s, y + dy * s, q * s, q * s * .85)
    p.put(shift(m, 0, 1) | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, -1), '#2c6e3c')
    p.paint(m, r, d=3, e=2)
    for dx, dy in ((-14, -56), (8, -68), (16, -44), (-4, -46), (-8, -76)):
        p.put(p.ell(x + dx * s, y + dy * s, 4 * s, 2 * s) & m, r[0])


def grass(p, m, r, rnd, n=170, flowers=True):
    p.paint(m, r, d=2)
    for _ in range(n):
        x, y = rnd.randrange(W), rnd.randrange(GY + 4, p.h - 1)
        if m[y, x]:
            c = r[2] if rnd.random() < .6 else r[0]
            p.put(p.rect(x, y, x, y + 1) | p.rect(x + 2, y, x + 2, y + 1), c)
    if flowers:
        for _ in range((p.h - GY) * 2 // 5):
            x, y = rnd.randrange(6, W - 6), rnd.randrange(GY + 6, p.h - 4)
            flower(p, x, y, rnd.choice(['#ffffff', '#ff9cc4', '#ffe066', '#d7bbfa']), '#ff9a3d')


def yard():
    H = 270 + EXTRA
    p, rnd = Pix(W, H), random.Random(4)
    dither(p, p.Y < GY, '#5cbcf2', '#d4f3ff', 60, GY)
    for x, y, s in ((60, 60, 1.2), (190, 95, .8), (330, 48, 1.3), (430, 110, .9), (270, 140, .7), (110, 130, .8)):
        cloud(p, x, y, s)
    p.paint(wave(p, 172, ((9, 44, 0), (5, 19, 1))), ('#c9f0b0', '#a6e092', '#8fd080'))
    p.paint(wave(p, 184, ((7, 33, 2), (3, 14, 0))), ('#a8e57f', '#86d166', '#6fbe55'))
    p.paint(wave(p, 194, ((3, 7, 0), (2, 4, 2))), ('#6cc651', '#4fae49', '#3a8a3d'))          # hedge
    for x in range(0, W, 12):                                                                  # picket fence
        m = p.poly((x + 1, 182), (x + 4, 177), (x + 7, 182), (x + 7, 210), (x + 1, 210))
        p.paint(m, ('#ffffff', '#fff6ea', '#dccbd0'))
    for y in (187, 200):
        p.paint(p.rect(0, y, W, y + 3), ('#ffffff', '#fbeee4', '#d2bfc8'))
    grass(p, p.rect(0, GY, W, H), ('#a6ec72', '#7fd457', '#58b548'), rnd, 330)
    p.put(p.ell(240, 250, 190, 13) & ((p.X + p.Y) % 2 == 0), '#94e067')
    tree(p, 92, 212, GREEN, 1.15)
    def house(q):
        q.paint(q.rect(8, 30, 60, 66), RED, d=2)
        for y in range(36, 66, 6): q.put(q.rect(9, y, 59, y), RED[2])
        q.paint(q.ell(34, 50, 12, 13) | q.rect(22, 50, 46, 66), BLACK)
        rf = q.poly((34, 3), (68, 30), (64, 36), (34, 12), (4, 36), (0, 30)); q.paint(q.poly((34, 8), (62, 31), (6, 31)), RED); q.paint(rf, CLOTH, d=2)
        bone(q, 28, 25, 12)
    p.blit(sub(70, 70, house), 372, 144)
    return p


def beach():
    H = 270 + EXTRA
    p, rnd = Pix(W, H), random.Random(8)
    dither(p, p.Y < GY, '#38b6ee', '#ffeec4', 70, 188)
    p.put(p.ell(350, 112, 25), '#fff0a8'); p.put(p.ell(350, 112, 20), '#ffffff')
    for x, y, s in ((50, 70, 1.1), (210, 50, 1.3), (420, 60, 1), (150, 120, .7)):
        cloud(p, x, y, s, ('#ffffff', '#fffdf5', '#ffdfc2'))
    p.paint(p.ell(112, 188, 70, 14) | p.ell(150, 190, 60, 8), ('#9be0c0', '#77cfae', '#5cb898'))
    dither(p, p.rect(0, 183, W, 209), '#2a9fe0', '#7de4ec', 183, 207)
    for _ in range(80):
        x, y = rnd.randrange(W), rnd.randrange(185, 205)
        p.put(p.rect(x, y, x + rnd.randrange(2, 8), y), '#c8f7ff')
    def boat(q):
        q.paint(q.poly((2, 22), (28, 22), (24, 28), (6, 28)), RED); q.paint(q.poly((14, 2), (14, 20), (3, 20)), CLOTH); q.paint(q.poly((17, 5), (17, 20), (26, 20)), PINK)
    p.blit(sub(31, 30, boat), 262, 160)
    sand = wave(p, 206, ((2, 13, 0), (1.5, 6, 2)))
    p.paint(sand, ('#ffffff', '#ffe6a8', '#e6bf78'), d=2)
    for _ in range(320):
        x, y = rnd.randrange(W), rnd.randrange(GY + 8, H); p.dot(x, y, rnd.choice(['#f2cd85', '#fff5d0', '#e6bf78']))
    def palm(x, y, sd):
        p.paint(p.poly((x - 5, y), (x + 5, y), (x + sd * 16 + 3, y - 74), (x + sd * 16 - 3, y - 74)), BREAD, d=2)
        for k in range(8): p.put(p.line((x - 4 + sd * k * 2, y - 6 - k * 9), (x + 4 + sd * k * 2, y - 6 - k * 9)), BREAD[2])
        cx, cy = x + sd * 16, y - 76
        for dx, dy in ((-34, 8), (-30, -10), (-12, -22), (14, -21), (32, -8), (33, 10)):
            m = p.poly((cx, cy - 3), (cx + dx * .55, cy + dy * .9 - 8), (cx + dx, cy + dy), (cx + dx * .5, cy + dy * .6 + 1), (cx, cy + 3)); p.seam(m, '#2c6e3c'); p.paint(m, GREEN, d=1)
        for dx in (-4, 3): p.paint(p.ell(cx + dx, cy + 4, 3.4), BROWN)
    palm(62, 216, 1); palm(436, 214, -1)
    def umb(q):
        q.put(q.rect(31, 12, 33, 56), '#fff4e4')
        m = q.ell(32, 26, 30, 22) & (q.Y <= 26); q.paint(m, PINK, d=2)
        for x in (10, 34): q.put(m & q.poly((32, 4), (x, 27), (x + 14, 27)), '#ffffff')
    p.blit(sub(64, 58, umb), 348, 158)
    def castle(q):
        for x, y, w in ((2, 14, 10), (28, 14, 10), (12, 8, 16)):
            q.paint(q.rect(x, y, x + w, 30), ('#fff0c0', '#f0cb84', '#cf9f57')); [q.put(q.rect(a, y - 3, a + 2, y), '#f0cb84') for a in range(x, x + w, 5)]
        q.put(q.ell(20, 26, 3.4, 5), '#a87738'); q.put(q.rect(20, 0, 20, 6), INK); q.put(q.poly((21, 0), (27, 2), (21, 4)), RED[1])
    p.blit(sub(41, 32, castle), 150, 190)
    def sf(q): q.paint(q.poly((8, 1), (10, 6), (15, 6), (11, 9), (13, 14), (8, 11), (3, 14), (5, 9), (1, 6), (6, 6)), ('#ffc0a0', '#ff8a5c', '#d9603c'))
    p.blit(sub(17, 17, sf), 240, 224); p.blit(sub(17, 17, sf), 18, 240)
    return p


def castle():
    H = 270 + EXTRA
    p, rnd = Pix(W, H), random.Random(2)
    dither(p, p.Y < GY, '#7a63d8', '#ffb9c9', 50, GY - 10)
    for _ in range(50): p.dot(rnd.randrange(W), rnd.randrange(0, 110), '#fff3d0')
    for x, y, s in ((40, 110, 1), (400, 84, 1.2), (300, 130, .7)): cloud(p, x, y, s, ('#ffe9f2', '#ffd0e0', '#e9a9cc'))
    st = ('#e9dcf7', '#c6b3e3', '#9b86c2')
    p.paint(wave(p, 178, ((8, 50, 0), (4, 21, 2))), ('#b89be0', '#a184d0', '#8d70bd'))
    def tower(x, w, y, cone=PINK):
        p.paint(p.rect(x, y, x + w, GY), st, d=2, e=3)
        p.paint(p.rect(x - 3, y, x + w + 3, y + 6), st)
        p.paint(p.poly((x - 5, y - 1), (x + w + 5, y - 1), (x + w / 2, y - 34)), cone, d=2, e=2)
        p.put(p.rect(x + w // 2, y - 46, x + w // 2, y - 33), INK); p.put(p.poly((x + w // 2 + 1, y - 46), (x + w // 2 + 11, y - 42), (x + w // 2 + 1, y - 39)), GOLD[1])
        for yy in range(y + 16, GY - 12, 24):
            p.put(p.ell(x + w / 2, yy, 3, 4) | p.rect(x + w // 2 - 3, yy, x + w // 2 + 3, yy + 7), '#ffe98a')
    tower(150, 24, 118); tower(306, 24, 118)
    p.paint(p.rect(166, 142, 314, GY), st, d=2)
    for x in range(166, 314, 14): p.paint(p.rect(x, 134, x + 8, 142), st)
    tower(208, 64, 108, PURP)
    for _ in range(60):
        x, y = rnd.randrange(168, 312), rnd.randrange(146, 200); p.put(p.rect(x, y, x + 5, y), st[2])
    p.put(p.ell(240, 182, 16, 18) | p.rect(224, 182, 256, GY), '#5d3a6e'); p.paint(p.ell(240, 184, 13, 15) | p.rect(227, 184, 253, GY), BROWN); p.put(p.rect(240, 170, 240, GY), BROWN[2])
    p.blit(hd('cream', .6, 'closed', 'smile'), 224, 116)
    for x in list(range(-6, 150, 22)) + list(range(330, 490, 22)):
        p.paint(p.ell(x, 203, 15, 15), ('#8bd67a', '#5cae62', '#3f8552'), d=2)
        p.put(p.ell(x - 4, 197, 1.4) | p.ell(x + 5, 202, 1.4), '#ff9cc4')
    p.put(p.rect(0, GY, W, H), '#d8c6ea')
    for j, (y0, y1) in enumerate(((GY, 212), (213, 223), (224, 238), (239, 258), (259, 283), (284, 312), (313, 340))):  # perspective tiles
        k = .55 + j * .22
        for i in range(-12, 13):
            a = p.poly((240 + i * 40 * k, y0), (240 + (i + 1) * 40 * k, y0), (240 + (i + 1) * 40 * (k + .2), y1), (240 + i * 40 * (k + .2), y1))
            p.put(a & (p.Y >= y0) & (p.Y <= y1), '#e8daf5' if (i + j) % 2 else '#bda6da')
    cp = p.poly((226, GY), (254, GY), (350, H), (130, H)); p.paint(cp, RED); p.put((shift(cp, 3, 0) & ~shift(cp, 5, 0) | shift(cp, -3, 0) & ~shift(cp, -5, 0)) & cp, GOLD[1])
    for x in (116, 352):
        def ban(q): q.paint(q.poly((2, 4), (22, 4), (22, 44), (12, 36), (2, 44)), PURP, d=2); q.put(q.rect(0, 2, 24, 4), GOLD[1]); bone(q, 7, 19, 9, GOLD)
        p.blit(sub(26, 48, ban), x, 150)
    return p


def title():
    import numpy as np
    p, rnd = Pix(W, H), random.Random(12)
    cx, cy = 240, 168
    ang = np.arctan2(p.Y - cy, p.X - cx) / math.pi
    p.put(ALL(p), '#5cc3f5'); p.put(((ang + 1) * 14).astype(int) % 2 == 0, '#7bd1f9')
    for i, c in enumerate(('#ff7d7d', '#ffb35c', '#ffe469', '#86df75', '#6bb6f5', '#b48cf0')):
        r0 = 205 - i * 8
        p.put(p.ell(cx, 214, r0, r0 * .92) & ~p.ell(cx, 214, r0 - 8, (r0 - 8) * .92), c)
    for x, y, s in ((14, 150, 1.6), (410, 148, 1.7), (40, 52, 1), (400, 44, 1.1), (200, 22, .8)): cloud(p, x, y, s)
    p.paint(wave(p, 186, ((10, 50, 1), (4, 19, 0))), ('#c9f0a0', '#a4e07f', '#86cf68'))
    grass(p, wave(p, 206, ((5, 60, 2.4), (2, 17, 1))), ('#a6ec72', '#7fd457', '#58b548'), rnd, 260)
    for _ in range(40):
        x, y = rnd.randrange(6, W - 6), rnd.randrange(222, H - 4)
        flower(p, x, y, rnd.choice(['#ffffff', '#ff9cc4', '#ffe066', '#d7bbfa']), '#ff9a3d')
    tree(p, 34, 224, GREEN, 1.0); tree(p, 452, 222, GREEN, 1.05)
    return p


def room():
    p = Pix(W, H)
    for i, y in enumerate(range(0, GY, 22)):
        p.paint(p.rect(0, y, W, y + 21), ('#ffd79a', '#f6b96d', '#dd9a52'))
        for x in range((i % 2) * 60 + 30, W, 120): p.put(p.rect(x, y, x, y + 21), '#dd9a52')
    p.paint(p.rect(0, GY - 6, W, GY), BROWN)
    for x in range(-200, 700, 34):
        m = p.poly((240 + (x - 240) * .8, GY + 1), (240 + (x + 34 - 240) * .8, GY + 1), (240 + (x + 34 - 240) * 1.3, H), (240 + (x - 240) * 1.3, H))
        p.put(m, '#c98250' if (x // 34) % 2 else '#bd7546')
    p.paint(p.ell(240, 240, 150, 24), TEAL, d=2); p.put(p.ell(240, 240, 134, 19), '#8df0dc'); p.put(p.ell(240, 240, 124, 16), TEAL[1])
    def win(q):
        q.paint(q.rrect(0, 0, 69, 59, 2), CLOTH, d=2); q.put(q.rect(5, 5, 64, 54), '#4b4a9c'); q.put(q.ell(48, 20, 8), '#fff3b8'); q.put(q.ell(52, 17, 7), '#4b4a9c')
        for x, y in ((14, 14), (26, 28), (12, 40), (54, 42), (30, 12)): star(q, x, y, '#ffffff', 2)
        q.put(q.rect(33, 5, 36, 54) | q.rect(5, 28, 64, 31), CLOTH[1])
    p.blit(sub(72, 62, win), 204, 96)
    for x, y, c, e in ((78, 112, 'red', 'happy'), (128, 98, 'tri', 'open'), (318, 98, 'cream', 'closed'), (370, 112, 'sable', 'happy')):
        def fr(q, c=c, e=e): q.paint(q.rect(1, 1, 38, 38), GOLD, d=2); q.put(q.rect(5, 5, 34, 34), '#9ad7f7'); head(q, 20, 23, c, .7, e, 'smile')
        p.blit(sub(41, 41, fr), x, y)
    cols = [PINK, TEAL, GOLD, PURP, GREEN, RED]
    for i, x in enumerate(range(-6, W, 24)):
        y = 70 + int(8 * math.sin(i * .9)); p.put(p.line((x, y), (x + 24, 70 + int(8 * math.sin((i + 1) * .9)))), '#7a4a30')
        p.paint(p.poly((x + 5, y + 2), (x + 19, y + 2), (x + 12, y + 16)), cols[i % 6])
    def bd(q): q.paint(q.ell(38, 20, 36, 15), PURP, d=2); q.paint(q.ell(38, 14, 27, 8), CLOTH, d=1)
    p.blit(sub(78, 38, bd), 34, 186)
    return p


ALL = lambda p: p.rect(0, 0, p.w, p.h)


def ground(kind):
    """96x96 seamless map texture."""
    n, rnd = 96, random.Random(3)
    base, li, da = {'yard': ('#8edb62', '#a6ec72', '#74c74e'), 'beach': ('#ffe3a0', '#fff0c4', '#f0cb84'), 'castle': ('#cdb9e6', '#dccbf0', '#b7a0d6')}[kind]
    p = Pix(n, n, base)
    if kind == 'castle':
        for j in range(4):
            for i in range(4):
                if (i + j) % 2: p.put(p.rect(i * 24, j * 24, i * 24 + 23, j * 24 + 23), li)
        for k in range(0, n, 24): p.put(p.rect(0, k, n, k) | p.rect(k, 0, k, n), da)
    for _ in range(34):
        x, y = rnd.randrange(2, n - 4), rnd.randrange(2, n - 4)
        p.put(p.rect(x, y, x, y + 1) | p.rect(x + 2, y, x + 2, y + 1) if kind == 'yard' else p.rect(x, y, x + 1, y), rnd.choice([li, da]))
    if kind != 'castle':
        for _ in range(4):
            x, y = rnd.randrange(8, n - 8), rnd.randrange(8, n - 8)
            flower(p, x, y, rnd.choice(['#ffffff', '#ff9cc4', '#ffe066'])) if kind == 'yard' else p.paint(p.ell(x, y, 2.4, 1.8), PINK)
    return p


# --- logo ---------------------------------------------------------------
GLYPH = {
    'C': ['.#####', '######', '##....', '##....', '##....', '##....', '######', '.#####'],
    'A': ['.####.', '######', '##..##', '##..##', '######', '######', '##..##', '##..##'],
    'R': ['#####.', '######', '##..##', '##..##', '#####.', '#####.', '##.##.', '##..##'],
    'Y': ['##..##', '##..##', '##..##', '.####.', '..##..', '..##..', '..##..', '..##..'],
    'S': ['.#####', '######', '##....', '#####.', '.#####', '....##', '######', '#####.'],
    'K': ['##..##', '##.##.', '####..', '###...', '####..', '##.##.', '##..##', '##..##'],
    "'": ['##', '##', '.#', '..', '..', '..', '..', '..'],
    'F': ['######', '######', '##....', '#####.', '#####.', '##....', '##....', '##....'],
    'U': ['##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '######', '.####.'],
    'N': ['##..##', '###.##', '######', '######', '##.###', '##..##', '##..##', '##..##'],
    'G': ['.#####', '######', '##....', '##.###', '##.###', '##..##', '######', '.####.'],
    'M': ['##....##', '###..###', '########', '########', '##.##.##', '##....##', '##....##', '##....##'],
    'E': ['######', '######', '##....', '#####.', '#####.', '##....', '######', '######'],
    'D': ['#####.', '######', '##..##', '##..##', '##..##', '##..##', '######', '#####.'],
}


def epx(m):
    """Scale2x: double a bitmap while rounding its corners."""
    import numpy as np
    m = np.pad(m, 1)
    h, w = m.shape
    o = np.zeros((h * 2, w * 2), bool)
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            c, a, b, l, r = m[y, x], m[y - 1, x], m[y + 1, x], m[y, x - 1], m[y, x + 1]
            q = [c] * 4
            if a != b and l != r:
                q = [l if l == a else c, r if a == r else c, l if l == b else c, r if b == r else c]
            o[2 * y:2 * y + 2, 2 * x:2 * x + 2] = [[q[0], q[1]], [q[2], q[3]]]
    return o[2:-2, 2:-2]


def logo():
    import numpy as np
    p = Pix(236, 104)
    def word(t, y, k, ramps, gap, amp):
        gl = []
        for ch in t:
            if ch == ' ': gl.append(None); continue
            m = np.array([[c == '#' for c in r] for r in GLYPH[ch]])
            for _ in range(k): m = epx(m)
            gl.append(m)
        sp = 5 * 2 ** k // 2
        tw = sum((g.shape[1] + gap) if g is not None else sp for g in gl) - gap
        x, full = (p.w - tw) // 2, []
        for i, g in enumerate(gl):
            if g is None: x += sp; continue
            dy = int(round(amp * math.sin(i * 1.25)))
            M = p.none(); h, w = g.shape; M[y + dy:y + dy + h, x:x + w] = g
            full.append((M, ramps[i % len(ramps)], y + dy, h)); x += w + gap
        A = p.none()
        for M, *_ in full: A |= M
        o = A
        for _ in range(2): o = grow(o)
        o2 = grow(o)
        p.put(shift(o2, 0, 2) | shift(o2, 0, 1) | o2, INK); p.put(o, '#ffffff')
        for M, r, yy, h in full:
            p.put(M, r[1]); p.put(M & (p.Y < yy + h * .42), r[0]); p.put(M & ~shift(M, 0, -1 - k // 2), r[2])
            p.put(M & ~shift(M, 0, 1) & (p.Y < yy + 3), '#ffffff')
    OR = ('#ffc35c', '#f5923a', '#c9602a')
    word("CARYSKA'S", 8, 1, [OR], 3, 1.6)
    word('FUN FUN', 33, 2, [(a[0], a[1], a[2]) for a in (PINK, GOLD, TEAL, GOLD, PURP, GREEN, RED)], 6, 2.4)
    word('CARD GAME', 79, 1, [OR], 3, 1.6)
    return p
