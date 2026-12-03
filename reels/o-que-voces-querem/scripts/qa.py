#!/usr/bin/env python3
"""
Revisão técnica do Reel "O que ocês querem encontrar no UaiPertim?" (sem API).

    node reels/o-que-voces-querem/scripts/render.mjs mascara      (antes: as máscaras da legenda e do conteúdo)
    python3 reels/o-que-voces-querem/scripts/qa.py

Confere e grava reels/o-que-voces-querem/output/revisao/relatorio-tecnico.txt (+ f0-cena-1.png):
  • formato: H.264 yuv420p 1080×1920, 30 fps, 20–28 s, AAC 48 kHz estéreo; −14 LUFS e pico real ≤ −1 dBTP;
  • trilha: a animada no nível padrão (−10 dB, sem "trilha_db"), medida nas pistas musica.wav × voz-tratada.wav contra o
    "Olha ele por dentro!" (±1 dB) e audível no gancho e no fecho;
  • ritmo: todo corte numa batida (120 BPM) e a fala dentro da cena;
  • voz: o texto falado é o do roteiro, Victor Pinho, eleven_v4 (perfil "narracao"); "UaiPertim" foi para a voz como
    "Uai pertím" e "Pertim" nunca foi sem acento; "o Glória" nunca "a Glória"/"de Glória";
  • pitch: as perguntas da abertura e do fecho ("pergunta": true) sobem ≥ +8 st até a tônica da última palavra e não caem no fim;
    "pertím" fecha em "im";
  • sugestões, não lojas: nada de "disponível", "já tem", "loja parceira", preço, cardápio, tela do app ou nome de loja (no
    código da tela, na fala, na legenda, na capa e, por OCR, em um quadro a cada 0,5 s do vídeo final);
  • legenda (a nova, da Coisa de mineiro #03): o texto é o da fala, cena a cena; na máscara, fica em x 110–906 e y 1372–1565;
    e o espaço entre as palavras nunca some (em cada quadro, cada linha tem tantos pedaços separados quantas palavras já
    entraram);
  • bordas: na máscara do conteúdo (sem o fundo), nada parado fica cortado nem a menos de 30 px das bordas laterais/de baixo
    (entrando ou saindo, em movimento, pode); nada na coluna de botões do Instagram (x ≥ 940, y 1060–1560);
  • capa: capa-3x4.png 1080×1440, o conteúdo (render sem fundo) em x 135–945.
Termina em "RESULTADO: aprovado" ou "RESULTADO: ajustar".
"""
import json
import os
import re
import subprocess
import sys
import unicodedata
import numpy as np
from PIL import Image
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

AQUI = os.path.dirname(os.path.abspath(__file__))
REEL = os.path.dirname(AQUI)
REPO = os.path.dirname(os.path.dirname(REEL))
EP = 'o-que-voces-querem'
AUD = os.path.join(REPO, 'reels', 'explica-so', 'audio', EP)
ROT = json.load(open(os.path.join(REEL, 'roteiro.json')))
LAY = json.load(open(os.path.join(REEL, 'layout.json')))
CENA = json.load(open(os.path.join(REEL, 'dados', 'cena.json')))
LEG = json.load(open(os.path.join(REEL, 'dados', 'legenda.json')))
FALAS = json.load(open(os.path.join(AUD, 'voz', 'falas.json')))
OUT = os.path.join(REEL, 'output')
REV = os.path.join(OUT, 'revisao')
os.makedirs(REV, exist_ok=True)
VIDEO = os.path.join(OUT, 'uaipertim-o-que-voces-querem.mp4')
DUR, FPS, BT = CENA['duracao'], CENA['fps'], CENA['batida']
ROTEIRO = [' '.join(f['texto'] for f in c['fala']) for c in ROT['capitulos']]
ESC = 0.5
report, fails = [], []


def ok(cond, msg):
    report.append(('OK   ' if cond else 'FALHA') + '  ' + msg)
    if not cond:
        fails.append(msg)


def info(msg):
    report.append('     ' + msg)


def sec(t):
    report.append('')
    report.append(t)


def faixas(ts):
    out, ini, ant = [], None, None
    for x in ts:
        if ini is None or x - ant > 0.11:
            if ini is not None:
                out.append(f'{ini:.1f}–{ant:.1f} s')
            ini = x
        ant = x
    if ini is not None:
        out.append(f'{ini:.1f}–{ant:.1f} s')
    return ', '.join(out)


