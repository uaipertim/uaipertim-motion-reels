import React from "react";
import { Composition, Still, staticFile } from "remotion";
import { fontsReady } from "./components/Fonts";
import { TL } from "./config/timeline";
import { TL2 } from "./v2/config/timeline";
import { TL3 } from "./v3/config/timeline";
import { TL4 } from "./v4/config/timeline";
import { CARDS, TLS } from "./story/config/timeline";
import { Video } from "./Video";
import { Video2 } from "./v2/Video2";
import { Video3 } from "./v3/Video3";
import { Video4 } from "./v4/Video4";
import { StoryCard, StoryPreview } from "./story/StoryConheca";
import { CoverCard } from "./components/Cover";
import { COVERS } from "./covers/covers";
import { DicionarioMineiro, DicionarioProps, Timing, measureLayout, nn } from "./dicionario/DicionarioMineiro";
import ep01 from "../episodios/dicionario/01-uai.json";
import { CarrosselFacim, CarrosselProps, SLIDE, measureSlide } from "./carrossel/CarrosselFacim";
import facim01 from "../carrosseis/facim/01-antes-que-voce-pergunte.json";
import { CorteCurto, CorteProps, measureCorte } from "./cortes/Corte";
import corteA from "../cortes/corte-A.json";
import { DestaqueCapa } from "./story/DestaqueCapa";
import { CapaDicionario, CapaDicionarioProps, measureCapaDicionario } from "./dicionario/CapaDicionario";
import dic01 from "../episodios/dicionario/01-uai.json";
import dic02 from "../episodios/dicionario/02-pertim.json";
import dic03 from "../episodios/dicionario/03-trem.json";
import dic04 from "../episodios/dicionario/04-facim.json";
import dic05 from "../episodios/dicionario/05-so.json";
import dic06 from "../episodios/dicionario/06-nossinhora.json";
import dic07 from "../episodios/dicionario/07-quitanda.json";

// Capas novas do Dicionário Mineiro (só PNG): a palavra é medida com as fontes carregadas.
const capaDicionarioMetadata = async ({ props }: { props: CapaDicionarioProps }) => {
  await fontsReady;
  return { props: { ...props, layout: measureCapaDicionario(props) } };
};
const CAPAS_DICIONARIO = [dic01, dic02, dic03, dic04, dic05, dic06, dic07] as unknown as CapaDicionarioProps[];
import { DESTAQUES, DESTAQUE_IDS, DestaqueCard, DestaqueNome } from "./story/destaques/Destaques";
import { CAPA_FACIM, CapaFacim, CapaFacimProps, measureCapaFacim } from "./carrossel/CapaFacim";
import { CapaReel, CapaReelProps, measureCapaReel } from "./covers/CapaReel";
import { CAPAS_REELS } from "./covers/capasReels";
import { PRAZER, PertimBocaTeste, PrazerPertim, PrazerPertimCapa } from "./prazer-pertim/PrazerPertim";
import { PEDIR, PedirNoUaiPertim } from "./pedir-no-uaipertim/PedirNoUaiPertim";
import { BATEU, BateuAFome, caveatReady } from "./bateu-a-fome/BateuAFome";
import { OLHA, OlhaElePorDentro } from "./olha-ele-por-dentro/OlhaElePorDentro";
import { CapaCoisaDeMineiro, CoisaDeMineiro, CoisaDeMineiroProps, carregaEpisodio, medeCapaCoisaDeMineiro } from "./coisa-de-mineiro/CoisaDeMineiro";
import { COMO_CHEGA, ComoChega, ComoChegaProps, duracaoComoChega, medeComoChega } from "./carrossel-animado/ComoChega";
import comoChega02 from "../carrosseis/animados/02-como-chega-o-seu-pedido.json";
import seuComercio03 from "../carrosseis/animados/03-seu-comercio-no-uaipertim.json";
import oQueMuda04 from "../carrosseis/animados/04-o-que-muda-no-gloria.json";
import { O_QUE_MUDA, OQueMuda, OQueMudaProps, duracaoOQueMuda, medeOQueMuda } from "./carrossel-animado/OQueMuda";
import { SEU_COMERCIO, SeuComercio, SeuComercioProps, duracaoSeuComercio, medeSeuComercio } from "./carrossel-animado/SeuComercio";
import { PDQ, PaoDeQueijoPoints } from "./pao-de-queijo-points/PaoDeQueijoPoints";
import { SE, SejaEntregador } from "./seja-entregador/SejaEntregador";
import { CMP, CadeMeuPedido } from "./cade-meu-pedido/CadeMeuPedido";
import { SPP, SeuPrimeiroPedido } from "./seu-primeiro-pedido/SeuPrimeiroPedido";
import { FUT, FaltouUmTrem, jakartaReady } from "./faltou-um-trem/FaltouUmTrem";
import { STORY, StoriesGloria } from "./stories/StoriesGloria";
import { OQV, OQueVocesQuerem } from "./o-que-voces-querem/OQueVocesQuerem";
import { QTC, QueTipoDeCliente } from "./que-tipo-de-cliente/QueTipoDeCliente";
import { mitoFonte } from "./mito-ou-verdade/MitoOuVerdade";
import { MITO02 } from "./mito-ou-verdade/Artes02";
import { QUIZ, QuizMineiro, QuizProps, duracaoLamina, medeQuiz } from "./quiz/QuizMineiro";
import quiz01 from "../carrosseis/quiz/01-voce-e-mineiro-raiz.json";
import facim02 from "../carrosseis/facim/02-como-vai-funcionar.json";
import facim03 from "../carrosseis/facim/03-o-que-vai-ter.json";
import facim04 from "../carrosseis/facim/04-quem-e-o-pertim.json";
import facim05 from "../carrosseis/facim/05-tem-comercio.json";
import facim06 from "../carrosseis/facim/06-o-que-tem-hoje.json";
import facim07 from "../carrosseis/facim/07-saber-primeiro.json";
import facim08 from "../carrosseis/facim/08-por-que-comprar-pertim.json";
import facim09 from "../carrosseis/facim/09-domingo-a-noite.json";
import facim10 from "../carrosseis/facim/10-choveu-despensa-vazia.json";
import facim11 from "../carrosseis/facim/11-pix-cartao-ou-na-entrega.json";

