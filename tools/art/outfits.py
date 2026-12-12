"""Costumes. Each class may define back / mid / front hooks drawn around the corgi."""
from pix import Pix, grow, shift
from corgi import INK, head, COATS, corgi

RED = ('#ff8a7a', '#e8463f', '#b32b3a')
BLUE = ('#8fd0ff', '#3f8fe0', '#2a62ad')
TEAL = ('#8df0dc', '#2fbfae', '#1b8a86')
GOLD = ('#fff3a0', '#ffc933', '#d98f1c')
PURP = ('#c59bff', '#8a55d6', '#5d349f')
GREEN = ('#b6ee7a', '#63bf45', '#3a8a3d')
METAL = ('#ffffff', '#c3cede', '#8794ad')
BLACK = ('#5b5468', '#37303f', '#231d2a')
CLOTH = ('#ffffff', '#f3f0f5', '#cfc8da')
BROWN = ('#c98f5a', '#96623a', '#6a4128')
PINK = ('#ffc2dc', '#ff79ae', '#d24a86')
TERRA = ('#f0a070', '#cf6b45', '#9c4632')
BONE = ('#ffffff', '#fff1d6', '#d9bf9d')


def flower(p, x, y, petal='#ffffff', mid='#ffc933'):
    for dx, dy in ((-2, 0), (2, 0), (0, -2), (0, 2)):
        p.put(p.rect(x + dx - 1, y + dy - 1, x + dx, y + dy), petal)
    p.put(p.rect(x - 1, y - 1, x, y), mid)


def star(p, x, y, col='#ffd94a', r=2):
    p.put(p.ell(x, y, r - .3, 0) | p.ell(x, y, 0, r - .3) | p.ell(x, y, max(.3, r - 1.4)), col)


def bone(p, x, y, l=10, ramp=BONE):
    m = p.rect(x + 1, y - 1, x + l - 1, y + 1)
    for ex in (x, x + l):
        m |= p.ell(ex, y - 2, 1.3) | p.ell(ex, y + 2, 1.3)
    p.paint(m, ramp)


def collar(p, g, ramp, tag=None):
    hx, hy = g['hx'], g['hy']
    m = p.ell(hx - 2, hy + 9, 11, 5) & ~p.ell(hx - 2, hy + 6, 12, 5)
    p.paint(m, ramp)
    if tag:
        t = p.ell(hx - 1, hy + 15, 2.2)
        p.paint(t, tag)


class Collar:
    def __init__(s, ramp, tag=GOLD): s.r, s.t = ramp, tag
    def mid(s, p, g): collar(p, g, s.r, s.t)


class Bandana:
    def __init__(s, ramp): s.r = ramp
    def mid(s, p, g):
        collar(p, g, s.r)
        x, y = g['hx'] - 2, g['hy']
        m = p.poly((x - 9, y + 12), (x + 9, y + 12), (x + 1, y + 22))
        p.paint(m, s.r)
        for dx, dy in ((-4, 14), (2, 15), (0, 18)):
            p.dot(x + dx, y + dy, '#ffffff')


class Bow:
    def __init__(s, ramp): s.r = ramp
    def front(s, p, g):
        x, y = g['hx'] + 9, g['hy'] - 10
        m = p.poly((x, y), (x - 6, y - 4), (x - 6, y + 4)) | p.poly((x, y), (x + 6, y - 4), (x + 6, y + 4))
        p.seam(m, INK)
        p.paint(m, s.r)
        p.paint(p.rrect(x - 1, y - 2, x + 1, y + 2, 1), (s.r[0], s.r[0], s.r[1]))


class Party:
    def mid(s, p, g):
        collar(p, g, PURP)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        m = p.poly((x - 7, y - 8), (x + 7, y - 8), (x + 1, y - 26), (x - 1, y - 26))
        p.seam(m, INK)
        p.paint(m, PINK)
        for k in range(3):
            p.put(p.line((x - 7, y - 10 - k * 6), (x + 7, y - 15 - k * 6), w=2) & m, GOLD[1])
        b = p.ell(x, y - 27, 2.2)
        p.paint(b, TEAL)


class Bee:
    def back(s, p, g):
        w = p.ell(g['bx'] + 15, g['by'] - 24 + g['f'] % 2, 6, 9) | p.ell(g['bx'] + 25, g['by'] - 24 - g['f'] % 2, 6, 9)
        p.paint(w, ('#ffffff', '#d6f3ff', '#9fd4ee'))
    def mid(s, p, g):
        b = g['body']
        p.paint(b, GOLD, d=2)
        for x in (g['bx'] + 5, g['bx'] + 15, g['bx'] + 25):
            p.put(p.rect(x, 0, x + 4, 99) & b, BLACK[1])
        p.put(p.poly((g['bx'] - 1, g['by'] - 12), (g['bx'] - 7, g['by'] - 8), (g['bx'] - 1, g['by'] - 5)), BLACK[1])
        for x in (g['bx'] + 3, g['bx'] + 24):
            p.paint(p.rrect(x, g['by'] - 2, x + 5, g['gy'], 1), BLACK)
        collar(p, g, BLACK)
    def front(s, p, g):
        x, y = g['hx'], g['top']
        for sd in (-1, 1):
            p.put(p.line((x + sd * 2, y + 1), (x + sd * 3, y - 6), (x + sd * 5, y - 9), w=1), INK)
            p.paint(p.ell(x + sd * 5, y - 10, 1.8), GOLD)


