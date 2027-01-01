/** Passengers give one to five stars. The average of the last trips is the driver's rating. */
const KEEP = 25;
/** From here on the hotels and the companies call him. */
export const VIP_AT = 4.8;
/** Nobody is a five star driver after one short trip. */
export const ENOUGH = 5;

export function tripStars(trip: { late: boolean; over: boolean; hits: number; mood: number }) {
  let stars = 5;
  if (trip.over) stars -= 2;
  else if (trip.late) stars -= 1;
  if (trip.hits > 0) stars -= Math.min(2.5, 0.5 + trip.hits * 0.5);
  if (trip.mood < 20) stars -= 1.5;
  else if (trip.mood < 45) stars -= 0.5;
  return Math.max(1, Math.min(5, Math.round(stars)));
}

export function addRating(list: readonly number[], stars: number) {
  return [...list, stars].slice(-KEEP);
}

export const average = (list: readonly number[]) => (list.length ? Math.round((list.reduce((sum, one) => sum + one, 0) / list.length) * 10) / 10 : 0);
export const opensVip = (list: readonly number[]) => list.length >= ENOUGH && average(list) >= VIP_AT;

export function readRatings(text: string | null): number[] {
  try {
    const raw: unknown = JSON.parse(text ?? "[]");
    return Array.isArray(raw) ? raw.filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= 5).slice(-KEEP) : [];
  } catch {
    return [];
  }
}

/** Who the important customers are. They keep their name, and say who sent them. */
export const VIP_TRIPS = [
  { dest: "الفندق", ask: "نزيل الفندق · أجرة مضاعفة" },
  { dest: "المطار", ask: "رجل أعمال رايح المطار" },
  { dest: "الشركة", ask: "عنده اجتماع مهم في الشركة" },
  { dest: "المؤتمر", ask: "ضيف مؤتمر · أجرة مضاعفة" },
] as const;
