import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { C, FONT, W } from "../config/theme";
import { CremeBackground } from "../components/Decor";
import { Twinkles } from "../components/Particles";
import { Pertim, PertimRig } from "../personagem/Pertim";
import type { Expressao, Pose } from "../personagem/logica";
import { bocaNoQuadro, piscadaEm, respiracao, Visemas } from "../personagem/rig";
import { clamp01, inCubic, inOut, outBack, outCubic } from "../pedir-no-uaipertim/efeitos";
import { BlocoPop, PalavraPopV, Toldo } from "../que-tipo-de-cliente/QueTipoDeCliente";
import LAYOUT from "../../scripts/mito-ou-verdade/layout.json";
import { abs, BalaoFrase, Carimbo, Contador, Impacto, LARGURA_CARIMBO, Marca, Pilula, SeloEpisodio, Suspense, TOMV, Veredito } from "./Serie";

// O MOTOR DA SÉRIE "MITO OU VERDADE?" (1080×1920, 30 fps). montaEpisodio(dados) devolve a composição de um episódio: o que muda de um
// para outro são os dados (reels/<id>/roteiro.json + dados/) e as artes das respostas (src/mito-ou-verdade/Artes<NN>.tsx).
// Uma rodada: a frase no balão grande → o suspense (3 pontinhos, o Pertim pensativo entre os 2 carimbos) → o carimbo voa e BATE na
// batida → o balão encolhe e a resposta abre: uma ilustração grande e animada, com o texto na faixa da cor do veredito.
// Cada rodada entra e sai de um jeito. O Pertim nunca aparece bravo, triste ou estressado, e a boca fechada é sempre sorriso.
// `mascara` (QA): "legenda" = só a legenda, branca; "conteudo" = tudo menos o fundo e a legenda.

