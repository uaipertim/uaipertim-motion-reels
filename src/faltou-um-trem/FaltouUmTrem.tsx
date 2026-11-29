import React from "react";
import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, W } from "../config/theme";
import { CremeBackground } from "../components/Decor";
import { StarShape, Twinkles } from "../components/Particles";
import { PaperPlaneIcon } from "../components/AppIcons";
import { Pertim, PertimRig } from "../personagem/Pertim";
import type { Expressao, Pose } from "../personagem/logica";
import { bocaNoQuadro, piscadaEm, respiracao, Visemas } from "../personagem/rig";
import { clamp01, inCubic, inOut, outBack, outCubic } from "../pedir-no-uaipertim/efeitos";
import { FONTE } from "../quiz/QuizMineiro";
import LAYOUT from "../../reels/faltou-um-trem/layout.json";
import CENA from "../../reels/faltou-um-trem/dados/cena.json";
import VISEMAS from "../../reels/faltou-um-trem/dados/visemas.json";
import LEGENDA from "../../reels/faltou-um-trem/dados/legenda.json";

// REEL "FALTOU UM TREM EM CASA?" (1080×1920, 30 fps) — REEL DE TESTE. A recriação do Explica, Sô! #01 (explica-so-01) no
// padrão de "Cadê meu pedido?" e "Seu primeiro pedido": o mesmo causo e a mesma virada, mais curto e mais rápido.
// A voz, a linha do tempo (todo corte numa batida da trilha animada, 120 BPM) e a mixagem vêm do pipeline do Explica, Sô!
// (reels/faltou-um-trem/roteiro.json); os tempos, de reels/faltou-um-trem/dados/ (scripts/preparar.py, amarrados às
// palavras da voz); as posições, de reels/faltou-um-trem/layout.json.
//   1 gancho: já no quadro 0, "Faltou um trem em casa?" no alto e o Pertim na mesa do café, procurando; o "?" pula em "casa";
//   2 causo:  o vapor do café, a mesa posta; em "queijo", a tábua vazia treme e o balão "cadê?"; a porta ("Sair de casa
//             agora?") e a preguiça (o Pertim se larga, zZz);
//   3 virada: a mesa sai e o celular sobe com o Início (a Main.png do app); a tela rola até "Perto de você" e a Padaria do
//             Glória acende em "tem";
//   4 sacola: o toque na padaria → Loja; o queijo → Produto → "Adicionar" → a Loja com "Ver sacola" (1); o pão de sal → Produto →
//             "Adicionar" → "Ver sacola" (2);
//   5 pedido: "Ver sacola" → Sacola → "Continuar" → Finalizar pedido; "Entrega" e "Retirar na loja" acendem na sua palavra; o
//             toque em "Fazer pedido e pagar"; o "Pedido recebido" (os textos do trackingView.ts do app), num relance;
//   6 chegou: a mesa volta; a sacola cai na mesa, o queijo e o pão vão para o lugar; "Café completo!";
//   7 fecho:  a logo redonda, @uaipertim, "Tudo pertim de você." e "Segue a gente pra saber do lançamento"; o Pertim acena.
// As telas da padaria (Loja, Produto, Sacola, Finalizar pedido) são desenhadas aqui no estilo das telas do app (Plus Jakarta
// Sans, terracota #C4452C, creme #FAF8F5), com os textos dos componentes do app (StoreView, ProductSheet, BagDrawer,
// CheckoutSheet). A loja e os produtos são fictícios; a nota "Lojas e valores ilustrativos" fica fixa enquanto as telas
// aparecem. O cliente escolhe só entre entrega e retirada. O Pertim sempre olha para a câmera e nunca aparece bravo.
// `mascara` (só para o QA): "legenda" = só a legenda, branca; "conteudo" = tudo menos o fundo e a legenda.

export type FaltouUmTremProps = { mascara?: "legenda" | "conteudo" };
const APP = "Plus Jakarta Sans";
export const jakartaReady = Promise.all(
  (["500", "700", "800"] as const).map((weight) => loadFont({ family: APP, url: staticFile(`fonts/plus-jakarta-sans-latin-${weight}-normal.woff2`), weight, format: "woff2" })),
);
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
type Cx = [number, number, number, number];

// ================================================================ as telas do app (em px de 1170 de largura)
const A = { brand: "#C4452C", cream: "#FAF8F5", ink: "#1C1917", soft: "#57504A", muted: "#8A817A", line: "#E9E3DC", ok: "#2E7D4F", peach: "#F6E6D8", chip: "#EFEBE5" };
const CL = L.celular;
const BZ = CL.w * CL.bezel;
const TEL = { x: CL.x + BZ, y: CL.y + BZ, w: CL.w - 2 * BZ, h: CL.h - 2 * BZ };
const K = TEL.w / 1170;
const SH = TEL.h / K;   // a altura visível da tela, em px de 1170
const RAIO_TELA = CL.w * 0.11;
const MAIN = staticFile("telas-app/celular/Main.png");
const txt = (size: number, weight: number, color: string = A.ink, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: APP, fontSize: size, fontWeight: weight, color, lineHeight: 1.2, whiteSpace: "nowrap", letterSpacing: -0.3, ...extra });

// um recorte da própria Main.png (a foto da padaria da lista, o pão de queijo da categoria "Padaria")
const Recorte: React.FC<{ src: Cx; w: number; h: number; raio?: number; filtro?: string }> = ({ src, w, h, raio = 0, filtro }) => {
  const sx = w / (src[2] - src[0]), sy = h / (src[3] - src[1]);
  return (
    <div style={{ position: "relative", width: w, height: h, overflow: "hidden", borderRadius: raio }}>
      <Img src={MAIN} style={{ position: "absolute", left: -src[0] * sx, top: -src[1] * sy, width: 1170 * sx, height: 4140 * sy, maxWidth: "none", filter: filtro }} />
    </div>
  );
};
const FOTO_PADARIA: Cx = [64, 3277, 224, 3437];
const FOTO_PAO_QUEIJO: Cx = [990, 690, 1140, 840];

