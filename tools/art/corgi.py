"""The corgi. Everything in the game is built out of these parts."""
from pix import Pix, grow, shift

INK = '#3a2030'
WHITE = ('#ffffff', '#fff4e4', '#e8cdbf')
PINK = ('#ffc4c8', '#f79aa8', '#dd7089')
COATS = {
    'red':   dict(fur=('#ffbf6b', '#f0923c', '#cb6a2c'), white=WHITE, deep='#a44c24'),
    'tri':   dict(fur=('#655a78', '#453b57', '#2f2740'), white=WHITE, deep='#211a30', tan=('#f2ab62', '#dd8843', '#b8652f')),
    'cream': dict(fur=('#fff0c9', '#f8d698', '#dcab69'), white=WHITE, deep='#b98549'),
    'sable': dict(fur=('#dd9a5c', '#b9713e', '#8f4f2d'), white=WHITE, deep='#6d3823'),
    'mud':   dict(fur=('#b98a5e', '#93663f', '#6f4a2e'), white=('#d9b48c', '#c39a70', '#9c744f'), deep='#53341f'),
    'rose':  dict(fur=('#ffb59a', '#ee8263', '#c75c4a'), white=WHITE, deep='#9c3f39'),
    'blue':  dict(fur=('#b9c3d6', '#8c99b3', '#69748f'), white=WHITE, deep='#4c5570', tan=('#f2ab62', '#dd8843', '#b8652f')),
}


