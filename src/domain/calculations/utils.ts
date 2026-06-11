export function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function assertScoreInRange(score: number, label: string): void {
  if (!Number.isFinite(score)) {
    throw new RangeError(`${label} must be a finite number.`);
  }

  if (score < 0 || score > 100) {
    throw new RangeError(`${label} must be between 0 and 100.`);
  }
}

export function average(values: readonly number[]): number {
  if (values.length === 0) {
    throw new Error("Average requires at least one value.");
  }

  const total = values.reduce((sum, current) => sum + current, 0);
  return total / values.length;
}
