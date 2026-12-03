import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, W } from "../config/theme";
import { CremeBackground } from "../components/Decor";
import { StarShape, Twinkles } from "../components/Particles";
import { Pertim, PertimRig } from "../personagem/Pertim";
import type { Expressao, Pose } from "../personagem/logica";
import { bocaNoQuadro, piscadaEm, respiracao, Visemas } from "../personagem/rig";
import { clamp01, inOut, outBack, outCubic } from "../pedir-no-uaipertim/efeitos";
import { FONTE } from "../quiz/QuizMineiro";
import LAYOUT from "../../reels/o-que-voces-querem/layout.json";
import CENA from "../../reels/o-que-voces-querem/dados/cena.json";
import VISEMAS from "../../reels/o-que-voces-querem/dados/visemas.json";
import LEGENDA from "../../reels/o-que-voces-querem/dados/legenda.json";

// REEL "O QUE OCÊS QUEREM ENCONTRAR NO UAIPERTIM?" (1080×1920, 30 fps): a resposta aos Stories "O Glória pertim". Devolve as
// SUGESTÕES DO PÚBLICO (hamburgueria, pizzaria, farmácia) para continuar a conversa e puxar nomes de comércios.
// REGRA: as categorias são sugestões, nunca lojas participantes. Nada de telas do app, loja, cardápio, preço, nome de loja (nem
// fictícia), "disponível" ou "já tem": cada categoria é só uma ilustração, com o balão "Sugestão de vocês".
// A voz, a linha do tempo (todo corte numa batida da trilha animada, 120 BPM) e a mixagem vêm do pipeline do Explica, Sô!
// (reels/o-que-voces-querem/roteiro.json); os tempos, de reels/o-que-voces-querem/dados/ (scripts/preparar.py).
//   1 abertura:     já no quadro 0, a pergunta no alto e o Pertim com o celular (a caixinha dos Stories); as respostas chovem;
//   2 ponte:        o selo "Vocês pediram:"; as respostas se juntam numa pilha ("Apareceu nos Stories");
//   3 hamburgueria: "Sugestão de vocês" · o hambúrguer gigante; o Pertim abre a boca em "encher";
//   4 pizzaria:     "Sugestão de vocês" · a fatia sai da pizza e o queijo estica;
//   5 farmácia:     "Sugestão de vocês" · a cruz verde e a sacolinha;
//   6 fecho:        "E você, qual comércio do Glória gostaria de ver por aqui?", os 3 ícones juntos e o 4º espaço com "?"
//                   pulsando; a logo, @uaipertim, "Em breve em São João Batista do Glória" e "Conta nos comentários 👇".
// O Pertim sempre olha para a câmera e nunca aparece bravo. A legenda é a da série (LegendaPop), em x 110–906.
// `mascara` (só para o QA): "legenda" = só a legenda, branca; "conteudo" = tudo menos o fundo e a legenda.

export type OQueVocesQueremProps = { mascara?: "legenda" | "conteudo" };
const L = LAYOUT as typeof LAYOUT;
const EV = CENA.eventos;
const FPS = CENA.fps;
const S = CENA.cenas;
const T = [...S.map((c) => c.t0), CENA.duracao];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const entre = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const mola = (t: number, t0: number, dur = 0.35, s = 1.9) => (t < t0 ? 0 : outBack(Math.min(1, (t - t0) / dur), s));
const noar = (t: number, n: number) => t >= T[n] && t < T[n + 1];
const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: x, top: y, ...extra });
// a entrada e a saída de cada cena (0 → 1 → 0)
const naCena = (t: number, n: number) => Math.min(entre(t, T[n], T[n] + 0.25), 1 - entre(t, T[n + 1] - 0.2, T[n + 1]));