const caveat = loadFont({ family: "Caveat", url: staticFile("fonts/caveat-latin-700-normal.woff2"), weight: "700", format: "woff2" });
export const mitoFonte = caveat;
export type EventosArte = Record<string, number> & { abre: number; bate: number; fim: number };
export type Arte = React.FC<{ t: number; E: EventosArte; w: number; h: number }>;
export type Rodada = { veredito: Veredito; frase: string[]; frase_curta: string[]; arte: string; resposta: string[]; tam: number; apoio?: string[]; tam_frase?: number; ilustrativo?: boolean };
export type DadosEpisodio = {
  roteiro: { episodio: { numero: number; gancho: { titulo: string[]; bordao: string }; rodadas: unknown[]; fecho: { cta: string } } };
  cena: { duracao: number; fps: number; quadros: number; cenas: Array<{ voz_t0: number; voz_t1: number; t0: number }>; piscadas: number[]; piscada_dur: number;
    eventos: { gancho: Record<string, number>; rodadas: Array<{ t0: number; suspense: number; bate: number; abre: number; fim: number; eventos: unknown }>; fecho: { logo: { entra: number; parada: number }; embreve: number; cta: number; pisca: number } } };
  visemas: Visemas; legenda: { blocos: unknown[] }; artes: Record<string, Arte>;
};
export type MitoProps = { mascara?: "legenda" | "conteudo" };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const entre = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const mola = (t: number, t0: number, dur = 0.35, s = 1.9) => (t < t0 ? 0 : outBack(Math.min(1, (t - t0) / dur), s));
export const mistura = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------------------------------------------------------------- a geometria da série
const G = {
  contador: 148, balao: { grande: 452, curto: 332, s: 78, s2: 54 }, suspense: 716,
  painel: { x: 90, y: 472, w: 900, h: 610, borda: 7 }, marca: { x: 784, y: 474, s: 54 },
  pertim: { cx: 500, base: 1362, frase: 410, resposta: 266 }, carimbo: { mito: 200, verdade: 786, y: 1168, h: 206 },
};
const DE = 0.25, SAI = 0.3;
type M = { x?: number; y?: number; r?: number; s?: number; rx?: number; ry?: number; sk?: number };
const css = (m: M) => `translate(${m.x ?? 0}px, ${m.y ?? 0}px) perspective(1800px) rotateX(${m.rx ?? 0}deg) rotateY(${m.ry ?? 0}deg) rotate(${m.r ?? 0}deg) skewX(${m.sk ?? 0}deg) scale(${m.s ?? 1})`;
// a frase entra: cai quicando · vira de baixo para cima · vem deslizando da direita · nasce girando do contador
const ENTRA: Array<(e: number) => M> = [
  (e) => ({ y: -900 * (1 - outBack(entre(e, 0, 0.55), 1.5)), r: 5 * Math.sin(e * 16) * (1 - entre(e, 0.2, 0.9)) }),
  (e) => ({ y: 620 * (1 - outCubic(entre(e, 0, 0.5))), rx: -100 * (1 - outBack(entre(e, 0.05, 0.65), 1.3)) }),
  (e) => { const u = outBack(entre(e, 0, 0.55), 1.1); return { x: 1100 * (1 - u), sk: -16 * (1 - outCubic(entre(e, 0.1, 0.7))) }; },
  (e) => { const u = outBack(entre(e, 0, 0.55), 1.4); return { s: Math.max(0.001, u), r: -200 * (1 - outCubic(entre(e, 0, 0.55))), y: -290 * (1 - u) }; },
];
// a rodada sai: voa para a esquerda · despenca para trás · encolhe até sumir · abre feito cortina (o balão sobe e o painel desce)
const SAIDA: Array<(k: number, parte: "balao" | "painel") => M> = [
  (k) => ({ x: -1200 * k, r: -9 * k }),
  (k) => ({ y: 1500 * k, rx: 55 * k }),
  (k, p) => ({ s: Math.max(0.001, 1 - k), r: (p === "balao" ? 12 : -12) * k, y: (p === "balao" ? 300 : -120) * k }),
  (k, p) => ({ y: (p === "balao" ? -700 : 1560) * k }),
];
// o painel da resposta abre: desenrola de cima · sobe · cresce da marca do carimbo · vira feito porta
const ABRE: Array<(u: number, e: number) => React.CSSProperties> = [
  (u) => ({ transform: `perspective(1600px) rotateX(${-88 * (1 - u)}deg)`, transformOrigin: "50% 0%" }),
  (u) => ({ transform: `translateY(${900 * (1 - u)}px) rotate(${5 * (1 - u)}deg)` }),
  (u) => ({ transform: `scale(${Math.max(0.001, u)})`, transformOrigin: "76% 0%" }),
  (u) => ({ transform: `perspective(1800px) rotateY(${88 * (1 - u)}deg)`, transformOrigin: "0% 50%" }),
];

