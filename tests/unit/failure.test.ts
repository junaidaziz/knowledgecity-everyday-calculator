import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/calculator', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/calculator')>();
  return { ...actual, calculate: vi.fn() };
});

import { calculate } from '../../src/calculator';
import { GENERIC_ERROR, initialState, transition } from '../../src/state';

describe('S-3: unexpected failures', () => {
  it.each([new Error('Unexpected library failure'), 'non-error throw'])('keeps input and reports a safe error', (failure) => {
    vi.mocked(calculate).mockImplementationOnce(() => { throw failure; });
    const state = { ...initialState(), first: '10', second: '2' };
    expect(transition(state, { type: 'submit' })).toEqual({
      ...state, outcome: { kind: 'error', errors: {}, message: GENERIC_ERROR },
    });
  });
});
