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
    // Everything goes into one page, so the public folder is read below and not copied.
    copyPublicDir: false,
    lib: {
      entry: join(root, "src/main.ts"),
      formats: ["iife"],
      name: "HaraOffline",
      fileName: () => "game.js",
      cssFileName: "game",
    },
    rollupOptions: {
      output: { inlineDynamicImports: true },
    },
  },
});

const js = readFileSync(join(outDir, "game.js"), "utf8");
const models = {};
// The tuk, the people, the reflections and the decoder that opens them.
for (const dir of [join(root, "public", "assets"), join(root, "public", "draco")]) {
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (entry.isFile() && !entry.name.endsWith(".md")) models[entry.name] = readFileSync(join(entry.parentPath, entry.name)).toString("base64");
  }
}

const voicesDir = join(root, "public", "voices");
for (const name of readdirSync(voicesDir)) {
  if (name.endsWith(".mp3")) models[name] = readFileSync(join(voicesDir, name)).toString("base64");
}

// The boards of the street, and the pictures of the start screen.
const ads = {};
for (const dir of ["ads", "menu"]) {
  for (const name of readdirSync(join(root, "public", dir))) {
    if (name.endsWith(".webp")) ads[name] = `data:image/webp;base64,${readFileSync(join(root, "public", dir, name)).toString("base64")}`;
  }
}

const style = readFileSync(join(outDir, "game.css"), "utf8");

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>الكفاحتي · EL Kafa7ty</title>
<meta name="theme-color" content="#12141a">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="favicon.svg">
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
<script>
// Only on the web link. The Android app has the page inside it.
if(location.protocol==="https:"&&"serviceWorker" in navigator&&!window.KefahApp&&!location.hostname.endsWith(".invalid"))
  addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>undefined));
</script>
</body>
</html>
`;

writeFileSync(join(root, "public", "hara-race.html"), html);
rmSync(outDir, { recursive: true, force: true });
console.log("offline", Math.round(Buffer.byteLength(html) / 1024), "kb", Object.keys(models).length, "models");