// ================================================================ o Pertim
const VB: Record<string, [number, number]> = { moto: [300, 254], parado: [240, 270] };
const larguraDe = (pose: string, altura: number) => { const [w, h] = VB[pose] ?? [280, 284]; return (altura * w) / h; };
const falandoEm = (t: number) => S.some((c) => t >= c.voz_t0 - 0.02 && t <= c.voz_t1 + 0.04);
const PertimEm: React.FC<{ t: number; quadro: number; pose: Pose; expr?: Expressao; cx: number; base: number; altura: number; desde?: number; aceno?: number; boca?: boolean }> = ({
  t, quadro, pose, expr = "sorrindo", cx, base, altura, desde = -9, aceno, boca = true,
}) => {
  const pop = 1 + 0.07 * Math.sin(Math.PI * entre(t, desde, desde + 0.25));
  const h = altura * pop, w = larguraDe(pose, h);
  const b = boca ? bocaNoQuadro(VISEMAS as Visemas, quadro, falandoEm(t)) : null;
  const rig: PertimRig = { ...respiracao(t), piscada: piscadaEm(CENA.piscadas, t, CENA.piscada_dur), olhar: [0, 0], centro: true,
    aceno: aceno ?? (pose === "acenando" ? 12 * Math.sin(t * 9) : pose === "apontando" ? -18 + 4 * Math.sin(t * 3) : 0) };
  return (
    <div style={abs(cx - w / 2, base - h, { width: w, height: h })}>
      <Pertim v={1} pose={pose} expr={expr} mouth={b ?? "auto"} altura={h} rig={rig} />
    </div>
  );
};

