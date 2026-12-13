export const INPUT_LIMITS = { rawLength: 64, integerDigits: 12, fractionalDigits: 12 } as const;
export type FieldName = 'first' | 'second';
export type Validation = { ok: true; value: string } | { ok: false; message: string };

export function validateNumber(raw: string, field: FieldName): Validation {
  if (raw.length > INPUT_LIMITS.rawLength) {
    return { ok: false, message: 'Use at most 64 characters.' };
  }
  const value = raw.trim();
  if (!value) return { ok: false, message: `Enter the ${field} number.` };
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) {
    return { ok: false, message: 'Enter a valid decimal number.' };
  }
  const [integer, fraction = ''] = value.replace(/^[+-]/, '').split('.');
  if (integer.length > INPUT_LIMITS.integerDigits || fraction.length > INPUT_LIMITS.fractionalDigits) {
    return { ok: false, message: 'Use at most 12 digits before and 12 after the decimal point.' };
  }
  return { ok: true, value };
}
