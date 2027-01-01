import type { DriverPreset, RideAccountKey } from "./profile.ts";
import { arabic } from "./service-menu.ts";
import { LIFE, type FilmKind, type LifeStep } from "./life.ts";

/** A short drawn film for every step of the journey: the road there, the happy moment, and the climb up the stairs. */
const hex = (color: number) => `#${color.toString(16).padStart(6, "0")}`;
/** Puts a drawing somewhere. Motion goes on a group inside, so the two do not fight over one transform. */
const at = (x: number, y: number, art: string, scale = 1) => `<g transform="translate(${x} ${y})${scale === 1 ? "" : ` scale(${scale})`}">${art}</g>`;
const go = (motion: string, art: string, delay = 0) => `<g class="m-${motion}" style="--d:${delay}s">${art}</g>`;
const many = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join("");

type Look = { shirt: string; skin?: string; hair?: string; long?: boolean; scarf?: string; stache?: boolean; gown?: boolean; sit?: boolean };
/** Someone standing on y = 0, a hundred tall, with the arms up. */
function person(look: Look) {
  const { shirt, skin = "#c98f60", hair = "#1f1a18" } = look;
  return (
    (look.long ? `<path d="M-15-92q15-20 30 0l4 34h-38z" fill="${hair}"/>` : "") +
    `<g class="m-wave"><path d="M-12-58L-27-88" stroke="${shirt}" stroke-width="9" stroke-linecap="round"/><circle cx="-28" cy="-91" r="5" fill="${skin}"/></g>` +
    `<g class="m-wave is-right"><path d="M12-58L27-88" stroke="${shirt}" stroke-width="9" stroke-linecap="round"/><circle cx="28" cy="-91" r="5" fill="${skin}"/></g>` +
    (look.gown ? `<path d="M-13-64h26l9 58h-44z" fill="${shirt}"/>` : `<path d="${look.sit ? "M4-28L-20-24-22 0" : "M-7-28v24M7-28v24"}" fill="none" stroke="#2c3444" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><rect x="-15" y="-66" width="30" height="42" rx="10" fill="${shirt}"/>`) +
    `<path d="${look.sit ? "M-30 2h11" : "M-13-2h11M2-2h11"}" stroke="#1b1611" stroke-width="5" stroke-linecap="round"/>` +
    (look.scarf ? `<circle cy="-83" r="19" fill="${look.scarf}"/>` : "") +
    `<circle cy="-83" r="15" fill="${skin}"/>` +
    (look.scarf ? `<path d="M-15-86q15-16 30 0-4-16-15-16t-15 16z" fill="${look.scarf}"/>` : `<path d="M-16-85q-1-17 16-17t16 17q-5-8-16-8t-16 8z" fill="${hair}"/>`) +
    (look.stache ? `<path d="M-7-77q7-5 14 0-7 3-14 0z" fill="${hair}"/>` : "") +
    `<circle cx="-5" cy="-84" r="1.9" fill="#1b1611"/><circle cx="5" cy="-84" r="1.9" fill="#1b1611"/><path d="M-5-76q5 5 10 0" fill="none" stroke="#7a3a2a" stroke-width="2" stroke-linecap="round"/>`
  );
}
const LOOKS: Record<string, Omit<Look, "shirt">> = { d3: { hair: "#d8d4cc", stache: true, skin: "#b57a4e" }, d4: { scarf: "#8a4f7d", skin: "#dba67c" }, d5: { long: true, hair: "#2d1c16", skin: "#e0ad82" }, d6: { long: true, hair: "#5a3420", skin: "#dba67c" } };
const hero = (driver: DriverPreset, sit = false) => person({ shirt: hex(driver.shirt), ...LOOKS[driver.id], sit });
const CROWD: Look[] = [{ shirt: "#2a9d8f", scarf: "#e8b04a" }, { shirt: "#e0705a", stache: true }, { shirt: "#5a6fb0", long: true }, { shirt: "#f0a92e" }, { shirt: "#7a8f5a", hair: "#d8d4cc", stache: true }, { shirt: "#c2527f", scarf: "#2a6f97" }];
const friend = (i: number, x: number, scale = 0.85) => at(x, 292, go("hop", person(CROWD[i % CROWD.length]!), (i % 4) * 0.13), scale);