// ================================================================ as ilustrações (só ícones: nada de loja, preço ou nome)
export const Hamburguer: React.FC<{ s: number; mordida?: number }> = ({ s, mordida = 0 }) => (
  <svg width={s} height={s * 0.86} viewBox="0 0 200 172" style={{ overflow: "visible" }}>
    <ellipse cx="100" cy="164" rx="88" ry="8" fill="#000" opacity="0.08" />
    <path d="M18 80 C18 20 182 20 182 80 Z" fill="#E39E4C" /><path d="M30 60 C50 34 150 34 170 60" stroke="#F3C27E" strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.7" />
    {[[60, 44], [88, 34], [116, 38], [142, 48], [74, 58], [128, 60]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="4" ry="2.4" fill="#FFF1C8" />)}
    <path d="M10 86 Q30 76 50 88 Q70 78 90 88 Q110 78 130 88 Q150 78 170 88 Q186 80 190 88 L188 96 H12 Z" fill="#6DBE45" />
    <path d="M14 96 H186 L176 110 L160 100 L144 112 L126 100 L108 112 L92 100 L74 112 L56 100 L40 112 L24 100 Z" fill={C.amarelo} />
    <rect x="12" y="104" width="176" height="26" rx="13" fill="#6B3B22" />
    <rect x="16" y="128" width="168" height="10" rx="5" fill="#D9462A" />
    <path d="M18 140 H182 C182 160 18 160 18 140 Z" fill="#E39E4C" />
    {mordida > 0 && <circle cx="186" cy="64" r={30 * mordida} fill={C.creme} />}
  </svg>
);
export const PizzaInteira: React.FC<{ s: number; falta?: boolean }> = ({ s, falta = true }) => (
  <svg width={s} height={s} viewBox="-110 -110 220 220" style={{ overflow: "visible" }}>
    <circle r="104" fill="#D9934A" /><circle r="90" fill="#F6C65B" />
    {[[-40, -30], [30, -50], [-10, 30], [50, 20], [-55, 40], [10, -10], [-30, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="13" fill="#D9462A" />)}
    {[[-20, -60], [45, 55], [-65, -5], [25, 15]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#4E8F3A" />)}
    {falta && <path d="M0 0 L104 -6 A104 104 0 0 0 70 -77 Z" fill={C.creme} />}
  </svg>
);
const Fatia: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="-10 -90 120 100" style={{ overflow: "visible" }}>
    <path d="M0 0 L104 -6 A104 104 0 0 0 70 -77 Z" fill="#D9934A" /><path d="M6 -4 L92 -9 A90 90 0 0 0 62 -68 Z" fill="#F6C65B" />
    <circle cx="58" cy="-26" r="11" fill="#D9462A" /><circle cx="80" cy="-44" r="9" fill="#D9462A" /><circle cx="40" cy="-14" r="4" fill="#4E8F3A" />
  </svg>
);
export const Cruz: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <rect x="4" y="4" width="92" height="92" rx="26" fill={C.verde} /><rect x="4" y="4" width="92" height="84" rx="26" fill="#4DB05E" />
    <path d="M50 24 V72 M26 48 H74" stroke="#fff" strokeWidth="17" strokeLinecap="round" />
  </svg>
);
const Sacolinha: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s * 1.1} viewBox="0 0 100 110" style={{ overflow: "visible" }}>
    <path d="M32 34 C32 6 68 6 68 34" stroke="#2D7A3A" strokeWidth="7" fill="none" strokeLinecap="round" />
    <path d="M12 32 H88 L94 106 H6 Z" fill="#FFFFFF" stroke="#DCD3C7" strokeWidth="3" />
    <path d="M50 52 V86 M33 69 H67" stroke={C.verde} strokeWidth="11" strokeLinecap="round" />
  </svg>
);
// o cartão de ícone do fecho (e da pilha das respostas)
const Ficha: React.FC<{ s: number; children: React.ReactNode; tracejado?: boolean }> = ({ s, children, tracejado }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.24, background: tracejado ? "rgba(255,255,255,0.6)" : "#fff", border: tracejado ? `6px dashed ${C.coral}` : "6px solid #EADBC6",
    boxShadow: tracejado ? undefined : "0 9px 0 #E2CDB2", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>{children}</div>
);
const RESP = [{ e: "🍔", t: "hamburgueria" }, { e: "🍕", t: "pizzaria" }, { e: "💊", t: "farmácia" }];
// um balão de resposta (o estilo das respostas da caixinha dos Stories)
const Resposta: React.FC<{ e: string; txt: string; s?: number }> = ({ e, txt, s = 40 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: s * 0.35, padding: `${s * 0.36}px ${s * 0.7}px`, borderRadius: s * 0.7, background: "#fff", border: "5px solid #EADBC6",
    boxShadow: "0 7px 0 #E2CDB2", fontFamily: FONTE, fontWeight: W.extraBold, fontSize: s, color: C.tinta, whiteSpace: "nowrap" }}><span>{e}</span>{txt}</div>
);
const Pilula: React.FC<{ s: number; children: React.ReactNode; cor?: string }> = ({ s, children, cor = C.coral }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: s * 0.4, background: cor, borderRadius: 999, padding: `${s * 0.34}px ${s * 0.85}px`, boxShadow: `0 ${s * 0.19}px 0 ${C.coralDark}`,
    fontFamily: FONTE, fontWeight: W.black, fontSize: s, lineHeight: 1.05, color: "#fff", whiteSpace: "nowrap", wordSpacing: s * 0.08 }}>{children}</div>
);
const Titulo: React.FC<{ y: number; size: number; children: React.ReactNode; e?: number; w?: number }> = ({ y, size, children, e = 1, w = 900 }) => (
  <div style={abs(540 - w / 2, y, { width: w, textAlign: "center", fontFamily: FONTE, fontWeight: W.black, fontSize: size, lineHeight: 1.1, letterSpacing: -size * 0.02, color: C.tinta,
    wordSpacing: size * 0.06, opacity: Math.min(1, e * 2), transform: `scale(${0.9 + 0.1 * Math.min(1.05, e)})` })}>{children}</div>
);

