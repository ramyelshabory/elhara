import { ATLAS, SHOP_SETS, cellRect, type Cell, type Theme } from "./facade-kit";

type Ctx = CanvasRenderingContext2D;
const FONT = "Cairo, 'Noto Naskh Arabic', 'Geeza Pro', Tahoma, sans-serif";
const SIGN_INK = [
  ["#1f5c3a", "#fff4d8"],
  ["#4a2a18", "#f2c14e"],
  ["#c4742a", "#fff8ea"],
  ["#23466e", "#ffffff"],
  ["#7a3f1c", "#ffe9b8"],
  ["#d9622b", "#fff6df"],
  ["#2f7d3b", "#fffbe6"],
  ["#1c2430", "#5fd0e8"],
] as const;
const GOODS = ["#c8402f", "#f0b429", "#2f6fb0", "#3f9a52", "#f4efe2", "#8a4a9a", "#e4803a"];

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function board(width: number, height: number, scale: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(scale, scale);
  return { canvas, ctx };
}

const LOUD = [
  ["#d6202b", "#ffe53b"], ["#0c4f9e", "#ffffff"], ["#e3a400", "#a30f16"], ["#111418", "#ff4fa0"],
  ["#7a1fa0", "#fff04a"], ["#0b8a4a", "#ffffff"], ["#2f7d3b", "#fffbe6"], ["#101a30", "#4fe0ff"],
] as const;
const QUIET = [
  ["#20382c", "#f0e2bf"], ["#3a2418", "#f3dfb0"], ["#8c3b26", "#fff3df"], ["#f1e9d8", "#2a2622"],
  ["#5a4630", "#f5e4bd"], ["#d98aa0", "#ffffff"], ["#2f5d43", "#ffe9ef"], ["#a3261f", "#fff4dc"],
] as const;

function fitText(g: Ctx, text: string, wide: number, size: number) {
  let px = size;
  do g.font = `800 ${px}px ${FONT}`;
  while (g.measureText(text).width > wide && (px -= 3) > 18);
}

/** A tall glass shop front with a lit sign on dark metal, as in the new cities. */
function paintModernShop(g: Ctx, glow: Ctx, index: number, name: string) {
  const [x, y, w, h] = cellRect({ kind: "shop", index });
  const rnd = seeded(index * 61 + 9);
  const accent = ["#1c6fb8", "#8a5a34", "#c8402f", "#1f9a5a", "#b5722a", "#30363c", "#2a93a8", "#d0a21c"][index]!;
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.translate(x, y);
  g.fillStyle = "#2a2e33";
  g.fillRect(0, 0, w, h);
  const inside = g.createLinearGradient(0, 78, 0, h);
  inside.addColorStop(0, "#c9a874");
  inside.addColorStop(1, "#4a3a2c");
  g.fillStyle = inside;
  g.fillRect(10, 78, w - 20, h - 88);
  // Ceiling lights, displays and a few shoppers behind the glass.
  g.fillStyle = "#fffdf2";
  for (let i = 0; i < 7; i++) g.fillRect(30 + i * 68, 86, 40, 5);
  for (let i = 0; i < 9; i++) {
    const tall = 40 + rnd() * 70;
    g.fillStyle = i % 3 ? GOODS[Math.floor(rnd() * GOODS.length)]! : accent;
    g.globalAlpha = 0.75;
    g.fillRect(20 + i * 54, h - 14 - tall, 30 + rnd() * 16, tall);
  }
  g.globalAlpha = 1;
  g.fillStyle = "rgba(70,120,140,0.34)";
  g.fillRect(10, 78, w - 20, h - 88);
  g.fillStyle = "rgba(255,255,255,0.13)";
  for (const at of [60, 300]) {
    g.beginPath();
    g.moveTo(at + 70, 78);
    g.lineTo(at + 120, 78);
    g.lineTo(at + 20, h - 10);
    g.lineTo(at - 30, h - 10);
    g.fill();
  }
  g.fillStyle = "#1a1d20";
  for (const post of [6, w * 0.27, w * 0.5, w * 0.73, w - 12]) g.fillRect(post, 74, 6, h - 78);
  g.fillRect(0, 150, w, 4);
  g.fillStyle = "#d8dde0";
  g.fillRect(w * 0.5 - 16, 190, 5, 46);
  g.fillRect(w * 0.5 + 18, 190, 5, 46);
  g.fillStyle = accent;
  g.fillRect(0, 0, w, 74);
  g.fillStyle = "rgba(255,255,255,0.16)";
  g.fillRect(0, 0, w, 6);
  const write = (ctx: Ctx, ox: number, oy: number) => {
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = "rtl";
    fitText(ctx, name, w - 60, 52);
    ctx.fillText(name, ox + w / 2, oy + 40);
  };
  write(g, 0, 0);
  g.restore();
  glow.fillStyle = "#7a6238";
  glow.fillRect(x + 10, y + 78, w - 20, h - 92);
  glow.save();
  write(glow, x, y);
  glow.restore();
}