const wheel = (x: number, r: number) => `<g transform="translate(${x} ${-r})"><g class="m-spin"><circle r="${r}" fill="#16181c"/><circle r="${r * 0.55}" fill="#c9ced4"/><path d="M0-${r * 0.5}V${r * 0.5}M-${r * 0.5} 0H${r * 0.5}" stroke="#5b6068" stroke-width="2.5"/></g></g>`;
/** A vehicle from the side, going left. */
function vehicle(ride: RideAccountKey, color: string) {
  if (ride === "scooter" || ride === "bicycle")
    return (
      (ride === "scooter"
        ? `<path d="M-46-20l12-44h10l-6 36h34l10-16h34q12 4 10 24z" fill="${color}"/><path d="M12-46h40v-8H16z" fill="#2b2320"/><path d="M-42-66h22" stroke="#2b2320" stroke-width="6" stroke-linecap="round"/><circle cx="-38" cy="-58" r="6" fill="#ffe7a3"/>`
        : `<path d="M-46-20L-30-60 24-56 44-20 4-20-30-56M4-20l20-40M-36-66h18M14-62h22" fill="none" stroke="${color}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><rect x="30" y="-84" width="36" height="28" rx="4" fill="#d8432f"/>`) +
      wheel(-46, 20) +
      wheel(44, 20)
    );
  if (ride === "tuk")
    return `<path d="M-70-16q0-26 18-34l18-36q4-8 14-8h68q14 0 16 14l8 64z" fill="${color}"/><path d="M-46-50l14-28q2-5 8-5h16v33zM4-50v-33h34q8 0 9 8l3 25z" fill="#cfe6f2"/><path d="M-40-92h92q10 0 12 8h-112z" fill="#f2c14e"/><path d="M-62-30h120" stroke="#f2c14e" stroke-width="5"/><circle cx="-62" cy="-34" r="7" fill="#ffe7a3"/>${wheel(-44, 15)}${wheel(44, 15)}`;
  if (ride === "cargo")
    return `<path d="M-70-16q0-30 20-36h22v36z" fill="${color}"/><path d="M-50-52l8-22h10v22z" fill="#cfe6f2"/><path d="M-20-54h92v38h-92z" fill="${color}"/><path d="M-20-54h92M-20-36h92" stroke="#fff" stroke-width="3" opacity=".6"/><rect x="-12" y="-82" width="32" height="28" fill="#c98a5a"/><rect x="24" y="-76" width="36" height="22" fill="#a86f42"/>${wheel(-48, 15)}${wheel(48, 15)}`;
  if (ride === "bus" || ride === "micro") {
    const long = ride === "bus" ? 112 : 84;
    return `<path d="M${-long}-16v-58q0-16 14-16H${long - 12}q12 0 12 12v62z" fill="${color}"/>${many(ride === "bus" ? 6 : 4, (i) => `<rect x="${-long + 12 + i * 34}" y="-78" width="27" height="26" rx="4" fill="#cfe6f2"/>`)}<path d="M${-long}-38H${long}" stroke="#fff" stroke-width="5"/><circle cx="${-long + 6}" cy="-28" r="6" fill="#ffe7a3"/>${wheel(-long + 36, 16)}${wheel(long - 36, 16)}`;
  }
  const tall = ride === "suv" ? 12 : 0;
  return `<path d="M-86-16v-18q0-10 14-12l26-4 20-${24 + tall}q4-5 12-5h46q8 0 13 6l16 ${22 + tall} 22 4q9 2 9 11v20z" fill="${color}"/><path d="M-34-50l14-${18 + tall}q2-3 7-3h15v${21 + tall}zM10-50v-${21 + tall}h20q5 0 8 4l12 ${17 + tall}z" fill="#cfe6f2"/><path d="M-80-34h158" stroke="#fff" stroke-width="2.5" opacity=".5"/><circle cx="-78" cy="-34" r="6" fill="#ffe7a3"/>${wheel(-50, 16)}${wheel(52, 16)}`;
}