// Capas novas dos carrosséis "Facim Facim" (só o slide-1, no modelo das capas do Dicionário): o título é medido com
// as fontes carregadas. Um carrossel entra aqui quando o JSON dele tem o campo "capaNova".
const capaFacimMetadata = async ({ props }: { props: CapaFacimProps }) => {
  await fontsReady;
  return { props: { ...props, layout: measureCapaFacim(props) } };
};
// Capas novas dos Reels já publicados (só PNG): o título é medido com as fontes carregadas.
const capaReelMetadata = async ({ props }: { props: CapaReelProps }) => {
  await fontsReady;
  return { props: { ...props, layout: measureCapaReel(props) } };
};
const CAPAS_FACIM = [facim01, facim02, facim03, facim04, facim05, facim06, facim07, facim08, facim09, facim10, facim11] as unknown as CapaFacimProps[];

// Cortes curtos: duração = trecho do original + fecho; textos medidos com as fontes carregadas.
const corteMetadata = async ({ props }: { props: CorteProps }) => {
  await fontsReady;
  return { durationInFrames: (props.segura ?? 0) + props.fim - props.inicio + props.fechoDur, props: { ...props, layout: measureCorte(props) } };
};

// Carrossel "Facim, facim": cada slide é um still; o carrossel = JSON em --props + "slide" (índice, a partir de 0).
const carrosselMetadata = async ({ props }: { props: CarrosselProps }) => {
  await fontsReady;
  return { props: { ...props, layout: measureSlide(props, props.slide ?? 0) } };
};

