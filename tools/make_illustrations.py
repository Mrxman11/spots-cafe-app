"""Draws an original illustrated storefront for every café in public/cafes.csv
and saves it as public/photos/<id>.svg, in the app's Cozy Café palette.

These are placeholders until real photos exist (the founder's own, or ones a café allows).
To change a café's look, edit its entry in LOOKS and run:  python3 tools/make_illustrations.py
Pass --csv to also point each café's `photo` column at its illustration (only where it's empty
or already an illustration, so real photos are never overwritten).
"""
import csv, math, random, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "photos"

# ---- palette (from styles.css, plus a few deeper shadow tones from the brief) ----
P = dict(cocoa="#543728", caramel="#8C5E3C", mocha="#A67C52", butter="#FFF8EB", oat="#F7EBD5", biscuit="#E6B88A",
         toast="#D69A64", stitch="#C7A37F", matcha="#A9C47F", matchal="#E3EDCB", mint="#9CE0C2", mintl="#D7F0E5",
         jam="#E07A7A", jaml="#F6D3CF", honey="#F6D57E", honeyl="#FBEBC0", latte="#E5C7AD", cream="#FFFDF8",
         pine="#4E7A55", leaf="#6E9A62", teal="#5B8E8A", peri="#8E9BD6", slate="#6B7A8F", velvet="#3F5B93",
         brick="#C98F6B", sage="#B8C9A3", sky="#F4E6CF", glow="#FCE7B5", gold="#D9A93A", choc="#5A3322", red="#D9665B")

# ---- each café's look: facade, awning, signature item, extras ----
LOOKS = {
  # Chelsea
  "variety":      dict(facade="brick", awn=("caramel","butter"), style="stripe", item="latte", cup="mint", extras=["planters"]),
  "cpny-chelsea": dict(facade="oat", awn=("teal",None), style="solid", item="flight", extras=["plants_in","planters"]),
  "sevengrams":   dict(facade="latte", awn=("slate",None), style="solid", item="espresso", extras=["table"]),
  "cafeflor":     dict(facade="sage", awn=("pine","butter"), style="stripe", item="salad", extras=["plants_in","lights","planters"]),
  "telegraphe":   dict(facade="biscuit", awn=("cocoa","honey"), style="stripe", item="soup", extras=["books","table"]),
  "grumpy":       dict(facade="brick", awn=("honey","cocoa"), style="stripe", item="latte", cup="cream", extras=["planters","table"]),
  "terremoto":    dict(facade="oat", awn=("red",None), style="solid", item="machine", extras=["table"]),
  "urbana":       dict(facade="honeyl", awn=("jam","cream"), style="stripe", item="muffin", extras=["art","table"]),
  "stkilda":      dict(facade="latte", awn=("teal","cream"), style="stripe", item="pourover", extras=["planters"]),
  "citizens":     dict(facade="mintl", awn=("mint","cream"), style="stripe", item="avotoast", extras=["flowers","table"]),
  "beanbean":     dict(facade="biscuit", awn=("matcha","cream"), style="stripe", item="bagel", extras=["planters"]),
  "velvette":     dict(facade="jaml", awn=("jam",None), style="solid", item="croissant", extras=["lights"]),
  # Columbus Circle / Lincoln Square
  "breads":       dict(facade="oat", awn=("velvet","cream"), style="stripe", item="babka", extras=["table","heater","lights"]),
  "rex":          dict(facade="latte", awn=("cocoa",None), style="solid", item="eggsandwich", extras=["planters"]),
  "cpny-hk":      dict(facade="cream", awn=("pine",None), style="solid", item="flight", green=True, extras=["plants_in","table"]),
  "masseria":     dict(facade="honeyl", awn=("pine","cream"), style="stripe", item="bomboloni", small=True, extras=["table","planters"]),
  "downunder":    dict(facade="biscuit", awn=("toast","cream"), style="stripe", item="bananabread", extras=["planters"]),
  "birch":        dict(facade="cream", awn=("slate","cream"), style="stripe", item="latte", cup="cream", extras=["planters"]),
  "zibetto":      dict(facade="latte", awn=("caramel",None), style="solid", item="espresso", marble=True, extras=[]),
  "solidstate":   dict(facade="sage", awn=("cocoa","biscuit"), style="stripe", item="pourover", extras=["books","table","planters"]),
  "independent":  dict(facade="oat", awn=("teal",None), style="solid", item="soup", extras=["plants_in"]),
  "rosetta":      dict(facade="honeyl", awn=("honey","cream"), style="stripe", item="focaccia", extras=["table","planters"]),
  "sensuous":     dict(facade="brick", awn=("peri","cream"), style="stripe", item="teapot", extras=["table","flowers"]),
  "angelina":     dict(facade="jaml", awn=("jam","cream"), style="stripe", item="bomboloni", extras=["lights","planters"]),
  "ladym":        dict(facade="cream", awn=("velvet",None), style="solid", item="crepecake", marble=True, extras=["lamps"]),
  "commonaddr":   dict(facade="cream", awn=("stitch",None), style="solid", item="croissant", latteToo=True, extras=["plants_in"]),
  "cafearoma":    dict(facade="biscuit", awn=("caramel","honeyl"), style="stripe", item="tiramisu", extras=["planters"]),
}
FALLBACK = dict(facade="oat", awn=("caramel","butter"), style="stripe", item="latte", cup="mint", extras=["planters"])