const ground = (color = "#8b7a68") => `<rect x="-300" y="288" width="1240" height="90" fill="${color}"/>`;
const sky = (top: string, low: string) => `<rect x="-300" y="-200" width="1240" height="490" fill="${low}"/><rect x="-300" y="-200" width="1240" height="490" fill="url(#film-sky)"/><linearGradient id="film-sky" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="${top}"/><stop offset=".75" stop-color="${top}" stop-opacity="0"/></linearGradient>`;
const row = `<path d="M0 288V150h90v-40h80v70h70v-50h100v90h60v-60h110v40h60v-70h70v158z" fill="#7d5f4a"/>${many(18, (i) => `<rect x="${14 + i * 35}" y="${[196, 168, 222][i % 3]}" width="15" height="19" fill="#ffe7a3" opacity="${i % 2 ? 0.95 : 0.5}"/>`)}`;
const block = many(3, (i) => at((i - 1) * 640, 0, row));
const icon = (text: string, size: number) => `<text text-anchor="middle" dominant-baseline="central" font-size="${size}">${text}</text>`;
const hearts = (x: number, y: number) => many(5, (i) => at(x + [-70, -34, 0, 38, 74][i]!, y, go("float", `<path d="M0 8C-16-6-8-18 0-8 8-18 16-6 0 8z" fill="${i % 2 ? "#ff8fa3" : "#e63955"}"/>`, 0.5 + i * 0.28)));
const sign = (title: string, width: number) => `<rect x="${-width / 2}" y="-20" width="${width}" height="40" rx="8" fill="#a8322b" stroke="#f2c14e" stroke-width="4"/><text text-anchor="middle" dominant-baseline="central" font-size="21" font-weight="800" fill="#fff8e8" direction="rtl">${title}</text>`;
const beams = many(3, (i) => at([140, 320, 500][i]!, 0, go("sweep", `<path d="M0-210L-90 300H90z" fill="#fff3c4" opacity=".2"/>`, i * 0.3)));

