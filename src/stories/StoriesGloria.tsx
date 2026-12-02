import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FONT, W } from "../config/theme";
import { StarShape } from "../components/Particles";
import { piscadaEm } from "../personagem/rig";
import { FONTE, Fundo, PertimFixo, onda } from "../quiz/QuizMineiro";
import { Pracinha } from "../carrossel-animado/OQueMuda";

// STORIES "O GLÓRIA PERTIM" (out/stories/01-o-gloria-pertim/): 3 Stories animados, 1080 × 1920 (9:16), 30 fps, 7 s, SEM
// ÁUDIO (como os carrosséis animados #02 e #04, de onde vêm o fundo radial com os raios, a paleta, a tipografia e o Pertim) e
// em LOOP: toda animação é periódica na duração (D), então o quadro D é igual ao quadro 0. O texto fica parado desde o quadro 0
// (o Story também é visto no mudo e o texto tem de se explicar sozinho).
//   1 aproximação: "🧡 Ô, Glória!" + o texto; o Pertim acena na pracinha do carrossel #04; o selo "Novidade chegando" com brilhos;
//                  @uaipertim discreto no rodapé seguro. Sem logo grande e sem data;
//   2 enquete:     a pergunta no alto; o Pertim pensativo (celular numa mão, sacola na outra) e o "Vota aí 👇" entre a pergunta e
//                  a ÁREA LIVRE do sticker de enquete (x 140–940, y 900–1420): nada é desenhado nela (as opções são do Instagram);
//   3 perguntas:   a pergunta no alto; os ícones de comércios (sem nome de loja) e o Pertim curioso com a mão no queixo; a ÁREA
//                  LIVRE do sticker de perguntas (x 140–940, y 950–1370).
// Áreas seguras: texto só entre y 250 e y 1580 (a barra de perfil no alto e o campo de resposta embaixo).
// `mascara` (só para o QA): "texto" = só os textos; "conteudo" = tudo menos o fundo. `desloca` (QA do loop) soma quadros.

export const STORY = { width: 1080, height: 1920, fps: 30, quadros: 210 };
export const AREAS: Record<number, [number, number, number, number] | null> = { 1: null, 2: [140, 900, 940, 1420], 3: [140, 950, 940, 1370] };
export type StoriesGloriaProps = { n: 1 | 2 | 3; mascara?: "texto" | "conteudo"; desloca?: number };
const D = STORY.quadros;
const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: x, top: y, ...extra });
const Txt: React.FC<{ m?: string; children: React.ReactNode }> = ({ m, children }) => (m === "conteudo" ? null : <>{children}</>);
const Arte: React.FC<{ m?: string; children: React.ReactNode }> = ({ m, children }) => (m === "texto" ? null : <>{children}</>);
const rig = (f: number, extra = {}) => ({ respira: onda(f, D, 3), capacete: 0.8 * onda(f, D, 3, -0.7), piscada: piscadaEm([1.7, 4.4, 6.3], f / 30), ...extra });
const pulso = (f: number, ciclos: number, fase = 0) => (1 + onda(f, D, ciclos, fase)) / 2;