na_batida = lambda x: abs(x / BT - round(x / BT)) < 1e-6
st = lambda a_, b_: 12 * np.log2(b_ / a_)

# ---------------------------------------------------------------- formato e som
sec('FORMATO E SOM')
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', VIDEO], capture_output=True, text=True).stdout)
v = next(s for s in pr['streams'] if s['codec_type'] == 'video')
a = next(s for s in pr['streams'] if s['codec_type'] == 'audio')
dv, da = float(v['duration']), float(a['duration'])
ok(v['codec_name'] == 'h264' and v['pix_fmt'] == 'yuv420p' and (v['width'], v['height']) == (1080, 1920), f'vídeo {v["codec_name"]} {v["pix_fmt"]} {v["width"]}×{v["height"]}')
ok(abs(eval(v['r_frame_rate']) - 30) < 1e-6, f'{eval(v["r_frame_rate"]):g} fps')
lim = ROT.get('limites', [25, 30])
ok(lim[0] <= dv <= lim[1] + 1e-3, f'duração {dv:.2f} s ({lim[0]:g}–{lim[1]:g} s)')
ok(a['codec_name'] == 'aac' and int(a['sample_rate']) == 48000 and a['channels'] == 2 and abs(dv - da) < 0.05, f'áudio {a["codec_name"]} {a["sample_rate"]} Hz, {a["channels"]} canais')
e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', VIDEO, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
sm = e[e.rindex('Summary:'):]
I = float(re.search(r'I:\s+(-?[\d.]+) LUFS', sm).group(1))
TP = float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', sm[sm.index('True peak'):]).group(1))
ok(abs(I + 14) <= 0.5, f'{I:.1f} LUFS integrados (alvo −14)')
ok(TP <= -1.0, f'pico real {TP:.1f} dBTP (≤ −1)')
# o nível da trilha: o mesmo do "Olha ele por dentro!" (a trilha animada no padrão do audio.py, sem "trilha_db"), medido nas
# pistas que o audio.py grava (musica.wav e voz-tratada.wav, na mesma escala do mix); presente no gancho e no fecho sem fala


def lufs_wav(f, a=None, b=None):
    args = ['ffmpeg', '-hide_banner', '-nostats'] + (['-ss', str(a), '-to', str(b)] if a is not None else [])
    e_ = subprocess.run(args + ['-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS', e_[e_.rindex('Summary:'):]).group(1))


ok(ROT.get('trilha') == 'animada' and 'trilha_db' not in ROT, 'a trilha animada do app, no nível padrão (sem "trilha_db"), como no "Olha ele por dentro!" e no "Bateu a fome?"')
niv = {}
for ep_ in ('olha-ele-por-dentro', EP):
    A_ = os.path.join(REPO, 'reels', 'explica-so', 'audio', ep_)
    if not os.path.exists(os.path.join(A_, 'musica.wav')):
        subprocess.run(['python3', os.path.join(REPO, 'reels', 'explica-so', 'scripts', 'audio.py'), ep_], check=True, capture_output=True)
    niv[ep_] = lufs_wav(os.path.join(A_, 'musica.wav')) - lufs_wav(os.path.join(A_, 'voz-tratada.wav'))
dif = niv[EP] - niv['olha-ele-por-dentro']
ok(abs(dif) <= 1.0, f'nível da trilha: {niv[EP]:+.1f} dB da voz (LUFS); no "Olha ele por dentro!", {niv["olha-ele-por-dentro"]:+.1f} dB (diferença {dif:+.1f} dB; tolerância 1 dB)')
MW = os.path.join(AUD, 'musica.wav')
fim_fala = CENA['cenas'][-1]['voz_t1'] + 0.3
# o fecho deste Reel quase não tem trecho sem fala (a voz vai até 0,7 s do fim): com menos de 1,5 s livres, mede a trilha na
# cena do fecho inteira, na pista só da música (musica.wav)
if DUR - fim_fala < 1.5:
    fim_fala = CENA['cenas'][-1]['t0']
g_, f_ = lufs_wav(MW, 0, CENA['cenas'][0]['voz_t0']) if CENA['cenas'][0]['voz_t0'] > 0.4 else lufs_wav(MW, 0, 3.0), lufs_wav(MW, fim_fala, DUR)
ok(g_ > -40 and f_ > -40, f'a trilha toca no gancho ({g_:.1f} LUFS nos primeiros 3 s) e no fecho ({f_:.1f} LUFS de {fim_fala:.1f} a {DUR:.1f} s, na pista da música)')
ok(niv[EP] <= -9, f'a voz em destaque: a trilha fica {-niv[EP]:.1f} dB abaixo dela')

