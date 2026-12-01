"""Render the original Greyhaven plate. Run from the repository root with Pillow and NumPy."""

import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


W, H = 1920, 960
random.seed(17)
rng = np.random.default_rng(17)
Y, X = np.mgrid[0:H, 0:W]


def noise(width, height):
    tile = Image.fromarray(rng.integers(0, 255, (height, width), dtype=np.uint8))
    return np.asarray(tile.resize((W, H), Image.Resampling.BICUBIC), dtype=float) / 255 - 0.5


def color(v):
    return tuple(int(np.clip(k, 0, 255)) for k in v)


def mix(a, b, t):
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


cloud = noise(8, 9) * 17 + noise(18, 23) * 8 + noise(65, 38) * 3
glow = np.exp(-(((X - 1520) / 660) ** 2 + ((Y - 440) / 460) ** 2))
horizon = (Y / H) ** 0.85
sky = np.empty((H, W, 3))
for c, (low, gain, flare) in enumerate([(7, 63, 44), (15, 77, 57), (17, 69, 43)]):
    sky[:, :, c] = low + gain * horizon + glow * flare + cloud * (0.35 + 0.65 * glow)
canvas = Image.fromarray(np.clip(sky, 0, 255).astype('uint8'))
d = ImageDraw.Draw(canvas)
for _ in range(740):
    x, y = random.randrange(W), random.randrange(400)
    bright = random.randint(5, 33) * (1 - y / 480)
    d.point((x, y), color(sky[y, x] + bright))


def ridge(level, baseline, scale):
    xs = np.arange(W + 1)
    ys = np.full(W + 1, baseline, dtype=float)
    for span, amplitude in [(420, 70), (160, 21), (52, 9), (17, 4), (4, 2)]:
        grid = np.arange(-span, W + 2 * span, span)
        ys += np.interp(xs, grid, rng.normal(size=len(grid))) * amplitude * scale
    return ys + 28 * np.sin(xs / 325 + level)


def pine(draw, x, y, ht, shade, detailed=False):
    width = ht * random.uniform(0.13, 0.23)
    skew = random.uniform(-0.025, 0.025) * ht
    trunk = [(x, y), (x + skew - 0.007 * ht, y - ht), (x + skew + 0.009 * ht, y - ht), (x + 0.015 * ht, y)]
    draw.polygon(trunk, fill=shade)
    steps = 14 if detailed else 7
    sides = []
    for sign in (-1, 1):
        edge = [(x + skew, y - ht - random.uniform(0, 0.035 * ht))]
        for j in range(1, steps + 1):
            t = j / steps
            yy = y - ht + t * 0.89 * ht
            ext = width * (t ** 0.84) * random.uniform(0.74, 1.16)
            edge += [(x + skew * (1 - t) + sign * ext, yy), (x + sign * ext * .47, yy - ht * .028)]
        sides.append(edge)
    draw.polygon(sides[0] + list(reversed(sides[1])), fill=shade)


for i, (base, scale, shade, trees) in enumerate([
    (465, .57, (77, 97, 88), 0), (505, .63, (65, 84, 77), 0),
    (545, .54, (52, 72, 65), 5), (586, .50, (42, 61, 56), 11),
    (637, .47, (32, 49, 45), 19), (690, .56, (24, 38, 35), 29),
]):
    heights = ridge(i, base, scale)
    d.polygon(list(zip(range(W + 1), heights)) + [(W, H), (0, H)], fill=shade)
    if trees:
        for x in range(0, W, 3 if trees < 18 else 5):
            h = random.uniform(trees * .5, trees * 1.8)
            pine(d, x, heights[x] + 3, h, color(np.array(shade) + random.uniform(-2, 2)))
    if i > 0:
        a = np.asarray(canvas).astype(float)
        fog = ((noise(18, 52) + .65) * np.exp(-((Y - base - 15) / 56) ** 2) * .055).clip(0, .09)
        a = a * (1 - fog[..., None]) + np.array([136, 158, 143]) * fog[..., None]
        canvas = Image.fromarray(a.clip(0, 255).astype('uint8'))
        d = ImageDraw.Draw(canvas)

