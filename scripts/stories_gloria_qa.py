#!/usr/bin/env python3
"""
QA dos Stories "O Glória pertim" (out/stories/01-o-gloria-pertim/).

    node scripts/stories-gloria.mjs        (os vídeos e os PNGs)
    node scripts/stories-gloria.mjs qa     (as máscaras e o quadro D, em revisao/, fora do git)
    python3 scripts/stories_gloria_qa.py   -> revisao/relatorio-qa.txt + previa.png

Confere, em cada Story:
  • formato: H.264 yuv420p 1080×1920, 30 fps, 6–8 s, sem áudio;
  • áreas seguras: na máscara só dos textos (a cada 3 quadros), todo texto entre y 250 e y 1580 (a barra de perfil e o campo de
    resposta do Story);
  • área livre do sticker (Stories 2 e 3): na máscara do conteúdo (tudo menos o fundo) e na dos textos, nenhum pixel dentro de
    x 140–940, y 900–1420 (enquete) / y 950–1370 (perguntas), em nenhum quadro; e nada de opções desenhadas (sem "WhatsApp",
    "Ligo", "Vou até a loja", "Conta pra gente" na tela);
  • loop: o quadro D (desloca = 210) é idêntico ao quadro 0, e no MP4 o último quadro fica a um passo do primeiro;
  • leitura (OCR, tesseract português): as palavras do texto de cada Story são lidas no quadro de reserva (story-N.png);
  • regras: nenhum comércio real, sem data nem número de lojas, "o Glória" no masculino.
Gera também previa.png: os 3 lado a lado, com a área do sticker em tracejado (só na prévia).
"""
import json
import os
import re
import subprocess
import tempfile
import unicodedata
import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(REPO, 'out', 'stories', '01-o-gloria-pertim')
REV = os.path.join(OUT, 'revisao')
TEXTOS = {
    1: ['Ô, Glória!', 'Estamos preparando uma novidade para deixar o comércio da cidade mais pertim de você.', 'Novidade chegando', '@uaipertim'],
    2: ['Quando você quer pedir alguma coisa, o que costuma fazer primeiro?', 'Vota aí'],
    3: ['Qual loja ou tipo de comércio do Glória você gostaria de encontrar no UaiPertim?'],
}
AREAS = {2: (140, 900, 940, 1420), 3: (140, 950, 940, 1370)}
PILULAS = {1: (300, 770, 780, 890), 2: (190, 640, 560, 770)}   # o texto branco no coral (2ª passada do OCR)
ESC = 0.5
rep, falhas = [], []


def ok(c, m):
    rep.append(('OK   ' if c else 'FALHA') + '  ' + m)
    if not c:
        falhas.append(m)


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9@ ]', ' ', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))


def tess(im, psm):
    with tempfile.NamedTemporaryFile(suffix='.png') as f:
        im.save(f.name)
        return subprocess.run(['tesseract', f.name, '-', '-l', 'por', '--psm', str(psm)], capture_output=True, text=True).stdout


