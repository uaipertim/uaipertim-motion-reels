import React from "react";
import { Img, staticFile } from "remotion";
import { C, FONT, W } from "../config/theme";
import { SearchIcon, StoreIcon } from "../components/AppIcons";
import { StarShape } from "../components/Particles";
import { FONTE } from "../quiz/QuizMineiro";

// AS CARTAS COLECIONÁVEIS do Reel "Que tipo de cliente ocê é?": a frente, o verso, a virada em 3D e os desenhos usados no
// vídeo e na capa. Nenhum texto daqui é menor que 28 px nem fica a menos de 20 px da borda de carta, botão ou etiqueta.

export type CorCarta = "coral" | "verde" | "amarelo";
export const TOM: Record<CorCarta, { base: string; sombra: string; texto: string; rotulo: string }> = {
  coral: { base: C.coral, sombra: C.coralDark, texto: "#fff", rotulo: "#FFE1A3" },
  verde: { base: C.verde, sombra: C.verdeDark, texto: "#fff", rotulo: "#FFE1A3" },
  amarelo: { base: C.amarelo, sombra: "#C97F12", texto: C.tinta, rotulo: "#A62F10" },
};
export type Tipo = "ansioso" | "curioso" | "cacador" | "apressado" | "indeciso";
export type Carta = { tipo: Tipo; cor: CorCarta; nome: string; curto: string; tam: number; mania: string; poder: string; tamPoder: number };
export const CARTAS: Carta[] = [
  { tipo: "ansioso", cor: "coral", nome: "O ANSIOSO", curto: "Ansioso", tam: 100, mania: "Pergunta “já saiu?” de cinco em cinco minutos", poder: "Acompanha o pedido em\ntempo real, status por status", tamPoder: 49 },
  { tipo: "curioso", cor: "verde", nome: "O CURIOSO", curto: "Curioso", tam: 100, mania: "Quer testar tudo que tem na cidade", poder: "Cardápio, fotos e preços de\nvárias lojas num lugar só", tamPoder: 50 },
  { tipo: "cacador", cor: "amarelo", nome: "O CAÇADOR DE PONTOS", curto: "Caçador", tam: 61, mania: "Não perde uma promoção", poder: "Cada pedido concluído rende\nPão de Queijo Points, e os pontos\nviram cupom de desconto", tamPoder: 41 },
  { tipo: "apressado", cor: "coral", nome: "O APRESSADO", curto: "Apressado", tam: 98, mania: "Passa na loja no caminho de casa", poder: "Pede pelo app\ne busca no balcão", tamPoder: 58 },
  { tipo: "indeciso", cor: "verde", nome: "O INDECISO", curto: "Indeciso", tam: 100, mania: "Fica meia hora escolhendo como pagar", poder: "Pix ou cartão pelo app,\nou na entrega", tamPoder: 57 },
];
const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: x, top: y, ...extra });