sec('RITMO (trilha animada, 120 BPM: uma batida a cada 0,5 s)')
for c in CENA['cenas']:
    ok(na_batida(c['t0']) and na_batida(c['t1']) and c['t0'] <= c['voz_t0'] and c['voz_t1'] <= c['t1'] + 1e-6,
       f'cena {c["n"] + 1} {c["tipo"]}: {c["t0"]:.2f}–{c["t1"]:.2f} s = batidas {c["t0"] / BT:.0f}–{c["t1"] / BT:.0f}; fala {c["voz_t0"]:.2f}–{c["voz_t1"]:.2f} s dentro dela')
ok(DUR - CENA['eventos']['fecho']['logo']['parada'] >= 3.0 - 1e-6, f'a logo do fecho fica parada nos últimos {DUR - CENA["eventos"]["fecho"]["logo"]["parada"]:.2f} s (mínimo 3 s)')

# ---------------------------------------------------------------- voz
sec('VOZ')
caps = FALAS['capitulos']
ok([caps[f'{i:02d}']['texto'] for i in range(len(ROTEIRO))] == ROTEIRO, 'o texto falado é o roteiro, cena a cena')
ok(all(caps[k]['perfil'] == 'narracao' and caps[k]['modelo'] == 'eleven_v4' for k in caps) and FALAS['voz'] == 'Victor Pinho'
   and all(caps[k]['voice_id'] == 'LuQ9eaWO9yCQrR73VQFa' for k in caps), 'Victor Pinho (LuQ9eaWO9yCQrR73VQFa), eleven_v4, perfil "narracao"')
api = ' '.join(caps[k]['texto_api'] for k in sorted(caps))
ok('Uai pertím' in api and not re.search(r'UaiPertim|\bPertim\b|\bpertim\b|WhatsApp', api), '"UaiPertim" vai para a voz como "Uai pertím" (e "Pertim" nunca sem acento); na tela, "UaiPertim"')
tudo = json.dumps(ROT, ensure_ascii=False) + json.dumps(LEG, ensure_ascii=False)
ok(not re.search(r'\b(a|de|na|da)\s+Glória', tudo), '"o Glória" no masculino (nunca "a/da/na/de Glória")')
ok(not re.search(r'aguarde|não é app|nao e app', tudo, re.I), 'sem "aguarde" e sem "não é app"')
SRC = open(os.path.join(REPO, 'src', 'o-que-voces-querem', 'OQueVocesQuerem.tsx')).read()
POST = open(os.path.join(OUT, 'legenda.txt')).read()
ok(not re.search(r'\bfrete', tudo + SRC + POST, re.I), 'sem "frete" (na fala, na tela e na legenda do post: sempre "entrega")')
ok('WhatsApp' not in ' '.join(ROTEIRO) and not re.search(r'whatsapp|uátsap', POST, re.I), 'sem WhatsApp (nem de suporte) na fala e na legenda do post')
ok('Cartao' not in SRC and 'AcompanharPagamento' not in SRC, 'sem a Cartao.png (não usar por enquanto) e sem a tela "Falta só pagar"')
ok(not re.search(r'\d+\s*lojas|\d{1,2}/\d{1,2}', ' '.join(ROTEIRO) + POST.split('\n', 1)[-1]), 'sem número de lojas nem data de lançamento (o cabeçalho da legenda é a data da postagem)')
ok(not re.search(r'escolhe[^.]{0,40}entregador', ' '.join(ROTEIRO) + SRC + POST, re.I), 'o cliente escolhe só entre entrega e retirada (a loja decide entre a equipe dela e a rede)')
ok(not re.search(r'\d+\s*(a|–|-)\s*\d+\s*min|minutos?', ' '.join(ROTEIRO) + POST + re.sub(r'//.*', '', SRC)), 'sem prazo de entrega prometido (na fala, nas telas desenhadas e na legenda do post)')
ok("olhar: [0, 0], centro: true" in SRC and not re.search(r'expr="?(bravo|zangado|apressado)', SRC), 'o Pertim olha para a câmera (olhar no centro) e nunca aparece bravo (sem "apressado")')
ok(all(h in POST for h in ['#UaiPertim', '#SãoJoãoBatistaDoGlória', '#ComércioLocal', '#Glória', '#FeitoEmMinas']) and 'Conta pra gente: qual loja ou tipo de comércio você gostaria de encontrar por aqui? 👇' in POST
   and '🚀 Em breve em São João Batista do Glória.' in POST and 'Marca ela aqui 👇' in POST, 'legenda do post: o texto pedido, as hashtags locais e o comentário fixado que puxa nomes de lojas')

