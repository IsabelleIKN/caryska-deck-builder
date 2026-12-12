"""One 56x34 illustration per card."""
import math
from pix import Pix, dither
from parts import *
from outfits import *

W, H = 56, 34
ART = {}


def art(name):
    def deco(fn):
        def run():
            p = Pix(W, H)
            fn(p)
            return p
        ART[name] = run
        return fn
    return deco


ALL = lambda p: p.rect(0, 0, W, H)


def rays(p, a, b, cx=28, cy=20, n=9):
    p.put(ALL(p), a)
    for y in range(H):
        for x in range(W):
            if int((math.atan2(y - cy, x - cx) / math.pi + 1) * n) % 2:
                p.dot(x, y, b)


def lawn(p, sky=('#8fdcff', '#c9f1ff'), g=('#8ee06a', '#6cc651', '#4aa044'), y=22):
    dither(p, ALL(p), sky[0], sky[1], 0, y)
    m = p.rect(0, y, W, H)
    p.paint(m, g)
    for x in range(3, W, 9):
        yy = y + 3 + (x * 7) % 7
        p.put(p.rect(x, yy, x, yy + 1) | p.rect(x + 2, yy, x + 2, yy + 1), g[2])


def dots(p, a, b, st=8):
    p.put(ALL(p), a)
    for j, y in enumerate(range(2, H + 4, st)):
        for x in range((j % 2) * st // 2, W, st):
            p.put(p.rect(x, y, x + 1, y + 1), b)


def stripes(p, a, b, w=6):
    p.put(ALL(p), a)
    p.put(((p.X + p.Y) // w) % 2 == 0, b)


def speed(p, y0=6, y1=28, col='#ffffff'):
    for i, y in enumerate(range(y0, y1, 5)):
        x = (i * 13) % 17
        p.put(p.rect(x, y, x + 9 - i % 3 * 2, y), col)


def obj(p, w, h, x, y, fn):
    p.blit(sub(w, h, fn), x, y)


def heart(p, x, y, r=PINK, s=2):
    m = p.ell(x - s, y, s) | p.ell(x + s, y, s) | p.poly((x - 2 * s, y + s * .6), (x + 2 * s, y + s * .6), (x, y + s * 2.6))
    p.paint(m, r)


def ball(p, x, y, r=4):
    m = p.ell(x, y, r)
    p.paint(m, ('#f4ff9a', '#c9ec3c', '#8fb522'), d=1)
    p.put((p.ell(x - r - 1, y, r) & m) & ~p.ell(x - r - 2, y, r), '#ffffff')


def zed(p, x, y, col='#ffffff', s=3):
    p.put(p.rect(x, y, x + s, y) | p.rect(x, y + s, x + s, y + s) | p.line((x, y + s), (x + s, y)), col)


def waves(p, x, y, col='#ffffff', sd=1):
    for r in (4, 8, 12):
        a = p.ell(x, y, r) & ~p.ell(x, y, r - 1)
        p.put(a & ((p.X - x) * sd > abs(p.Y - y) * .9), col)


# ---- starters ----
@art('boop')
def _(p):
    rays(p, '#ffb347', '#ffc76b')
    p.blit(hd('red', 1.05, 'open', 'smile'), -3, -2)
    def paw(q):
        q.paint(q.rrect(8, 4, 26, 12, 3), COATS['cream']['fur'])
        q.paint(q.ell(8, 8, 6.4, 6), COATS['cream']['white'])
        q.put(q.ell(7, 10, 2, 1.6), PINK[1])
        for a, b in ((3, 6), (6, 4), (10, 5)):
            q.put(q.rect(a, b, a + 1, b + 1), PINK[1])
    obj(p, 26, 17, 27, 11, paw)
    star(p, 26, 7, '#ffffff', 3)

@art('fluff')
def _(p):
    dots(p, '#7cc9f5', '#a5defb')
    def c(q):
        m = q.none()
        for a in range(10):
            m |= q.ell(24 + 17 * math.cos(a * .628), 17 + 10 * math.sin(a * .628), 6)
        q.paint(m | q.ell(24, 17, 17, 10), CLOTH, d=2)
    obj(p, 50, 36, 4, 0, c)
    p.blit(hd('cream', .7, 'happy', 'smile'), 10, 1)

@art('bigbork')
def _(p):
    rays(p, '#f2644f', '#ff8a66', 16, 22)
    p.blit(hd('red', 1.05, 'squint', 'bork'), -3, -2)
    waves(p, 30, 22, '#ffffff')
    p.put(p.bits(46, 4, ['##', '##', '##', '##', '..', '##']), '#ffe34d')

@art('tickletoes')
def _(p):
    dots(p, '#ff9fc6', '#ffbcd8')
    def foot(q):
        q.paint(q.ell(15, 16, 12, 11), COATS['red']['white'], d=2)
        q.paint(q.ell(15, 19, 6, 5), PINK)
        for x, y in ((6, 12), (12, 8), (19, 8), (25, 12)):
            q.paint(q.ell(x, y, 2.2, 2.6), PINK)
    obj(p, 31, 30, 1, 5, foot)
    def fe(q):
        q.put(q.line((2, 24), (20, 4), w=1), '#1b8a86')
        m = q.poly((7, 18), (12, 6), (22, 1), (21, 10), (12, 18))
        q.paint(m, TEAL, d=1); q.put(q.line((4, 22), (19, 4)), '#ffffff')
    obj(p, 25, 28, 29, 3, fe)

@art('flop')
def _(p):
    lawn(p, y=24)
    q = mini('cream', 'loaf', 0, 'happy', 'smile')
    p.blit(q, 10, -4)
    for x, r in ((6, 4), (14, 3), (40, 3), (49, 4)):
        obj(p, 12, 12, x - 6, 22, lambda q, r=r: q.paint(q.ell(6, 6, r, r * .7), CLOTH))
    for x in (14, 28, 41):
        p.put(p.rect(x, 1, x, 4), '#ffffff')

# ---- common ----
@art('quicklap')
def _(p):
    lawn(p); speed(p, 5, 20)
    p.blit(mini('red', 'run', 1, 'happy', 'pant'), 14, -1)

@art('doubleboop')
def _(p):
    stripes(p, '#ffd04f', '#ffdf7d')
    p.blit(hd('red', .78, 'happy', 'smile'), -3, 2)
    q = hd('tri', .78, 'happy', 'smile'); p.blit(q, 21, 2)
    star(p, 28, 22, '#ffffff', 4); star(p, 28, 6, '#ff6f8b', 3)

@art('tailwag')
def _(p):
    dots(p, '#8fe0c5', '#b4f0db')
    p.blit(butt('red', .95), 9, 2)
    for sd in (-1, 1):
        for r in (6, 9):
            a = p.ell(28, 11, r, r) & ~p.ell(28, 11, r - 1, r - 1)
            p.put(a & ((p.X - 28) * sd > 4) & (p.Y < 10), '#ffffff')

@art('sniff')
def _(p):
    lawn(p, y=14)
    p.blit(hd('sable', .95, 'closed', 'flat'), -2, -3)
    for i, (x, y) in enumerate(((36, 24), (41, 20), (46, 23), (50, 18))):
        p.put(p.ell(x, y, 1.6, 1.2), '#8a5f3f')
        p.put(p.rect(x - 1, y - 3, x - 1, y - 3) | p.rect(x + 1, y - 3, x + 1, y - 3), '#8a5f3f')
    for x, y in ((33, 16), (35, 10)):
        p.put(p.line((x, y), (x + 2, y - 2), (x + 4, y), (x + 6, y - 2)), '#ffffff')

@art('buttbump')
def _(p):
    rays(p, '#ff9f6b', '#ffb98c', 34, 18)
    p.blit(butt('cream', .95), 14, 2)
    for a in range(0, 360, 45):
        x, y = 47 + 6 * math.cos(math.radians(a)), 12 + 6 * math.sin(math.radians(a))
        p.put(p.line((47, 12), (x, y)), '#ffffff')
    star(p, 47, 12, '#ffe34d', 3); star(p, 6, 8, '#ffffff', 3); star(p, 9, 25, '#ffe34d', 2)

@art('awoo')
def _(p):
    dither(p, ALL(p), '#4b3b8f', '#8f6bd0', 0, 34)
    p.put(p.ell(44, 9, 7), '#fff3b8'); p.put(p.ell(46, 8, 1.5) | p.ell(42, 12, 1), '#e8d58c')
    for x, y in ((8, 4), (30, 3), (24, 10), (52, 22)): p.dot(x, y, '#ffffff')
    p.put(p.ell(20, 40, 34, 14), '#33286b')
    p.blit(hd('tri', .85, 'closed', 'bork'), 2, -1)
    waves(p, 26, 18, '#d9c5ff')

@art('puppyeyes')
def _(p):
    dots(p, '#ffc3da', '#ffd8e7')
    def x(q, cx, cy):
        for sd in (-1, 1):
            q.put(q.rrect(cx + sd * 8 - 4, cy - 3, cx + sd * 8 + 4, cy + 6, 2), '#2a1626')
            q.put(q.rect(cx + sd * 8 - 3, cy - 2, cx + sd * 8 - 1, cy), '#ffffff')
            q.put(q.rect(cx + sd * 8 + 1, cy + 3, cx + sd * 8 + 2, cy + 4), '#ffffff')
            q.put(q.rect(cx + sd * 8 - 2, cy + 5, cx + sd * 8 + 2, cy + 5), '#7fc4ff')
    p.blit(hd('red', 1.15, 'open', 'flat', 'back', x), 1, -5)
    heart(p, 5, 6); heart(p, 50, 25)

@art('fetch')
def _(p):
    lawn(p)
    p.blit(mini('red', 'run', 2, 'open', 'pant'), 2, -1)
    obj(p, 11, 11, 42, 3, lambda q: ball(q, 5, 5))
    for i, (x, y) in enumerate(((40, 12), (36, 15), (39, 17))): p.put(p.rect(x, y, x + 2, y), '#ffffff')

@art('feather')
def _(p):
    stripes(p, '#c9a4f5', '#d7bbfa')
    p.blit(hd('cream', .85, 'squint', 'pant'), -2, 1)
    def fe(q):
        m = q.poly((3, 22), (5, 8), (14, 1), (20, 6), (13, 17))
        q.paint(m, PINK, d=1); q.put(q.line((1, 25), (15, 4)), '#ffffff')
    obj(p, 24, 28, 30, 2, fe)
    for x, y in ((30, 8), (28, 28)): p.put(p.line((x, y), (x + 2, y - 2), (x + 4, y)), '#ffffff')

@art('loaf')
def _(p):
    dots(p, '#f7d08a', '#fbe0ab')
    def l(q):
        m = q.rrect(3, 10, 40, 28, 4) | q.ell(10, 10, 8, 6) | q.ell(22, 8, 10, 6) | q.ell(34, 10, 8, 6)
        q.paint(m, BREAD, d=2)
        q.paint(q.rrect(6, 12, 37, 25, 3), CRUMB)
        head(q, 22, 18, 'red', .62, 'closed', 'smile')
    obj(p, 44, 31, 6, 2, l)

@art('stick')
def _(p):
    lawn(p)
    p.blit(mini('sable', 'stand', 0, 'open', 'flat'), 9, 0)
    def st(q):
        q.paint(q.line((1, 8), (50, 5), w=4), BROWN)
        q.paint(q.line((36, 6), (43, 1), w=2), BROWN); q.paint(q.ell(45, 2, 3, 2), GREEN)
    obj(p, 53, 13, 1, 15, st)

@art('sprint')
def _(p):
    p.put(ALL(p), '#5fc7ee'); p.paint(p.rect(0, 23, W, H), ('#ff9a6b', '#f2714f', '#cf5440'))
    for x in range(0, W, 12): p.put(p.rect(x, 28, x + 6, 29), '#ffffff')
    speed(p, 4, 20)
    p.blit(mini('tri', 'run', 1, 'open', 'pant', RED), 13, -1)

@art('warmup')
def _(p):
    stripes(p, '#ffa94d', '#ffbb70')
    p.blit(hd('sable', .9, 'open', 'bork'), 0, 0)
    waves(p, 29, 20, '#ffffff')

# ---- uncommon ----
@art('chase')
def _(p):
    lawn(p, y=8)
    a = p.ell(28, 19, 21, 11) & ~p.ell(28, 19, 18, 8.5)
    p.put(a, '#ffffff')
    p.put(p.ell(28, 19, 14, 6), '#4aa044')
    p.blit(mini('red', 'run', 1, 'wide', 'pant'), 10, -5)

@art('sploot')
def _(p):
    dots(p, '#7fd6c8', '#9fe6da')
    p.paint(p.ell(28, 20, 27, 13), ('#ffd1e3', '#ff9cc4', '#e0709f'))
    p.blit(sploot('red'), 5, 2)

@art('borkx3')
def _(p):
    rays(p, '#e8463f', '#f7685c')
    for i, (c, x) in enumerate((('tri', -5), ('cream', 31), ('red', 13))):
        p.blit(hd(c, .72, 'squint', 'bork'), x, 5 if i < 2 else 1)

@art('stretch')
def _(p):
    dither(p, ALL(p), '#ffcf6b', '#ff9d7a', 0, 34)
    p.paint(p.rect(0, 27, W, H), PURP)
    def b(q):
        c = COATS['red']
        q.paint(q.poly((4, 6), (14, 3), (34, 16), (38, 24), (24, 24), (12, 18), (5, 16)), c['fur'], d=2)
        q.paint(q.rect(6, 14, 10, 25), c['fur']); q.paint(q.rect(6, 22, 10, 25), c['white'])
        q.paint(q.rrect(26, 22, 46, 25, 1), c['white'])
        q.paint(q.ell(5, 9, 3, 4), c['white'])
        head(q, 37, 15, 'red', .55, 'happy', 'smile')
    obj(p, 50, 28, 2, 2, b)

@art('puppypal')
def _(p):
    lawn(p)
    p.blit(mini('cream', 'stand', 0, 'happy', 'pant'), 8, 0)
    heart(p, 47, 7); heart(p, 7, 10, RED)

@art('snack')
def _(p):
    p.put(ALL(p), '#3b3564')
    p.put(p.poly((20, 0), (36, 0), (54, 34), (2, 34)), '#6a5f9e')
    p.blit(hd('red', .8, 'wide', 'smile'), 9, 4)
    obj(p, 24, 12, 16, 22, lambda q: bone(q, 5, 5, 13, GOLD))

@art('bellyrub')
def _(p):
    dots(p, '#ffd86b', '#ffe593')
    def b(q):
        c = COATS['red']
        q.paint(q.rrect(3, 12, 36, 27, 7), c['fur'], d=2)
        q.paint(q.ell(18, 16, 13, 6), c['white'])
        for x in (6, 27):
            q.paint(q.rrect(x, 4, x + 4, 15, 1), c['white']); q.put(q.rect(x + 1, 5, x + 3, 6), PINK[1])
        head(q, 41, 18, 'red', .6, 'happy', 'pant')
    obj(p, 54, 32, 0, 2, b)
    for a in (0, 1): heart(p, 18 + a * 9, 6 + a * 3)

@art('squirrel')
def _(p):
    rays(p, '#8bd65a', '#a6e67a')
    p.blit(hd('red', .85, 'wide', 'bork'), -2, 1)
    def s(q):
        q.paint(q.ell(18, 8, 5, 8), BROWN); q.paint(q.ell(8, 14, 5, 7), BROWN); q.paint(q.ell(6, 7, 4.4, 4), BROWN)
        q.paint(q.ell(7, 16, 2.6, 4), BREAD); q.put(q.rect(4, 6, 5, 7), INK); q.paint(q.poly((6, 4), (8, 0), (9, 4)), BROWN)
    obj(p, 26, 24, 29, 8, s)
    p.put(p.bits(30, 2, ['##', '##', '##', '..', '##']), '#e8463f')

@art('tornado')
def _(p):
    dither(p, ALL(p), '#a97be8', '#f09fd8', 0, 34)
    for i, (w, y) in enumerate(((22, 4), (18, 9), (14, 14), (10, 19), (7, 24), (4, 29))):
        x = 28 + (-2, 2, -1, 2, -1, 1)[i]
        m = p.ell(x, y, w, 2.6)
        p.paint(m, ('#ffffff', '#d9efff', '#9fc3ee'))
    p.blit(mini('cream', 'loaf', 0, 'squint', 'bork'), 11, -10)
    for x, y, r in ((6, 22, PINK), (48, 24, TEAL), (4, 8, GOLD), (51, 10, PINK)):
        p.paint(p.ell(x, y, 3, 1.4), r)

@art('puddle')
def _(p):
    lawn(p, y=12)
    p.paint(p.ell(28, 25, 25, 7), BROWN)
    p.blit(hd('mud', .85, 'happy', 'pant'), 8, -2)
    p.paint(p.ell(28, 31, 25, 5), ('#b07a4c', '#7f5130', '#5d3a24'))
    for x, y, r in ((6, 10, 2), (49, 8, 3), (45, 17, 2), (10, 18, 1.5)): p.paint(p.ell(x, y, r), BROWN)

@art('heel')
def _(p):
    stripes(p, '#6ea8f0', '#86b9f7')
    p.put(p.ell(28, 34, 24, 8), '#4d86d0')
    def b(q):
        y = sit(q, 17, 29, 'red', .62)
        head(q, 17, y + 1, 'red', .66, 'closed', 'smile')
    obj(p, 35, 32, 10, 1, b)
    def r(q):
        q.paint(q.poly((3, 8), (1, 17), (5, 15), (8, 17), (8, 8)), RED); q.paint(q.ell(5, 6, 4.4), GOLD)
    obj(p, 12, 20, 43, 7, r)

@art('frisbee')
def _(p):
    lawn(p, y=26)
    p.blit(mini('tri', 'run', 1, 'open', 'bork'), 4, -5)
    obj(p, 18, 10, 37, 2, lambda q: (q.paint(q.ell(8, 4, 7, 2.8), RED), q.put(q.ell(8, 4, 3, 1), '#ffffff')))
    for y in (6, 9): p.put(p.rect(52, y, 55, y), '#ffffff')
    p.put(p.ell(22, 30, 9, 1.6), '#3a8a3d')

@art('herding')
def _(p):
    lawn(p, y=16)
    def s(q):
        for x in (6, 11): q.put(q.rect(x, 11, x + 1, 14), INK)
        m = q.ell(8, 8, 6, 4.6); q.paint(m, CLOTH, d=2); q.paint(q.ell(15, 6, 2.6, 3), BLACK); q.dot(16, 5, '#ffffff')
    for x, y in ((33, 2), (36, 14), (22, 8)): obj(p, 20, 17, x, y, s)
    p.blit(mini('red', 'run', 1, 'open', 'bork'), -6, 1)

@art('dig')
def _(p):
    lawn(p, y=12)
    p.paint(p.ell(34, 27, 19, 8), BROWN); p.put(p.ell(34, 28, 13, 5), '#4d2f22')
    p.blit(butt('red', .75), 18, -2)
    p.paint(p.ell(34, 33, 20, 4), ('#b07a4c', '#8a5a36', '#5d3a24'))
    for x, y, r in ((6, 8, 2.4), (12, 15, 3), (4, 20, 2), (14, 5, 1.6)): p.paint(p.ell(x, y, r), BROWN)

@art('tug')
def _(p):
    stripes(p, '#ff8f7a', '#ffa592')
    a = hd('red', .72, 'grump', 'flat'); b = hd('tri', .72, 'grump', 'flat')
    p.blit(a, -6, 2); p.blit(b, 27, 2, True)
    def r(q):
        q.paint(q.rect(1, 3, 22, 6), TEAL)
        for x in range(2, 22, 4): q.put(q.line((x, 6), (x + 2, 3)), '#ffffff')
        for x in (4, 18): q.paint(q.ell(x, 4.5, 2.4, 3.4), GOLD)
    obj(p, 25, 10, 16, 18, r)

# ---- rare ----
@art('zoomode')
def _(p):
    for i, c in enumerate(('#ff6f6f', '#ffb04d', '#ffe45c', '#7fdc6a', '#5cb8f5', '#a97be8')):
        p.put(p.rect(0, i * 6 - 1, W, i * 6 + 5), c)
    speed(p, 3, 32)
    p.blit(mini('red', 'run', 1, 'star', 'pant'), 14, -2)

@art('puppyparty')
def _(p):
    dots(p, '#b98bf0', '#ffd94a', 9)
    p.blit(mini('cream', 'stand', 0, 'happy', 'pant'), -7, 0)
    p.blit(mini('tri', 'stand', 0, 'happy', 'pant'), 25, 0)
    p.blit(mini('red', 'stand', 0, 'happy', 'pant'), 9, -1)

@art('school')
def _(p):
    p.put(ALL(p), '#2f7d5b'); p.put(p.rect(0, 0, W, 1) | p.rect(0, 25, W, 27), BROWN[0])
    p.put(p.bits(5, 5, ['.#...#...###.', '#.#.###....#.', '###..#...##..', '#.#.......#..', '........##...']), '#d8ffe9')
    p.put(p.rect(0, 28, W, H), BROWN[1])
    def b(q):
        head(q, 15, 18, 'red', .7, 'open', 'smile')
        specs(q, 15, 18, '#5a3040')
        m = q.poly((15, 2), (27, 7), (15, 12), (3, 7)); q.seam(m, INK); q.paint(m, BLACK)
        q.put(q.line((24, 7), (25, 13)), GOLD[1])
    obj(p, 31, 32, 22, 2, b)

@art('decree')
def _(p):
    rays(p, '#8a55d6', '#9d6ce6')
    def c(q, cx, cy):
        m = q.rect(cx - 8, cy - 13, cx + 8, cy - 9) | q.poly((cx - 8, cy - 10), (cx - 9, cy - 19), (cx - 3, cy - 13)) | q.poly((cx - 5, cy - 10), (cx, cy - 21), (cx + 5, cy - 10)) | q.poly((cx + 8, cy - 10), (cx + 9, cy - 19), (cx + 3, cy - 13))
        q.seam(m, INK); q.paint(m, GOLD); q.put(q.rect(cx - 1, cy - 12, cx + 1, cy - 11), RED[1])
    p.blit(hd('red', .95, 'closed', 'smile', 'up', c), 5, 1)
    star(p, 6, 8, r=3); star(p, 50, 10, r=3); star(p, 48, 27, r=2); star(p, 8, 26, r=2)

@art('megabork')
def _(p):
    rays(p, '#ffe34d', '#ff8a3d', 28, 22, 12)
    p.blit(hd('red', 1.2, 'squint', 'bork'), 0, -9)

@art('burrito')
def _(p):
    dots(p, '#9ad7f7', '#bfe8fc')
    def b(q):
        m = q.rrect(2, 8, 40, 26, 8)
        q.paint(m, PINK, d=2)
        for x in range(6, 34, 8): q.put(m & (q.X >= x) & (q.X < x + 3), '#ffffff')
        q.put(q.line((4, 25), (30, 9)) & m, PINK[2])
        head(q, 36, 16, 'red', .68, 'closed', 'smile')
    obj(p, 52, 32, 2, 1, b)
    zed(p, 8, 2, '#ffffff', 3); zed(p, 3, 7, '#ffffff', 2)

@art('laugh')
def _(p):
    rays(p, '#ff79ae', '#ff97c1')
    p.blit(hd('cream', 1.0, 'happy', 'bork'), 4, -2)
    for x, y in ((3, 6), (46, 4), (45, 20)):
        p.put(p.bits(x, y, ['#.#', '###', '#.#']), '#ffffff'); p.put(p.bits(x + 4, y, ['.#.', '###', '#.#']), '#ffffff')

@art('cloudbutt')
def _(p):
    dither(p, ALL(p), '#6bb8f5', '#c5ecff', 0, 34)
    def c(q):
        m = q.ell(10, 12, 8, 6) | q.ell(22, 9, 10, 8) | q.ell(35, 11, 9, 7) | q.ell(45, 14, 6, 4) | q.rrect(4, 11, 50, 18, 3)
        q.paint(m, CLOTH, d=2)
    p.blit(butt('red', .85), 11, -1)
    obj(p, 54, 21, 1, 17, c)

@art('goodest')
def _(p):
    rays(p, '#ffd94a', '#ffe88a')
    p.blit(hd('red', .95, 'star', 'pant'), 5, -3)
    def r(q):
        q.paint(q.poly((3, 10), (2, 18), (6, 15), (10, 18), (9, 10)), BLUE); q.paint(q.ell(6, 6, 5), BLUE); q.paint(q.ell(6, 6, 3), CLOTH)
        q.put(q.bits(5, 4, ['.#', '##', '.#', '.#', '##']), INK)
    obj(p, 14, 20, 41, 13, r)

@art('tennisballs')
def _(p):
    p.put(ALL(p), '#4aa7d8')
    p.blit(hd('sable', .8, 'star', 'pant'), 9, -4)
    for i, (x, y) in enumerate(((2, 24), (11, 27), (20, 25), (29, 27), (38, 24), (46, 27), (6, 18), (43, 18))):
        obj(p, 11, 11, x - 2, y - 3, lambda q: ball(q, 5, 5, 4))

@art('giggles')
def _(p):
    stripes(p, '#ffcf4d', '#ffdc78')
    p.blit(hd('tri', .7, 'happy', 'bork'), -4, 3); p.blit(hd('cream', .7, 'happy', 'bork'), 27, 3)
    for x, y in ((25, 4), (29, 9), (25, 14)): p.put(p.line((x, y), (x + 2, y - 2), (x + 4, y), (x + 6, y - 2)), '#e0567f')

# ---- tokens & junk ----
@art('tennisball')
def _(p):
    lawn(p)
    obj(p, 25, 25, 16, 5, lambda q: ball(q, 12, 12, 10))

@art('mud')
def _(p):
    p.put(ALL(p), '#c99d6f')
    m = p.ell(27, 18, 15, 10) | p.ell(12, 22, 6, 4) | p.ell(44, 13, 6, 5) | p.ell(40, 27, 5, 3)
    p.paint(m, BROWN, d=2)
    p.put(p.ell(27, 20, 5, 4) | p.ell(19, 15, 2) | p.ell(25, 12, 2) | p.ell(31, 12, 2) | p.ell(36, 16, 2), '#5d3a24')

@art('burr')
def _(p):
    p.put(ALL(p), '#b9c98a')
    def b(q):
        for a in range(0, 360, 24):
            x, y = 13 + 11 * math.cos(math.radians(a)), 13 + 11 * math.sin(math.radians(a))
            q.put(q.line((13, 13), (x, y)), '#6a7a35')
        q.paint(q.ell(13, 13, 8), ('#c6cf72', '#96a548', '#67752f'), d=2)
        q.put(q.rect(9, 11, 10, 13) | q.rect(15, 11, 16, 13), INK); q.put(q.rect(11, 16, 14, 16), INK)
    obj(p, 28, 28, 14, 3, b)