// os brilhos que piscam (periódicos)
const Faiscas: React.FC<{ f: number; pts: Array<[number, number, number]>; cor?: string }> = ({ f, pts, cor = C.amarelo }) => (
  <>
    {pts.map(([x, y, s], i) => {
      const k = Math.max(0, onda(f, D, 2 + (i % 3), i * 1.7));
      return <div key={i} style={abs(x - s / 2, y - s / 2, { transform: `scale(${0.3 + 0.7 * k}) rotate(${20 * onda(f, D, 1, i)}deg)`, opacity: 0.25 + 0.75 * k })}><StarShape size={s} color={i % 2 ? C.coral : cor} /></div>;
    })}
  </>
);
const Titulo: React.FC<{ y: number; size: number; children: React.ReactNode; w?: number }> = ({ y, size, children, w = 880 }) => (
  <div style={abs(540 - w / 2, y, { width: w, textAlign: "center", fontFamily: FONTE, fontWeight: W.black, fontSize: size, lineHeight: 1.12, letterSpacing: -size * 0.02, color: C.tinta, wordSpacing: size * 0.06 })}>{children}</div>
);
const Pilula: React.FC<{ s: number; children: React.ReactNode; cor?: string }> = ({ s, children, cor = C.coral }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: s * 0.4, background: cor, borderRadius: 999, padding: `${s * 0.36}px ${s * 0.85}px`, boxShadow: `0 ${s * 0.19}px 0 ${C.coralDark}`,
    fontFamily: FONTE, fontWeight: W.black, fontSize: s, lineHeight: 1, color: "#fff", whiteSpace: "nowrap", letterSpacing: s * 0.02, wordSpacing: s * 0.08 }}>{children}</div>
);

// ================================================================ 1 · aproximação
const Story1: React.FC<{ f: number; m?: string }> = ({ f, m }) => {
  const base = 1440, pa = 400;
  const sel = 1 + 0.05 * onda(f, D, 4);
  return (
    <>
      <Arte m={m}>
        <div style={abs(0, base - 1000, { width: 1080, height: 1350 })}><Pracinha f={f} D={D} base={1000} /></div>
        <PertimFixo altura={pa} pose="acenando" expr="sorrindo" style={{ left: 430 - 140 * (pa / 284), top: base + 2 - 270 * (pa / 284) }}
          rig={rig(f, { aceno: 14 * onda(f, D, 7) })} />
        <Faiscas f={f} pts={[[170, 760, 44], [910, 740, 40], [250, 905, 30], [840, 900, 34], [120, 600, 28], [960, 560, 30], [560, 1010, 26]]} />
      </Arte>
      <Txt m={m}>
        <Titulo y={300} size={128}>🧡 Ô, <span style={{ color: C.coral }}>Glória!</span></Titulo>
        <div style={abs(110, 480, { width: 860, textAlign: "center", fontFamily: FONTE, fontWeight: W.extraBold, fontSize: 50, lineHeight: 1.28, color: C.tinta, wordSpacing: 4 })}>
          Estamos preparando uma novidade para deixar o comércio da cidade mais <span style={{ color: C.coral }}>pertim de você.</span>
        </div>
        <div style={abs(0, 790, { width: 1080, display: "flex", justifyContent: "center", transform: `scale(${sel}) rotate(${-2 + 2 * onda(f, D, 2)}deg)` })}>
          <Pilula s={44}>✨ Novidade chegando</Pilula>
        </div>
        <div style={abs(0, 1500, { width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: W.extraBold, fontSize: 40, color: C.coral, opacity: 0.85, letterSpacing: 0.5 })}>@uaipertim</div>
      </Txt>
    </>
  );
};

