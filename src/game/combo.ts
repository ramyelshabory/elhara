export function bumpCombo(combo: number) {
  return Math.min(3, Math.round((combo + 0.25) * 100) / 100);
}

export function breakCombo() {
  return 1;
}
