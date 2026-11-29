# Reel "Faltou um trem em casa?" (Instagram @uaipertim · REEL DE TESTE)

A recriação do Explica, Sô! #01 (`reels/explica-so/` · `explica-so-01`, 22/10, 38,6 s, sem trilha) no padrão de "Cadê meu pedido?"
e "Seu primeiro pedido". O original fica como está, só como referência. Vai ao ar como **Reel de teste** (teste de engajamento:
só para não seguidores).

- Formato 9:16, 1080×1920 a **30 fps**, com **31,00 s** (930 quadros).
- Composição Remotion: `src/faltou-um-trem/FaltouUmTrem.tsx` (`FaltouUmTrem`), no molde do "Seu primeiro pedido".
- Roteiro: `roteiro.json`; posições: `layout.json`.

## O que ficou do original

O gancho "Faltou um trem em casa?" e o causo (café passadim, mesa posta… e cadê o queijo? sair de casa agora? que preguiça…) e
a virada (o Glória tem: abre o app, escolhe a padaria, põe o queijo e o pão na sacola, chega). Mais curto e mais rápido: a
pergunta inteira em 1,3 s.

## O fluxo do app (conferido no repositório `uaipertim/uaipertim`, só leitura, HEAD b537229)

1. Início (`Main.png`, rolando até "Perto de você"). A linha "Mineirinho · Padaria" é repintada como "Padaria do Glória ·
   Padaria" (só o nome e a linha de baixo).
2. Loja (recriada no estilo de `StoreView`: o cabeçalho, "Entrega / Retirada", as abas, os produtos com "+").
3. Produto (recriado no estilo de `ProductSheet.tsx`: foto, nome, descrição, preço, "Alguma observação?", a quantidade e
   "Adicionar · total"). No app, tocar no produto abre essa tela; é nela que se põe na sacola.
4. A barra "Ver sacola" com a quantidade e o total (`StoreView.tsx` / `MobileFixedCartBar.tsx`).
5. Sacola (no estilo de `BagDrawer.tsx`), com "Continuar".
6. Finalizar pedido (no estilo de `CheckoutSheet.tsx`): "Entrega" ou "Retirar na loja", "Entregar em", "Como você quer
   pagar?" (Pix, Cartão de crédito, Pagar na entrega: sempre as três) e "Fazer pedido e pagar".
7. O primeiro status, com os textos de `trackingView.ts`: "Pago pelo app · Pagamento confirmado! · Padaria do Glória já recebeu
   seu pedido e vai confirmar em instantes."; "Pedido recebido" aceso.

O app chama de **sacola**. O cliente escolhe só entre entrega e retirada. Sem prazo de entrega nas telas desenhadas e na fala.
Loja, produtos e valores fictícios (queijo minas frescal R$ 24,90 + pão de sal R$ 5,40 = R$ 30,30), com a nota fixa
**"Lojas e valores ilustrativos"** enquanto as telas aparecem. As telas usam a Plus Jakarta Sans (a fonte das telas do app;
`public/fonts/plus-jakarta-sans-*`, licença OFL em `plus-jakarta-sans-LICENSE.txt`).

## Roteiro e cenas (todo corte numa batida)

Trilha animada do app, 120 BPM, no modo **grade** do `linha.py`, **no nível padrão** (sem `trilha_db`: −12,9 dB da voz, igual ao
"Olha ele por dentro!").

| # | cena | tempo | voz | o que acontece |
|---|---|---|---|---|
| 1 | gancho | 0,0–2,0 s | "Faltou um trem em casa?" | já no quadro 0: "Faltou um *trem* em casa?" no alto e o Pertim (curioso) na mesa do café de toalha xadrez; em "casa", o "?" pula |
| 2 | causo | 2,0–9,5 s | "Café passadim, mesa posta… e cadê o queijo? Sair de casa agora? Uai, que preguiça…" | o vapor do café; em "queijo", o Pertim se assusta, a tábua vazia ganha o contorno tracejado e o balão do queijo com "?"; em "Sair", o balão da porta; em "preguiça", ele se larga (pensativo) e sobem os "z" |
| 3 | virada | 9,5–12,0 s | "Mas abre o UaiPertim, que o Glória tem!" | a mesa sai, o celular sobe com o Início e rola até "Perto de você"; em "tem", a Padaria do Glória acende |
| 4 | sacola | 12,0–16,5 s | "Escolhe a padaria, põe o queijo na sacola… e o pão de sal também." | toque na padaria → Loja; toque no queijo → Produto → "Adicionar" → "Ver sacola" (1, +1); toque no pão de sal → Produto → "Adicionar" → "Ver sacola" (2) |
| 5 | pedido | 16,5–22,0 s | "Entrega ou retirada, cê escolhe. Aí é só fazer o pedido!" | "Ver sacola" → Sacola → "Continuar" → Finalizar pedido; "Entrega" e "Retirar na loja" acendem na sua palavra; toque em "Fazer pedido e pagar"; o cartão "Pedido recebido" |
| 6 | chegou | 22,0–26,5 s | "Pronto, chegou! Agora sim: café completo." | a mesa volta; a sacola de papel do UaiPertim cai na mesa e o queijo e os pães vão para a tábua e a cesta; o Pertim comemora; o selo "Café completo!" |
| 7 | fecho | 26,5–31,0 s | "Tudo pertim de você. Segue a gente pra saber do lançamento!" | a logo redonda (parada nos 3,85 s finais), @uaipertim, "Tudo pertim de você." e a pílula "Segue a gente pra saber do lançamento"; o Pertim acena e pisca |

