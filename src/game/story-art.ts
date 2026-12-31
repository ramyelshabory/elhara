import type { PersonId, Place } from "./story.ts";

type Look = { skin: string; hair: string; top: string; shirt?: string; tie?: string; glasses?: boolean; beard?: boolean; stache?: boolean; long?: boolean; scarf?: string; cap?: string };
const LOOKS: Record<PersonId, Look> = {
  sharif: { skin: "#d9a273", hair: "#3a3230", top: "#232a38", shirt: "#f4f1ea", tie: "#a8322b", glasses: true },
  boss: { skin: "#e0b088", hair: "#9a9a9a", top: "#4a4f58", shirt: "#ffffff", tie: "#274b7a", stache: true },
  noha: { skin: "#e6b58c", hair: "#4a2c20", top: "#2a9d8f", long: true },
  saber: { skin: "#b57a4e", hair: "#d8d4cc", top: "#7a8f5a", stache: true, cap: "#e9e2d0" },
  hossam: { skin: "#d49a6a", hair: "#241c1a", top: "#3f6fb0", shirt: "#ffffff", beard: true },
  hala: { skin: "#e3b48d", hair: "#000000", top: "#5b4b8a", scarf: "#c9789a" },
  hamo: { skin: "#a96f45", hair: "#1b1614", top: "#c8302b", stache: true, cap: "#22252b" },
  raed: { skin: "#dca77c", hair: "#5b534e", top: "#6b5536", shirt: "#fff8e8", glasses: true, beard: true },
};

/** Head and shoulders, 100 wide, standing on y = 0. */
function bust(who: PersonId) {
  const p = LOOKS[who];
  return (
    (p.long ? `<path d="M22-92q28-34 56 0l6 52H16z" fill="${p.hair}"/>` : "") +
    `<path d="M2 0q2-38 34-42h28q32 4 34 42z" fill="${p.top}"/>` +
    `<rect x="41" y="-54" width="18" height="18" rx="6" fill="${p.skin}"/>` +
    (p.shirt ? `<path d="M36-42L50-14 64-42l-7-4H43z" fill="${p.shirt}"/>` : `<path d="M40-43q10 12 20 0z" fill="${p.skin}"/>`) +
    (p.tie ? `<path d="M47-36h6l3 26-6 8-6-8z" fill="${p.tie}"/>` : "") +
    (p.shirt && p.tie ? `<path d="M36-42L48-8 34-24zM64-42L52-8 66-24z" fill="#000" opacity=".18"/>` : "") +
    (p.scarf ? `<path d="M22-74q0-32 28-32t28 32q2 30-28 38-30-8-28-38z" fill="${p.scarf}"/>` : "") +
    `<ellipse cx="50" cy="-73" rx="21" ry="24" fill="${p.skin}"/>` +
    (p.scarf ? `<path d="M29-80q21-22 42 0-6-22-21-22t-21 22z" fill="${p.scarf}"/>` : `<path d="M28-78q-1-24 22-24t22 24q-6-12-14-13-16 0-30 13z" fill="${p.hair}"/>`) +
    (p.beard ? `<path d="M30-68q3 21 20 21t20-21q-4 8-11 7-9-3-18 0-7 1-11-7z" fill="${p.hair}"/>` : "") +
    `<circle cx="42" cy="-74" r="2.3" fill="#1b1614"/><circle cx="58" cy="-74" r="2.3" fill="#1b1614"/>` +
    `<path d="M37-81h9M54-81h9" stroke="#2b2320" stroke-width="2" stroke-linecap="round"/>` +
    (p.glasses ? `<g fill="none" stroke="#2b2320" stroke-width="1.6"><rect x="35" y="-79" width="13" height="10" rx="3"/><rect x="52" y="-79" width="13" height="10" rx="3"/><path d="M48-75h4"/></g>` : "") +
    (p.stache ? `<path d="M41-63q9-7 18 0-9 4-18 0z" fill="${p.hair}"/>` : "") +
    `<path d="M44-57q6 4 12 0" fill="none" stroke="#8a4a36" stroke-width="2" stroke-linecap="round"/>` +
    (p.cap ? `<path d="M28-83q2-22 22-22t22 22z" fill="${p.cap}"/><path d="M27-84h${who === "hamo" ? 56 : 46}v5H27z" fill="${p.cap}"/>` : "")
  );
}

