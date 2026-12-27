# Mito ou verdade? · EP.02

**Estado: visual e capa para aprovação (sem voz).** Duração estimada: 43 s (tempos estimados pelo tamanho do texto, não pela voz).

O EP.01 foi feito fora deste repositório; os elementos da série foram recriados em código a partir do vídeo dele.

- `src/mito-ou-verdade/Serie.tsx`: as peças (selo do episódio, contador, balão, carimbo, marca, suspense, impacto).
- `src/mito-ou-verdade/MitoOuVerdade.tsx`: o motor (`montaEpisodio`): gancho, rodadas, contador, fecho, legenda e Pertim.
- `src/mito-ou-verdade/Artes02.tsx`: as 4 ilustrações das respostas deste episódio.
- `scripts/mito-ou-verdade/`: `preparar.py`, `render.mjs`, `simula_grade.py`, `layout.json`, todos com o id do episódio.
- `roteiro.json`: os textos, os vereditos, as falas e as palavras que disparam cada animação (`eventos`).

```bash
python3 scripts/mito-ou-verdade/preparar.py mito-ou-verdade-02 --previa
node scripts/mito-ou-verdade/render.mjs mito-ou-verdade-02 cenas
node scripts/mito-ou-verdade/render.mjs mito-ou-verdade-02 previa 1
node scripts/mito-ou-verdade/render.mjs mito-ou-verdade-02 capa
```

**Para o EP.03:** copie esta pasta como `reels/mito-ou-verdade-03` e troque os textos do `roteiro.json`; crie `Artes03.tsx` com as ilustrações
novas; registre a composição `MitoOuVerdade03` em `src/Root.tsx` e a capa em `src/covers/capasReels.ts`.

**Na etapa da voz:** um áudio por fala, com o nome do campo `arquivo` (`cap-00`, `cap-01a`, `cap-01b`… `cap-05`). O carimbo bate no corte entre
as falas "a" e "b", sempre numa batida da trilha (120 BPM), e deixa cerca de 1 s de suspense. Faltam os efeitos sonoros e o `qa.py`.