class Sprout:
    def mid(s, p, g): collar(p, g, GREEN)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        p.put(p.line((x, y - 18), (x - 1, y - 24), w=2), GREEN[2])
        p.paint(p.ell(x + 4, y - 21, 2.6, 1.4), GREEN)
        fl = p.none()
        for dx, dy in ((-3, 0), (3, 0), (0, -3), (0, 3)):
            fl |= p.ell(x - 1 + dx, y - 27 + dy, 1.8)
        p.paint(fl, PINK)
        p.put(p.ell(x - 1, y - 27, 1.3), GOLD[1])
        pot = p.poly((x - 7, y - 16), (x + 7, y - 16), (x + 5, y - 8), (x - 5, y - 8))
        rim = p.rrect(x - 8, y - 18, x + 8, y - 15, 1)
        p.seam(pot | rim, INK)
        p.paint(pot, TERRA); p.paint(rim, TERRA)


class Puddle:
    def mid(s, p, g):
        for x, y, r in ((24, 42, 3), (34, 47, 2), (19, 50, 2)):
            p.put(p.ell(x, y, r, r * .8) & g['body'], '#5f3d28')
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        cap = p.ell(x, y - 7, 10, 4.5) | p.rrect(x - 8, y - 6, x - 5, y + 0, 1) | p.rrect(x + 4, y - 6, x + 6, y - 2, 1)
        p.paint(cap, ('#8a5f3f', '#6b4530', '#4d2f22'))
        lf = p.ell(x + 4, y - 13, 5, 2.4)
        p.seam(lf, INK)
        p.paint(lf, GREEN)
        p.put(p.line((x, y - 12), (x + 8, y - 14)), GREEN[2])


class Digger:
    def back(s, p, g):
        x, y = g['bx'] + 6, g['by'] - 18
        p.put(p.line((x + 18, y + 14), (x - 4, y - 14), w=3), BROWN[1])
        sh = p.ell(x - 7, y - 17, 5, 6)
        p.paint(sh, METAL)
    def mid(s, p, g):
        collar(p, g, GOLD)
        b = g['body']
        v = b & p.rect(g['bx'] + 14, 0, g['bx'] + 27, 99)
        p.paint(v, ('#ffb27a', '#ff7a2e', '#cc5318'))
        p.put(b & p.rect(g['bx'] + 19, 0, g['bx'] + 21, 99), '#fff59a')
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        m = (p.ell(x, y - 8, 11, 9) & (p.Y <= y - 7)) | p.rrect(x - 13, y - 8, x + 13, y - 6, 1)
        p.seam(m, INK)
        p.paint(m, GOLD, d=1)
        p.put(p.rect(x - 1, y - 16, x + 1, y - 9), GOLD[0])
        l = p.ell(x, y - 10, 3.2)
        p.seam(l, INK); p.paint(l, ('#ffffff', '#fffbd0', '#ffe98a'))


class Chef:
    def mid(s, p, g):
        collar(p, g, RED)
        x, y = g['hx'] - 3, g['hy'] + 14
        p.paint(p.poly((x - 5, y), (x + 5, y), (x, y + 7)), RED)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        m = p.ell(x - 6, y - 20, 5.5) | p.ell(x + 6, y - 20, 5.5) | p.ell(x, y - 23, 6.5) | p.rect(x - 7, y - 18, x + 7, y - 8)
        p.seam(m, INK)
        p.paint(m, CLOTH, d=2, e=2)
        p.put(p.rect(x - 7, y - 11, x + 7, y - 9), '#ff79ae')
        for dx in (-3, 2):
            p.put(p.rect(x + dx, y - 19, x + dx, y - 14), CLOTH[2])
        # little moustache
        for sd in (-1, 1):
            p.put(p.line((x + sd, y + 5), (x + sd * 5, y + 5), (x + sd * 7, y + 3), w=2), '#4a2a1c')