// as ilustrações dos produtos (fictícios)
const Queijo: React.FC<{ s: number; corte?: boolean }> = ({ s, corte = true }) => (
  <svg width={s} height={s * 0.7} viewBox="0 0 200 140" style={{ overflow: "visible" }}>
    <ellipse cx="100" cy="122" rx="92" ry="14" fill="#000" opacity="0.08" />
    <path d="M12 58 V100 C12 118 188 118 188 100 V58 Z" fill="#EFDDA8" />
    <ellipse cx="100" cy="58" rx="88" ry="30" fill="#FFF6D6" />
    <path d="M14 66 C40 82 160 82 186 66" stroke="#E2CB8A" strokeWidth="3" fill="none" opacity="0.6" />
    {corte && <><path d="M100 58 L176 44 L176 86 L100 100 Z" fill="#F7EBC4" /><path d="M100 58 L176 44 C186 50 188 54 188 58 L188 100 L176 86 Z" fill="#E6D08F" /></>}
    {[[60, 52], [80, 66], [126, 70], [70, 40]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="3" fill="#F1E3B5" />)}
  </svg>
);
const Pao: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s * 0.62} viewBox="0 0 200 124" style={{ overflow: "visible" }}>
    <ellipse cx="100" cy="112" rx="88" ry="10" fill="#000" opacity="0.08" />
    <ellipse cx="100" cy="70" rx="92" ry="44" fill="#C47A2C" />
    <ellipse cx="100" cy="62" rx="88" ry="40" fill="#E39E4C" />
    <ellipse cx="80" cy="46" rx="44" ry="14" fill="#F3C27E" opacity="0.8" transform="rotate(-8 80 46)" />
    {[60, 100, 140].map((x, i) => <path key={i} d={`M${x - 16} ${50 + (i % 2) * 4} Q${x} ${62} ${x + 16} ${76 - (i % 2) * 4}`} stroke="#F8DDA8" strokeWidth="9" strokeLinecap="round" fill="none" />)}
  </svg>
);
const Leite: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s * 0.5} height={s} viewBox="0 0 100 200">
    <path d="M30 8 H70 V30 L86 58 V186 C86 192 82 196 76 196 H24 C18 196 14 192 14 186 V58 L30 30 Z" fill="#FFFFFF" stroke="#DCD6CE" strokeWidth="4" />
    <rect x="28" y="0" width="44" height="18" rx="5" fill="#3D7FD1" />
    <rect x="14" y="98" width="72" height="56" fill="#3D7FD1" opacity="0.85" />
    <path d="M14 98 Q50 86 86 98" fill="#3D7FD1" opacity="0.85" />
  </svg>
);
type Prod = { id: "queijo" | "pao" | "pdq" | "leite"; nome: string; desc: string; preco: string; sub: string };
const PRODUTOS: Prod[] = [
  { id: "queijo", nome: "Queijo minas frescal", desc: "Peça de aprox. 500 g", preco: "R$ 24,90", sub: "Peça de aprox. 500 g" },
  { id: "pao", nome: "Pão de sal", desc: "6 unidades, saindo do forno", preco: "R$ 5,40", sub: "6 unidades" },
  { id: "pdq", nome: "Pão de queijo", desc: "Pacote com 10 unidades", preco: "R$ 12,90", sub: "" },
  { id: "leite", nome: "Leite integral", desc: "Garrafa de 1 litro", preco: "R$ 6,50", sub: "" },
];
const TOTAL = ["R$ 24,90", "R$ 30,30"];
const FotoProd: React.FC<{ id: Prod["id"]; s: number; raio?: number }> = ({ id, s, raio = 40 }) => (
  <div style={{ width: s, height: s, borderRadius: raio, background: A.peach, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
    {id === "queijo" && <Queijo s={s * 0.78} />}
    {id === "pao" && <Pao s={s * 0.78} />}
    {id === "pdq" && <Recorte src={FOTO_PAO_QUEIJO} w={s} h={s} />}
    {id === "leite" && <Leite s={s * 0.7} />}
  </div>
);
const Icone: React.FC<{ d: string; s?: number; cor?: string; w?: number }> = ({ d, s = 56, cor = A.ink, w = 2.2 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d={d} stroke={cor} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const IC = {
  voltar: "M15 5 L8 12 L15 19", busca: "M11 4 a7 7 0 1 0 0.01 0 M16 16 L20 20", coracao: "M12 20 C5 15 3 11 3 8.5 C3 6 5 4 7.5 4 C9.5 4 11 5.5 12 7 C13 5.5 14.5 4 16.5 4 C19 4 21 6 21 8.5 C21 11 19 15 12 20 Z",
  mais: "M12 5 V19 M5 12 H19", menos: "M5 12 H19", lixo: "M5 7 H19 M9 7 V5 H15 V7 M7 7 L8 19 H16 L17 7", pin: "M12 21 C12 21 5 14 5 9.5 a7 7 0 0 1 14 0 C19 14 12 21 12 21 Z M12 7.5 a2 2 0 1 0 0.01 0",
  check: "M5 12.5 L10 17.5 L19 7", estrela: "M12 3 L14.6 9 L21 9.4 L16 13.6 L17.6 20 L12 16.6 L6.4 20 L8 13.6 L3 9.4 L9.4 9 Z", cartao: "M3 6 H21 V18 H3 Z M3 10 H21", dinheiro: "M3 7 H21 V17 H3 Z M12 9.5 a2.5 2.5 0 1 0 0.01 0 M6 10 V14 M18 10 V14",
  pix: "M12 3 L16 7 L12 11 L8 7 Z M12 13 L16 17 L12 21 L8 17 Z M3 12 L7 8 L11 12 L7 16 Z M13 12 L17 8 L21 12 L17 16 Z", nota: "M6 3 H18 V21 L15 19 L12 21 L9 19 L6 21 Z M9 8 H15 M9 12 H15",
};
const BotaoQuadrado: React.FC<{ x: number; y: number; d: string; s?: number }> = ({ x, y, d, s = 130 }) => (
  <div style={abs(x, y, { width: s, height: s, borderRadius: 40, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 3px 9px rgba(28,25,23,0.12)" })}><Icone d={d} s={s * 0.42} /></div>
);
// a barra de baixo (Ver sacola / Continuar / Fazer pedido e pagar), como a do app
const Barra: React.FC<{ rotulo: string; valor: string; conta?: number; e?: number }> = ({ rotulo, valor, conta, e = 1 }) => (
  <div style={abs(0, SH - 250, { width: 1170, height: 250, background: "#fff", borderTop: `3px solid ${A.line}`, transform: `translateY(${(1 - e) * 260}px)` })}>
    <div style={abs(50, 46, { width: 1070, height: 156, borderRadius: 48, background: A.brand, display: "flex", alignItems: "center", padding: "0 54px", boxSizing: "border-box", gap: 30 })}>
      {conta !== undefined && <div style={{ width: 92, height: 92, borderRadius: 26, background: "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", ...txt(48, 800, "#fff") }}>{conta}</div>}
      <span style={{ flex: 1, ...txt(48, 700, "#fff") }}>{rotulo}</span>
      <span style={txt(48, 800, "#fff")}>{valor}</span>
    </div>
  </div>
);
const Toque: React.FC<{ t: number; t0: number; x: number; y: number; r?: number }> = ({ t, t0, x, y, r = 120 }) => {
  const u = t - t0;
  if (u < -0.12 || u > 0.7) return null;
  const aperta = u < 0 ? (u + 0.12) / 0.12 : Math.max(0, 1 - u / 0.25);
  return (
    <>
      {[0, 0.12].map((d, i) => {
        const k = clamp01((u - d) / 0.5);
        return u >= d && k < 1 ? (
          <div key={i} style={abs(x - r * (0.6 + 1.6 * k), y - r * (0.6 + 1.6 * k), { width: r * 2 * (0.6 + 1.6 * k), height: r * 2 * (0.6 + 1.6 * k), borderRadius: "50%",
            border: `${r * 0.16 * (1 - k) + 7}px solid ${i ? C.amarelo : C.coral}`, opacity: 1 - k })} />
        ) : null;
      })}
      {aperta > 0 && <div style={abs(x - r * 0.62, y - r * 0.62, { width: r * 1.24, height: r * 1.24, borderRadius: "50%", background: C.coral, opacity: 0.32 * aperta })} />}
    </>
  );
};
const Anel: React.FC<{ cx: Cx; e: number; raio?: number; esp?: number }> = ({ cx, e, raio = 44, esp = 16 }) =>
  e <= 0.001 ? null : (
    <div style={abs(cx[0] - 14, cx[1] - 14, { width: cx[2] - cx[0] + 28, height: cx[3] - cx[1] + 28, borderRadius: raio, border: `${esp}px solid ${C.coral}`,
      boxShadow: `0 0 0 ${16 * Math.min(1, e)}px rgba(249,178,51,0.35)`, transform: `scale(${0.85 + 0.15 * Math.min(1.15, e)})`, opacity: Math.min(1, e * 2) })} />
  );
const aceso = (t: number, t0: number, fim: number) => (t < t0 || t > fim ? 0 : mola(t, t0, 0.3, 2.4));
const centro = (c: Cx): [number, number] => [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2];

// ---------------------------------------------------------------- Início (a Main.png do app; a linha da padaria repintada)
const MP = L.telas.Main;
const rolaMain = (t: number) => interpolate(t, EV.virada.rola, [0, MP.rola], { ...clamp, easing: inOut });
const TelaMain: React.FC<{ t: number }> = ({ t }) => {
  const r = rolaMain(t);
  const faixa = MP.fixo.faixa;
  const corte = (MP.h - faixa[0]);
  const lp = MP.padaria;
  return (
    <div style={{ position: "relative", width: 1170, height: SH, overflow: "hidden", background: A.cream }}>
      <div style={abs(0, -r, { width: 1170, height: MP.h })}>
        <Img src={MAIN} style={{ position: "absolute", left: 0, top: 0, width: 1170, height: MP.h, maxWidth: "none" }} />
        <div style={abs(lp.nome[0], lp.nome[1], { width: lp.nome[2] - lp.nome[0], height: lp.nome[3] - lp.nome[1], background: "#FAF8F5" })}>
          <span style={abs(8, 2, txt(52, 800, A.ink, { letterSpacing: -0.8 }))}>Padaria do Glória</span>
        </div>
        <div style={abs(lp.sub[0], lp.sub[1], { width: lp.sub[2] - lp.sub[0], height: lp.sub[3] - lp.sub[1], background: "#FAF8F5" })}>
          <span style={abs(8, 2, txt(44, 500, "#6F6760"))}>Padaria</span>
        </div>
        <Anel cx={lp.linha as Cx} e={aceso(t, EV.virada.anel, EV.sacola.loja + 0.1)} raio={46} />
        <Toque t={t} t0={EV.sacola.toque_padaria} x={300} y={centro(lp.linha as Cx)[1]} />
      </div>
      <div style={abs(0, SH - corte, { width: 1170, height: corte, overflow: "hidden" })}>
        <Img src={MAIN} style={{ position: "absolute", left: 0, top: -faixa[0], width: 1170, height: MP.h, maxWidth: "none" }} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- a Loja da Padaria do Glória (StoreView)
const LINHAS_Y = [1330, 1610, 1890];
const ProdLinha: React.FC<{ p: Prod; y: number }> = ({ p, y }) => (
  <div style={abs(60, y, { width: 1050, height: 280, borderBottom: `3px solid ${A.line}` })}>
    <div style={abs(0, 30, txt(50, 800))}>{p.nome}</div>
    <div style={abs(0, 96, txt(40, 500, A.soft))}>{p.desc}</div>
    <div style={abs(0, 166, txt(50, 800))}>{p.preco}</div>
    <div style={abs(800, 14, {})}><FotoProd id={p.id} s={244} /></div>
    <div style={abs(950, 168, { width: 104, height: 104, borderRadius: 30, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 3px 10px rgba(28,25,23,0.16)" })}><Icone d={IC.mais} s={52} /></div>
  </div>
);
const TelaLoja: React.FC<{ t: number }> = ({ t }) => {
  const Sc = EV.sacola;
  const conta = t >= Sc.conta_2 ? 2 : t >= Sc.conta_1 ? 1 : 0;
  const eBarra = conta ? outBack(entre(t, Sc.conta_1 - 0.15, Sc.conta_1 + 0.2), 1.3) : 0;
  const pulo = conta ? 1 + 0.18 * Math.sin(Math.PI * entre(t, conta === 2 ? Sc.conta_2 : Sc.conta_1, (conta === 2 ? Sc.conta_2 : Sc.conta_1) + 0.3)) : 1;
  const info = [["Grátis", "Taxa"], ["R$ 10,00", "Pedido mín."], ["Até 20h", "Aberto"]];
  return (
    <div style={{ position: "relative", width: 1170, height: SH, overflow: "hidden", background: A.cream }}>
      <div style={abs(0, 0, {})}><Recorte src={[64, 3310, 224, 3390]} w={1170} h={430} filtro="blur(5px) saturate(1.1)" /></div>
      <div style={abs(0, 0, { width: 1170, height: 430, background: "linear-gradient(180deg, rgba(0,0,0,0.12), rgba(0,0,0,0.02))" })} />
      <BotaoQuadrado x={50} y={60} d={IC.voltar} /><BotaoQuadrado x={850} y={60} d={IC.busca} /><BotaoQuadrado x={1000} y={60} d={IC.coracao} />
      <div style={abs(60, 300, { width: 220, height: 220, borderRadius: 60, background: "#fff", padding: 12, boxSizing: "border-box", boxShadow: "0 6px 18px rgba(28,25,23,0.15)" })}><Recorte src={FOTO_PADARIA} w={196} h={196} raio={50} /></div>
      <div style={abs(60, 548, { display: "flex", alignItems: "center", gap: 20 })}><span style={txt(84, 800, A.ink, { letterSpacing: -2 })}>Padaria do Glória</span><Icone d="M12 3 a9 9 0 1 0 0.01 0 M8 12.5 L11 15.5 L16.5 9.5" s={64} cor={A.brand} /></div>
      <div style={abs(60, 655, { display: "flex", alignItems: "center", gap: 12, ...txt(42, 500, A.muted) })}>Padaria · <svg width={40} height={40} viewBox="0 0 24 24"><path d={IC.estrela} fill="#E0962B" /></svg><span style={{ color: A.ink, fontWeight: 700 }}>4,8</span> (96 avaliações)</div>
      <div style={abs(60, 735, { width: 1050, height: 170, borderRadius: 48, background: "#fff", border: `3px solid ${A.line}`, display: "flex", alignItems: "center" })}>
        {info.map(([a, b], i) => (
          <div key={i} style={{ flex: 1, textAlign: "center", borderLeft: i ? `3px solid ${A.line}` : undefined }}>
            <div style={txt(50, 800, i === 0 ? A.ok : A.ink)}>{a}</div><div style={txt(38, 500, A.muted)}>{b}</div>
          </div>
        ))}
      </div>
      <div style={abs(60, 935, { width: 1050, height: 140, borderRadius: 48, background: A.chip, display: "flex", alignItems: "center", padding: 12, boxSizing: "border-box" })}>
        <div style={{ flex: 1, height: 116, borderRadius: 38, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", ...txt(46, 700), boxShadow: "0 2px 6px rgba(28,25,23,0.08)" }}>Entrega</div>
        <div style={{ flex: 1, textAlign: "center", ...txt(46, 600, A.soft) }}>Retirada</div>
      </div>
      <div style={abs(60, 1115, { display: "flex", gap: 64, ...txt(46, 600, A.soft) })}>
        <span style={{ color: A.ink, fontWeight: 700, borderBottom: `6px solid ${A.brand}`, paddingBottom: 18 }}>Destaques</span><span>Pães</span><span>Frios</span><span>Laticínios</span>
      </div>
      <div style={abs(0, 1196, { width: 1170, height: 3, background: A.line })} />
      <div style={abs(60, 1236, txt(56, 800, A.ink, { letterSpacing: -1 }))}>Mais pedidos</div>
      {PRODUTOS.slice(0, 3).map((p, i) => <ProdLinha key={p.id} p={p} y={LINHAS_Y[i]} />)}
      <Toque t={t} t0={Sc.toque_queijo} x={500} y={LINHAS_Y[0] + 140} />
      <Toque t={t} t0={Sc.toque_pao} x={500} y={LINHAS_Y[1] + 140} />
      {conta > 0 && (
        <div style={{ transform: `scale(${pulo})`, transformOrigin: "50% 95%", position: "absolute", inset: 0 }}><Barra rotulo="Ver sacola" valor={TOTAL[conta - 1]} conta={conta} e={eBarra} /></div>
      )}
      {conta > 0 && t < Sc.conta_2 + 0.9 && t > Sc.conta_1 && (() => {
        const t0 = conta === 2 ? Sc.conta_2 : Sc.conta_1;
        const u = clamp01((t - t0) / 0.8);
        return <div style={abs(130, SH - 290 - 120 * u, { ...txt(70, 800, C.amarelo), opacity: 1 - clamp01((t - t0 - 0.35) / 0.45), textShadow: `0 5px 0 ${C.coralDark}` })}>+1</div>;
      })()}
      <Toque t={t} t0={EV.pedido.toque_ver} x={585} y={SH - 124} r={90} />
    </div>
  );
};

// ---------------------------------------------------------------- o Produto (ProductSheet)
const TelaProduto: React.FC<{ t: number; p: Prod; toque: number }> = ({ t, p, toque }) => (
  <div style={{ position: "relative", width: 1170, height: SH, overflow: "hidden", background: A.cream }}>
    <div style={abs(0, 0, { width: 1170, height: 870, background: A.peach, display: "flex", alignItems: "center", justifyContent: "center" })}>
      {p.id === "queijo" ? <Queijo s={760} /> : <Pao s={760} />}
    </div>
    <BotaoQuadrado x={50} y={60} d={IC.voltar} />
    <div style={abs(60, 940, txt(40, 600, A.muted))}>Padaria do Glória</div>
    <div style={abs(60, 1000, txt(78, 800, A.ink, { letterSpacing: -1.6 }))}>{p.nome}</div>
    <div style={abs(60, 1110, txt(42, 500, A.soft))}>{p.desc}</div>
    <div style={abs(60, 1190, txt(60, 800))}>{p.preco}</div>
    <div style={abs(60, 1350, { display: "flex", alignItems: "center", gap: 18, ...txt(45, 800) })}><Icone d="M4 5 H20 V16 H9 L4 20 Z" s={54} />Alguma observação?</div>
    <div style={abs(60, 1440, { width: 1050, height: 230, borderRadius: 42, border: `3px solid ${A.line}`, background: "#fff", boxSizing: "border-box", padding: "36px 42px", ...txt(42, 500, "#A8A29C") })}>Ex.: sem picles, maionese à parte</div>
    <div style={abs(0, SH - 250, { width: 1170, height: 250, background: "#fff", borderTop: `3px solid ${A.line}` })}>
      <div style={abs(50, 46, { width: 330, height: 156, borderRadius: 48, border: `3px solid ${A.line}`, display: "flex", alignItems: "center", justifyContent: "space-around", boxSizing: "border-box" })}>
        <Icone d={IC.menos} s={52} cor="#CFC9C2" /><span style={txt(50, 800)}>1</span><Icone d={IC.mais} s={52} cor={A.brand} />
      </div>
      <div style={abs(410, 46, { width: 710, height: 156, borderRadius: 48, background: A.brand, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 54px", boxSizing: "border-box" })}>
        <span style={txt(48, 700, "#fff")}>Adicionar</span><span style={txt(48, 800, "#fff")}>{p.preco}</span>
      </div>
    </div>
    <Toque t={t} t0={toque} x={765} y={SH - 126} r={90} />
  </div>
);

// ---------------------------------------------------------------- a Sacola (BagDrawer)
const TelaSacola: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "relative", width: 1170, height: SH, overflow: "hidden", background: A.cream }}>
    <BotaoQuadrado x={60} y={60} d={IC.voltar} />
    <div style={abs(0, 92, { width: 1170, textAlign: "center", ...txt(58, 800) })}>Sacola</div>
    <div style={abs(940, 98, txt(46, 700, A.brand))}>Limpar</div>
    <div style={abs(60, 240, { width: 1050, height: 210, borderRadius: 50, background: "#fff", border: `3px solid ${A.line}`, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 44px", gap: 34 })}>
      <Recorte src={FOTO_PADARIA} w={130} h={130} raio={34} />
      <div style={{ flex: 1 }}><div style={txt(50, 800)}>Padaria do Glória</div><div style={txt(40, 500, A.muted)}>Padaria</div></div>
      <span style={txt(44, 700, A.brand)}>Adicionar mais</span>
    </div>
    <div style={abs(60, 520, txt(54, 800))}>Itens</div>
    {PRODUTOS.slice(0, 2).map((p, i) => (
      <div key={p.id} style={abs(60, 610 + i * 330, { width: 1050, height: 300, borderBottom: i === 0 ? `3px solid ${A.line}` : undefined })}>
        <FotoProd id={p.id} s={200} raio={36} />
        <div style={abs(250, 10, txt(50, 800))}>{p.nome}</div>
        <div style={abs(250, 78, txt(40, 500, A.muted))}>{p.sub}</div>
        <div style={abs(250, 160, txt(54, 800))}>{p.preco}</div>
        <div style={abs(720, 140, { width: 330, height: 120, borderRadius: 40, background: "#fff", border: `3px solid ${A.line}`, display: "flex", alignItems: "center", justifyContent: "space-around" })}>
          <Icone d={IC.lixo} s={48} cor={A.soft} /><span style={txt(48, 800)}>1</span><Icone d={IC.mais} s={48} cor={A.brand} />
        </div>
      </div>
    ))}
    <div style={abs(60, 1300, { width: 1050, borderRadius: 50, background: "#fff", border: `3px solid ${A.line}`, boxSizing: "border-box", padding: "44px 50px" })}>
      {[["Subtotal", TOTAL[1], A.soft, A.soft], ["Entrega", "Grátis", A.soft, A.ok]].map(([a, b, ca, cb]) => (
        <div key={a} style={{ display: "flex", justifyContent: "space-between", marginBottom: 26 }}><span style={txt(44, 500, ca)}>{a}</span><span style={txt(44, cb === A.ok ? 700 : 500, cb)}>{b}</span></div>
      ))}
      <div style={{ height: 3, background: A.line, margin: "10px 0 30px" }} />
      <div style={{ display: "flex", justifyContent: "space-between" }}><span style={txt(50, 800)}>Total</span><span style={txt(50, 800)}>{TOTAL[1]}</span></div>
    </div>
    <Barra rotulo="Continuar" valor={TOTAL[1]} />
    <Toque t={t} t0={EV.pedido.toque_continuar} x={585} y={SH - 124} r={90} />
  </div>
);

// ---------------------------------------------------------------- Finalizar pedido (CheckoutSheet)
const CK = { entrega: [72, 242, 578, 368] as Cx, retirada: [592, 242, 1098, 368] as Cx };
const Pagto: React.FC<{ y: number; d: string; fundo: string; cor: string; nome: string; desc: string; sel?: boolean }> = ({ y, d, fundo, cor, nome, desc, sel }) => (
  <div style={abs(60, y, { width: 1050, height: 200, borderRadius: 48, background: "#fff", border: sel ? `6px solid ${A.brand}` : `3px solid ${A.line}`, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 44px", gap: 34 })}>
    <div style={{ width: 116, height: 116, borderRadius: 32, background: fundo, display: "flex", alignItems: "center", justifyContent: "center" }}><Icone d={d} s={60} cor={cor} /></div>
    <div style={{ flex: 1 }}><div style={txt(48, 700)}>{nome}</div><div style={txt(38, 500, A.soft)}>{desc}</div></div>
    <div style={{ width: 62, height: 62, borderRadius: "50%", border: `4px solid ${sel ? A.brand : "#8F8780"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{sel && <div style={{ width: 34, height: 34, borderRadius: "50%", background: A.brand }} />}</div>
  </div>
);
const TelaCheckout: React.FC<{ t: number }> = ({ t }) => {
  const Pd = EV.pedido;
  return (
    <div style={{ position: "relative", width: 1170, height: SH, overflow: "hidden", background: A.cream }}>
      <BotaoQuadrado x={50} y={50} d={IC.voltar} />
      <div style={abs(0, 82, { width: 1170, textAlign: "center", ...txt(58, 800) })}>Finalizar pedido</div>
      <div style={abs(60, 230, { width: 1050, height: 150, borderRadius: 48, background: A.chip, display: "flex", alignItems: "center", padding: 12, boxSizing: "border-box" })}>
        <div style={{ flex: 1, height: 126, borderRadius: 38, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", ...txt(46, 700), boxShadow: "0 2px 6px rgba(28,25,23,0.08)" }}>Entrega</div>
        <div style={{ flex: 1, textAlign: "center", ...txt(46, 600, A.soft) }}>Retirar na loja</div>
      </div>
      <div style={abs(60, 460, txt(56, 800, A.ink, { letterSpacing: -1 }))}>Entregar em</div>
      <div style={abs(60, 550, { width: 1050, height: 230, borderRadius: 48, background: "#fff", border: `3px solid ${A.line}`, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 44px", gap: 34 })}>
        <div style={{ width: 116, height: 116, borderRadius: 32, background: "#FBE9E4", display: "flex", alignItems: "center", justifyContent: "center" }}><Icone d={IC.pin} s={60} cor={A.brand} /></div>
        <div style={{ flex: 1 }}><div style={txt(48, 700)}>Rua da Praça, 100</div><div style={txt(38, 500, A.soft)}>Centro · Glória · perto da igreja</div></div>
        <span style={txt(44, 700, A.brand)}>Trocar</span>
      </div>
      <div style={abs(60, 860, txt(56, 800, A.ink, { letterSpacing: -1 }))}>Como você quer pagar?</div>
      <Pagto y={950} d={IC.pix} fundo="#E3F2EA" cor="#1E7A52" nome="Pix" desc="Pague agora pelo app do seu banco" sel />
      <Pagto y={1180} d={IC.cartao} fundo="#E6ECF6" cor="#3B5B8C" nome="Cartão de crédito" desc="Pague agora em página segura" />
      <Pagto y={1410} d={IC.dinheiro} fundo="#F6EDD5" cor="#8A6A1F" nome="Pagar na entrega" desc="Dinheiro ou cartão na maquininha" />
      <div style={abs(60, 1680, { width: 1050, borderRadius: 48, background: "#fff", border: `3px solid ${A.line}`, boxSizing: "border-box", padding: "40px 50px" })}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 22 }}><span style={txt(42, 500, A.soft)}>2 itens</span><span style={txt(42, 500, A.soft)}>{TOTAL[1]}</span></div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 22 }}><span style={txt(42, 500, A.soft)}>Entrega</span><span style={txt(42, 700, A.ok)}>Grátis</span></div>
        <div style={{ height: 3, background: A.line, margin: "6px 0 24px" }} />
        <div style={{ display: "flex", justifyContent: "space-between" }}><span style={txt(50, 800)}>Total</span><span style={txt(50, 800)}>{TOTAL[1]}</span></div>
      </div>
      <Barra rotulo="Fazer pedido e pagar" valor={TOTAL[1]} />
      <Anel cx={CK.entrega} e={aceso(t, Pd.entrega, Pd.retirada)} raio={48} />
      <Anel cx={CK.retirada} e={aceso(t, Pd.retirada, Pd.toque_fazer)} raio={48} />
      <Toque t={t} t0={Pd.toque_fazer} x={585} y={SH - 124} r={90} />
    </div>
  );
};

// a sequência das telas: [desde, tela, "volta" (entra pela esquerda)]
type Nome = "Main" | "Loja" | "ProdQ" | "ProdP" | "Sacola" | "Checkout";
type Passo = [number, Nome, boolean];
const Sc0 = EV.sacola, Pd0 = EV.pedido;
const PASSOS: Passo[] = [
  [-1, "Main", false], [Sc0.loja, "Loja", false], [Sc0.produto_q, "ProdQ", false], [Sc0.volta_q, "Loja", true], [Sc0.produto_p, "ProdP", false], [Sc0.volta_p, "Loja", true],
  [Pd0.sacola, "Sacola", false], [Pd0.checkout, "Checkout", false],
];
const TRANS = 0.26;
const Tela: React.FC<{ nome: Nome; t: number }> = ({ nome, t }) => {
  const c = nome === "Main" ? <TelaMain t={t} /> : nome === "Loja" ? <TelaLoja t={t} /> : nome === "ProdQ" ? <TelaProduto t={t} p={PRODUTOS[0]} toque={Sc0.toque_add_q} />
    : nome === "ProdP" ? <TelaProduto t={t} p={PRODUTOS[1]} toque={Sc0.toque_add_p} /> : nome === "Sacola" ? <TelaSacola t={t} /> : <TelaCheckout t={t} />;
  return <div style={abs(0, 0, { width: 1170, height: SH, transform: `scale(${K})`, transformOrigin: "0 0" })}>{c}</div>;
};
const TelaDoCelular: React.FC<{ t: number }> = ({ t }) => {
  let k = 0;
  PASSOS.forEach(([d], i) => { if (t >= d) k = i; });
  const [d, nome, volta] = PASSOS[k];
  const u = inOut(entre(t, d, d + TRANS));
  if (k === 0 || u >= 1) return <AbsoluteFill style={{ background: A.cream }}><Tela nome={nome} t={t} /></AbsoluteFill>;
  const [, nomeAnt] = PASSOS[k - 1];
  const s = volta ? -1 : 1;
  return (
    <AbsoluteFill style={{ background: A.cream }}>
      <AbsoluteFill style={{ transform: `translateX(${-s * u * TEL.w * 0.3}px)`, filter: `brightness(${1 - 0.25 * u})` }}><Tela nome={nomeAnt} t={t} /></AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${s * (1 - u) * TEL.w}px)`, boxShadow: "-16px 0 30px rgba(34,28,25,0.25)" }}><Tela nome={nome} t={t} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
const Celular: React.FC<{ t: number }> = ({ t }) => {
  const V = EV.virada, Ch = EV.chegou;
  if (t < V.celular[0] || t > Ch.sai[1]) return null;
  const ty = (1 - outBack(entre(t, V.celular[0], V.celular[1]), 1.3)) * 1500;
  const us = inCubic(entre(t, Ch.sai[0], Ch.sai[1]));
  return (
    <div style={abs(0, 0, { width: 1080, height: 1920, opacity: 1 - us })}>
      <div style={abs(CL.x, CL.y, { width: CL.w, height: CL.h, transform: `translate(${200 * us}px, ${ty - 300 * us}px) scale(${1 - 0.6 * us})`, transformOrigin: "50% 40%" })}>
        <div style={{ position: "absolute", inset: 0, borderRadius: CL.w * 0.15, background: C.tinta, boxShadow: `inset 0 0 0 ${CL.w * 0.012}px #4A3E38, 0 40px 80px rgba(34,28,25,0.32)` }} />
        <div style={abs(CL.w - 3, CL.h * 0.2, { width: 12, height: CL.h * 0.09, borderRadius: 6, background: "#3B312C" })} />
        <div style={abs(-9, CL.h * 0.17, { width: 12, height: CL.h * 0.06, borderRadius: 6, background: "#3B312C" })} />
        <div style={abs(BZ, BZ, { width: TEL.w, height: TEL.h, borderRadius: RAIO_TELA, overflow: "hidden", background: "#141110" })}>
          <TelaDoCelular t={t} />
        </div>
        <div style={abs(CL.w / 2 - 9, BZ + 14, { width: 18, height: 18, borderRadius: "50%", background: "#0D0B0A", boxShadow: "inset 0 0 0 3px #2A2421" })} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- o "Pedido recebido" (o primeiro status, num relance)
// recriado no estilo do app com os textos do trackingView.ts (pago pelo app: "Pagamento confirmado!"; o 1º status, "Pedido recebido")
const STATUS = ["Pedido recebido", "Pedido aceito", "Em preparação", "Saiu para entrega"];
const Recebido: React.FC<{ t: number }> = ({ t }) => {
  const Pd = EV.pedido, Ch = EV.chegou;
  const e = mola(t, Pd.recebido, 0.4, 1.7) * (1 - entre(t, Ch.sai[0] - 0.1, Ch.sai[0] + 0.15));
  if (e <= 0.01) return null;
  const x0 = 150, w = 780;
  return (
    <div style={abs(x0, 470, { width: w, transform: `scale(${e})`, transformOrigin: "50% 30%", opacity: Math.min(1, e * 2) })}>
      <div style={{ boxSizing: "border-box", padding: "30px 34px 34px", borderRadius: 40, background: "#fff", border: `6px solid ${C.verde}`, boxShadow: "0 24px 48px rgba(34,28,25,0.28)" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 20px", borderRadius: 999, background: "#E4F3E6", fontFamily: FONT, fontWeight: W.extraBold, fontSize: 28, color: C.verdeDark, wordSpacing: 3 }}>
          <svg width={30} height={30} viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill={C.verde} /><path d="M7 12.5 L10.5 16 L17 9" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Pago pelo app
        </div>
        <div style={{ fontFamily: FONT, fontWeight: W.black, fontSize: 56, color: C.tinta, letterSpacing: -1, marginTop: 14, wordSpacing: 4 }}>Pagamento confirmado!</div>
        <div style={{ fontFamily: FONTE, fontWeight: W.medium, fontSize: 32, lineHeight: 1.2, color: C.tinta, opacity: 0.8, marginTop: 6, wordSpacing: 3 }}>Padaria do Glória já recebeu seu pedido e vai confirmar em instantes.</div>
        <div style={{ position: "relative", height: 150, marginTop: 24 }}>
          <div style={abs(55, 34, { width: w - 68 - 110, height: 10, borderRadius: 5, background: "#EFE5D8" })} />
          {STATUS.map((s, k) => {
            const nx = 55 + (k * (w - 68 - 110)) / 3;
            const lit = k === 0 ? mola(t, Pd.recebido + 0.3, 0.3, 2.4) : 0;
            return (
              <React.Fragment key={k}>
                <div style={abs(nx - 28, 12, { width: 56, height: 56, borderRadius: "50%", background: lit > 0 ? C.verde : "#E3D8CA", display: "flex", alignItems: "center", justifyContent: "center",
                  transform: `scale(${1 + 0.2 * Math.max(0, lit - 0.6)})`, boxShadow: lit > 0 ? `0 0 0 ${8 + 3 * Math.sin(t * 8)}px rgba(62,158,78,0.2)` : undefined })}>
                  {lit > 0 ? <svg width={32} height={32} viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
                    : <div style={{ width: 14, height: 14, borderRadius: "50%", background: "#fff" }} />}
                </div>
                <div style={abs(nx - 90, 80, { width: 180, textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: 26, lineHeight: 1.08, letterSpacing: -0.3, color: lit > 0 ? C.verdeDark : "#A99C90" })}>{s}</div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ================================================================ o Pertim
const VB: Record<string, [number, number]> = { moto: [300, 254], parado: [240, 270] };
const larguraDe = (pose: string, altura: number) => { const [w, h] = VB[pose] ?? [280, 284]; return (altura * w) / h; };
const falandoEm = (t: number) => S.some((c) => t >= c.voz_t0 - 0.02 && t <= c.voz_t1 + 0.04);
const PertimEm: React.FC<{ t: number; quadro: number; pose: Pose; expr?: Expressao; cx: number; base: number; altura: number; desde?: number; aceno?: number; giro?: number }> = ({
  t, quadro, pose, expr = "sorrindo", cx, base, altura, desde = -9, aceno, giro = 0,
}) => {
  const pop = 1 + 0.07 * Math.sin(Math.PI * entre(t, desde, desde + 0.25));
  const h = altura * pop, w = larguraDe(pose, h);
  const boca = bocaNoQuadro(VISEMAS as Visemas, quadro, falandoEm(t));
  const rig: PertimRig = { ...respiracao(t), piscada: piscadaEm(CENA.piscadas, t, CENA.piscada_dur), olhar: [0, 0], centro: true,
    aceno: aceno ?? (pose === "acenando" ? 12 * Math.sin(t * 9) : pose === "apontando" ? -18 + 4 * Math.sin(t * 3) : 0) };
  return (
    <div style={abs(cx - w / 2, base - h, { width: w, height: h, transform: `rotate(${giro}deg)`, transformOrigin: "50% 100%" })}>
      <Pertim v={1} pose={pose} expr={expr} mouth={boca ?? "auto"} altura={h} rig={rig} />
    </div>
  );
};

// ---------------------------------------------------------------- a mesa do café (gancho, causo e chegou)
const M = L.mesa;
const Toalha: React.FC = () => {
  const w = M.x1 - M.x0, h = M.base - M.topo, q = 41;
  return (
    <svg width={w} height={h + 24} viewBox={`0 0 ${w} ${h + 24}`} style={abs(M.x0, M.topo)}>
      <defs>
        <pattern id="xadrez" width={q * 2} height={q * 2} patternUnits="userSpaceOnUse">
          <rect width={q * 2} height={q * 2} fill="#FFF6EC" />
          <rect width={q} height={q * 2} fill={C.coral} opacity="0.5" /><rect width={q * 2} height={q} fill={C.coral} opacity="0.5" />
        </pattern>
        <clipPath id="borda"><path d={`M0 0 H${w} V${h} ${Array.from({ length: 10 }).map((_, i) => `Q${w - (i + 0.5) * (w / 10)} ${h + 22} ${w - (i + 1) * (w / 10)} ${h}`).join(" ")} Z`} /></clipPath>
      </defs>
      <g clipPath="url(#borda)"><rect width={w} height={h + 24} fill="url(#xadrez)" /><rect width={w} height="26" fill="#000" opacity="0.07" y="0" /></g>
      <rect x="0" y="0" width={w} height="10" rx="5" fill="#FFF6EC" />
    </svg>
  );
};
const Garrafa: React.FC<{ x: number }> = ({ x }) => (
  <svg width={110} height={230} viewBox="0 0 110 230" style={abs(x - 55, M.topo - 222)}>
    <rect x="34" y="0" width="42" height="22" rx="8" fill="#3A302B" />
    <path d="M22 22 H88 L96 48 V214 C96 222 90 228 82 228 H28 C20 228 14 222 14 214 V48 Z" fill="#D9462A" />
    <rect x="14" y="100" width="82" height="22" fill="#F6EEE2" /><path d="M96 70 C116 74 116 150 96 156" stroke="#3A302B" strokeWidth="9" fill="none" />
    <rect x="26" y="40" width="12" height="160" rx="6" fill="#fff" opacity="0.25" />
  </svg>
);
const Xicara: React.FC<{ x: number; t: number; vapor: number }> = ({ x, t, vapor }) => (
  <svg width={170} height={260} viewBox="0 0 170 260" style={{ ...abs(x - 85, M.topo - 250), overflow: "visible" }}>
    {[0, 1, 2].map((i) => { const u = (t * 0.8 + i / 3) % 1; return <path key={i} d={`M${60 + i * 24} ${150 - u * 90} c-14 -16 14 -28 0 -44`} stroke="#fff" strokeWidth="9" strokeLinecap="round" fill="none" opacity={(0.5 + 0.5 * vapor) * Math.sin(Math.PI * u)} />; })}
    <ellipse cx="85" cy="244" rx="80" ry="14" fill="#E9DCCB" /><ellipse cx="85" cy="240" rx="68" ry="9" fill="#fff" />
    <path d="M30 160 H140 L132 222 C130 234 120 240 108 240 H62 C50 240 40 234 38 222 Z" fill="#fff" stroke="#E2D3C0" strokeWidth="3" />
    <path d="M140 176 C168 176 168 214 136 214" stroke="#fff" strokeWidth="12" fill="none" /><path d="M140 176 C168 176 168 214 136 214" stroke="#E2D3C0" strokeWidth="3" fill="none" />
    <ellipse cx="85" cy="162" rx="55" ry="9" fill="#5B3A22" />
    <path d="M44 190 H126" stroke={C.coral} strokeWidth="8" />
  </svg>
);
const Tabua: React.FC<{ x: number }> = ({ x }) => (
  <svg width={250} height={40} viewBox="0 0 250 40" style={abs(x - 125, M.topo - 30)}>
    <rect x="0" y="6" width="214" height="26" rx="13" fill="#B97A3F" /><rect x="0" y="0" width="214" height="22" rx="11" fill="#D59A5B" />
    <circle cx="230" cy="16" r="15" fill="none" stroke="#B97A3F" strokeWidth="7" />
  </svg>
);
const Cesta: React.FC<{ x: number; frente?: boolean }> = ({ x, frente }) => (
  <svg width={190} height={110} viewBox="0 0 190 110" style={abs(x - 95, M.topo - 100)}>
    {frente ? (
      <>
        <path d="M6 30 H184 L168 104 H22 Z" fill="#C88A4A" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${12 + i * 2} ${50 + i * 20} H${178 - i * 2}`} stroke="#A86F36" strokeWidth="6" />)}
        {[40, 80, 120, 150].map((xx) => <path key={xx} d={`M${xx} 34 V102`} stroke="#A86F36" strokeWidth="5" opacity="0.6" />)}
        <rect x="0" y="22" width="190" height="16" rx="8" fill="#D9A062" />
      </>
    ) : <ellipse cx="95" cy="32" rx="88" ry="14" fill="#7E5228" />}
  </svg>
);
// o queijo e os pães que chegam (k: 0 = longe/sem, 1 = no lugar)
const QueijoNaMesa: React.FC<{ e: number; de?: [number, number] }> = ({ e, de }) => {
  if (e <= 0.01) return null;
  const x = M.tabua - 15, y = M.topo - 150;
  const [dx, dy] = de ?? [0, 0];
  const k = outCubic(Math.min(1, e));
  const px = dx + (x - dx) * k, py = dy + (y - dy) * k - Math.sin(Math.PI * Math.min(1, e)) * 160;
  return <div style={abs(px - 95, py, { transform: `scale(${0.5 + 0.5 * Math.min(1, outBack(Math.min(1, e), 1.6))})` })}><Queijo s={190} /></div>;
};
const PaesNaMesa: React.FC<{ e: number; de?: [number, number] }> = ({ e, de }) => {
  if (e <= 0.01) return null;
  const x = M.cesta, y = M.topo - 150;
  const [dx, dy] = de ?? [0, 0];
  const k = outCubic(Math.min(1, e));
  const px = dx + (x - dx) * k, py = dy + (y - dy) * k - Math.sin(Math.PI * Math.min(1, e)) * 180;
  return (
    <div style={abs(px - 90, py, { width: 180, height: 120, transform: `scale(${0.5 + 0.5 * Math.min(1, outBack(Math.min(1, e), 1.6))})` })}>
      <div style={abs(0, 30, { transform: "rotate(-14deg)" })}><Pao s={110} /></div>
      <div style={abs(70, 26, { transform: "rotate(12deg)" })}><Pao s={110} /></div>
      <div style={abs(36, 2, {})}><Pao s={110} /></div>
    </div>
  );
};
// a sacola de papel do UaiPertim (a que chega)
const SacolaKraft: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s * 1.15} viewBox="0 0 200 230" style={{ overflow: "visible" }}>
    <path d="M60 60 C60 10 140 10 140 60" stroke="#8B5A2B" strokeWidth="12" fill="none" strokeLinecap="round" />
    <path d="M20 60 H180 L190 226 H10 Z" fill="#D6A56A" /><path d="M20 60 H180 L184 84 H16 Z" fill="#C08B4F" />
    <circle cx="100" cy="148" r="46" fill={C.coral} /><path d="M80 130 V152 C80 168 120 168 120 152 V130" stroke="#fff" strokeWidth="11" fill="none" strokeLinecap="round" />
    <circle cx="112" cy="118" r="10" fill={C.amarelo} />
  </svg>
);

// o Pertim na mesa, por trás da toalha; os estados (pose e expressão) pelo tempo
type Estado = { pose: Pose; expr: Expressao; giro?: number };
const Cs = EV.causo, Chg = EV.chegou;
const NA_MESA: Array<[number, Estado]> = [
  [-9, { pose: "parado", expr: "curioso" }],
  [EV.gancho.casa, { pose: "parado", expr: "curioso" }],
  [Cs.cafe, { pose: "parado", expr: "sorrindo" }],
  [Cs.queijo, { pose: "parado", expr: "surpreso" }],
  [Cs.sair, { pose: "parado", expr: "pensativo" }],
  [Cs.preguica, { pose: "parado", expr: "pensativo", giro: -7 }],
  [Chg.mesa, { pose: "parado", expr: "sorrindo" }],
  [Chg.sacola, { pose: "comemorando", expr: "alegre" }],
  [Chg.completo, { pose: "comemorando", expr: "piscadinha" }],
];
// o balão de pensamento ao lado da cabeça (o queijo com "?", a porta, o zZz)
const Balao: React.FC<{ e: number; children: React.ReactNode }> = ({ e, children }) =>
  e <= 0.01 ? null : (
    <div style={abs(700, 470, { width: 280, height: 230, transform: `scale(${Math.min(1.1, e)})`, transformOrigin: "10% 100%", opacity: Math.min(1, e * 2) })}>
      <svg width={280} height={260} viewBox="0 0 280 260" style={abs(0, 0)}>
        <circle cx="16" cy="248" r="10" fill="#fff" stroke={C.tinta} strokeWidth="5" /><circle cx="44" cy="214" r="16" fill="#fff" stroke={C.tinta} strokeWidth="5" />
        <ellipse cx="160" cy="110" rx="116" ry="98" fill="#fff" stroke={C.tinta} strokeWidth="7" />
      </svg>
      <div style={abs(44, 12, { width: 232, height: 196, display: "flex", alignItems: "center", justifyContent: "center" })}>{children}</div>
    </div>
  );
const Porta: React.FC = () => (
  <svg width={150} height={170} viewBox="0 0 150 170">
    <rect x="25" y="10" width="100" height="150" rx="8" fill="#B97A3F" stroke={C.tinta} strokeWidth="6" />
    <rect x="40" y="26" width="70" height="52" rx="5" fill="#D59A5B" /><rect x="40" y="90" width="70" height="56" rx="5" fill="#D59A5B" />
    <circle cx="104" cy="88" r="7" fill={C.amarelo} stroke={C.tinta} strokeWidth="3" />
  </svg>
);
const Mesa: React.FC<{ t: number; quadro: number; dy: number; opac: number; titulo: number }> = ({ t, quadro, dy, opac, titulo }) => {
  const G = EV.gancho, Ch = Chg;
  let k = 0;
  NA_MESA.forEach(([ts], i) => { if (t >= ts) k = i; });
  const [desde, e] = NA_MESA[k];
  const P = L.pertim.mesa;
  const noCausoOuGancho = t < T[2];
  // o queijo sumido: o contorno tracejado na tábua, tremendo em "queijo"
  const treme = noCausoOuGancho && t >= Cs.queijo ? 8 * Math.sin(t * 40) * Math.max(0, 1 - (t - Cs.queijo) / 0.6) : 0;
  const eQ = t >= Ch.itens ? entre(t, Ch.itens, Ch.itens + 0.55) : 0;
  const eP = t >= Ch.itens + 0.15 ? entre(t, Ch.itens + 0.15, Ch.itens + 0.7) : 0;
  const eS = mola(t, Ch.sacola, 0.4, 1.6);
  const sacX = 400, sacY = M.topo - 170;
  const vapor = noCausoOuGancho ? mola(t, Cs.cafe, 0.4, 1.5) : 1;
  const balQ = noCausoOuGancho ? mola(t, Cs.queijo, 0.3, 2) * (1 - entre(t, Cs.sair - 0.1, Cs.sair + 0.05)) : 0;
  const balP = noCausoOuGancho ? mola(t, Cs.sair, 0.3, 2) * (1 - entre(t, Cs.preguica - 0.1, Cs.preguica + 0.05)) : 0;
  const zz = noCausoOuGancho && t >= Cs.preguica;
  const pergunta = noCausoOuGancho ? mola(t, G.casa, 0.3, 2.6) * (1 - entre(t, Cs.queijo - 0.15, Cs.queijo)) : 0;
  const completo = mola(t, Ch.completo, 0.35, 2.2);
  return (
    <div style={abs(0, dy, { width: 1080, height: 1920, opacity: opac })}>
      {/* o título do gancho */}
      {titulo > 0.01 && (
        <div style={abs(0, L.titulo.y, { width: 1080, textAlign: "center", opacity: titulo, transform: `scale(${0.9 + 0.1 * mola(t, 0, 0.35, 2)})`, fontFamily: FONT, fontWeight: W.black, fontSize: L.titulo.size, lineHeight: 1.08, letterSpacing: -2, color: C.tinta, wordSpacing: 6 })}>
          <div>Faltou um <span style={{ position: "relative", color: C.coral }}><span style={{ position: "absolute", left: "-4%", right: "-4%", bottom: "8%", height: "34%", background: C.amarelo, borderRadius: 12 }} /><span style={{ position: "relative" }}>trem</span></span></div>
          <div>em casa?</div>
        </div>
      )}
      <PertimEm t={t} quadro={quadro} pose={e.pose} expr={e.expr} cx={P.cx} base={P.base} altura={P.altura} desde={desde} giro={e.giro ?? 0} />
      {/* o "?" do gancho, pulando em "casa" */}
      {pergunta > 0.01 && <div style={abs(770, 560, { transform: `scale(${pergunta}) rotate(${10 * Math.sin(t * 5)}deg)`, fontFamily: FONT, fontWeight: W.black, fontSize: 170, color: C.coral, textShadow: `0 8px 0 ${C.coralDark}` })}>?</div>}
      <Balao e={balQ}>
        <div style={{ position: "relative", transform: `translateX(${treme}px)` }}><div style={{ opacity: 0.35, filter: "grayscale(0.3)" }}><Queijo s={150} corte={false} /></div>
          <div style={abs(40, -40, { fontFamily: FONT, fontWeight: W.black, fontSize: 110, color: C.coral })}>?</div></div>
      </Balao>
      <Balao e={balP}><Porta /></Balao>
      {zz && [0, 1, 2].map((i) => {
        const u = ((t - Cs.preguica) * 0.7 + i / 3) % 1;
        return <div key={i} style={abs(740 + 60 * u + i * 18, 640 - 170 * u, { fontFamily: FONT, fontWeight: W.black, fontSize: 56 + i * 16, color: C.tinta, opacity: Math.sin(Math.PI * u) * Math.min(1, (t - Cs.preguica) * 4) })}>z</div>;
      })}
      {/* a mesa: a toalha xadrez, a garrafa, a xícara, a tábua e a cesta */}
      <Toalha />
      <Garrafa x={M.garrafa} />
      <Xicara x={M.xicara} t={t} vapor={vapor} />
      <Tabua x={M.tabua} />
      {noCausoOuGancho && t >= Cs.queijo && (
        <div style={abs(M.tabua - 110, M.topo - 135, { width: 190, height: 110, border: `6px dashed ${C.coral}`, borderRadius: 60, opacity: 0.8 * mola(t, Cs.queijo, 0.3), transform: `translateX(${treme}px)` })} />
      )}
      <Cesta x={M.cesta} />
      <PaesNaMesa e={eP} de={[sacX, sacY]} />
      <Cesta x={M.cesta} frente />
      <QueijoNaMesa e={eQ} de={[sacX, sacY]} />
      {eS > 0.01 && (
        <div style={abs(sacX - 65, M.topo - 148 - (1 - Math.min(1, eS)) * 700, { transform: `scale(${0.9 + 0.1 * eS})`, transformOrigin: "50% 100%" })}><SacolaKraft s={130} /></div>
      )}
      {completo > 0.01 && (
        <div style={abs(0, 300, { width: 1080, display: "flex", justifyContent: "center", transform: `scale(${completo}) rotate(-3deg)` })}>
          <div style={{ padding: "22px 44px", borderRadius: 40, background: C.coral, boxShadow: `0 10px 0 ${C.coralDark}`, fontFamily: FONT, fontWeight: W.black, fontSize: 76, color: "#fff", letterSpacing: -1.5, wordSpacing: 6, whiteSpace: "nowrap" }}>Café completo!</div>
        </div>
      )}
      {completo > 0.01 && [0, 1, 2, 3].map((i) => {
        const u = entre(t, Ch.completo + 0.05 * i, Ch.completo + 0.65 + 0.05 * i);
        if (u <= 0 || u >= 1) return null;
        const a = -2.6 + i * 0.75, d = 90 + 160 * outCubic(u);
        return <div key={i} style={abs(540 + Math.cos(a) * d * 1.8 - 22, 370 + Math.sin(a) * d - 22, { opacity: 1 - u })}><StarShape size={44} color={i % 2 ? C.amarelo : C.coral} /></div>;
      })}
      {t >= Ch.mesa && <Twinkles frame={quadro} seed="fut-chegou" points={[[150, 640], [930, 620], [210, 900], [880, 900]]} size={30} />}
      {t < T[1] && <Twinkles frame={quadro} seed="fut-gancho" points={[[150, 560], [930, 520]]} size={28} />}
    </div>
  );
};
const CenaMesa: React.FC<{ t: number; quadro: number }> = ({ t, quadro }) => {
  const V = EV.virada, Ch = Chg;
  if (t >= V.mesa_sai[1] && t < Ch.mesa) return null;
  if (t >= T[6]) return null;
  // sai para baixo na virada; volta de baixo em "chegou"
  const sai = inCubic(entre(t, V.mesa_sai[0], V.mesa_sai[1]));
  const volta = t >= Ch.mesa ? 1 - outBack(entre(t, Ch.mesa, Ch.mesa + 0.4), 1.2) : 0;
  const dy = t >= Ch.mesa ? 900 * volta : 1100 * sai;
  const titulo = 1 - entre(t, T[1] - 0.25, T[1] + 0.05);
  return <Mesa t={t} quadro={quadro} dy={dy} opac={t >= Ch.mesa ? 1 : 1 - 0.6 * sai} titulo={t < T[2] ? titulo : 0} />;
};

// o Pertim no canto, enquanto as telas aparecem
const CANTO: Array<[number, Estado]> = [
  [T[2], { pose: "apontando", expr: "alegre" }],
  [T[3], { pose: "apontando", expr: "sorrindo" }],
  [T[4], { pose: "parado", expr: "sorrindo" }],
  [EV.pedido.entrega, { pose: "apontando", expr: "sorrindo" }],
  [EV.pedido.recebido, { pose: "comemorando", expr: "alegre" }],
];
const PertimCanto: React.FC<{ t: number; quadro: number }> = ({ t, quadro }) => {
  if (t < T[2] || t >= Chg.sai[1]) return null;
  let k = 0;
  CANTO.forEach(([ts], i) => { if (t >= ts) k = i; });
  const [desde, e] = CANTO[k];
  const P = L.pertim.canto;
  const dy = t < T[2] + 0.4 ? 360 * (1 - outBack(entre(t, T[2], T[2] + 0.35), 1.4)) : 400 * inCubic(entre(t, Chg.sai[0], Chg.sai[1]));
  return <PertimEm t={t} quadro={quadro} pose={e.pose} expr={e.expr} cx={P.cx} base={P.base + dy} altura={P.altura} desde={desde} />;
};

// ---------------------------------------------------------------- 7 · o fecho
const Fecho: React.FC<{ t: number; quadro: number }> = ({ t, quadro }) => {
  if (!noar(t, 6)) return null;
  const E = EV.fecho, F = L.fecho, P = L.pertim.fecho;
  const out: React.ReactNode[] = [];
  const eLogo = interpolate(t, [E.logo.entra, E.logo.parada], [0, 1], clamp);
  const kLogo = eLogo >= 1 ? 1 : outBack(eLogo / 0.85, 1.9);
  if (eLogo > 0) {
    out.push(<Twinkles key="tw" frame={quadro} seed="fut-fecho" points={[[320, 400], [900, 390], [300, 620], [910, 600]]} size={30} />);
    out.push(<div key="logo" style={abs(F.logo.cx - F.logo.d / 2, F.logo.cy - F.logo.d / 2, { width: F.logo.d, height: F.logo.d, transform: `scale(${kLogo})`, opacity: Math.min(1, eLogo * 4),
      filter: "drop-shadow(0 16px 26px rgba(198,58,23,0.32))" })}><Img src={staticFile("img/uaipertim_logo.png")} style={{ width: "100%", height: "100%" }} /></div>);
    out.push(<div key="h" style={abs(0, F.logo.cy + F.logo.d / 2 + 18, { width: 1220, textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: 52, color: C.coral, letterSpacing: -1, opacity: Math.min(1, eLogo * 3) })}>@uaipertim</div>);
  }
  const fr = mola(t, E.frase, 0.32, 2);
  if (fr > 0) out.push(<div key="fr" style={abs(0, F.frase.cy + 8, { width: 1220, textAlign: "center", fontFamily: FONT, fontWeight: W.black, fontSize: F.frase.size, lineHeight: 1.2,
    letterSpacing: -1.5, wordSpacing: 4, color: C.tinta, transform: `scale(${fr})`, opacity: Math.min(1, fr * 3), whiteSpace: "nowrap" })}>Tudo <span style={{ color: C.coral }}>pertim de você.</span></div>);
  const ct = mola(t, E.cta, 0.35, 2.2);
  const voa = 6 * Math.sin(t * 4);
  if (ct > 0) out.push(
    <div key="cta" style={abs(F.cta.cx - 400, F.cta.cy, { width: 800, display: "flex", justifyContent: "center", transform: `scale(${ct})` })}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 30px 16px 18px", borderRadius: 999, background: C.coral, boxShadow: `0 8px 0 ${C.coralDark}`,
        fontFamily: FONTE, fontWeight: W.black, fontSize: 34, color: "#fff", whiteSpace: "nowrap", letterSpacing: -0.4, wordSpacing: 3 }}>
        <div style={{ width: 60, height: 60, borderRadius: "50%", background: "rgba(255,255,255,0.22)", border: "4px solid rgba(255,255,255,0.75)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <PaperPlaneIcon size={36} style={{ transform: `translate(${voa}px, ${-voa}px)` }} />
        </div>
        Segue a gente pra saber do lançamento
      </div>
    </div>,
  );
  const dy = 420 * (1 - outBack(entre(t, T[6], T[6] + 0.4), 1.4));
  out.push(<PertimEm key="pt" t={t} quadro={quadro} pose="acenando" expr={t >= E.pisca ? "piscadinha" : "sorrindo"} cx={P.cx} base={P.base + dy} altura={P.altura} desde={T[6]} />);
  if (t > E.pisca + 0.15 && t < E.pisca + 0.9) out.push(<div key="st" style={abs(400, 950, { opacity: interpolate(t, [E.pisca + 0.15, E.pisca + 0.35, E.pisca + 0.9], [0, 1, 0], clamp) })}><StarShape size={50} color={C.amarelo} /></div>);
  return <>{out}</>;
};

// ---------------------------------------------------------------- o fundo, a nota e a legenda
const Toldo: React.FC = () => {
  const n = 12, sw = 1080 / n, h = 92;
  return (
    <svg width={1080} height={h + 40} style={abs(0, 0)}>
      {Array.from({ length: n }).map((_, i) => <path key={i} d={`M${i * sw} 0 H${(i + 1) * sw} V${h} A${sw / 2} ${sw / 2.6} 0 0 1 ${i * sw} ${h} Z`} fill={i % 2 ? C.creme : C.coral} />)}
      <rect x={0} y={0} width={1080} height={14} fill={C.coralDark} />
    </svg>
  );
};
const Nota: React.FC<{ t: number }> = ({ t }) => {
  const a = entre(t, EV.virada.celular[1] - 0.2, EV.virada.celular[1] + 0.1) * (1 - entre(t, Chg.sai[0], Chg.sai[0] + 0.25));
  if (a <= 0) return null;
  const N = L.nota;
  return (
    <div style={abs(N.cx - 300, N.y - N.size, { width: 600, display: "flex", justifyContent: "center", opacity: a })}>
      <div style={{ fontFamily: FONT, fontWeight: W.extraBold, fontSize: N.size, lineHeight: `${N.size + 10}px`, color: C.tinta, background: "rgba(255,249,241,0.92)", borderRadius: 999,
        padding: "3px 18px", letterSpacing: 0.4, wordSpacing: 3, whiteSpace: "nowrap", boxShadow: "0 3px 8px rgba(34,28,25,0.12)" }}><span style={{ opacity: 0.7 }}>{N.texto}</span></div>
    </div>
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
export const FaltouUmTrem: React.FC<FaltouUmTremProps> = ({ mascara }) => {
  const quadro = useCurrentFrame();
  const t = quadro / FPS;
  if (mascara === "legenda") return <AbsoluteFill><LegendaPop t={t} branca /></AbsoluteFill>;
  const conteudo = (
    <>
      <CenaMesa t={t} quadro={quadro} />
      <Celular t={t} />
      <Recebido t={t} />
      <Fecho t={t} quadro={quadro} />
      <PertimCanto t={t} quadro={quadro} />
      <Nota t={t} />
    </>
  );
  if (mascara === "conteudo") return <AbsoluteFill>{conteudo}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ background: C.creme }}>
      <CremeBackground frame={quadro} rays raysCenter={[540, 900]} raysOpacity={0.16} enfeites={false} />
      <div style={abs(540 - 560, 950 - 560, { width: 1120, height: 1120, borderRadius: "50%", background: "radial-gradient(circle, rgba(242,80,43,0.14) 0%, rgba(242,80,43,0) 65%)" })} />
      <Toldo />
      {conteudo}
      <LegendaPop t={t} />
    </AbsoluteFill>
  );
};

export const FUT = { duracao: CENA.quadros, fps: FPS };
