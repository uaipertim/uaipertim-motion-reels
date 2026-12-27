"""A legenda pop (a da Coisa de mineiro #03), tirada do preparar.py do Reel "Que tipo de cliente ocê é?" para a série "Mito ou verdade?"."""
import os
import re
import unicodedata

import fala

COMPOSTOS = [['pao', 'de', 'queijo'], ['pedir', 'de', 'novo'], ['tudo', 'de', 'novo']]
r3 = lambda x: round(x, 3)


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))


def legenda_pop(CAPS, ROT, LP, REPO):
    """a legenda nova (Coisa de mineiro #03): blocos de 2 a 4 palavras, nunca atravessando a troca de cena; cada palavra com
    o tempo em que é falada ("ate": até quando fica destacada); as palavras-chave marcadas; até 2 linhas na largura da faixa"""
    from PIL import ImageFont
    fontes = {sz: ImageFont.truetype(os.path.join(REPO, 'public', 'fonts', 'poppins-latin-800-normal.woff2'), sz) for sz in (LP['size'], LP['size2'])}

    def larg(ws, sz=LP['size']):
        # cada palavra ocupa a largura que tem destacada (12% maior) + 0,24 em de cada lado (o espaço nunca some)
        return sum(fontes[sz].getlength(w['w']) * 1.12 + sz * 0.48 for w in ws)
    out = []
    for c in CAPS:
        rc = ROT['capitulos'][c['n']]
        ws = [dict(w) for w in c['palavras']]
        # as palavras-chave (um nome composto, "pão de queijo", marca as 3 palavras)
        for ch in rc.get('chaves', []):
            alvo = [norm(x) for x in ch.split()]
            achou = False
            for i in range(len(ws) - len(alvo) + 1):
                if [norm(w['w']) for w in ws[i:i + len(alvo)]] == alvo:
                    for w in ws[i:i + len(alvo)]:
                        w['chave'] = True
                    achou = True
                    break
            assert achou, f'cena {c["n"] + 1}: a palavra-chave "{ch}" não está na fala'
        # os trechos: quebra depois da pontuação; trecho de 1 palavra junta com o vizinho; trecho grande vira pedaços de ≤ 4
        tr, cur = [], []
        for w in ws:
            cur.append(w)
            if re.search(r'[.?!…,;:]["”’)]*$', w['w']):
                tr.append(cur)
                cur = []
        if cur:
            tr.append(cur)
        i = 0
        while i < len(tr):
            if len(tr[i]) == 1 and len(tr) > 1 and not (i == 0 and tr[i][0]['w'][-1] in '?!'):   # "Mito!" e "Verdade!" ficam sozinhos
                j = i + 1 if i + 1 < len(tr) else i - 1
                a, b = sorted((i, j))
                tr[a:b + 1] = [tr[a] + tr[b]]
                i = 0
                continue
            i += 1
        blocos = []
        for p0 in tr:
            p, i = [], 0
            while i < len(p0):
                k = next((len(cp) for cp in COMPOSTOS if [norm(w['w']) for w in p0[i:i + len(cp)]] == cp), 1)
                p.append(p0[i:i + k])
                i += k
            n = len(p)
            partes = 1 if n <= 4 else -(-n // 4)
            tam = [n // partes + (1 if k < n % partes else 0) for k in range(partes)]
            # nenhum pedaço termina numa palavrinha de ligação ("de", "que", "um"…)
            if partes == 2 and norm(p[tam[0] - 1][-1]['w']) in fala.LIGA and tam[0] - 1 >= 2:
                tam = [tam[0] - 1, tam[1] + 1]
            if partes == 2 and norm(p[tam[0] - 1][-1]['w']) in fala.LIGA and tam[1] - 1 >= 2:
                tam = [tam[0] + 1, tam[1] - 1]
            if partes == 3:                     # 3 pedaços: nenhum termina em palavrinha de ligação ("e ficou de")
                for a_ in range(2):
                    if norm(p[sum(tam[:a_ + 1]) - 1][-1]['w']) in fala.LIGA and tam[a_ + 1] < 4 and tam[a_] > 2:
                        tam[a_] -= 1
                        tam[a_ + 1] += 1
            if max(tam) > 4:                    # a troca deixou um pedaço com 5: divide em 3 (sem terminar em palavrinha de ligação)
                partes = 3
                tam = [n // 3 + (1 if k < n % 3 else 0) for k in range(3)]
                for a in range(2):
                    if norm(p[sum(tam[:a + 1]) - 1][-1]['w']) in fala.LIGA and tam[a + 1] < 4:
                        tam[a] -= 1
                        tam[a + 1] += 1
            # um pedaço que não cabe em 2 linhas (palavras longas, ex.: "entregadores parceiros!"): procura outra divisão
            # (pedaços de 2 a 4, o mais equilibrado, sem terminar em palavrinha de ligação) em que todos caibam
            def cabe(ws_):
                if larg(ws_) <= LP['maxW']:
                    return True
                ns_ = [norm(w['w']) for w in ws_]
                dentro_ = {i0 + j for i0 in range(len(ws_)) for cp in COMPOSTOS if ns_[i0:i0 + len(cp)] == cp for j in range(1, len(cp))}
                return any(max(larg(ws_[:k], LP['size2']), larg(ws_[k:], LP['size2'])) <= LP['maxW'] for k in range(1, len(ws_)) if k not in dentro_)
            def pedacos(tam_):
                k0_, out_ = 0, []
                for t_ in tam_:
                    out_.append([w for u in p[k0_:k0_ + t_] for w in u])
                    k0_ += t_
                return out_
            if not all(cabe(b_) for b_ in pedacos(tam)):
                import itertools
                cands = [list(c_) for m in range(2, 5) for c_ in itertools.product(range(1, 5), repeat=m) if sum(c_) == n and (n < 2 or min(c_) >= 2 or n <= 3)]
                cands = [c_ for c_ in cands if all(cabe(b_) for b_ in pedacos(c_))]
                assert cands, f'cena {c["n"] + 1}: nenhuma divisão da legenda cabe'
                tam = min(cands, key=lambda c_: (len(c_), sum(1 for b_ in pedacos(c_)[:-1] if norm(b_[-1]['w']) in fala.LIGA), max(c_) - min(c_)))
            k0 = 0
            for t_ in tam:
                blocos.append([w for u in p[k0:k0 + t_] for w in u])
                k0 += t_
        for bi, b in enumerate(blocos):
            fim = blocos[bi + 1][0]['t0'] - 0.02 if bi + 1 < len(blocos) else min(b[-1]['t1'] + 0.45, c['t1'] - 0.08)
            if c['n'] == len(CAPS) - 1:
                fim = min(fim, c['voz_t1'] + 0.45)
            pal = [{'w': w['w'], 't0': r3(w['t0']), 'ate': r3(min(fim, b[j + 1]['t0'] if j + 1 < len(b) else w['t1'] + 0.12)), **({'chave': True} if w.get('chave') else {})}
                   for j, w in enumerate(b)]
            if larg(b) <= LP['maxW']:
                linhas, sz = [pal], LP['size']
            else:
                sz = LP['size2']
                ns = [norm(w['w']) for w in b]
                dentro = {i0 + j for i0 in range(len(b)) for cp in COMPOSTOS if ns[i0:i0 + len(cp)] == cp for j in range(1, len(cp))}
                ks = [k for k in range(1, len(b)) if k not in dentro]
                k = min(ks, key=lambda k: max(larg(b[:k], sz), larg(b[k:], sz)) + (200 if ns[k - 1] in fala.LIGA else 0))
                linhas = [pal[:k], pal[k:]]
                assert all(larg([{'w': p_['w']} for p_ in l], sz) <= LP['maxW'] for l in linhas), f'cena {c["n"] + 1}: um bloco da legenda não cabe em 2 linhas'
            out.append({'cena': c['n'], 't0': r3(max(c['t0'], b[0]['t0'] - 0.06)), 't1': r3(fim), 'size': sz, 'linhas': linhas})
    return out
