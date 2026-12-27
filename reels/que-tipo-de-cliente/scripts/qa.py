#!/usr/bin/env python3
"""QA do Reel "Que tipo de cliente ocê é?" (sem API). Antes: render.mjs (o vídeo) e render.mjs mascara.
    python3 reels/que-tipo-de-cliente/scripts/qa.py  ->  output/revisao/relatorio-tecnico.txt
Formato e som (LUFS, pico, trilha e efeitos contra a voz), cortes na batida, os áudios inteiros (sem corte nem mudança de velocidade), a
fala = o roteiro, a legenda (texto, faixa, palavras separadas), as bordas, as regras de conteúdo e a capa."""
import hashlib, json, os, re, subprocess, sys
import numpy as np
from PIL import Image
from scipy.io import wavfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO = os.path.dirname(os.path.dirname(R)); EP = 'que-tipo-de-cliente'
A = os.path.join(REPO, 'reels', 'explica-so', 'audio', EP); O = os.path.join(R, 'output'); V = os.path.join(O, 'revisao')
J = lambda *p: json.load(open(os.path.join(*p)))
ROT, CENA, LEG, FAL, LN = J(R, 'roteiro.json'), J(R, 'dados', 'cena.json'), J(R, 'dados', 'legenda.json'), J(A, 'voz', 'falas.json'), J(A, 'linha.json')
MP4 = os.path.join(O, 'uaipertim-que-tipo-de-cliente.mp4'); D = CENA['duracao']; rep, ruim = [], []
def ok(c, m): rep.append(('OK    ' if c else 'FALHA ') + m); ruim.extend([] if c else [m])
def ebu(f):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = e[e.rindex('Summary:'):]; return float(re.search(r'I:\s+(-?[\d.]+)', s).group(1)), float(re.search(r'Peak:\s+(-?[\d.]+)', s).group(1))
S = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_streams', '-of', 'json', MP4], capture_output=True, text=True).stdout)['streams']
v, a = [next(s for s in S if s['codec_type'] == t) for t in ('video', 'audio')]
ok((v['width'], v['height'], v['r_frame_rate'], v['codec_name'], v['pix_fmt']) == (1080, 1920, '30/1', 'h264', 'yuv420p') and int(v['nb_read_packets']) == CENA['quadros'], f"vídeo 1080×1920, 30 fps, H.264 yuv420p, {v['nb_read_packets']} quadros ({D:.2f} s)")
ok(a['codec_name'] == 'aac' and a['channels'] == 2 and abs(float(a['duration']) - D) < 0.06, f"áudio AAC {a['sample_rate']} Hz estéreo, {float(a['duration']):.2f} s")
I, P = ebu(MP4); ok(abs(I + 14) <= 0.6, f'{I:.1f} LUFS (alvo −14)'); ok(P < -1, f'pico real {P:.1f} dBTP (< −1)')
lv, lm = ebu(os.path.join(A, 'voz-tratada.wav'))[0], ebu(os.path.join(A, 'musica.wav'))[0]
ok('trilha_db' not in ROT and -14.5 <= lm - lv <= -11.5, f'trilha animada no nível padrão: {lm - lv:.1f} dB da voz (nos outros Reels, −12,9 a −13,1)')
sr, sv = wavfile.read(os.path.join(A, 'voz-tratada.wav')); ss = wavfile.read(os.path.join(A, 'sfx.wav'))[1]; n = int(.05 * sr)
r = lambda x: 20 * np.log10(np.sqrt(np.convolve(((x / 32768.) ** 2).mean(1), np.ones(n) / n, 'same')) + 1e-9)
ev, es = r(sv.astype(float)), r(ss.astype(float)); p50 = np.median(ev[ev > -35]); ok(es.max() < p50, f'efeitos sempre mais baixos que a voz: o mais alto {es.max():.1f} dB, a fala típica {p50:.1f} dB')
ent = {}
for c in J(A, 'cues.json')['cues']:
    for k in range(1, 6):
        if -0.3 <= c['t'] - CENA['cenas'][k]['t0'] <= 0.35: ent.setdefault(k, []).append(c['type'])
ok(len(ent) == 5 and len({x[0] for x in ent.values()}) == 5, 'cada carta entra com um som diferente: ' + ', '.join(f'{k}: {"+".join(x)}' for k, x in ent.items()))
ok(all(abs(c['t0'] / .5 - round(c['t0'] / .5)) < 1e-6 for c in CENA['cenas']), 'todos os cortes caem numa batida (120 BPM)')
# os áudios: a voz do vídeo é o áudio entregue, inteiro (mesmo nº de amostras), sem emenda nem aceleração
for k in range(7):
    x = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, 'voz-manual', f'cap-0{k}.mp3'), '-f', 's16le', '-ac', '1', '-ar', '44100', '-'], capture_output=True).stdout
    if hashlib.sha1(x).hexdigest() != FAL['capitulos'][f'0{k}']['sha1_audio'] or open(os.path.join(A, 'voz', f'cap-0{k}.wav'), 'rb').read().find(x[1000:5000]) < 0: ruim.append(f'cap-0{k} não é o áudio entregue')