// ---------------------------------------------------------------- 1 · abertura: o celular com a caixinha e as respostas chovendo
const CelularCaixinha: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ width: 200, height: 360, borderRadius: 34, background: C.tinta, padding: 10, boxSizing: "border-box", boxShadow: "0 18px 30px rgba(34,28,25,0.28)" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 26, overflow: "hidden", background: `linear-gradient(160deg, ${C.coral}, ${C.amarelo})` }}>
      <div style={abs(18, 70, { width: 144, borderRadius: 18, background: "#fff", padding: "14px 10px 16px", boxSizing: "border-box", textAlign: "center" })}>
        <div style={{ fontFamily: FONTE, fontWeight: W.black, fontSize: 17, lineHeight: 1.15, color: C.tinta }}>Conta pra gente 👇</div>
        <div style={{ marginTop: 10, height: 34, borderRadius: 10, background: "#F1ECE6" }} />
      </div>
      {[0, 1, 2].map((i) => {
        const u = ((t * 0.9 + i / 3) % 1);
        return <div key={i} style={abs(30 + 46 * i, 300 - 120 * u, { width: 24, height: 24, borderRadius: 8, background: "#fff", opacity: Math.sin(Math.PI * u) * 0.9 })} />;
      })}
    </div>
  </div>
);
const Abertura: React.FC<{ t: number; quadro: number }> = ({ t, quadro }) => {
  if (!noar(t, 0)) return null;
  const P = L.pertim.abertura;
  const sai = entre(t, T[1] - 0.25, T[1]);
  const s_ = P.altura / 270, bob = 0, gx = P.cx - (P.altura * 240 / 270) / 2 + 39 * s_, gy = P.base - P.altura + (207 - 18) * s_;
  const olhos = 1 + 0.25 * Math.sin(Math.PI * entre(t, EV.abertura.app, EV.abertura.app + 0.4));
  // as respostas caindo (em movimento o tempo todo; nenhuma fica parada)
  const chuva: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const t0 = EV.abertura.chuva + i * 0.32, u = (t - t0) / 1.7;
    if (u <= 0 || u >= 1) continue;
    const r = RESP[i % 3], x = [640, 625, 655, 630, 650, 625, 655, 635, 645][i];
    chuva.push(<div key={i} style={abs(x - 40, 520 + 820 * u, { transform: `rotate(${(i % 2 ? 1 : -1) * (6 + 6 * u)}deg) scale(${Math.min(1, u * 6)})`, opacity: Math.min(1, (1 - u) * 5) })}><Resposta e={r.e} txt={r.t} s={28} /></div>);
  }
  return (
    <div style={abs(0, 0, { width: 1080, height: 1920, opacity: 1 - sai })}>
      <Titulo y={L.titulo.y} size={L.titulo.size} e={mola(t, 0, 0.35, 2)}>O que ocês querem encontrar no <span style={{ color: C.coral }}>UaiPertim?</span> <span style={{ display: "inline-block", transform: `scale(${olhos})` }}>👀</span></Titulo>
      <PertimEm t={t} quadro={quadro} pose="parado" expr={t >= EV.abertura.app ? "alegre" : "curioso"} cx={P.cx} base={P.base} altura={P.altura} />
      {/* o celular na luva esquerda (a da pose "parado", em 39 207 do viewBox 0 18 240 270), com a luva por cima */}
      <div style={abs(gx - 185, gy - 250 + bob, { transform: `rotate(${-8 + 2 * Math.sin(t * 3)}deg)`, transformOrigin: "50% 95%" })}><CelularCaixinha t={t} /></div>
      <svg width={64} height={64} viewBox="-15 -15 30 30" style={abs(gx - 32, gy - 32 + bob)}>
        <circle r="10.5" fill={C.coral} /><circle cx="-8.5" cy="-1" r="4.6" fill={C.coral} /><rect x="-8" y="-15.5" width="16" height="7" rx="3.5" fill={C.creme} />
      </svg>
      {chuva}
      <Twinkles frame={quadro} seed="oqv-abertura" points={[[150, 620], [930, 600], [170, 1000]]} size={30} />
    </div>
  );
};

