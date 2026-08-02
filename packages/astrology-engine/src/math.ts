export function normalizeLongitude(longitude: number): number {
  return ((longitude % 360) + 360) % 360;
}

export function angularDistance(first: number, second: number): number {
  const difference = Math.abs(normalizeLongitude(first) - normalizeLongitude(second));
  return Math.min(difference, 360 - difference);
}

export function roundDegrees(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}