type Shot = { driver: DriverPreset; ride: RideAccountKey; step: LifeStep; home: string };
const SHOTS: Record<FilmKind, (shot: Shot) => string> = {
  home: ({ driver, home }) => ground("#7fae62") + go("rise", home.replace("<svg ", `<svg x="-140" y="-49" width="920" height="402" `)) + friend(0, 92) + friend(1, 170) + at(480, 296, go("hop", hero(driver))) + hearts(480, 180),
  keys: ({ driver }) =>
    sky("#b5533a", "#ecd2a6") +
    ground("#9b6a43") +
    `<rect x="246" y="92" width="148" height="196" fill="#fff6d8"/><path d="M320 190L120 340h400z" fill="#fff3c4" opacity=".55"/><g class="m-door"><rect x="250" y="96" width="140" height="192" fill="#6b3f1f"/><rect x="266" y="114" width="108" height="64" rx="5" fill="#8a5530"/><rect x="266" y="194" width="108" height="78" rx="5" fill="#8a5530"/><circle cx="374" cy="192" r="7" fill="#f2c14e"/></g><rect x="240" y="86" width="160" height="8" fill="#f2c14e"/>` +
    at(140, 120, go("drop", `<g class="m-swing"><circle r="28" fill="none" stroke="#f2c14e" stroke-width="13"/><path d="M0 28v86M0 84h24M0 108h30" stroke="#f2c14e" stroke-width="13" stroke-linecap="round"/></g>`)) +
    at(492, 294, go("hop", hero(driver), 0.5), 1.15),
  gift: ({ driver, step }) =>
    sky("#8a4f7d", "#f6d9c8") + ground("#b98a6a") +
    at(300, 190, `<g class="m-turn" opacity=".8">${many(12, (i) => `<path d="M0 0L-16-190h32z" fill="#ffe7a3" opacity=".55" transform="rotate(${i * 30})"/>`)}</g>`) +
    at(300, 288, `<rect x="-62" y="-84" width="124" height="84" rx="6" fill="#d8347f"/><path d="M-10-84h20V0h-20z" fill="#f2c14e"/>${go("lid", `<rect x="-70" y="-104" width="140" height="26" rx="6" fill="#e4549a"/><path d="M0-104q-34-34-38-8 4 12 38 8 34 4 38-8-4-26-38 8z" fill="#f2c14e"/>`, 0.5)}`) +
    at(300, 138, go("out", icon(step.icon, 92), 0.8)) + at(500, 294, go("hop", hero(driver), 0.8), 1.1) + friend(2, 104),
  money: ({ driver, step }) =>
    sky("#2f6b3a", "#cfe7c4") + ground("#6f9a5c") +
    many(24, (i) => at(206 + (i % 4) * 58, 284 - Math.floor(i / 4) * 15, go("fall", `<ellipse rx="27" ry="9" fill="#b98512"/><ellipse cy="-5" rx="27" ry="9" fill="#f2c14e"/>`, 0.05 + i * 0.07))) +
    at(290, 128, go("out", icon(step.icon, 76), 1.9)) + at(500, 294, go("hop", hero(driver), 0.3), 1.12) + friend(4, 100),
  family: ({ driver }) =>
    sky("#f0a05a", "#ffe2b8") + block + ground() +
    at(320, 294, go("hop", hero(driver), 0.8), 1.12) +
    [0, 1, 2].map((i) => go("from-right", friend(i, 392 + i * 66), 0.1 + i * 0.15)).join("") + [3, 5].map((i, k) => go("from-left", friend(i, 248 - k * 70), 0.2 + k * 0.15)).join("") +
    hearts(320, 176),
  grad: ({ driver }) =>
    sky("#5a8fc0", "#cfe6f2") + `<path d="M130 120L320 50l190 70z" fill="#f4ecd8"/><path d="M140 124h360v164H140z" fill="#e6d8b8"/>${many(6, (i) => `<rect x="${160 + i * 60}" y="130" width="20" height="158" fill="#fffaf0"/>`)}` + ground("#9aa58c") +
    many(4, (i) => at(210 + i * 74, 294, go("hop", person({ ...CROWD[(i * 2 + 1) % 6]!, shirt: "#232a4a", gown: true }), i * 0.12), 0.95) + at(210 + i * 74, 180, go("toss", `<path d="M0-12l30 12L0 12-30 0z" fill="#15192e"/><path d="M-14 4v12q14 8 28 0V4z" fill="#232a4a"/><path d="M22 2v20" stroke="#f2c14e" stroke-width="3"/>`, 0.5 + i * 0.14))) +
    at(556, 294, go("hop", hero(driver), 0.2), 1.05),
  feast: ({ driver, step }) =>
    sky("#1d2450", "#33396e") + `<path d="M-320 40q160 70 320 0t320 0 320 0 320 0" fill="none" stroke="#ffe7a3" stroke-width="2"/>${many(24, (i) => at(i * 40 - 140, 40 + Math.sin(((i * 40 - 140) / 320) * Math.PI) * 34, go("blink", `<circle r="8" fill="${["#ffd84d", "#ff6f91", "#5fd3bc", "#ff9f45"][i % 4]}"/>`, (i % 5) * 0.16)))}` + ground("#4a3a5a") +
    many(5, (i) => at(60 + i * 130, 300, go("balloon", `<path d="M0 0v70" stroke="#fff" opacity=".5"/><ellipse cy="-24" rx="20" ry="25" fill="${["#ff6f91", "#5fd3bc", "#ffd84d", "#8f9bff", "#ff9f45"][i]}"/>`, i * 0.35))) +
    friend(0, 116) + friend(1, 190) + friend(5, 548) + at(470, 294, go("hop", hero(driver), 0.15), 1.1) +
    at(330, 292, `<rect x="-76" y="-46" width="152" height="46" fill="#fff8e8"/><path d="M-76-46h152v12h-152z" fill="#d8347f"/>`) + at(330, 208, go("out", icon(step.icon, 74), 0.5)),
  fleet: ({ driver, ride }) =>
    sky("#ef8a5a", "#ffd9a0") + block + ground("#5b5752") + `<path d="M0 326h640" stroke="#fff" stroke-width="5" stroke-dasharray="34 26" opacity=".8"/>` +
    ["#d8432f", "#f2c14e", "#2a9d8f"].map((color, i) => at(150 + i * 190, 306, go("from-right", `<g class="m-bob">${vehicle(ride === "bicycle" ? "scooter" : ride, color)}</g>`, i * 0.35), 0.86)).join("") + at(66, 290, go("hop", hero(driver), 0.6)),
  shop: ({ driver, step }) =>
    sky("#7fb4d8", "#dff0f7") + ground("#8b7a68") + `<rect x="170" y="70" width="300" height="218" fill="#c9a27a"/><rect x="194" y="130" width="252" height="158" fill="#fff3c4"/>${many(3, (i) => `<rect x="${214 + i * 78}" y="150" width="56" height="50" rx="4" fill="${["#e0705a", "#2a9d8f", "#5a6fb0"][i]}"/>`)}` +
    `<g class="m-shutter"><rect x="194" y="130" width="252" height="158" fill="#9aa4ad"/>${many(9, (i) => `<path d="M194 ${144 + i * 16}h252" stroke="#6d767f" stroke-width="3"/>`)}</g>` +
    at(320, 100, go("pop", sign(step.title, 264), 0.9)) + at(320, 48, go("out", icon(step.icon, 56), 1.3)) + friend(3, 92) + friend(1, 146) + at(520, 294, go("hop", hero(driver), 0.7), 1.1),
  garage: ({ driver, ride, step }) =>
    sky("#39414f", "#566073") + ground("#3b4148") + at(108, 110, `<g class="m-turn"><path d="M-9-58H9l4 20H-13zM-9 58H9l4-20H-13zM-58-9V9l20 4v-26zM58-9V9l-20 4v-26z" fill="#8f9aa3"/><circle r="38" fill="#8f9aa3"/><circle r="15" fill="#39414f"/></g>`) +
    `<path d="M214 288V120M426 288V120" stroke="#f0a92e" stroke-width="14"/>` + at(320, 288, go("lift", `<path d="M-118 4h236" stroke="#f0a92e" stroke-width="10"/>${vehicle(ride, hex(driver.shirt))}`, 0.2)) +
    many(10, (i) => at(320, 250, `<g transform="rotate(${i * 36})">${go("spark", `<path d="M0-16v-20" stroke="#ffe066" stroke-width="5" stroke-linecap="round"/>`, 0.7 + (i % 3) * 0.2)}</g>`)) +
    at(320, 70, go("out", icon(step.icon, 62), 1.2)) + at(524, 294, go("hop", hero(driver), 0.8), 1.12),
  cup: ({ driver, step }) =>
    sky("#1d2450", "#3a2f6b") + beams + ground("#2c2748") + go("rise", `<path d="M226 288v-58h188v58z" fill="#f2c14e"/><path d="M130 288v-34h96v34zM414 288v-26h96v26z" fill="#c9ced4"/><text x="320" y="268" text-anchor="middle" font-size="36" font-weight="900" fill="#1b1611">١</text>`) +
    at(362, 232, go("hop", hero(driver), 0.5), 1.1) + at(282, 168, go("drop", icon(/🏆|🥇|🏁|⏱️/u.test(step.icon) ? "🏆" : step.icon, 78), 0.6)) +
    many(19, (i) => at(i * 50 - 130, 372, go("hop", `<circle cy="-44" r="15" fill="#120e22"/><path d="M-22 0q0-30 22-30T22 0z" fill="#120e22"/><path d="M-14-26l-10-26M14-26l10-26" stroke="#120e22" stroke-width="7" stroke-linecap="round"/>`, (i % 5) * 0.1))),
  stage: ({ driver, step }) =>
    sky("#2a1f4a", "#4a3a78") + beams + ground("#38295e") + at(320, 96, go("pop", icon(step.icon, 72), 0.7)) + at(320, 292, go("hop", hero(driver), 0.5), 1.25) + `<path d="M266 292v-66" stroke="#c9ced4" stroke-width="5"/><circle cx="266" cy="220" r="9" fill="#22252b"/>` +
    `<path class="m-curtain" d="M-300-200H330q-18 300 0 492H-300z" fill="#a8322b"/><path class="m-curtain is-right" d="M940-200H310q18 300 0 492h630z" fill="#8f2822"/>` +
    many(6, (i) => at(60 + i * 104, [326, 342][i % 2]!, go("flash", `<path d="M0-26l6 18 20 2-16 11 6 21L0 14l-16 12 6-21-16-11 20-2z" fill="#fff"/>`, 0.9 + i * 0.27))),
  trip: ({ driver, step }) =>
    sky("#4aa3d8", "#ffe0a8") + at(540, 64, `<circle r="30" fill="#fff3c4"/>`) + `<path d="M40 288L150 130l110 158zM200 288l80-112 80 112z" fill="#e0b060"/><path d="M150 130l110 158h-60L150 130z" fill="#b98a3c"/>` + `<path d="M380 250h560v40H380z" fill="#2f7fa3"/>` + ground("#e8c98a") +
    go("fly", at(0, 84, `<path d="M-70 4q0-12 24-14h92l26-24h12l-12 32q-2 12-20 12h-98q-24 0-24-6z" fill="#fff"/><path d="M-4 2h34l26 32H36zM0-8h28l18-22H34z" fill="#d8432f"/>${many(5, (i) => `<circle cx="${-36 + i * 15}" cy="-2" r="3.4" fill="#2f7fb5"/>`)}`)) +
    at(330, 158, go("out", icon(step.icon, 70), 0.9)) + at(450, 296, go("hop", hero(driver), 0.3), 1.12) + at(514, 292, `<rect x="-20" y="-46" width="40" height="46" rx="6" fill="#a8532b"/><path d="M-8-46v-10H8v10" fill="none" stroke="#5a2c14" stroke-width="5"/>`) + friend(2, 578, 0.8),
};