// ---------------------------------------------------------------- 2 · ponte: "Vocês pediram:" e a pilha das respostas
const Ponte: React.FC<{ t: number; quadro: number }> = ({ t, quadro }) => {
  if (!noar(t, 1)) return null;
  const P = L.pertim.lado, Pn = EV.ponte;
  const e = naCena(t, 1);
  const selo = mola(t, Pn.selo, 0.3, 2.4);
  return (
    <div style={abs(0, 0, { width: 1080, height: 1920, opacity: e })}>
      <div style={abs(0, 300, { width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: W.extraBold, fontSize: 44, color: C.tinta, opacity: 0.75, letterSpacing: 0.5 })}>Apareceu nos Stories</div>
      {selo > 0.01 && <div style={abs(0, 380, { width: 1080, display: "flex", justifyContent: "center", transform: `scale(${selo}) rotate(-3deg)` })}><Pilula s={84}>Vocês pediram:</Pilula></div>}
      {RESP.map((r, i) => {
        const k = mola(t, Pn.pilha + 0.12 * i, 0.35, 1.8);
        const de = 1 - outCubic(entre(t, T[1], T[1] + 0.6));
        return (
          <div key={r.t} style={abs(0, 600 + 150 * i - 300 * de, { width: 1080, display: "flex", justifyContent: "center", paddingLeft: 160, boxSizing: "border-box",
            transform: `rotate(${(i - 1) * 2 + 2 * Math.sin(t * 2 + i)}deg) scale(${0.85 + 0.15 * Math.min(1.1, k)})`, opacity: Math.min(1, 0.4 + k) })}><Resposta e={r.e} txt={r.t} s={54} /></div>
        );
      })}
      <PertimEm t={t} quadro={quadro} pose="apontando" expr="alegre" cx={P.cx} base={P.base} altura={P.altura} desde={T[1]} aceno={-30 + 4 * Math.sin(t * 3)} />
      <Twinkles frame={quadro} seed="oqv-ponte" points={[[160, 420], [920, 420], [900, 1060]]} size={30} />
    </div>
  );
};

// ---------------------------------------------------------------- 3–5 · as sugestões, uma por vez
const BalaoSugestao: React.FC<{ e: number }> = ({ e }) =>
  e <= 0.01 ? null : (
    <div style={abs(0, 290, { width: 1080, display: "flex", justifyContent: "center", transform: `scale(${e})`, transformOrigin: "50% 100%" })}>
      <div style={{ position: "relative" }}>
        {/* o rabicho: na borda de baixo, à esquerda, POR TRÁS do balão (fora da área do texto), apontando para a ilustração */}
        <svg width={48} height={46} viewBox="0 0 48 46" style={{ position: "absolute", left: 54, bottom: -38, zIndex: 0 }}><path d="M0 0 H48 L10 46 Z" fill={C.coralDark} /></svg>
        <div style={{ position: "relative", zIndex: 1, padding: "18px 40px", borderRadius: 40, background: "#fff", border: `6px solid ${C.coral}`, boxShadow: `0 8px 0 ${C.coralDark}`,
          fontFamily: FONT, fontWeight: W.black, fontSize: 46, color: C.coral, whiteSpace: "nowrap", wordSpacing: 4 }}>Sugestão de vocês</div>
      </div>
    </div>
  );
