#!/usr/bin/env python3
"""A capa no recorte da grade do perfil (3:4, y 240–1680), com o contador de visualizações no canto, e a conferência das medidas.
    python3 scripts/mito-ou-verdade/simula_grade.py <id>  ->  output/revisao/capa-simulacao-da-grade.png
Mede o conteúdo na capa sem o fundo (revisao/capa-sem-fundo.png): tem de caber em x 135–945 e y 300–1500."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
R = os.path.join(REPO, 'reels', sys.argv[1])
O, V = os.path.join(R, 'output'), os.path.join(R, 'output', 'revisao')
F = os.path.join(REPO, 'public', 'fonts', 'poppins-latin-800-normal.woff2')
al = np.asarray(Image.open(os.path.join(V, 'capa-sem-fundo.png')).convert('RGBA'))[..., 3] > 60
ys, xs = np.nonzero(al)
ok = xs.min() >= 135 and xs.max() <= 945 and ys.min() >= 300 and ys.max() <= 1500
im = Image.open(os.path.join(O, 'capa.png')).convert('RGB')
assert im.size == (1080, 1920)
g = im.crop((0, 240, 1080, 1680)); d = ImageDraw.Draw(g)
d.polygon([(48, 1352), (48, 1392), (82, 1372)], outline='white', fill='white')
d.text((100, 1346), '1.234', font=ImageFont.truetype(F, 42), fill='white', stroke_width=2, stroke_fill=(60, 50, 45))
g.save(os.path.join(V, 'capa-simulacao-da-grade.png'))
print(f'capa: conteúdo em x {xs.min()}–{xs.max()}, y {ys.min()}–{ys.max()} (regra x 135–945, y 300–1500): {"ok" if ok else "FALHA"}')
sys.exit(0 if ok else 1)
