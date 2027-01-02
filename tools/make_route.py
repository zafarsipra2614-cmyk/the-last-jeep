"""Generates js/realmap.js: the 2 km game road, laid out from the real bends of the Fairy Meadows jeep track, and the land around it.
Bends and heights: docs/road-points.csv and docs/game-route.md. Road (c) OpenStreetMap contributors (ODbL). Heights: Copernicus DEM GLO-30,
(c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the EU and ESA. Download:
https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N35_00_E074_00_DEM/Copernicus_DSM_COG_10_N35_00_E074_00_DEM.tif
Run from the project folder: python3 tools/make_route.py path/to/dem.tif [--plot picture.png]
Needs numpy, scipy and rasterio. Game axes: x = west, y = up, z = north, in metres. The origin is on the road at ORIGIN, near the end."""
import base64, csv, sys
import numpy as np, rasterio
from scipy.ndimage import map_coordinates, gaussian_filter1d as smooth, gaussian_filter, maximum_filter
END, RUNOUT, LEAD, ORIGIN = 2000, 150, 40, 1900
# The bends kept, in the order they come on the real road: (real km, degrees, radius in m), + is right. Dull stretches and small bends
# are left out, and some angles are trimmed so that the shortened road does not run into itself. A number alone is straight road; '*' shares out
# what is left of the section. 'flip': a hairpin that doubles back up the same slope, so the drop changes sides in it.
SECTIONS = [
 (0, 500, (0, 4), [44, (.84, 172, 13.5, 'flip'), '*', (2.33, -174, 13.5, 'flip'), '*', (2.75, 176, 13.5, 'flip'), '*', (3.25, -174, 13.5, 'flip'), '*', (3.82, 34, 24), 16]),
 (500, 1000, (4.6, 7), ['*', (4.77, -64, 20), '*', (5.00, 92, 15), '*', (5.10, -95, 17), '*', (5.18, 96, 15), 34, (5.27, -87, 18), '*', (5.47, 62, 15), 52, (6.80, 172, 12, 'flip'), 36, (6.99, -172, 12, 'flip'), '*']),
 (1000, 1500, (7, 10.3), ['*', (7.17, -68, 15), '*', (7.25, 92, 15), '*', (7.38, -95, 15), '*', (7.44, 80, 18), '*', (7.49, -77, 18), '*', (7.61, 88, 18), 42, (7.79, -92, 15), '*', (8.02, 95, 14), '*', (8.09, -90, 18), '*', (8.47, 96, 13), '*', (8.61, -98, 17), '*', (9.33, 70, 17), '*']),
 (1500, 1800, (10.3, 12.1), ['*', (10.46, 176, 9.5, 'flip'), 19, (10.60, -176, 9.5, 'flip'), 19, (10.89, 176, 9.5, 'flip'), 19, (11.00, -176, 9.5, 'flip'), 17, (11.18, -32, 18), '*', (11.22, 70, 15), 30, (11.46, -62, 16), '*']),
 (1800, 2000, (12.1, 16.2), ['*', (12.51, 42, 30), '*', (12.59, -60, 32), '*', (12.68, 46, 34), '*', (15.81, 30, 45), (15.89, -28, 45), '*'])]
GRADE = [(0, .03), (60, .055), (250, .075), (470, .085), (540, .12), (760, .135), (800, .13), (980, .125), (1040, .095), (1300, .085), (1480, .10), (1540, .13), (1700, .135), (1790, .11), (1830, .06), (2000, .045), (2150, .03)]
CLIMB = 200

curv = np.zeros(LEAD + END + RUNOUT); flips = []; kept = []; total = 0
for a, b, km, parts in SECTIONS:
    arc = lambda p: abs(np.radians(p[1])) * p[2]
    fixed = sum(arc(p) if isinstance(p, tuple) else p for p in parts if p != '*'); gap = (b - a - fixed) / parts.count('*')
    print(f'{a}-{b}: bends {sum(isinstance(p, tuple) for p in parts)}, straights between them {gap:.0f} m'); assert gap > 5
    s = float(a)
    for p in parts:
        if p == '*': s += gap
        elif not isinstance(p, tuple): s += p
        else:
            n = arc(p); i = np.arange(len(curv)) - LEAD; f = np.clip(np.minimum(i + .5 - s, s + n - i + .5), 0, 1); curv += -np.sign(p[1]) * f / p[2]
            if len(p) > 3: flips.append(round(s + n / 2))
            kept.append((round(s + n / 2), p[0], p[1])); s += n