ok(not any('áudio entregue' in m for m in ruim), 'os 7 áudios entraram inteiros, idênticos aos entregues')
W = J(R, 'voz-manual', 'whisper.json'); ap = {'você': 'ocê', '5': 'cinco', 'app?': 'app', 'wiper': 'uai', 'team': 'pertím'}
lim = lambda s: [ap.get(w, w) for w in re.findall(r'[\wà-ÿ]+', s.lower().replace('o c ', 'ocê '))]
dif = [k for k in range(7) if lim(' '.join(w[0] for w in W[str(k)]) + ' ') != lim(FAL['capitulos'][f'0{k}']['texto_api'])]
ok(not dif, 'cada áudio diz o texto do roteiro, palavra por palavra (Whisper local; ele escreve "você" por "ocê", "5" por "cinco")' + (f': difere em {dif}' if dif else ''))
tl = ' '.join(p['w'] for b in LEG['blocos'] for l in b['linhas'] for p in l); ok(tl == ' '.join(c['fala'][0]['texto'] for c in ROT['capitulos']), 'a legenda é o texto do roteiro inteiro, com "UaiPertim" na grafia oficial')
def masc(n): d = os.path.join(V, f'mascara-{n}'); return [np.asarray(Image.open(os.path.join(d, f)).convert('RGBA'))[..., 3] > 120 for f in sorted(os.listdir(d))]
x0, x1, y0, y1 = 9999, 0, 9999, 0
for m in masc('legenda'):
    ys, xs = np.nonzero(m)
    if len(xs): x0, x1, y0, y1 = min(x0, 2 * xs.min()), max(x1, 2 * xs.max()), min(y0, 2 * ys.min()), max(y1, 2 * ys.max())
ok(x0 >= 100 and x1 <= 916 and y0 >= 1365 and y1 <= 1570, f'legenda em x {x0}–{x1}, y {y0}–{y1} (faixa 100–916 × 1365–1570)')
T = [c['t0'] for c in CENA['cenas']] + [D]; bot, bx, lat = [], [], []
from scipy.ndimage import label
for i, m in enumerate(masc('conteudo')):
    t = i / 10
    if any(-.4 < t - q < 1.2 for q in T[1:7]): continue
    m = m[::2, ::2].copy(); lb, k = label(m); tam = np.bincount(lb.ravel())
    m &= tam[lb] > 80                                             # os brilhos soltos do fundo não contam
    if m[265:390, 235:].sum() > 3: bot.append(round(t, 1))
    if m[347:].sum() > 3: bx.append(round(t, 1))
    if m[:, :8].any() or m[:, 262:].any(): lat.append(round(t, 1))
ok(not bot, f'nada parado na coluna de botões do Reels (x ≥ 940, y 1060–1560) {bot[:6] or ""}'); ok(not bx, f'nada além da legenda abaixo de y 1388 {bx[:6] or ""}'); ok(not lat, f'nada parado a menos de 32 px das laterais {lat[:6] or ""}')
SRC = re.sub(r'//.*', '', open(os.path.join(REPO, 'src', EP, 'QueTipoDeCliente.tsx')).read() + open(os.path.join(REPO, 'src', EP, 'Cartas.tsx')).read())
POST = open(os.path.join(O, 'legenda.txt')).read(); TX = SRC + POST + json.dumps(LEG, ensure_ascii=False)
for p, m in ((r'peça agora|dispon[ií]v|baixe|já chegou', '"peça agora"/"disponível"'), (r'\bfrete', '"frete"'), (r'whats', 'WhatsApp'), (r'\b(a|da|na|de) Glória', '"a Glória"'), (r'\d+ lojas|\d{1,2}/\d{1,2}/', 'data ou número de lojas')): ok(not re.search(p, TX, re.I), f'sem {m}')
ok('expr: "apressado"' not in SRC and 'boca === "MBP" ? "sorriso"' in SRC, 'o Pertim nunca aparece bravo, triste ou estressado (a careta "apressado" não é usada; a boca reta vira sorriso)')
ok('Lojas e valores ilustrativos' in SRC, 'selo "Lojas e valores ilustrativos" na carta com preços')
im = Image.open(os.path.join(O, 'capa.png')); ok(im.size == (1080, 1920) and not os.path.exists(os.path.join(O, 'capa-3x4.png')), 'capa.png 1080×1920, um arquivo só')
rep.append('RESULTADO: ' + ('aprovado' if not ruim else 'ajustar')); txt = f'QA · Reel "Que tipo de cliente ocê é?" · {D:.2f} s\n' + '\n'.join(rep) + '\n'
open(os.path.join(V, 'relatorio-tecnico.txt'), 'w').write(txt); print(txt); sys.exit(bool(ruim))
