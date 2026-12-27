import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, W } from "../config/theme";
import { CremeBackground } from "../components/Decor";
import { SearchIcon } from "../components/AppIcons";
import { BreadIcon } from "../components/Icons";
import { ShopChar } from "../components/Town";
import { Twinkles } from "../components/Particles";
import { Pertim, PertimRig } from "../personagem/Pertim";
import type { Expressao, Pose } from "../personagem/logica";
import { bocaNoQuadro, piscadaEm, respiracao, Visemas } from "../personagem/rig";
import { clamp01, inCubic, inOut, outBack, outCubic } from "../pedir-no-uaipertim/efeitos";
import { FONTE } from "../quiz/QuizMineiro";
import { Hamburguer, PizzaInteira } from "../o-que-voces-querem/OQueVocesQuerem";
import { CARTAS, Carta3D, Cartinha, CelularStatus, Estrela, Frente, IconePagar, Mov, PaoDeQueijo, Relogio, Verso } from "./Cartas";
import LAYOUT from "../../reels/que-tipo-de-cliente/layout.json";
import CENA from "../../reels/que-tipo-de-cliente/dados/cena.json";
import VISEMAS from "../../reels/que-tipo-de-cliente/dados/visemas.json";
import LEGENDA from "../../reels/que-tipo-de-cliente/dados/legenda.json";

// REEL "QUE TIPO DE CLIENTE OCÊ É?" (1080×1920, 30 fps): o público se reconhece em 5 cartas colecionáveis. Cada carta vira em 3D
// e mostra um tipo de cliente, a mania dele e o superpoder que o UaiPertim dá.
//   1 gancho:    "QUAL É A SUA CARTA?", o título, as 5 cartas viradas em leque e o Pertim curioso (completo já no quadro 0);
//   2 ansioso:   a carta do meio cresce do leque e vira; o celular vibra com os "já saiu?"; sai voando para a esquerda;
//   3 curioso:   vem da direita virando; o cardápio, as fotos e os preços passam sob a lupa; sai caindo para trás;
//   4 caçador:   cai do alto virando feito moeda; os pães de queijo viram cupom; sai encolhendo num giro;
//   5 apressado: passa voando da esquerda, com duas voltas; o Pertim corre sorrindo; sai disparada para a direita;
//   6 indeciso:  sobe de baixo, começa a virar, desiste e vira; Pix, cartão e entrega giram em volta do Pertim;
//   7 fecho:     as 5 cartas em leque, a logo, @uaipertim, "Em breve no Glória" e "Comenta e marca um amigo".
// Os tempos vêm de reels/que-tipo-de-cliente/dados/ (scripts/preparar.py, amarrados às palavras da voz); as posições, do layout.json.
// O Pertim nunca aparece bravo, triste ou estressado: a expressão "apressado" (careta e suor) NÃO é usada, nem no Apressado.
// `mascara` (QA): "legenda" = só a legenda, branca; "conteudo" = tudo menos o fundo e a legenda.

export type QueTipoProps = { mascara?: "legenda" | "conteudo" };
const L = LAYOUT, EV = CENA.eventos, FPS = CENA.fps, S = CENA.cenas;
const T = [...S.map((c) => c.t0), CENA.duracao];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const entre = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const mola = (t: number, t0: number, dur = 0.35, s = 1.9) => (t < t0 ? 0 : outBack(Math.min(1, (t - t0) / dur), s));
const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: x, top: y, ...extra });
const mistura = (a: number, b: number, u: number) => a + (b - a) * u;

// ================================================================ o Pertim
const VB: Record<string, [number, number]> = { parado: [240, 270] };
const falandoEm = (t: number) => S.some((c) => t >= c.voz_t0 - 0.02 && t <= c.voz_t1 + 0.04);
type Ator = { pose: Pose; expr: Expressao; aceno?: number; quique?: number; olhar?: [number, number]; giro?: number };
const PertimEm: React.FC<Ator & { t: number; quadro: number; cx: number; base: number; altura: number; desde?: number }> = ({ t, quadro, pose, expr, cx, base, altura, desde = -9, aceno, quique, olhar = [0, 0], giro = 0 }) => {
  const h = altura * (1 + 0.07 * Math.sin(Math.PI * entre(t, desde, desde + 0.25)));
  const [vw, vh] = VB[pose] ?? [280, 284], w = (h * vw) / vh;
  const rig: PertimRig = { ...respiracao(t), quique, piscada: piscadaEm(CENA.piscadas, t, CENA.piscada_dur), olhar, centro: true,
    aceno: aceno ?? (pose === "acenando" ? 12 * Math.sin(t * 9) : pose === "apontando" ? -50 + 6 * Math.sin(t * 5) : 0) };
  // fora da fala, sempre o sorriso; e a boca fechada do M/B/P (um traço reto, que parece sério) também vira sorriso
  const boca = bocaNoQuadro(VISEMAS as Visemas, quadro, falandoEm(t));
  return (
    <div style={abs(cx - w / 2, base - h, { width: w, height: h, transform: `rotate(${giro}deg)`, transformOrigin: "50% 95%" })}>
      <Pertim v={1} pose={pose} expr={expr} mouth={!boca || boca === "MBP" ? "sorriso" : boca} altura={h} rig={rig} />
    </div>
  );
};

