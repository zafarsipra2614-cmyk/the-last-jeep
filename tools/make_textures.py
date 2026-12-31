"""Generates js/textures.js: tiling rock, gravel and dry-stone wall images.
Each has a colour image, a normal map (N) and a packed map (M: red = ambient occlusion, green = roughness).
Only needed when changing the look. Run from the project folder: python3 tools/make_textures.py
Needs numpy, scipy and pillow. Images are embedded so the game also works by double-clicking index.html."""
import base64, io, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
R = np.random.default_rng(7)

def fbm(h, w, beta, seed, stretch=1.0):
    """Tiling cloud-like noise, 0 mean, unit spread."""
    r = np.random.default_rng(seed)
    fy = np.fft.fftfreq(h)[:, None] * h; fx = np.fft.fftfreq(w)[None] * w
    f = np.sqrt((fy * stretch) ** 2 + fx ** 2); f[0, 0] = 1
    a = f ** (-beta); a[0, 0] = 0
    n = np.fft.ifft2(a * np.exp(2j * np.pi * r.random((h, w)))).real
    return (n - n.mean()) / n.std()

def cells(n, count, warp, aspect=(1, 1), pts=None):
    """Tiling cell pattern: returns cell id, crack distance, offset from the cell centre."""
    if pts is None: pts = R.random((count, 2))
    ax, ay = aspect
    y, x = np.mgrid[0:n, 0:n] / n
    x = (x + warp * fbm(n, n, 2.3, count)) % 1; y = (y + warp * fbm(n, n, 2.3, count + 1)) % 1
    box = np.array([ax, ay], float)
    t = cKDTree((pts * box) % box, boxsize=box)
    d, i = t.query(np.stack([x * ax, y * ay], -1).reshape(-1, 2) % box, k=2)
    i0 = i[:, 0].reshape(n, n); edge = (d[:, 1] - d[:, 0]).reshape(n, n)
    dx = ((x - pts[i0, 0] + .5) % 1) - .5; dy = ((y - pts[i0, 1] + .5) % 1) - .5
    return i0, edge, dx, dy, len(pts)

def shade(h, strength):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    nz = 1 / np.sqrt(gx * gx + gy * gy + 1)
    return np.clip((-gx * -.5 + -gy * -.62 + .6) * nz, 0, 1.3)

def tint(lum, base, warm, k):
    c = np.array(base)[None, None] * (1 - k[..., None]) + np.array(warm)[None, None] * k[..., None]
    return np.clip(c * lum[..., None], 0, 1)

def rock(n=512):
    """Weathered, tilted schist: uneven layers that break into ledges, chipped planes, no drawn-on crack lines."""
    y, x = np.mgrid[0:n, 0:n] / n
    h = np.zeros((n, n)); tone = np.zeros((n, n))
    for turns, tilt, warp, amp, seed in [(4, 1, .55, 1, 61), (9, 2, .8, .5, 63), (23, 5, 1.0, .22, 65)]:
        p = turns * y + tilt * x + warp * fbm(n, n, 1.9, seed)
        f = p % 1; ledge = np.minimum(f / .86, (1 - f) / .14)            # slow rise, sharp drop
        thick = np.clip(.75 + .45 * fbm(n, n, 1.8, seed + 100), .1, 1.4)  # layers fade in and out
        h += amp * ledge * thick
        tone += amp * .09 * np.sin(2.4 * np.floor(p) + 1.3 * fbm(n, n, 1.6, seed + 200))
    for count, amp, warp in [(40, .55, .06), (260, .26, .03), (1600, .10, .012)]:
        i, e, dx, dy, m = cells(n, count, warp, (1, 1.8))
        tx, ty = R.normal(0, 1, m), R.normal(.3, 1, m)
        h += amp * (R.random(m)[i] * .5 + (tx[i] * dx + ty[i] * dy) * np.sqrt(count) * .7)
        tone += amp * .10 * R.normal(0, 1, m)[i]
    h += .13 * fbm(n, n, 1.25, 3)
    h = gaussian_filter(h, .6, mode='wrap')
    hollow = np.clip(np.maximum(gaussian_filter(h, 14, mode='wrap') - h, (gaussian_filter(h, 4, mode='wrap') - h) * 1.6) * .8, 0, .55)
    lum = (.52 + .46 * shade(h, 4.5)) * (1 + tone) * (1 + .10 * fbm(n, n, .7, 5)) * (1 - hollow)
    k = np.clip(.42 + .30 * fbm(n, n, 1.7, 9) + tone, 0, 1)
    return tint(lum, (.74, .73, .73), (.82, .70, .57), k), h * 5, 1 - hollow, .90 - .10 * np.clip(h - h.mean(), 0, 1)