export const montaEpisodio = (D: DadosEpisodio) => {
  const EP = D.roteiro.episodio, RD = EP.rodadas as Rodada[], EV = D.cena.eventos, FPS = D.cena.fps, N = RD.length, RESP = RD.map((r) => r.veredito);
  const T1 = EV.rodadas[0].t0, TF = EV.rodadas[N - 1].fim;      // o fim do gancho e o começo do fecho
  const falando = (t: number) => D.cena.cenas.some((c) => t >= c.voz_t0 - 0.02 && t <= c.voz_t1 + 0.04);

  // ---------------------------------------------------------------- o Pertim
  type Ator = { boca?: "fechado"; pose: Pose; expr: Expressao; aceno?: number; quique?: number; olhar?: [number, number]; giro?: number };
  const PertimEm: React.FC<Ator & { t: number; quadro: number; cx: number; base: number; altura: number; desde?: number }> = ({ t, quadro, boca: fixa, pose, expr, cx, base, altura, desde = -9, aceno, quique, olhar = [0, 0], giro = 0 }) => {
    const h = altura * (1 + 0.08 * Math.sin(Math.PI * entre(t, desde, desde + 0.25)));
    const [vw, vh] = pose === "parado" ? [240, 270] : [280, 284], w = (h * vw) / vh;
    const rig: PertimRig = { ...respiracao(t), quique, piscada: piscadaEm(D.cena.piscadas, t, D.cena.piscada_dur), olhar, centro: true,
      aceno: aceno ?? (pose === "acenando" ? 12 * Math.sin(t * 9) : pose === "apontando" ? -52 + 6 * Math.sin(t * 5) : 0) };
    const boca = bocaNoQuadro(D.visemas, quadro, falando(t));
    return <div style={abs(cx - w / 2, base - h, { width: w, height: h, transform: `rotate(${giro}deg)`, transformOrigin: "50% 95%" })}><Pertim v={1} pose={pose} expr={expr} mouth={fixa ?? (!boca || boca === "MBP" ? "sorriso" : boca)} altura={h} rig={rig} /></div>;
  };
  const PertimCena: React.FC<{ t: number; quadro: number }> = ({ t, quadro }) => {
    const P = G.pertim, p = { t, quadro, cx: P.cx, base: P.base };
    if (t < T1) return <PertimEm {...p} pose="parado" expr={t > EV.gancho.bordao ? "piscadinha" : "curioso"} altura={430} desde={EV.gancho.bordao} giro={3 * Math.sin(t * 3)} />;
    if (t >= TF) return <PertimEm {...p} pose="acenando" expr={t >= EV.fecho.pisca ? "piscadinha" : "sorrindo"} altura={mistura(P.resposta, 340, mola(t, TF, 0.35, 1.4))} desde={TF} />;
    const k = EV.rodadas.findIndex((r) => t < r.fim), R = EV.rodadas[k], v = RD[k].veredito, u = inOut(entre(t, R.abre - 0.12, R.abre + 0.22));
    const de = k ? mistura(P.resposta, P.frase, mola(t, R.t0 - 0.05, 0.35, 1.3)) : P.frase, h = mistura(de, P.resposta, u);
    if (t < R.suspense) return <PertimEm {...p} pose="parado" expr="curioso" altura={h} olhar={[0.2, -0.8]} giro={2.5 * Math.sin(t * 2.6)} />;
    if (t < R.bate) return <PertimEm {...p} boca="fechado" pose="parado" expr="pensativo" altura={h} desde={R.suspense} olhar={[Math.sin((t - R.suspense) * 6) > 0 ? -1 : 1, 0.1]} giro={5 * Math.sin((t - R.suspense) * 6)} />;
    const susto = entre(t, R.bate, R.bate + 0.45);                // o pulo na hora da pancada
    if (t < R.abre) return <PertimEm {...p} pose={v === "verdade" ? "comemorando" : "parado"} expr="surpreso" altura={h} quique={-34 * Math.sin(Math.PI * susto)} />;
    return v === "verdade"
      ? <PertimEm {...p} pose="comemorando" expr={t > R.fim - 1.2 ? "alegre" : "sorrindo"} altura={h} quique={-10 * Math.abs(Math.sin(t * 5))} />
      : <PertimEm {...p} pose="apontando" expr={t > R.fim - 1.1 ? "piscadinha" : "sorrindo"} altura={h} />;
  };

  // ---------------------------------------------------------------- os dois carimbos ao lado do Pertim, e o que voa e bate
  const Carimbos: React.FC<{ t: number }> = ({ t }) => (
    <>
      {(["mito", "verdade"] as const).map((v, i) => {
        const lado = i ? 1 : -1, h = G.carimbo.h, w = (h * LARGURA_CARIMBO[v]) / 280, cx = G.carimbo[v], cy = G.carimbo.y;
        let x = cx, y = cy, s = 1, r = lado * 8 + 5 * Math.sin(t * 5 + i * 2), op = 1;
        if (t < T1 + 0.2) {                                         // gancho: cada um dá uma batidinha na sua palavra
          const b = entre(t, EV.gancho[v] - 0.05, EV.gancho[v] + 0.35), sai = inCubic(entre(t, T1 - 0.25, T1 + 0.1));
          y = cy - 54 * Math.sin(Math.PI * b); s = 1.02 + 0.08 * Math.sin(Math.PI * b); x = cx + lado * 560 * sai; r += lado * 60 * sai;
          if (sai >= 1) return null;
        } else {
          const k = EV.rodadas.findIndex((R) => t >= R.suspense - 0.12 && t < R.bate + 0.5);
          if (k < 0) return null;
          const R = EV.rodadas[k], e = mola(t, R.suspense - 0.12 + 0.08 * i, 0.32, 2.2);
          s = e; x = cx + lado * 200 * (1 - Math.min(1, e));
          const vez = Math.sin((t - R.suspense) * 6) > 0 ? 0 : 1;   // o Pertim olha para um, depois para o outro
          y = cy - (vez === i ? 16 : 0) * Math.min(1, e);
          if (RD[k].veredito === v) {
            const sobe = inOut(entre(t, R.bate - 0.42, R.bate - 0.1)), cai = inCubic(entre(t, R.bate - 0.1, R.bate)), volta = inOut(entre(t, R.bate + 0.09, R.bate + 0.42));
            const alvo = G.balao.grande - 150;
            x = mistura(x, 540, sobe) + 260 * volta; y = mistura(mistura(y, alvo - 170, sobe), alvo, cai) - 760 * volta; s = mistura(s, 2.35, sobe); r = mistura(r, -4, sobe) + 14 * volta;
            if (volta >= 1) return null;
          } else { const f = inCubic(entre(t, R.bate - 0.1, R.bate + 0.15)); s *= 1 - f; op = 1 - f; }
          if (s <= 0.01) return null;
        }
        return <div key={v} style={abs(x - w / 2, y - h / 2, { opacity: op, transform: `scale(${s}) rotate(${r}deg)`, transformOrigin: "50% 60%", filter: "drop-shadow(0 14px 14px rgba(34,28,25,0.22))", zIndex: s > 1.3 ? 5 : 1 })}><Carimbo tipo={v} h={h} /></div>;
      })}
    </>
  );

  // ---------------------------------------------------------------- uma rodada
  const RodadaCena: React.FC<{ k: number; t: number }> = ({ k, t }) => {
    const R = EV.rodadas[k], d = RD[k], c = TOMV[d.veredito];
    if (t < R.t0 - DE || t > R.fim + 0.12) return null;
    const s = inCubic(entre(t, R.fim - SAI, R.fim + 0.12)), bat = t - R.bate, E = { ...(R.eventos as Record<string, number>), abre: R.abre, bate: R.bate, fim: R.fim } as EventosArte;
    const ent = ENTRA[k % ENTRA.length](t - (R.t0 - DE)), u = inOut(entre(t, R.abre - 0.1, R.abre + 0.2)), P = G.painel;
    const treme = bat > 0 && bat < 0.4 ? (1 - bat / 0.4) * Math.sin(bat * 75) : 0, amassa = bat > 0 && bat < 0.3 ? 1 - 0.09 * Math.sin((Math.PI * bat) / 0.3) : 1;
    const by = mistura(G.balao.grande, G.balao.curto, u), sus = mola(t, R.suspense, 0.3, 2) * (1 - entre(t, R.bate - 0.14, R.bate - 0.02));
    const mk = bat < 0 ? 0 : 1 + 0.35 * (1 - outBack(entre(bat, 0, 0.22), 3)), fr = 128;                                 // a marca aparece junto da pancada
    const ab = outBack(entre(t, R.abre, R.abre + 0.42), 1.25), Arte = D.artes[d.arte];
    const faixa = d.resposta.length * d.tam * 1.16 + (d.apoio ? d.apoio.length * 42 + 12 : 0) + 50, ha = P.h - 2 * P.borda - faixa, wa = P.w - 2 * P.borda;
    return (
      <>
        {t >= R.abre && (
          <div style={{ position: "absolute", inset: 0, transform: s > 0 ? css(SAIDA[k % SAIDA.length](s, "painel")) : undefined, transformOrigin: `540px ${P.y + P.h / 2}px` }}>
            <div style={abs(P.x, P.y, { width: P.w, height: P.h, boxSizing: "border-box", border: `${P.borda}px solid ${c.base}`, borderRadius: 46, background: c.base, boxShadow: `0 12px 0 ${c.sombra}, 0 26px 40px rgba(120,80,40,0.22)`, overflow: "hidden", ...ABRE[k % ABRE.length](ab, t - R.abre) })}>
              <div style={abs(0, 0, { width: wa, height: ha, background: `radial-gradient(circle at 50% 60%, ${C.papel} 0%, ${c.fundo} 100%)`, overflow: "hidden" })}><Arte t={t} E={E} w={wa} h={ha} /></div>
              {d.ilustrativo && <div style={abs(24, 16, { background: "#fff", border: "3px solid #EADBC6", borderRadius: 999, padding: "4px 22px", fontFamily: FONT, fontWeight: W.extraBold, fontSize: 28, lineHeight: "36px", color: "#5A4E47", whiteSpace: "nowrap" })}>Lojas e valores ilustrativos</div>}
              <div style={abs(0, ha, { width: wa, height: faixa, background: c.base, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily: FONT, color: "#fff", whiteSpace: "nowrap" })}>
                {d.resposta.map((l, i) => { const e = mola(t, R.abre + 0.22 + 0.09 * i, 0.3, 1.5); return <div key={l} style={{ fontWeight: W.black, fontSize: d.tam, lineHeight: 1.16, letterSpacing: -0.8, transform: `translateY(${40 * (1 - e)}px)`, opacity: Math.min(1, e) }}>{l}</div>; })}
                {d.apoio && <div style={{ marginTop: 12, fontWeight: W.extraBold, fontSize: 36, lineHeight: "42px", color: "#FFF0D2", textAlign: "center", opacity: entre(t, R.abre + 0.5, R.abre + 0.75) }}>{d.apoio.map((l) => <div key={l}>{l}</div>)}</div>}
              </div>
            </div>
          </div>
        )}
        <div style={{ position: "absolute", inset: 0, transform: css(s > 0 ? SAIDA[k % SAIDA.length](s, "balao") : ent), transformOrigin: `540px ${by}px` }}>
          <div style={abs(540 + 16 * treme, by + 8 * treme, { transform: `scale(${1 / Math.sqrt(amassa)}, ${amassa})` })}>
            {u < 1 && <div style={{ position: "absolute", transform: `scale(${mistura(1, 0.68, u)})`, opacity: 1 - entre(u, 0.35, 0.8) }}><BalaoFrase linhas={d.frase} s={d.tam_frase ?? G.balao.s} tipo={bat >= 0 ? d.veredito : undefined} /></div>}
            {u > 0.2 && <div style={{ position: "absolute", transform: `scale(${mistura(1.4, 1, u)})`, opacity: entre(u, 0.2, 0.6) }}><BalaoFrase linhas={d.frase_curta} s={G.balao.s2} tipo={d.veredito} rabicho={0} /></div>}
          </div>
          {sus > 0.01 && <div style={abs(0, G.suspense, { width: 1080, display: "flex", justifyContent: "center", transform: `scale(${sus})` })}><Suspense t={t - R.suspense} /></div>}
          <div style={abs(540, G.balao.grande, {})}><Impacto u={entre(bat, 0, 0.5)} cor={c.base} /></div>
          {mk > 0 && (
            <div style={abs(mistura(540, G.marca.x, u) + 16 * treme, mistura(G.balao.grande, G.marca.y, u))}>
              <div style={{ position: "absolute", transform: `translate(-50%, -50%) rotate(${mistura(-9, -5, u)}deg) scale(${(mk * mistura(fr, G.marca.s, u)) / fr})` }}><Marca tipo={d.veredito} s={fr} /></div>
            </div>
          )}
        </div>
      </>
    );
  };
  // o contador fica parado no topo das 4 rodadas e, no fecho, vira o gabarito
  const ContadorCena: React.FC<{ t: number }> = ({ t }) => {
    if (t < T1 - 0.05 || t > TF + 0.05) return null;
    const k = Math.max(0, EV.rodadas.findIndex((r) => t < r.fim)), R = EV.rodadas[k], e = mola(t, T1, 0.35, 1.8) * (1 - inCubic(entre(t, TF - 0.25, TF)));
    const pul = Math.max(Math.sin(Math.PI * entre(t, R.bate, R.bate + 0.35)), Math.sin(Math.PI * entre(t, R.t0, R.t0 + 0.35)));
    return <div style={abs(0, G.contador, { width: 1080, display: "flex", justifyContent: "center", transform: `scale(${Math.max(0.001, e)})` })}><Contador respostas={RESP} atual={k} feitas={t >= R.bate ? k + 1 : k} pulso={pul} /></div>;
  };

  // ---------------------------------------------------------------- o gancho e o fecho
  const Gancho: React.FC<{ t: number }> = ({ t }) => {
    if (t > T1 + 0.1) return null;
    const s = inCubic(entre(t, T1 - DE, T1 + 0.08)), g = EV.gancho, b = mola(t, g.bordao, 0.35, 2);
    const pul = (x: number) => 1 + 0.07 * Math.sin(Math.PI * entre(t, x, x + 0.4));
    return (
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-1000 * s}px)` }}>
        <div style={abs(0, 196, { width: 1080, display: "flex", justifyContent: "center", transform: `scale(${1 + 0.025 * Math.sin(t * 5)})` })}><SeloEpisodio n={EP.numero} s={50} /></div>
        <div style={abs(0, 318, { width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: 176, lineHeight: 1.04, letterSpacing: -5, color: C.tinta })}>
          <div><span style={{ display: "inline-block", color: C.coral, transform: `scale(${pul(g.mito)})` }}>Mito</span> ou</div>
          <div style={{ position: "relative", display: "inline-block" }}>
            <svg width="100%" height={40} viewBox="0 0 600 40" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: -26 }}><path d="M12 22 C150 8 380 12 588 18" stroke={C.amarelo} strokeWidth="18" strokeLinecap="round" fill="none" /></svg>
            <span style={{ position: "relative", display: "inline-block", color: C.verde, transform: `scale(${pul(g.verdade)})` }}>verdade?</span>
          </div>
        </div>
        {b > 0.01 && <div style={abs(0, 738, { width: 1080, textAlign: "center", fontFamily: "Caveat", fontWeight: 700, fontSize: 118, lineHeight: 1.1, color: C.tinta, transform: `scale(${b}) rotate(-2deg)` })}>{EP.gancho.bordao}</div>}
      </div>
    );
  };
  const Fecho: React.FC<{ t: number }> = ({ t }) => {
    if (t < TF - 0.05) return null;
    const E = EV.fecho, e = interpolate(t, [E.logo.entra, E.logo.parada], [0, 1], clamp), k = e >= 1 ? 1 : outBack(e / 0.85, 1.9), d = 300, eb = mola(t, E.embreve, 0.32, 2), ct = mola(t, E.cta, 0.35, 0.8), gb = mola(t, TF + 0.02, 0.32, 1.8);
    return (
      <>
        <div style={abs(0, 168, { width: 1080, display: "flex", justifyContent: "center", transform: `scale(${Math.max(0.001, gb)})` })}><Contador respostas={RESP} atual={N - 1} feitas={N} titulo={false} s={50} /></div>
        {(["mito", "verdade"] as const).map((v, i) => { const m = mola(t, TF + 0.12 + 0.08 * i, 0.35, 2), h = 168, w = (h * LARGURA_CARIMBO[v]) / 280; return m <= 0.01 ? null : <div key={v} style={abs((i ? 880 : 190) - w / 2, 372, { transform: `scale(${m}) rotate(${(i ? 9 : -10) + 5 * Math.sin(t * 3 + i * 2)}deg)`, filter: "drop-shadow(0 10px 10px rgba(34,28,25,0.2))" })}><Carimbo tipo={v} h={h} /></div>; })}
        {e > 0 && <div style={abs(540 - d / 2, 300, { width: d, height: d, transform: `scale(${k})`, opacity: Math.min(1, e * 4), filter: "drop-shadow(0 14px 22px rgba(198,58,23,0.3))" })}><Img src={staticFile("img/uaipertim_logo.png")} style={{ width: "100%", height: "100%" }} /></div>}
        {e > 0 && <div style={abs(0, 620, { width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: 80, lineHeight: 1.15, color: C.coral, letterSpacing: -1.4, opacity: Math.min(1, e * 3) })}>@uaipertim</div>}
        {eb > 0.01 && <div style={abs(0, 716, { width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: 66, lineHeight: 1.15, color: C.tinta, letterSpacing: -1, transform: `scale(${eb})` })}>Em breve no Glória</div>}
        {ct > 0.01 && <div style={abs(0, 832, { width: 1080, display: "flex", justifyContent: "center", transform: `scale(${ct * (1 + 0.02 * Math.sin(t * 5))})` })}><Pilula s={56}>{EP.fecho.cta}</Pilula></div>}
      </>
    );
  };

  const LegendaPop: React.FC<{ t: number; branca?: boolean }> = ({ t, branca }) => {
    const L = LAYOUT.legenda_pop, b = (D.legenda.blocos as BlocoPop[]).find((x) => t >= x.t0 && t < x.t1);
    return b ? (
      <div style={abs(L.cx - L.maxW / 2, L.top, { width: L.maxW, textAlign: "center", fontFamily: FONT, fontWeight: W.extraBold, fontSize: b.size, lineHeight: `${b.size === L.size ? L.linha : L.linha2}px` })}>
        {b.linhas.map((l, i) => <div key={i} style={{ whiteSpace: "nowrap" }}>{l.map((p, j) => <PalavraPopV key={j} p={p} t={t} size={b.size} branca={branca} />)}</div>)}
      </div>
    ) : null;
  };

  const Episodio: React.FC<MitoProps> = ({ mascara }) => {
    const quadro = useCurrentFrame(), t = quadro / FPS;
    if (mascara === "legenda") return <AbsoluteFill><LegendaPop t={t} branca /></AbsoluteFill>;
    const conteudo = (
      <>
        <Twinkles frame={quadro} seed="mov-a" points={[[56, 300], [1022, 620], [60, 1000], [900, 1330]]} size={34} />
        <Twinkles frame={quadro} seed="mov-b" points={[[1018, 250], [52, 700], [130, 1330], [900, 1090]]} size={30} color={C.coral} />
        <PertimCena t={t} quadro={quadro} />
        <Gancho t={t} />
        <ContadorCena t={t} />
        {RD.map((_, k) => <RodadaCena key={k} k={k} t={t} />)}
        <Carimbos t={t} />
        <Fecho t={t} />
      </>
    );
    if (mascara === "conteudo") return <AbsoluteFill>{conteudo}</AbsoluteFill>;
    return (
      <AbsoluteFill style={{ background: C.creme }}>
        <CremeBackground frame={quadro} rays raysColor={C.cremeDeep} raysCenter={[540, 900]} raysOpacity={0.5} enfeites={false} />
        <Toldo />
        {conteudo}
        <LegendaPop t={t} />
      </AbsoluteFill>
    );
  };
  return { Episodio, quadros: D.cena.quadros, fps: FPS };
};