class Surfer:
    def back(s, p, g):
        b = p.ell(24, 34, 7, 30)
        p.paint(b, TEAL)
        p.put(b & p.rect(23, 0, 25, 99), '#ffffff')
        p.put(b & (p.Y > 12) & (p.Y < 17), PINK[1])
    def mid(s, p, g):
        x, y = g['hx'] - 2, g['hy']
        for i, cx in enumerate(range(-9, 10, 4)):
            flower(p, x + cx, y + 13 + (3 if abs(cx) < 5 else 1 if abs(cx) < 8 else -1), ['#ff79ae', '#ffffff', '#ffc933'][i % 3], '#ff7a2e')
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        m = p.rrect(x - 11, y - 2, x - 2, y + 3, 2) | p.rrect(x + 2, y - 2, x + 11, y + 3, 2) | p.rect(x - 11, y - 2, x + 11, y - 1)
        p.paint(m, ('#5b4a80', '#2a1c3c', '#1c1028'))
        for sx in (x - 9, x + 4):
            p.put(p.line((sx, y + 1), (sx + 2, y - 1)), '#ff9de0')


class Lobster:
    def back(s, p, g):
        for x, y, f in ((8, 22, -1), (70, 40, 1)):
            pass
        a = p.line((16, 40), (9, 30), w=4)
        p.paint(a, RED)
        cl = (p.ell(8, 20, 7, 8)) & ~p.poly((8, 20), (5, 8), (12, 8))
        p.paint(cl, RED, d=2)
    def mid(s, p, g):
        b = g['body']
        p.paint(b, RED, d=2)
        for x in range(g['bx'] + 4, g['bx'] + 32, 7):
            p.put(b & p.rect(x, 0, x, 99), RED[2])
        for x in (g['bx'] + 3, g['bx'] + 24):
            p.paint(p.rrect(x, g['by'] - 2, x + 5, g['gy'], 1), RED)
        collar(p, g, RED)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        m = (p.ell(x, y - 4, 12.5, 8) & (p.Y <= y - 5))
        p.paint(m, RED)
        for sd in (-1, 1):
            p.put(p.line((x + sd * 4, y - 11), (x + sd * 5, y - 18), w=2), RED[1])
            e = p.ell(x + sd * 5, y - 19, 2.6)
            p.seam(e, INK); p.paint(e, CLOTH); p.put(p.rect(x + sd * 5, y - 20, x + sd * 5 + 1, y - 19), INK)
        cl = p.ell(67, 50, 7, 7) & ~p.poly((67, 50), (76, 45), (76, 52))
        p.seam(cl, INK); p.paint(cl, RED, d=2)


class Snorkel:
    def mid(s, p, g):
        collar(p, g, BLUE)
        for x in (g['bx'] + 2, g['bx'] + 23):
            p.paint(p.rrect(x, g['gy'] - 2, x + 10, g['gy'], 1), GOLD)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        p.put(p.line((x + 14, y + 4), (x + 16, y - 4), (x + 16, y - 19), w=3), GOLD[1])
        p.put(p.rect(x + 14, y - 21, x + 17, y - 18), RED[1])
        fr = p.rrect(x - 12, y - 4, x + 12, y + 4, 3)
        gl = p.rrect(x - 10, y - 2, x + 10, y + 2, 2)
        p.paint(fr & ~gl, BLUE)
        for dx in (-9, 4):
            p.put(p.line((x + dx, y + 2), (x + dx + 4, y - 2)) & gl, '#ffffff')


class Pirate:
    def mid(s, p, g):
        b = g['body']
        for x in range(g['bx'] + 9, g['bx'] + 30, 6):
            p.put(b & p.rect(x, 0, x + 2, 99) & (p.Y < g['by'] - 1), '#ffffff')
        collar(p, g, RED)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        m = p.ell(x, y - 4, 13, 8) & (p.Y <= y - 4)
        p.paint(m, RED)
        for dx, dy in ((-6, -7), (0, -9), (6, -7)):
            p.put(p.rect(x + dx, y + dy, x + dx + 1, y + dy + 1), '#ffffff')
        k = p.ell(x - 14, y - 3, 2.4) | p.poly((x - 14, y - 2), (x - 20, y + 3), (x - 15, y + 4))
        p.paint(k, RED)
        p.put(p.line((x - 12, y - 4), (x + 12, y + 1)), INK)
        p.put(p.rrect(x + 3, y - 1, x + 9, y + 4, 1), INK)


class Lifeguard:
    def mid(s, p, g):
        x, y = g['bx'] + 19, g['by'] - 8
        r = p.ell(x, y, 8, 15) & ~p.ell(x - 1, y, 2, 9)
        p.seam(r, INK)
        p.paint(r, RED, d=2)
        for yy in (y - 13, y + 8):
            p.put(r & p.rect(0, yy, 99, yy + 4), '#ffffff')
        p.put(r & p.rect(0, y - 3, 99, y + 1), '#ffffff')
        collar(p, g, GOLD, METAL)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        v = p.ell(x, y - 7, 13, 4)
        p.seam(v, INK); p.paint(v, RED)
        t = p.ell(x, y - 8, 9, 7) & (p.Y <= y - 8)
        p.seam(t, INK); p.paint(t, CLOTH)
        p.put(p.rect(x - 1, y - 14, x, y - 9) | p.rect(x - 3, y - 12, x + 2, y - 11), RED[1])