# ---------------------------------------------------------------- nenhuma loja participante (a regra principal)
sec('SUGESTÕES, NÃO LOJAS (a regra principal)')
TELA = re.sub(r'//.*', '', SRC)
PROIBIDO = [r'dispon[ií]v', r'j[aá] tem', r'loja parceira', r'parceir', r'R\$\s*\d', r'pre[cç]o', r'card[aá]pio', r'telas-app', r'(?-i:Burger do|Padaria do|Pizzaria da|Mercado Central|A[cç]a[ií] do|Mineirinho|UaiPet|Farm[aá]cia do)']   # nomes de loja: com maiúscula
CAPA = open(os.path.join(REPO, 'src', 'covers', 'capasReels.ts')).read()
CAPA = next(l for l in CAPA.splitlines() if '"o-que-voces-querem"' in l)
for nome, txt_ in (('tela (o código da composição, sem os comentários)', TELA), ('fala e legenda gravada', json.dumps(LEG, ensure_ascii=False) + ' '.join(ROTEIRO)),
                   ('legenda do post', POST), ('capa', CAPA)):
    ach = [p for p in PROIBIDO if re.search(p, txt_, re.I)]
    ok(not ach, f'{nome}: sem "disponível", "já tem", "loja parceira", preço, cardápio, tela do app nem nome de loja' + (f' (achou: {ach})' if ach else ''))
ok(all(x in SRC for x in ['Vocês pediram:', 'Sugestão de vocês', 'Apareceu nos Stories']), 'as categorias aparecem como sugestão do público ("Vocês pediram:", "Sugestão de vocês", "Apareceu nos Stories")')
# quadro a quadro: o OCR de um quadro a cada 0,5 s do vídeo final (tesseract, português)
import tempfile
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(['ffmpeg', '-v', 'error', '-i', VIDEO, '-vf', 'fps=2', os.path.join(tmp, 'q%03d.png')], check=True)
    fs = sorted(os.listdir(tmp))
    lidos = {}
    for f in fs:
        g = np.asarray(Image.open(os.path.join(tmp, f)).convert('L'))
        b_ = Image.fromarray(np.where(g < 165, 0, 255).astype(np.uint8))
        b_.save(os.path.join(tmp, 'b.png'))
        lidos[f] = subprocess.run(['tesseract', os.path.join(tmp, 'b.png'), '-', '-l', 'por', '--psm', '11'], capture_output=True, text=True).stdout
ruins = [(int(f[1:4]) / 2 - 0.5, p) for f, t_ in lidos.items() for p in PROIBIDO if re.search(p, t_, re.I)]
ok(not ruins, f'quadro a quadro (OCR de {len(lidos)} quadros, 1 a cada 0,5 s): nenhum texto de loja participante na tela' + (f' (em {ruins[:6]})' if ruins else ''))
info('lido no fecho (OCR): ' + ' '.join(lidos[sorted(lidos)[-2]].split())[:160])
for k in sorted(caps):
    f = caps[k]
    origem = f.get('tomada', {}).get('arquivo', f'voz.py, seed {f["seed"]}')
    info(f'cena {int(k) + 1}: seed {f["seed"]} · {f["fim_da_fala"] - f["inicio_da_fala"]:.2f} s · enviado "{f["texto_api"]}" · {origem}')

# ---------------------------------------------------------------- pitch (as perguntas de sim/não: a regra das tomadas)
PERG = [n for n, c in enumerate(ROT['capitulos']) if c.get('pergunta')]
ok(PERG == [0, 5], 'as perguntas marcadas ("pergunta": true) são a da abertura e a do fecho; as duas têm de subir no fim')