const Sugestao: React.FC<{ t: number; quadro: number; n: number; nome: string; emoji: string; children: React.ReactNode; expr?: Expressao; boca?: boolean }> = ({ t, quadro, n, nome, emoji, children, expr = "alegre", boca = true }) => {
  if (!noar(t, n)) return null;
  const k = n === 2 ? "hamburgueria" : n === 3 ? "pizzaria" : "farmacia";
  const E = EV[k as "hamburgueria"];
  const e = naCena(t, n), P = L.pertim.lado;
  const nm = mola(t, E.item, 0.35, 2);
  return (
    <div style={abs(0, 0, { width: 1080, height: 1920, opacity: e })}>
      <BalaoSugestao e={mola(t, E.balao, 0.32, 2.2)} />
      <div style={abs(0, 420, { width: 1080, textAlign: "center", fontFamily: FONTE, fontWeight: W.black, fontSize: 104, letterSpacing: -2, color: C.tinta, opacity: Math.min(1, nm * 3),
        transform: `scale(${0.8 + 0.2 * Math.min(1.08, nm)})` })}>{nome} <span>{emoji}</span></div>
      {children}
      <PertimEm t={t} quadro={quadro} pose="apontando" expr={expr} cx={P.cx} base={P.base} altura={P.altura} desde={T[n]} boca={boca} aceno={-10 + 4 * Math.sin(t * 3)} />
      <Twinkles frame={quadro} seed={`oqv-${k}`} points={[[150, 640], [940, 620], [900, 1220]]} size={30} />
    </div>
  );
};
const CenaHamb: React.FC<{ t: number; quadro: number }> = ({ t, quadro }) => {
  const H = EV.hamburgueria;
  const k = mola(t, H.item, 0.45, 1.8), bob = 10 * Math.sin(t * 2.6);
  const abre = t >= H.boca && t < H.boca + 0.9;
  return (
    <Sugestao t={t} quadro={quadro} n={2} nome="Hamburgueria" emoji="🍔" expr={abre ? "surpreso" : "alegre"} boca={!abre}>
      {k > 0.01 && <div style={abs(640 - 260, 860 - 224 + bob, { transform: `scale(${k}) rotate(${-4 + 3 * Math.sin(t * 2)}deg)` })}><Hamburguer s={520} /></div>}
    </Sugestao>
  );
};
const CenaPizza: React.FC<{ t: number; quadro: number }> = ({ t, quadro }) => {
  const Z = EV.pizzaria;
  const k = mola(t, Z.item, 0.45, 1.8);
  const est = inOut(entre(t, Z.estica, Z.estica + 1.0)) + 0.06 * Math.sin(t * 5) * entre(t, Z.estica + 1.0, Z.estica + 1.2);
  const cx = 600, cy = 940, R = 200;
  const dx = 90 * est, dy = -230 * est;
  return (
    <Sugestao t={t} quadro={quadro} n={3} nome="Pizzaria" emoji="🍕">
      {k > 0.01 && (
        <div style={abs(0, 0, { width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: `${cx}px ${cy}px` })}>
          <div style={abs(cx - R, cy - R, {})}><PizzaInteira s={2 * R} /></div>
          {/* os fios de queijo entre a pizza e a fatia */}
          <svg width={1080} height={1920} style={abs(0, 0)}>
            {[0.25, 0.45, 0.65, 0.85].map((u, i) => {
              const ax = cx + R * 0.95 * u, ay = cy - R * 0.06 * u - 4, bx = ax + dx, by = ay + dy;
              return <path key={i} d={`M${ax} ${ay} Q${(ax + bx) / 2 + 14 * Math.sin(t * 4 + i)} ${(ay + by) / 2 + 30 * est} ${bx} ${by}`} stroke="#FFD86B" strokeWidth={14 - 6 * est} strokeLinecap="round" fill="none" opacity={est > 0.02 ? 1 : 0} />;
            })}
          </svg>
          <div style={abs(cx - 0.096 * R + dx - 10, cy - 0.9 * R + dy - 3, { transform: `rotate(${-8 * est}deg)`, transformOrigin: "0% 100%" })}><Fatia s={1.88 * R * 0.6 * 1.66} /></div>
        </div>
      )}
    </Sugestao>
  );
};
const CenaFarm: React.FC<{ t: number; quadro: number }> = ({ t, quadro }) => {
  const F = EV.farmacia;
  const k = mola(t, F.item, 0.45, 1.8), sc = mola(t, F.sacola, 0.4, 2);
  const pul = 1 + 0.04 * Math.sin(t * 6);
  return (
    <Sugestao t={t} quadro={quadro} n={4} nome="Farmácia" emoji="💊">
      {k > 0.01 && (
        <div style={abs(620 - 170, 830 - 170, { width: 340, height: 340, transform: `scale(${k * pul})` })}>
          <div style={abs(-60, -60, { width: 460, height: 460, borderRadius: "50%", background: "radial-gradient(circle, rgba(62,158,78,0.22) 0%, rgba(62,158,78,0) 65%)" })} />
          <Cruz s={340} />
        </div>
      )}
      {sc > 0.01 && <div style={abs(800 - 80, 1060 - 88, { transform: `scale(${sc}) rotate(${6 * Math.sin(t * 3)}deg)` })}><Sacolinha s={160} /></div>}
    </Sugestao>
  );
};