/** The road: the old place behind, the sun coming up, and everything rolling by. */
const roadShot = ({ driver, ride }: Shot) =>
  sky("#e0705a", "#ffd9a0") + go("sun", `<circle cx="150" cy="176" r="52" fill="#fff3c4"/>`) + `<g class="m-pass">${block}${at(-1280, 0, row)}</g>` + ground("#5b5752") + `<path class="m-dash" d="M-60 328h760" stroke="#fff" stroke-width="6" stroke-dasharray="40 20"/>` +
  at(330, 318, `<g class="m-bob">${ride === "scooter" || ride === "bicycle" ? at(ride === "scooter" ? 20 : 16, ride === "scooter" ? -28 : -36, hero(driver, true), 0.9) : ""}${vehicle(ride, hex(driver.shirt))}</g>`, 1.5) + many(5, (i) => `<path class="m-wind" style="--d:${i * 0.17}s" d="M480 ${170 + i * 26}h90" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`);

/** Twelve stairs going up to the left. The driver jumps onto the new one. */
function stairShot({ driver }: Shot, now: number, steps: number) {
  const wide = 64;
  const top = (i: number) => 312 - i * 19;
  const left = (i: number) => 700 - i * wide;
  return (
    sky("#1d4e89", "#8fc1de") + ground("#3f6f97") + at(320, 210, `<g class="m-turn" opacity=".5">${many(14, (i) => `<path d="M0 0L-26-460h52z" fill="#fff3c4" opacity=".4" transform="rotate(${(i * 360) / 14})"/>`)}</g>`) +
    many(steps, (i) => `<rect x="${left(i) - wide / 2}" y="${top(i)}" width="${wide - 3}" height="${370 - top(i)}" fill="${i <= now ? "#f2c14e" : "#ffffff"}" opacity="${i <= now ? 1 : 0.35}"/>`) +
    at(left(steps - 1), top(steps - 1), `<path d="M0 0v-52" stroke="#fff" stroke-width="4"/><g class="m-flag"><path d="M0-52l-34 10L0-32z" fill="#d8432f"/></g>`) +
    at(left(now), top(now), `<g class="m-stair" style="--x:${wide}px;--y:19px">${at(0, 0, hero(driver), 0.82)}</g>`)
  );
}

