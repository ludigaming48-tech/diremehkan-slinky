// usage: node scripts/bridge-stills.mjs <outPrefix> <frame,frame,...> [scale]  (bundles once, GPU via ANGLE, jpeg)
// BRIDGE_ENTRY=src/sandboxes/<name>/index.tsx renders a sandbox copy instead of the main project entry.
import fs from "node:fs";
// each bundle copies public/ (~1.3 GB) into the temp dir; C: is full, so keep bundles on D:
// Remotion bundles fill the temp folder (~1.3 GB each): set REMOTION_TMP to a folder on a big drive
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [prefix, frames, scale = "0.5"] = process.argv.slice(2);
const browserExecutable = (() => {
  if (process.env.CHROME_EXECUTABLE) return process.env.CHROME_EXECUTABLE;
  const cands = [
    ...fs.globSync("node_modules/.remotion/chrome-headless-shell/**/chrome-headless-shell"),
    ...fs.globSync(`${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell`),
    ...fs.globSync(`${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-*/chrome-linux/headless_shell`),
    ...fs.globSync(`${process.env.HOME}/.cache/ms-playwright/chromium-*/chrome-linux64/chrome`),
  ];
  const hit = cands.find((x) => { try { fs.accessSync(x, fs.constants.X_OK); return true; } catch { return false; } });
  if (!hit) { console.error("chrome-headless-shell TIDAK ditemukan"); process.exit(1); }
  console.log(`chrome (glob): ${hit}`);
  return hit;
})();
// Remotion 4: chromiumOptions has no `args` field (silently ignored) — extra flags go via `flags`.
// Chrome 159 needs --enable-unsafe-swiftshader for software WebGL (verified directly 23 Nov).
const chromiumOptions = { gl: "angle", flags: { "enable-unsafe-swiftshader": true, "ignore-gpu-blocklist": true } };
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.BRIDGE_ENTRY || "src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "SlinkyShort", browserExecutable, chromiumOptions });
const onBrowserLog = (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300)); };
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale),
    browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000, onBrowserLog });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