// ---------------------------------------------------------------- 6 · fecho
const Fecho: React.FC<{ t: number; quadro: number }> = ({ t, quadro }) => {
  if (!noar(t, 5)) return null;
  const E = EV.fecho, F = L.fecho, P = L.pertim.fecho;
  const out: React.ReactNode[] = [];
  out.push(<Titulo key="q" y={F.pergunta.y} size={F.pergunta.size} e={mola(t, T[5], 0.35, 2)}>E você, qual comércio do <span style={{ color: C.coral }}>Glória</span> gostaria de ver por aqui?</Titulo>);
  const ic = F.icones, x0 = 540 - (4 * ic.s + 3 * ic.gap) / 2;
  const itens = [<Hamburguer key="h" s={ic.s * 0.7} />, <div key="p" style={{ transform: "translate(-6px, 6px)" }}><PizzaInteira s={ic.s * 0.66} falta={false} /></div>, <Cruz key="c" s={ic.s * 0.62} />];
  const ki = mola(t, E.icones, 0.35, 2);
  if (ki > 0.01) out.push(<div key="sv" style={abs(0, ic.y - 56, { width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: W.extraBold, fontSize: 32, color: C.tinta, opacity: 0.7 * Math.min(1, ki) })}>Sugestões de vocês</div>);
  itens.forEach((it, i) => {
    const k = mola(t, E.icones + 0.1 * i, 0.35, 2);
    if (k > 0.01) out.push(<div key={`i${i}`} style={abs(x0 + i * (ic.s + ic.gap), ic.y + 6 * Math.sin(t * 2.4 + i), { transform: `scale(${k})` })}><Ficha s={ic.s}>{it}</Ficha></div>);
  });
  const kv = mola(t, E.vaga, 0.35, 2.4);
  if (kv > 0.01) {
    const pul = 1 + 0.12 * Math.max(0, Math.sin(t * 7));
    out.push(<div key="v" style={abs(x0 + 3 * (ic.s + ic.gap), ic.y, { transform: `scale(${kv})` })}><Ficha s={ic.s} tracejado>
      <span style={{ fontFamily: FONT, fontWeight: W.black, fontSize: 100, color: C.coral, transform: `scale(${pul})`, display: "inline-block", lineHeight: 1 }}>?</span></Ficha></div>);
  }
  const eLogo = interpolate(t, [E.logo.entra, E.logo.parada], [0, 1], clamp);
  const kLogo = eLogo >= 1 ? 1 : outBack(eLogo / 0.85, 1.9);
  if (eLogo > 0) {
    out.push(<div key="logo" style={abs(F.logo.cx - F.logo.d / 2, F.logo.cy - F.logo.d / 2, { width: F.logo.d, height: F.logo.d, transform: `scale(${kLogo})`, opacity: Math.min(1, eLogo * 4),
      filter: "drop-shadow(0 16px 26px rgba(198,58,23,0.32))" })}><Img src={staticFile("img/uaipertim_logo.png")} style={{ width: "100%", height: "100%" }} /></div>);
    out.push(<div key="h" style={abs(0, F.arroba.y, { width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: 50, color: C.coral, letterSpacing: -1, opacity: Math.min(1, eLogo * 3) })}>@uaipertim</div>);
  }
  const eb = mola(t, E.embreve, 0.32, 2);
  if (eb > 0.01) out.push(<div key="eb" style={abs(0, F.embreve.y, { width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: 35, color: C.tinta, letterSpacing: -0.5, wordSpacing: 3,
    transform: `scale(${eb})`, opacity: Math.min(1, eb * 3), whiteSpace: "nowrap" })}>Em breve em <span style={{ color: C.coral }}>São João Batista do Glória</span></div>);
  const ct = mola(t, E.cta, 0.35, 2.2);
  if (ct > 0.01) out.push(<div key="cta" style={abs(0, F.cta.y, { width: 1080, display: "flex", justifyContent: "center", paddingLeft: 60, boxSizing: "border-box", transform: `scale(${ct})` })}><Pilula s={38}>Conta nos comentários 👇</Pilula></div>);
  const dy = 420 * (1 - outBack(entre(t, T[5], T[5] + 0.4), 1.4));
  out.push(<PertimEm key="pt" t={t} quadro={quadro} pose="acenando" expr={t >= E.pisca ? "piscadinha" : "sorrindo"} cx={P.cx} base={P.base + dy} altura={P.altura} desde={T[5]} />);
  if (eLogo > 0) out.push(<Twinkles key="tw" frame={quadro} seed="oqv-fecho" points={[[300, 820], [800, 800], [320, 960], [780, 980]]} size={30} />);
  if (t > E.pisca + 0.15 && t < E.pisca + 0.9) out.push(<div key="st" style={abs(300, 1150, { opacity: interpolate(t, [E.pisca + 0.15, E.pisca + 0.35, E.pisca + 0.9], [0, 1, 0], clamp) })}><StarShape size={44} color={C.amarelo} /></div>);
  return <>{out}</>;
};

