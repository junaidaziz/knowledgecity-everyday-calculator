import './styles.css';
import { initialState, transition, type Action } from './state';
import type { FieldName } from './validation';

const form = document.querySelector<HTMLFormElement>('#calculator-form')!;
const inputs = {
  first: document.querySelector<HTMLInputElement>('#first')!,
  second: document.querySelector<HTMLInputElement>('#second')!,
};
const operation = document.querySelector<HTMLSelectElement>('#operation')!;
const result = document.querySelector<HTMLOutputElement>('#result')!;
const expression = document.querySelector<HTMLElement>('#expression')!;
const announcement = document.querySelector<HTMLElement>('#announcement')!;
const errorAnnouncement = document.querySelector<HTMLElement>('#error-announcement')!;
const errorCopy = document.querySelector<HTMLElement>('#error-result .empty-copy')!;
let state = initialState();

function dispatch(action: Action): void {
  state = transition(state, action);
  const outcome = state.outcome;
  for (const field of ['first', 'second'] as const) {
    // Avoid replacing a focused input's value/caret during ordinary editing.
    if (inputs[field].value !== state[field]) inputs[field].value = state[field];
    const message = outcome.kind === 'error' ? outcome.errors[field] : undefined;
    const error = document.querySelector<HTMLElement>(`#${field}-error`)!;
    error.textContent = message ?? '';
    error.hidden = !message;
    inputs[field].setAttribute('aria-invalid', String(Boolean(message)));
  }
  operation.value = state.operation;
  for (const kind of ['empty', 'success', 'error']) {
    document.querySelector<HTMLElement>(`#${kind}-result`)!.hidden = outcome.kind !== kind;
  }
  result.value = outcome.kind === 'success' ? outcome.answer : '';
  expression.textContent = outcome.kind === 'success' ? outcome.expression : '';
  announcement.textContent = outcome.kind === 'success' ? `${outcome.expression} equals ${outcome.answer}.` : '';
  errorAnnouncement.textContent = outcome.kind === 'error' ? outcome.message : '';
  if (outcome.kind === 'error') {
    errorCopy.textContent = Object.keys(outcome.errors).length
      ? 'Correct the highlighted field and try again. Your entries are right where you left them.'
      : outcome.message;
    const field = (['first', 'second'] as FieldName[]).find((name) => outcome.errors[name]);
    if (field) inputs[field].focus();
  }
  if (action.type === 'clear') {
    announcement.textContent = 'Calculation cleared.';
    inputs.first.focus();
  }
}

for (const field of ['first', 'second'] as const) {
  inputs[field].addEventListener('input', () => dispatch({ type: 'edit', field, value: inputs[field].value }));
}
operation.addEventListener('change', () => dispatch({ type: 'operation', value: operation.value }));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  dispatch({ type: 'submit' });
});
document.querySelector('#clear')!.addEventListener('click', () => dispatch({ type: 'clear' }));
