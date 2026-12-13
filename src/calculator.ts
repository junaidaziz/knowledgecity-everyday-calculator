import Decimal from 'decimal.js';

// Isolated configuration: no changes to the library's shared constructor.
export const Arithmetic = Decimal.clone({ precision: 60, rounding: Decimal.ROUND_HALF_UP });
export type Operation = 'add' | 'subtract' | 'multiply' | 'divide';
export const OPERATION_SYMBOLS: Record<Operation, string> = {
  add: '+', subtract: '−', multiply: '×', divide: '÷',
};
export const DIVISION_ERROR = 'Cannot divide by zero. Enter a non-zero second number.';

export function isOperation(value: string): value is Operation {
  return Object.hasOwn(OPERATION_SYMBOLS, value);
}

export function calculate(first: string, second: string, operation: Operation): Decimal {
  const a = new Arithmetic(first);
  const b = new Arithmetic(second);
  let result: Decimal;
  switch (operation) {
    case 'add': result = a.plus(b); break;
    case 'subtract': result = a.minus(b); break;
    case 'multiply': result = a.times(b); break;
    case 'divide':
      if (b.isZero()) throw new Error(DIVISION_ERROR);
      result = a.dividedBy(b);
      break;
    default: throw new Error('Unsupported operation.');
  }
  if (!result.isFinite()) throw new Error('Result must be finite.');
  return result;
}