// ---------------------------------------------------------------- o fundo e a legenda
const Toldo: React.FC = () => {
  const n = 12, sw = 1080 / n, h = 92;
  return (
    <svg width={1080} height={h + 40} style={abs(0, 0)}>
      {Array.from({ length: n }).map((_, i) => <path key={i} d={`M${i * sw} 0 H${(i + 1) * sw} V${h} A${sw / 2} ${sw / 2.6} 0 0 1 ${i * sw} ${h} Z`} fill={i % 2 ? C.creme : C.coral} />)}
      <rect x={0} y={0} width={1080} height={14} fill={C.coralDark} />
    </svg>
  );
};
type PalavraPop = { w: string; t0: number; ate: number; chave?: boolean };
type BlocoPop = { cena: number; t0: number; t1: number; size: number; linhas: PalavraPop[][] };
const ESCALA_ATIVA = 1.12, MARGEM = 0.24;
const PalavraPopV: React.FC<{ p: PalavraPop; t: number; size: number; branca?: boolean }> = ({ p, t, size, branca }) => {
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
export const OQueVocesQuerem: React.FC<OQueVocesQueremProps> = ({ mascara }) => {
  const quadro = useCurrentFrame();
  const t = quadro / FPS;
  if (mascara === "legenda") return <AbsoluteFill><LegendaPop t={t} branca /></AbsoluteFill>;
  const conteudo = (
    <>
      <Abertura t={t} quadro={quadro} />
      <Ponte t={t} quadro={quadro} />
      <CenaHamb t={t} quadro={quadro} />
      <CenaPizza t={t} quadro={quadro} />
      <CenaFarm t={t} quadro={quadro} />
      <Fecho t={t} quadro={quadro} />
    </>
  );
  if (mascara === "conteudo") return <AbsoluteFill>{conteudo}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ background: C.creme }}>
      <CremeBackground frame={quadro} rays raysCenter={[540, 860]} raysOpacity={0.16} enfeites={false} />
      <div style={abs(540 - 560, 860 - 560, { width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(242,80,43,0.14) 0%, rgba(242,80,43,0) 65%)" })} />
      <Toldo />
      {conteudo}
      <LegendaPop t={t} />
    </AbsoluteFill>
  );
};

export const OQV = { duracao: CENA.quadros, fps: FPS };