// Dicionário Mineiro: duração pela voz (timing.json gerado por audio/dicionario.py) e textos medidos com as fontes carregadas.
// Episódio = JSON passado em --props (ex.: --props=episodios/dicionario/02-pertim.json); sem --props, abre o 01.
const dicionarioMetadata = async ({ props }: { props: DicionarioProps }) => {
  await fontsReady;
  const res = await fetch(staticFile(`audio/dicionario/${nn(props.numero)}/timing.json`));
  if (!res.ok) throw new Error(`Sem timing do episódio ${nn(props.numero)}: rode python3 audio/dicionario.py <json do episódio>`);
  const timing: Timing = await res.json();
  return { durationInFrames: timing.durationInFrames, props: { ...props, timing, layout: measureLayout(props) } };
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Video1-NaoPrecisaBaixar"
      component={Video}
      durationInFrames={TL.durationInFrames}
      fps={TL.fps}
      width={TL.width}
      height={TL.height}
      defaultProps={{ withAudio: true }}
    />
    <Composition
      id="Video2-VaiFuncionarAssim"
      component={Video2}
      durationInFrames={TL2.durationInFrames}
      fps={TL2.fps}
      width={TL2.width}
      height={TL2.height}
      defaultProps={{ withAudio: true }}
    />
    <Composition
      id="Video3-QualComercioPrecisa"
      component={Video3}
      durationInFrames={TL3.durationInFrames}
      fps={TL3.fps}
      width={TL3.width}
      height={TL3.height}
      defaultProps={{ withAudio: true, audio: "audio/v3/mix_semvoz.wav" }}
    />
    <Composition
      id="Video3-QualComercioPrecisa-Narrado"
      component={Video3}
      durationInFrames={TL3.durationInFrames}
      fps={TL3.fps}
      width={TL3.width}
      height={TL3.height}
      defaultProps={{ withAudio: true, audio: "audio/v3/mix.wav" }}
    />
    <Composition
      id="Video4-EleTeAcha"
      component={Video4}
      durationInFrames={TL4.durationInFrames}
      fps={TL4.fps}
      width={TL4.width}
      height={TL4.height}
      defaultProps={{ withAudio: true }}
    />
    {/* Story "Conheça": 4 cards (1 MP4 cada) + prévia com os 4 em sequência */}
    {(["card1", "card2", "card3", "card4"] as const).map((card, i) => (
      <Composition
        key={card}
        id={`Story-Conheca-Card${i + 1}`}
        component={StoryCard}
        durationInFrames={CARDS[card].duration}
        fps={TLS.fps}
        width={TLS.width}
        height={TLS.height}
        defaultProps={{ card, withAudio: true }}
      />
    ))}
    {/* Capas (thumbnails) dos Reels */}
    <Still id="Capa-Video1" component={CoverCard} width={1080} height={1920} defaultProps={COVERS.video1} />
    <Still id="Capa-Video2" component={CoverCard} width={1080} height={1920} defaultProps={COVERS.video2} />
    <Still id="Capa-Video3" component={CoverCard} width={1080} height={1920} defaultProps={COVERS.video3} />
    <Composition
      id="Story-Conheca-Previa"
      component={StoryPreview}
      durationInFrames={TLS.durationInFrames}
      fps={TLS.fps}
      width={TLS.width}
      height={TLS.height}
      defaultProps={{ withAudio: true }}
    />
    <Composition
      id="DicionarioMineiro"
      component={DicionarioMineiro}
      durationInFrames={420}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={ep01 as DicionarioProps}
      calculateMetadata={dicionarioMetadata}
    />
    <Composition
      id="CarrosselFacim"
      component={CarrosselFacim}
      durationInFrames={1}
      fps={30}
      width={SLIDE.width}
      height={SLIDE.height}
      defaultProps={{ ...(facim01 as unknown as CarrosselProps), slide: 0 }}
      calculateMetadata={carrosselMetadata}
    />
    <Composition
      id="CorteCurto"
      component={CorteCurto}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={corteA as CorteProps}
      calculateMetadata={corteMetadata}
    />
    {/* Stories de destaque (Dúvidas, Lojista, Explica, Sô!): 1 composição (e 1 MP4) por card, como no "Conheça" */}
    {(Object.keys(DESTAQUES) as DestaqueNome[]).flatMap((nome) =>
      DESTAQUES[nome].map((_, i) => (
        <Composition
          key={`${nome}${i}`}
          id={`Destaque-${DESTAQUE_IDS[nome]}-Card${i + 1}`}
          component={DestaqueCard}
          durationInFrames={180}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ nome, card: i, withAudio: true }}
        />
      )),
    )}
    {/* Capas novas do Dicionário Mineiro: CapaDicionario-01 … -07 (npm run capas:dicionario) */}
    {CAPAS_DICIONARIO.map((ep) => (
      <Composition
        key={ep.numero}
        id={`CapaDicionario-${String(ep.numero).padStart(2, "0")}`}
        component={CapaDicionario}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={ep}
        calculateMetadata={capaDicionarioMetadata}
      />
    ))}
    {/* Capas novas dos carrosséis Facim Facim: CapaFacim-01 … -09 (npm run capas:facim) */}
    {CAPAS_FACIM.filter((c) => c.capaNova).map((c) => (
      <Composition
        key={c.numero}
        id={`CapaFacim-${String(c.numero).padStart(2, "0")}`}
        component={CapaFacim}
        durationInFrames={1}
        fps={30}
        width={CAPA_FACIM.width}
        height={CAPA_FACIM.height}
        defaultProps={c}
        calculateMetadata={capaFacimMetadata}
      />
    ))}
    {/* Capas novas dos Reels já publicados: CapaReel-<id> (npm run capas:reels) */}
    {CAPAS_REELS.map((c) => (
      <Composition key={c.id} id={`CapaReel-${c.id}`} component={CapaReel} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={c} calculateMetadata={capaReelMetadata} />
    ))}
    {/* Reel de teste "Prazer, Pertim" (o personagem com rig): o vídeo, a capa e o teste da boca (reels/prazer-pertim) */}
    <Composition id="PrazerPertim" component={PrazerPertim} durationInFrames={PRAZER.duracao} fps={PRAZER.fps} width={1080} height={1920} calculateMetadata={async () => { await fontsReady; return {}; }} />
    <Still id="PrazerPertim-Capa" component={PrazerPertimCapa} width={1080} height={1920} calculateMetadata={async () => { await fontsReady; return {}; }} />
    <Composition id="PertimBocaTeste" component={PertimBocaTeste} durationInFrames={PRAZER.bocaTeste} fps={PRAZER.fps} width={1080} height={1080} />
    {/* Reel "Pedir no UaiPertim é assim" (o app por dentro, narrado pelo Pertim; reels/pedir-no-uaipertim) */}
    <Composition id="PedirNoUaiPertim" component={PedirNoUaiPertim} durationInFrames={PEDIR.duracao} fps={PEDIR.fps} width={1080} height={1920} calculateMetadata={async () => { await fontsReady; return {}; }} />
    {/* Reel "Bateu a fome?" (comercial no ritmo da trilha animada, narrado pelo Pertim; reels/bateu-a-fome) */}
    <Composition id="BateuAFome" component={BateuAFome} durationInFrames={BATEU.duracao} fps={BATEU.fps} width={1080} height={1920} calculateMetadata={async () => { await fontsReady; await caveatReady; return {}; }} />
    {/* Reel "Olha ele por dentro!" (o app por dentro, narrado pelo Pertim; reels/olha-ele-por-dentro) */}
    <Composition id="OlhaElePorDentro" component={OlhaElePorDentro} durationInFrames={OLHA.duracao} fps={OLHA.fps} width={1080} height={1920} calculateMetadata={async () => { await fontsReady; return {}; }} />
    {/* Série "Coisa de mineiro": UMA composição para todos os episódios (o episódio vem em --props={"ep": "01-e-logo-ali"};
        os dados, de public/coisa-de-mineiro/<ep>/dados.json) e a capa de cada um (reels/coisa-de-mineiro) */}
    <Composition id="CoisaDeMineiro" component={CoisaDeMineiro} durationInFrames={840} fps={30} width={1080} height={1920}
      defaultProps={{ ep: "01-e-logo-ali" } as CoisaDeMineiroProps} calculateMetadata={async (a) => { await fontsReady; return carregaEpisodio(a); }} />
    <Still id="CoisaDeMineiro-Capa" component={CapaCoisaDeMineiro} width={1080} height={1920}
      defaultProps={{ ep: "01-e-logo-ali" } as CoisaDeMineiroProps} calculateMetadata={async (a) => { await fontsReady; const r = await carregaEpisodio(a); const d = r.props.dados!; return { props: { ...r.props, tituloCapa: medeCapaCoisaDeMineiro(d.capa?.titulo ?? [d.titulo]) } }; }} />
    <Still id="CoisaDeMineiro-CapaEditar" component={CapaCoisaDeMineiro} width={1080} height={1920}
      defaultProps={{ ep: "01-e-logo-ali", editar: true } as CoisaDeMineiroProps & { editar: boolean }} calculateMetadata={async (a) => { await fontsReady; const r = await carregaEpisodio(a); const d = r.props.dados!; return { props: { ...r.props, editar: true, tituloCapa: medeCapaCoisaDeMineiro(d.capa?.titulo ?? [d.titulo]) } }; }} />
    {/* Reel "Pão de Queijo Points" (o programa de fidelidade, narrado pelo Pertim; reels/pao-de-queijo-points). mascara: só para o QA */}
    <Composition id="PaoDeQueijoPoints" component={PaoDeQueijoPoints} durationInFrames={PDQ.duracao} fps={PDQ.fps} width={1080} height={1920} defaultProps={{}} calculateMetadata={async () => { await fontsReady; return {}; }} />
    <Composition id="SejaEntregador" component={SejaEntregador} durationInFrames={SE.duracao} fps={SE.fps} width={1080} height={1920} defaultProps={{}} calculateMetadata={async () => { await fontsReady; return {}; }} />
    <Composition id="CadeMeuPedido" component={CadeMeuPedido} durationInFrames={CMP.duracao} fps={CMP.fps} width={1080} height={1920} defaultProps={{}} calculateMetadata={async () => { await fontsReady; return {}; }} />
    <Composition id="SeuPrimeiroPedido" component={SeuPrimeiroPedido} durationInFrames={SPP.duracao} fps={SPP.fps} width={1080} height={1920} defaultProps={{}} calculateMetadata={async () => { await fontsReady; return {}; }} />
    <Composition id="QueTipoDeCliente" component={QueTipoDeCliente} durationInFrames={QTC.duracao} fps={QTC.fps} width={1080} height={1920} defaultProps={{}} calculateMetadata={async () => { await fontsReady; return {}; }} />
    <Composition id="MitoOuVerdade02" component={MITO02.Episodio} durationInFrames={MITO02.quadros} fps={MITO02.fps} width={1080} height={1920} defaultProps={{}} calculateMetadata={async () => { await fontsReady; await mitoFonte; return {}; }} />
    <Composition id="FaltouUmTrem" component={FaltouUmTrem} durationInFrames={FUT.duracao} fps={FUT.fps} width={1080} height={1920} defaultProps={{}} calculateMetadata={async () => { await fontsReady; await jakartaReady; return {}; }} />
    <Composition id="OQueVocesQuerem" component={OQueVocesQuerem} durationInFrames={OQV.duracao} fps={OQV.fps} width={1080} height={1920} defaultProps={{}} calculateMetadata={async () => { await fontsReady; return {}; }} />
    <Composition id="StoryGloria-1" component={StoriesGloria} durationInFrames={STORY.quadros} fps={STORY.fps} width={STORY.width} height={STORY.height} defaultProps={{ n: 1 as const }} calculateMetadata={async () => { await fontsReady; return {}; }} />
    <Composition id="StoryGloria-2" component={StoriesGloria} durationInFrames={STORY.quadros} fps={STORY.fps} width={STORY.width} height={STORY.height} defaultProps={{ n: 2 as const }} calculateMetadata={async () => { await fontsReady; return {}; }} />
    <Composition id="StoryGloria-3" component={StoriesGloria} durationInFrames={STORY.quadros} fps={STORY.fps} width={STORY.width} height={STORY.height} defaultProps={{ n: 3 as const }} calculateMetadata={async () => { await fontsReady; return {}; }} />
    {/* Carrossel animado #02 "Como chega o seu pedido?" (1080×1350, uma lâmina por render: --props={"lamina": 0..6}); scripts/quiz.mjs com o caminho do JSON */}
    <Composition id="ComoChega" component={ComoChega} durationInFrames={180} fps={COMO_CHEGA.fps} width={COMO_CHEGA.width} height={COMO_CHEGA.height}
      defaultProps={{ ...(comoChega02 as unknown as ComoChegaProps), lamina: 0 }}
      calculateMetadata={async ({ props }) => { await fontsReady; return { durationInFrames: duracaoComoChega(props, props.lamina), props: { ...props, layout: medeComoChega(props, props.lamina) } }; }} />
    <Composition id="SeuComercio" component={SeuComercio} durationInFrames={180} fps={SEU_COMERCIO.fps} width={SEU_COMERCIO.width} height={SEU_COMERCIO.height}
      defaultProps={{ ...(seuComercio03 as unknown as SeuComercioProps), lamina: 0 }}
      calculateMetadata={async ({ props }) => { await fontsReady; return { durationInFrames: duracaoSeuComercio(props, props.lamina), props: { ...props, layout: medeSeuComercio(props, props.lamina) } }; }} />
    <Composition id="OQueMuda" component={OQueMuda} durationInFrames={180} fps={O_QUE_MUDA.fps} width={O_QUE_MUDA.width} height={O_QUE_MUDA.height}
      defaultProps={{ ...(oQueMuda04 as unknown as OQueMudaProps), lamina: 0 }}
      calculateMetadata={async ({ props }) => { await fontsReady; return { durationInFrames: duracaoOQueMuda(props, props.lamina), props: { ...props, layout: medeOQueMuda(props, props.lamina) } }; }} />
    {/* Carrossel animado "Quiz" (carrosseis/quiz): UMA lâmina por render, em loop (--props={"lamina": 0..7}); scripts/quiz.mjs */}
    <Composition id="QuizMineiro" component={QuizMineiro} durationInFrames={180} fps={QUIZ.fps} width={QUIZ.width} height={QUIZ.height}
      defaultProps={{ ...(quiz01 as unknown as QuizProps), lamina: 0 }}
      calculateMetadata={async ({ props }) => { await fontsReady; return { durationInFrames: duracaoLamina(props, props.lamina), props: { ...props, layout: medeQuiz(props, props.lamina) } }; }} />
    <Still id="Destaque-Capa" component={DestaqueCapa} width={1080} height={1920} defaultProps={{ icone: "conheca" as const }} />
  </>
);