class Shark:
    R = ('#b7cfe6', '#7d9cc0', '#557096')
    def back(s, p, g):
        x, y = g['bx'], g['by']
        p.paint(p.poly((x + 2, y - 10), (x - 8, y - 22), (x - 6, y - 8), (x - 9, y - 1)), s.R)
        p.paint(p.poly((x + 12, y - 15), (x + 15, y - 31), (x + 26, y - 15)), s.R)
    def mid(s, p, g):
        b = g['body']
        p.paint(b & (p.Y < g['by'] - 3), s.R, d=2)
        for x in (g['bx'] + 28, g['bx'] + 31):
            p.put(b & p.rect(x, g['by'] - 12, x, g['by'] - 7), s.R[2])
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        m = p.ell(x, y - 3, 14.5, 10) & (p.Y <= y - 4)
        p.seam(m, INK)
        p.paint(m, s.R, d=1)
        f = p.poly((x - 5, y - 11), (x + 1, y - 25), (x + 6, y - 11))
        p.seam(f, INK); p.paint(f, s.R)
        for i in range(-12, 12, 4):
            p.put(p.poly((x + i, y - 3), (x + i + 3, y - 3), (x + i + 1.5, y - 1)), '#ffffff')
        for dx in (-10, 8):
            p.put(p.rect(x + dx, y - 8, x + dx + 2, y - 7), INK)


class Knight:
    def mid(s, p, g):
        b = g['body']
        p.paint(b & (p.Y < g['by'] - 4), METAL, d=2)
        for x in (g['bx'] + 11, g['bx'] + 22):
            p.put(b & p.rect(x, 0, x, g['by'] - 5), METAL[2])
        collar(p, g, METAL)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        pl = p.ell(x - 3, y - 19, 4, 6) | p.ell(x - 8, y - 17, 4.5, 4) | p.ell(x - 12, y - 12, 3, 4)
        p.seam(pl, INK); p.paint(pl, RED, d=2)
        m = (p.ell(x, y - 2, 14.5, 12) & (p.Y <= y - 3)) | p.rect(x - 14, y - 4, x - 11, y + 7) | p.rect(x + 11, y - 4, x + 14, y + 7)
        p.seam(m, INK)
        p.paint(m, METAL, d=2, e=2)
        p.put(p.rect(x - 1, y - 13, x + 1, y - 4), GOLD[1])
        for dx in (-9, -5, 4, 8):
            p.put(p.rect(x + dx, y - 6, x + dx + 1, y - 5), METAL[2])


class Wizard:
    def back(s, p, g):
        m = p.poly((g['hx'] - 8, g['hy'] + 8), (g['bx'] + 2, g['by'] - 12), (g['bx'] - 4, g['gy'] - 1), (g['bx'] + 26, g['gy'] - 1))
        p.paint(m, PURP)
    def mid(s, p, g):
        b = g['body'] & (p.X < g['hx'] - 8) & (p.Y < g['by'] - 2)
        p.paint(b, PURP, d=2)
        for x, y in ((20, 43), (29, 48), (34, 41)):
            star(p, x, y)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        bd = p.poly((x - 7, y + 8), (x + 7, y + 8), (x + 2, y + 22), (x - 2, y + 22))
        p.seam(bd, INK); p.paint(bd, CLOTH, d=1)
        m = p.poly((x - 9, y - 8), (x + 9, y - 8), (x + 4, y - 20), (x + 9, y - 29), (x - 3, y - 23))
        br = p.ell(x, y - 8, 16, 3)
        p.seam(m | br, INK)
        p.paint(m, PURP, d=1); p.paint(br, PURP)
        p.put(p.rect(x - 8, y - 12, x + 7, y - 11) & m, GOLD[1])
        star(p, x + 1, y - 17, r=3)


class Jester:
    def mid(s, p, g):
        b = g['body'] & (p.Y < g['by'] - 2)
        for i, x in enumerate(range(g['bx'] - 2, g['bx'] + 38, 8)):
            p.put(b & p.rect(x, 0, x + 7, 99), (TEAL if i % 2 else PINK)[1])
        x, y = g['hx'] - 2, g['hy']
        for i, dx in enumerate(range(-10, 6, 5)):
            t = p.poly((x + dx - 3, y + 10), (x + dx + 3, y + 10), (x + dx, y + 18))
            p.paint(t, (GOLD, PURP)[i % 2])
            p.put(p.rect(x + dx, y + 18, x + dx + 1, y + 19), '#ffffff')
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        for sd, r in ((-1, PINK), (1, TEAL)):
            m = p.poly((x, y - 7), (x + sd * 12, y - 6), (x + sd * 17, y - 16), (x + sd * 22, y - 12), (x + sd * 15, y - 25), (x, y - 17))
            p.seam(m, INK); p.paint(m, r, d=1)
            b = p.ell(x + sd * 21, y - 11, 2.2)
            p.paint(b, GOLD)
        m = p.poly((x - 5, y - 8), (x + 5, y - 8), (x + 1, y - 27), (x - 1, y - 27))
        p.seam(m, INK); p.paint(m, PURP)
        p.paint(p.ell(x, y - 28, 2), GOLD)


