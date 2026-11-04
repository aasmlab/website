"""Render the site's pastel 'flow cloud' backgrounds and their velocity (flow) maps.

The clouds are dye advected through a divergence-free turbulent velocity field, so their
filaments and swirls are real flow structures. The browser later moves each image gently
along its own velocity field (src/components/FlowClouds.astro).

Requires Python 3 with numpy, scipy and Pillow:
    python scripts/render-clouds.py            # writes public/media/clouds/*
"""
import os
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter, zoom
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'media', 'clouds')
os.makedirs(OUT, exist_ok=True)


def hexrgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255.0


def render(name, seed, W=1600, H=800, colors=None, weights=None, glow=(0.72, 0.38), shadow=(0.0, 1.0), drift=0.4, focus=(0.7, 0.55)):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:H, 0:W].astype(float)

    def noise(scale, octaves=5, persistence=0.55):
        f = np.zeros((H, W))
        amp, total = 1.0, 0.0
        for o in range(octaves):
            cells = max(2, int(scale * 2 ** o))
            g = rng.standard_normal((max(2, int(cells * H / W)) + 3, cells + 3))
            f += amp * zoom(g, (H / (g.shape[0] - 3), W / (g.shape[1] - 3)), order=3)[:H, :W]
            total += amp
            amp *= persistence
        f /= total
        return (f - f.mean()) / f.std()

    s = W / 1200  # keep velocities in proportion to image size
    psi = noise(2.5, 4) + 0.35 * noise(7, 3) + 0.12 * noise(16, 2)
    u = np.gradient(psi, axis=0) * 8.5 * s + drift * s
    v = -np.gradient(psi, axis=1) * 8.5 * s

    # Trace every pixel's path backwards through the flow once, then sample the dye a single
    # time: the filaments stay sharp instead of blurring with every step.
    py, px = yy.copy(), xx.copy()
    for _ in range(55):
        du = map_coordinates(u, [py, px], order=1, mode='nearest')
        dv = map_coordinates(v, [py, px], order=1, mode='nearest')
        px -= du
        py -= dv

    def advect(f):
        return map_coordinates(f, [py, px], order=3, mode='mirror')

    sig = lambda z: 1 / (1 + np.exp(-z))

    def gas(env_scale, bias, detail=5):
        env = sig(noise(env_scale, 3) * 2.4 - bias)
        w = np.clip(1.2 - np.abs(noise(detail, 4)), 0, 1.2) ** 2
        return advect(env * (0.35 + 0.65 * w))

    clouds = [gas(1.6, 0.4), gas(2.2, 0.9), gas(1.9, 1.3), gas(2.8, 1.7)]
    dust = advect(sig(noise(2.0, 4) * 2.2 - 1.0))

    def light(f):
        gy, gx = np.gradient(gaussian_filter(f, 9))  # broad, volumetric shading, not embossing
        return np.clip(-(gx + gy) * 90, -1, 1)

    # Gas gathers around a focus and thins out elsewhere, leaving open light for text
    fx, fy = focus
    mask = 0.25 + 0.75 * np.exp(-(((xx - W * fx) / (W * 0.5)) ** 2 + ((yy - H * fy) / (H * 0.85)) ** 2))

    # Ink in water: each cloud absorbs the complement of its colour, so the ground stays light
    # and overlapping dye deepens naturally. Then soft light and shade on top.
    t = np.linspace(0, 1, H)[:, None, None]
    ground = hexrgb('#f6f8f4') * (1 - t) + hexrgb('#eaeee8') * t
    A = np.zeros((H, W, 3))
    for f, c, w in zip(clouds, colors, weights):
        A += (f * mask)[..., None] * (1 - hexrgb(c)) * w * 0.85
        A += gaussian_filter(f * mask, 22)[..., None] * (1 - hexrgb(c)) * w * 0.22  # haze
    img = ground * np.exp(-A)
    # Light: a soft bloom where the gas is lit from within
    gx, gy = glow
    bloom = np.exp(-(((xx - W * gx) / (W * 0.16)) ** 2 + ((yy - H * gy) / (H * 0.30)) ** 2))
    img = img + (1 - img) * (bloom * 0.6)[..., None]
    # Shade: thicker dust lanes and a sage-grey shadow pooling softly in one corner
    img *= (1 - 0.07 * dust * mask)[..., None]
    sx, sy = shadow
    corner = np.exp(-(((xx - W * sx) / (W * 0.45)) ** 2 + ((yy - H * sy) / (H * 0.65)) ** 2))
    img = img * (1 - 0.12 * corner[..., None]) + hexrgb('#6d8277') * 0.12 * corner[..., None]
    img = np.clip(img, 0, 1)
    Image.fromarray((img * 255).astype(np.uint8)).save(os.path.join(OUT, name + '.webp'), quality=84, method=6)
    Image.fromarray((img * 255).astype(np.uint8)).save(os.path.join(OUT, name + '.jpg'), quality=84, optimize=True, progressive=True)

    # Flow map for the browser: velocity in pixels per step, scaled into 0..255 (128 = still)
    fw, fh = 256, 128
    us = zoom(u, (fh / H, fw / W), order=1)
    vs = zoom(v, (fh / H, fw / W), order=1)
    m = max(np.abs(us).max(), np.abs(vs).max())
    rgb = np.stack([0.5 + 0.5 * us / m, 0.5 + 0.5 * vs / m, np.full_like(us, 0.5)], -1)
    Image.fromarray((rgb * 255).astype(np.uint8)).save(os.path.join(OUT, name + '.flow.png'), optimize=True)
    print(name, 'max speed', round(float(m), 2))


PASTEL = ['#88c2a6', '#80c4cf', '#eebe86', '#e2a5b6']
render('hero', 11, W=2000, H=1000, colors=PASTEL, weights=[1.0, 0.85, 0.75, 0.6], glow=(0.74, 0.3), shadow=(0.0, 1.05), focus=(0.78, 0.6))
render('header', 23, W=2000, H=800, colors=['#8fc6ab', '#86c9d0', '#efc690', '#bcb4e2'], weights=[0.9, 0.8, 0.7, 0.55], glow=(0.8, 0.3), shadow=(1.0, 1.05), focus=(0.82, 0.5))
render('band', 37, W=2000, H=800, colors=['#8cc4a8', '#93bfe0', '#efbf8c', '#dfa8bf'], weights=[0.95, 0.8, 0.7, 0.55], glow=(0.25, 0.4), shadow=(1.0, 0.0), focus=(0.5, 0.5))
