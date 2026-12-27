import React from "react";
import { C, FONT, W } from "../config/theme";
import { FONTE } from "../quiz/QuizMineiro";
import { Estrela } from "../que-tipo-de-cliente/Cartas";
import { clamp01, outCubic } from "../pedir-no-uaipertim/efeitos";

// AS PEÇAS DA SÉRIE "MITO OU VERDADE?" (EP.01 feito fora daqui; recriadas em código a partir do vídeo dele): o selo do episódio,
// o contador de rodadas, o balão da frase, o carimbo de madeira, a marca carimbada, o suspense de 3 pontinhos e o impacto.
// Nada aqui sabe de um episódio: servem para o EP.03 em diante e para as capas. Nenhum texto fica a menos de 20 px de uma borda.

export type Veredito = "mito" | "verdade";
export const TOMV: Record<Veredito, { nome: string; base: string; sombra: string; claro: string; fundo: string }> = {
  mito: { nome: "MITO", base: C.coral, sombra: C.coralDark, claro: C.coralLight, fundo: "#FFEFE6" },
  verdade: { nome: "VERDADE", base: C.verde, sombra: C.verdeDark, claro: C.verdeLight, fundo: "#EDF6E8" },
};
export const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: x, top: y, ...extra });

export const Pilula: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: s * 0.4, background: C.coral, borderRadius: 999, padding: `${s * 0.44}px ${s * 0.95}px`, boxShadow: `0 ${s * 0.19}px 0 ${C.coralDark}`, fontFamily: FONTE, fontWeight: W.black, fontSize: s, lineHeight: 1.05, color: "#fff", whiteSpace: "nowrap" }}>{children}</div>
);
export const SeloEpisodio: React.FC<{ n: number; s?: number }> = ({ n, s = 46 }) => <Pilula s={s}><Estrela s={s * 1.1} /><span style={{ letterSpacing: s * 0.05 }}>EPISÓDIO {String(n).padStart(2, "0")}</span></Pilula>;

