"""Tiny pixel-art toolkit: boolean masks in, shaded pixels out."""
import numpy as np
from PIL import Image, ImageDraw


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def shift(m, dx, dy):
    out = np.zeros_like(m)
    h, w = m.shape
    ys, yd = (slice(0, h - dy), slice(dy, h)) if dy >= 0 else (slice(-dy, h), slice(0, h + dy))
    xs, xd = (slice(0, w - dx), slice(dx, w)) if dx >= 0 else (slice(-dx, w), slice(0, w + dx))
    out[yd, xd] = m[ys, xs]
    return out


def grow(m):
    return m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)


class Pix:
    def __init__(s, w, h, bg=None):
        s.w, s.h = w, h
        s.a = np.zeros((h, w, 4), np.uint8)
        s.Y, s.X = np.mgrid[0:h, 0:w]
        if bg:
            s.put(np.ones((h, w), bool), bg)

    # --- masks -----------------------------------------------------------
    def none(s):
        return np.zeros((s.h, s.w), bool)

    def ell(s, cx, cy, rx, ry=None):
        ry = rx if ry is None else ry
        # the .35 fudge rounds off the lone pixels you get at the poles of small circles
        return ((s.X - cx) / max(rx + .35, .1)) ** 2 + ((s.Y - cy) / max(ry + .35, .1)) ** 2 <= 1.0

    def rect(s, x0, y0, x1, y1):
        return (s.X >= x0) & (s.X <= x1) & (s.Y >= y0) & (s.Y <= y1)

    def rrect(s, x0, y0, x1, y1, r=2):
        m = s.rect(x0, y0, x1, y1)
        for i in range(r):
            k = r - i
            for y in (y0 + i, y1 - i):
                m &= ~(s.rect(x0, y, x0 + k - 1, y) | s.rect(x1 - k + 1, y, x1, y))
        return m

    def poly(s, *pts):
        im = Image.new('1', (s.w, s.h))
        ImageDraw.Draw(im).polygon([(round(x), round(y)) for x, y in pts], fill=1, outline=1)
        return np.array(im)

    def line(s, *pts, w=1):
        im = Image.new('1', (s.w, s.h))
        ImageDraw.Draw(im).line([(round(x), round(y)) for x, y in pts], fill=1, width=w)
        return np.array(im)

    def bits(s, x, y, rows):
        """Stamp an ASCII bitmap; any non-space, non-dot char is on."""
        m = s.none()
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch not in ' .' and 0 <= y + j < s.h and 0 <= x + i < s.w:
                    m[y + j, x + i] = True
        return m

    def solid(s):
        return s.a[..., 3] > 0

    # --- ink -------------------------------------------------------------
    def put(s, m, col):
        s.a[m] = (*rgb(col), 255)

    def dot(s, x, y, col):
        if 0 <= x < s.w and 0 <= y < s.h:
            s.a[int(y), int(x)] = (*rgb(col), 255)

    def paint(s, m, ramp, d=1, e=1):
        """ramp=(light, base, dark). Lit from the top-left."""
        li, ba, da = ramp
        s.put(m, ba)
        s.put(m & ~(shift(m, 0, d) & shift(m, e, 0)), li)
        s.put(m & ~(shift(m, 0, -d) & shift(m, -e, 0)), da)

    def seam(s, m, col):
        """Contour where m overlaps something already drawn."""
        s.put(grow(m) & ~m & s.solid(), col)

    def stroke(s, col='#3a2030'):
        o = s.solid()
        s.put(grow(o) & ~o, col)

    def blit(s, o, x=0, y=0, flip=False):
        a = o.a[:, ::-1] if flip else o.a
        h, w = a.shape[:2]
        x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, s.w), min(y + h, s.h)
        if x1 <= x0 or y1 <= y0:
            return s
        src = a[y0 - y:y1 - y, x0 - x:x1 - x]
        dst = s.a[y0:y1, x0:x1]
        k = src[..., 3] > 0
        dst[k] = src[k]
        return s

    def img(s):
        return Image.fromarray(s.a, 'RGBA')


def dither(p, m, c1, c2, y0, y1):
    """Vertical two-colour blend with an ordered 4x4 Bayer pattern."""
    b = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0
    t = np.clip((p.Y - y0) / max(1, y1 - y0), 0, 1)
    pat = b[p.Y % 4, p.X % 4]
    p.put(m & (t <= pat), c1)
    p.put(m & (t > pat), c2)


def sheet(images, scale=4, cols=6, bg=(150, 205, 235), pad=4):
    """Contact sheet for eyeballing sprites."""
    w = max(i.width for i in images) + pad
    h = max(i.height for i in images) + pad
    rows = (len(images) + cols - 1) // cols
    out = Image.new('RGB', (w * cols, h * rows), bg)
    for n, i in enumerate(images):
        out.paste(i, ((n % cols) * w + pad // 2, (n // cols) * h + pad // 2), i)
    return out.resize((out.width * scale, out.height * scale), Image.NEAREST)
