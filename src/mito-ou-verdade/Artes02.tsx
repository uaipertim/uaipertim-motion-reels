import React from "react";
import { C, FONT, W } from "../config/theme";
import { BreadIcon } from "../components/Icons";
import { ClockIcon, ScooterIcon, StoreIcon } from "../components/AppIcons";
import { ShopChar } from "../components/Town";
import { MarcaPin } from "../personagem/Pertim";
import { inOut, outCubic } from "../pedir-no-uaipertim/efeitos";
import { Hamburguer } from "../o-que-voces-querem/OQueVocesQuerem";
import { Acai } from "../que-tipo-de-cliente/QueTipoDeCliente";
import { IconePagar } from "../que-tipo-de-cliente/Cartas";
import { abs, Sinal } from "./Serie";
import { Arte, entre, mistura, mola, montaEpisodio } from "./MitoOuVerdade";
import ROTEIRO from "../../reels/mito-ou-verdade-02/roteiro.json";
import CENA from "../../reels/mito-ou-verdade-02/dados/cena.json";
import VISEMAS from "../../reels/mito-ou-verdade-02/dados/visemas.json";
import LEGENDA from "../../reels/mito-ou-verdade-02/dados/legenda.json";

// AS ARTES DO EP.02: a ilustração grande de cada resposta (886 px de largura; a faixa de cima, até y 62, é do selo "Lojas e valores
// ilustrativos" e da marca do carimbo). Os eventos (E.pix, E.toca…) vêm das palavras da voz: "eventos" no roteiro.json.

const txt = (s: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: FONT, fontWeight: W.black, fontSize: s, lineHeight: 1.12, letterSpacing: -0.5, color: C.tinta, whiteSpace: "nowrap", ...extra });
const cartao = (cor = "#EADBC6", sombra = "#E2CDB2"): React.CSSProperties => ({ background: "#fff", border: `6px solid ${cor}`, borderRadius: 30, boxShadow: `0 8px 0 ${sombra}`, boxSizing: "border-box" });
// a mão que toca: o dedo aponta para (0, 0)
const Dedo: React.FC<{ x: number; y: number; aperta?: number; s?: number; op?: number }> = ({ x, y, aperta = 0, s = 1, op = 1 }) => (
  <svg width={2} height={2} style={abs(x, y, { overflow: "visible", opacity: op, zIndex: 3 })}>
    {aperta > 0 && aperta < 1 && <circle r={20 + 56 * aperta} fill="none" stroke={C.amarelo} strokeWidth={10 * (1 - aperta)} />}
    <g transform={`scale(${s * (1 - 0.12 * Math.sin(Math.PI * aperta))}) rotate(-14) translate(-32 -4)`}><path d="M32 4 q11 0 11 11 v38 l24 6 q15 4 14 19 l-3 25 q-3 19 -22 19 h-22 q-13 0 -20 -11 l-18 -30 q-5 -9 4 -14 q8 -4 15 4 l6 8 v-64 q0 -11 11 -11z" fill="#F4C08E" stroke={C.tinta} strokeWidth="5.5" strokeLinejoin="round" /><path d="M43 56 v20 M57 60 v18" stroke={C.tinta} strokeWidth="4" strokeLinecap="round" opacity="0.5" /></g>
  </svg>
);