// ---------------------------------------------------------------- os desenhos
export const Raio: React.FC<{ s: number; cor?: string }> = ({ s, cor = C.amarelo }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M14 1 L4 14 H11 L9 23 L20 9 H13 Z" fill={cor} strokeLinejoin="round" stroke={cor} strokeWidth="1.5" /></svg>
);
export const Estrela: React.FC<{ s: number; cor?: string }> = ({ s, cor = C.amarelo }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 2.5 L14.9 8.8 L21.8 9.6 L16.7 14.3 L18.1 21.1 L12 17.7 L5.9 21.1 L7.3 14.3 L2.2 9.6 L9.1 8.8 Z" fill={cor} stroke={cor} strokeWidth="1.6" strokeLinejoin="round" /></svg>
);
export const PaoDeQueijo: React.FC<{ s: number; vapor?: number }> = ({ s, vapor }) => (
  <svg width={s} height={s * 0.82} viewBox="0 0 200 164" style={{ overflow: "visible", display: "block" }}>
    {vapor !== undefined && [0, 1, 2].map((i) => {
      const u = (vapor * 0.7 + i / 3) % 1;
      return <path key={i} d={`M${66 + i * 34} ${10 - u * 34} c-10 -12 10 -20 0 -32`} stroke={C.coral} strokeWidth="7" strokeLinecap="round" fill="none" opacity={0.7 * Math.sin(Math.PI * u)} />;
    })}
    <ellipse cx="100" cy="90" rx="96" ry="70" fill="#D28F2C" /><ellipse cx="100" cy="82" rx="96" ry="70" fill="#F4C462" />
    <ellipse cx="68" cy="50" rx="36" ry="16" fill="#FFE8B0" transform="rotate(-18 68 50)" />
    {[[132, 60, 9], [150, 98, 7], [92, 116, 9], [52, 92, 7], [112, 88, 5]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#C47E1E" opacity={0.5} />)}
  </svg>
);
// o celular do Ansioso: a linha dos status (acesos até `feitos`); as linhas são barras, sem texto miúdo
export const CelularStatus: React.FC<{ h: number; feitos: number }> = ({ h, feitos }) => (
  <svg width={h * 0.6} height={h} viewBox="0 0 150 250" style={{ display: "block", overflow: "visible" }}>
    <rect width="150" height="250" rx="26" fill={C.tinta} /><rect x="9" y="9" width="132" height="232" rx="19" fill={C.papel} />
    <rect x="22" y="26" width="106" height="30" rx="12" fill={C.coral} /><rect x="36" y="37" width="60" height="8" rx="4" fill="#fff" />
    <path d="M36 88 V206" stroke="#E6DACB" strokeWidth="6" strokeLinecap="round" />
    <path d={`M36 88 V${88 + 39.3 * Math.max(0, Math.min(3, feitos - 1))}`} stroke={C.verde} strokeWidth="6" strokeLinecap="round" />
    {[0, 1, 2, 3].map((i) => {
      const on = Math.max(0, Math.min(1, feitos - i)), y = 88 + i * 39.3;
      return (
        <g key={i}>
          <circle cx="36" cy={y} r={12 + 2 * on} fill={on > 0.5 ? C.verde : "#DCCFBE"} />
          {on > 0.5 && <path d={`M30 ${y} L34.5 ${y + 5} L42.5 ${y - 5}`} stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          <rect x="60" y={y - 6} width={[62, 50, 58, 44][i]} height="12" rx="6" fill={on > 0.5 ? C.tinta : "#DCCFBE"} opacity={on > 0.5 ? 0.8 : 1} />
        </g>
      );
    })}
  </svg>
);
export const Relogio: React.FC<{ s: number; volta: number }> = ({ s, volta }) => (
  <svg width={s} height={s} viewBox="-110 -110 220 220" style={{ display: "block", overflow: "visible" }}>
    <circle r="104" fill={C.verdeDark} cy="7" /><circle r="104" fill={C.verde} /><circle r="86" fill={C.papel} />
    <path d="M0 0 V-80 A80 80 0 0 1 0 80 Z" fill={C.amarelo} opacity="0.75" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x="-4" y="-80" width="8" height={i % 3 ? 10 : 18} rx="4" fill={C.tinta} transform={`rotate(${i * 30})`} />)}
    <rect x="-6" y="-44" width="12" height="52" rx="6" fill={C.tinta} transform={`rotate(${volta / 12})`} />
    <rect x="-5" y="-68" width="10" height="78" rx="5" fill={C.coral} transform={`rotate(${volta})`} /><circle r="11" fill={C.tinta} />
  </svg>
);
export const IconePagar: React.FC<{ tipo: "pix" | "cartao" | "entrega"; s: number }> = ({ tipo, s }) => (
  <svg width={s} height={s} viewBox="0 0 48 48" style={{ display: "block" }}>
    {tipo === "pix" && <g fill="#2FA79A">{[[24, 11.5], [24, 36.5], [11.5, 24], [36.5, 24]].map(([x, y], i) => <rect key={i} x={x - 6.6} y={y - 6.6} width="13.2" height="13.2" rx="3" transform={`rotate(45 ${x} ${y})`} />)}</g>}
    {tipo === "cartao" && <g><rect x="3" y="9" width="42" height="30" rx="6" fill={C.coral} /><rect x="3" y="16" width="42" height="7" fill={C.tinta} /><rect x="9" y="29" width="14" height="5" rx="2.5" fill={C.amareloLight} /></g>}
    {tipo === "entrega" && <g><path d="M6 17 H42 L39 45 H9 Z" fill="#D9A566" /><path d="M6 17 H42 L41 24 H7 Z" fill="#BE8747" /><path d="M16 17 C16 3 32 3 32 17" stroke="#8B5A2B" strokeWidth="4" fill="none" /><circle cx="24" cy="33" r="7.5" fill={C.verde} /><path d="M20.5 33 L23 35.6 L27.8 30.4" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
  </svg>
);
// o desenho grande de cada carta (as cartinhas do fecho e a capa)
export const Emblema: React.FC<{ tipo: Tipo; s: number; t?: number }> = ({ tipo, s, t = 0 }) => (
  <div style={{ width: s, height: s, display: "flex", alignItems: "center", justifyContent: "center" }}>
    {tipo === "ansioso" && <div style={{ transform: `rotate(${-6 + 3 * Math.sin(t * 40) * Math.max(0, Math.sin(t * 3))}deg)` }}><CelularStatus h={s} feitos={3} /></div>}
    {tipo === "curioso" && <SearchIcon size={s} color={C.verde} />}
    {tipo === "cacador" && <PaoDeQueijo s={s} />}
    {tipo === "apressado" && <StoreIcon size={s} color={C.coral} />}
    {tipo === "indeciso" && <span style={{ fontFamily: FONT, fontWeight: W.black, fontSize: s * 1.05, lineHeight: `${s}px`, color: C.verde }}>?</span>}
  </div>
);

// ---------------------------------------------------------------- o brilho que passa pela carta (u: 0..1)
export const Brilho: React.FC<{ u: number; w: number; h: number; raio: number }> = ({ u, w, h, raio }) =>
  u <= 0 || u >= 1 ? null : (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: raio, pointerEvents: "none" }}>
      <div style={abs(-w * 0.5 + u * w * 1.9, -h * 0.2, { width: w * 0.2, height: h * 1.4, transform: "skewX(-18deg)", background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.62), rgba(255,255,255,0))" })} />
      <div style={abs(-w * 0.24 + u * w * 1.9, -h * 0.2, { width: w * 0.05, height: h * 1.4, transform: "skewX(-18deg)", background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.5), rgba(255,255,255,0))" })} />
    </div>
  );

// ---------------------------------------------------------------- o verso (coral, com a logo e o "?")
export const Verso: React.FC<{ w: number; h: number; brilho?: number; interroga?: boolean }> = ({ w, h, brilho = 0, interroga = true }) => {
  const m = Math.min(w, h), r = m * 0.09, d = m * 0.5;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: r, background: "#fff", boxShadow: `0 ${m * 0.02}px 0 #E2CDB2, 0 ${m * 0.05}px ${m * 0.08}px rgba(34,28,25,0.22)` }}>
      <div style={{ position: "absolute", inset: m * 0.045, borderRadius: r * 0.7, overflow: "hidden", background: `repeating-linear-gradient(135deg, ${C.coral} 0 ${m * 0.07}px, #E9462A ${m * 0.07}px ${m * 0.14}px)` }}>
        <div style={{ position: "absolute", inset: m * 0.04, borderRadius: r * 0.5, border: `${Math.max(3, m * 0.012)}px dashed ${C.amareloLight}` }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: m * 0.02 }}>
          <div style={{ width: d, height: d, borderRadius: "50%", background: C.amarelo, padding: d * 0.045, boxSizing: "border-box" }}><Img src={staticFile("img/uaipertim_logo.png")} style={{ width: "100%", height: "100%", display: "block" }} /></div>
          {interroga && <span style={{ fontFamily: FONT, fontWeight: W.black, fontSize: m * 0.32, lineHeight: 1, color: C.amarelo, textShadow: `0 ${m * 0.012}px 0 ${C.coralDark}` }}>?</span>}
        </div>
      </div>
      <Brilho u={brilho} w={w} h={h} raio={r} />
    </div>
  );
};