class Ghost:
    """A sheet with ear bumps. Very spooky."""
    def front(s, p, g):
        x, y, f = g['hx'], g['hy'], g['f'] % 2
        m = p.ell(x, y + 1, 16, 13) | p.rect(x - 16, y, x + 16, g['gy'] - 4) | p.rrect(g['bx'] - 3, g['by'] - 20, x, g['gy'] - 4, 8)
        for sd in (-1, 1):
            m |= p.poly((x + sd * 14, y), (x + sd * 13, y - 19), (x + sd * 8, y - 19), (x + sd * 2, y - 9))
        for i, hx in enumerate(range(g['bx'] - 1, x + 17, 8)):
            m |= p.ell(hx + 2, g['gy'] - 4 + ((i + f) % 2), 4, 3.5)
        p.a[...] = 0
        p.paint(m, ('#ffffff', '#f4f1ff', '#c9c2ea'), d=2, e=2)
        for fx in (g['bx'] + 12, g['bx'] + 24):
            p.put(p.line((fx, g['by'] - 12), (fx - 2, g['gy'] - 6), w=2), '#dcd6f4')
        for sd in (-1, 1):
            e = p.ell(x + sd * 6, y + 1, 3, 3.6)
            p.put(e, '#2a1626')
            p.put(p.rect(x + sd * 6 - 1, y - 1, x + sd * 6, y), '#ffffff')
            p.put(p.rect(x + sd * 11 - 1, y + 6, x + sd * 11 + 1, y + 7), '#ffb0c0')
        p.put(p.rect(x - 2, y + 4, x + 2, y + 5) | p.rect(x - 1, y + 6, x + 1, y + 6), '#2a1626')
        p.put(p.rrect(x - 2, y + 9, x + 2, y + 13, 1), '#ff6f8b')


class Dragon:
    def back(s, p, g):
        x, y = g['bx'], g['by']
        p.paint(p.poly((x + 4, y - 4), (x - 9, y - 10), (x - 7, y - 18), (x + 6, y - 14)), GREEN)
        w = p.poly((x + 20, y - 14), (x + 6, y - 38 - g['f'] % 2 * 2), (x + 12, y - 33), (x + 19, y - 39), (x + 22, y - 32), (x + 30, y - 34), (x + 30, y - 14))
        p.paint(w, RED, d=2)
        for i in range(3):
            p.paint(p.poly((x + 5 + i * 9, y - 17), (x + 9 + i * 9, y - 24), (x + 13 + i * 9, y - 17)), GOLD)
    def mid(s, p, g):
        b = g['body']
        p.paint(b, GREEN, d=2)
        p.paint(b & (p.Y > g['by'] - 5), GOLD)
        for x in (g['bx'] + 3, g['bx'] + 24):
            p.paint(p.rrect(x, g['by'] - 2, x + 5, g['gy'], 1), GREEN)
        collar(p, g, GREEN)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        m = p.ell(x, y - 4, 14, 9) & (p.Y <= y - 4)
        p.seam(m, INK); p.paint(m, GREEN, d=1)
        for sd in (-1, 1):
            h = p.poly((x + sd * 3, y - 11), (x + sd * 7, y - 24), (x + sd * 8, y - 11))
            p.seam(h, INK); p.paint(h, BONE)
            p.put(p.rect(x + sd * 8 - 1, y - 8, x + sd * 8 + 1, y - 7), INK)
        for sd in (-1, 1):
            p.put(p.rect(x + sd * 4, y - 5, x + sd * 4, y - 4), '#ffffff')


class Guard:
    def mid(s, p, g):
        b = g['body'] & (p.Y < g['by'] - 1)
        p.paint(b, RED, d=2)
        p.put(b & p.rect(g['bx'] + 14, 0, g['bx'] + 17, 99), '#ffffff')
        for y in (40, 45, 50):
            p.put(p.rect(g['hx'] - 4, y + 4, g['hx'] - 3, y + 5), GOLD[1])
        collar(p, g, GOLD)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        m = p.rrect(x - 9, y - 31, x + 9, y - 6, 5)
        p.seam(m, INK); p.paint(m, BLACK, d=2, e=2)
        for dx, dy in ((-5, -24), (2, -27), (5, -19), (-3, -15), (3, -12), (-6, -11)):
            p.put(p.rect(x + dx, y + dy, x + dx, y + dy + 1), BLACK[0])
        p.put(p.rect(x - 9, y - 7, x + 9, y - 6), GOLD[1])


