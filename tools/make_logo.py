"""Builds the Spots logo files into public/brand/.

  mark.svg            the pin-and-cup mark (also the favicon)
  wordmark.svg        "Spots" in Fredoka Bold, as shapes (no font needed)
  logo.svg            mark + wordmark side by side
  logo-stacked.svg    mark above wordmark
  icon-180.png        Apple home-screen icon
  icon-512.png        large app icon
  og-image.png        1200x630 link preview

Run: python3 tools/make_logo.py   (needs: pip install fonttools brotli cairosvg)
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
import cairosvg

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "brand"
FONT = ROOT / "public" / "f" / "fredoka-latin-700-normal.woff2"
COCOA, HONEY, CREAM, OAT, CARAMEL, JAM = "#543728", "#F6D57E", "#FFFDF8", "#F7EBD5", "#8C5E3C", "#E07A7A"

# ---------- the mark: honey pin, chunky cocoa outline, hard shadow, cup with a heart of steam ----------
PIN = "M60 10 C34 10 16 29 16 53 C16 80 45 99 57 110 C59 112 61 112 63 110 C75 99 104 80 104 53 C104 29 86 10 60 10 Z"
def mark_body(stroke=6):
    return f"""
  <path d="{PIN}" transform="translate(5 5)" fill="{COCOA}"/>
  <path d="{PIN}" fill="{HONEY}" stroke="{COCOA}" stroke-width="{stroke}" stroke-linejoin="round"/>
  <circle cx="60" cy="52" r="29" fill="{CREAM}" stroke="{COCOA}" stroke-width="{stroke*0.75:.1f}"/>
  <path d="M44 50 H72 V56 C72 64.5 66 70 58 70 C50 70 44 64.5 44 56 Z" fill="{COCOA}"/>
  <path d="M71.5 53 H74.5 C79 53 80.5 56 80.5 58 C80.5 61 78 63.5 74.5 63.5 H70.5" fill="none" stroke="{COCOA}" stroke-width="4.2" stroke-linecap="round"/>
  <rect x="40" y="72.5" width="40" height="4.4" rx="2.2" fill="{COCOA}"/>
  <path d="M58 45.5 C58 45.5 50.5 41 50.5 36.5 C50.5 33.7 52.6 31.8 54.8 31.8 C56.4 31.8 57.5 32.8 58 34 C58.5 32.8 59.6 31.8 61.2 31.8 C63.4 31.8 65.5 33.7 65.5 36.5 C65.5 41 58 45.5 58 45.5 Z" fill="{JAM}"/>"""
MARK = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 122">{mark_body()}\n</svg>\n'

# ---------- the wordmark: font outlines -> one path ----------
def wordmark_path(text="Spots", track=-10):
    f = TTFont(FONT); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f["head"].unitsPerEm
    asc = f["hhea"].ascent
    parts, x = [], 0
    for ch in text:
        g = cmap[ord(ch)]
        pen = SVGPathPen(gs); gs[g].draw(pen)
        d = pen.getCommands()
        if d: parts.append(f'<path transform="translate({x} {asc}) scale(1 -1)" d="{d}"/>')
        x += gs[g].width + track
    # tight bounds
    bp = BoundsPen(gs); xx = 0
    xmin = ymin = 1e9; xmax = ymax = -1e9
    for ch in text:
        g = cmap[ord(ch)]; b = BoundsPen(gs); gs[g].draw(b)
        if b.bounds:
            x0, y0, x1, y1 = b.bounds
            xmin, xmax = min(xmin, xx + x0), max(xmax, xx + x1); ymin, ymax = min(ymin, y0), max(ymax, y1)
        xx += gs[g].width + track
    # in drawing coords: y = asc - fontY
    return "".join(parts), (xmin, asc - ymax, xmax - xmin, ymax - ymin), upm

WPATHS, (WX, WY, WW, WH), UPM = wordmark_path()
def wordmark(fill=COCOA):
    pad = 8
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{WX-pad:.0f} {WY-pad:.0f} {WW+2*pad:.0f} {WH+2*pad:.0f}"><g fill="{fill}">{WPATHS}</g></svg>\n'

def lockup(stacked=False, fill=COCOA):
    # scale the wordmark so its cap height sits well next to the mark
    s = 70 / WH if not stacked else 54 / WH
    if not stacked:
        w = 120 + 18 + WW * s
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} 122">{mark_body()}'
                f'<g transform="translate({138 - WX*s:.1f} {26 - WY*s:.1f}) scale({s:.4f})" fill="{fill}">{WPATHS}</g></svg>\n')
    w = max(120, WW * s) + 8; mx = (w - 120) / 2
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {122 + 14 + WH*s + 6:.0f}"><g transform="translate({mx:.1f} 0)">{mark_body()}</g>'
            f'<g transform="translate({(w - WW*s)/2 - WX*s:.1f} {136 - WY*s:.1f}) scale({s:.4f})" fill="{fill}">{WPATHS}</g></svg>\n')

def app_icon(size):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="{size}" height="{size}">'
            f'<rect width="512" height="512" fill="{OAT}"/><circle cx="256" cy="246" r="210" fill="#FBEBC0"/>'
            f'<g transform="translate(256 252) scale(3.15) translate(-62 -61)">{mark_body()}</g></svg>')

def og_image():
    s = 150 / WH
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">'
            f'<rect width="1200" height="630" fill="{OAT}"/>'
            f'<path d="M0 520 C200 470 420 560 640 520 S1020 470 1200 520 V630 H0Z" fill="#E3EDCB"/>'
            f'<g transform="translate(150 150) scale(2.6)">{mark_body()}</g>'
            f'<g transform="translate({520 - WX*s:.1f} {190 - WY*s:.1f}) scale({s:.4f})" fill="{COCOA}">{WPATHS}</g>'
            f'<text x="526" y="420" font-family="Nunito, Fredoka, sans-serif" font-weight="700" font-size="44" fill="{CARAMEL}">Your cozy café buddy for NYC</text></svg>')

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "mark.svg").write_text(MARK)
    (OUT / "wordmark.svg").write_text(wordmark())
    (OUT / "logo.svg").write_text(lockup())
    (OUT / "logo-stacked.svg").write_text(lockup(stacked=True))
    for n in (180, 512):
        cairosvg.svg2png(bytestring=app_icon(n).encode(), write_to=str(OUT / f"icon-{n}.png"), output_width=n, output_height=n)
    cairosvg.svg2png(bytestring=og_image().encode(), write_to=str(OUT / "og-image.png"), output_width=1200, output_height=630)
    cairosvg.svg2png(bytestring=MARK.encode(), write_to=str(OUT / "mark-256.png"), output_width=256)
    print("wrote", sorted(p.name for p in OUT.iterdir()))

if __name__ == "__main__":
    main()
