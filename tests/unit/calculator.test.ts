import { describe, expect, it } from 'vitest';
import { Arithmetic, calculate, DIVISION_ERROR, isOperation, type Operation } from '../../src/calculator';
import { formatResult } from '../../src/formatting';
import { validateNumber } from '../../src/validation';
import { GENERIC_ERROR, initialState, transition, type CalculatorState } from '../../src/state';

describe('S-2 / S-4: complete-string validation and limits', () => {
  it.each(['12', '-12', '+12', '.5', '-.5', '5.', '0', '-0', '  -12.5  ', '999999999999.999999999999'])('accepts %j', (value) => {
    expect(validateNumber(value, 'first')).toEqual({ ok: true, value: value.trim() });
  });
  it.each(['abc', '1.2.3', '12abc', '1,000', '1e3', '-', '+', '.', '1 2', 'Infinity', 'NaN', '0x10', '<script>alert(1)</script>', '١٢', '1\n2'])('rejects %j', (value) => {
    expect(validateNumber(value, 'first')).toEqual({ ok: false, message: 'Enter a valid decimal number.' });
  });
  it.each(['first', 'second'] as const)('identifies an empty %s field', (field) => {
    expect(validateNumber('   ', field)).toEqual({ ok: false, message: `Enter the ${field} number.` });
  });
  it.each(['1000000000000', '0.0000000000001', '0000000000000', '-1234567890123'])('rejects digit overflow %s', (value) => {
    expect(validateNumber(value, 'first')).toEqual({ ok: false, message: 'Use at most 12 digits before and 12 after the decimal point.' });
  });
  it('limits raw length before parsing or trimming', () => {
    expect(validateNumber(' '.repeat(64) + '1', 'first')).toEqual({ ok: false, message: 'Use at most 64 characters.' });
    expect(validateNumber(' '.repeat(63) + '1', 'first')).toEqual({ ok: true, value: '1' });
  });
});

describe('S-1 / S-3 / S-4: arithmetic and formatting', () => {
  it.each<[string, string, Operation, string]>([
    ['2', '3', 'add', '5'], ['9', '12', 'subtract', '-3'], ['-4', '2.5', 'multiply', '-10'],
    ['7', '2', 'divide', '3.5'], ['0', '5', 'multiply', '0'], ['0.1', '0.2', 'add', '0.3'],
    ['0.3', '0.2', 'subtract', '0.1'], ['1', '3', 'divide', '0.333333333333'],
    ['2', '3', 'divide', '0.666666666667'], ['999999999999', '1', 'add', '1e+12'],
    ['-999999999999', '1', 'subtract', '-1e+12'],
    ['999999999999.999999999999', '0', 'add', '1e+12'],
    ['0.000000000001', '0.000000000001', 'multiply', '1e-24'],
    ['999999999999', '999999999999', 'multiply', '9.99999999998e+23'],
    ['0.000000000001', '999999999999', 'divide', '1e-24'],
    ['999999999999', '0.000000000001', 'divide', '9.99999999999e+23'],
    ['-0', '5', 'multiply', '0'], ['.5', '5.', 'add', '5.5'], ['-12.5', '2', 'multiply', '-25'],
  ])('%s %s (%s) → %s', (a, b, operation, expected) => {
    expect(formatResult(calculate(a, b, operation))).toBe(expected);
  });
  it.each(['0', '-0', '0.000'])('rejects divisor %s', (zero) => {
    expect(() => calculate('10', zero, 'divide')).toThrow(DIVISION_ERROR);
    expect(() => calculate('0', zero, 'divide')).toThrow(DIVISION_ERROR);
  });
  it.each([
    ['1.234567890125', '1.23456789013'], ['-1.234567890125', '-1.23456789013'],
    ['0.0000009999999999995', '0.000001'], ['999999999999.5', '1e+12'],
    ['0.000001', '0.000001'], ['0.0000001', '1e-7'], ['12.340000', '12.34'],
  ])('formats boundary/tie %s as %s', (raw, expected) => {
    expect(formatResult(new Arithmetic(raw))).toBe(expected);
  });
  it('retains internal precision separately from display precision', () => {
    const value = calculate('999999999999.999999999999', '999999999999.999999999999', 'multiply');
    expect(value.toFixed()).toBe('999999999999999999999998.000000000000000000000001');
  });
  it('rejects unsupported operations and non-finite results defensively', () => {
    expect(isOperation('add')).toBe(true);
    expect(isOperation('constructor')).toBe(false);
    expect(() => calculate('1', '2', 'power' as Operation)).toThrow('Unsupported operation');
    expect(() => calculate('Infinity', '1', 'add')).toThrow('Result must be finite');
    expect(() => formatResult(new Arithmetic('NaN'))).toThrow('Result must be finite');
  });
});

function populated(first = '2', second = '3', operation: Operation = 'add'): CalculatorState {
  return { ...initialState(), first, second, operation };
}

describe('S-1 / S-2 / S-3 / S-5: state transitions', () => {
  it('starts empty and calculates deterministically without mutating inputs', () => {
    const initial = initialState();
    expect(initial).toEqual({ first: '', second: '', operation: 'add', outcome: { kind: 'empty' } });
    const input = populated();
    const answer = transition(input, { type: 'submit' });
    expect(answer.outcome).toEqual({ kind: 'success', answer: '5', expression: '2 + 3' });
    expect(transition(answer, { type: 'submit' })).toEqual(answer);
    expect(input.outcome.kind).toBe('empty');
  });
  it.each(['first', 'second'] as const)('clears a result when %s is edited', (field) => {
    const answer = transition(populated(), { type: 'submit' });
    const edited = transition(answer, { type: 'edit', field, value: '4' });
    expect(edited.outcome.kind).toBe('empty');
    expect(edited[field]).toBe('4');
    expect(transition(edited, { type: 'submit' }).outcome.kind).toBe('success');
  });
  it('clears result on operation change and rejects unknown operation', () => {
    const answer = transition(populated(), { type: 'submit' });
    expect(transition(answer, { type: 'operation', value: 'subtract' })).toMatchObject({ operation: 'subtract', outcome: { kind: 'empty' } });
    expect(transition(answer, { type: 'operation', value: 'constructor' }).outcome).toEqual({ kind: 'error', errors: {}, message: GENERIC_ERROR });
  });
  it.each([['', ''], ['1', 'bad'], ['bad', '1'], ['abc', '1.2.3']])('preserves invalid fields %j and %j and returns field errors', (first, second) => {
    const value = transition(populated(first, second), { type: 'submit' });
    expect(value).toMatchObject({ first, second, outcome: { kind: 'error' } });
    if (value.outcome.kind === 'error') {
      expect(Boolean(value.outcome.errors.first)).toBe(!validateNumber(first, 'first').ok);
      expect(Boolean(value.outcome.errors.second)).toBe(!validateNumber(second, 'second').ok);
    }
  });
  it('recovers after division by zero', () => {
    const error = transition(populated('10', '0', 'divide'), { type: 'submit' });
    expect(error.outcome).toEqual({ kind: 'error', errors: { second: DIVISION_ERROR }, message: DIVISION_ERROR });
    const edited = transition(error, { type: 'edit', field: 'second', value: '2' });
    expect(edited.outcome.kind).toBe('empty');
    expect(transition(edited, { type: 'submit' }).outcome).toEqual({ kind: 'success', answer: '5', expression: '10 ÷ 2' });
  });
  it.each([initialState(), transition(populated(), { type: 'submit' }), transition(populated(''), { type: 'submit' })])('clears every state', (state) => {
    expect(transition(state, { type: 'clear' })).toEqual(initialState());
  });
});