## Voz

- **Voz:** Victor Pinho (`LuQ9eaWO9yCQrR73VQFa`), perfil `narracao` (eleven_v4, estabilidade 0,5 · semelhança 0,75), as
  mesmas do "Seu primeiro pedido". Cada fala é uma geração inteira (seed 42).
- **Pronúncia:** "UaiPertim" vai como "Uai pertím", "pertim" como "pertím", "WhatsApp" como "Uátsap" (`pronuncia` no roteiro).
  Na tela, a grafia oficial.
- **Fala 1, a pergunta** (`"pergunta": true`, de sim/não): "Faltou um trem em casa?". O F0 tem de subir ≥ +8 st de "em" até a
  tônica de "casa". As 4 tomadas sobem; ficou a **A** (seed 42): sobe +14,7 st e é a que termina mais alto.

| tomada | seed | "em" → pico | subida | fim de "casa" |
|---|---|---|---|---|
| **A (usada)** | 42 | 111 → 258 Hz | **+14,7 st** | **215 Hz** |
| B | 1042 | 118 → 261 Hz | +13,7 st | 78 Hz |
| C | 2042 | 108 → 249 Hz | +14,5 st | 129 Hz |
| D | 3042 | 122 → 353 Hz | +18,3 st | 108 Hz |

## Capa

`CapaReel-faltou-um-trem` (`src/covers/capasReels.ts`), no padrão da grade: selo "CAUSO MINEIRO", fundo pêssego com raios, a
mesa do café com a xícara fumegando, o prato e o lugar do queijo vazio com o "?"; título "Faltou um / *trem* em casa?" com "trem"
em coral no marcador amarelo; `margem: 135` (conteúdo em x 144–938).

## Como refazer

```bash
python3 reels/explica-so/scripts/voz.py faltou-um-trem                               # a voz (usa a API)
python3 scripts/tomadas.py faltou-um-trem 0 --seeds 42,1042,2042,3042                # tomadas da pergunta
python3 scripts/tomadas.py faltou-um-trem 0 --usar A
python3 reels/explica-so/scripts/linha.py faltou-um-trem                             # as cenas na grade de batidas
python3 reels/faltou-um-trem/scripts/preparar.py                                     # dados/ (cena, visemas, legenda) + cues.json
python3 reels/explica-so/scripts/audio.py faltou-um-trem                             # mix.wav (trilha no nível padrão)
node reels/faltou-um-trem/scripts/render.mjs                                         # output/uaipertim-faltou-um-trem.mp4
node reels/faltou-um-trem/scripts/render.mjs capa                                    # output/capa.png + capa-3x4.png
node reels/faltou-um-trem/scripts/render.mjs mascara                                 # máscaras do QA (fora do git)
python3 reels/faltou-um-trem/scripts/qa.py                                           # output/revisao/relatorio-tecnico.txt
```

A chave do ElevenLabs nunca fica no repositório: o proxy da rede a injeta no cabeçalho `xi-api-key`.

## Saída (`output/`)

- `uaipertim-faltou-um-trem.mp4`: o Reel (H.264 yuv420p, 1080×1920, 30 fps, 31,00 s, AAC 48 kHz estéreo, −14 LUFS).
- `capa.png` (9:16) e `capa-3x4.png` (o recorte da grade, y 240–1680).
- `legenda.txt`: a nota "Postar como Reel de teste (só para não seguidores)", a legenda do post e a sugestão de comentário fixado.
- `revisao/relatorio-tecnico.txt` e `revisao/f0-cena-1.png`.
