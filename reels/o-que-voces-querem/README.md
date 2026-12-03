# Reel "O que ocês querem encontrar no UaiPertim?" (Instagram @uaipertim · resposta aos Stories)

**Estado: PRÉVIA, sem narração.** A voz não foi gerada: a chave do ElevenLabs do ambiente estava com pagamento pendente
(HTTP 401 `payment_issue`) e a chave salva depois é de uma conta gratuita, que não pode usar a voz de biblioteca Victor Pinho
(HTTP 402). Os dados em `dados/` e a linha do tempo são os ESTIMADOS (`--previa`); quando a voz sair, os tempos são
recalculados pela voz (ver "Como refazer").

Devolve as **sugestões do público** nos Stories "O Glória pertim" (hamburgueria, pizzaria, farmácia) para continuar a conversa e
puxar nomes de comércios. **Regra:** as categorias são sugestões, nunca lojas participantes: sem telas do app, loja, cardápio,
preço, nome de loja (nem fictícia), "disponível" ou "já tem". Cada categoria é só uma ilustração com o balão "Sugestão de vocês".

- Formato 9:16, 1080×1920, 30 fps, ~25 s (prévia: 25,00 s). Composição Remotion: `src/o-que-voces-querem/OQueVocesQuerem.tsx`.
- Roteiro: `roteiro.json` (6 cenas na grade de batidas, 120 BPM; trilha animada no nível padrão, sem `trilha_db`).
- Voz prevista: Victor Pinho (`LuQ9eaWO9yCQrR73VQFa`), perfil `narracao` (eleven_v4, estabilidade 0,5 · semelhança 0,75).
  "UaiPertim" vai como "Uai pertím"; "ocês" como se fala. As perguntas das cenas 1 e 6 (`"pergunta": true`) passam por
  `scripts/tomadas.py` (o F0 tem de subir no fim).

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
cartões (hambúrguer, pizza, cruz de farmácia), título "O que ocês querem / no *UaiPertim*?"; `margem: 135`.

## Como refazer (com uma chave paga do ElevenLabs no ambiente)

```bash
python3 reels/explica-so/scripts/voz.py o-que-voces-querem                         # a voz (usa a API)
python3 scripts/tomadas.py o-que-voces-querem 0 --seeds 42,1042,2042,3042          # tomadas da pergunta da abertura
python3 scripts/tomadas.py o-que-voces-querem 5 --seeds 42,1042,2042,3042          # tomadas da pergunta do fecho
python3 scripts/tomadas.py o-que-voces-querem 0 --usar <L>                         # e 5 --usar <L>
python3 reels/explica-so/scripts/linha.py o-que-voces-querem
python3 reels/o-que-voces-querem/scripts/preparar.py
python3 reels/explica-so/scripts/audio.py o-que-voces-querem
node reels/o-que-voces-querem/scripts/render.mjs                                   # output/uaipertim-o-que-voces-querem.mp4
node reels/o-que-voces-querem/scripts/render.mjs capa
```

A chave do ElevenLabs nunca fica no repositório: o proxy da rede a injeta no cabeçalho `xi-api-key`.