// ---------------------------------------------------------------- 1 · Pix, cartão, na entrega; e a nota com as moedas de troco
const Nota: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.54} viewBox="0 0 240 130" style={{ display: "block" }}><rect x="4" y="4" width="232" height="122" rx="16" fill="#8CCB7C" stroke={C.verdeDark} strokeWidth="7" /><rect x="20" y="20" width="200" height="90" rx="8" fill="none" stroke={C.verdeDark} strokeWidth="3.5" strokeDasharray="9 7" opacity="0.6" /><circle cx="120" cy="65" r="35" fill="#fff" stroke={C.verdeDark} strokeWidth="6" /><text x="120" y="79" textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize="38" fill={C.verdeDark}>R$</text><circle cx="46" cy="65" r="9" fill={C.verdeDark} /><circle cx="194" cy="65" r="9" fill={C.verdeDark} /></svg>
);
const Moeda: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{ display: "block", overflow: "visible" }}><circle cx="50" cy="55" r="46" fill="#C97F12" /><circle cx="50" cy="49" r="46" fill={C.amarelo} /><circle cx="50" cy="49" r="34" fill="none" stroke="#C97F12" strokeWidth="5" /><path d="M50 30 L55.5 42.5 L69 44 L59 53 L62 66 L50 59 L38 66 L41 53 L31 44 L44.5 42.5 Z" fill="#FFE9B0" /></svg>
);
const Pagamento: Arte = ({ t, E, w }) => {
  const p = inOut(entre(t, E.troco - 0.28, E.troco + 0.1)), L1 = [250, 250, 298], L2 = [178, 254, 336];
  const X1 = [26, 294, 562], X2 = [w / 2 - 400, w / 2 - 206, w / 2 + 64];
  return (
    <>
      {(["pix", "cartao", "entrega"] as const).map((tipo, i) => {
        const k = mola(t, E.abre + 0.2 + 0.1 * i, 0.35, 1.8), dito = t >= E[tipo], cw = mistura(L1[i], L2[i], p), ch = mistura(206, 84, p), ic = mistura(112, 54, p), on = p > 0.5 ? i === 2 : dito;
        const y = mistura(76, 72, p), pul = 1 + 0.015 * Math.sin(t * 4 + i * 1.5) + 0.1 * Math.sin(Math.PI * entre(t, E[tipo], E[tipo] + 0.35));
        return k <= 0.01 ? null : (
          <div key={tipo} style={abs(mistura(X1[i], X2[i], p), y, { width: cw, height: ch, ...cartao(on ? C.verde : undefined, on ? C.verdeDark : undefined), transform: `scale(${k * pul})`, opacity: mistura(0.5, 1, entre(t, E[tipo] - 0.05, E[tipo] + 0.1)) })}>
            <div style={abs(mistura(cw / 2 - 6 - ic / 2, 18, p), mistura(14, 9, p))}><IconePagar tipo={tipo} s={ic} /></div>
            <div style={abs(mistura(0, 80, p), mistura(134, 14, p), { width: p > 0.5 ? undefined : cw - 12, textAlign: "center", ...txt(mistura(42, 38, p)) })}>{["Pix", "Cartão", "Na entrega"][i]}</div>
          </div>
        );
      })}
      {p > 0.3 && (
        <>
          <div style={abs(110, 190 - 220 * (1 - mola(t, E.troco - 0.05, 0.35, 1.6)), { transform: `rotate(${-6 + 2 * Math.sin(t * 3)}deg)` })}><Nota w={206} /></div>
          {[[366, 212, 86], [442, 192, 94], [530, 212, 86]].map(([x, y, s], i) => { const u = entre(t, E.troco + 0.2 + 0.13 * i, E.troco + 0.55 + 0.13 * i); return u <= 0 ? null : <div key={i} style={abs(x, y - 260 * (1 - u * u) - 26 * Math.abs(Math.sin(Math.PI * entre(t, E.troco + 0.55 + 0.13 * i, E.troco + 0.8 + 0.13 * i))), { transform: `rotate(${220 * (1 - u)}deg)` })}><Moeda s={s} /></div>; })}
          <div style={abs(640, 208, { transform: `scale(${mola(t, E.troco + 0.35, 0.35, 2.2)}) rotate(3deg)`, background: C.verde, borderRadius: 26, boxShadow: `0 8px 0 ${C.verdeDark}`, padding: "14px 30px", ...txt(50, { color: "#fff" }) })}>Troco</div>
        </>
      )}
    </>
  );
};

