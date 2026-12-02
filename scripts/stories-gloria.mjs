// Stories "O Glória pertim" (src/stories/StoriesGloria.tsx): os 3 Stories animados e os quadros de reserva.
//   node scripts/stories-gloria.mjs            -> out/stories/01-o-gloria-pertim/story-{1,2,3}.mp4 + story-{1,2,3}.png (o quadro 0)
//   node scripts/stories-gloria.mjs qa         -> revisao/ (só para o QA, fora do git): as máscaras (texto, conteúdo) a cada
//        3 quadros e os quadros 0 com desloca = 210 (o quadro D, que tem de ser igual ao 0: o loop)
//   node scripts/stories-gloria.mjs quadros <n> <seg> [seg …]   (quadros soltos para conferir, em revisao/q-*)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderFrames, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const CANDIDATOS = [process.env.REMOTION_BROWSER, "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
  "/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell"].filter(Boolean);
const browserExecutable = CANDIDATOS.find((p) => fs.existsSync(p)) ?? null;
const OUT = path.resolve("out/stories/01-o-gloria-pertim");
const REV = path.join(OUT, "revisao");
const [modo = "video", ...resto] = process.argv.slice(2);
fs.mkdirSync(REV, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable });
const comp = (n, inputProps = { n }) => selectComposition({ serveUrl, id: `StoryGloria-${n}`, inputProps, puppeteerInstance: browser, browserExecutable });
const opts = { puppeteerInstance: browser, browserExecutable };

if (modo === "video") {
  for (const n of [1, 2, 3]) {
    const composition = await comp(n);
    await renderMedia({ composition, serveUrl, inputProps: { n }, codec: "h264", crf: 16, pixelFormat: "yuv420p", imageFormat: "png", muted: true,
      outputLocation: path.join(OUT, `story-${n}.mp4`), concurrency: 4, ...opts });
    await renderStill({ composition, serveUrl, inputProps: { n }, frame: 0, output: path.join(OUT, `story-${n}.png`), ...opts });
    console.log("ok", `story-${n}.mp4 + story-${n}.png`);
  }
} else if (modo === "qa") {
  for (const n of [1, 2, 3]) {
    for (const m of ["texto", "conteudo"]) {
      const inputProps = { n, mascara: m };
      const composition = await comp(n, inputProps);
      const outputDir = path.join(REV, `mascara-${n}-${m}`);
      fs.rmSync(outputDir, { recursive: true, force: true });
      fs.mkdirSync(outputDir, { recursive: true });
      await renderFrames({ composition, serveUrl, inputProps, outputDir, imageFormat: "png", everyNthFrame: 3, scale: 0.5, concurrency: 4, onStart: () => {}, onFrameUpdate: () => {}, ...opts });
    }
    const ip = { n, desloca: 210 };
    await renderStill({ composition: await comp(n, ip), serveUrl, inputProps: ip, frame: 0, output: path.join(REV, `loop-${n}-quadro-D.png`), ...opts });
    console.log("ok qa", n);
  }
} else if (modo === "quadros") {
  const [n, ...segs] = resto;
  const composition = await comp(Number(n));
  for (const s of segs) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * 30));
    const output = path.join(REV, `q-${n}-${String(frame).padStart(3, "0")}.png`);
    await renderStill({ composition, serveUrl, inputProps: { n: Number(n) }, frame, output, ...opts });
    console.log("ok", output);
  }
}
await browser.close({ silent: true });