/** One picture of a glass wall: four panels wide and two floors tall. It repeats in both directions. */
export function paintCurtain(size: number) {
  const main = board(size, size, 1);
  const light = board(size, size, 0.5);
  if (!main || !light) return null;
  const rnd = seeded(77);
  const g = main.ctx;
  light.ctx.fillStyle = "#000000";
  light.ctx.fillRect(0, 0, size, size);
  const wide = size / 4;
  const tall = size / 4;
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    const spandrel = row % 2 === 1;
    const tone = 0.82 + rnd() * 0.18;
    const shade = g.createLinearGradient(col * wide, row * tall, (col + 1) * wide, (row + 1) * tall);
    const v = (k: number) => Math.round(255 * tone * k);
    shade.addColorStop(0, spandrel ? `rgb(${v(0.5)},${v(0.55)},${v(0.6)})` : `rgb(${v(0.94)},${v(0.98)},${v(1)})`);
    shade.addColorStop(1, spandrel ? `rgb(${v(0.4)},${v(0.45)},${v(0.5)})` : `rgb(${v(0.62)},${v(0.7)},${v(0.76)})`);
    g.fillStyle = shade;
    g.fillRect(col * wide, row * tall, wide, tall);
    if (!spandrel && rnd() > 0.4) {
      light.ctx.fillStyle = rnd() > 0.35 ? "#ffcf86" : "#cfe4ff";
      light.ctx.globalAlpha = 0.45 + rnd() * 0.5;
      light.ctx.fillRect(col * wide + 4, row * tall + 4, wide - 8, tall - 8);
      light.ctx.globalAlpha = 1;
    }
  }
  g.fillStyle = "#4a5157";
  for (let k = 0; k <= 4; k++) {
    g.fillRect(k * wide - 2, 0, 4, size);
    g.fillRect(0, k * tall - 2, size, 4);
  }
  return { map: main.canvas, glow: light.canvas };
}