for n in (1, 2, 3):
    rep.append('')
    rep.append(f'STORY {n}')
    mp4 = os.path.join(OUT, f'story-{n}.mp4')
    pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', mp4], capture_output=True, text=True).stdout)
    v = next(s for s in pr['streams'] if s['codec_type'] == 'video')
    aud = [s for s in pr['streams'] if s['codec_type'] == 'audio']
    dur = float(v['duration'])
    ok(v['codec_name'] == 'h264' and v['pix_fmt'] == 'yuv420p' and (v['width'], v['height']) == (1080, 1920) and abs(eval(v['r_frame_rate']) - 30) < 1e-6,
       f'story-{n}.mp4: {v["codec_name"]} {v["pix_fmt"]} {v["width"]}×{v["height"]}, {eval(v["r_frame_rate"]):g} fps')
    ok(6 <= dur <= 8, f'duração {dur:.2f} s (6–8 s)')
    ok(not aud, 'sem áudio (como os carrosséis animados; o Story se explica no mudo)')
    # áreas seguras e área do sticker
    fora, invade, ts_ = [], [], []
    mt = sorted(os.listdir(os.path.join(REV, f'mascara-{n}-texto')))
    mc = sorted(os.listdir(os.path.join(REV, f'mascara-{n}-conteudo')))
    y0s, y1s = [], []
    for k, (a, b) in enumerate(zip(mt, mc)):
        t = k * 3 / 30
        at = np.asarray(Image.open(os.path.join(REV, f'mascara-{n}-texto', a)).convert('RGBA'))[..., 3] > 40
        ac = np.asarray(Image.open(os.path.join(REV, f'mascara-{n}-conteudo', b)).convert('RGBA'))[..., 3] > 20
        ys = np.nonzero(at.any(1))[0]
        if len(ys):
            y0s.append(ys.min() / ESC); y1s.append((ys.max() + 1) / ESC)
            if ys.min() / ESC < 250 or (ys.max() + 1) / ESC > 1580:
                fora.append(round(t, 1))
        if n in AREAS:
            x0, y0, x1, y1 = [int(c * ESC) for c in AREAS[n]]
            if at[y0:y1, x0:x1].sum() + ac[y0:y1, x0:x1].sum() > 0:
                invade.append(round(t, 1))
    ok(not fora, f'textos dentro da área segura (y 250–1580) em todos os quadros: y {min(y0s):.0f}–{max(y1s):.0f}' + (f' (fora em {fora[:6]} s)' if fora else ''))
    if n in AREAS:
        a_ = AREAS[n]
        ok(not invade, f'área do sticker livre em todos os {len(mt)} quadros medidos: x {a_[0]}–{a_[2]}, y {a_[1]}–{a_[3]} ({a_[2] - a_[0]}×{a_[3] - a_[1]} px)'
           + (f' (invadida em {invade[:6]} s)' if invade else ''))
        # a folga: o conteúdo mais perto da área, acima dela
        ac = np.asarray(Image.open(os.path.join(REV, f'mascara-{n}-conteudo', mc[0])).convert('RGBA'))[..., 3] > 20
        x0, y0, x1, y1 = [int(c * ESC) for c in a_]
        acima = np.nonzero(ac[:y0, x0:x1].any(1))[0]
        rep.append(f'       folga acima da área (quadro 0): {(y0 - acima.max() - 1) / ESC:.0f} px')
    # loop
    q0 = np.asarray(Image.open(os.path.join(OUT, f'story-{n}.png')).convert('RGB')).astype(int)
    qD = np.asarray(Image.open(os.path.join(REV, f'loop-{n}-quadro-D.png')).convert('RGB')).astype(int)
    dif = int(np.abs(q0 - qD).max())
    ok(dif <= 2, f'loop sem salto: o quadro D (7 s) é igual ao quadro 0 (diferença máxima {dif}/255)')
    with tempfile.TemporaryDirectory() as tmp:
        nq = int(round(dur * 30))
        subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-vf', f'select=eq(n\\,0)+eq(n\\,{nq - 1})', '-vsync', '0', os.path.join(tmp, 'q%d.png')], check=True)
        a1 = np.asarray(Image.open(os.path.join(tmp, 'q1.png')).convert('L')).astype(int)
        a2 = np.asarray(Image.open(os.path.join(tmp, 'q2.png')).convert('L')).astype(int)
        mud = float((np.abs(a1 - a2) > 24).mean() * 100)
    ok(mud < 3, f'no MP4, o último quadro fica a um passo do primeiro ({mud:.2f}% dos pixels mudam > 24 níveis)')
    # OCR
    im = Image.open(os.path.join(OUT, f'story-{n}.png')).convert('RGB')
    g = np.asarray(im.convert('L'))
    esc = Image.fromarray(np.where(g < 165, 0, 255).astype(np.uint8))
    lido = tess(esc, 11) + ' ' + tess(esc, 3)
    if n in PILULAS:
        cr = np.asarray(im.crop(PILULAS[n]).convert('L'))
        lido += ' ' + tess(Image.fromarray(np.where(cr > 245, 0, 255).astype(np.uint8)).resize((cr.shape[1] * 2, cr.shape[0] * 2)), 7)
    lidas = set(norm(lido).split())
    palavras = [w for t_ in TEXTOS[n] for w in norm(t_).split()]
    achou = [w for w in palavras if w in lidas]
    falta = [w for w in palavras if w not in lidas]
    ok(len(achou) / len(palavras) >= 0.9, f'leitura (OCR): {len(achou)}/{len(palavras)} palavras do texto lidas no quadro de reserva' + (f' (não lidas: {", ".join(falta)})' if falta else ''))
    proib = [p for p in ['whatsapp', 'ligo', 'vou ate', 'conta pra gente'] if p in norm(lido)]
    ok(not proib, 'nenhuma opção de enquete nem a caixinha desenhadas na tela' + (f' (lido: {proib})' if proib else ''))