// ================================================================ 2 · enquete (o sticker nativo vai na área livre)
// o celular na mão direita (em 201 207, no sistema do personagem), atrás da luva
const CelularMao: React.FC<{ brilho: number }> = ({ brilho }) => (
  <g transform="rotate(14 205 200)">
    <rect x="186" y="156" width="40" height="70" rx="8" fill={C.tinta} />
    <rect x="189.5" y="161" width="33" height="58" rx="5" fill="#FAF8F5" />
    <rect x="189.5" y="161" width="33" height="14" rx="5" fill={C.coral} />
    {[180, 192, 204].map((y) => <rect key={y} x="193" y={y} width="26" height="7" rx="3" fill="#E7DCCD" />)}
    <rect x="189.5" y="161" width="33" height="58" rx="5" fill="#FFE48A" opacity={0.3 * brilho} />
  </g>
);
const Story2: React.FC<{ f: number; m?: string }> = ({ f, m }) => {
  const pa = 280, px = 800, base = 888;
  const seta = 14 * pulso(f, 7);
  return (
    <>
      <Arte m={m}>
        <div style={abs(px - 230, base - 300, { width: 460, height: 880 - (base - 300), overflow: "hidden" })}><div style={{ width: 460, height: 460, borderRadius: "50%", background: `radial-gradient(circle, ${C.amareloLight}66 0%, ${C.amareloLight}00 68%)` }} /></div>
        <PertimFixo altura={pa} pose="sacola" expr="pensativo" style={{ left: px - 140 * (pa / 284), top: base - 270 * (pa / 284) }}
          rig={rig(f)} tras={<CelularMao brilho={pulso(f, 3)} />} />
        <Faiscas f={f} pts={[[650, 680, 30], [975, 690, 32], [990, 860, 26]]} />
        {/* a seta apontando para a área do sticker */}
        <svg width={90} height={110} viewBox="0 0 90 110" style={abs(330, 760 + seta)}>
          <path d="M45 8 V80" stroke={C.coral} strokeWidth="14" strokeLinecap="round" />
          <path d="M14 62 L45 96 L76 62" stroke={C.coral} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      </Arte>
      <Txt m={m}>
        <Titulo y={268} size={74} w={920}>Quando você quer pedir alguma coisa, o que costuma fazer <span style={{ color: C.coral }}>primeiro?</span></Titulo>
        <div style={abs(200, 668, { transform: `rotate(-3deg) scale(${1 + 0.04 * onda(f, D, 4)})`, transformOrigin: "50% 50%" })}><Pilula s={46}>Vota aí 👇</Pilula></div>
      </Txt>
    </>
  );
};