def trilha(y, sr, t0, t1, fmin=70, fmax=400):
    lo = sosfilt(butter(4, 900, 'low', fs=sr, output='sos'), y)
    n = int(0.04 * sr); W_ = n // 2; ks = np.arange(int(sr / fmax), int(sr / fmin)); out = []; t = t0
    while t + 0.04 <= t1:
        fr_ = lo[int(t * sr):int(t * sr) + n]; f = None
        if len(fr_) == n:
            fr_ = fr_ - fr_.mean()
            if np.sqrt(np.mean(fr_ ** 2)) > 0.006:
                d = np.array([np.sum((fr_[:W_] - fr_[k:k + W_]) ** 2) for k in ks]); cm = d / (np.cumsum(d) / np.arange(1, len(d) + 1) + 1e-12)
                idx = np.where(cm < 0.15)[0]
                if len(idx):
                    j = idx[0]
                    while j + 1 < len(cm) and cm[j + 1] < cm[j]:
                        j += 1
                    f = sr / ks[j]
        out.append((t + 0.02, f)); t += 0.01
    return out


for n in PERG:
    sec(f'PITCH · A PERGUNTA DA CENA {n + 1} ("{ROTEIRO[n]}")')
    f0c = caps[f'{n:02d}']
    sr, y = wavfile.read(os.path.join(AUD, 'voz', f'cap-{n:02d}.wav'))
    y = y.astype(np.float64) / 32768
    al = f0c['alinhamento']
    txt = ''.join(al['characters'])
    ts, te = al['character_start_times_seconds'], al['character_end_times_seconds']
    fim_q = txt.index('?')
    pal = [m for m in re.finditer(r'[\wÀ-ÿ]+', txt) if m.end() <= fim_q]
    ult, ant = pal[-1], (pal[-3] if pal[-2].group() == 'Uai' else pal[-2])
    tr = trilha(y, sr, max(0, ts[0] - 0.05), min(len(y) / sr, te[fim_q] + 0.25))
    vz = [(t, f) for t, f in tr if f]
    pico = max([(t, f) for t, f in vz if ts[ult.start()] - 0.02 <= t <= te[ult.end() - 1] + 0.08], key=lambda q: q[1])   # só na última palavra (a fala 8 segue depois da pausa)
    base = float(np.median([f for t, f in vz if ts[ant.start()] <= t <= te[ant.end() - 1] + 0.04]))
    vog = [m.start() for m in re.finditer(r'[aeiouáéíóúâêôãõ]', ult.group().lower())]
    tv = [(t, f) for t, f in vz if t >= ts[ult.start() + vog[-1]]]
    sub_v = st(np.median([f for t, f in tv[:6]]), np.median([f for t, f in tv[-6:]])) if len(tv) >= 4 else float('nan')
    info(f'tomada usada: {f0c.get("tomada", {}).get("arquivo", "voz.py")} (gerada à mão no site do ElevenLabs; o tempo de cada palavra por alinhamento forçado local)')
    info(f'o F0 vai de {base:.0f} Hz ("{ant.group()}") para {pico[1]:.0f} Hz no pico de "{ult.group()}" (em {pico[0]:.2f} s); a última vogal: {sub_v:+.1f} st')
    ok(st(base, pico[1]) >= 8, f'a pergunta sobe até a tônica de "{ult.group()}": {st(base, pico[1]):+.1f} st (mínimo +8 st)')
    ok(sub_v == sub_v and sub_v >= 0, f'o fim da pergunta não cai: a última vogal de "{ult.group()}" vai {sub_v:+.1f} st')
    md = json.load(open(os.path.join(REEL, 'tomadas', f'cap-{n:02d}', 'medidas.json')))['tomadas'][0]
    for q in md.get('pertim', []):
        ok(q['fim'].startswith('im'), f'"{q["grafia"]}" fecha em "im" (F2 cai ≥ 300 Hz no fim): F2 {q["F2_meio"]} → {q["F2_fim"]} Hz ({q["fim"]})')
    try:
        import matplotlib
        matplotlib.use('Agg')
        import matplotlib.pyplot as plt
        trt = trilha(y, sr, max(0, ts[0] - 0.05), len(y) / sr)
        fig, ax = plt.subplots(figsize=(10, 4.2), dpi=120)
        ax.plot([t for t, f in trt], [f if f else np.nan for t, f in trt], color='#F2502B', lw=3)
        for ch, a_, b_ in zip(al['characters'], ts, te):
            if ch.isalpha():
                ax.text((a_ + b_) / 2, 75, ch, ha='center', fontsize=9, color='#221C19')
        ax.axvspan(ts[ult.start()], te[ult.end() - 1], color='#F9B233', alpha=0.25)
        ax.axvline(pico[0], color='#F9B233', ls='--'); ax.axvline(te[fim_q], color='#888', ls=':')
        ax.set_ylim(60, 380); ax.set_xlabel('s'); ax.set_ylabel('Hz'); ax.grid(alpha=0.25)
        ax.set_title(f'"{ROTEIRO[n]}" — sobe {st(base, pico[1]):+.1f} st até "{ult.group()}"')
        fig.tight_layout(); fig.savefig(os.path.join(REV, f'f0-cena-{n + 1}.png')); plt.close(fig)
        info(f'gráfico: output/revisao/f0-cena-{n + 1}.png')
    except ImportError:
        pass

