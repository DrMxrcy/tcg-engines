/**
 * A chosen amount from a move: a whole number from 0, or an amount expression.
 * Cards count damage, cards and lore in whole numbers only.
 */
export function isValidActionResolutionAmount(value: unknown): boolean {
  if (typeof value === "number") {
    return Number.isInteger(value) && value >= 0;
  }

  if (typeof value === "string") {
    return value.length > 0;
  }

  return typeof value === "object" && value !== null;
}
