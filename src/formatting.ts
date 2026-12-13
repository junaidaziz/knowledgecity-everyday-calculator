import Decimal from 'decimal.js';

export function formatResult(value: Decimal): string {
  if (!value.isFinite()) throw new Error('Result must be finite.');
  if (value.isZero()) return '0';
  const rounded = value.toSignificantDigits(12, Decimal.ROUND_HALF_UP);
  const magnitude = rounded.abs();
  return magnitude.lessThan('0.000001') || magnitude.greaterThanOrEqualTo('1000000000000')
    ? rounded.toExponential()
    : rounded.toFixed();
}