curv = smooth(curv, 2.6)
th = np.cumsum(curv); th += np.pi - th[LEAD + END:].mean()  # heading, 0 = north, growing to the left; the last stretch runs due south
X, Z = np.cumsum(np.sin(th)), np.cumsum(np.cos(th)); o = LEAD + ORIGIN; X -= X[o]; Z -= Z[o]
s = np.arange(len(curv)) - LEAD
g = smooth(np.interp(s, *zip(*GRADE)), 12); inside = (s >= 0) & (s < END); k = CLIMB / g[inside].sum(); g *= k; Y = np.cumsum(g); Y -= Y[o]
print('climb %.0f m, steepest %.1f%%, tightest bend %.1f m' % (Y[LEAD + END - 1] - Y[LEAD], g.max() * 100, 1 / np.abs(curv).max()))
for a, b, *_ in SECTIONS: q = (s >= a) & (s < b); print(f'  {a}-{b}: climbs {g[q].sum():.0f} m, {g[q].mean() * 100:.1f}%')
side = np.array([-1 if sum(f <= i for f in flips) % 2 == 0 else 1 for i in s]); print('flips at', flips, '| drop on the left for %.0f%% of the way' % (100 * (side[inside] < 0).mean()))
# the road must never come too close to itself
D = np.hypot(X[:, None] - X[None], Z[:, None] - Z[None]); far_ = np.abs(s[:, None] - s[None]) > 45; m = np.where(far_, D, 1e9); i = np.unravel_index(m.argmin(), m.shape); print('closest the road comes to itself: %.1f m, at %d and %d' % (m.min(), s[i[0]], s[i[1]]))
assert m.min() > 15 or '--plot' in sys.argv

# ---------- the land: real cross-sections of the valley, set beside the game road ----------
kx = 111320 * np.cos(np.radians(35.45)); ky = 110950
ds = rasterio.open(sys.argv[1]); H = ds.read(1).astype(float); T = ds.transform
def height(e, n, a=H): return map_coordinates(a, [(n / ky - T.f) / T.e - .5, (e / kx - T.c) / T.a - .5], order=1)
rows = list(csv.DictReader(open('docs/road-points.csv'))); rd = np.array([float(r['distance_m']) for r in rows])
rE, rN, rH = (smooth(np.array([float(r[k]) for r in rows]) * f, 25) for k, f in (('lon', kx), ('lat', ky), ('height_m_smoothed', 1)))
realkm = np.interp(s, [a for a, *_ in SECTIONS] + [END], [c[0] * 1000 for _, _, c, _ in SECTIONS] + [16200])  # the real place each game metre stands for
# spine: the road with its bends ironed out. Every point of the valley has a place along it and across it
sx, sz = smooth(X, 110, mode='nearest'), smooth(Z, 110, mode='nearest'); sy = smooth(Y, 60, mode='nearest')
L = np.arange(-1700, 1701, 20.); real = np.interp(realkm, rd, np.arange(len(rd)))
# cut across the way the real valley side falls, which is not the same all along the road
Hs = gaussian_filter(H, 9); pick = lambda v: np.interp(real, np.arange(len(v)), v); pE, pN, pH = pick(rE), pick(rN), pick(rH)
dE, dN = height(pE - 60, pN, Hs) - height(pE + 60, pN, Hs), height(pE, pN - 60, Hs) - height(pE, pN + 60, Hs)
dE, dN = smooth(dE, 60, mode='nearest'), smooth(dN, 60, mode='nearest'); n = np.hypot(dE, dN); dE /= n; dN /= n
print('the slope falls towards (compass, every 250 m):', [round(np.degrees(np.arctan2(dE[LEAD + m], dN[LEAD + m])) % 360) for m in range(0, 2001, 250)])
P = np.array([height(e + L * u, m + L * w) - h for e, m, h, u, w in zip(pE, pN, pH, dE, dN)])
P = smooth(smooth(P, 95, axis=0, mode='nearest'), 1.2, axis=1)   # L grows towards the drop, which is laid out to the east
W = 1500; nx0, nx1, nz0, nz1 = X.min() - W, X.max() + W, Z.min() - W, Z.max() + W; gx, gz = np.arange(nx0, nx1, 30), np.arange(nz0, nz1, 30)
near = np.zeros((len(gz), len(gx)))
order = np.argsort(sz)
for j, z in enumerate(gz):
    c = np.interp(z, sz[order], order); px = np.interp(c, np.arange(len(sx)), sx); past = z - np.clip(z, sz.min(), sz.max())
    prof = P[int(round(c))]; near[j] = np.interp(-(gx - px), L, prof) + np.interp(c, np.arange(len(sy)), sy) - past * .04