# A quiet service road and the staff buildings on the ridge.
ground = ridge(7, 754, .23)
ground -= 32 * np.exp(-((np.arange(W + 1) - 1445) / 275) ** 2)
d.polygon(list(zip(range(W + 1), ground)) + [(W, H), (0, H)], fill=(19, 30, 29))
d.polygon([(875, 811), (1080, 728), (1310, 712), (1370, 718), (1192, 731), (1060, 757)], fill=(40, 48, 43))


def building(x, y, width, high, depth):
    front = [(x, y), (x + width, y), (x + width, y - high), (x, y - high)]
    d.polygon(front, fill=(53, 64, 56))
    d.polygon([(x + width, y), (x + width + depth, y - 12), (x + width + depth, y - high - 13), (x + width, y - high)], fill=(30, 42, 39))
    d.polygon([(x - 4, y - high), (x + depth, y - high - 15), (x + width + depth + 3, y - high - 14), (x + width + 2, y - high + 2)], fill=(84, 92, 76))
    for xx in range(x + 3, x + width - 3, 7):
        d.line((xx, y - high + 3, xx, y - 1), fill=(46, 57, 50))
    for xx in range(x + 12, x + width - 15, 25):
        d.rectangle((xx, y - high + 9, xx + 14, y - high + 19), fill=(15, 26, 25))
        if random.random() < .46:
            d.rectangle((xx + 1, y - high + 10, xx + 12, y - high + 17), fill=(177, 149, 92))
            d.line((xx + 6, y - high + 9, xx + 6, y - high + 19), fill=(50, 54, 43))


building(1200, 708, 102, 37, 26)
building(1453, 716, 116, 57, 27)
building(1570, 711, 63, 33, 20)
for x, y in [(1144, 709), (1280, 702), (1620, 710)]:
    d.line((x, y, x, y - 59), fill=(42, 51, 47), width=2)
    d.line((x - 5, y - 55, x + 5, y - 55), fill=(50, 58, 50), width=2)
d.line([(1144, 653), (1211, 662), (1280, 647)], fill=(55, 66, 58))

# Lattice communications mast with a single aviation beacon.
for height in range(0, 126, 11):
    y = 661 - height
    b, t = 7 * (1 - height / 140) + 1, 7 * (1 - (height + 11) / 140) + 1
    x = 1567
    d.line((x-b, y, x-t, y-11), fill=(38, 50, 44), width=2)
    d.line((x+b, y, x+t, y-11), fill=(47, 55, 48), width=2)
    d.line((x-b, y, x+t, y-11), fill=(49, 61, 51))
d.line((1567, 539, 1567, 527), fill=(52, 63, 55))
d.ellipse((1565, 525, 1569, 529), fill=(210, 117, 75))

# Greyhaven's steerable paraboloid, rendered in orthographic projection.
origin = np.array([1427., 0., 0.])
view = np.array([0, -.9848, .17365])
normal = np.array([-.55, -.55, .63]); normal /= np.linalg.norm(normal)
tangent = np.cross(normal, [0, 0, 1]); tangent /= np.linalg.norm(tangent)
bitangent = np.cross(normal, tangent)
light = np.array([-.62, -.35, .70]); light /= np.linalg.norm(light)
radius = 206


def project(p):
    return float(p[0]), float(519 - .17365 * p[1] - .9848 * p[2])


def surface(r, angle, under=0):
    return origin + tangent * math.cos(angle) * r + bitangent * math.sin(angle) * r + normal * (r * r / 515 - under)


def line3(a, b, shade, width=1):
    d.line((project(a), project(b)), fill=shade, width=width)