const windows = (color: string) => [30, 120, 210].map((x) => `<rect x="${x}" y="22" width="60" height="62" fill="${color}" stroke="#fff" stroke-width="4"/>`).join("");
/** The black saloon, seen from the side. */
const car = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><path d="M4 26q0-9 12-10l18-2 16-12q3-2 8-2h32q6 0 10 4l12 11 20 3q8 2 8 10v4H4z" fill="#15181d"/><path d="M42 13l11-9q2-1 5-1h11v10zM74 3h15q4 0 7 3l8 7H74z" fill="#9fc3d8"/><path d="M8 22h128" stroke="#c9ced4" stroke-width="1.5"/><path d="M4 22h7v4H4z" fill="#ffe7a3"/><circle cx="32" cy="32" r="9" fill="#0c0d10"/><circle cx="32" cy="32" r="5" fill="#c9ced4"/><circle cx="112" cy="32" r="9" fill="#0c0d10"/><circle cx="112" cy="32" r="5" fill="#c9ced4"/><rect x="66" y="-6" width="20" height="6" rx="2" fill="#f0c014"/></g>`;
const houses = (light: string) =>
  `<path d="M0 130V52h54V34h50v30h44V44h58v24h44V38h50v92z" fill="#000" opacity=".28"/>` + [[16, 66], [36, 66], [68, 50], [68, 76], [120, 78], [162, 58], [184, 58], [184, 84], [262, 54], [262, 82]].map(([x, y]) => `<rect x="${x}" y="${y}" width="11" height="13" fill="${light}"/>`).join("");

const PLACES: Record<Place, string> = {
  bank:
    `<rect width="300" height="170" fill="#cfd8df"/>${windows("#8fb4cc")}<rect y="126" width="300" height="44" fill="#8a7258"/><rect x="96" y="6" width="108" height="16" rx="3" fill="#1d4e6b"/><path d="M106 14h88" stroke="#f2c14e" stroke-width="3"/><path d="M262 126q-14-30 2-46 14 18 4 46z" fill="#4f8a3c"/>`,
  home:
    `<rect width="300" height="170" fill="#ecd9b8"/><rect x="104" y="20" width="92" height="58" fill="#f7a65a" stroke="#fff" stroke-width="5"/><path d="M96 14h26q4 40-18 70h-8zM204 14h-26q-4 40 18 70h8z" fill="#b5533a"/><rect y="132" width="300" height="38" fill="#9b6a43"/><rect x="18" y="26" width="42" height="32" fill="#fff" stroke="#7a5230" stroke-width="4"/><circle cx="33" cy="42" r="6" fill="#c98a5a"/><circle cx="46" cy="44" r="5" fill="#6b4a2c"/><path d="M252 132V70m-16 0h32l-7-22h-18z" stroke="#5a4330" stroke-width="4" fill="#ffe7a3"/>`,
  street: `<rect width="300" height="170" fill="#9fd0ea"/>${houses("#5b7a92")}<rect y="126" width="300" height="44" fill="#5b5752"/>${car(80, 104)}`,
  night: `<rect width="300" height="170" fill="#18233f"/><circle cx="248" cy="30" r="13" fill="#fff3c4"/>${houses("#ffd76a")}<rect y="126" width="300" height="44" fill="#2c2b30"/>${car(80, 104)}`,
  road:
    `<rect width="300" height="170" fill="#22252b"/><path d="M26 14h248l16 84H10z" fill="#9fd0ea"/><path d="M10 98h280L190 44h-80z" fill="#6a6660"/><path d="M147 50h6l5 14h-16zM140 72h20l6 22h-32z" fill="#fff" opacity=".8"/><path d="M0 98h300v72H0z" fill="#1a1c21"/><rect x="122" y="16" width="56" height="15" rx="6" fill="#0e0f12"/><circle cx="70" cy="140" r="34" fill="none" stroke="#3b3f47" stroke-width="8"/>`,
};

/** The picture of a scene, with whoever is talking in the light. */
export function sceneArt(place: Place, people: PersonId[], talking: PersonId | null) {
  const spots = people.length === 1 ? [100] : people.length === 2 ? [22, 178] : [4, 100, 196];
  const figures = people
    .map((who, i) => `<g transform="translate(${spots[i]} 172)${talking === who ? " scale(1.06)" : ""}" opacity="${!talking || talking === who ? 1 : 0.62}">${bust(who)}</g>`)
    .join("");
  return `<svg viewBox="0 0 300 170" aria-hidden="true" preserveAspectRatio="xMidYMax slice">${PLACES[place]}${figures}</svg>`;
}
