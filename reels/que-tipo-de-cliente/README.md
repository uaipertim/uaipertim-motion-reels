# Reel "Que tipo de cliente ocê é?" (Instagram @uaipertim)

**Estado: vídeo final (44,5 s).** Visual e capa aprovados em 27/12. A voz (Victor Pinho) foi gerada à mão no site do ElevenLabs:
`voz-manual/cap-00…06.mp3`, um áudio por cena, usados inteiros (sem corte, emenda nem aceleração).

O público se reconhece em 5 cartas colecionáveis. Cada carta vira em 3D e mostra um tipo de cliente, a mania dele e o superpoder que
o UaiPertim dá. 1080×1920, 30 fps. Composição: `src/que-tipo-de-cliente/QueTipoDeCliente.tsx`; as cartas (frente, verso, virada,
desenhos), que a capa também usa: `src/que-tipo-de-cliente/Cartas.tsx`.

| # | cena | carta | na ilustração | entra / sai | o Pertim |
|---|---|---|---|---|---|
| 1 | gancho | as 5 viradas, em leque | selo "QUAL É A SUA CARTA?" e o título (completo no quadro 0) | — | curioso |
| 2 | O Ansioso | 01/05, coral | celular vibrando, "já saiu?"; os status acendem | cresce do leque e vira / voa para a esquerda | saltitando → aponta a carta |
| 3 | O Curioso | 02/05, verde | pratos, fotos e preços passando sob a lupa; selo "Lojas e valores ilustrativos" | vem da direita virando / tomba para trás | curioso → aponta, rindo |
| 4 | O Caçador de Pontos | 03/05, amarelo | pães de queijo viram cupom no ar | cai girando feito moeda / encolhe girando | comemora e pisca |
| 5 | O Apressado | 04/05, coral | lojinha, "Retirada no balcão", a sacolinha saindo | cruza voando, com volta e meia / dispara para a direita | corre SORRINDO |
| 6 | O Indeciso | 05/05, verde | relógio com meia hora marcada, "esse?", "ou esse?" | sobe, começa a virar, desiste e vira / encolhe para o leque | em dúvida, sorrindo; Pix, Cartão e Na entrega giram em volta |
| 7 | fecho | as 5 de frente, em leque, com os nomes | logo, @uaipertim, "Em breve no Glória", "Comenta e marca um amigo 👇" | — | acena e pisca |

Antes da hora, a faixa do superpoder mostra "? ? ?"; o texto aparece na palavra da fala. O Pertim nunca usa a expressão "apressado"
(careta e suor), e a boca fechada do M/B/P vira sorriso (o traço reto parecia sério).

**Capa:** `CapaReel-que-tipo-de-cliente` (ilustração `cartas`): um arquivo só, `output/capa.png` (9:16), sem logo nem @. Conteúdo em
x 148–934, y 324–1449 (regra: x 135–945, y 300–1500).

**Voz e tempos.** O Whisper local (modelo `turbo`) transcreveu os áudios sem ver o roteiro: os 7 dizem o texto palavra por palavra (ele
escreve "você" por "ocê" e "5" por "cinco"). Os tempos dele (`voz-manual/whisper.json`) viram as tomadas `W` com
`alinha_voz_manual.py --tempos`, encaixados nos silêncios do áudio.

**Som.** Trilha animada, 120 BPM, no nível padrão (sem `trilha_db`), com o acorde de fechamento no fim. Cada carta entra com um som diferente
(papel, deslize, moeda, vento com batida seca, subida com dúvida); as saídas são mudas; todo efeito fica abaixo da voz.

```bash
python3 scripts/alinha_voz_manual.py que-tipo-de-cliente --tempos reels/que-tipo-de-cliente/voz-manual/whisper.json
for c in 0 1 2 3 4 5 6; do python3 scripts/tomadas.py que-tipo-de-cliente $c --usar W; done
python3 reels/explica-so/scripts/linha.py que-tipo-de-cliente               # as cenas na grade de batidas
python3 reels/que-tipo-de-cliente/scripts/preparar.py                       # dados/ + cues.json
python3 reels/explica-so/scripts/audio.py que-tipo-de-cliente               # mix.wav
node reels/que-tipo-de-cliente/scripts/render.mjs                           # output/uaipertim-que-tipo-de-cliente.mp4
node reels/que-tipo-de-cliente/scripts/render.mjs cenas                     # output/cenas/cena-N-<tipo>.png
node reels/que-tipo-de-cliente/scripts/render.mjs capa                      # output/capa.png + revisao/capa-simulacao-da-grade.png
node reels/que-tipo-de-cliente/scripts/render.mjs mascara && python3 reels/que-tipo-de-cliente/scripts/qa.py
```