// ================================================================ as ilustrações das cartas (744 de largura)
const AW = 744;
const Fala: React.FC<{ x: number; y: number; txt: string; fundo: string; cor: string; k: number; rz: number; lado: "e" | "d"; s?: number }> = ({ x, y, txt, fundo, cor, k, rz, lado, s = 40 }) =>
  k <= 0.01 ? null : (
    <div style={abs(x, y, { transform: `scale(${k}) rotate(${rz}deg)`, transformOrigin: lado === "e" ? "100% 100%" : "0% 100%" })}>
      <div style={{ position: "relative" }}>
        <svg width={34} height={30} viewBox="0 0 34 30" style={{ position: "absolute", bottom: -20, [lado === "e" ? "right" : "left"]: 24, transform: lado === "e" ? undefined : "scaleX(-1)" }}><path d="M0 0 H28 L34 30 Z" fill={C.tinta} /></svg>
        <div style={{ position: "relative", background: fundo, border: `5px solid ${C.tinta}`, borderRadius: 24, padding: "12px 24px", fontFamily: FONT, fontWeight: W.black, fontSize: s, lineHeight: 1.1, color: cor, whiteSpace: "nowrap" }}>{txt}</div>
      </div>
    </div>
  );
// um balão que pula de tempos em tempos (nunca some depois de entrar)
const pulinho = (t: number, t0: number, fase: number, per = 1.7) => { const k = mola(t, t0, 0.3, 1.3); const u = ((t - t0 - fase) % per) / 0.28; return k * (1 + (t > t0 + 0.4 && u > 0 && u < 1 ? 0.06 * Math.sin(Math.PI * u) : 0)); };

const ArteAnsioso: React.FC<{ t: number }> = ({ t }) => {
  const E = EV.ansioso, b = E.baloes;
  const vib = Math.sin(t * 5.2) > -0.35 ? 1 : 0;
  const feitos = 1 + 3 * entre(t, E.poder, E.poder + 3.2);
  return (
    <>
      {[0, 1].map((i) => { const u = (t * 1.6 + i / 2) % 1; return <div key={i} style={abs(AW / 2 - 110 - 40 * u, 126 - 110 - 40 * u, { width: 220 + 80 * u, height: 220 + 80 * u, borderRadius: "50%", border: `7px solid ${C.coral}`, opacity: 0.5 * (1 - u) * vib, boxSizing: "border-box" })} />; })}
      <div style={abs(AW / 2 - 66, 16, { transform: `translateX(${vib * 5 * Math.sin(t * 70)}px) rotate(${vib * 3 * Math.sin(t * 58)}deg)` })}><CelularStatus h={220} feitos={feitos} /></div>
      <Fala x={34} y={26} txt="já saiu?" fundo={C.amarelo} cor={C.tinta} k={pulinho(t, b, 0)} rz={-5} lado="e" />
      <Fala x={474} y={24} txt="já saiu?!" fundo={C.coral} cor="#fff" k={pulinho(t, b + 0.45, 0.5)} rz={5} lado="d" />
      <Fala x={24} y={142} txt="e agora?" fundo="#fff" cor={C.coral} k={pulinho(t, b + 0.9, 0.9)} rz={4} lado="e" />
      <Fala x={484} y={146} txt="já saiu?" fundo="#fff" cor={C.tinta} k={pulinho(t, b + 1.35, 1.3)} rz={-4} lado="d" />
    </>
  );
};