// o ✕ e o ✓ numa bolinha
export const Sinal: React.FC<{ tipo: Veredito; s: number; fundo?: string; traco?: string }> = ({ tipo, s, fundo, traco = "#fff" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{ display: "block", flexShrink: 0 }}>
    <circle cx="12" cy="12" r="12" fill={fundo ?? TOMV[tipo].base} />
    <path d={tipo === "mito" ? "M7.8 7.8 L16.2 16.2 M16.2 7.8 L7.8 16.2" : "M6.6 12.4 L10.4 16.2 L17.4 8.6"} stroke={traco} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// "RODADA 2/4" e as bolinhas: a que passou mostra o veredito, a de agora fica amarela. `feitas` = quantas já têm resposta
export const Contador: React.FC<{ respostas: Veredito[]; atual: number; feitas: number; pulso?: number; titulo?: boolean; s?: number }> = ({ respostas, atual, feitas, pulso = 0, titulo = true, s = 36 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: s * 0.6, background: C.papel, borderRadius: 999, padding: `${s * 0.36}px ${s * 0.85}px`, boxShadow: "0 5px 16px rgba(120,80,40,0.2)", fontFamily: FONT, fontWeight: W.black, fontSize: s, lineHeight: 1.1, color: C.tinta, whiteSpace: "nowrap" }}>
    {titulo && <span style={{ letterSpacing: s * 0.03 }}>RODADA {atual + 1}/{respostas.length}</span>}
    <div style={{ display: "flex", gap: s * 0.3 }}>
      {respostas.map((r, i) => (
        <div key={i} style={{ transform: `scale(${i === (feitas > atual ? feitas - 1 : atual) ? 1 + 0.3 * pulso : 1})` }}>
          {i < feitas ? <Sinal tipo={r} s={s * 1.4} /> : (
            <div style={{ width: s * 1.4, height: s * 1.4, borderRadius: "50%", background: i === atual ? C.amarelo : "#EFE2CF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: s * 0.82, lineHeight: 1, color: i === atual ? C.tinta : "#A8937C" }}>{i + 1}</div>
          )}
        </div>
      ))}
    </div>
  </div>
);

// uma linha com o trecho *marcado* em destaque
export const Linha: React.FC<{ txt: string }> = ({ txt }) => (
  <div style={{ whiteSpace: "nowrap" }}>
    {txt.split("*").map((p, i) => (i % 2 ? <span key={i} style={{ background: "#FFDDA6", color: "#B8330F", borderRadius: "0.18em", padding: "0 0.16em", margin: "0 -0.04em" }}>{p}</span> : <span key={i}>{p}</span>))}
  </div>
);
// o balão da frase, centrado em (0, 0): a largura segue o texto (linhas já quebradas no roteiro), sempre com folga
export const BalaoFrase: React.FC<{ linhas: string[]; s: number; tipo?: Veredito; rabicho?: number; op?: number }> = ({ linhas, s, tipo, rabicho = 1, op = 1 }) => {
  const borda = tipo ? TOMV[tipo].base : C.tinta;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(-50%, -50%)", opacity: op }}>
      <div style={{ position: "relative", background: C.papel, border: `7px solid ${borda}`, borderRadius: s * 0.6, padding: `${s * 0.48}px ${s * 0.7}px`, boxShadow: `0 10px 0 ${tipo ? TOMV[tipo].sombra : "#DCC6A8"}`, fontFamily: FONT, fontWeight: W.black, fontSize: s, lineHeight: 1.24, letterSpacing: -s * 0.018, color: C.tinta, textAlign: "center" }}>
        {linhas.map((l, i) => <Linha key={i} txt={l} />)}
      </div>
      {rabicho > 0.02 && <svg width={76} height={60} viewBox="0 0 76 60" style={{ position: "absolute", left: "24%", bottom: -53, overflow: "visible", transform: `scaleY(${rabicho})`, transformOrigin: "50% 0%" }}><path d="M6 0 L22 52 L66 0 Z" fill={C.papel} /><path d="M6 3.5 L22 52 L66 3.5" fill="none" stroke={borda} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" /></svg>}
      <svg width={s * 0.55 + 28} height={s * 0.55 + 28} viewBox="0 0 76 76" style={{ position: "absolute", left: -s * 0.55, top: -s * 0.3 }}>
        <circle cx="38" cy="38" r="33" fill={C.amarelo} stroke={C.tinta} strokeWidth="6" />
        <path d="M22 46 V36 Q22 26 32 25 M42 46 V36 Q42 26 52 25" stroke={C.tinta} strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx="27" cy="44" r="6.5" fill={C.tinta} /><circle cx="47" cy="44" r="6.5" fill={C.tinta} />
      </svg>
    </div>
  );
};

// o carimbo de madeira. A base fica em y = 272 do desenho; a largura segue a palavra
export const LARGURA_CARIMBO: Record<Veredito, number> = { mito: 290, verdade: 368 };
export const Carimbo: React.FC<{ tipo: Veredito; h: number }> = ({ tipo, h }) => {
  const w = LARGURA_CARIMBO[tipo], m = w / 2, c = TOMV[tipo], o = { stroke: C.tinta, strokeWidth: 7, strokeLinejoin: "round" as const };
  return (
    <svg width={(h * w) / 280} height={h} viewBox={`0 0 ${w} 280`} style={{ display: "block", overflow: "visible" }}>
      <path d={`M${m - 24} 70 L${m - 36} 122 H${m + 36} L${m + 24} 70 Z`} fill="#C98A3F" {...o} />
      <path d={`M${m} 6 C${m + 42} 6 ${m + 54} 34 ${m + 46} 58 C${m + 40} 80 ${m - 40} 80 ${m - 46} 58 C${m - 54} 34 ${m - 42} 6 ${m} 6 Z`} fill="#E3B069" {...o} />
      <path d={`M${m - 28} 36 Q${m - 22} 20 ${m - 6} 18`} stroke="#F9DFB2" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d={`M42 116 H${w - 42} L${w - 8} 160 H8 Z`} fill={c.claro} {...o} />
      <path d={`M22 236 H${w - 22} V260 Q${w - 22} 272 ${w - 34} 272 H34 Q22 272 22 260 Z`} fill={c.sombra} {...o} />
      <rect x="6" y="150" width={w - 12} height="92" rx="14" fill={c.base} {...o} />
      <rect x="18" y="162" width={w - 36} height="68" rx="8" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="3.5" strokeDasharray="11 8" />
      <text x={m} y="215" textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize="53" letterSpacing="1.5" fill="#fff">{c.nome}</text>
    </svg>
  );
};
// a marca que o carimbo deixa (s = o tamanho da letra)
export const Marca: React.FC<{ tipo: Veredito; s: number; sinal?: boolean }> = ({ tipo, s, sinal = true }) => {
  const c = TOMV[tipo];
  return (
    <div style={{ display: "inline-block", background: c.fundo, border: `${s * 0.1}px solid ${c.base}`, borderRadius: s * 0.3, padding: s * 0.12, boxShadow: `0 ${s * 0.13}px 0 ${c.sombra}, 0 ${s * 0.3}px ${s * 0.45}px rgba(34,28,25,0.2)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: s * 0.24, border: `${Math.max(3, s * 0.045)}px dashed ${c.base}`, borderRadius: s * 0.16, padding: `${s * 0.12}px ${s * 0.4}px`, fontFamily: FONT, fontWeight: W.black, fontSize: s, lineHeight: 1.1, letterSpacing: s * 0.03, color: c.base, whiteSpace: "nowrap" }}>
        {sinal && <Sinal tipo={tipo} s={s * 0.84} traco={c.fundo} />}{c.nome}
      </div>
    </div>
  );
};
// os 3 pontinhos do suspense (coral, amarelo e verde), pulando um depois do outro
export const Suspense: React.FC<{ t: number; s?: number }> = ({ t, s = 36 }) => (
  <div style={{ display: "inline-flex", gap: s * 0.75, background: C.papel, border: `6px solid ${C.amarelo}`, borderRadius: 999, padding: `${s * 0.85}px ${s * 1.2}px`, boxShadow: "0 8px 0 #E9C98A" }}>
    {[C.coral, C.amarelo, C.verde].map((c, i) => <div key={i} style={{ width: s, height: s, borderRadius: "50%", background: c, transform: `translateY(${-s * 0.55 * Math.max(0, Math.sin(t * 11 - i * 1.05))}px)` }} />)}
  </div>
);
// a pancada: raios e poeira saindo de (0, 0); u = 0..1
export const Impacto: React.FC<{ u: number; cor: string; rx?: number; ry?: number }> = ({ u, cor, rx = 420, ry = 210 }) => {
  if (u <= 0 || u >= 1) return null;
  const k = outCubic(u), op = clamp01((1 - u) * 2.2);
  return (
    <svg width={2} height={2} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: op }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i * 2 * Math.PI) / 16 + 0.12, c = Math.cos(a), s = Math.sin(a), r0 = 0.82 + 0.34 * k, r1 = r0 + 0.3 * (1 - u) + 0.05;
        return <line key={i} x1={c * rx * r0} y1={s * ry * r0} x2={c * rx * r1} y2={s * ry * r1} stroke={i % 2 ? C.amarelo : cor} strokeWidth={14} strokeLinecap="round" />;
      })}
      {Array.from({ length: 12 }).map((_, i) => { const a = i * 2.4, r = 0.85 + 0.5 * k; return <circle key={`p${i}`} cx={Math.cos(a) * rx * r} cy={Math.sin(a) * ry * r + 60} r={(20 + (i % 3) * 8) * (1 - 0.6 * u)} fill="#E8D5BB" />; })}
    </svg>
  );
};