rv = []
for c in range(0, len(sx), 12):
    q = (L > 60) & (L < 460); a = np.where(q, P[c], 1e9).argmin(); rv.append((sx[c] - L[a], P[c][a] + sy[c], sz[c]))
rv = np.array(rv); rv = np.r_[[rv[0] + (rv[0] - rv[8]) * k for k in np.arange(6, 0, -.25)], rv, [rv[-1] + (rv[-1] - rv[-9]) * k for k in np.arange(.25, 6.1, .25)]]
rv[:, 0] = smooth(rv[:, 0], 9); rv[:, 2] = smooth(rv[:, 2], 3); rv = rv[::-1]; rv[:, 1] = np.minimum.accumulate(smooth(rv[:, 1], 6))
d = [(-np.interp(Z[LEAD + m], rv[:, 2], rv[:, 1]) + Y[LEAD + m]) for m in range(0, 2001, 250)]; print('height above the river every 250 m:', [round(v) for v in d])
# far mountains, seen from the real end of the road, where Nanga Parbat stands due south
e0, n0, h0 = rE[-60], rN[-60], rH[-60]; fx, fz = np.arange(-15000, 15001, 300), np.arange(-27000, 24001, 300)
B = .5 * maximum_filter(H, 7) + .5 * gaussian_filter(H, 2)
far = np.array([height(e0 - fx, np.full(len(fx), n0 + b), B) for b in fz]) - h0
i = np.unravel_index(far.argmax(), far.shape); print('highest summit %.0f m, at x %d z %d' % (far.max() + h0, fx[i[1]], fz[i[0]]))
def pack(a): return base64.b64encode(np.round(a).clip(-32767, 32767).astype('<i2').tobytes()).decode()
out = f"""// Generated by tools/make_route.py from real map data. Do not edit by hand.
// Road (c) OpenStreetMap contributors, ODbL. Heights: Copernicus DEM GLO-30, (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH
// 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved.
const MAP={{alt:{h0:.1f},flips:{flips},summit:{{x:{fx[i[1]]},z:{fz[i[0]]}}},
road:'{pack(np.c_[X, Y, Z].ravel() * 20)}',
river:'{pack(rv.ravel() * 10)}',
near:{{x:{nx0:.1f},z:{nz0:.1f},step:30,w:{len(gx)},h:{len(gz)},data:'{pack(near.ravel() * 10)}'}},
far:{{x:-15000,z:-27000,step:300,w:{len(fx)},h:{len(fz)},data:'{pack(far.ravel())}'}}}};
"""
assert np.abs(np.c_[X, Y, Z]).max() * 20 < 32767, 'the road is too far from its origin for the way it is stored'
open('js/realmap.js', 'w').write(out); print(len(out) // 1024, 'KB')
if '--plot' in sys.argv:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    f, (a, b) = plt.subplots(1, 2, figsize=(15, 9)); a.contour(-gx, gz, near, 40, linewidths=.4, colors='#999'); a.plot(-rv[:, 0], rv[:, 2], 'b-', lw=1)
    for v, c in ((-1, 'k'), (1, 'r')): q = np.where(side == v, 1, np.nan); a.plot(-X * q, Z * q, c, lw=1.6)
    for m, km, ang in kept: a.text(-X[LEAD + m], Z[LEAD + m], f'{km}', fontsize=6, color='g')
    for m in range(0, 2001, 100): a.plot(-X[LEAD + m], Z[LEAD + m], 'o', ms=3, color='orange'); a.text(-X[LEAD + m] - 30, Z[LEAD + m], str(m), fontsize=6)
    a.set_aspect('equal'); a.set_xlim(-X.max() - 250, -X.min() + 350); a.set_ylim(Z.min() - 100, Z.max() + 100)
    for m in (100, 400, 700, 1000, 1300, 1600, 1900): b.plot(L, P[LEAD + m], label=str(m))
    b.set_xlim(-600, 900); b.set_ylim(-500, 700); b.legend(); plt.tight_layout(); plt.savefig(sys.argv[sys.argv.index('--plot') + 1], dpi=75)