// ---------------------------------------------------------------- a frente
export const FX = { borda: 14, pad: 30, faixa: 214 };
export const Frente: React.FC<{ n: number; w: number; h: number; arte: React.ReactNode; topoArte: number; mania: number; poder: number; brilho: number; t: number }> = ({ n, w, h, arte, topoArte, mania, poder, brilho, t }) => {
  const c = CARTAS[n], k = TOM[c.cor], iw = w - 2 * FX.borda, ih = h - 2 * FX.borda;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 52, background: k.base, boxShadow: `0 14px 0 ${k.sombra}, 0 34px 46px rgba(34,28,25,0.2)` }}>
      <div style={abs(FX.borda, FX.borda, { width: iw, height: ih, borderRadius: 40, overflow: "hidden", background: `linear-gradient(180deg, ${C.papel} ${ih - FX.faixa}px, ${k.base} ${ih - FX.faixa}px)`, boxSizing: "border-box" })}>
        <div style={abs(FX.pad, 26, { background: k.base, borderRadius: 999, padding: "9px 26px", fontFamily: FONT, fontWeight: W.black, fontSize: 32, lineHeight: 1.1, letterSpacing: 0.5, color: k.texto, whiteSpace: "nowrap" })}>CARTA {String(n + 1).padStart(2, "0")}/05</div>
        <div style={{ position: "absolute", right: FX.pad, top: 30, display: "flex", gap: 6 }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ transform: `scale(${1 + 0.14 * Math.max(0, Math.sin(t * 4 - i * 0.9))})` }}><Estrela s={40} /></div>)}
        </div>
        <div style={abs(0, 88, { width: iw, height: 104, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: W.black, fontSize: c.tam, lineHeight: 1, letterSpacing: -c.tam * 0.012, wordSpacing: c.tam * 0.07, color: C.tinta, whiteSpace: "nowrap" })}>{c.nome}</div>
        <div style={abs(FX.pad, 192, { width: iw - 2 * FX.pad, textAlign: "center", fontFamily: FONT, fontWeight: W.medium, fontSize: 36, lineHeight: 1.22, color: "#4C423C", textWrap: "balance", opacity: mania, transform: `translateY(${(1 - mania) * 14}px)` } as React.CSSProperties)}>{c.mania}</div>
        <div style={abs(FX.pad, topoArte, { width: iw - 2 * FX.pad, height: ih - FX.faixa - topoArte - 20, borderRadius: 28, overflow: "hidden", background: "#F7EBDA", border: "4px solid #EBDAC2", boxSizing: "border-box" })}>{arte}</div>
        <div style={abs(0, ih - FX.faixa, { width: iw, height: FX.faixa, background: k.base, boxSizing: "border-box", padding: `0 ${FX.pad + 4}px`, display: "flex", flexDirection: "column", justifyContent: "center" })}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT, fontWeight: W.black, fontSize: 31, lineHeight: 1.1, letterSpacing: 1.5, color: k.rotulo }}>
            <div style={{ transform: `scale(${1 + 0.18 * Math.max(0, Math.sin(t * 5))})`, display: "flex" }}><Raio s={34} cor={k.rotulo} /></div>SUPERPODER</div>
          {/* antes da hora, o superpoder é segredo: três "?" pulando */}
          {poder <= 0.01 && <div style={{ display: "flex", gap: 46, height: 104, alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: W.black, fontSize: 96, lineHeight: 1, color: k.texto }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ display: "inline-block", opacity: 0.55 + 0.45 * Math.max(0, Math.sin(t * 4.5 - i * 0.9)), transform: `translateY(${-10 * Math.max(0, Math.sin(t * 4.5 - i * 0.9))}px) rotate(${[-8, 0, 8][i]}deg)` }}>?</span>)}</div>}
          <div style={{ display: poder <= 0.01 ? "none" : undefined, marginTop: 6, fontFamily: FONT, fontWeight: W.extraBold, fontSize: c.tamPoder, lineHeight: 1.16, letterSpacing: -0.4, wordSpacing: 2, color: k.texto, whiteSpace: "pre", opacity: Math.min(1, poder * 2), transform: `scale(${0.86 + 0.14 * poder})`, transformOrigin: "0% 50%" } as React.CSSProperties}>{c.poder}</div>
        </div>
      </div>
      <Brilho u={brilho} w={w} h={h} raio={52} />
    </div>
  );
};

