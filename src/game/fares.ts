export type Customer = { name: string; dest: string; color: number };

export const CUSTOMERS: Customer[] = [
  { name: "أم علي", dest: "القهوة", color: 0xe07a32 },
  { name: "حمادة", dest: "البقالة", color: 0x2f6b3a },
  { name: "نورا", dest: "الصيدلية", color: 0xc23b5a },
  { name: "الحاج سيد", dest: "الجامع", color: 0x1d4e89 },
  { name: "سلمى", dest: "المدرسة", color: 0xf2c14e },
  { name: "عبده", dest: "الورشة", color: 0x6b3f8c },
];

/** Pay in pounds. Fast trips tip, slow trips get less. */
export function farePay(meters: number, seconds: number) {
  const base = 8 + Math.round(Math.max(0, meters) * 0.35);
  const tip = seconds < 12 ? 15 : seconds < 20 ? 8 : seconds < 30 ? 3 : 0;
  const late = seconds > 40 ? 6 : 0;
  return Math.max(5, base + tip - late);
}

/** Extra seconds on the clock after a drop-off. */
export function timeBonus(seconds: number) {
  if (seconds < 12) return 8;
  if (seconds < 20) return 5;
  if (seconds < 30) return 3;
  return 1;
}
