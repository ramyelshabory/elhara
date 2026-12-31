// Draws the game's icon once and writes it for the browser and for Android.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BACK = "#f2c14e";
const box = (x, y, w, h, r) => `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - 2 * r)}a${r},${r} 0 0 1 ${-r},${-r}v${-(h - 2 * r)}a${r},${r} 0 0 1 ${r},${-r}z`;
const disc = (x, y, r) => `M${x - r},${y}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0z`;

// A tuk tuk from the front with its driver laughing at the wheel, on Android's 108 grid. The middle 66 is always seen.
const shapes = [
  ["#c98f1e", "M26,85h56l-6,4h-44z"],
  ["#12141a", box(28, 72, 8, 14, 3)],
  ["#12141a", box(72, 72, 8, 14, 3)],
  ["#12141a", box(50, 74, 8, 14, 3)],
  ["#2b2420", box(31, 28, 46, 38, 5)],
  // driver
  ["#2457a6", "M39,66c0,-10 7,-13 15,-13s15,3 15,13z"],
  ["#c98a5e", disc(54, 43, 10.5)],
  ["#1c1512", "M43,41c-1,-9 5,-12.500 11,-12.500s12,3.500 11,12.500c-2,-4 -5,-5.500 -11,-5.500s-9,1.500 -11,5.500z"],
  ["#1c1512", disc(50, 42, 1.5)],
  ["#1c1512", disc(58, 42, 1.5)],
  ["#1c1512", "M48.500,45.300c1.800,-1.200 3.800,-1.200 5.500,-0.200c1.700,-1 3.700,-1 5.500,0.200c-1.800,0.900 -3.700,1.100 -5.500,0.600c-1.800,0.500 -3.700,0.300 -5.500,-0.600z"],
  ["#ffffff", "M48.500,47.200h11c-0.300,3.400 -2.600,5 -5.500,5s-5.200,-1.600 -5.500,-5z"],
  // body
  ["#12141a", "M26,30c0,-6 9,-10 28,-10s28,4 28,10z"],
  ["#e07a32", box(28, 28, 4, 38, 1.5)],
  ["#e07a32", box(76, 28, 4, 38, 1.5)],
  ["#e07a32", "M26,66c0,-4 3,-6 6,-6h44c3,0 6,2 6,6v8c0,3 -2,5 -5,5h-46c-3,0 -5,-2 -5,-5z"],
  ["#a8480d", box(26, 73, 56, 5, 2.4)],
  ["#fff3d6", disc(34.500, 67, 4.2)],
  ["#fff3d6", disc(73.500, 67, 4.2)],
  ["#f7f1e6", box(45, 65, 18, 6, 1.5)],
];

const paths = shapes.map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join("\n  ");
const svg = (radius) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="16 16 76 76" role="img" aria-label="الكفاحتي">
  <rect x="16" y="16" width="76" height="76" rx="${radius}" fill="${BACK}"/>
  ${paths}
</svg>
`;
writeFileSync(join(root, "public", "favicon.svg"), svg(17));

const vector = (body) => `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
${body}
</vector>
`;
const art = join(root, "android", "app", "src", "main", "res", "drawable");
const line = ([fill, d]) => `    <path android:fillColor="${fill}" android:pathData="${d}" />`;
writeFileSync(join(art, "icon_back.xml"), vector(line([BACK, "M0,0h108v108h-108z"])));
writeFileSync(join(art, "icon_front.xml"), vector(shapes.map(line).join("\n")));