export const Acai: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><path d="M18 38 H82 L73 92 Q72 97 67 97 H33 Q28 97 27 92 Z" fill="#5B2A6B" /><path d="M20 50 H80 L79 58 H21 Z" fill="#7B3F8E" /><ellipse cx="50" cy="37" rx="36" ry="15" fill="#6D3480" /><circle cx="36" cy="32" r="9" fill="#FFE8A8" /><circle cx="55" cy="28" r="9" fill="#FFE8A8" /><circle cx="68" cy="36" r="6" fill={C.coral} /><path d="M72 30 L84 4" stroke={C.verde} strokeWidth="6" strokeLinecap="round" /></svg>
);
const ITENS: Array<[string, string, React.ReactNode, string]> = [
  ["Hambúrguer", "R$ 25", <Hamburguer key="h" s={128} />, "#FFE2B0"], ["Pizza", "R$ 40", <PizzaInteira key="p" s={118} falta={false} />, "#FBD9CC"],
  ["Pão", "R$ 6", <BreadIcon key="b" size={122} />, "#FFE9C4"], ["Açaí", "R$ 15", <Acai key="a" s={116} />, "#E9DCEF"],
];
const ArteCurioso: React.FC<{ t: number }> = ({ t }) => {
  const w = 262, passo = w + 20, desl = ((t - T[2]) * 74) % (passo * ITENS.length);
  const lx = AW / 2 - 70 + 210 * Math.sin(t * 1.15), ly = 22 + 14 * Math.sin(t * 2.3);
  return (
    <>
      {Array.from({ length: ITENS.length * 2 + 1 }).map((_, i) => {
        const x = i * passo - desl + 16;
        if (x < -w - 10 || x > AW + 10) return null;
        const [nome, preco, ic, bg] = ITENS[i % ITENS.length];
        return (
          <div key={i} style={abs(x, 14, { width: w, height: 218, borderRadius: 24, background: "#fff", border: "4px solid #EADBC6", boxSizing: "border-box", overflow: "hidden" })}>
            <div style={{ height: 116, background: bg, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}><div style={{ transform: "scale(0.86)", display: "flex" }}>{ic}</div></div>
            <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: W.extraBold, fontSize: 30, lineHeight: "40px", marginTop: 4, color: C.tinta, letterSpacing: -0.6 }}>{nome}</div>
            <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: 36, lineHeight: "42px", color: C.verdeDark }}>{preco}</div>
          </div>
        );
      })}
      <div style={abs(lx, ly, { filter: "drop-shadow(0 8px 8px rgba(34,28,25,0.25))", transform: `rotate(${8 * Math.sin(t * 1.9)}deg)` })}><SearchIcon size={104} color={C.coral} /></div>
      <div style={abs(0, 242, { width: AW - 8, display: "flex", justifyContent: "center" })}><div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 999, padding: "3px 24px", fontFamily: FONT, fontWeight: W.extraBold, fontSize: 28, lineHeight: "38px", color: "#5A4E47", whiteSpace: "nowrap" }}>Lojas e valores ilustrativos</div></div>
    </>
  );
};