def specs(p, x, y, rim='#5a3040', glass=None):
    for sd in (-1, 1):
        o = p.rrect(x + sd * 6 - 4, y - 3, x + sd * 6 + 4, y + 5, 2)
        i = p.rrect(x + sd * 6 - 3, y - 2, x + sd * 6 + 3, y + 4, 1)
        p.put(o & ~i, rim)
    p.put(p.rect(x - 2, y, x + 2, y), rim)


class Shop:
    def mid(s, p, g):
        b = g['body'] & (p.X > g['bx'] + 9) & (p.Y > g['by'] - 13)
        p.paint(b, GREEN)
        p.put(p.rect(g['bx'] + 16, g['by'] - 7, g['bx'] + 23, g['by'] - 3), GREEN[2])
        collar(p, g, GREEN)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        specs(p, x, y)
        c = p.ell(x, y - 8, 11, 6) & (p.Y <= y - 8) | p.rrect(x - 13, y - 9, x + 13, y - 7, 1)
        p.seam(c, INK); p.paint(c, GREEN)
        bone(p, x - 4, y - 11, 8)


class Grandma:
    def mid(s, p, g):
        b = g['body'] & (p.X > g['bx'] + 8) & (p.Y < g['by'] - 4)
        p.paint(b, PURP, d=1)
        for i in range(g['bx'] + 9, g['bx'] + 36, 4):
            p.put(p.rect(i, g['by'] - 4, i + 1, g['by'] - 2), PURP[0])
        x, y = g['hx'] - 2, g['hy']
        for dx in range(-9, 7, 3):
            p.put(p.rect(x + dx, y + 13 + (2 if abs(dx) < 6 else 0), x + dx + 1, y + 14 + (2 if abs(dx) < 6 else 0)), '#ffffff')
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        specs(p, x, y, '#d98f1c')
        b = p.ell(x, y - 14, 6.5, 5.5)
        p.seam(b, INK); p.paint(b, CLOTH, d=2)
        p.put(p.line((x - 9, y - 20), (x + 8, y - 10)) | p.line((x + 9, y - 20), (x - 8, y - 10)), PINK[1])


class Vet:
    def mid(s, p, g):
        b = g['body'] & (p.X > g['bx'] + 5) & (p.Y < g['by'] - 1)
        p.paint(b, CLOTH, d=2)
        p.put(p.rect(g['bx'] + 17, 43, g['bx'] + 18, 48) | p.rect(g['bx'] + 15, 45, g['bx'] + 20, 46), RED[1])
        x, y = g['hx'] - 2, g['hy']
        collar(p, g, BLUE)
        p.put(p.line((x, y + 14), (x + 1, y + 20), w=2), BLUE[1])
        p.paint(p.ell(x + 1, y + 21, 2.4), METAL)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        p.put(p.line((x - 12, y - 5), (x, y - 8), (x + 12, y - 5), w=2), BLACK[1])
        m = p.ell(x, y - 10, 4.5)
        p.seam(m, INK); p.paint(m, METAL); p.put(p.ell(x, y - 10, 1), BLACK[1])


class Squirrel:
    def back(s, p, g):
        x, y = g['bx'], g['by']
        m = p.ell(x - 1, y - 26, 9, 13) | p.ell(x + 2, y - 12, 7, 9) | p.ell(x + 5, y - 35, 6, 5)
        p.paint(m, BROWN, d=2, e=2)
        p.paint(p.ell(x - 1, y - 25, 4, 8), ('#f0c08a', '#d99a5e', '#b87440'))
    def mid(s, p, g):
        collar(p, g, BROWN)
        x, y = g['hx'] - 2, g['hy'] + 18
        a = p.ell(x, y + 2, 4, 4.4)
        p.seam(a, INK); p.paint(a, ('#ffd08a', '#e09a45', '#b06f2a'))
        c = p.ell(x, y - 1, 4.8, 2.4); p.seam(c, INK); p.paint(c, BROWN)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        p.put(p.rect(x - 2, y + 9, x - 1, y + 12) | p.rect(x + 1, y + 9, x + 2, y + 12), '#ffffff')


class Fortune:
    def mid(s, p, g):
        b = g['body'] & (p.X > g['bx'] + 8) & (p.Y < g['by'] - 2)
        p.paint(b, TEAL, d=2)
        for x, y in ((24, 44), (32, 48), (36, 42)):
            star(p, x, y)
        collar(p, g, GOLD, PINK)
    def front(s, p, g):
        x, y = g['hx'], g['hy']
        m = p.ell(x, y - 11, 12, 7.5)
        p.seam(m, INK); p.paint(m, PURP, d=2)
        for dx in (-8, 8):
            p.put(p.line((x, y - 6), (x + dx, y - 14), w=1), PURP[2])
        p.paint(p.ell(x, y - 10, 2.6, 3), PINK)
        f = p.ell(x + 1, y - 22, 2, 4.5); p.seam(f, INK); p.paint(f, TEAL)


