# Reel "O que ocês querem encontrar no UaiPertim?" (Instagram @uaipertim · resposta aos Stories)

**Estado: vídeo final montado com a VOZ GERADA À MÃO** (site do ElevenLabs, `voz-manual/cap-00.mp3 … cap-05.mp3`: Victor
Pinho, Eleven v4, estabilidade 0,50, semelhança 0,75, MP3 44,1 kHz 128 kbps), porque a API do ElevenLabs está bloqueada nesta
conta. **Pendente:** as duas perguntas (cap-00 e cap-05) não sobem no fim e precisam ser geradas de novo (ver "Voz").

Devolve as **sugestões do público** nos Stories "O Glória pertim" (hamburgueria, pizzaria, farmácia) para continuar a conversa e
puxar nomes de comércios. **Regra:** as categorias são sugestões, nunca lojas participantes: sem telas do app, loja, cardápio,
preço, nome de loja (nem fictícia), "disponível" ou "já tem". Cada categoria é só uma ilustração com o balão "Sugestão de vocês".

- Formato 9:16, 1080×1920, 30 fps, **24,00 s** (720 quadros). Composição Remotion: `src/o-que-voces-querem/OQueVocesQuerem.tsx`.
- Roteiro: `roteiro.json` (6 cenas na grade de batidas, 120 BPM; trilha animada no nível padrão, sem `trilha_db`).
- Trilha animada no nível padrão (sem `trilha_db`): −13,1 dB da voz (no "Olha ele por dentro!", −12,9 dB); −14,1 LUFS, pico −1,6 dBTP.

## Voz (manual) e o tempo de cada palavra

Sem API, não há alinhamento por caractere: `scripts/alinha_voz_manual.py` faz um **alinhamento forçado local** (a rede desta
nuvem não alcança os modelos do whisper/vosk): o texto é sintetizado palavra por palavra pelo eSpeak NG (pt-br), com pausa depois
da pontuação, e os MFCC da síntese e do áudio são casados por DTW. Conferência: todas as pausas de pontuação caem em silêncio no
áudio real (−52 a −71 dB). Cada fala vira a tomada `W-manual` (`tomadas/cap-NN/`) e é usada com `tomadas.py --usar W`.

`tomadas.py --medir` nas duas perguntas (nenhuma passou: **refazer as duas**):

| fala | texto | resultado |
|---|---|---|
| cap-00 | "O que ocês querem encontrar no UaiPertim?" | o F0 **cai** no fim: "no" 151 Hz → pico em "pertím" 145 Hz (−0,7 st; mínimo +8 st); a última vogal −0,9 st (o "tím" cai até ~86 Hz). "pertím": F2 2598 → 2306 Hz (cai 292 Hz, limite 300): soa mais "in" que "im" |
| cap-05 | "E você, qual comércio do Glória gostaria de ver por aqui? …" | o pico fica em "qual" (329 Hz, +12,9 st sobre o resto, o padrão de wh-question); "aqui" **não sobe**: 137 Hz em "por" → 137 Hz no pico de "aqui" (0,0 st), e cai até ~106 Hz |

Ao gerar de novo no site: a pergunta tem de terminar **para cima** (na abertura, subir em "per-TÍM", fechando em "im"; no fecho,
subir em "a-QUI"). Substitua o arquivo em `voz-manual/` e rode de novo a partir de `alinha_voz_manual.py` (abaixo).

| # | cena | voz | o que acontece |
|---|---|---|---|
| 1 | abertura | "O que ocês querem encontrar no UaiPertim?" | a pergunta com 👀; o Pertim segura o celular com a caixinha dos Stories ("Conta pra gente 👇"); as respostas (🍔 hamburgueria, 🍕 pizzaria, 💊 farmácia) chovem |
| 2 | ponte | "Perguntamos nos Stories, e ocês responderam!" | "Apareceu nos Stories" e o selo "Vocês pediram:"; as respostas se juntam numa pilha; o Pertim aponta |
| 3 | hamburgueria | "Teve quem pediu hamburgueria, daquelas de encher a boca!" | balão "Sugestão de vocês", "Hamburgueria 🍔", o hambúrguer gigante; em "encher", o Pertim de boca aberta |
| 4 | pizzaria | "Pizzaria, com o queijo esticando…" | balão "Sugestão de vocês", "Pizzaria 🍕"; a fatia sai da pizza e o queijo estica |
| 5 | farmácia | "E farmácia também, pra quando a gente precisar." | balão "Sugestão de vocês", "Farmácia 💊"; a cruz verde pulsando e a sacolinha |
| 6 | fecho | "E você, qual comércio do Glória gostaria de ver por aqui? Conta nos comentários!" | a pergunta, "Sugestões de vocês" com os 3 ícones e o 4º espaço tracejado com "?" pulsando; a logo (parada nos 3 s finais), @uaipertim, "Em breve em São João Batista do Glória" e "Conta nos comentários 👇"; o Pertim acena |

## Capa

`CapaReel-o-que-voces-querem` (`src/covers/capasReels.ts`, ilustração `pediram`): selo "VOCÊS PEDIRAM", os 3 ícones em
cartões (hambúrguer, pizza, cruz de farmácia), título "O que ocês querem / no *UaiPertim*?"; `margem: 135` e `tamanhoMax: 76` (o título em 76 px: o conteúdo da capa fica em x 150–929).

## Como refazer (com a voz manual)

```bash
python3 scripts/alinha_voz_manual.py o-que-voces-querem                            # voz-manual/*.mp3 → tomadas W (alinhamento local)
python3 scripts/tomadas.py o-que-voces-querem 0 --medir                            # a pergunta da abertura
python3 scripts/tomadas.py o-que-voces-querem 5 --medir                            # a pergunta do fecho
for c in 0 1 2 3 4 5; do python3 scripts/tomadas.py o-que-voces-querem $c --usar W; done
python3 reels/explica-so/scripts/linha.py o-que-voces-querem
python3 reels/o-que-voces-querem/scripts/preparar.py
python3 reels/explica-so/scripts/audio.py o-que-voces-querem
node reels/o-que-voces-querem/scripts/render.mjs                                   # output/uaipertim-o-que-voces-querem.mp4
node reels/o-que-voces-querem/scripts/render.mjs capa
node reels/o-que-voces-querem/scripts/render.mjs mascara
python3 reels/o-que-voces-querem/scripts/qa.py                                     # output/revisao/relatorio-tecnico.txt
```

A chave do ElevenLabs nunca fica no repositório: o proxy da rede a injeta no cabeçalho `xi-api-key`.
