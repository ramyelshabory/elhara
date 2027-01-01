/** The picture a player takes of his own vehicle: where the camera stands, and what is written under it. */
export const SHOT = { w: 1080, h: 1350 } as const;
const SHAPE = SHOT.w / SHOT.h;

export type AngleId = "hero" | "side" | "close";
/** `turn` is measured from the front of the vehicle. `near` under one goes closer than the whole of it. */
export const ANGLES: ReadonlyArray<{ id: AngleId; name: string; turn: number; eye: number; fov: number; near: number }> = [
  { id: "hero", name: "من تحت", turn: 0.62, eye: 0.42, fov: 44, near: 1 },
  { id: "side", name: "من الجنب", turn: 1.45, eye: 1.05, fov: 34, near: 1 },
  { id: "close", name: "مع السواق", turn: -0.5, eye: 1.45, fov: 36, near: 0.72 },
];

export type MoodId = "gold" | "night" | "classic";
export const MOODS: ReadonlyArray<{ id: MoodId; name: string; time: "sunset" | "night" | "day" }> = [
  { id: "gold", name: "وقت الغروب", time: "sunset" },
  { id: "night", name: "ليل الحارة", time: "night" },
  { id: "classic", name: "كلاسيك", time: "day" },
];

export type Size = { wide: number; tall: number; long: number };
const rad = (deg: number) => (deg * Math.PI) / 180;

/** How far the camera stands, so the vehicle fills the picture and nothing of it is cut. */
export function standOff(size: Size, turn: number, fov: number, near = 1) {
  const half = (size.wide * Math.abs(Math.cos(turn)) + size.long * Math.abs(Math.sin(turn))) / 2;
  const depth = (size.long * Math.abs(Math.cos(turn)) + size.wide * Math.abs(Math.sin(turn))) / 2;
  const up = Math.tan(rad(fov) / 2);
  return (depth + Math.max(half / (up * SHAPE), (size.tall * 0.62) / (up * 0.72)) * 1.12) * near;
}

/** The same, in a street with walls: where there is no room to step back, the lens opens wider. */
export function standIn(size: Size, turn: number, fov: number, near: number, room: number) {
  const most = room / Math.max(0.001, Math.abs(Math.sin(turn)));
  let lens = fov;
  while (lens < 86 && standOff(size, turn, lens, near) > most) lens += 1;
  return { far: Math.min(most, standOff(size, turn, lens, near)), fov: lens };
}

/** The part of the screen that will be in the picture. The keys take the rest. */
export function frameOn(screenW: number, screenH: number) {
  const upright = screenH > screenW;
  const roomW = upright ? screenW - 24 : screenW * 0.56;
  const roomH = upright ? screenH * 0.6 : screenH - 20;
  const h = Math.min(roomH, roomW / SHAPE);
  const w = h * SHAPE;
  return { x: upright ? (screenW - w) / 2 : Math.max(12, (screenW * 0.58 - w) / 2), y: upright ? 12 + (roomH - h) / 2 : (screenH - h) / 2, w, h };
}

/** The same picture, seen through a whole screen that is taller than the frame. */
export const screenFov = (fov: number, screenH: number, frameH: number) => (Math.atan((Math.tan(rad(fov) / 2) * screenH) / Math.max(1, frameH)) * 360) / Math.PI;

/** Draws the finished card: the picture, its mood, and the name of the game. */
export function paintCard(g: CanvasRenderingContext2D, scene: CanvasImageSource, mood: MoodId, said: { who: string; rank: string; words: string }) {
  const { w, h } = SHOT;
  const wash = (how: GlobalCompositeOperation, fill: string | CanvasGradient) => {
    g.globalCompositeOperation = how;
    g.fillStyle = fill;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
  };
  g.imageSmoothingQuality = "high";
  g.drawImage(scene, 0, 0, w, h);
  if (mood === "classic") {
    wash("saturation", "rgba(128,128,128,.78)");
    wash("soft-light", "rgba(232,176,98,.55)");
  } else wash("soft-light", mood === "gold" ? "rgba(255,170,70,.22)" : "rgba(60,90,190,.16)");
  const edge = g.createRadialGradient(w / 2, h * 0.45, h * 0.35, w / 2, h * 0.5, h * 0.82);
  edge.addColorStop(0, "rgba(0,0,0,0)");
  edge.addColorStop(1, "rgba(0,0,0,.5)");
  wash("source-over", edge);
  const foot = g.createLinearGradient(0, h * 0.68, 0, h);
  foot.addColorStop(0, "rgba(13,16,23,0)");
  foot.addColorStop(0.55, "rgba(13,16,23,.82)");
  foot.addColorStop(1, "rgba(13,16,23,.96)");
  wash("source-over", foot);

  g.textBaseline = "alphabetic";
  g.direction = "rtl";
  const text = (words: string, x: number, y: number, font: string, fill: string | CanvasGradient, align: CanvasTextAlign, most: number) => {
    g.font = font;
    g.fillStyle = fill;
    g.textAlign = align;
    g.fillText(words, x, y, most);
  };
  const gold = g.createLinearGradient(0, h - 190, 0, h - 90);
  gold.addColorStop(0, "#ffe79a");
  gold.addColorStop(1, "#f2a52e");
  text("الكفاحتي", w - 64, h - 92, "400 122px 'Kafa7ty Title', 'Kafa7ty Text', sans-serif", gold, "right", 460);
  text("EL Kafa7ty", w - 70, h - 44, "800 30px 'Kafa7ty Text', sans-serif", "rgba(255,255,255,.75)", "right", 300);
  text(said.who, 64, h - 104, "800 54px 'Kafa7ty Text', sans-serif", "#fff", "left", 440);
  text(said.rank, 64, h - 48, "700 34px 'Kafa7ty Text', sans-serif", "#ffc94d", "left", 440);
  if (said.words) text(`«${said.words}»`, w / 2, h - 246, "800 46px 'Kafa7ty Text', sans-serif", "#fff", "center", w - 140);
  g.strokeStyle = "rgba(255,201,77,.85)";
  g.lineWidth = 6;
  g.strokeRect(24, 24, w - 48, h - 48);
}
