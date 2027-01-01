/** Line pictures for the start screen. */
const line = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONS = {
  ride: line('<path d="M3 16V8q0-2 2-2h9l5 5v5M3 11h16M10 6v5M3 16h2M10 16h5"/><circle cx="7.500" cy="17" r="2.200"/><circle cx="17" cy="17" r="2.200"/>'),
  who: line('<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20q1-6.500 7.500-6.500t7.500 6.500z"/>'),
  road: line('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'),
  jobs: line('<path d="M7 4h10v5q0 5-5 5t-5-5zM7 6H3.500q0 5 4 5M17 6h3.500q0 5-4 5M12 14v4M8 20h8"/>'),
  garage: line('<path d="M14.500 6.500a4 4 0 0 1 5-3l-2.500 2.800 1.700 1.700L21.500 5.500a4 4 0 0 1-5.500 4.700L8 18.500a2 2 0 0 1-3-3l8.500-7.800z"/>'),
  board: line('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11q0 6.500 6.500 6.500t6.500-6.500M12 17.500V21"/>'),
  set: line('<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.600"/><circle cx="9" cy="17" r="2.600"/>'),
  clock: line('<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l3 2M9.500 2.500h5"/>'),
  rise: line('<path d="M3 20h4v-4h4v-4h4V8h5M16 4h4v4"/>'),
  exit: line('<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>'),
  radio: line('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M6 8l11-5M12.500 12H18M12.500 16H18"/><circle cx="8" cy="14" r="2.500"/>'),
} as const;

/** A picture of the start screen. The offline page carries them inside it. */
export const menuPicture = (name: string) => window.HARA_ADS?.[`${name}.webp`] ?? `menu/${name}.webp`;