def gravel(n=512):
    h = np.zeros((n, n)); tone = np.zeros((n, n))
    for count, amp in [(900, .5), (5200, .35)]:
        i, e, _, _, m = cells(n, count, .002)
        size = R.random(m)[i]; bump = np.clip(e * np.sqrt(count) * 1.6, 0, 1) * (size > .45)
        h += amp * bump * size; tone += .16 * amp * R.normal(0, 1, m)[i] * (bump > .1)
    h += .10 * fbm(n, n, 1, 21)
    lum = (.76 + .24 * shade(h, 2.2)) * (1 + tone) * (1 + .05 * fbm(n, n, 1.4, 22))
    return tint(lum, (.90, .88, .84), (.95, .85, .70), np.clip(.45 + .3 * fbm(n, n, 1.5, 23), 0, 1)), h * 1.3, np.clip(.62 + h * 1.1, .4, 1), .93 - .12 * np.clip(h, 0, 1)

def wall(n=512, rows=13):
    """Dry-stone courses: flat slabs of uneven height and length, packed close, with small chips in the gaps."""
    y, x = np.mgrid[0:n, 0:n] / n
    x = x + .010 * fbm(n, n, 1.8, 41); y = (y + .012 * fbm(n, n, 2.0, 42)) % 1
    cut = np.cumsum(R.uniform(.55, 1.6, rows)); cut = np.r_[0, cut / cut[-1]]
    h = np.zeros((n, n)); tone = np.zeros((n, n)); warm = np.zeros((n, n)); gap = np.ones((n, n))
    for r in range(rows):
        a, b = cut[r], cut[r + 1]; w = np.cumsum(R.uniform(.5, 1.9, R.integers(5, 9))); w = np.r_[0, w / w[-1]]; u = (x + R.random()) % 1
        for k in range(len(w) - 1):
            m = (y >= a) & (y < b) & (u >= w[k]) & (u < w[k + 1]); top = R.uniform(0, .008)
            d = np.minimum(np.minimum(y - a - top, b - y), np.minimum(u - w[k], w[k + 1] - u))[m]
            f = np.clip(d / .011, 0, 1) ** .55
            h[m] = f * R.uniform(.55, 1.1) + ((y[m] - a) * R.normal(0, 5) + (u[m] - w[k]) * R.normal(0, 2.5)) * f
            gap[m] = np.clip(d / .006, 0, 1); tone[m] = R.normal(0, .15); warm[m] = R.random()
    h += .16 * fbm(n, n, 1.0, 31)
    lum = (.50 + .46 * shade(h, 3)) * (.34 + .66 * gap) * (1 + tone) * (1 + .10 * fbm(n, n, .8, 32))
    return tint(lum, (.74, .73, .72), (.80, .68, .55), np.clip(warm * .9, 0, 1)), h * 3, .3 + .7 * gap, .84 + .12 * (1 - gap)

def normal(h):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0))
    n = np.stack([-gx, gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return n * .5 + .5

def jpg(name, a, q, size=512):
    b = io.BytesIO(); im = Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'))
    if size != 512: im = im.resize((size, size), Image.BOX)
    im.save(b, 'JPEG', quality=q, optimize=True, subsampling=0 if name.endswith('N') else 2)
    if len(sys.argv) > 1: im.save(f'{sys.argv[1]}/{name}.png')
    print(name, len(b.getvalue()) // 1024, 'KB')
    return f"{name}:'data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}',"

out = ['// Generated by tools/make_textures.py. Do not edit by hand.', 'const TEX={']
for name, (a, h, ao, ro), q in [('rock', rock(), 80), ('gravel', gravel(), 74), ('wall', wall(), 78)]:
    out += [jpg(name, a, q), jpg(name + 'N', normal(h), 72), jpg(name + 'M', np.stack([ao, ro, np.zeros_like(ao)], -1), 75, 256)]
open('js/textures.js', 'w').write('\n'.join(out + ['};']) + '\n')