function paintShop(g: Ctx, glow: Ctx, index: number, name: string, inks: ReadonlyArray<readonly [string, string]>) {
  const [x, y, w, h] = cellRect({ kind: "shop", index });
  const rnd = seeded(index * 97 + 3);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.translate(x, y);
  // Stone frame.
  g.fillStyle = "#cbb795";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(70,50,30,0.35)";
  g.fillRect(0, h - 26, w, 26);
  // Lit inside.
  const inside = g.createLinearGradient(0, 74, 0, h);
  inside.addColorStop(0, "#f0cf94");
  inside.addColorStop(1, "#8a6038");
  g.fillStyle = inside;
  g.fillRect(18, 74, w - 36, h - 84);
  // Shelves and goods.
  for (let row = 0; row < 3; row++) {
    const top = 92 + row * 50;
    g.fillStyle = "#5e3d22";
    g.fillRect(24, top + 38, w - 48, 6);
    let at = 30;
    while (at < w - 48) {
      const wide = 10 + rnd() * 20;
      const tall = 16 + rnd() * 20;
      g.fillStyle = index === 1 ? ["#7a4a2c", "#e8d8b8", "#b5803f"][Math.floor(rnd() * 3)]! : GOODS[Math.floor(rnd() * GOODS.length)]!;
      if (index === 5 || index === 6) {
        g.beginPath();
        g.arc(at + wide / 2, top + 38 - wide / 2, wide / 2, 0, Math.PI * 2);
        g.fill();
      } else if (index === 2) {
        g.fillStyle = ["#d99a4e", "#c17f35", "#e8b56c"][Math.floor(rnd() * 3)]!;
        g.beginPath();
        g.ellipse(at + wide / 2, top + 30, wide / 2 + 3, 9, 0, 0, Math.PI * 2);
        g.fill();
      } else g.fillRect(at, top + 38 - tall, wide, tall);
      at += wide + 4;
    }
  }
  // Doorway, and a half-lowered roller door on some shops.
  const door = index % 2 ? 60 : w - 172;
  g.fillStyle = "#2c1d14";
  g.fillRect(door, 96, 112, h - 106);
  g.fillStyle = "rgba(255,206,130,0.3)";
  g.fillRect(door + 8, 104, 96, h - 114);
  if (index === 3 || index === 7) {
    const glass = index === 3 ? 40 : 200;
    g.fillStyle = "rgba(160,215,230,0.55)";
    g.fillRect(glass, 100, 190, h - 130);
    g.fillStyle = "rgba(255,255,255,0.4)";
    g.beginPath();
    g.moveTo(glass + 30, 100);
    g.lineTo(glass + 66, 100);
    g.lineTo(glass + 20, h - 30);
    g.lineTo(glass, h - 30);
    g.lineTo(glass, 190);
    g.fill();
  }
  // Frame posts.
  g.fillStyle = "#6b4a30";
  for (const post of [14, w / 2 - 4, w - 22]) g.fillRect(post, 70, 8, h - 78);
  // Sign.
  const [bg, ink] = inks[index]!;
  g.fillStyle = bg;
  g.fillRect(6, 4, w - 12, 66);
  g.strokeStyle = ink;
  g.lineWidth = 3;
  g.strokeRect(12, 9, w - 24, 56);
  g.fillStyle = ink;
  fitText(g, name, w - 50, 50);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.direction = "rtl";
  g.fillText(name, w / 2, 39);
  g.restore();

  glow.fillStyle = "#5e401e";
  glow.fillRect(x + 18, y + 74, w - 36, h - 92);
  // Only the letters of the sign light up.
  glow.save();
  glow.fillStyle = ink;
  fitText(glow, name, w - 50, 50);
  glow.textAlign = "center";
  glow.textBaseline = "middle";
  glow.direction = "rtl";
  glow.fillText(name, x + w / 2, y + 39);
  glow.restore();
}

function louvers(g: Ctx, x: number, y: number, w: number, h: number) {
  g.fillStyle = "#ffffff";
  g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(0,0,0,0.38)";
  for (let line = y + 12; line < y + h - 8; line += 13) g.fillRect(x + 9, line, w - 18, 5);
  g.strokeStyle = "rgba(0,0,0,0.45)";
  g.lineWidth = 5;
  g.strokeRect(x + 3, y + 3, w - 6, h - 6);
}

