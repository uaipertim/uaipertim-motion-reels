// Série "Mito ou verdade?": as imagens e os vídeos de um episódio (composição MitoOuVerdade<NN>, src/mito-ou-verdade/).
//   node scripts/mito-ou-verdade/render.mjs <id> cenas            -> output/cenas/ (o gancho, o suspense e a resposta de cada rodada, o fecho)
//   node scripts/mito-ou-verdade/render.mjs <id> previa [rodada]  -> output/previa-rodada-N.mp4 (uma rodada inteira, sem som)
//   node scripts/mito-ou-verdade/render.mjs <id> capa             -> output/capa.png + revisao/capa-simulacao-da-grade.png
//   node scripts/mito-ou-verdade/render.mjs <id> mascara          -> output/revisao/mascara-{legenda,conteudo}/ (QA; fora do git)
//   node scripts/mito-ou-verdade/render.mjs <id> video            -> output/uaipertim-<id>.mp4 (precisa da voz: mix.wav)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderFrames, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const browserExecutable = [process.env.REMOTION_BROWSER, "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
  "/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell"].filter(Boolean).find((p) => fs.existsSync(p)) ?? null;
const [id, modo, ...resto] = process.argv.slice(2);
if (!id || !modo) throw new Error("uso: render.mjs <id> cenas|previa|capa|mascara|video");
const OUT = path.resolve("reels", id, "output"), REV = path.join(OUT, "revisao");
fs.mkdirSync(REV, { recursive: true });
const cena = JSON.parse(fs.readFileSync(path.join("reels", id, "dados/cena.json"), "utf8"));
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable });
const o = { serveUrl, puppeteerInstance, browserExecutable, logLevel: "error" };
const comp = (inputProps = {}, qual = `MitoOuVerdade${id.slice(-2)}`) => selectComposition({ ...o, id: qual, inputProps });
const video = { codec: "h264", crf: 16, pixelFormat: "yuv420p", imageFormat: "png", muted: true, concurrency: 4 };

if (modo === "cenas") {
  const composition = await comp(), R = cena.eventos.rodadas, n = R.length, C = cena.cenas, dir = path.join(OUT, "cenas");
  const lista = [["1-gancho", C[0].voz_t1 - 0.1]];
  // o suspense (os dois carimbos ao lado do Pertim) e a resposta inteira, antes de a rodada sair
  R.forEach((r, k) => lista.push([`${k + 2}a-rodada-${k + 1}-suspense`, Math.max(r.suspense + 0.3, r.bate - 0.46)], [`${k + 2}b-rodada-${k + 1}-resposta`, r.fim - 0.36]));
  lista.push([`${n + 2}-fecho`, cena.eventos.fecho.pisca + 0.6]);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  await Promise.all(lista.map(([nome, s]) => renderStill({ ...o, composition, frame: Math.round(s * composition.fps), output: path.join(dir, `cena-${nome}.png`) })));
  console.log("ok", lista.length, "cenas");
} else if (modo === "previa") {
  const k = Number(resto[0] ?? 1), r = cena.eventos.rodadas[k - 1], composition = await comp();
  await renderMedia({ ...o, ...video, composition, frameRange: [Math.round((r.t0 - 0.2) * composition.fps), Math.round((r.fim + 0.15) * composition.fps)], outputLocation: path.join(OUT, `previa-rodada-${k}.mp4`) });
  console.log("ok previa", k);
} else if (modo === "capa") {
  const c = await comp({}, `CapaReel-${id}`);
  await renderStill({ ...o, composition: c, frame: 0, output: path.join(OUT, "capa.png") });
  const inputProps = { ...c.props, semFundo: true };
  await renderStill({ ...o, composition: await comp(inputProps, `CapaReel-${id}`), inputProps, frame: 0, imageFormat: "png", output: path.join(REV, "capa-sem-fundo.png") });
  execFileSync("python3", ["scripts/mito-ou-verdade/simula_grade.py", id], { stdio: "inherit" });
} else if (modo === "mascara") {
  for (const mascara of ["legenda", "conteudo"]) {
    const inputProps = { mascara }, outputDir = path.join(REV, `mascara-${mascara}`);
    fs.rmSync(outputDir, { recursive: true, force: true });
    fs.mkdirSync(outputDir, { recursive: true });
    await renderFrames({ ...o, composition: await comp(inputProps), inputProps, outputDir, imageFormat: "png", everyNthFrame: 3, scale: 0.5, concurrency: 4, onStart: () => {}, onFrameUpdate: () => {} });
  }
  console.log("ok mascaras");
} else if (modo === "video") {
  const mix = path.resolve("reels/explica-so/audio", id, "mix.wav"), composition = await comp(), mudo = path.join(REV, "video-mudo.mp4");
  if (cena.previa || !fs.existsSync(mix)) throw new Error("os dados ainda são a prévia sem voz: rode linha.py, preparar.py e audio.py com a voz");
  await renderMedia({ ...o, ...video, composition, outputLocation: mudo });
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mudo, "-i", mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-t", (composition.durationInFrames / composition.fps).toFixed(4), "-movflags", "+faststart", path.join(OUT, `uaipertim-${id}.mp4`)]);
  fs.rmSync(mudo);
  console.log("ok video");
}
await puppeteerInstance.close({ silent: true });
