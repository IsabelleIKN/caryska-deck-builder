"""Smaller corgi poses used for puppies, card art and the map."""
from pix import Pix, grow, shift
from corgi import INK, COATS, head, corgi
from outfits import *


def sub(w, h, fn, stroke=INK):
    p = Pix(w, h)
    fn(p)
    if stroke:
        p.stroke(stroke)
    return p


def hd(coat='red', s=.8, eyes='open', mouth='smile', ears='up', extra=None):
    n = int(40 * s) + 8
    def f(p):
        head(p, n // 2, int(22 * s) + 3, coat, s, eyes, mouth, ears=ears)
        if extra:
            extra(p, n // 2, int(22 * s) + 3)
    return sub(n, int(38 * s) + 6, f)


def mini(coat='red', pose='stand', f=0, eyes='open', mouth='smile', scarf=None):
    """Puppy: 38x34, faces right, 4 rows of headroom for the ears."""
    c = COATS[coat]
    def d(p):
        gy = 31
        dy = f % 2 if pose != 'run' else (0, -2, -1, 0)[f % 4]
        if pose == 'loaf':
            m = p.rrect(4, gy - 10, 24, gy, 4)
            p.paint(m, c['fur']); p.paint(p.ell(5, gy - 3, 3, 3) & m, c['white'])
            head(p, 22, gy - 7 + f % 2, coat, .62, eyes, mouth)
            return
        off = ((0, 0), (-2, 2), (2, -2), (1, -1))[f % 4] if pose == 'run' else (0, 0)
        for x in (9 + off[1], 20 + off[0]):
            p.paint(p.rect(x, gy - 4, x + 2, gy - 1), (c['white'][2],) * 3)
        for x in (5 + off[0], 16 + off[1]):
            p.paint(p.rect(x, gy - 5, x + 3, gy), c['fur']); p.put(p.rect(x, gy - 1, x + 3, gy), c['white'][1])
        m = p.rrect(3, gy - 13 + min(dy, 0), 23, gy - 4 + min(dy, 0), 4)
        p.paint(p.ell(3, gy - 11 + min(dy, 0), 1.6), c['fur'])
        p.paint(m, c['fur'])
        p.paint(p.ell(4, gy - 7 + min(dy, 0), 2.6, 3.4) & m, c['white'])
        p.paint(p.ell(22, gy - 8 + min(dy, 0), 3.6, 4.4), c['white'])
        if scarf:
            p.paint(p.rect(17, gy - 10 + dy, 25, gy - 8 + dy), scarf)
        head(p, 23, gy - 15 + dy, coat, .62, eyes, mouth)
    return sub(38, 34, d)


def butt(coat='red', s=1.0):
    c = COATS[coat]
    R = lambda v: int(round(v * s))
    w, h = R(36) + 4, R(30) + 4
    def d(p):
        cx, gy = w // 2, h - 3
        for sd in (-1, 1):
            l = p.rrect(cx + sd * R(7) - R(3), gy - R(8), cx + sd * R(7) + R(3), gy, 1)
            p.paint(l, c['white'])
        for sd in (-1, 1):
            e = p.poly((cx + sd * R(12), gy - R(20)), (cx + sd * R(10), gy - R(29)), (cx + sd * R(4), gy - R(22)))
            p.paint(e, c['fur'])
        m = p.ell(cx, gy - R(14), R(15), R(11.5))
        p.paint(m, c['fur'], d=max(1, R(2)))
        ht = (p.ell(cx - R(5), gy - R(13), R(6), R(6.5)) | p.ell(cx + R(5), gy - R(13), R(6), R(6.5)) | p.poly((cx - R(11), gy - R(11)), (cx + R(11), gy - R(11)), (cx, gy - R(2))))
        p.paint(ht & m, c['white'])
        p.put(p.rect(cx, gy - R(12), cx, gy - R(5)), c['white'][2])
        t = p.ell(cx, gy - R(19), R(3.4), R(3))
        p.seam(t, c['deep']); p.paint(t, c['fur'])
    return sub(w, h, d)


def sploot(coat='red'):
    """Seen from above and behind, back feet out."""
    c = COATS[coat]
    def d(p):
        cx = 23
        for sd in (-1, 1):
            p.paint(p.rrect(cx + sd * 13 - 5, 23, cx + sd * 13 + 5, 27, 2), c['white'])
            for k in (-2, 1):
                p.put(p.rect(cx + sd * 15 + k, 25, cx + sd * 15 + k, 25), PINK[1])
            p.paint(p.rrect(cx + sd * 10 - 3, 8, cx + sd * 10 + 3, 11, 1), c['white'])
        m = p.rrect(cx - 9, 8, cx + 9, 27, 6) | p.ell(cx, 22, 11, 7)
        p.paint(m, c['fur'], d=2)
        p.paint(p.ell(cx, 25, 6, 4) & m, c['white'])
        p.paint(p.ell(cx, 21, 2, 2), c['fur'])
        head(p, cx, 10, coat, .62, 'happy', 'smile')
    return sub(46, 31, d)