// ================================================================ 3 · caixinha de perguntas (o sticker nativo vai na área livre)
const Icone: React.FC<{ tipo: string }> = ({ tipo }) => {
  const s = 92;
  const g: Record<string, React.ReactNode> = {
    padaria: (<g><ellipse cx="50" cy="60" rx="34" ry="20" fill="#C47A2C" /><ellipse cx="50" cy="55" rx="32" ry="18" fill="#E39E4C" />{[36, 50, 64].map((x) => <path key={x} d={`M${x - 6} 48 Q${x} 54 ${x + 6} 62`} stroke="#F8DDA8" strokeWidth="5" strokeLinecap="round" fill="none" />)}</g>),
    mercadinho: (<g><path d="M14 26 H26 L36 64 H76 L84 36 H30" stroke={C.tinta} strokeWidth="6" fill="none" strokeLinejoin="round" strokeLinecap="round" /><rect x="38" y="30" width="16" height="22" rx="3" fill={C.verde} /><circle cx="58" cy="36" r="9" fill={C.coral} /><rect x="64" y="34" width="12" height="18" rx="3" fill={C.amarelo} /><circle cx="42" cy="76" r="7" fill={C.tinta} /><circle cx="70" cy="76" r="7" fill={C.tinta} /></g>),
    lanchonete: (<g><path d="M18 44 C18 22 82 22 82 44 Z" fill="#E39E4C" /><rect x="16" y="46" width="68" height="8" rx="4" fill={C.verde} /><rect x="18" y="55" width="64" height="11" rx="5" fill="#6B3B22" /><rect x="16" y="67" width="68" height="6" rx="3" fill={C.amarelo} /><path d="M18 75 H82 C82 86 18 86 18 75 Z" fill="#E39E4C" />{[36, 52, 64].map((x) => <circle key={x} cx={x} cy="32" r="2" fill="#FFF1C8" />)}</g>),
    farmacia: (<g><rect x="16" y="16" width="68" height="68" rx="18" fill={C.verde} /><path d="M50 30 V70 M30 50 H70" stroke="#fff" strokeWidth="14" strokeLinecap="round" /></g>),
    pet: (<g fill={C.coral}><ellipse cx="50" cy="64" rx="20" ry="16" /><ellipse cx="26" cy="44" rx="8" ry="11" /><ellipse cx="40" cy="28" rx="8" ry="11" /><ellipse cx="60" cy="28" rx="8" ry="11" /><ellipse cx="74" cy="44" rx="8" ry="11" /></g>),
    acougue: (<g><path d="M30 24 C52 14 82 30 78 54 C74 78 44 84 30 70 C18 58 14 32 30 24 Z" fill="#D9584A" /><path d="M36 34 C52 28 70 40 66 54" stroke="#F6C3B5" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="28" cy="72" r="9" fill="#FFF6EC" stroke="#E2CDB2" strokeWidth="3" /></g>),
  };
  return <svg width={s} height={s} viewBox="0 0 100 100">{g[tipo]}</svg>;
};
const LOJAS: Array<[string, string, number, number]> = [
  ["padaria", "Padaria", 160, 650], ["mercadinho", "Mercadinho", 305, 745], ["lanchonete", "Lanchonete", 160, 840],
  ["farmacia", "Farmácia", 920, 650], ["pet", "Pet shop", 775, 745], ["acougue", "Açougue", 920, 840],
];
const Story3: React.FC<{ f: number; m?: string }> = ({ f, m }) => {
  const pa = 300, px = 540, base = 930;
  return (
    <>
      <Arte m={m}>
        <div style={abs(px - 220, base - 290, { width: 440, height: 935 - (base - 290), overflow: "hidden" })}><div style={{ width: 440, height: 440, borderRadius: "50%", background: `radial-gradient(circle, ${C.amareloLight}66 0%, ${C.amareloLight}00 68%)` }} /></div>
        {/* o Pertim curioso, com a mão (o dedo) no queixo */}
        <PertimFixo altura={pa} pose="apontando" expr="curioso" style={{ left: px - 140 * (pa / 284), top: base - 270 * (pa / 284) }}
          rig={rig(f, { aceno: 150 + 4 * onda(f, D, 2) })} />
        {LOJAS.map(([tipo, , x, y], i) => {
          const bob = 9 * onda(f, D, 2, i * 1.1), gira = 4 * onda(f, D, 1, i * 0.9);
          return (
            <div key={tipo} style={abs(x - 62, y - 62 + bob, { width: 124, height: 124, borderRadius: 34, background: "#fff", border: `5px solid #EADBC6`, boxShadow: `0 8px 0 #E2CDB2`,
              display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${gira}deg)`, boxSizing: "border-box" })}><Icone tipo={tipo} /></div>
          );
        })}
        <Faiscas f={f} pts={[[420, 640, 28], [670, 620, 30], [540, 960 - 20, 0]].filter((p) => p[2] > 0) as Array<[number, number, number]>} />
      </Arte>
      <Txt m={m}>
        <Titulo y={280} size={70}>Qual loja ou tipo de comércio do <span style={{ color: C.coral }}>Glória</span> você gostaria de encontrar no UaiPertim? 👀</Titulo>
        {LOJAS.map(([tipo, nome, x, y], i) => (
          <div key={tipo} style={abs(x - 110, y + 60 + 9 * onda(f, D, 2, i * 1.1), { width: 220, textAlign: "center", fontFamily: FONT, fontWeight: W.extraBold, fontSize: 25, color: C.tinta, opacity: 0.85 })}>{nome}</div>
        ))}
      </Txt>
    </>
  );
};

// ================================================================ a montagem
export const StoriesGloria: React.FC<StoriesGloriaProps> = ({ n, mascara, desloca = 0 }) => {
  const f = useCurrentFrame() + desloca;
  const S = n === 1 ? Story1 : n === 2 ? Story2 : Story3;
  const inner = <S f={f} m={mascara} />;
  if (mascara) return <AbsoluteFill>{inner}</AbsoluteFill>;
  return (
    <AbsoluteFill>
      <Fundo f={f} D={D} cy={n === 1 ? 1150 : 760} cor={C.amarelo} seed={`story-gloria-${n}`} pts={[]} />
      {inner}
    </AbsoluteFill>
  );
};