const Cupom: React.FC<{ w: number; mini?: boolean }> = ({ w, mini }) => {
  const h = w * 0.58, r = w * 0.09;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: w * 0.07, background: C.verde, boxShadow: `0 ${w * 0.03}px 0 ${C.verdeDark}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: w * 0.035, border: `${Math.max(3, w * 0.012)}px dashed rgba(255,255,255,0.75)`, borderRadius: w * 0.05 }} />
      {[-r, w - r].map((x) => <div key={x} style={abs(x, h / 2 - r, { width: 2 * r, height: 2 * r, borderRadius: "50%", background: "#F7EBDA" })} />)}
      {mini ? <span style={{ fontFamily: FONT, fontWeight: W.black, fontSize: w * 0.42, lineHeight: 1, color: "#fff" }}>%</span> : (
        <>
          <span style={{ fontFamily: FONT, fontWeight: W.black, fontSize: 50, lineHeight: 1.1, letterSpacing: -0.5, color: "#fff" }}>CUPOM</span>
          <span style={{ fontFamily: FONT, fontWeight: W.extraBold, fontSize: 29, lineHeight: 1.2, color: "#FFE9B8" }}>de desconto</span>
        </>
      )}
    </div>
  );
};
const ArteCacador: React.FC<{ t: number }> = ({ t }) => {
  const per = 0.95, t0 = T[3] + 0.9;
  const out: React.ReactNode[] = [];
  let pulso = 0;
  for (let i = 0; i < 12; i++) {
    const u = (t - t0 - i * per) / 1.5;
    if (u > 1 && u < 1.2) pulso = Math.sin(Math.PI * (u - 1) / 0.2);
    if (u <= 0 || u >= 1) continue;
    const x = mistura(150, 556, u), y = 196 - 122 * Math.sin(Math.PI * u) - 24 * u, g = 180 * inOut(entre(u, 0.3, 0.7));
    out.push(<div key={i} style={abs(x - 55, y - 45, { width: 110, height: 90, display: "flex", alignItems: "center", justifyContent: "center", transform: `perspective(700px) rotateY(${g > 90 ? g - 180 : g}deg) scale(${u > 0.86 ? 1 - (u - 0.86) * 4 : 1})` })}>{g > 90 ? <Cupom w={112} mini /> : <PaoDeQueijo s={108} />}</div>);
  }
  const forte = 1 + 0.12 * Math.sin(Math.PI * entre(t, EV.cacador.cupom, EV.cacador.cupom + 0.6));
  return (
    <>
      {/* a pilha de pães, fumegando */}
      <div style={abs(26, 176, {})}><PaoDeQueijo s={130} /></div><div style={abs(138, 184, {})}><PaoDeQueijo s={122} /></div>
      <div style={abs(80, 112, { transform: `rotate(${3 * Math.sin(t * 3)}deg)` })}><PaoDeQueijo s={136} vapor={t} /></div>
      {out}
      <div style={abs(418, 82, { transform: `rotate(${-5 + 2 * Math.sin(t * 2.4)}deg) scale(${(1 + 0.07 * pulso) * forte})` })}><Cupom w={296} /></div>
    </>
  );
};

const ArteApressado: React.FC<{ t: number }> = ({ t }) => {
  const per = 1.25, u = ((t - T[4]) % per) / per, k = mola(t, T[4] + 0.9, 0.35, 2.2);
  const bal = 1 + 0.1 * Math.sin(Math.PI * entre(t, EV.apressado.balcao, EV.apressado.balcao + 0.5));
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => { const v = (t * (1.5 + 0.2 * i) + i * 0.37) % 1; return <div key={i} style={abs(AW - v * (AW + 260), 34 + i * 56, { width: 130 + 26 * i, height: 9, borderRadius: 5, background: C.coral, opacity: 0.28 })} />; })}
      <div style={abs(54, 8, {})}><ShopChar kind="loja" width={216} mood="happy" look={[0.6, 0.1]} lit={1} awning={0.3 + 0.2 * Math.sin(t * 3)} /></div>
      {/* a sacolinha saindo do balcão */}
      <div style={abs(mistura(230, 640, outCubic(u)), 206 - 26 * Math.abs(Math.sin(u * Math.PI * 3)), { opacity: Math.min(1, u * 8, (1 - u) * 5), transform: `rotate(${8 * Math.sin(u * 12)}deg)` })}><IconePagar tipo="entrega" s={82} /></div>
      <div style={abs(340, 40, { transform: `scale(${k * bal}) rotate(${-3 + 1.5 * Math.sin(t * 3)}deg)` })}>
        <div style={{ background: C.verde, borderRadius: 30, boxShadow: `0 9px 0 ${C.verdeDark}`, padding: "20px 34px", display: "flex", alignItems: "center", gap: 20, fontFamily: FONT, fontWeight: W.black, fontSize: 44, lineHeight: 1.1, color: "#fff", whiteSpace: "nowrap" }}>
          <svg width={54} height={54} viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#fff" /><path d="M6.5 12.5 L10.4 16.4 L17.5 8.4" stroke={C.verde} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div>Retirada<br />no balcão</div>
        </div>
      </div>
    </>
  );
};

const ArteIndeciso: React.FC<{ t: number }> = ({ t }) => {
  const E = EV.indeciso, b = E.mania;
  return (
    <>
      <div style={abs(AW / 2 - 110, 36, { transform: `rotate(${2 * Math.sin(t * 3)}deg)` })}><Relogio s={212} volta={(t - T[5]) * 190} /></div>
      <Fala x={46} y={34} txt="esse?" fundo={C.amarelo} cor={C.tinta} k={pulinho(t, b, 0)} rz={-5} lado="e" s={44} />
      <Fala x={476} y={36} txt="ou esse?" fundo={C.coral} cor="#fff" k={pulinho(t, b + 0.5, 0.5)} rz={5} lado="d" s={42} />
      <Fala x={40} y={168} txt="hmm…" fundo="#fff" cor={C.verdeDark} k={pulinho(t, b + 1, 0.9)} rz={4} lado="e" s={44} />
      <Fala x={484} y={172} txt="e agora?" fundo="#fff" cor={C.tinta} k={pulinho(t, b + 1.5, 1.3)} rz={-4} lado="d" />
    </>
  );
};
const ARTES = [ArteAnsioso, ArteCurioso, ArteCacador, ArteApressado, ArteIndeciso];
const TOPO = [294, 250, 250, 250, 250];

// ================================================================ os movimentos: cada carta entra e sai de um jeito
const DE = 0.25;      // a carta começa a entrar um pouco antes do corte
const FIM = 0.32;     // e começa a sair um pouco antes do próximo
const respiro = (t: number): Mov => ({ y: 5 * Math.sin(t * 1.9), rz: 0.5 * Math.sin(t * 1.3), tomba: [2.2 * Math.sin(t * 1.6), 3.2 * Math.sin(t * 1.15)] });
const movimento = (n: number, t: number): Mov => {
  const a = T[n + 1] - DE, e = t - a, r = respiro(t);
  const s = entre(t, T[n + 2] - FIM, T[n + 2] + 0.12), k = inCubic(s);
  const m: Mov = { ...r };
  if (n === 0) {        // cresce da carta do meio do leque e vira
    const u = outBack(entre(e, 0, 0.6), 1.2);
    Object.assign(m, { s: mistura(0.27, 1, u), y: mistura(150, r.y!, u), giro: 180 * (1 - outBack(entre(e, 0.28, 0.95), 1.1)), rz: r.rz! + 5 * Math.sin(e * 38) * (1 - entre(e, 0.2, 1)) });
    if (s > 0) Object.assign(m, { x: -1150 * k, y: -260 * k, rz: -34 * k });
  } else if (n === 1) { // vem da direita, virando
    const u = outCubic(entre(e, 0, 0.65));
    Object.assign(m, { x: 1120 * (1 - u), rz: 16 * (1 - u) + r.rz!, giro: -180 * (1 - outBack(entre(e, 0.12, 0.95), 1.1)) });
    if (s > 0) Object.assign(m, { y: 1500 * k, tomba: [-70 * k, 0], s: 1 - 0.25 * k });
  } else if (n === 2) { // cai do alto virando feito moeda
    const u = outBack(entre(e, 0, 0.6), 1.3);
    Object.assign(m, { y: mistura(-1150, r.y!, u), eixo: "X", giro: 540 * (1 - outCubic(entre(e, 0, 0.95))) });
    if (s > 0) Object.assign(m, { s: 1 - 0.96 * k, rz: 300 * k, y: 180 * k });
  } else if (n === 3) { // passa voando da esquerda, com volta e meia
    const u = outBack(entre(e, 0, 0.5), 0.9);
    Object.assign(m, { x: -1250 * (1 - u), skew: 16 * (1 - outCubic(entre(e, 0, 0.6))), giro: 540 * (1 - outCubic(entre(e, 0, 0.85))) });
    if (s > 0) Object.assign(m, { x: 1300 * k, skew: -18 * Math.min(1, s * 2) });
  } else {              // sobe, começa a virar, desiste e vira
    const u = outBack(entre(e, 0, 0.5), 1.1);
    const g = e < 0.45 ? 180 : e < 0.7 ? 180 - 70 * inOut(entre(e, 0.45, 0.7)) : e < 0.92 ? 110 + 45 * inOut(entre(e, 0.7, 0.92)) : 155 * (1 - outBack(entre(e, 0.92, 1.4), 1.2));
    Object.assign(m, { y: mistura(1400, r.y!, u), giro: g, rz: r.rz! + 4 * Math.sin(e * 9) * (1 - entre(e, 0.9, 1.5)) });
    if (s > 0) Object.assign(m, { s: 1 - 0.8 * k, y: -230 * k });
  }
  return m;
};
const CartaCena: React.FC<{ n: number; t: number }> = ({ n, t }) => {
  if (t < T[n + 1] - DE || t > T[n + 2] + 0.12) return null;
  const e = t - (T[n + 1] - DE), E = EV[CARTAS[n].tipo], Arte = ARTES[n], K = L.carta;
  // o brilho: logo depois da virada e de novo a cada 3,4 s
  const b0 = n === 4 ? 1.45 : 0.95, br = e < b0 ? 0 : ((e - b0) % 3.4) / 1.0;
  return <Carta3D x={K.x} y={K.y} w={K.w} h={K.h} mov={movimento(n, t)} verso={<Verso w={K.w} h={K.h} />}
    frente={<Frente n={n} w={K.w} h={K.h} arte={<Arte t={t} />} topoArte={TOPO[n]} mania={entre(t, E.mania - 0.1, E.mania + 0.15)} poder={mola(t, E.poder, 0.35, 1.8)} brilho={br} t={t} />} />;
};

// ================================================================ 1 · gancho
const Pilula: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: s * 0.4, background: C.coral, borderRadius: 999, padding: `${s * 0.42}px ${s * 0.95}px`, boxShadow: `0 ${s * 0.19}px 0 ${C.coralDark}`, fontFamily: FONTE, fontWeight: W.black, fontSize: s, lineHeight: 1.05, color: "#fff", whiteSpace: "nowrap" }}>{children}</div>
);
const Gancho: React.FC<{ t: number }> = ({ t }) => {
  if (t >= T[1] + 0.1) return null;
  const G = L.gancho, s = inCubic(entre(t, T[1] - DE, T[1] + 0.08));
  const cw = 226, ch = 322;
  return (
    <>
      <div style={abs(0, 0, { width: 1080, transform: `translateY(${-640 * s}px)` })}>
        <div style={abs(0, G.selo.y, { width: 1080, display: "flex", justifyContent: "center", transform: `scale(${1 + 0.025 * Math.sin(t * 5)})` })}><Pilula s={40}><Estrela s={44} />QUAL É A SUA CARTA?</Pilula></div>
        <div style={abs(0, G.titulo.y, { width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: G.titulo.size, lineHeight: 1.06, letterSpacing: -3, wordSpacing: 10, color: C.tinta })}>
          <div>Que tipo de</div>
          <div style={{ position: "relative", display: "inline-block" }}>
            <svg width="100%" height={34} viewBox="0 0 600 34" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: -26 }}><path d="M10 20 C150 6 380 10 590 14" stroke={C.amarelo} strokeWidth="16" strokeLinecap="round" fill="none" strokeDasharray="620" strokeDashoffset={0} /></svg>
            <span style={{ position: "relative" }}><span style={{ display: "inline-block", color: C.coral, transform: `scale(${1 + 0.04 * Math.sin(Math.PI * entre(t, EV.gancho.cliente, EV.gancho.cliente + 0.45))})` }}>cliente</span> ocê é?</span>
          </div>
        </div>
      </div>
      {[0, 4, 1, 3, 2].map((i) => {
        const d = i - 2;
        if (i === 2 && t >= T[1] - DE) return null;       // a do meio vira a carta 1
        const onda = Math.max(0, Math.sin(t * 5 - i * 0.8));
        const x = G.leque.cx + d * 132 + d * 620 * s, y = G.leque.cy + 16 * d * d - 20 * onda + 260 * s;
        return <div key={i} style={abs(x - cw / 2, y - ch / 2, { transform: `rotate(${d * 11 + 1.5 * Math.sin(t * 2 + i) + d * 30 * s}deg)` })}><Verso w={cw} h={ch} brilho={((t + 0.5 - i * 0.16) % 2.2) / 0.8} /></div>;
      })}
    </>
  );
};

// ================================================================ as reações do Pertim
const ORBITA: Array<["pix" | "cartao" | "entrega", string]> = [["pix", "Pix"], ["cartao", "Cartão"], ["entrega", "Na entrega"]];
const angulo = (i: number, t: number) => (i * 2 * Math.PI) / 3 + (t - T[5]) * 1.05 + 0.04;
const Orbita: React.FC<{ t: number; frente: boolean }> = ({ t, frente }) => {
  if (t < T[5] || t > T[6]) return null;
  const E = EV.indeciso, sai = entre(t, T[6] - 0.3, T[6]);
  return (
    <>
      {ORBITA.map(([tipo, txt], i) => {
        const a = angulo(i, t), sn = Math.sin(a), k = mola(t, T[5] + 0.7 + 0.12 * i, 0.4, 2) * (1 - sai);
        if (k <= 0.01 || (sn > 0) !== frente) return null;
        const dito = E[tipo as "pix"], ac = t >= dito ? 0.16 * Math.sin(Math.PI * entre(t, dito, dito + 0.6)) : 0, on = t >= dito;
        return (
          <div key={tipo} style={abs(508 + 272 * Math.cos(a) - 200, 1264 + 52 * sn - 45, { width: 400, height: 90, display: "flex", justifyContent: "center", alignItems: "center", transform: `scale(${k * (0.93 + 0.09 * sn + ac)})` })}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#fff", border: `6px solid ${on ? C.verde : "#EADBC6"}`, boxShadow: `0 8px 0 ${on ? C.verdeDark : "#E2CDB2"}`, borderRadius: 30, padding: "10px 24px 10px 18px", fontFamily: FONT, fontWeight: W.black, fontSize: 38, lineHeight: 1.1, color: C.tinta, whiteSpace: "nowrap" }}><IconePagar tipo={tipo} s={52} />{txt}</div>
          </div>
        );
      })}
    </>
  );
};
const PertimCena: React.FC<{ t: number; quadro: number }> = ({ t, quadro }) => {
  const P = L.pertim;
  let n = 0;
  T.slice(0, 7).forEach((x, i) => { if (t >= x) n = i; });
  const v = <A extends Ator>(a: A, desde: number, extra: Partial<{ cx: number; base: number; altura: number }> = {}) => <PertimEm t={t} quadro={quadro} {...P.carta} {...a} {...extra} desde={desde} />;
  if (n === 0) return <PertimEm t={t} quadro={quadro} pose="parado" expr="curioso" {...P.gancho} />;
  if (n === 1) return t < EV.ansioso.poder ? v({ pose: "parado", expr: "surpreso", quique: -9 * Math.abs(Math.sin(t * 8)) }, T[1]) : v({ pose: "apontando", expr: "sorrindo" }, EV.ansioso.poder);
  if (n === 2) return t < EV.curioso.poder ? v({ pose: "parado", expr: "curioso", olhar: [0.6 * Math.sin(t * 1.6), -0.5], giro: 4 * Math.sin(t * 1.6) }, T[2]) : v({ pose: "apontando", expr: "alegre" }, EV.curioso.poder);
  if (n === 3) return t < EV.cacador.poder ? v({ pose: "parado", expr: "sorrindo", olhar: [0.2, -0.8] }, T[3]) : v({ pose: "comemorando", expr: t < EV.cacador.cupom ? "sorrindo" : "piscadinha", quique: -10 * Math.abs(Math.sin(t * 5)) }, EV.cacador.poder);
  if (n === 4) {        // corre no lugar, sorrindo, indo e voltando um pouco na tela; entra e sai correndo
    const e = outCubic(entre(t, T[4], T[4] + 0.6)), s = inCubic(entre(t, T[5] - 0.35, T[5]));
    return v({ pose: "correndo", expr: "sorrindo", quique: -13 * Math.abs(Math.sin(t * 10.5)), giro: 2.5 * Math.sin(t * 10.5) }, -9, { cx: mistura(-240, 520 + 46 * Math.sin(t * 1.7), e) + 900 * s });
  }
  if (n === 5) return v({ pose: "parado", expr: t < EV.indeciso.poder ? "pensativo" : "sorrindo", olhar: [Math.cos(angulo(Math.floor((t - T[5]) / 0.9) % 3, t)), 0.35], giro: 3 * Math.sin(t * 2.2) }, T[5], { base: 1338, altura: 292 });
  return <PertimEm t={t} quadro={quadro} pose="acenando" expr={t >= EV.fecho.pisca ? "piscadinha" : "sorrindo"} {...P.fecho} desde={T[6]} />;
};

// ================================================================ 7 · fecho
const Fecho: React.FC<{ t: number }> = ({ t }) => {
  if (t < T[6] - 0.1) return null;
  const E = EV.fecho, F = L.fecho, cw = 176, ch = 250;
  const eLogo = interpolate(t, [E.logo.entra, E.logo.parada], [0, 1], clamp), kLogo = eLogo >= 1 ? 1 : outBack(eLogo / 0.85, 1.9);
  const eb = mola(t, E.embreve, 0.32, 2), ct = mola(t, E.cta, 0.35, 0.7);
  const pos = (i: number) => {
    const d = i - 2, k = outBack(entre(t, T[6] - 0.05 + 0.05 * Math.abs(d), T[6] + 0.45 + 0.05 * Math.abs(d)), 1.3), onda = Math.max(0, Math.sin(t * 3.4 - i * 0.7));
    return { d, k, x: F.leque.cx + d * 158 * k, y: F.leque.cy + 11 * d * d * k - 10 * onda };
  };
  return (
    <>
      {[0, 4, 1, 3, 2].map((i) => { const { d, k, x, y } = pos(i); return k <= 0.01 ? null : <div key={i} style={abs(x - cw / 2, y - ch / 2, { transform: `rotate(${d * 8 * k}deg) scale(${Math.min(1.1, k)})` })}><Cartinha n={i} w={cw} h={ch} t={t} numero={false} /></div>; })}
      {/* os nomes, em etiquetas alternadas (embaixo e em cima) para ficarem grandes */}
      {CARTAS.map((c, i) => {
        const { d, x, y } = pos(i), k = mola(t, T[6] + 0.35 + 0.07 * i, 0.3, 2.2), cima = i % 2 === 1;
        return k <= 0.01 ? null : <div key={c.tipo} style={abs(x - 150 + (cima ? 0 : d * -5), y + (cima ? -ch / 2 - 34 : ch / 2 - 40), { width: 300, display: "flex", justifyContent: "center", transform: `scale(${k})` })}>
          <div style={{ background: C.tinta, borderRadius: 999, padding: "8px 22px", fontFamily: FONT, fontWeight: W.black, fontSize: 35, lineHeight: 1.15, color: "#fff", whiteSpace: "nowrap", letterSpacing: -0.4 }}>{c.curto}</div></div>;
      })}
      {eLogo > 0 && <div style={abs(F.logo.cx - F.logo.d / 2, F.logo.cy - F.logo.d / 2, { width: F.logo.d, height: F.logo.d, transform: `scale(${kLogo})`, opacity: Math.min(1, eLogo * 4), filter: "drop-shadow(0 14px 22px rgba(198,58,23,0.3))" })}><Img src={staticFile("img/uaipertim_logo.png")} style={{ width: "100%", height: "100%" }} /></div>}
      {eLogo > 0 && <div style={abs(0, F.arroba.y, { width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: 60, lineHeight: 1.15, color: C.coral, letterSpacing: -1, opacity: Math.min(1, eLogo * 3) })}>@uaipertim</div>}
      {eb > 0.01 && <div style={abs(0, F.embreve.y, { width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: 52, lineHeight: 1.15, color: C.tinta, letterSpacing: -0.8, transform: `scale(${eb})` })}>Em breve no Glória</div>}
      {ct > 0.01 && <div style={abs(0, F.cta.y, { width: 1080, display: "flex", justifyContent: "center", transform: `scale(${ct * (1 + 0.02 * Math.sin(t * 5))})` })}><Pilula s={42}>Comenta e marca um amigo 👇</Pilula></div>}
    </>
  );
};

// ================================================================ o toldo e a legenda (os da série)
export const Toldo: React.FC = () => {
  const n = 12, sw = 1080 / n, h = 92;
  return (
    <svg width={1080} height={h + 40} style={abs(0, 0)}>
      {Array.from({ length: n }).map((_, i) => <path key={i} d={`M${i * sw} 0 H${(i + 1) * sw} V${h} A${sw / 2} ${sw / 2.6} 0 0 1 ${i * sw} ${h} Z`} fill={i % 2 ? C.creme : C.coral} />)}
      <rect x={0} y={0} width={1080} height={14} fill={C.coralDark} />
    </svg>
  );
};
export type PalavraPop = { w: string; t0: number; ate: number; chave?: boolean };
export type BlocoPop = { cena: number; t0: number; t1: number; size: number; linhas: PalavraPop[][] };
const ESCALA_ATIVA = 1.12, MARGEM = 0.24;
export const PalavraPopV: React.FC<{ p: PalavraPop; t: number; size: number; branca?: boolean }> = ({ p, t, size, branca }) => {
  const entrou = t >= p.t0, ativa = entrou && t < p.ate;
  const s = !entrou ? 0.001 : outBack(entre(t, p.t0, p.t0 + 0.2), 1.2) * (ativa ? ESCALA_ATIVA : 1);
  const ouro = ativa || p.chave;
  const fill: React.CSSProperties = branca ? { color: "#fff" } : ouro ? { backgroundImage: `linear-gradient(180deg, ${C.amarelo} 25%, #F08A00 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : { color: "#fff" };
  return (
    <span style={{ position: "relative", display: "inline-block", margin: `0 ${size * MARGEM}px`, fontSize: size * ESCALA_ATIVA }}>
      <span style={{ visibility: "hidden" }}>{p.w}</span>
      <span style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", fontSize: size }}>
        <span style={{ position: "relative", display: "inline-block", transform: `scale(${s})`, transformOrigin: "50% 75%", opacity: entrou ? 1 : 0 }}>
          <span style={{ position: "relative", WebkitTextStroke: `${size * 0.24}px ${branca ? "#fff" : C.tinta}`, color: branca ? "#fff" : C.tinta, filter: branca ? undefined : "drop-shadow(0 6px 0 rgba(34,28,25,0.4))" }}>{p.w}</span>
          <span style={{ position: "absolute", left: 0, top: 0, ...fill }}>{p.w}</span>
        </span>
      </span>
    </span>
  );
};
const LegendaPop: React.FC<{ t: number; branca?: boolean }> = ({ t, branca }) => {
  const LG = L.legenda_pop;
  const b = (LEGENDA.blocos as BlocoPop[]).find((x) => t >= x.t0 && t < x.t1);
  if (!b) return null;
  const lh = b.size === LG.size ? LG.linha : LG.linha2;
  return (
    <div style={abs(LG.cx - LG.maxW / 2, LG.top, { width: LG.maxW, textAlign: "center", fontFamily: FONT, fontWeight: W.extraBold, fontSize: b.size, lineHeight: `${lh}px` })}>
      {b.linhas.map((l, i) => <div key={i} style={{ whiteSpace: "nowrap" }}>{l.map((p, j) => <PalavraPopV key={j} p={p} t={t} size={b.size} branca={branca} />)}</div>)}
    </div>
  );
};

// ================================================================ a montagem
export const QueTipoDeCliente: React.FC<QueTipoProps> = ({ mascara }) => {
  const quadro = useCurrentFrame(), t = quadro / FPS;
  if (mascara === "legenda") return <AbsoluteFill><LegendaPop t={t} branca /></AbsoluteFill>;
  const conteudo = (
    <>
      <Twinkles frame={quadro} seed="qtc-a" points={[[62, 300], [1010, 560], [70, 1100], [930, 1300]]} size={34} />
      <Twinkles frame={quadro} seed="qtc-b" points={[[1016, 260], [64, 700], [150, 1310], [900, 1130]]} size={30} color={C.coral} />
      <Orbita t={t} frente={false} />
      <PertimCena t={t} quadro={quadro} />
      <Orbita t={t} frente />
      <Gancho t={t} />
      {CARTAS.map((c, n) => <CartaCena key={c.tipo} n={n} t={t} />)}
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
export const QTC = { duracao: CENA.quadros, fps: FPS };