rep.append('')
rep.append('REGRAS (o código e as instruções)')
SRC = open(os.path.join(REPO, 'src', 'stories', 'StoriesGloria.tsx')).read()
INS = open(os.path.join(OUT, 'instrucoes.txt')).read()
tela = ' '.join(t for v in TEXTOS.values() for t in v)
ok(not re.search(r'\b(a|da|na|de)\s+Gl[oó]ria', tela + INS), '"o Glória" sempre no masculino')
ok(not re.search(r'\d+\s*lojas|\d{1,2}/\d{1,2}|lançamento em|dia \d', tela + INS, re.I), 'sem data de lançamento e sem número de lojas')
ok('WhatsApp' not in SRC and INS.count('WhatsApp') == INS.count('Chamo no WhatsApp 📲') and 'suporte' not in (SRC + INS).lower(),
   'WhatsApp só como opção da enquete (grafia oficial), nunca como suporte')
ok(all(o in INS for o in ['Chamo no WhatsApp 📲', 'Vou até a loja 🏪', 'Ligo pra loja ☎️', 'Conta pra gente 👇']), 'instruções com os textos exatos das opções e da caixinha')

# a prévia: os 3 lado a lado, com a área do sticker em tracejado
W_, H_, G = 540, 960, 30
pv = Image.new('RGB', (3 * W_ + 4 * G, H_ + 2 * G + 50), (40, 34, 31))
d = ImageDraw.Draw(pv)
try:
    fnt = ImageFont.truetype(os.path.join(REPO, 'node_modules', '@fontsource', 'poppins', 'files', 'poppins-latin-800-normal.woff'), 30)
except Exception:
    fnt = ImageFont.load_default()
for i, n in enumerate((1, 2, 3)):
    im = Image.open(os.path.join(OUT, f'story-{n}.png')).convert('RGB').resize((W_, H_), Image.LANCZOS)
    di = ImageDraw.Draw(im)
    if n in AREAS:
        x0, y0, x1, y1 = [c / 2 for c in AREAS[n]]
        for (xa, ya, xb, yb) in [(x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)]:
            L_ = np.hypot(xb - xa, yb - ya); k = int(L_ // 16)
            for j in range(k):
                if j % 2 == 0:
                    u0, u1 = j / k, min(1, (j + 1) / k)
                    di.line([(xa + (xb - xa) * u0, ya + (yb - ya) * u0), (xa + (xb - xa) * u1, ya + (yb - ya) * u1)], fill=(242, 80, 43), width=4)
        di.text(((x0 + x1) / 2, (y0 + y1) / 2), 'sticker de ' + ('enquete' if n == 2 else 'perguntas'), fill=(242, 80, 43), anchor='mm', font=fnt)
    pv.paste(im, (G + i * (W_ + G), G + 50))
    d.text((G + i * (W_ + G), G + 8), f'Story {n}', fill=(255, 255, 255), font=fnt)
pv.save(os.path.join(OUT, 'previa.png'))

rep.append('')
rep.append(f'RESULTADO: {"aprovado" if not falhas else "ajustar"}')
txt = '\n'.join(['QA · Stories "O Glória pertim" · out/stories/01-o-gloria-pertim/'] + rep) + '\n'
open(os.path.join(REV, 'relatorio-qa.txt'), 'w').write(txt)
print(txt)