# ---------------- drawing helpers ----------------
def c(k): return P.get(k, k)

def shade(hexc, f):
    """f<1 darker, f>1 lighter (toward cream)."""
    h = c(hexc).lstrip("#"); r, g, b = (int(h[i:i+2], 16) for i in (0, 2, 4))
    if f < 1: r, g, b = (int(x * f) for x in (r, g, b))
    else:
        t = f - 1; r, g, b = (int(x + (255 - x) * t) for x in (r, g, b))
    return "#%02X%02X%02X" % (r, g, b)

class Pen:
    def __init__(self, seed):
        self.r = random.Random(seed); self.parts = []
    def add(self, s): self.parts.append(s)
    def j(self, a=3.0): return self.r.uniform(-a, a)
    def blob(self, pts, fill, wob=3.0, opacity=None):
        """Closed, softly rounded shape through jittered points (plump, hand-drawn feel)."""
        q = [(x + self.j(wob), y + self.j(wob)) for x, y in pts]
        n = len(q); mids = [((q[i][0] + q[(i+1) % n][0]) / 2, (q[i][1] + q[(i+1) % n][1]) / 2) for i in range(n)]
        d = f"M{mids[-1][0]:.1f},{mids[-1][1]:.1f} " + " ".join(f"Q{q[i][0]:.1f},{q[i][1]:.1f} {mids[i][0]:.1f},{mids[i][1]:.1f}" for i in range(n)) + "Z"
        op = f' opacity="{opacity}"' if opacity is not None else ""
        self.add(f'<path d="{d}" fill="{c(fill)}"{op}/>')
    def rect(self, x, y, w, h, fill, r=14, wob=2.0, opacity=None):
        """Rounded rectangle with a slight wobble on its edges."""
        pts = []
        for (px, py, ax, ay) in [(x, y, 1, 0), (x + w, y, 0, 1), (x + w, y + h, -1, 0), (x, y + h, 0, -1)]:
            pts += [(px, py)]
            seg = (w if ax else h)
            for k in (0.33, 0.66): pts.append((px + ax * seg * k + self.j(wob), py + ay * seg * k + self.j(wob)))
        # round corners by easing points inward
        rr = []
        for i, (px, py) in enumerate(pts):
            rr.append((px, py))
        self.blob(rr, fill, wob=wob, opacity=opacity)
    def ell(self, cx, cy, rx, ry, fill, opacity=None, n=14, wob=1.5):
        pts = [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]
        self.blob(pts, fill, wob=wob, opacity=opacity)
    def circle(self, cx, cy, r, fill, opacity=None):
        op = f' opacity="{opacity}"' if opacity is not None else ""
        self.add(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{c(fill)}"{op}/>')
    def line(self, pts, stroke, w=4, opacity=None, cap="round"):
        op = f' opacity="{opacity}"' if opacity is not None else ""
        d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
        self.add(f'<path d="{d}" fill="none" stroke="{c(stroke)}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round"{op}/>')
    def curve(self, d, stroke, w=4, opacity=None, fill="none"):
        op = f' opacity="{opacity}"' if opacity is not None else ""
        self.add(f'<path d="{d}" fill="{c(fill) if fill != "none" else "none"}" stroke="{c(stroke)}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{op}/>')

# ---------------- signature items (centered on cx, sitting on counter line y0) ----------------
def cake_stand(p, cx, y0, w=230):
    p.ell(cx, y0 - 8, 46, 10, "stitch")
    p.rect(cx - 14, y0 - 70, 28, 64, "biscuit", wob=1)
    p.ell(cx, y0 - 72, w / 2, 16, "cream"); p.ell(cx, y0 - 66, w / 2 - 6, 9, "latte", opacity=.7)
    return y0 - 84

def item_latte(p, cx, y0, L):
    cup = c(L.get("cup", "mint"))
    p.ell(cx, y0 - 10, 120, 20, "cream"); p.ell(cx, y0 - 6, 104, 10, "latte", opacity=.6)
    p.blob([(cx - 92, y0 - 150), (cx + 92, y0 - 150), (cx + 70, y0 - 22), (cx - 70, y0 - 22)], cup, wob=2)
    p.blob([(cx - 92, y0 - 150), (cx - 40, y0 - 150), (cx - 30, y0 - 22), (cx - 70, y0 - 22)], shade(cup, 1.25), wob=2, opacity=.7)
    p.curve(f"M{cx+88},{y0-128} C{cx+150},{y0-132} {cx+146},{y0-62} {cx+76},{y0-64}", shade(cup, .85), w=16)
    p.ell(cx, y0 - 150, 92, 22, shade(cup, .85)); p.ell(cx, y0 - 151, 82, 17, "caramel")
    p.add(f'<path d="M{cx},{y0-140} C{cx-30},{y0-156} {cx-22},{y0-172} {cx},{y0-158} C{cx+22},{y0-172} {cx+30},{y0-156} {cx},{y0-140}Z" fill="{P["cream"]}"/>')
    steam(p, cx, y0 - 190)

def steam(p, cx, y):
    for dx in (-28, 6, 38):
        p.curve(f"M{cx+dx},{y} c-14,-18 14,-30 0,-48 c-12,-14 8,-24 4,-34", "cream", w=7, opacity=.8)

def item_espresso(p, cx, y0, L):
    p.ell(cx, y0 - 10, 96, 16, "cream"); p.ell(cx, y0 - 7, 80, 8, "latte", opacity=.6)
    p.blob([(cx - 60, y0 - 104), (cx + 60, y0 - 104), (cx + 46, y0 - 18), (cx - 46, y0 - 18)], "cream", wob=1.5)
    p.blob([(cx - 60, y0 - 104), (cx - 24, y0 - 104), (cx - 18, y0 - 18), (cx - 46, y0 - 18)], "oat", wob=1.5)
    p.curve(f"M{cx+58},{y0-88} C{cx+98},{y0-90} {cx+96},{y0-44} {cx+50},{y0-46}", "oat", w=12)
    p.ell(cx, y0 - 104, 60, 14, "latte"); p.ell(cx, y0 - 105, 52, 10, "caramel"); p.ell(cx - 10, y0 - 107, 22, 4, "toast", opacity=.8)
    steam(p, cx, y0 - 140)
    # a little biscotti / cornetto on the side
    p.blob([(cx + 120, y0 - 14), (cx + 190, y0 - 30), (cx + 200, y0 - 14), (cx + 130, y0)], "toast", wob=2)

def item_flight(p, cx, y0, L):
    green = L.get("green")
    p.rect(cx - 170, y0 - 34, 340, 34, "toast", wob=1.5); p.rect(cx - 170, y0 - 34, 340, 10, "biscuit", wob=1)
    fills = [("cocoa", "caramel"), ("cream", "butter"), ("matcha" if green else "toast", "matchal" if green else "latte")]
    for i, (a, b) in enumerate(fills):
        x = cx - 110 + i * 110
        p.blob([(x - 38, y0 - 150), (x + 38, y0 - 150), (x + 32, y0 - 38), (x - 32, y0 - 38)], "mintl", wob=1.5, opacity=.75)
        p.blob([(x - 33, y0 - 110), (x + 33, y0 - 110), (x + 30, y0 - 42), (x - 30, y0 - 42)], a, wob=1.5)
        p.ell(x, y0 - 110, 33, 8, b)
    if green:
        p.ell(cx + 160, y0 - 70, 34, 14, "pine"); p.ell(cx + 150, y0 - 90, 26, 10, "leaf")

def item_salad(p, cx, y0, L):
    p.blob([(cx - 140, y0 - 110), (cx + 140, y0 - 110), (cx + 100, y0 - 8), (cx - 100, y0 - 8)], "cream", wob=2)
    for i in range(9):
        x = cx - 110 + i * 27 + p.j(6); p.ell(x, y0 - 120 - abs(4 - i) * -4 + p.j(6), 30, 22, ["leaf", "matcha", "pine"][i % 3])
    for x in (-60, 10, 70): p.circle(cx + x, y0 - 128 + p.j(8), 14, "red")
    p.ell(cx + 30, y0 - 140, 18, 10, "honey")
    p.blob([(cx - 140, y0 - 110), (cx + 140, y0 - 110), (cx + 130, y0 - 92), (cx - 130, y0 - 92)], "oat", wob=1.5)

def item_soup(p, cx, y0, L):
    x = cx - 70
    p.blob([(x - 110, y0 - 100), (x + 110, y0 - 100), (x + 80, y0 - 8), (x - 80, y0 - 8)], "jaml", wob=2)
    p.ell(x, y0 - 100, 110, 22, "jam"); p.ell(x, y0 - 102, 96, 15, "toast"); p.ell(x - 20, y0 - 104, 22, 5, "honey", opacity=.8)
    steam(p, x, y0 - 128)
    # half sandwich
    sx = cx + 120
    p.blob([(sx - 70, y0 - 6), (sx + 70, y0 - 6), (sx - 50, y0 - 140)], "biscuit", wob=2)
    p.blob([(sx - 58, y0 - 20), (sx + 52, y0 - 20), (sx - 44, y0 - 118)], "honeyl", wob=1.5)
    p.line([(sx - 54, y0 - 40), (sx + 30, y0 - 40)], "leaf", w=10); p.line([(sx - 50, y0 - 64), (sx + 4, y0 - 64)], "red", w=8)

def item_muffin(p, cx, y0, L):
    for dx, s in ((-90, .8), (90, .8), (0, 1.0)):
        x = cx + dx; k = s
        p.blob([(x - 62 * k, y0 - 100 * k), (x + 62 * k, y0 - 100 * k), (x + 48 * k, y0 - 4), (x - 48 * k, y0 - 4)], "peri" if dx else "jam", wob=1.5)
        for i in range(-2, 3): p.line([(x + i * 20 * k, y0 - 96 * k), (x + i * 16 * k, y0 - 8)], shade(c("peri" if dx else "jam"), .85), w=3)
        p.ell(x, y0 - 112 * k, 74 * k, 46 * k, "toast"); p.ell(x - 14 * k, y0 - 128 * k, 30 * k, 14 * k, "biscuit", opacity=.8)
        for _ in range(5): p.circle(x + p.j(46 * k), y0 - 112 * k + p.j(22 * k), 7 * k, "velvet")

def item_pourover(p, cx, y0, L):
    p.blob([(cx - 70, y0 - 130), (cx + 70, y0 - 130), (cx + 78, y0 - 8), (cx - 78, y0 - 8)], "mintl", wob=2, opacity=.85)
    p.blob([(cx - 66, y0 - 70), (cx + 66, y0 - 70), (cx + 74, y0 - 12), (cx - 74, y0 - 12)], "caramel", wob=2)
    p.rect(cx - 50, y0 - 146, 100, 18, "toast", wob=1)
    p.blob([(cx - 110, y0 - 250), (cx + 110, y0 - 250), (cx + 18, y0 - 148), (cx - 18, y0 - 148)], "cream", wob=2)
    p.blob([(cx - 110, y0 - 250), (cx - 50, y0 - 250), (cx - 8, y0 - 150), (cx - 18, y0 - 148)], "oat", wob=2)
    p.ell(cx, y0 - 250, 110, 16, "latte"); p.ell(cx, y0 - 251, 90, 10, "cocoa")
    # kettle spout pouring
    p.curve(f"M{cx+210},{y0-330} C{cx+150},{y0-330} {cx+100},{y0-310} {cx+40},{y0-282}", "slate", w=14)
    p.curve(f"M{cx+40},{y0-282} L{cx+22},{y0-256}", "biscuit", w=5, opacity=.9)

def item_avotoast(p, cx, y0, L):
    p.ell(cx, y0 - 12, 160, 22, "cream")
    p.blob([(cx - 130, y0 - 30), (cx + 130, y0 - 30), (cx + 140, y0 - 120), (cx + 90, y0 - 150), (cx - 90, y0 - 150), (cx - 140, y0 - 120)], "toast", wob=3)
    p.blob([(cx - 112, y0 - 44), (cx + 112, y0 - 44), (cx + 118, y0 - 114), (cx + 80, y0 - 136), (cx - 80, y0 - 136), (cx - 118, y0 - 114)], "matcha", wob=4)
    for _ in range(7): p.ell(cx + p.j(90), y0 - 92 + p.j(30), 16, 10, "leaf", opacity=.8)
    p.ell(cx + 30, y0 - 110, 56, 40, "cream"); p.circle(cx + 36, y0 - 112, 22, "honey")
    for _ in range(6): p.circle(cx + p.j(100), y0 - 70 + p.j(40), 4, "red")

def item_bagel(p, cx, y0, L):
    for dx, col in ((-80, "toast"), (70, "biscuit")):
        x = cx + dx
        p.ell(x, y0 - 64, 96, 60, col); p.ell(x - 18, y0 - 84, 40, 18, shade(c(col), 1.2), opacity=.8)
        p.ell(x, y0 - 64, 26, 16, "honeyl")
        for _ in range(14): p.ell(x + p.j(78), y0 - 70 + p.j(40), 4, 2.5, "cream")
    p.ell(cx + 70, y0 - 64, 26, 16, "cream")

def item_croissant(p, cx, y0, L):
    x = cx - (70 if L.get("latteToo") else 0)
    segs = [(-120, -40, 42), (-70, -70, 56), (0, -84, 64), (70, -70, 56), (120, -40, 42)]
    for i, (dx, dy, r) in enumerate(segs):
        p.ell(x + dx, y0 + dy, r, r * .78, "toast" if i % 2 else "biscuit")
        p.ell(x + dx - r * .2, y0 + dy - r * .3, r * .5, r * .22, "honeyl", opacity=.6)
    if L.get("latteToo"):
        sx = cx + 150
        p.blob([(sx - 46, y0 - 120), (sx + 46, y0 - 120), (sx + 36, y0 - 6), (sx - 36, y0 - 6)], "cream", wob=1.5)
        p.ell(sx, y0 - 120, 46, 12, "caramel")

def item_babka(p, cx, y0, L):
    top = cake_stand(p, cx, y0, 300)
    p.blob([(cx - 130, top), (cx + 130, top), (cx + 138, top - 110), (cx + 90, top - 150), (cx - 90, top - 150), (cx - 138, top - 110)], "toast", wob=3)
    for i in range(5):
        x = cx - 104 + i * 52
        p.curve(f"M{x},{top-6} C{x+30},{top-50} {x-20},{top-90} {x+18},{top-140}", "choc", w=16)
    p.blob([(cx - 100, top - 136), (cx + 70, top - 148), (cx + 96, top - 130), (cx - 90, top - 118)], "honey", wob=3, opacity=.55)
    # a cut slice leaning on the side
    p.blob([(cx + 150, top), (cx + 196, top), (cx + 206, top - 110), (cx + 160, top - 118)], "biscuit", wob=2)
    p.curve(f"M{cx+176},{top-10} c18,-30 -14,-56 4,-96", "choc", w=10)

def item_crepecake(p, cx, y0, L):
    top = cake_stand(p, cx, y0, 300)
    w, h = 124, 150
    # side with many thin layers
    p.blob([(cx - w, top), (cx + w, top), (cx + w, top - h), (cx - w, top - h)], "honeyl", wob=1.5)
    for k in range(1, 15):
        y = top - k * (h / 15)
        p.line([(cx - w + 6, y + p.j(1)), (cx + w - 6, y + p.j(1))], "toast" if k % 2 else "biscuit", w=4)
    p.ell(cx, top - h, w, 26, "toast"); p.ell(cx - 30, top - h - 6, 56, 11, "honey", opacity=.8)
    # missing wedge with a slice in front
    p.blob([(cx + 30, top - h + 4), (cx + w, top - h - 8), (cx + w, top - h + 30)], "glow", wob=1)
    sx = cx + 196
    p.blob([(sx - 60, y0 - 12), (sx + 44, y0 - 12), (sx + 44, y0 - 112), (sx - 60, y0 - 70)], "honeyl", wob=1.5)
    for k in range(1, 9): p.line([(sx - 54, y0 - 12 - k * 11 + (k * 4 if k > 5 else 0)), (sx + 40, y0 - 12 - k * 11)], "toast" if k % 2 else "biscuit", w=3.5)
    p.blob([(sx - 60, y0 - 70), (sx + 44, y0 - 112), (sx + 44, y0 - 102), (sx - 60, y0 - 60)], "honey", wob=1)

def item_bomboloni(p, cx, y0, L):
    top = y0 - 10 if L.get("small") else cake_stand(p, cx, y0, 300)
    spots = [(-96, -52), (0, -56), (96, -52), (-48, -136), (48, -136)]
    if L.get("small"): spots = [(-80, -52), (80, -52), (0, -60), (0, -144)]
    for i, (dx, dy) in enumerate(spots):
        x, y = cx + dx, top + dy
        p.ell(x, y, 56, 50, "toast"); p.ell(x - 12, y - 18, 28, 14, "honey", opacity=.8)
        for _ in range(9): p.circle(x + p.j(40), y + p.j(34), 2.6, "cream")
        filling = ["honey", "jam", "choc"][i % 3]
        p.ell(x + 40, y - 6, 18, 14, filling)

def item_focaccia(p, cx, y0, L):
    p.rect(cx - 200, y0 - 30, 400, 30, "slate", wob=1.5, opacity=.9)
    p.blob([(cx - 186, y0 - 30), (cx + 186, y0 - 30), (cx + 180, y0 - 120), (cx - 180, y0 - 120)], "honey", wob=3)
    p.blob([(cx - 180, y0 - 110), (cx + 180, y0 - 110), (cx + 170, y0 - 126), (cx - 170, y0 - 126)], "toast", wob=2)
    for i in range(14):
        x = cx - 160 + (i % 7) * 52 + p.j(6); y = y0 - 96 + (i // 7) * 40 + p.j(6)
        p.ell(x, y, 9, 6, "toast")
    for x in (-120, -20, 90): p.circle(cx + x, y0 - 76 + p.j(10), 12, "red")
    for x in (-70, 40, 140):
        p.line([(cx + x - 22, y0 - 70), (cx + x + 22, y0 - 98)], "pine", w=5)
        for k in range(4): p.ell(cx + x - 14 + k * 11, y0 - 76 - k * 7, 6, 3, "leaf")

def item_eggsandwich(p, cx, y0, L):
    p.ell(cx, y0 - 12, 150, 20, "cream")
    p.ell(cx, y0 - 46, 120, 34, "toast")
    p.blob([(cx - 130, y0 - 70), (cx + 130, y0 - 70), (cx + 110, y0 - 92), (cx - 110, y0 - 92)], "honey", wob=4)
    p.blob([(cx - 100, y0 - 74), (cx + 120, y0 - 78), (cx + 10, y0 - 52)], "honeyl", wob=3)
    p.ell(cx, y0 - 132, 124, 56, "toast"); p.ell(cx - 30, y0 - 150, 50, 18, "biscuit", opacity=.8)
    for _ in range(10): p.ell(cx + p.j(80), y0 - 150 + p.j(20), 4, 2.4, "cream")

def item_bananabread(p, cx, y0, L):
    p.blob([(cx - 150, y0 - 10), (cx + 60, y0 - 10), (cx + 66, y0 - 130), (cx - 156, y0 - 130)], "caramel", wob=3)
    p.blob([(cx - 150, y0 - 120), (cx + 62, y0 - 120), (cx + 40, y0 - 150), (cx - 130, y0 - 150)], "cocoa", wob=3)
    for i in range(2):
        x = cx + 100 + i * 62
        p.blob([(x - 26, y0 - 8), (x + 26, y0 - 8), (x + 26, y0 - 126), (x - 26, y0 - 126)], "biscuit", wob=2)
        p.blob([(x - 26, y0 - 116), (x + 26, y0 - 116), (x + 26, y0 - 130), (x - 26, y0 - 130)], "cocoa", wob=1)
        for _ in range(4): p.ell(x + p.j(16), y0 - 70 + p.j(40), 5, 3, "toast")
    p.ell(cx - 60, y0 - 160, 60, 16, "honey")

def item_tiramisu(p, cx, y0, L):
    x = cx - 80
    p.blob([(x - 70, y0 - 170), (x + 70, y0 - 170), (x + 60, y0 - 8), (x - 60, y0 - 8)], "mintl", wob=1.5, opacity=.8)
    for i, col in enumerate(["caramel", "cream", "caramel", "cream"]):
        yb = y0 - 12 - i * 36
        p.blob([(x - 60, yb), (x + 60, yb), (x + 63, yb - 34), (x - 63, yb - 34)], col, wob=1)
    p.ell(x, y0 - 158, 64, 12, "cocoa")
    sx = cx + 110
    p.blob([(sx - 62, y0 - 176), (sx + 62, y0 - 176), (sx + 48, y0 - 8), (sx - 48, y0 - 8)], "mintl", wob=1.5, opacity=.8)
    p.blob([(sx - 58, y0 - 150), (sx + 58, y0 - 150), (sx + 48, y0 - 12), (sx - 48, y0 - 12)], "matcha", wob=1.5)
    p.blob([(sx - 58, y0 - 150), (sx + 58, y0 - 150), (sx + 56, y0 - 120), (sx - 56, y0 - 120)], "matchal", wob=1.5)
    p.line([(sx + 20, y0 - 150), (sx + 40, y0 - 230)], "jam", w=10)

def item_machine(p, cx, y0, L):
    p.rect(cx - 170, y0 - 200, 340, 190, "gold", wob=2)
    p.rect(cx - 170, y0 - 200, 340, 36, shade(c("gold"), 1.25), wob=1.5)
    p.rect(cx - 150, y0 - 150, 90, 16, "honeyl", wob=1, opacity=.8)
    for dx in (-70, 70):
        p.rect(cx + dx - 34, y0 - 140, 68, 30, shade(c("gold"), .75), wob=1)
        p.rect(cx + dx - 10, y0 - 112, 20, 30, "slate", wob=1)
        p.blob([(cx + dx - 26, y0 - 60), (cx + dx + 26, y0 - 60), (cx + dx + 20, y0 - 14), (cx + dx - 20, y0 - 14)], "cream", wob=1)
    p.circle(cx, y0 - 170, 18, "cream"); p.circle(cx, y0 - 170, 12, "slate", opacity=.5)
    for x in (-130, 130): p.ell(cx + x, y0 - 228, 22, 12, "cream")

def item_teapot(p, cx, y0, L):
    p.ell(cx, y0 - 96, 130, 92, "peri"); p.ell(cx - 40, y0 - 130, 50, 26, shade(c("peri"), 1.3), opacity=.8)
    p.curve(f"M{cx-120},{y0-110} C{cx-200},{y0-120} {cx-200},{y0-180} {cx-206},{y0-196}", "peri", w=24)
    p.curve(f"M{cx+120},{y0-140} C{cx+190},{y0-150} {cx+190},{y0-60} {cx+116},{y0-60}", shade(c("peri"), .8), w=18)
    p.ell(cx, y0 - 186, 70, 18, shade(c("peri"), .85)); p.circle(cx, y0 - 210, 16, "honey")
    for x in (-60, 0, 60): p.ell(cx + x, y0 - 90, 14, 14, "cream", opacity=.85)
    steam(p, cx - 204, y0 - 220)

ITEMS = dict(latte=item_latte, espresso=item_espresso, flight=item_flight, salad=item_salad, soup=item_soup, muffin=item_muffin,
             pourover=item_pourover, avotoast=item_avotoast, bagel=item_bagel, croissant=item_croissant, babka=item_babka,
             crepecake=item_crepecake, bomboloni=item_bomboloni, focaccia=item_focaccia, eggsandwich=item_eggsandwich,
             bananabread=item_bananabread, tiramisu=item_tiramisu, machine=item_machine, teapot=item_teapot)

# ---------------- the storefront scene ----------------
def plant(p, x, y, big=1.0):
    p.blob([(x - 40 * big, y - 70 * big), (x + 40 * big, y - 70 * big), (x + 30 * big, y), (x - 30 * big, y)], "toast", wob=2)
    p.blob([(x - 40 * big, y - 70 * big), (x + 40 * big, y - 70 * big), (x + 40 * big, y - 56 * big), (x - 40 * big, y - 56 * big)], "caramel", wob=1)
    for i in range(7):
        a = -math.pi / 2 + (i - 3) * .42
        lx, ly = x + math.cos(a) * 70 * big, y - 70 * big + math.sin(a) * 80 * big
        p.ell((x + lx) / 2, (y - 70 * big + ly) / 2, 22 * big, 44 * big, ["pine", "leaf", "matcha"][i % 3])

def scene(cid, L):
    p = Pen(cid)
    W = H = 800
    fac = c(L["facade"]) if L["facade"] in P else L["facade"]
    p.add(f'<rect width="{W}" height="{H}" fill="{fac}"/>')
    # gouache tonal patches on the wall
    for _ in range(4):
        p.ell(p.r.uniform(60, 740), p.r.uniform(40, 260), p.r.uniform(90, 200), p.r.uniform(40, 90), shade(fac, p.r.choice([.94, 1.12])), opacity=.55, wob=10)
    # upper floor windows (calm, low contrast so the app's header stays readable)
    for x in (150, 530):
        p.rect(x, 54, 120, 120, shade(fac, .82), wob=2.5)
        p.rect(x + 12, 66, 96, 96, "sky", wob=2)
        p.line([(x + 60, 68), (x + 60, 160)], shade(fac, .82), w=6)
        p.rect(x - 8, 172, 136, 14, shade(fac, 1.15), wob=1.5)
        if "flowers" in L["extras"] or "lights" in L["extras"]:
            for k in range(5): p.circle(x + 12 + k * 24, 168, 10, ["jam", "honey", "peri"][k % 3])
    # awning
    a1, a2 = L["awn"]; a1c = c(a1)
    top, bot = 228, 318
    p.add(f'<defs><clipPath id="aw-{cid}"><path d="M86,{top} L714,{top} L748,{bot} L52,{bot} Z"/></clipPath></defs>')
    p.add(f'<path d="M86,{top} L714,{top} L748,{bot} L52,{bot} Z" fill="{a1c}"/>')
    if L["style"] == "stripe" and a2:
        g = [f'<g clip-path="url(#aw-{cid})">']
        for i in range(0, 14, 2):
            x0 = 52 + i * 54
            g.append(f'<path d="M{x0},{bot} L{x0+54},{bot} L{x0+54-6+ (i-7)*-2},{top} L{x0-6+(i-7)*-2},{top} Z" fill="{c(a2)}"/>')
        g.append("</g>"); p.add("".join(g))
    p.add(f'<rect x="52" y="{top}" width="696" height="16" fill="{shade(a1c, .8)}" opacity=".5"/>')
    # scalloped edge
    n = 12; wv = 696 / n
    for i in range(n):
        col = c(a2) if (L["style"] == "stripe" and a2 and i % 2) else (shade(a1c, 1.15) if L["style"] == "solid" and i % 2 == 0 else a1c)
        if L["style"] == "stripe" and a2: col = a1c if i % 2 == 0 else c(a2)
        p.add(f'<path d="M{52+i*wv:.1f},{bot} a{wv/2:.1f},{wv/2.2:.1f} 0 0 0 {wv:.1f},0 Z" fill="{col}"/>')
    p.add(f'<rect x="52" y="{bot+30}" width="696" height="22" fill="{shade(fac, .78)}" opacity=".45"/>')
    # shop window with warm interior
    wx, wy, ww, wh = 92, 372, 616, 324
    frame = shade(a1c, .7) if a1 in ("velvet", "pine", "slate", "teal", "cocoa") else P["cocoa"]
    p.rect(wx - 14, wy - 14, ww + 28, wh + 20, frame, wob=2)
    p.rect(wx, wy, ww, wh, "glow", wob=1.5)
    p.ell(wx + ww / 2, wy + 120, 300, 130, "honeyl", opacity=.7, wob=8)
    # interior back shelf + pendant lamps
    p.rect(wx + 40, wy + 64, ww - 80, 12, shade(c("toast"), 1.1), wob=1, opacity=.7)
    for k in range(5): p.rect(wx + 70 + k * 104, wy + 34, 34, 30, ["latte", "biscuit", "mintl", "jaml", "honey"][(k + len(cid)) % 5], wob=1, opacity=.8)
    if "lamps" in L["extras"] or "lights" not in L["extras"]:
        for x in (wx + 120, wx + ww - 120):
            p.line([(x, wy), (x, wy + 40)], "cocoa", w=3, opacity=.6)
            p.blob([(x - 22, wy + 60), (x + 22, wy + 60), (x + 12, wy + 40), (x - 12, wy + 40)], "honey" if "lamps" not in L["extras"] else "gold", wob=1)
            p.ell(x, wy + 66, 40, 14, "cream", opacity=.5)
    if "art" in L["extras"]:
        for k, col in enumerate(["jam", "peri", "matcha"]):
            fx = wx + 40 + k * 70; p.rect(fx, wy + 96, 52, 64, "cocoa", wob=1); p.rect(fx + 7, wy + 103, 38, 50, col, wob=2)
    if "books" in L["extras"]:
        for k in range(6): p.rect(wx + ww - 150 + k * 18, wy + 92 - (k % 3) * 8, 16, 70 + (k % 3) * 8, ["jam", "teal", "honey", "caramel", "peri", "pine"][k], wob=1)
    if "plants_in" in L["extras"]:
        for x in (wx + 60, wx + ww - 60):
            for i in range(5): p.ell(x + (i - 2) * 14, wy + 120 - abs(i - 2) * 10, 14, 34, ["pine", "leaf"][i % 2], opacity=.95)
    # counter
    cy = wy + wh - 70
    counter = "#ECE4DA" if L.get("marble") else c("toast")
    p.rect(wx, cy, ww, 70, counter, wob=1.2)
    p.rect(wx, cy, ww, 12, shade(counter, 1.1) if L.get("marble") else c("biscuit"), wob=1)
    if L.get("marble"):
        for _ in range(4):
            x = p.r.uniform(wx + 30, wx + ww - 80); p.curve(f"M{x},{cy+20} c30,10 40,30 70,34", "slate", w=2, opacity=.25)
    # window shine
    p.blob([(wx + 20, wy + 20), (wx + 90, wy + 20), (wx + 30, wy + 170), (wx + 20, wy + 170)], "cream", wob=2, opacity=.35)
    # signature item on the counter
    # (scaled up so it still reads at thumbnail size; tall items stay smaller so they fit under the awning)
    k = {"pourover": 1.0, "babka": 1.05, "crepecake": 1.05, "bomboloni": 1.05, "machine": 1.1, "teapot": 1.15}.get(L["item"], 1.25)
    if L["item"] == "bomboloni" and L.get("small"): k = 1.25
    p.add(f'<g transform="translate(400 {cy+8}) scale({k}) translate(-400 {-(cy+8)})">')
    ITEMS.get(L["item"], item_latte)(p, 400, cy + 8, L)
    p.add('</g>')
    # string lights across the awning shadow
    if "lights" in L["extras"]:
        pts = [(60 + i * 680 / 12, 352 + 18 * math.sin(math.pi * (i % 4) / 4)) for i in range(13)]
        p.line(pts, "cocoa", w=2.5, opacity=.6)
        for (x, y) in pts: p.circle(x, y + 8, 8, "honey"); p.circle(x, y + 8, 16, "honey", opacity=.25)
    # sidewalk
    p.add(f'<rect x="0" y="{wy+wh+6}" width="800" height="{H-(wy+wh+6)}" fill="{P["latte"]}"/>')
    p.add(f'<rect x="0" y="{wy+wh+6}" width="800" height="12" fill="{shade(c("latte"), .85)}"/>')
    for x in range(0, 800, 120): p.line([(x + 60, wy + wh + 20), (x + 20, H)], shade(c("latte"), .9), w=3, opacity=.6)
    base = H - 18
    if "planters" in L["extras"] or "flowers" in L["extras"]:
        plant(p, 54, base, .95)
        if "flowers" in L["extras"]:
            for k in range(5): p.circle(30 + k * 12, base - 150 + p.j(10), 9, ["jam", "honey", "peri", "jaml", "jam"][k])
    if "table" in L["extras"]:
        tx = 720
        p.ell(tx, base - 96, 64, 14, "slate"); p.line([(tx, base - 90), (tx, base - 8)], "slate", w=7); p.ell(tx, base - 6, 30, 6, "slate")
        p.blob([(tx - 20, base - 126), (tx + 10, base - 126), (tx + 8, base - 100), (tx - 18, base - 100)], "cream", wob=1)
    elif "planters" in L["extras"]:
        plant(p, 746, base, .85)
    if "heater" in L["extras"]:
        hx = 640
        p.line([(hx, base), (hx, base - 230)], "slate", w=8); p.blob([(hx - 40, base - 250), (hx + 40, base - 250), (hx + 26, base - 226), (hx - 26, base - 226)], "slate", wob=1)
        p.ell(hx, base - 214, 46, 18, "jam", opacity=.35); p.ell(hx, base - 214, 24, 10, "honey", opacity=.7)
    # soft paper grain + vignette
    p.add(f'<rect width="{W}" height="{H}" filter="url(#grain-{cid})" opacity=".07"/>')
    defs = (f'<defs><filter id="grain-{cid}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="{sum(map(ord, cid))}"/>'
            f'<feColorMatrix values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .1  0 0 0 1 0"/></filter></defs>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{defs}' + "".join(p.parts) + "</svg>"

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    rows = list(csv.DictReader(open(ROOT / "public" / "cafes.csv", newline="", encoding="utf-8")))
    for r in rows:
        L = LOOKS.get(r["id"], FALLBACK)
        (OUT / f'{r["id"]}.svg').write_text(scene(r["id"], L), encoding="utf-8")
    if "--csv" in sys.argv:
        head = list(rows[0].keys())
        for r in rows:
            if not r.get("photo") or r["photo"].endswith(".svg"): r["photo"] = f'photos/{r["id"]}.svg'
        with open(ROOT / "public" / "cafes.csv", "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=head, lineterminator="\n"); w.writeheader(); w.writerows(rows)
    print(f"Drew {len(rows)} illustrations in {OUT}")

if __name__ == "__main__":
    main()
