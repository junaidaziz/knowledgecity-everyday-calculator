import { calculate, DIVISION_ERROR, isOperation, OPERATION_SYMBOLS, type Operation } from './calculator';
import { formatResult } from './formatting';
import { validateNumber, type FieldName } from './validation';

export const GENERIC_ERROR = 'Unable to calculate. Check your values and try again.';
export type Outcome =
  | { kind: 'empty' }
  | { kind: 'success'; answer: string; expression: string }
  | { kind: 'error'; errors: Partial<Record<FieldName, string>>; message: string };
export interface CalculatorState {
  first: string;
  second: string;
  operation: Operation;
  outcome: Outcome;
}
export type Action =
  | { type: 'edit'; field: FieldName; value: string }
  | { type: 'operation'; value: string }
  | { type: 'submit' }
  | { type: 'clear' };

export function initialState(): CalculatorState {
  return { first: '', second: '', operation: 'add', outcome: { kind: 'empty' } };
}

export function transition(state: CalculatorState, action: Action): CalculatorState {
  switch (action.type) {
    case 'clear': return initialState();
    case 'edit': return { ...state, [action.field]: action.value, outcome: { kind: 'empty' } };
    case 'operation':
      return isOperation(action.value)
        ? { ...state, operation: action.value, outcome: { kind: 'empty' } }
        : { ...state, outcome: { kind: 'error', errors: {}, message: GENERIC_ERROR } };
    case 'submit': return submit(state);
  }
}

function submit(state: CalculatorState): CalculatorState {
  const first = validateNumber(state.first, 'first');
  const second = validateNumber(state.second, 'second');
  if (!first.ok || !second.ok) {
    const errors = {
      ...(!first.ok ? { first: first.message } : {}),
      ...(!second.ok ? { second: second.message } : {}),
    };
    return { ...state, outcome: { kind: 'error', errors, message: Object.values(errors).join(' ') } };
  }
  try {
    const answer = formatResult(calculate(first.value, second.value, state.operation));
    return { ...state, outcome: {
      kind: 'success', answer,
      expression: `${first.value} ${OPERATION_SYMBOLS[state.operation]} ${second.value}`,
    } };
  } catch (error) {
    const divisionError = error instanceof Error && error.message === DIVISION_ERROR;
    const message = divisionError ? DIVISION_ERROR : GENERIC_ERROR;
    return { ...state, outcome: { kind: 'error', errors: divisionError ? { second: message } : {}, message } };
  }
}
