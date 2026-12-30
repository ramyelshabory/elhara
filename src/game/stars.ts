export function shiftStars(money: number, drops: number, bestCombo: number) {
  if (drops <= 0) return 0;
  if (money >= 1000 && bestCombo >= 1.5) return 3;
  if (money >= 400 || drops >= 8) return 2;
  return 1;
}

export function starText(stars: number) {
  const full = Math.max(0, Math.min(3, stars));
  return `${"★".repeat(full)}${"☆".repeat(3 - full)}`;
}
