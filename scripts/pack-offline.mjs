import { readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, ".offline-tmp");
rmSync(outDir, { recursive: true, force: true });

await build({
  root,
  configFile: false,
  logLevel: "warn",
  build: {
    outDir,
    emptyOutDir: true,
    lib: {
      entry: join(root, "src/offline-entry.ts"),
      formats: ["iife"],
      name: "HaraOffline",
      fileName: () => "game.js",
    },
    rollupOptions: {
      output: { inlineDynamicImports: true },
    },
  },
});

const js = readFileSync(join(outDir, "game.js"), "utf8");
const modelsDir = join(root, "public", "models");
const models = {};
for (const name of readdirSync(modelsDir)) {
  if (!name.endsWith(".glb")) continue;
  models[name] = readFileSync(join(modelsDir, name)).toString("base64");
}

// The tuk, the people, the reflections and the decoder that opens them.
for (const dir of [join(root, "public", "assets"), join(root, "public", "draco")]) {
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (entry.isFile()) models[entry.name] = readFileSync(join(entry.parentPath, entry.name)).toString("base64");
  }
}

const voicesDir = join(root, "public", "voices");
for (const name of readdirSync(voicesDir)) {
  if (name.endsWith(".mp3")) models[name] = readFileSync(join(voicesDir, name)).toString("base64");
}

const adsDir = join(root, "public", "ads");
const ads = {};
for (const name of readdirSync(adsDir)) {
  const type = name.endsWith(".png") ? "image/png" : name.endsWith(".jpg") ? "image/jpeg" : "";
  if (!type) continue;
  ads[name] = `data:${type};base64,${readFileSync(join(adsDir, name)).toString("base64")}`;
}

const css = readFileSync(join(root, "src/styles.css"), "utf8");
const gameCss = css.slice(css.indexOf(".game-root"));
const style =
  `:root{--color-ink:#12141a;--color-sand:#e7d3b0;--color-clay:#e07a32;--color-gold:#f2c14e;--color-paper:#f7f1e6;--color-muted:#8d7762;--color-sky:#8ecae6;--font-sans:"Cairo","Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif;--radius:1.15rem}` +
  `html,body{height:100%;margin:0;overflow:hidden;background:var(--color-ink);color:var(--color-paper);font-family:var(--font-sans)}` +
  `button:not(:disabled),[role="button"]:not(:disabled){cursor:pointer}` +
  gameCss;

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>كريزي توك · Crazy Tuk</title>
<style>${style}</style>
</head>
<body>
<div id="game" class="game-root"></div>
<script>
window.HARA_MODELS=${JSON.stringify(models)};
window.HARA_ADS=${JSON.stringify(ads)};
const rawFetch=window.fetch.bind(window);
window.fetch=function(input,init){
  const url=typeof input==="string"?input:input&&input.url?input.url:"";
  const name=String(url).split("?")[0].split("/").pop();
  const b64=window.HARA_MODELS[name];
  if(!b64) return rawFetch(input,init);
  const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
  return Promise.resolve(new Response(bin,{status:200}));
};
</script>
<script>${js}</script>
</body>
</html>
`;

writeFileSync(join(root, "public", "hara-race.html"), html);
rmSync(outDir, { recursive: true, force: true });
console.log("offline", Math.round(Buffer.byteLength(html) / 1024), "kb", Object.keys(models).length, "models");
