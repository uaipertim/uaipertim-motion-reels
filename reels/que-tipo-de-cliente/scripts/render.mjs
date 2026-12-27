// Reel "Que tipo de cliente ocê é?": o vídeo (composição QueTipoDeCliente, src/que-tipo-de-cliente/QueTipoDeCliente.tsx) com a mixagem
// do pipeline do Explica, Sô! (reels/explica-so/audio/que-tipo-de-cliente/mix.wav).
//   node reels/que-tipo-de-cliente/scripts/render.mjs            -> output/uaipertim-que-tipo-de-cliente.mp4 (1080×1920, 30 fps, H.264 + AAC 48 kHz)
//   node reels/que-tipo-de-cliente/scripts/render.mjs mascara    -> output/revisao/mascara-{legenda,conteudo}/ (para o qa.py: só a legenda,
//        branca, e todo o conteúdo sem o fundo; 10 quadros por segundo, em meia resolução; fora do git)
//   node reels/que-tipo-de-cliente/scripts/render.mjs capa       -> output/capa.png + revisao/capa-simulacao-da-grade.png
//   node reels/que-tipo-de-cliente/scripts/render.mjs cenas      -> output/cenas/cena-N-<tipo>.png (uma imagem por cena)
//   node reels/que-tipo-de-cliente/scripts/render.mjs virada     -> output/previa-virada.mp4 (a virada de uma carta, sem som)
//   node reels/que-tipo-de-cliente/scripts/render.mjs quadros <dir> <seg> [seg …]   (quadros soltos para conferir)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderFrames, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const CANDIDATOS = [process.env.REMOTION_BROWSER, "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
  "/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell"].filter(Boolean);
const browserExecutable = CANDIDATOS.find((p) => fs.existsSync(p)) ?? null;
const OUT = path.resolve("reels/que-tipo-de-cliente/output");
const AUD = path.resolve("reels/explica-so/audio/que-tipo-de-cliente");
const MIX = fs.existsSync(path.join(AUD, "mix.wav")) ? path.join(AUD, "mix.wav") : path.join(AUD, "previa", "mix.wav");
const [modo = "video", ...resto] = process.argv.slice(2);
fs.mkdirSync(path.join(OUT, "revisao"), { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable });
const comp = (inputProps) => selectComposition({ serveUrl, id: "QueTipoDeCliente", inputProps, puppeteerInstance: browser, browserExecutable });

