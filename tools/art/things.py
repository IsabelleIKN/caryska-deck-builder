"""Toys (20x20), icons (16x16), map nodes, props."""
import math
from parts import *
from outfits import *

TOYS, ICONS, NODES = {}, {}, {}
WOOD = BROWN


def reg(d, n, w=20, h=20, stroke=INK):
    def deco(fn):
        d[n] = sub(w, h, fn, stroke)
        return fn
    return deco


def toy(n): return reg(TOYS, n)
def ico(n): return reg(ICONS, n, 16, 16)


def zed(p, x, y, s=3, col='#ffffff'):
    p.put(p.rect(x, y, x + s, y) | p.rect(x, y + s, x + s, y + s) | p.line((x, y + s), (x + s, y)), col)


@toy('squeaky')
def _(p): bone(p, 4, 10, 11, PINK); p.put(p.rect(8, 9, 10, 9), '#ffffff')
@toy('duster')
def _(p):
    p.paint(p.line((3, 17), (10, 10), w=3), WOOD)
    p.paint(p.ell(12, 7, 5) | p.ell(9, 10, 3) | p.ell(15, 5, 3), TEAL, d=2); p.put(p.line((9, 11), (14, 5)), '#ffffff')
@toy('brush')
def _(p):
    p.paint(p.rrect(2, 4, 17, 9, 2), PINK)
    for x in range(4, 17, 2): p.put(p.rect(x, 10, x, 14), '#f4e6d8')
    p.put(p.rect(4, 13, 15, 14), '#f8d698')
@toy('tennis')
def _(p):
    m = p.ell(9.5, 9.5, 7); p.paint(m, ('#f4ff9a', '#c9ec3c', '#8fb522'), d=2)
    p.put(p.ell(2, 9.5, 6) & ~p.ell(1, 9.5, 6) & m, '#ffffff'); star(p, 12, 9, '#ff7a2e', 3)
@toy('bowl')
def _(p):
    p.paint(p.poly((2, 9), (17, 9), (15, 16), (4, 16)), RED, d=2); p.paint(p.ell(9.5, 8, 7.5, 2.4), BLUE); p.put(p.rect(6, 7, 9, 7), '#ffffff')
    bone(p, 7, 13, 5)
@toy('collar')
def _(p):
    p.paint(p.ell(9.5, 8, 7.5, 5.5) & ~p.ell(9.5, 7, 5, 3.4), BLUE); p.paint(p.ell(9.5, 14, 3), GOLD); p.put(p.rect(9, 13, 10, 15), GOLD[2])
@toy('bandana')
def _(p):
    p.paint(p.poly((1, 5), (18, 5), (10, 17), (9, 17)), RED, d=2)
    for x, y in ((5, 7), (9, 9), (13, 7), (9, 13)): p.put(p.rect(x, y, x + 1, y + 1), '#ffffff')
@toy('snuffle')
def _(p):
    p.paint(p.rrect(2, 9, 17, 16, 2), PURP)
    for i, x in enumerate(range(3, 18, 3)): p.paint(p.ell(x, 8 + i % 2 * 2, 1.6, 3), (GREEN, TEAL, PINK)[i % 3])
@toy('duck')
def _(p):
    p.paint(p.ell(9, 13, 7, 4), GOLD, d=2); p.paint(p.ell(12, 7, 4.2), GOLD); p.paint(p.rect(16, 7, 18, 8), ('#ffb27a', '#ff7a2e', '#cc5318')); p.put(p.rect(13, 5, 13, 6), INK)
@toy('rope')
def _(p):
    p.paint(p.line((4, 15), (15, 4), w=4), TEAL)
    for i in range(3): p.put(p.line((5 + i * 4, 12 - i * 4), (7 + i * 4, 14 - i * 4)), '#ffffff')
    for x, y in ((4, 15), (15, 4)): p.paint(p.ell(x, y, 2.6), GOLD)
@toy('harness')
def _(p):
    p.paint(p.rrect(3, 4, 16, 14, 4) & ~p.rrect(6, 7, 13, 11, 2), RED); p.paint(p.rect(8, 4, 11, 14), RED)
    p.put(p.poly((10, 5), (7, 10), (9, 10), (8, 15), (12, 8), (10, 8)), '#ffe34d')