# ---------------------------------------------------------------- legenda
sec('LEGENDA (a nova, da Coisa de mineiro #03)')
LP = LEG['estilo']
por_cena = {}
for b in LEG['blocos']:
    por_cena.setdefault(b['cena'], []).extend(p['w'] for l in b['linhas'] for p in l)
ok(all(' '.join(por_cena.get(n, [])) == ROTEIRO[n] for n in range(len(ROTEIRO))), 'a legenda bate com a fala, cena a cena (o texto da tela, na ordem, com a grafia oficial)')
ok(all(c['t0'] - 1e-6 <= b['t0'] and b['t1'] <= c['t1'] + 1e-6 for b in LEG['blocos'] for c in [CENA['cenas'][b['cena']]]), 'nenhum bloco atravessa a troca de cena')
unid = lambda b: sum(len(l) for l in b['linhas'])
ok(all(len(b['linhas']) <= 2 and 1 <= unid(b) <= 4 for b in LEG['blocos']), 'blocos curtos (até 2 linhas, até 4 palavras)')
MDIR = os.path.join(REV, 'mascara-legenda')
mq = sorted(f for f in os.listdir(MDIR) if f.endswith('.png')) if os.path.isdir(MDIR) else []
if not mq:
    ok(False, 'máscara da legenda não encontrada (render.mjs mascara)')
else:
    tq = lambda i: i * 3 / FPS
    caixas, grudadas, menor = [], [], 1e9
    for k, nome in enumerate(mq):
        al = np.asarray(Image.open(os.path.join(MDIR, nome)).convert('RGBA'))[..., 3] > 128
        ys, xs = np.nonzero(al)
        if len(xs) < 30:
            continue
        caixas.append((tq(k), xs.min() / ESC, ys.min() / ESC, xs.max() / ESC, ys.max() / ESC))
        t_ = tq(k)
        b_ = next((b for b in LEG['blocos'] if b['t0'] <= t_ < b['t1']), None)
        if not b_:
            continue
        lh = LP['linha'] if b_['size'] == LP['size'] else LP['linha2']
        for li, l in enumerate(b_['linhas']):
            dentro_ = [w for w in l if t_ - w['t0'] >= 0.08]
            if len(dentro_) < 2 or any(0 <= t_ - w['t0'] < 0.08 for w in l):
                continue
            y0_, y1_ = int((LP['top'] + li * lh + 0.15 * lh) * ESC), int((LP['top'] + (li + 1) * lh - 0.1 * lh) * ESC)
            col = al[y0_:y1_].any(0)
            seg, ant_, vaos, ini = 0, False, [], None
            for x_, v_ in enumerate(col):
                if v_ and not ant_:
                    seg += 1
                    if ini is not None:
                        vaos.append(x_ - ini)
                if not v_ and ant_:
                    ini = x_
                ant_ = v_
            if seg < len(dentro_):
                grudadas.append(t_)
            if vaos:
                menor = min(menor, min(vaos) / ESC)
    X0, Y0 = min(c[1] for c in caixas), min(c[2] for c in caixas)
    X1, Y1 = max(c[3] for c in caixas), max(c[4] for c in caixas)
    fora = [c[0] for c in caixas if c[1] < LP['x0'] - 1 or c[3] > LP['x1'] + 1 or c[2] < 1372 or c[4] > 1565]
    ok(not fora, f'legenda na faixa segura: x {X0:.0f}–{X1:.0f}, y {Y0:.0f}–{Y1:.0f} (x {LP["x0"]}–{LP["x1"]}, y 1372–1565: abaixo dos pés, fora da coluna de botões e acima da descrição)'
       + (f' (fora em {faixas(fora)})' if fora else ''))
    ok(not grudadas, 'legenda sem palavras grudadas: o espaço entre as palavras nunca some (nenhum par encostado em nenhum quadro)'
       + (f' (encostadas em {faixas(grudadas)})' if grudadas else f'; menor vão entre duas palavras: {menor:.0f} px'))