// ---------------------------------------------------------------- 2 · o pedido antigo, o toque em "Pedir de novo" e os itens pulando para a sacola
const ITENS = [<Hamburguer key="h" s={96} />, <BreadIcon key="b" size={98} />, <Acai key="a" s={90} />];
const DeNovo: Arte = ({ t, E }) => {
  const toque = E.toca + 0.12, k = mola(t, E.abre + 0.2, 0.35, 1.6), ap = entre(t, toque, toque + 0.35), n = ITENS.filter((_, i) => t >= toque + 0.72 + 0.2 * i).length;
  const cheia = Math.max(0, ...ITENS.map((_, i) => Math.sin(Math.PI * entre(t, toque + 0.7 + 0.2 * i, toque + 0.95 + 0.2 * i)))), conf = Math.sin(Math.PI * 3 * entre(t, E.confere, E.confere + 0.6)), ok = mola(t, E.pronto, 0.35, 2.4);
  return (
    <div style={abs(0, 12)}>
      <div style={abs(28, 74, { width: 500, height: 288, ...cartao(), transform: `scale(${k})` })}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 22px 0", ...txt(37) }}><ClockIcon size={44} color={C.coral} />Semana passada</div>
        {ITENS.map((it, i) => <div key={i} style={abs(22 + i * 150, 68, { width: 138, height: 108, borderRadius: 22, background: ["#FFE2B0", "#FFE9C4", "#E9DCEF"][i], display: "flex", alignItems: "center", justifyContent: "center" })}>{it}</div>)}
        <div style={abs(22, 188 + 6 * Math.sin(Math.PI * ap), { width: 438, height: 70, borderRadius: 24, background: C.coral, boxShadow: `0 ${7 - 6 * Math.sin(Math.PI * ap)}px 0 ${C.coralDark}`, display: "flex", alignItems: "center", justifyContent: "center", ...txt(42, { color: "#fff" }) })}>Pedir de novo</div>
      </div>
      {/* a sacola */}
      <div style={abs(590, 96, { transform: `scale(${mola(t, E.abre + 0.32, 0.35, 1.8)}) rotate(${5 * conf}deg) scale(${1 + 0.06 * cheia}, ${1 - 0.05 * cheia})`, transformOrigin: "50% 100%" })}>
        <svg width={244} height={266} viewBox="0 0 244 266" style={{ display: "block", overflow: "visible" }}>
          <path d="M78 82 V54 Q78 12 122 12 Q166 12 166 54 V82" stroke={C.coralDark} strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d="M22 74 H222 L238 240 Q240 260 220 260 H24 Q4 260 6 240 Z" fill={C.coral} /><path d="M22 74 H222 L224 94 H20 Z" fill={C.coralDark} />
          <circle cx="122" cy="172" r="58" fill={C.creme} /><MarcaPin transform="translate(122 172) scale(4.3)" />
        </svg>
        {n > 0 && ok <= 0.01 && <div style={abs(188, 34, { width: 82, height: 82, borderRadius: "50%", background: C.amarelo, border: `6px solid ${C.tinta}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.2 * cheia})`, ...txt(46) })}>{n}</div>}
        {ok > 0.01 && <div style={abs(184, 30, { transform: `scale(${ok})` })}><Sinal tipo="verdade" s={92} /></div>}
      </div>
      {ITENS.map((it, i) => { const u = entre(t, toque + 0.25 + 0.2 * i, toque + 0.75 + 0.2 * i); return u <= 0 || u >= 1 ? null : <div key={i} style={abs(mistura(76 + i * 150, 664, u), mistura(146, 150, u) - 84 * Math.sin(Math.PI * u), { transform: `rotate(${200 * u}deg) scale(${1.1 - 0.5 * u})`, zIndex: 2 })}>{it}</div>; })}
      <Dedo x={mistura(620, 400, outCubic(entre(t, toque - 0.5, toque - 0.05)))} y={mistura(420, 312, outCubic(entre(t, toque - 0.5, toque - 0.05))) + 130 * inOut(entre(t, toque + 0.6, toque + 1))} aperta={ap} op={entre(t, toque - 0.5, toque - 0.35) * (1 - entre(t, toque + 0.7, toque + 0.95))} />
    </div>
  );
};