class Bib:
    def __init__(s, ramp, n): s.r, s.n = ramp, n
    def mid(s, p, g):
        b = g['body'] & p.rect(g['bx'] + 10, 0, g['bx'] + 25, g['by'] - 2)
        p.paint(b, s.r)
        p.put(p.rrect(g['bx'] + 12, g['by'] - 15, g['bx'] + 22, g['by'] - 5, 1), '#ffffff')
        digit = {1: ['.##', '###', '.##', '.##', '.##', '####'], 2: ['###.', '..##', '.###', '##..', '##..', '####'],
                 3: ['###.', '..##', '.##.', '..##', '..##', '###.']}[s.n]
        p.put(p.bits(g['bx'] + 15, g['by'] - 13, digit), INK)
        collar(p, g, s.r)


# --- the big ones: front-facing, seated -----------------------------------
def sit(p, cx, gy, coat='red', s=1.0):
    """Front-facing seated body. Returns y of where the head centre should go."""
    c = COATS[coat]
    R = lambda v: int(round(v * s))
    for sd in (-1, 1):
        h = p.ell(cx + sd * R(9), gy - R(6), R(8), R(7))
        p.paint(h, c['fur'], d=max(1, R(1)))
        ft = p.ell(cx + sd * R(12), gy - R(2), R(5), R(2.4))
        p.seam(ft, c['deep']); p.paint(ft, c['white'])
    t = p.ell(cx, gy - R(13), R(11.5), R(13))
    p.paint(t, c['fur'], d=max(1, R(1)))
    ch = p.ell(cx, gy - R(13), R(8), R(11))
    p.paint(ch, c['white'])
    for sd in (-1, 1):
        l = p.rrect(cx + sd * R(5) - R(2.6), gy - R(11), cx + sd * R(5) + R(2.6), gy, max(1, R(1)))
        p.paint(l, c['white'])
        p.put(p.rect(cx + sd * R(5) - R(2.6) + 1, gy - R(11), cx + sd * R(5) + R(2.6) - 1, gy - R(9)), c['white'][1])
        p.put(p.rect(cx + sd * R(5), gy - R(2), cx + sd * R(5), gy), c['white'][2])
    return gy - R(31)


BREAD = ('#ffd996', '#e8a14e', '#b86c2c')
CRUMB = ('#fffbe8', '#ffeec2', '#eccf95')


def big_loaf(f=0, sleep=False):
    p = Pix(112, 96)
    cx, gy = 56, 92
    m = p.rrect(8, gy - 44, 104, gy, 9) | p.ell(28, gy - 44, 20, 12) | p.ell(56, gy - 47, 24, 13) | p.ell(84, gy - 44, 20, 12)
    p.paint(m, BREAD, d=3, e=2)
    cr = p.rrect(15, gy - 38, 97, gy - 5, 8) | p.ell(56, gy - 39, 34, 8)
    p.paint(cr, CRUMB, d=1)
    for x, y in ((22, 62), (28, 80), (86, 66), (92, 78), (80, 84), (20, 72), (34, 86)):
        p.put(p.ell(x, y, 1.4, 1), CRUMB[2])
    for x in (30, 78):                                     # scoring on the crust
        p.put(p.line((x - 6, gy - 52), (x + 6, gy - 48), w=3), CRUMB[1])
    b = f % 2
    for sd in (-1, 1):
        paw = p.rrect(cx + sd * 22 - 6, gy - 11, cx + sd * 22 + 6, gy - 1, 3)
        p.seam(paw, INK); p.paint(paw, COATS['red']['white'])
        for k in (-2, 2):
            p.put(p.rect(cx + sd * 22 + k, gy - 4, cx + sd * 22 + k, gy - 2), '#c9a090')
    head(p, cx, gy - 36 + b, 'red', 1.7, 'closed' if sleep else 'grump', 'flat' if sleep else 'smile')
    bt = p.rrect(cx - 9, gy - 62 + b, cx + 9, gy - 53 + b, 2)  # pat of butter
    p.seam(bt, INK); p.paint(bt, ('#fffbc0', '#ffe066', '#e8b93c'), d=2)
    p.put(p.rrect(cx + 5, gy - 54 + b, cx + 8, gy - 48 + b, 1), '#ffe066')
    p.stroke(INK)
    return p