def head(p, cx, cy, coat='red', s=1.0, eyes='open', mouth='smile', tilt=0, ears='up', blush=True):
    """Front-facing head. cx,cy is the centre of the skull; s scales it."""
    c = COATS[coat]
    R = lambda v: int(round(v * s))
    fur, wh = c['fur'], c['white']
    # ears
    for sd in (-1, 1):
        dy = R(2) if (ears == 'half' and sd == 1) else 0
        if ears == 'back':
            tip, b1, b2 = (cx + sd * R(18), cy - R(7)), (cx + sd * R(12), cy + R(1)), (cx + sd * R(5), cy - R(9))
        else:
            tip, b1, b2 = (cx + sd * R(12), cy - R(19) + dy), (cx + sd * R(14), cy - R(1)), (cx + sd * R(2), cy - R(8))
        e = p.poly(b1, (tip[0] + sd * R(2), tip[1] + R(4)), (tip[0] + sd * R(1), tip[1] + R(1)), tip,
                   (tip[0] - sd * R(2), tip[1]), (tip[0] - sd * R(4), tip[1] + R(2)), b2)
        p.paint(e, fur)
        k = .55
        mx, my = (b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2
        q = lambda t: (mx + (t[0] - mx) * k, my + (t[1] - my) * k - R(1))
        inner = p.poly(q(b1), (mx + (tip[0] - mx) * .74, my + (tip[1] - my) * .74), q(b2)) & e
        p.paint(inner, PINK)
    # skull + cheek fluff
    sk = p.ell(cx, cy, R(12.6), R(10.4)) | p.ell(cx, cy + R(4), R(14.4), R(7.2))
    p.seam(sk, c['deep'])
    p.paint(sk, fur, d=max(1, R(1)), e=1)
    if 'tan' in c:
        for sd in (-1, 1):
            t = p.ell(cx + sd * R(9.5), cy + R(5), R(5.5), R(5.5)) & sk
            p.paint(t, c['tan'])
            p.put(p.ell(cx + sd * R(6), cy - R(5), R(1.8), R(1.2)) & sk, c['tan'][0])
    # white blaze, muzzle, lower cheeks
    bl = p.poly((cx - R(1), cy - R(10)), (cx + R(1), cy - R(10)), (cx + R(4), cy + R(4)), (cx - R(4), cy + R(4)))
    mz = p.ell(cx, cy + R(6), R(8.4), R(5.6)) | (p.ell(cx, cy + R(9), R(12), R(4)))
    w = (bl | mz) & sk
    p.put(w, wh[1])
    p.put(w & ~shift(sk, 0, -max(1, R(1))), wh[2])
    # eyes
    ew, eh, t = max(2, R(3)), max(2, R(4)), max(1, R(1))
    ey = cy + R(1)
    dark = '#2a1626'
    for sd in (-1, 1):
        x = cx + sd * R(6.4)
        x0, y0 = x - ew // 2, ey - eh // 2
        x1, y1 = x0 + ew - 1, y0 + eh - 1
        arc = lambda up: p.line((x0 - t, ey + (t if up else 0)), (x0 + t - 1, ey - (t if up else -t)), (x1 - t + 1, ey - (t if up else -t)), (x1 + t, ey + (t if up else 0)), w=t)
        if eyes in ('open', 'grump', 'wide'):
            if eyes == 'wide':
                p.put(p.rrect(x0 - t - t, y0 - t, x1 + t + t, y1 + t, 1 + (s > 1.2)), '#ffffff')
                p.seam(p.rrect(x0 - t - t, y0 - t, x1 + t + t, y1 + t, 1 + (s > 1.2)), c['deep'])
                p.put(p.rrect(x0 + (t > 1), y0 + 1, x1 - (t > 1), y1, int(s > 1.2)), dark)
            else:
                p.put(p.rrect(x0, y0, x1, y1, int(s > 1.2)), dark)
            p.put(p.rect(x0 + (s > 1.2), y0 + (eyes == 'wide') + (s > 1.2), x0 + (s > 1.2) + t - 1, y0 + (eyes == 'wide') + (s > 1.2) + t - 1), '#ffffff')
            if eyes == 'grump':
                a, b = (x0 - t, y0 - t - t), (x1 + t, y0)
                if sd == 1:
                    a, b = (x0 - t, y0), (x1 + t, y0 - t - t)
                p.put(p.line(a, b, w=t) | p.line((a[0], a[1] - 1), (b[0], b[1] - 1), w=t), dark)
        elif eyes == 'closed':
            p.put(arc(False), dark)
        elif eyes == 'happy':
            p.put(arc(True), dark)
        elif eyes == 'squint':
            i, o = (x1 + t, x0 - t) if sd == -1 else (x0 - t, x1 + t)
            p.put(p.line((o, ey - 2 * t), (i, ey), (o, ey + 2 * t), w=t), dark)
        elif eyes == 'star':
            st = p.ell(x, ey, .6 * s, 3 * s) | p.ell(x, ey, 3 * s, .6 * s) | p.ell(x, ey, 1.4 * s)
            p.seam(st, c['deep'])
            p.put(st, '#ffdf3e')
        if blush:
            bx = cx + sd * R(10.6)
            p.put(p.rect(bx - t, cy + R(5), bx + t, cy + R(5) + t) & sk, '#ff9a96')
    # nose + mouth
    ny = cy + R(3)
    nw = max(1, R(2))
    nose = p.rect(cx - nw, ny - R(1), cx + nw, ny) | p.rect(cx - max(0, nw - t), ny, cx + max(0, nw - t), ny + t)
    p.put(nose, '#2a1626')
    p.put(p.rect(cx - t, ny - R(1), cx - 1, ny - R(1) + t - 1), '#9a7a90')
    my = ny + R(3)
    if mouth in ('smile', 'pant'):
        if mouth == 'pant':
            p.put(p.rrect(cx - R(2), my, cx + R(2), my + R(5), 1), '#ff6f8b')
            p.put(p.rect(cx, my + t, cx, my + R(3)), '#d94a6b')
        for sd in (-1, 1):
            p.put(p.line((cx, my - t), (cx + sd * R(1), my), (cx + sd * R(3), my), (cx + sd * R(4), my - t), w=t), '#5a3040')
    elif mouth == 'bork':
        p.put(p.rrect(cx - R(4), my - t, cx + R(4), my + R(5), 1 + (s > 1.2)), '#6a1a34')
        p.put(p.rrect(cx - R(2), my + R(2), cx + R(2), my + R(5), 1), '#ff6f8b')
        for sd in (-1, 1):
            p.put(p.rect(cx + sd * R(3) - (t // 2), my - t, cx + sd * R(3) - (t // 2) + t - 1, my), '#ffffff')
    elif mouth == 'flat':
        p.put(p.line((cx - R(2), my), (cx + R(2), my), w=max(1, R(1))), '#5a3040')
    elif mouth == 'o':
        p.put(p.ell(cx, my + R(1), R(1.4)), '#5a1a30')
    return dict(cx=cx, cy=cy, s=s, top=cy - R(10), sk=sk)


def leg(p, x, y0, y1, c, far=False, w=5):
    m = p.rrect(x, y0, x + w, y1, 1)
    r = c['fur']
    if far:
        r = (r[2], r[2], c['deep'])
    p.paint(m, r)
    sock = m & (p.Y >= y1 - 4)
    wr = c['white']
    p.paint(sock, (wr[2], wr[2], wr[2]) if far else wr)
    return m


def body(p, x, y, c, pose='stand', f=0, w=37, h=19):
    """Side-on body facing right. x,y = rump left / belly line."""
    gy = y + 8                      # ground
    top = y - h + 1
    if pose == 'run':
        sp = [(-3, 3), (3, -3), (5, -5), (0, 0)][f % 4]
        a, b = sp
        far = [(x + 8 + b, -1), (x + w - 9 + a, -1)]
        near = [(x + 3 + a, 0), (x + w - 14 + b, 0)]
    else:
        far = [(x + 9, 0), (x + w - 8, 0)]
        near = [(x + 3, 0), (x + w - 13, 0)]
    if pose != 'loaf':
        for lx, dy in far:
            leg(p, lx, y - 4, gy - 1 + dy, c, far=True)
    # tail nub
    p.paint(p.ell(x + 1, top + 5, 3.2, 3), c['fur'])
    m = p.rrect(x, top, x + w, y + (1 if pose != 'loaf' else 8), 7) | p.ell(x + 8, y - 8, 9.5, 10)
    p.paint(m, c['fur'], d=2)
    # belly and fluffy pants
    bel = m & (p.Y >= (y - 1 if pose != 'loaf' else y + 4))
    p.paint(bel, c['white'])
    pants = p.ell(x + 2, y - 5 + (6 if pose == 'loaf' else 0), 5.5, 7) & m
    p.paint(pants, c['white'])
    if pose != 'loaf':
        for lx, dy in near:
            l = leg(p, lx, y - 4, gy + dy, c)
        # soften the top of the near legs into the body
        for lx, dy in near:
            p.put(p.rect(lx + 1, y - 4, lx + 4, y - 3), c['fur'][1])
    else:
        for lx in (x + 8, x + w - 6):
            p.paint(p.rrect(lx, gy - 3, lx + 8, gy, 1), c['white'])
    chest = p.ell(x + w - 2, y - 6, 7.5, 9)
    p.paint(chest, c['white'])
    return m


def corgi(coat='red', pose='stand', f=0, eyes='open', mouth='smile', outfit=None, W=76, H=66, ears='up', stroke=True):
    """A full battle sprite. Faces right. outfit is an object with back/mid/front hooks."""
    p = Pix(W, H)
    c = COATS[coat]
    bob = [0, 1, 0, -1][f % 4] if pose == 'run' else f % 2
    gy = H - 3
    bx, by = 12, gy - 8
    hx, hy = 51, 33 + bob
    if pose == 'sleep':
        hy = gy - 12 + (f % 2)
        pose, eyes, mouth = 'loaf', 'closed', 'flat'
    g = dict(hx=hx, hy=hy, bx=bx, by=by, gy=gy, top=hy - 10, f=f, pose=pose, c=c, s=1.0)
    if outfit and hasattr(outfit, 'back'):
        outfit.back(p, g)
    yb = by + (1 if pose == 'stand' and f % 2 else 0)
    g['body'] = body(p, bx, yb if pose != 'run' else by + min(0, bob), c, pose, f)
    if outfit and hasattr(outfit, 'mid'):
        outfit.mid(p, g)
    head(p, hx, hy, coat, 1.0, eyes, mouth, ears=ears)
    if outfit and hasattr(outfit, 'front'):
        outfit.front(p, g)
    if stroke:
        p.stroke(INK)
    return p