// ---------------------------------------------------------------- a virada em 3D: `giro` 180 = o verso, 0 = a frente
export type Mov = { x?: number; y?: number; rz?: number; s?: number; giro?: number; eixo?: "Y" | "X"; tomba?: [number, number]; skew?: number; op?: number };
export const Carta3D: React.FC<{ x: number; y: number; w: number; h: number; mov: Mov; frente: React.ReactNode; verso: React.ReactNode }> = ({ x, y, w, h, mov, frente, verso }) => {
  const { x: dx = 0, y: dy = 0, rz = 0, s = 1, giro = 0, eixo = "Y", tomba = [0, 0], skew = 0 } = mov;
  const face: React.CSSProperties = { position: "absolute", inset: 0, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };
  return (
    <div style={abs(x, y, { width: w, height: h, transform: `translate(${dx}px, ${dy}px) rotate(${rz}deg) scale(${s}) skewX(${skew}deg)` })}>
      <div style={{ width: w, height: h, perspective: 2400, perspectiveOrigin: "50% 50%" }}>
        <div style={{ position: "relative", width: w, height: h, transformStyle: "preserve-3d", transform: `rotateX(${tomba[0]}deg) rotateY(${tomba[1]}deg) rotate${eixo}(${giro}deg)` }}>
          <div style={face}>{frente}</div>
          <div style={{ ...face, transform: `rotate${eixo}(180deg)` }}>{verso}</div>
        </div>
      </div>
    </div>
  );
};

