"""Pour chaque drapeau : 5 points de départ intéressants pour le gros plan (jamais un aplat d'une seule couleur),
et la proportion exacte lue dans le SVG. Usage : python scripts/jeu/cadrer-drapeaux.py <assets/drapeaux du jeu>"""
import glob, json, math, os, re, sys
from collections import Counter
from PIL import Image

src, svg = sys.argv[1], 'public/vexi/drapeaux'
res, ecarts = {}, []
for f in sorted(glob.glob(svg + '/*.svg')):
    iso = os.path.basename(f)[:-4]
    t = open(f, encoding='utf-8').read(6000)
    tete = re.search(r'<svg[^>]*>', t, re.S).group(0)
    vb = re.search(r'viewBox=["\']([^"\']+)', tete)
    if vb:
        a = [float(x) for x in re.split(r'[\s,]+', vb.group(1).strip())]; ratio = a[2] / a[3]
        if 'preserveAspectRatio="none"' in tete: ratio = float(re.search(r'width="([\d.]+)', tete).group(1)) / float(re.search(r'height="([\d.]+)', tete).group(1))
    else:
        w, h = (float(re.search(k + r'=["\']([\d.]+)', tete).group(1)) for k in ('width', 'height')); ratio = w / h
    im = Image.open(f'{src}/{iso}.png').convert('RGBA')
    rp = im.width / im.height
    if abs(rp / ratio - 1) > .03: ecarts.append(f'{iso} svg {ratio:.2f} png {rp:.2f}')
    fond = Image.new('RGBA', im.size, (255, 255, 255, 255)); fond.alpha_composite(im)
    p = fond.convert('RGB').resize((120, round(120 / ratio))).quantize(12, dither=0); W, H = p.size; px = p.load()
    n = max(8, round(W * .15)); m = min(H, round(n * .8)); notes = []
    for y in range(0, H - m + 1, 3):
        for x in range(0, W - n + 1, 3):
            c = Counter(px[i, j] for i in range(x, x + n) for j in range(y, y + m)); s = n * m
            e = -sum(v / s * math.log2(v / s) for v in c.values()); second = c.most_common(2)[1][1] / s if len(c) > 1 else 0
            notes.append((min(e, 1.9) + (1 if second > .15 else 0), (x + n / 2) / W, (y + m / 2) / H))
    notes.sort(reverse=True); pts = []
    for s, x, y in notes:
        if s < notes[0][0] * .55: break
        if all(math.hypot(x - a, (y - b) / ratio) > .2 for a, b in pts): pts.append((round(x, 3), round(y, 3)))
        if len(pts) == 5: break
    res[iso.upper()] = {'ratio': round(ratio, 4), 'points': pts}
json.dump(res, open('scripts/jeu/cadrages.json', 'w'), separators=(',', ':'))
print(len(res), 'drapeaux | proportions différentes du jeu :', ', '.join(ecarts) or 'aucune')
print({k: res[k] for k in ('FR', 'JP', 'NP', 'CH')})