if (modo === "video") {
  const composition = await comp({});
  const mudo = path.join(OUT, "revisao", "video-mudo.mp4");
  let ultimo = -1;
  await renderMedia({
    composition, serveUrl, codec: "h264", crf: 16, pixelFormat: "yuv420p", imageFormat: "png", muted: true, outputLocation: mudo,
    puppeteerInstance: browser, browserExecutable, concurrency: 4,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== ultimo) { ultimo = p; process.stdout.write(`QueTipoDeCliente ${p * 10}%\n`); } },
  });
  const mp4 = path.join(OUT, MIX.includes("previa") ? "uaipertim-que-tipo-de-cliente_previa.mp4" : "uaipertim-que-tipo-de-cliente.mp4");   // sem a voz: só a prévia
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mudo, "-i", MIX, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k",
    "-ar", "48000", "-t", (composition.durationInFrames / composition.fps).toFixed(4), "-movflags", "+faststart", mp4], { stdio: "inherit" });
  fs.rmSync(mudo);
  console.log("ok", path.relative(process.cwd(), mp4));
} else if (modo === "mascara") {
  for (const m of ["legenda", "conteudo"]) {
    const inputProps = { mascara: m };
    const composition = await comp(inputProps);
    const outputDir = path.join(OUT, "revisao", `mascara-${m}`);
    fs.rmSync(outputDir, { recursive: true, force: true });
    fs.mkdirSync(outputDir, { recursive: true });
    await renderFrames({ composition, serveUrl, inputProps, outputDir, imageFormat: "png", everyNthFrame: 3, scale: 0.5, concurrency: 4,
      puppeteerInstance: browser, browserExecutable, onStart: () => {}, onFrameUpdate: () => {} });
    console.log("ok mascara", m);
  }
} else if (modo === "capa") {
  // a capa (CapaReel-que-tipo-de-cliente): UM arquivo só, capa.png (9:16). A simulação da grade (y 240–1680) sai do simula_grade.py
  const id = "CapaReel-que-tipo-de-cliente";
  const c = await selectComposition({ serveUrl, id, puppeteerInstance: browser, browserExecutable });
  await renderStill({ composition: c, serveUrl, frame: 0, output: path.join(OUT, "capa.png"), puppeteerInstance: browser, browserExecutable });
  const inputProps = { ...c.props, semFundo: true };
  const c2 = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, browserExecutable });
  await renderStill({ composition: c2, serveUrl, frame: 0, output: path.join(OUT, "revisao", "capa-sem-fundo.png"), inputProps, imageFormat: "png", puppeteerInstance: browser, browserExecutable });
  execFileSync("python3", ["reels/que-tipo-de-cliente/scripts/simula_grade.py"], { stdio: "inherit" });
} else if (modo === "cenas") {
  // uma imagem de cada cena (1080×1920): output/cenas/cena-N-<tipo>.png; os instantes saem dos dados
  // o fim da fala de cada cena (a frase toda na carta), antes de a carta sair
  const cena = JSON.parse(fs.readFileSync("reels/que-tipo-de-cliente/dados/cena.json", "utf8"));
  const CENAS = cena.cenas.map((c, i) => [`${i + 1}-${c.tipo}`, i === 6 ? c.voz_t1 + 0.28 : Math.min(c.voz_t1 + 0.1, c.t1 - (i ? 0.36 : 0.27))]);
  const composition = await comp({});
  fs.mkdirSync(path.join(OUT, "cenas"), { recursive: true });
  await Promise.all(CENAS.map(([n, s]) => renderStill({ composition, serveUrl, frame: Math.round(s * composition.fps), output: path.join(OUT, "cenas", `cena-${n}.png`), puppeteerInstance: browser, browserExecutable })));
  console.log("ok output/cenas/");
} else if (modo === "virada") {
  // a prévia sem som da virada de uma carta (o Ansioso saindo do leque): virada [de] [até]
  const [de = 1.2, ate = 5.1] = resto.map(Number);
  const composition = await comp({});
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 17, pixelFormat: "yuv420p", imageFormat: "png", muted: true, frameRange: [Math.round(de * composition.fps), Math.round(ate * composition.fps)],
    outputLocation: path.join(OUT, "previa-virada.mp4"), puppeteerInstance: browser, browserExecutable, concurrency: 4 });
  console.log("ok output/previa-virada.mp4");
} else if (modo === "prancha") {
  // uma prancha (contato) de quadros soltos, para revisar o visual: prancha <saida.png> <seg> [seg …]
  const [saida, ...segs] = resto;
  const composition = await comp({});
  const dir = fs.mkdtempSync(path.join(path.dirname(saida), "q-"));
  const lista = [];
  for (const s of segs) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * composition.fps));
    const output = path.join(dir, `q-${String(frame).padStart(5, "0")}.png`);
    await renderStill({ composition, serveUrl, frame, output, scale: 0.35, puppeteerInstance: browser, browserExecutable });
    lista.push(output);
  }
  const cols = Math.min(6, lista.length);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...lista.flatMap((f) => ["-i", f]), "-filter_complex",
    lista.map((_, i) => `[${i}:v]drawtext=text='${segs[i]}s':x=8:y=8:fontsize=22:fontcolor=black:box=1:boxcolor=white@0.8[v${i}]`).join(";") + ";" +
    lista.map((_, i) => `[v${i}]`).join("") + `xstack=inputs=${lista.length}:layout=` + lista.map((_, i) => `${(i % cols) ? Array.from({ length: i % cols }, () => "w0").join("+") : "0"}_${Math.floor(i / cols) ? Array.from({ length: Math.floor(i / cols) }, () => "h0").join("+") : "0"}`).join("|") + (lista.length === 1 ? "" : ""),
    saida]);
  fs.rmSync(dir, { recursive: true });
  console.log("ok", saida);
} else if (modo === "quadros") {
  const [dir, ...segs] = resto;
  const composition = await comp({});
  fs.mkdirSync(dir, { recursive: true });
  for (const s of segs) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * composition.fps));
    const output = path.join(dir, `q-${String(frame).padStart(5, "0")}.png`);
    await renderStill({ composition, serveUrl, frame, output, puppeteerInstance: browser, browserExecutable });
    console.log("ok", output);
  }
}
await browser.close({ silent: true });