// ---------------------------------------------------------------- 3 · a conversa com a loja
const Cebola: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{ display: "block", overflow: "visible" }}><path d="M44 22 Q40 8 34 2 M50 20 Q50 8 52 0 M56 22 Q62 10 70 6" stroke={C.verde} strokeWidth="6" strokeLinecap="round" fill="none" /><path d="M50 18 C62 32 90 38 90 64 C90 86 70 94 50 94 C30 94 10 86 10 64 C10 38 38 32 50 18 Z" fill="#B9699E" /><path d="M50 22 C44 42 34 50 34 68 Q34 86 46 93 M50 22 C56 42 66 50 66 68 Q66 86 54 93" stroke="#8E4379" strokeWidth="4" fill="none" /><path d="M22 60 Q22 48 32 42" stroke="#E9BBD8" strokeWidth="6" fill="none" strokeLinecap="round" /></svg>
);
const Conversa: Arte = ({ t, E }) => {
  const c = mola(t, E.cliente, 0.35, 1.7), dg = mola(t, E.digita, 0.25, 1.6) * (t < E.loja ? 1 : 0), l = mola(t, E.loja, 0.35, 1.9), corta = entre(t, E.loja + 0.35, E.loja + 0.6);
  return (
    <div style={abs(0, 12)}>
      {/* o cliente */}
      <div style={abs(752, 78, { transform: `scale(${mola(t, E.abre + 0.2, 0.35, 1.8)})` })}><svg width={108} height={108} viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill={C.amarelo} /><clipPath id="mov-cli"><circle cx="50" cy="50" r="48" /></clipPath><g clipPath="url(#mov-cli)"><path d="M14 104 Q16 74 50 74 Q84 74 86 104 Z" fill={C.coral} /></g><circle cx="50" cy="46" r="25" fill="#F0B98A" /><path d="M24 46 Q22 16 50 16 Q78 16 76 46 Q70 32 58 30 Q38 34 24 46 Z" fill="#5B3420" /><circle cx="41" cy="48" r="3.6" fill={C.tinta} /><circle cx="59" cy="48" r="3.6" fill={C.tinta} /><path d="M41 57 Q50 66 59 57" stroke={C.tinta} strokeWidth="4" fill="none" strokeLinecap="round" /></svg></div>
      <div style={abs(0, 84, { width: 732, display: "flex", justifyContent: "flex-end", transform: `scale(${Math.max(0.001, c)})`, transformOrigin: "100% 60%" })}>
        <div style={{ background: C.coral, borderRadius: "34px 34px 8px 34px", boxShadow: `0 8px 0 ${C.coralDark}`, padding: "20px 34px", ...txt(45, { color: "#fff" }) }}>Pode mandar sem cebola?</div>
      </div>
      {/* a loja */}
      <div style={abs(30, 194, { transform: `scale(${mola(t, E.abre + 0.3, 0.35, 1.8)})`, transformOrigin: "50% 100%" })}><ShopChar kind="lanchonete" width={140} mood="happy" look={[0.7, -0.3]} lit={1} awning={0.3 + 0.2 * Math.sin(t * 3)} /></div>
      {dg > 0.01 && <div style={abs(200, 232, { ...cartao(), borderRadius: "34px 34px 34px 8px", padding: "24px 34px", display: "flex", gap: 14, transform: `scale(${dg})`, transformOrigin: "0% 100%" })}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 24, height: 24, borderRadius: "50%", background: C.coral, opacity: 0.8, transform: `translateY(${-10 * Math.max(0, Math.sin(t * 11 - i))}px)` }} />)}</div>}
      {l > 0.01 && <div style={abs(200, 222, { ...cartao(C.verde, C.verdeDark), borderRadius: "34px 34px 34px 8px", padding: "20px 38px", transform: `scale(${l})`, transformOrigin: "0% 100%", ...txt(54) })}>Pode deixar!</div>}
      {/* a cebola, que fica de fora */}
      <div style={abs(692, 208, { transform: `scale(${mola(t, E.cliente + 0.35, 0.35, 2)}) rotate(${6 * Math.sin(t * 4) * (1 - corta)}deg)` })}><Cebola s={140} /></div>
      {corta > 0 && <svg width={170} height={160} viewBox="0 0 170 160" style={abs(677, 206)}><path d={`M20 142 L${20 + 130 * corta} ${142 - 124 * corta}`} stroke={C.coral} strokeWidth="17" strokeLinecap="round" /></svg>}
    </div>
  );
};