// uma cartinha de frente, só com o desenho (o fecho e a capa)
export const Cartinha: React.FC<{ n: number; w: number; h: number; t?: number; emblema?: number; numero?: boolean; sobe?: number; lado?: number }> = ({ n, w, h, t = 0, emblema = 0.62, numero = true, sobe = 0, lado = 0 }) => {
  const c = CARTAS[n], k = TOM[c.cor];
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: w * 0.13, background: k.base, boxShadow: `0 ${w * 0.04}px 0 ${k.sombra}, 0 ${w * 0.09}px ${w * 0.12}px rgba(34,28,25,0.2)` }}>
      <div style={{ position: "absolute", inset: w * 0.055, borderRadius: w * 0.085, background: `linear-gradient(180deg, ${C.papel} 88%, ${k.base} 88%)`, overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {numero && <div style={{ position: "absolute", top: w * 0.09, width: "100%", display: "flex", justifyContent: "center", gap: w * 0.02 }}>{[0, 1, 2].map((i) => <Estrela key={i} s={w * 0.13} />)}</div>}
        <div style={{ marginTop: numero ? w * 0.12 : 0, transform: `translate(${lado}px, ${-sobe}px)` }}><Emblema tipo={c.tipo} s={w * emblema} t={t} /></div>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: h * 0.1, background: k.base }} />
      </div>
    </div>
  );
};
export { FONTE, StarShape };
