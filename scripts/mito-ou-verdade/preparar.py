#!/usr/bin/env python3
"""
Série "Mito ou verdade?": os dados de um episódio a partir da voz (sem API).

    python3 scripts/mito-ou-verdade/preparar.py mito-ou-verdade-02 --previa   (tempos estimados, sem voz: só para o visual)
    python3 scripts/mito-ou-verdade/preparar.py mito-ou-verdade-02            (depois do linha.py, com a voz)

Escreve em reels/<id>/dados/: cena.json (cenas, rodadas e os eventos amarrados às palavras), visemas.json e legenda.json.
Uma rodada = 2 capítulos: a frase (a) e a resposta (b). O suspense começa quando a frase acaba; o carimbo bate no corte, na batida.
"""
import json
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(AQUI))
sys.path[:0] = [AQUI, os.path.join(REPO, 'scripts', 'personagem')]
EP = next(a for a in sys.argv[1:] if not a.startswith('--'))
PREVIA = '--previa' in sys.argv
import fala  # noqa: E402
from legenda_pop import legenda_pop, norm  # noqa: E402

REEL = os.path.join(REPO, 'reels', EP)
AUD = os.path.join(REPO, 'reels', 'explica-so', 'audio', EP)
if PREVIA:
    sys.argv = ['linha.py', EP, '--previa']
    sys.path.insert(0, os.path.join(REPO, 'reels', 'explica-so', 'scripts'))
    import linha  # noqa: E402
    linha.main()
    LN = json.load(open(os.path.join(AUD, 'previa', 'linha.json')))
    FALAS = linha.falas()
else:
    LN = json.load(open(os.path.join(AUD, 'linha.json')))
    FALAS = json.load(open(os.path.join(AUD, 'voz', 'falas.json')))['capitulos']
LAY = json.load(open(os.path.join(AQUI, 'layout.json')))
ROT = json.load(open(os.path.join(REEL, 'roteiro.json')))
FPS, DUR, CAPS = LAY['fps'], LN['duracao'], LN['capitulos']
NQ = int(round(DUR * FPS))
r3 = lambda x: round(x, 3)
SAIDA = os.path.join(REEL, 'dados')
os.makedirs(SAIDA, exist_ok=True)


def w0(c, alvo, d=0.03):
    for w in c['palavras']:
        if norm(w['w']) == norm(alvo):
            return r3(w['t0'] - d)
    raise SystemExit(f'cena {c["n"]}: a palavra "{alvo}" não está na fala')


N = len(ROT['episodio']['rodadas'])
assert [c['diagrama']['tipo'] for c in CAPS] == ['gancho'] + ['frase', 'resposta'] * N + ['fecho']
rodadas = []
for k in range(N):
    a, b = CAPS[1 + 2 * k], CAPS[2 + 2 * k]
    ab = r3(b['t0'] + 0.62)                                   # a resposta abre logo depois da pancada
    ev = {n: max(r3(ab + 0.2), w0(b, p)) for n, p in ROT['capitulos'][2 + 2 * k]['eventos'].items()}
    rodadas.append({'t0': a['t0'], 'suspense': r3(a['voz_t1'] + 0.05), 'bate': b['t0'], 'abre': ab, 'fim': b['t1'], 'pausa': r3(b['voz_t0'] - a['voz_t1']), 'eventos': ev})
g, f = CAPS[0], CAPS[-1]
lg = r3(f['t0'] + 0.3)
ev = {'gancho': {'mito': w0(g, 'Mito'), 'verdade': w0(g, 'verdade'), 'bordao': w0(g, 'Pensa')}, 'rodadas': rodadas,
      'fecho': {'logo': {'entra': lg, 'parada': r3(lg + ROT['logo_pronta'])}, 'embreve': r3(lg + 0.4), 'cta': r3(max(lg + 0.7, w0(f, 'quantas'))), 'pisca': r3(f['voz_t1'] + 0.15)}}
assert DUR - ev['fecho']['logo']['parada'] >= 3.0 - 1e-6, 'a logo não fica 3 s parada no fim'

bocas = fala.visemas(CAPS, FALAS, FPS, NQ)
json.dump({'fps': FPS, 'codigos': fala.CODIGOS, 'bocas': ''.join(bocas)}, open(os.path.join(SAIDA, 'visemas.json'), 'w'))
blocos = legenda_pop(CAPS, ROT, LAY['legenda_pop'], REPO)
json.dump({'estilo': LAY['legenda_pop'], 'blocos': blocos}, open(os.path.join(SAIDA, 'legenda.json'), 'w'), ensure_ascii=False, indent=1)
json.dump({'duracao': DUR, 'fps': FPS, 'quadros': NQ, 'previa': PREVIA,
           'cenas': [{'n': c['n'], 'tipo': c['diagrama']['tipo'], 't0': c['t0'], 't1': c['t1'], 'voz_t0': c['voz_t0'], 'voz_t1': c['voz_t1'], 'texto': ' '.join(w['w'] for w in c['palavras'])} for c in CAPS],
           'eventos': ev, 'piscadas': fala.piscadas(bocas, FPS, DUR, inicio=0.9), 'piscada_dur': 0.16}, open(os.path.join(SAIDA, 'cena.json'), 'w'), ensure_ascii=False, indent=1)
print(f'ok -> reels/{EP}/dados/ · {DUR:.2f} s, {NQ} quadros · suspense: ' + ', '.join(f'{r["pausa"]:.2f} s' for r in rodadas))
for b in blocos:
    print(f'  {b["t0"]:6.2f}–{b["t1"]:6.2f} [{b["size"]}] ' + ' / '.join(' '.join(p['w'] + ('*' if p.get('chave') else '') for p in l) for l in b['linhas']))
