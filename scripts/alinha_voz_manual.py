#!/usr/bin/env python3
"""
VOZ GERADA À MÃO (site do ElevenLabs) → as tomadas do pipeline, com o tempo de cada palavra por ALINHAMENTO FORÇADO LOCAL.

    python3 scripts/alinha_voz_manual.py <id> [--letra W]
    python3 scripts/alinha_voz_manual.py <id> --cap 0 --arquivo reels/<id>/voz-manual/tomadas/cap-00-a.mp3 --letra A   (uma tomada avulsa)

Lê reels/<id>/voz-manual/cap-NN.mp3 (um arquivo por capítulo do roteiro, o texto igual ao do roteiro) e grava cada um como
uma tomada em reels/<id>/tomadas/cap-NN/<L>-manual.{wav,mp3,json}, no mesmo formato das tomadas da API (o .json com o
alinhamento por caractere do texto enviado, já com a pronúncia do roteiro). Depois:

    python3 scripts/alinha_voz_manual.py <id> --tempos reels/<id>/voz-manual/whisper.json       (os tempos do Whisper, mais certos)
    python3 scripts/tomadas.py <id> <cap> --medir         (a medição: a pergunta, os "pertím"…)
    python3 scripts/tomadas.py <id> <cap> --usar W        (a tomada vira a fala do capítulo)

Sem API e sem modelo baixado (a rede desta nuvem não alcança os modelos do whisper/vosk): o alinhamento é o do aeneas,
feito aqui — o texto é sintetizado palavra por palavra pelo eSpeak NG (pt-br), com uma pausa depois de cada pontuação; os
MFCC da síntese e do áudio real (só o trecho com voz) são casados por DTW, e o começo/fim de cada palavra sintetizada é
levado para o tempo do áudio real pelo caminho do DTW. Cada letra de uma palavra recebe uma fatia igual do tempo dela.
A conferência (alinhamento.conferencia no .json): toda palavra com ≥ 70 ms, em ordem, e as pausas da pontuação caindo em
trecho de pouca energia no áudio real.
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import numpy as np
import librosa
from scipy.io import wavfile

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EP = sys.argv[1]
LETRA = sys.argv[sys.argv.index('--letra') + 1] if '--letra' in sys.argv else 'W'
# uma tomada avulsa: --arquivo <mp3> --cap N (com --letra A/B/…): grava só tomadas/cap-NN/<L>-manual.*
ARQ = sys.argv[sys.argv.index('--arquivo') + 1] if '--arquivo' in sys.argv else None
# --tempos <json>: os tempos do Whisper local ({"0": [[palavra, t0, t1], …]}) no lugar do DTW, encaixados nos silêncios do áudio
TEMPOS = json.load(open(sys.argv[sys.argv.index('--tempos') + 1])) if '--tempos' in sys.argv else None
SO_CAP = int(sys.argv[sys.argv.index('--cap') + 1]) if '--cap' in sys.argv else None
sys.argv = ['voz.py', EP]
sys.path.insert(0, os.path.join(REPO, 'reels', 'explica-so', 'scripts'))
import voz  # noqa: E402

SR = voz.SR
HOP = 0.010
FALA_ESPEAK = {'Stories': 'Stóris', 'ocês': 'ocês'}


def decodifica(mp3):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.int16)
    return x


def espeak(palavra, tmp):
    f = os.path.join(tmp, 'w.wav')
    subprocess.run(['espeak-ng', '-v', 'pt-br', '-s', '165', '-w', f, FALA_ESPEAK.get(palavra, palavra)], check=True)
    y, sr = librosa.load(f, sr=SR)
    y, _ = librosa.effects.trim(y, top_db=35)
    return y


def mfcc(y):
    m = librosa.feature.mfcc(y=y, sr=SR, n_mfcc=13, hop_length=int(HOP * SR), n_fft=1024)[1:]
    return (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-8)


def alinha(texto_api, x):
    """[(palavra, t0, t1)] no tempo do áudio real"""
    y = x.astype(np.float32) / 32768
    # o trecho com voz (o mesmo limiar do fim de fala do tomadas.py: −35 dB do pico do envelope de 10 ms)
    env = np.sqrt(np.convolve(y ** 2, np.ones(int(0.01 * SR)) / int(0.01 * SR), 'same'))
    on = np.nonzero(env > env.max() * 10 ** (-35 / 20))[0]
    a, b = on[0] / SR, on[-1] / SR
    pal = [m for m in re.finditer(r'\S+', texto_api)]
    with tempfile.TemporaryDirectory() as tmp:
        partes, marcos, t = [], [], 0.0
        for m in pal:
            w = m.group(0)
            limpo = re.sub(r'[^\wÀ-ÿ]', '', w)
            s = espeak(limpo, tmp)
            marcos.append((t, t + len(s) / SR))
            partes.append(s)
            t += len(s) / SR
            if re.search(r'[,.!?…:;]$', w):                  # a pausa da pontuação
                partes.append(np.zeros(int(0.22 * SR), np.float32))
                t += 0.22
    sint = np.concatenate(partes)
    real = y[int(a * SR):int(b * SR) + 1]
    Ms, Mr = mfcc(sint), mfcc(real)
    D, wp = librosa.sequence.dtw(X=Ms, Y=Mr, metric='euclidean')
    wp = wp[::-1]
    mapa = {}
    for i, j in wp:
        mapa.setdefault(i, []).append(j)
    def leva(ts):
        i = min(Ms.shape[1] - 1, int(round(ts / HOP)))
        while i not in mapa and i > 0:
            i -= 1
        return a + float(np.median(mapa[i])) * HOP
    out = []
    for m, (s0, s1) in zip(pal, marcos):
        out.append([m.group(0), leva(s0), leva(s1)])
    out[0][1] = a
    out[-1][2] = b
    for k in range(1, len(out)):                             # em ordem e sem sobreposição
        out[k][1] = max(out[k][1], out[k - 1][1] + 0.01)
        out[k - 1][2] = min(max(out[k - 1][2], out[k - 1][1] + 0.05), out[k][1])
    return out, (a, b), env


def pelo_whisper(texto_api, x, tw):
    """[(palavra, t0, t1)] com os tempos do Whisper. Ele escreve do jeito dele ("você" por "ocê", "5" por "cinco"): vale a ORDEM das
    palavras; "o C" (ocê) junta em uma. Onde há silêncio (≥ 0,20 s abaixo: menos que isso é a oclusão de um "t" ou "c" de −38 dB) entre duas palavras, uma termina onde ele
    começa e a outra começa onde ele acaba (o Whisper costuma esticar a palavra por cima da pausa)."""
    y = x.astype(np.float32) / 32768
    env = np.sqrt(np.convolve(y ** 2, np.ones(int(0.01 * SR)) / int(0.01 * SR), 'same'))
    on = env > env.max() * 10 ** (-38 / 20)
    ix = np.nonzero(on)[0]
    a, b = ix[0] / SR, ix[-1] / SR
    tw = [list(w) for w in tw]
    i = 0
    while i < len(tw) - 1:
        if tw[i][0].lower() == 'o' and tw[i + 1][0] == 'C':
            tw[i] = ['ocê', tw[i][1], tw[i + 1][2]]
            del tw[i + 1]
        i += 1
    pal = re.findall(r'\S+', texto_api)
    assert len(pal) == len(tw), f'{len(pal)} palavras no roteiro × {len(tw)} no áudio: {pal} × {[w[0] for w in tw]}'
    ws = [[p, w[1], w[2]] for p, w in zip(pal, tw)]
    d = np.diff(np.concatenate([[1], on.astype(int), [1]]))
    sil = [(p / SR, q / SR) for p, q in zip(np.nonzero(d == -1)[0], np.nonzero(d == 1)[0]) if (q - p) / SR >= 0.2 and p / SR > a and q / SR < b]
    for p, q in sil:
        m = (p + q) / 2
        k = min(range(1, len(ws)), key=lambda k: abs(ws[k][1] - m) if ws[k - 1][1] < p and ws[k][2] > q else 9)
        ws[k - 1][2], ws[k][1] = p, q
    ws[0][1], ws[-1][2] = a, b
    for k in range(1, len(ws)):
        ws[k][1] = max(ws[k][1], ws[k - 1][1] + 0.05)
        ws[k - 1][2] = min(max(ws[k - 1][2], ws[k - 1][1] + 0.05), ws[k][1])
    return ws, (a, b), env


def caracteres(texto_api, ws):
    chars, t0s, t1s = list(texto_api), [0.0] * len(texto_api), [0.0] * len(texto_api)
    pos = [m for m in re.finditer(r'\S+', texto_api)]
    for m, (w, a, b) in zip(pos, ws):
        n = m.end() - m.start()
        for k in range(n):
            t0s[m.start() + k] = round(a + (b - a) * k / n, 3)
            t1s[m.start() + k] = round(a + (b - a) * (k + 1) / n, 3)
    for i, c in enumerate(chars):                             # os espaços: entre o fim de uma palavra e o começo da outra
        if c.isspace():
            t0s[i] = t1s[i - 1] if i else 0.0
            t1s[i] = next((t0s[j] for j in range(i + 1, len(chars)) if not chars[j].isspace()), t0s[i])
    return {'characters': chars, 'character_start_times_seconds': t0s, 'character_end_times_seconds': t1s}


caps = voz.SCRIPT['capitulos']
for n, c in enumerate(caps):
    if SO_CAP is not None and n != SO_CAP:
        continue
    key = f'{n:02d}'
    mp3 = os.path.abspath(ARQ) if ARQ else os.path.join(REPO, 'reels', EP, 'voz-manual', f'cap-{key}.mp3')
    texto = voz.texto_cap(c)
    api = voz.pron(c, texto)
    x = decodifica(mp3)
    ws, (a, b), env = pelo_whisper(api, x, TEMPOS[str(n)]) if TEMPOS else alinha(api, x)
    # a conferência: palavras com ≥ 70 ms e as pausas de pontuação em trecho de pouca energia
    curtas = [w for w, p, q in ws if q - p < 0.07]
    pausas = []
    for (w, p, q), (w2, p2, q2) in zip(ws, ws[1:]):
        if re.search(r'[,.!?…:;]$', w):
            seg = env[int(q * SR):int(max(p2, q + 0.03) * SR)]
            pausas.append(round(float(20 * np.log10((seg.min() if len(seg) else env[int(q * SR)]) / env.max() + 1e-9)), 1))
    al = caracteres(api, ws)
    pasta = os.path.join(REPO, 'reels', EP, 'tomadas', f'cap-{key}')
    os.makedirs(pasta, exist_ok=True)
    base = os.path.join(pasta, f'{LETRA}-manual')
    wavfile.write(base + '.wav', SR, x)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-c', 'copy', base + '.mp3'], check=True)
    J = {'letra': LETRA, 'cap': n, 'texto': texto, 'texto_api': api, 'seed': 0, 'perfil': voz.PERFIL, 'modelo': voz.MODEL,
         'origem': f'gerada à mão no site do ElevenLabs (Victor Pinho, Eleven v4, MP3 44,1 kHz 128 kbps): {os.path.relpath(mp3, REPO)}',
         'contexto': None, 'formato': 'mp3_44100_128 (site)', 'sha1_audio': hashlib.sha1(x.tobytes()).hexdigest(), 'quando': time.strftime('%Y-%m-%d %H:%M'),
         'alinhamento': {**al, 'metodo': 'Whisper local (turbo), encaixado nos silêncios (scripts/alinha_voz_manual.py --tempos)' if TEMPOS else 'forçado local: eSpeak NG pt-br + DTW de MFCC (scripts/alinha_voz_manual.py)',
                         'conferencia': {'palavras_curtas': curtas, 'pausas_da_pontuacao_db': pausas, 'voz_s': [round(a, 3), round(b, 3)]}}}
    json.dump(J, open(base + '.json', 'w'), ensure_ascii=False)
    print(f'cap {key}: {len(x) / SR:.2f} s · voz {a:.2f}–{b:.2f} s · pausas {pausas} dB · curtas {curtas}')
    print('   ' + ' '.join(f'{w}@{p:.2f}-{q:.2f}' for w, p, q in ws))