function paintCells(g: Ctx, glow: Ctx) {
  const at = (kind: Exclude<Cell["kind"], "shop">) => cellRect({ kind });
  {
    const [x, y, w, h] = at("shutter");
    louvers(g, x, y, w / 2, h);
    louvers(g, x + w / 2, y, w / 2, h);
  }
  {
    const [x, y, w, h] = at("ajar");
    g.fillStyle = "#4a5a60";
    g.fillRect(x, y, w, h);
    g.fillStyle = "#93aab0";
    g.fillRect(x + 78, y + 12, 100, h - 24);
    louvers(g, x, y, 74, h);
    louvers(g, x + w - 74, y, 74, h);
    glow.fillStyle = "#6a4a20";
    glow.fillRect(x + 78, y + 12, 100, h - 24);
  }
  for (const kind of ["glass", "lit"] as const) {
    const [x, y, w, h] = at(kind);
    g.fillStyle = "#f2eadb";
    g.fillRect(x, y, w, h);
    g.fillStyle = kind === "lit" ? "#f3cf86" : "#7fa6b6";
    g.fillRect(x + 16, y + 16, w - 32, h - 32);
    g.fillStyle = kind === "lit" ? "rgba(200,90,60,0.55)" : "rgba(240,240,235,0.6)";
    for (const [cx, sign] of [[x + 16, 1], [x + w - 16, -1]] as const) {
      g.beginPath();
      g.moveTo(cx, y + 16);
      g.lineTo(cx + sign * 86, y + 16);
      g.quadraticCurveTo(cx + sign * 40, y + 120, cx + sign * 24, y + h - 16);
      g.lineTo(cx, y + h - 16);
      g.fill();
    }
    g.fillStyle = "#f2eadb";
    g.fillRect(x + w / 2 - 6, y + 10, 12, h - 20);
    g.fillRect(x + 10, y + h * 0.42, w - 20, 9);
    if (kind === "lit") {
      glow.fillStyle = "#ffbf66";
      glow.fillRect(x + 16, y + 16, w - 32, h - 32);
    } else {
      glow.fillStyle = "#3a3020";
      glow.fillRect(x + 16, y + 16, w - 32, h - 32);
    }
  }
  {
    const [x, y, w, h] = at("door");
    g.fillStyle = "#3a3f42";
    g.fillRect(x, y, w, h);
    g.fillStyle = "#7d97a0";
    g.fillRect(x + 90, y + 10, 76, h - 14);
    louvers(g, x, y, 86, h);
    louvers(g, x + w - 86, y, 86, h);
    glow.fillStyle = "#8a6028";
    glow.fillRect(x + 90, y + 10, 76, h - 14);
  }
  {
    // Wooden lattice.
    const [x, y, w, h] = at("screen");
    g.fillStyle = "#4a3a30";
    g.fillRect(x, y, w, h);
    g.save();
    g.beginPath();
    g.rect(x + 14, y + 14, w - 28, h - 28);
    g.clip();
    g.strokeStyle = "#ffffff";
    g.lineWidth = 7;
    for (let k = -h; k < w; k += 24) {
      g.beginPath();
      g.moveTo(x + k, y);
      g.lineTo(x + k + h, y + h);
      g.moveTo(x + k + h, y);
      g.lineTo(x + k, y + h);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = "#ffffff";
    g.lineWidth = 16;
    g.strokeRect(x + 8, y + 8, w - 16, h - 16);
    g.fillStyle = "#ffffff";
    g.fillRect(x + w / 2 - 7, y, 14, h);
    glow.fillStyle = "#4a3214";
    glow.fillRect(x + 16, y + 16, w - 32, h - 32);
  }
  {
    // Iron rail. Everything between the bars stays see-through.
    const [x, y, w, h] = at("rail");
    g.fillStyle = "#ffffff";
    g.fillRect(x, y, w, 26);
    g.fillRect(x, y + h - 24, w, 24);
    for (let bar = 0; bar < 8; bar++) g.fillRect(x + 8 + bar * 32, y, 13, h);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 9;
    for (let ringAt = 0; ringAt < 4; ringAt++) {
      g.beginPath();
      g.arc(x + 31 + ringAt * 64, y + h / 2, 21, 0, Math.PI * 2);
      g.stroke();
    }
  }
  {
    const [x, y, , h] = at("stripe");
    for (let band = 0; band < 8; band++) {
      g.fillStyle = band % 2 ? "#ffffff" : "#8f8f8f";
      g.fillRect(x + band * 32, y, 32, h);
    }
  }
  g.fillStyle = "#ffffff";
  g.fillRect(0, 832, 64, 32);
}

export function paintAtlas(scale: number, theme: Theme = "hara") {
  const main = board(ATLAS.width, ATLAS.height, scale);
  const light = board(ATLAS.width, ATLAS.height, scale / 2);
  if (!main || !light) return null;
  light.ctx.fillStyle = "#000000";
  light.ctx.fillRect(0, 0, ATLAS.width, ATLAS.height);
  SHOP_SETS[theme].forEach((name, index) => {
    if (theme === "ninety" || theme === "mehwar") paintModernShop(main.ctx, light.ctx, index, name);
    else paintShop(main.ctx, light.ctx, index, name, theme === "shubra" ? LOUD : theme === "road9" ? QUIET : SIGN_INK);
  });
  paintCells(main.ctx, light.ctx);
  return { map: main.canvas, glow: light.canvas };
}

/** Whole-wall plaster in near-white, so each building's own color shows through. */
export function paintPlaster(size: number) {
  const made = board(size, size, 1);
  if (!made) return null;
  const g = made.ctx;
  const rnd = seeded(21);
  g.fillStyle = "#f1eee8";
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const r = size * (0.05 + rnd() * 0.16);
    const spot = g.createRadialGradient(x, y, 0, x, y, r);
    const dark = rnd() > 0.45;
    spot.addColorStop(0, dark ? "rgba(120,96,70,0.2)" : "rgba(255,255,255,0.35)");
    spot.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = spot;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Water runs from the roof and below windows.
  for (let i = 0; i < 34; i++) {
    const x = rnd() * size;
    const y = i % 3 === 0 ? 0 : rnd() * size * 0.7;
    const len = size * (0.06 + rnd() * 0.2);
    const run = g.createLinearGradient(0, y, 0, y + len);
    run.addColorStop(0, "rgba(84,66,48,0.32)");
    run.addColorStop(1, "rgba(84,66,48,0)");
    g.fillStyle = run;
    g.fillRect(x, y, size * (0.006 + rnd() * 0.02), len);
  }
  // Fallen plaster shows brick.
  for (let i = 0; i < 2; i++) {
    const x = rnd() * size * 0.86;
    const y = size * (0.35 + rnd() * 0.5);
    // Whole bricks in rows. A loose round patch can look like a known logo by accident.
    for (let row = 0; row < 4; row++) {
      const count = 2 + Math.floor(rnd() * 3);
      const from = x + (row % 2 ? 0.012 : 0) * size - (count - 3) * size * 0.012;
      for (let k = 0; k < count; k++) {
        g.fillStyle = rnd() > 0.5 ? "#cba48e" : "#c0957d";
        g.fillRect(from + k * size * 0.026, y + row * size * 0.013, size * 0.024, size * 0.011);
      }
    }
  }
  const damp = g.createLinearGradient(0, size, 0, size * 0.8);
  damp.addColorStop(0, "rgba(92,74,54,0.45)");
  damp.addColorStop(1, "rgba(92,74,54,0)");
  g.fillStyle = damp;
  g.fillRect(0, size * 0.8, size, size * 0.2);
  for (let i = 0; i < size * 14; i++) {
    g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.16)" : "rgba(70,56,40,0.1)";
    g.fillRect(rnd() * size, rnd() * size, 1.6, 1.6);
  }
  return made.canvas;
}

/** Bare red brick between concrete beams. */
export function paintBrick(size: number) {
  const made = board(size, size, 1);
  if (!made) return null;
  const g = made.ctx;
  const rnd = seeded(5);
  g.fillStyle = "#b9a48e";
  g.fillRect(0, 0, size, size);
  const rows = 44;
  const cols = 15;
  const bh = size / rows;
  const bw = size / cols;
  for (let row = 0; row < rows; row++) {
    for (let col = -1; col <= cols; col++) {
      const tone = rnd();
      g.fillStyle = `rgb(${168 + tone * 34},${88 + tone * 26},${62 + tone * 20})`;
      g.fillRect(col * bw + (row % 2 ? bw / 2 : 0) + 1, row * bh + 1, bw - 2, bh - 2);
    }
  }
  g.fillStyle = "#b3aca0";
  for (let beam = 0; beam < 5; beam++) g.fillRect(0, (beam * size) / 4.6, size, size * 0.028);
  for (const post of [0, 0.485, 0.965]) g.fillRect(size * post, 0, size * 0.035, size);
  return made.canvas;
}