@toy('photo')
def _(p):
    p.paint(p.rrect(2, 2, 17, 17, 1), CLOTH); p.put(p.rect(4, 4, 15, 13), '#8fdcff'); head(p, 10, 10, 'red', .3, 'open', 'smile', blush=False)
    p.put(p.rect(2, 14, 17, 16), CLOTH[1]); p.put(p.rect(7, 15, 12, 15), PINK[1])
@toy('blanket')
def _(p):
    m = p.rrect(2, 4, 17, 16, 2); p.paint(m, BLUE, d=2)
    p.put(m & ((p.X // 4) % 2 == 0) & ((p.Y // 4) % 2 == 0), '#ffffff'); p.put(p.rect(3, 15, 16, 15), BLUE[2])
@toy('pb')
def _(p):
    p.paint(p.rrect(4, 6, 15, 17, 2), BREAD, d=2); p.paint(p.rrect(3, 2, 16, 5, 1), RED); p.paint(p.rect(5, 9, 14, 14), CLOTH); p.put(p.ell(9.5, 11.5, 2, 1.4), WOOD[1])
@toy('shades')
def _(p):
    p.paint(p.rrect(1, 6, 8, 12, 2) | p.rrect(11, 6, 18, 12, 2) | p.rect(1, 6, 18, 7), BLACK); p.put(p.line((3, 10), (5, 8)) | p.line((13, 10), (15, 8)), '#ff9de0')
@toy('pinwheel')
def _(p):
    p.put(p.rect(9, 10, 10, 18), WOOD[1])
    for (a, b), r in zip((((9, 1), (15, 2)), ((18, 9), (17, 15)), ((10, 17), (3, 15)), ((1, 8), (3, 2))), (PINK, GOLD, TEAL, PURP)):
        p.paint(p.poly((9.5, 9), a, b), r)
    p.put(p.rect(9, 8, 10, 9), '#ffffff')
@toy('cookie')
def _(p):
    p.paint(p.rrect(3, 6, 16, 17, 3), ('#ffffff', '#cfeefb', '#94c9e4'), d=2); p.paint(p.ell(7, 12, 2.4) | p.ell(12, 13, 2.4) | p.ell(10, 9, 2), BREAD); p.paint(p.rrect(2, 3, 17, 6, 1), PINK)
@toy('walkie')
def _(p):
    p.put(p.rect(5, 1, 6, 6), INK); p.paint(p.rrect(4, 6, 14, 18, 2), GOLD, d=2); p.put(p.rect(6, 8, 12, 11), '#2f7d5b')
    for y in (13, 15): p.put(p.rect(6, y, 12, y), GOLD[2])
@toy('cone')
def _(p):
    p.paint(p.poly((1, 3), (18, 3), (14, 17), (5, 17)), ('#ffffff', '#dff3ff', '#a9cfe6'), d=2); p.paint(p.ell(9.5, 4, 8.5, 2.4), BLUE); p.put(p.ell(9.5, 4, 6, 1), '#eaf7ff')
@toy('popper')
def _(p):
    p.paint(p.poly((2, 17), (5, 8), (11, 14)), PINK)
    for x, y, c in ((10, 8, GOLD), (13, 4, TEAL), (16, 9, PURP), (8, 3, RED), (14, 13, GREEN), (17, 4, GOLD)): p.put(p.rect(x, y, x + 1, y + 1), c[1])
    p.put(p.line((8, 10), (12, 6)), '#ffffff')
@toy('boots')
def _(p):
    for x in (2, 10): p.paint(p.rrect(x, 4, x + 4, 15, 1) | p.rrect(x, 11, x + 7, 16, 1), GOLD); p.put(p.rect(x, 15, x + 7, 16), RED[1]); p.put(p.rect(x, 5, x + 4, 5), '#ffffff')
@toy('biscuit')
def _(p):
    bone(p, 4, 11, 11, GOLD); star(p, 15, 4, '#ffffff', 3); star(p, 4, 4, '#fff3a0', 2)
@toy('bed')
def _(p):
    p.paint(p.ell(9.5, 12, 8.5, 5.5), PURP, d=2); p.paint(p.ell(9.5, 10, 6, 3), CLOTH); p.put(p.ell(9.5, 11, 4, 1.4), CLOTH[2]); zed(p, 13, 1)
@toy('cape')
def _(p):
    p.paint(p.poly((6, 3), (13, 3), (18, 17), (1, 17)), RED, d=2); p.paint(p.rect(2, 15, 17, 17), CLOTH); p.paint(p.ell(9.5, 4, 5, 2), CLOTH); p.put(p.rect(9, 5, 10, 6), GOLD[1])


@ico('treat')
def _(p):
    m = p.ell(4, 5, 2.4) | p.ell(4, 10, 2.4) | p.ell(11, 5, 2.4) | p.ell(11, 10, 2.4) | p.rect(4, 5, 11, 10); p.paint(m, ('#ffd98f', '#e79b45', '#b5682a'))
    for x, y in ((6, 6), (9, 8), (6, 9)): p.dot(x, y, '#b5682a')
@ico('heart')
def _(p): p.paint(p.ell(4.5, 5.5, 3) | p.ell(10.5, 5.5, 3) | p.poly((2, 7), (13, 7), (7.5, 13)), ('#ffb0b0', '#ff5470', '#c72c50')); p.put(p.rect(4, 4, 5, 5), '#ffffff')
@ico('fluff')
def _(p): p.paint(p.ell(5, 9, 3.6) | p.ell(10, 8, 4.2) | p.ell(7, 5.5, 3.4) | p.rect(4, 9, 12, 12), ('#ffffff', '#e8f4ff', '#9cc4ea'))
@ico('bork')
def _(p):
    p.paint(p.poly((2, 6), (8, 3), (8, 12), (2, 9)), RED); p.paint(p.rect(1, 6, 2, 9), BLACK)
    p.put(p.line((10, 4), (13, 2)) | p.line((10, 7), (14, 7)) | p.line((10, 10), (13, 12)), '#ffc933')
@ico('dizzy')
def _(p):
    p.put(p.bits(2, 2, ['..########', '.##......##', '##..####..##', '##.##..##.##', '##.##.###.##', '##.##.....##', '##..######..', '.##.........', '..#########.']), '#a968f0')
@ico('sleepy')
def _(p):
    p.put(p.bits(2, 5, ['#######', '....##.', '..##...', '.##....', '#######']) | p.bits(10, 2, ['####', '..#.', '.#..', '####']), '#4f9df0')
@ico('tickle')
def _(p): p.paint(p.poly((3, 11), (5, 4), (12, 1), (12, 6), (7, 11)), PINK); p.put(p.line((1, 14), (10, 4)), '#ffffff')
@ico('zoom')
def _(p): p.paint(p.poly((9, 1), (3, 8), (7, 8), (5, 14), (12, 6), (8, 6)), GOLD)
@ico('keep')
def _(p): p.paint(p.rrect(3, 7, 12, 13, 1), GOLD); p.put(p.rect(5, 3, 5, 6) | p.rect(10, 3, 10, 6) | p.rect(5, 2, 10, 2), '#c3cede'); p.put(p.rect(7, 9, 8, 11), INK)
@ico('bone')
def _(p): bone(p, 3, 7.5, 9)
@ico('paw')
def _(p):
    p.paint(p.ell(7.5, 10, 3.8, 3), PINK)
    for x, y in ((2.5, 6.5), (5.5, 3.5), (9.5, 3.5), (12.5, 6.5)): p.paint(p.ell(x, y, 1.3, 1.6), PINK)
@ico('puppy')
def _(p): head(p, 7, 9, 'cream', .42, 'open', 'smile', blush=False)
@ico('draw')
def _(p): p.paint(p.rrect(5, 2, 13, 13, 1), TEAL); p.paint(p.rrect(2, 3, 10, 14, 1), ('#ffbf6b', '#f0923c', '#cb6a2c')); p.put(p.ell(6, 8.5, 2), '#fff4e4')
@ico('disc')
def _(p): p.paint(p.rrect(3, 3, 11, 13, 1), ('#d8d2e4', '#aaa0bd', '#7f7496')); p.put(p.line((5, 6), (9, 10), w=2) | p.line((9, 6), (5, 10), w=2), '#ffffff')
@ico('snd')
def _(p): p.paint(p.poly((2, 6), (5, 6), (9, 2), (9, 13), (5, 10), (2, 10)), CLOTH); p.put(p.line((11, 5), (12, 7), (12, 8), (11, 10)), '#ffffff')
@ico('mute')
def _(p): p.paint(p.poly((2, 6), (5, 6), (9, 2), (9, 13), (5, 10), (2, 10)), CLOTH); p.put(p.line((11, 6), (14, 9)) | p.line((14, 6), (11, 9)), RED[1])
@ico('music')
def _(p): p.put(p.rect(5, 3, 6, 11) | p.rect(11, 2, 12, 10) | p.rect(5, 2, 12, 4), '#ffffff'); p.paint(p.ell(4, 12, 2, 1.6) | p.ell(10, 11, 2, 1.6), CLOTH)
@ico('nomusic')
def _(p): p.put(p.rect(5, 3, 6, 11) | p.rect(11, 2, 12, 10) | p.rect(5, 2, 12, 4), '#b9aecb'); p.put(p.ell(4, 12, 2, 1.6) | p.ell(10, 11, 2, 1.6), '#b9aecb'); p.put(p.line((2, 2), (13, 13), w=2), RED[1])
@ico('exit')
def _(p): p.paint(p.rrect(6, 2, 13, 13, 1), WOOD); p.put(p.rect(11, 7, 11, 8), GOLD[1]); p.put(p.rect(1, 7, 6, 8) | p.poly((1, 7.5), (4, 4), (4, 11)), '#ffffff')
@ico('help')
def _(p): p.put(p.bits(4, 2, ['.#####.', '##...##', '.....##', '...###.', '..##...', '.......', '..##...', '..##...']), '#ffffff')
@ico('i_boop')
def _(p):
    p.paint(p.ell(7, 8, 5.4), RED); p.put(p.ell(7, 9.5, 2, 1.6), '#ffffff')
    for x, y in ((3.5, 7), (7, 5), (10.5, 7)): p.put(p.ell(x, y, .7), '#ffffff')
@ico('i_fluff')
def _(p): p.paint(p.poly((7.5, 1), (13, 3), (12, 10), (7.5, 14), (3, 10), (2, 3)), BLUE, d=1); p.put(p.ell(7.5, 7, 2.4, 2), '#ffffff')
@ico('i_buff')
def _(p): p.paint(p.poly((7.5, 1), (13, 7), (10, 7), (10, 13), (5, 13), (5, 7), (2, 7)), GREEN)
@ico('i_debuff')
def _(p): p.paint(p.poly((7.5, 14), (13, 8), (10, 8), (10, 2), (5, 2), (5, 8), (2, 8)), PURP)
@ico('i_mess')
def _(p): p.paint(p.ell(7, 9, 5, 3.4) | p.ell(11, 5, 2) | p.ell(3, 5, 1.6), WOOD)
@ico('i_heal')
def _(p): p.paint(p.rrect(5, 2, 10, 13, 1) | p.rrect(2, 5, 13, 10, 1), ('#ffd0d8', '#ff7a92', '#d24a66'))
@ico('clock')
def _(p):
    """Sand timer for the turn clock."""
    p.put(p.poly((4, 3), (11, 3), (11, 4), (8, 7), (8, 8), (11, 11), (11, 12), (4, 12), (4, 11), (7, 8), (7, 7), (4, 4)), '#dff4ff')
    p.put(p.poly((5, 4), (10, 4), (7.5, 6.5)), GOLD[1]); p.put(p.rect(7, 7, 8, 10), GOLD[1])
    p.paint(p.poly((7.5, 9), (11, 12), (4, 12)), GOLD)
    p.put(p.rect(5, 5, 5, 5) | p.rect(5, 10, 5, 10), '#ffffff')
    p.paint(p.rect(3, 3, 3, 12) | p.rect(12, 3, 12, 12), WOOD)
    p.paint(p.rrect(1, 1, 14, 2, 1) | p.rrect(1, 13, 14, 14, 1), WOOD)
@ico('lock')
def _(p): p.put(p.ell(7.5, 6, 3.4, 4) & ~p.ell(7.5, 6, 1.4, 2.2), '#c3cede'); p.paint(p.rrect(3, 7, 12, 13, 1), GOLD); p.put(p.rect(7, 9, 8, 11), INK)
@ico('star')
def _(p): p.paint(p.poly((7.5, 1), (9.5, 5.5), (14, 6), (10.5, 9), (12, 14), (7.5, 11), (3, 14), (4.5, 9), (1, 6), (5.5, 5.5)), GOLD)


def node(n, fn): NODES['n_' + n] = sub(30, 30, fn)
node('battle', lambda p: head(p, 15, 18, 'red', .68, 'grump', 'smile'))
def _el(p):
    pts = []
    for i in range(20):
        r = 15 if i % 2 == 0 else 11
        pts.append((15 + r * math.cos(i * math.pi / 10), 15 + r * math.sin(i * math.pi / 10)))
    p.paint(p.poly(*pts), RED)
    q = sub(30, 30, lambda q: head(q, 15, 17, 'tri', .6, 'grump', 'flat'))
    p.blit(q)
node('elite', _el)
def _rest(p): head(p, 15, 18, 'cream', .68, 'closed', 'smile'); zed(p, 23, 1, 4)
node('rest', _rest)
def _shop(p):
    p.put(p.ell(15, 9, 5, 6) & ~p.ell(15, 9, 3, 4), WOOD[1]); p.paint(p.poly((5, 10), (25, 10), (27, 27), (3, 27)), GREEN, d=2); bone(p, 10, 19, 10)
node('shop', _shop)
def _ev(p):
    p.paint(p.ell(15, 15, 12), PURP, d=2); p.put(p.bits(10, 6, ['..#####..', '.#######.', '###...###', '......###', '....####.', '...###...', '...###...', '.........', '...###...', '...###...']), '#ffffff')
node('event', _ev)
def _tr(p):
    p.paint(p.rrect(3, 12, 26, 26, 2), WOOD, d=2); p.paint(p.rrect(3, 6, 26, 14, 4), WOOD, d=2)
    for x in (6, 22): p.paint(p.rect(x, 6, x + 2, 26), GOLD)
    p.paint(p.rrect(12, 12, 17, 18, 1), GOLD); p.put(p.rect(14, 14, 15, 16), INK)
node('treasure', _tr)
def _boss(p):
    head(p, 15, 20, 'red', .72, 'grump', 'smile')
    m = p.rect(7, 9, 23, 12) | p.poly((7, 10), (6, 2), (12, 9)) | p.poly((10, 10), (15, 0), (20, 10)) | p.poly((23, 10), (24, 2), (18, 9)); p.seam(m, INK); p.paint(m, GOLD, d=1); p.put(p.rect(14, 9, 16, 11), RED[1])
node('boss', _boss)


def chest(opened):
    def d(p):
        if opened:
            p.paint(p.rrect(4, 6, 51, 18, 4), WOOD, d=2); p.put(p.rect(8, 10, 47, 20), '#4d2f22')
            for a in range(6): star(p, 12 + a * 6, 8 - (a * 5) % 7, '#fff3a0', 2)
            for a in range(5): bone(p, 9 + a * 7, 19 - a % 2 * 2, 7, GOLD if a % 2 else BONE)
        else:
            p.paint(p.rrect(4, 10, 51, 28, 7), WOOD, d=2)
            p.put(p.rect(5, 27, 50, 27), WOOD[2])
        p.paint(p.rrect(4, 22, 51, 43, 2), WOOD, d=2)
        for x in (8, 43):
            p.paint(p.rect(x, 22 if opened else 10, x + 4, 43), GOLD)
        p.paint(p.rrect(23, 20, 32, 31, 1), GOLD); p.put(p.ell(27.5, 24, 1.4) | p.rect(27, 24, 28, 28), INK)
    return sub(56, 46, d)
