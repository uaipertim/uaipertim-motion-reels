import type { CapaReelProps } from "./CapaReel";

// Capas novas dos Reels já publicados (só PNG; npm run capas:reels → out/capas/reels/capa-<id>.png).
// Os títulos são os das capas atuais (a palavra de destaque entre *asteriscos*), em linhas já definidas, sem emoji.
export const CAPAS_REELS: CapaReelProps[] = [
  { id: "explica-so-01", selo: "EXPLICA, SÔ!", numero: 1, icone: "balao", ilustracao: "mesa", titulo: ["Faltou um", "*trem*?"], fundo: "creme", cor: "coral" },
  { id: "nao-e-app", selo: "CONHEÇA", icone: "pin", ilustracao: "nao-e-app", titulo: ["O UaiPertim", "*NÃO*", "é app."], fundo: "pessego", cor: "amarelo" },
  { id: "vai-funcionar-assim", selo: "CONHEÇA", icone: "pin", ilustracao: "entrega", titulo: ["Vai funcionar", "*assim, ó*"], fundo: "creme", cor: "verde" },
  { id: "bateu-a-fome", selo: "CONHEÇA", icone: "pin", ilustracao: "fome", titulo: ["Bateu a", "*fome*?"], fundo: "pessego", cor: "amarelo" },
  { id: "olha-ele-por-dentro", selo: "SEMANA UAIPERTIM", icone: "pin", ilustracao: "dentro", titulo: ["Olha ele", "*por dentro*!"], fundo: "creme", cor: "coral", aviso: "Lojas e valores ilustrativos" },
  { id: "pao-de-queijo-points", selo: "CONHEÇA", icone: "pin", ilustracao: "cesta", titulo: ["Seu pedido", "rende *pontos*!"], fundo: "creme", cor: "coral", margem: 135 },
  { id: "seja-entregador", selo: "ENTREGADOR PARCEIRO", icone: "pin", ilustracao: "entregador", titulo: ["Bora *entregar*", "com o Pertim?"], fundo: "creme", cor: "coral", margem: 135 },
  { id: "cade-meu-pedido", selo: "CONHEÇA", icone: "pin", ilustracao: "acompanha", titulo: ["Cadê meu", "*pedido*?"], fundo: "creme", cor: "coral", margem: 135 },
  { id: "seu-primeiro-pedido", selo: "PASSO A PASSO", icone: "pin", ilustracao: "primeiro", titulo: ["Seu *primeiro*", "pedido"], fundo: "creme", cor: "amarelo", margem: 135 },
  { id: "faltou-um-trem", selo: "CAUSO MINEIRO", icone: "balao", ilustracao: "mesa", titulo: ["Faltou um", "*trem* em casa?"], fundo: "pessego", cor: "coral", margem: 135 },
  { id: "o-que-voces-querem", selo: "VOCÊS PEDIRAM", icone: "megafone", ilustracao: "pediram", titulo: ["O que ocês querem", "no *UaiPertim*?"], fundo: "creme", cor: "coral", margem: 135, tamanhoMax: 76 },
  { id: "um-pedido-tres-pessoas", selo: "COMO FUNCIONA", icone: "pin", ilustracao: "tres", titulo: ["Um pedido,", "*três pessoas*"], fundo: "creme", cor: "amarelo", margem: 135, compacta: true },
  { id: "que-tipo-de-cliente", selo: "QUAL É A SUA CARTA?", icone: "balao", ilustracao: "cartas", titulo: ["Que tipo de", "*cliente* ocê é?"], fundo: "creme", cor: "coral", margem: 135, ateY: 1480 },
  { id: "mito-ou-verdade-02", selo: "EPISÓDIO 02", icone: "estrela", ilustracao: "carimbo", titulo: ["*Mito* ou", "verdade?"], acento: { "verdade?": "#3E9E4E" }, fundo: "creme", cor: "verde", margem: 135, ateY: 1480, tamanhoMax: 156 },
  { id: "qual-comercio-precisa", selo: "CONTA PRA GENTE", icone: "megafone", ilustracao: "vaga", titulo: ["Qual comércio", "*PRECISA*", "estar aqui?"], fundo: "pessego", cor: "coral" },
];