def captain(f=0, sleep=False):
    p = Pix(112, 112)
    cx, gy, b = 56, 108, f % 2
    s = 1.55
    cp = p.poly((cx - 16, gy - 46), (cx + 16, gy - 46), (cx + 34, gy - 2), (cx - 34, gy - 2))
    p.paint(cp, BLUE, d=2, e=2)
    sit(p, cx, gy, 'sable', s)
    for sd in (-1, 1):                                     # coat fronts
        co = p.poly((cx + sd * 8, gy - 42), (cx + sd * 19, gy - 38), (cx + sd * 27, gy - 8), (cx + sd * 15, gy - 5))
        p.seam(co, INK); p.paint(co, BLUE, d=2)
        for k in range(3):
            p.put(p.rect(cx + sd * (13 + k * 2) - 1, gy - 34 + k * 9, cx + sd * (13 + k * 2) + 1, gy - 32 + k * 9), GOLD[1])
    hy = gy - 50 + b
    head(p, cx, hy, 'sable', s, 'closed' if sleep else 'grump', 'flat')
    bd = p.poly((cx - 19, hy + 12), (cx - 8, hy + 10), (cx, hy + 14), (cx + 8, hy + 10), (cx + 19, hy + 12), (cx + 12, hy + 26), (cx + 5, hy + 23), (cx, hy + 33), (cx - 5, hy + 23), (cx - 12, hy + 26))
    p.seam(bd, INK); p.paint(bd, BLACK, d=2, e=2)
    p.put(p.rect(cx - 4, hy + 13, cx + 4, hy + 14), '#ff6f8b' if not sleep else BLACK[0])
    hat = p.poly((cx - 32, hy - 10), (cx - 26, hy - 24), (cx - 12, hy - 26), (cx, hy - 36), (cx + 12, hy - 26), (cx + 26, hy - 24), (cx + 32, hy - 10), (cx + 16, hy - 13), (cx, hy - 11), (cx - 16, hy - 13))
    p.seam(hat, INK); p.paint(hat, BLACK, d=2, e=2)
    p.put(p.line((cx - 30, hy - 11), (cx - 16, hy - 14), (cx, hy - 12), (cx + 16, hy - 14), (cx + 30, hy - 11), w=2), GOLD[1])
    bone(p, cx - 7, hy - 17, 14)
    sk = p.ell(cx, hy - 24, 5, 4.4) | p.rect(cx - 3, hy - 21, cx + 3, hy - 18)
    p.seam(sk, BLACK[2]); p.paint(sk, BONE)
    p.put(p.rect(cx - 3, hy - 25, cx - 2, hy - 23) | p.rect(cx + 2, hy - 25, cx + 3, hy - 23), INK)
    if not sleep:
        p.put(p.rrect(cx + 5, hy - 2, cx + 15, hy + 6, 2), INK)
        p.put(p.line((cx - 18, hy - 6), (cx + 20, hy + 1), w=2), INK)
    p.stroke(INK)
    return p


def queen(f=0, sleep=False):
    p = Pix(120, 116)
    cx, gy, b = 60, 112, f % 2
    s = 1.55
    cp = p.poly((cx - 18, gy - 50), (cx + 18, gy - 50), (cx + 42, gy - 1), (cx - 42, gy - 1))
    p.paint(cp, RED, d=2, e=2)
    tr = cp & ~shift(shift(cp, 0, -5), 0, 0)
    p.paint(tr, CLOTH)
    for x in range(cx - 38, cx + 40, 9):
        p.put(p.rect(x, gy - 4, x + 1, gy - 2), BLACK[1])
    sit(p, cx, gy, 'cream', s)
    for sd in (-1, 1):
        r = p.poly((cx + sd * 4, gy - 44), (cx + sd * 19, gy - 42), (cx + sd * 22, gy - 24), (cx + sd * 13, gy - 22))
        p.seam(r, INK); p.paint(r, CLOTH, d=2)
        for k in range(3):
            p.put(p.rect(cx + sd * (12 + k * 2), gy - 39 + k * 6, cx + sd * (12 + k * 2) + 1, gy - 38 + k * 6), BLACK[1])
    hy = gy - 50 + b
    head(p, cx, hy, 'cream', s, 'closed' if sleep else 'grump', 'flat' if sleep else 'smile')
    j = p.ell(cx, hy + 19, 4.4); p.seam(j, INK); p.paint(j, TEAL, d=2)
    y = hy - 15
    cr = p.rect(cx - 15, y - 5, cx + 15, y) | p.poly((cx - 15, y - 3), (cx - 18, y - 20), (cx - 7, y - 8)) | p.poly((cx - 9, y - 3), (cx, y - 26), (cx + 9, y - 3)) | p.poly((cx + 15, y - 3), (cx + 18, y - 20), (cx + 7, y - 8))
    p.seam(cr, INK); p.paint(cr, GOLD, d=2)
    for x, yy, r in ((cx - 18, y - 21, PINK), (cx, y - 26, RED), (cx + 18, y - 21, PINK)):
        o = p.ell(x, yy, 2.4); p.seam(o, INK); p.paint(o, r)
    for dx, col in ((-10, TEAL), (0, RED), (10, TEAL)):
        p.paint(p.rrect(cx + dx - 2, y - 4, cx + dx + 1, y - 1, 1), col)
    for sd in (-1, 1):
        p.put(p.rect(cx + sd * 20 - 1, hy + 7, cx + sd * 20 + 1, hy + 9), '#ffffff')
    p.stroke(INK)
    return p
