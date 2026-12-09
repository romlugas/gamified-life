/** Round to the nearest integer, .5 going up (spec §1). */
export function roundHalfUp(x: number): number {
  return Math.round(x);
}

/**
 * `roundHalfUp(numerator / denominator)` computed on integers, so that a
 * percentage product never goes through floating point division.
 * Both arguments must be non-negative integers and `denominator` > 0.
 */
export function divRoundHalfUp(numerator: number, denominator: number): number {
  return Math.floor((2 * numerator + denominator) / (2 * denominator));
}

/** Throw a RangeError unless `value` is a non-negative safe integer. */
export function assertAmount(value: number, name: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative integer, got ${value}`);
  }
}