def support(a, b, dark, bright, width):
    d.line((a, b), fill=dark, width=width)
    d.line((a[0]-width*.24,a[1],b[0]-width*.24,b[1]), fill=bright, width=max(1, width//4))


d.ellipse((1336, 674, 1494, 693), fill=(42, 49, 43), outline=(72, 78, 66), width=2)
d.polygon([(1345,676),(1482,676),(1470,649),(1360,649)],fill=(56,64,54))
d.ellipse((1353,643,1476,657),fill=(73,77,64),outline=(43,53,46),width=2)
for i in range(6):
    x = 1362+i*21
    d.line((x,655,x-3,674),fill=(42,49,43),width=2)
for a,b in [((1367,651),(1418,496)),((1460,649),(1419,504)),((1460,649),(1385,566)),((1368,649),(1447,566)),((1385,568),(1450,572))]:
    support(a,b,(46,55,46),(91,97,79),10 if a[1] == 651 else 7)

# The support ring is visible below the far rim.
spokes = 36
for i in range(spokes):
    ang = i * 2*math.pi/spokes
    nxt = (i + 1) * 2*math.pi/spokes
    for a,b in [(surface(radius,ang,2),surface(radius*.78,ang,36)),(surface(radius*.78,ang,36),surface(radius,nxt,2)),(surface(radius*.78,ang,36),surface(radius*.78,nxt,36)),(surface(radius*.78,ang,36),origin-normal*32)]:
        line3(a,b,(46,58,51),3)

facets=[]
for i in range(spokes):
    for j in range(10):
        a0,a1 = i*2*math.pi/spokes,(i+1)*2*math.pi/spokes
        r0,r1 = radius*j/10,radius*(j+1)/10
        pts = [surface(r0,a0),surface(r1,a0),surface(r1,a1),surface(r0,a1)]
        mid = (a0+a1)/2
        radial = tangent*math.cos(mid)+bitangent*math.sin(mid)
        n = normal - radial*(r0+r1)/515; n /= np.linalg.norm(n)
        incidence = np.dot(n,light)
        luminance = 61 + 101*max(0,incidence) + 11*math.sin(mid+.5) + random.uniform(-8,7)
        tint = np.array([luminance*.89,luminance*.96,luminance*.84])
        pts2=[project(pt) for pt in pts]
        facets.append((float(np.dot(sum(pts)/4,view)),pts2,tint))
for _,pts,shade in sorted(facets, key=lambda f:f[0]):
    d.polygon(pts, fill=color(shade))
    d.line(pts+[pts[0]],fill=color(shade-12),width=1)
for i in range(spokes):
    ang = i*2*math.pi/spokes
    nodes = [project(surface(radius*j/16,ang)) for j in range(2,17)]
    d.line(nodes, fill=(87,99,83), width=1)
rim=[project(surface(radius,i*2*math.pi/150)) for i in range(151)]
d.line(rim,fill=(42,52,46),width=5)
d.line([(x-.5,y-1.5) for x,y in rim],fill=(144,151,128),width=2)
focus=origin+normal*135
for i in (1,13,25):
    ang=i*2*math.pi/spokes
    line3(surface(radius*.92,ang),focus,(54,66,56),5)
    line3(surface(radius*.92,ang+.035),focus+normal*3,(113,124,105),1)
fx,fy=project(focus)
d.ellipse((fx-7,fy-6,fx+6,fy+6),fill=(45,56,49),outline=(135,144,119),width=2)
line3(focus,focus+normal*24,(48,58,51),width=4)

# Foreground woodland frames the facility and breaks up the image edge.
for x in range(-25, W+25, 5):
    h = 32 + 25*abs(math.sin(x/181)) + 135*np.exp(-((x-1840)/212)**2) + 60*np.exp(-((x-840)/165)**2)
    ht = h * random.uniform(.36,1.24)
    y = ground[int(np.clip(x,0,W))] + 70 + 16*math.sin(x/132)
    pine(d,x,y,ht,color(np.array([21,33,31])+random.uniform(-4,5)),ht>86)
for x in range(-40,W+40,8):
    ht = random.uniform(25,83) + 75*np.exp(-((x-1880)/196)**2)
    pine(d,x,823 + 27*math.sin(x/158),ht,(14,23,23),ht>76)

# Dye fading, emulsion grain, and faint plate scratches are baked into the image.
img = np.asarray(canvas).astype(float)
vignette = np.clip(.98 - .19*((X-W*.63)/(W*.7))**2 - .20*((Y-H*.48)/(H*.61))**2,.45,1)
grain = rng.normal(0,2.4,(H,W)) + noise(520,220)*2.2
img = img*vignette[...,None] + grain[..., None]
canvas=Image.fromarray(np.clip(img,0,255).astype('uint8'))
canvas.save(Path('public/assets/shell/greyhaven-plate.webp'),quality=84,method=6)

