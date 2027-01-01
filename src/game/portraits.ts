import type { DriverPreset } from "./profile.ts";

type Face = { skin: string; hair: string; cap?: string; scarf?: string; long?: boolean; stache?: boolean; glasses?: boolean };
const FACES: Record<string, Face> = {
  d1: { skin: "#c98f60", hair: "#211814", stache: true },
  d2: { skin: "#d9a273", hair: "#2b1a12", cap: "#c8302b" },
  d3: { skin: "#b57a4e", hair: "#dedad2", stache: true, glasses: true },
  d4: { skin: "#e0ae86", hair: "#2b1a12", scarf: "#8a4f7d" },
  d5: { skin: "#e6b690", hair: "#2d1c16", long: true, glasses: true },
  d6: { skin: "#deab82", hair: "#6b3c22", long: true },
};
const GROUND: Record<string, string> = { d1: "#f2a33c", d2: "#4aa3c9", d3: "#e0b060", d4: "#5fb59a", d5: "#8f8bd8", d6: "#ef8a6a" };

/** The driver's picture, from the shoulders up. */
export function portrait(driver: DriverPreset) {
  const { skin, hair, cap, scarf, long, stache, glasses } = FACES[driver.id] ?? FACES.d1!;
  const shirt = `#${driver.shirt.toString(16).padStart(6, "0")}`;
  const girl = driver.gender === "girl";
  return (
    `<svg class="portrait" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${GROUND[driver.id] ?? GROUND.d1}"/>` +
    (long ? `<path d="M15 30q0-20 17-20t17 20l3 26H12z" fill="${hair}"/>` : "") +
    (scarf ? `<path d="M14 30q0-21 18-21t18 21q0 12 6 24H8q6-12 6-24z" fill="${scarf}"/>` : "") +
    `<path d="M6 66q2-17 18-18h16q16 1 18 18z" fill="${shirt}"/><path d="M26 40h12v9q-6 6-12 0z" fill="${skin}"/><path d="M26 44q6 5 12 0v3q-6 5-12 0z" fill="#000" opacity=".16"/>` +
    (scarf ? `<path d="M17 44q15 13 30 0l4 12q-19 9-38 0z" fill="${scarf}"/>` : `<circle cx="18.5" cy="31" r="3.4" fill="${skin}"/><circle cx="45.5" cy="31" r="3.4" fill="${skin}"/>`) +
    `<path d="M19 27q0-13 13-13t13 13q0 9-3 14-4 6-10 6t-10-6q-3-5-3-14z" fill="${skin}"/>` +
    (cap
      ? `<path d="M17 24q0-15 15-15t15 15z" fill="${cap}"/><path d="M15 22q17-5 36 1 3 3-1 4-17-5-34-1z" fill="${cap}"/><path d="M15 26q17-5 35 1-17-3-34 1z" fill="#000" opacity=".25"/>`
      : scarf
        ? `<path d="M17 30q0-18 15-18t15 18q-2-11-15-12-13 1-15 12z" fill="${scarf}"/><path d="M19 23q13-9 26 0-13-5-26 0z" fill="#000" opacity=".14"/>`
        : long
          ? `<path d="M18 31q-1-19 14-19t14 19q-3-9-11-12-8 7-17 12z" fill="${hair}"/>`
          : `<path d="M18 29q-3-18 14-18t14 18l-3-7q-11-1-15-5-4 6-8 6z" fill="${hair}"/>`) +
    `<path d="M23 26.5q3-2 6-.6M35 25.900q3-1.400 6 .6" fill="none" stroke="${hair === "#dedad2" ? "#b9b3a8" : hair}" stroke-width="${girl ? 1.3 : 2.1}" stroke-linecap="round"/>` +
    `<ellipse cx="26.500" cy="30.500" rx="2.900" ry="2.300" fill="#fff"/><ellipse cx="37.500" cy="30.500" rx="2.900" ry="2.300" fill="#fff"/><circle cx="26.700" cy="30.600" r="1.700" fill="#2b1a12"/><circle cx="37.300" cy="30.600" r="1.700" fill="#2b1a12"/>` +
    (girl ? `<path d="M23 29.300q3.500-2.600 7 0M34 29.300q3.500-2.600 7 0" fill="none" stroke="#1b1210" stroke-width="1.300" stroke-linecap="round"/><circle cx="23.500" cy="36" r="2.400" fill="#e0705a" opacity=".3"/><circle cx="40.500" cy="36" r="2.400" fill="#e0705a" opacity=".3"/>` : "") +
    (glasses ? `<g fill="none" stroke="#23262c" stroke-width="1.300"><circle cx="26.400" cy="30.700" r="4.600"/><circle cx="37.600" cy="30.700" r="4.600"/><path d="M31 30q1-.8 2 0"/></g>` : "") +
    `<path d="M32 31q-2.500 5 .6 5.400" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1.300" stroke-linecap="round"/>` +
    `<path d="M27 39.800q5 ${girl ? 4.2 : 5} 10 0z" fill="#fff" stroke="${girl ? "#b8324a" : "#7a3a2a"}" stroke-width="1.300" stroke-linejoin="round"/>` +
    (stache ? `<path d="M24.500 39q3.500-3.800 7.500-1.600 4-2.200 7.500 1.600-4 1-7.500-.2-3.500 1.200-7.500.2z" fill="${hair}"/>` : "") +
    "</svg>"
  );
}