// ---------------------------------------------------------------- 4 · o cliente escolhe entrega ou retirada; quem leva, a loja aponta
const Avental: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><path d="M12 100 Q14 66 50 66 Q86 66 88 100 Z" fill="#fff" stroke="#EADBC6" strokeWidth="3" /><path d="M34 68 V100 H66 V68 Z" fill={C.verde} /><circle cx="50" cy="42" r="24" fill="#E8AE80" /><path d="M24 36 Q26 10 50 10 Q74 10 76 36 Z" fill={C.verde} /><rect x="20" y="32" width="60" height="9" rx="4.5" fill={C.verdeDark} /><circle cx="42" cy="48" r="3.4" fill={C.tinta} /><circle cx="58" cy="48" r="3.4" fill={C.tinta} /><path d="M42 55 Q50 62 58 55" stroke={C.tinta} strokeWidth="3.6" fill="none" strokeLinecap="round" /></svg>
);
const QuemLeva: Arte = ({ t, E, w }) => {
  const p = inOut(entre(t, E.quem - 0.25, E.quem + 0.12)), sel = t >= E.quem - 0.2 ? 0 : t >= E.retirada ? 1 : 0, fw = 316, x = mistura(w / 2 - fw / 2, 32, p);
  const ty = (i: number) => 82 + 22 + i * 122 + 60, dy = t < E.retirada - 0.2 ? ty(0) : mistura(ty(0), ty(1), inOut(entre(t, E.retirada - 0.2, E.retirada))) - (ty(1) - ty(0)) * inOut(entre(t, E.quem - 0.35, E.quem - 0.15));
  const ap = [E.entrega, E.retirada, E.quem - 0.15].map((q) => entre(t, q, q + 0.35)).find((v) => v > 0 && v < 1) ?? 0;
  const vez = t < E.decide ? Math.floor((t - E.quem) / 0.45) % 2 : Math.floor((t - E.decide) / 0.8) % 2, q = mola(t, E.quem + 0.05, 0.35, 1.7);
  return (
    <>
      {/* na mão do cliente */}
      <div style={abs(x, 82, { width: fw, height: 270, transform: `scale(${mola(t, E.abre + 0.18, 0.35, 1.6)})` })}>
        {[0, 1, 2].map((i) => <div key={i} style={abs(fw - 20, 96 + i * 46, { width: 40, height: 40, borderRadius: 20, background: "#F4C08E", border: `5px solid ${C.tinta}`, boxSizing: "border-box" })} />)}
        <div style={abs(-18, 150, { width: 46, height: 116, borderRadius: 24, background: "#F4C08E", border: `5px solid ${C.tinta}`, boxSizing: "border-box", transform: "rotate(10deg)" })} />
        <div style={abs(0, 0, { width: fw, height: 270, background: C.papel, border: `10px solid ${C.tinta}`, borderRadius: 38, boxSizing: "border-box" })} />
        {["Entrega", "Retirada"].map((n, i) => (
          <div key={n} style={abs(22, 22 + i * 117, { width: fw - 44, height: 106, borderRadius: 26, background: sel === i ? C.verde : "#fff", border: `5px solid ${sel === i ? C.verdeDark : "#EADBC6"}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, transform: `scale(${sel === i ? 1.03 : 0.98})`, ...txt(36, { color: sel === i ? "#fff" : C.tinta }) })}>
            {i ? <StoreIcon size={48} color={sel === i ? "#fff" : C.coral} /> : <ScooterIcon size={52} color={sel === i ? "#fff" : C.coral} />}{n}
          </div>
        ))}
      </div>
      <Dedo x={x + 266} y={dy + 30} aperta={ap} s={0.8} op={entre(t, E.entrega - 0.3, E.entrega - 0.1) * (1 - entre(t, E.quem + 0.15, E.quem + 0.4))} />
      {/* a loja decide quem leva */}
      {p > 0.3 && (
        <>
          <div style={abs(384, 164, { transform: `scale(${q})`, transformOrigin: "50% 100%" })}><ShopChar kind="loja" width={130} mood="happy" look={[0.9, vez ? 0.5 : -0.5]} lit={1} awning={0.3 + 0.2 * Math.sin(t * 3)} /></div>
          {["Equipe\nda loja", "Entregador\nparceiro"].map((n, i) => {
            const on = vez === i, k = mola(t, E.quem + 0.18 + 0.12 * i, 0.35, 1.7);
            return <div key={n} style={abs(w - 334, 84 + i * 142, { width: 310, height: 126, ...cartao(on ? C.verde : undefined, on ? C.verdeDark : undefined), display: "flex", alignItems: "center", gap: 10, paddingLeft: 10, transform: `scale(${k * (on ? 1.03 : 0.98)})`, ...txt(34, { whiteSpace: "pre", lineHeight: 1.12 }) })}>{i ? <ScooterIcon size={58} color={C.coral} /> : <Avental s={62} />}{n}</div>;
          })}
          <svg width={2} height={2} style={abs(514, 262, { overflow: "visible", opacity: Math.min(1, q) })}><g transform={`rotate(${mistura(-38, 14, inOut(entre(((t - (t < E.decide ? E.quem : E.decide)) % (t < E.decide ? 0.45 : 0.8)) , 0, 0.18)) * (vez ? 1 : -1) * 0.5 + 0.5)})`}><path d="M-14 0 H4" stroke={C.coralDark} strokeWidth="11" strokeLinecap="round" /><circle cx="8" cy="0" r="11" fill={C.coral} /><rect x="8" y="-5" width="22" height="10" rx="5" fill={C.coral} /></g></svg>
        </>
      )}
    </>
  );
};

export const MITO02 = montaEpisodio({ roteiro: ROTEIRO, cena: CENA, visemas: VISEMAS as never, legenda: LEGENDA, artes: { pagamento: Pagamento, "de-novo": DeNovo, conversa: Conversa, "quem-leva": QuemLeva } });