const SHEETS = ["#f2c14e", "#e63955", "#2a9d8f", "#5a6fb0", "#ff9f45", "#ffffff"];
const confetti = (count: number) => many(count, (i) => `<i style="left:${(i * 37) % 100}%;background:${SHEETS[i % 6]};--d:${((i * 7) % 20) / 10}s;--s:${((i * 53) % 60) - 30}px;--t:${2.2 + ((i * 3) % 10) / 6}s"></i>`);

const BEATS = [3000, 4800, 5200];

/** Plays the film over everything. It goes on by itself, and a tap moves it to the next part. */
export function playFilm(host: HTMLElement, film: { driver: DriverPreset; ride: RideAccountKey; at: number; home: string; /** Another ladder than the steps of his life. */ rank?: { steps: LifeStep[]; top: string } }, on: { beat?: (beat: number) => void; end: () => void }) {
  const steps = film.rank?.steps ?? LIFE[film.driver.id]!;
  const step = steps[film.at]!;
  const before = steps[film.at - 1];
  const shot: Shot = { driver: film.driver, ride: film.ride, step, home: film.home };
  const top = film.at === steps.length - 1;
  const box = document.createElement("div");
  box.className = "life-film";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", `${film.rank ? "فيلم الرتبة" : "فيلم رحلة كفاح"}: ${step.title}`);
  const art = (inner: string) => `<svg viewBox="-140 -64 920 424" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
  const parts = [
    { art: () => roadShot(shot), words: `<small>${film.driver.name} كان هنا</small><b>${before ? `${before.icon} ${before.title}` : step.title}</b>`.replace("كان", film.driver.gender === "girl" ? "كانت" : "كان"), bits: 0 },
    { art: () => SHOTS[step.film](shot), words: `<b>${step.icon} ${step.title}</b><p>${step.story}</p>`, bits: 26 },
    { art: () => stairShot(shot, film.at, steps.length), words: `<small>${top ? "وصلت القمة!" : `${film.rank ? "الرتبة" : "المرحلة"} ${arabic(film.at + 1)} من ${arabic(steps.length)}`}</small><b>${top ? (film.rank?.top ?? "👑 رحلة كفاح اكتملت") : film.rank ? "رتبة جديدة!" : "خطوة لقدام!"}</b>${step.perk ? `<em>${step.perk}</em>` : ""}`, bits: top ? 90 : 44 },
  ];
  let beat = -1;
  let timer = 0;
  const end = () => {
    window.clearTimeout(timer);
    box.remove();
    on.end();
  };
  const next = () => {
    window.clearTimeout(timer);
    beat += 1;
    const part = parts[beat];
    if (!part) return end();
    box.innerHTML = `${art(part.art())}<div class="bits" aria-hidden="true">${confetti(part.bits)}</div><div class="words" aria-live="polite">${part.words}</div><div class="marks" aria-hidden="true">${parts.map((_, i) => `<u class="${i < beat ? "is-done" : i === beat ? "is-now" : ""}"><s style="animation-duration:${BEATS[i]}ms"></s></u>`).join("")}</div><button type="button" data-film="${beat < 2 ? "skip" : "done"}">${beat < 2 ? "تخطّي" : "كمّل الشغل"}</button>`;
    box.querySelector("button")!.addEventListener("click", (event) => {
      event.stopPropagation();
      end();
    });
    on.beat?.(beat);
    // The last part waits for the player.
    if (beat < 2) timer = window.setTimeout(next, BEATS[beat]);
  };
  box.addEventListener("click", () => beat < 2 && next());
  host.append(box);
  next();
  return end;
}

const waiting: Array<() => void> = [];
/** A small burst on the road when a goal of the journey is reached. Two at once wait for each other. */
export function popGoal(host: HTMLElement, text: string, reward: number, from = "هدف من رحلة كفاح اتحقق") {
  const show = () => {
    const box = document.createElement("div");
    box.className = "life-pop";
    box.setAttribute("role", "status");
    box.innerHTML = `<div class="bits" aria-hidden="true">${confetti(18)}</div><span aria-hidden="true">🎯</span><div><small>${from}</small><b>${text}</b></div><em>+${arabic(reward)} ج</em>`;
    host.append(box);
    window.setTimeout(() => {
      box.remove();
      waiting.shift();
      waiting[0]?.();
    }, 3400);
  };
  if (waiting.push(show) === 1) show();
}