# ---------------------------------------------------------------- bordas
sec('BORDAS (máscara do conteúdo, sem o fundo; 10 quadros/s)')
MDIR = os.path.join(REV, 'mascara-conteudo')
mq = sorted(f for f in os.listdir(MDIR) if f.endswith('.png')) if os.path.isdir(MDIR) else []
if not mq:
    ok(False, 'máscara do conteúdo não encontrada (render.mjs mascara)')
else:
    tq = lambda i: i * 3 / FPS
    cx = []
    for nome in mq:
        # alfa > 120: as sombras suaves (o celular, os cartões) não contam como conteúdo
        al = np.asarray(Image.open(os.path.join(MDIR, nome)).convert('RGBA'))[..., 3] > 120
        ys, xs = np.nonzero(al)
        cx.append((xs.min() / ESC, ys.min() / ESC, (xs.max() + 1) / ESC, (ys.max() + 1) / ESC, al) if len(xs) > 30 else None)
    cortado, apertado, botoes = [], [], []
    for i, c in enumerate(cx):
        if not c:
            continue
        viz = [cx[j] for j in (i - 1, i + 1) if 0 <= j < len(cx)]
        movendo = any(vv is None or max(abs(a_ - b_) for a_, b_ in zip(c[:4], vv[:4])) > 8 for vv in viz)
        x0, y0, x1, y1, al = c
        if not movendo:
            borda = min(x0, 1080 - x1, 1920 - y1)
            if borda <= 2:
                cortado.append(tq(i))
            elif borda < 30:
                apertado.append(tq(i))
        zona = al[int(1060 * ESC):int(1560 * ESC), int(940 * ESC):]
        if zona.sum() > 20 and not movendo:
            botoes.append(tq(i))
    X0 = min(c[0] for c in cx if c); X1 = max(c[2] for c in cx if c); Y1 = max(c[3] for c in cx if c)
    info(f'o conteúdo ocupa no máximo x {X0:.0f}–{X1:.0f}, até y {Y1:.0f} (entrando e saindo incluídos)')
    ok(not cortado, 'nada parado cortado pela borda' + (f' (cortado em {faixas(cortado)})' if cortado else ''))
    ok(not apertado, 'parado, tudo a ≥ 30 px das bordas laterais e de baixo' + (f' (mais perto em {faixas(apertado)})' if apertado else ''))
    ok(not botoes, 'nada parado na coluna de botões do Instagram (x ≥ 940, y 1060–1560)' + (f' (em {faixas(botoes)})' if botoes else ''))

# ---------------------------------------------------------------- capa
sec('CAPA (3:4, padrão da grade)')
c34 = os.path.join(OUT, 'capa-3x4.png')
cs = os.path.join(REV, 'capa-sem-fundo.png')
if os.path.exists(c34):
    im = Image.open(c34)
    ok(im.size == (1080, 1440), f'capa-3x4.png {im.size[0]}×{im.size[1]} (o recorte da grade, y 240–1680 da capa 9:16)')
    if os.path.exists(cs):
        al = np.asarray(Image.open(cs).convert('RGBA'))[240:1680, :, 3] > 40
        ys, xs = np.nonzero(al)
        ok(xs.min() >= 135 and xs.max() <= 945 and ys.min() >= 10 and ys.max() <= 1430,
           f'todo o conteúdo da capa em x {xs.min()}–{xs.max()} (regra x 135–945: vale na grade e na aba Reels), y {ys.min()}–{ys.max()} do 3:4')
    else:
        ok(False, 'capa sem fundo não encontrada (para medir o conteúdo)')
else:
    ok(False, 'capa-3x4.png não encontrada')

sec(f'RESULTADO: {"aprovado" if not fails else "ajustar"}')
if fails:
    report.append('  ' + '\n  '.join(fails))
cab = [f'REVISÃO TÉCNICA · Reel "O que ocês querem encontrar no UaiPertim?" · {os.path.relpath(VIDEO, REPO)}', f'{DUR:.2f} s · {int(round(DUR * FPS))} quadros a {FPS} fps']
open(os.path.join(REV, 'relatorio-tecnico.txt'), 'w').write('\n'.join(cab + report) + '\n')
print('\n'.join(cab + report))
