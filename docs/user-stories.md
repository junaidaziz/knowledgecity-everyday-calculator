# User Stories and Acceptance Criteria


The stories below describe the delivered application. Each names its role and job. Verification is recorded in [verification.md](verification.md).

### S-1 — Perform arithmetic

**Serves:** J-1 · **Role:** R-1 · **Status:** Implemented

“As an Everyday Calculator User, I want to calculate with two numbers and a chosen operation, so that I can check arithmetic during my task.”

- Given valid operands, when I calculate `2 + 3`, `9 - 12`, `-4 × 2.5`, and `7 ÷ 2`, then I see `5`, `-3`, `-10`, and `3.5`, respectively.
- Given `0` and `5`, when I multiply, then I see `0`.
- Given `0.1` and `0.2`, when I add, then I see `0.3` without a binary floating-point artifact.
- Given a successful result, when I calculate again without edits, then the answer remains unchanged.

### S-2 — Understand invalid entries

**Serves:** J-2 · **Role:** R-1 · **Status:** Implemented

“As an Everyday Calculator User, I want clear feedback about invalid numbers, so that I can correct my input.”

- Given an empty first input, when I submit, then I see “Enter the first number,” focus moves to that input, and no result appears. The second field receives equivalent field-specific treatment.
- Given `abc`, `1.2.3`, `12abc`, `1,000`, `1e3`, or `-` in either field, when I submit, then I see “Enter a valid decimal number” associated with that field and no result.
- Given `  -12.5  ` and `2`, when I multiply, then surrounding spaces are accepted and I see `-25`.
- Given `.5` and `5.`, when I add, then I see `5.5`.
- Given a previous answer, when I change a field to an invalid value, then the previous answer disappears immediately; submitting shows the error without an answer.
- Given `abc` in the first field and `1.2.3` in the second, when I submit, then both fields show “Enter a valid decimal number.”, both entries remain unchanged, focus moves to the first field, and no result appears.

### S-3 — Recover from undefined arithmetic

**Serves:** J-2 · **Role:** R-1 · **Status:** Implemented

“As an Everyday Calculator User, I want undefined arithmetic explained, so that I can fix the calculation.”

- Given division with a second operand of `0`, `-0`, or `0.000`, when I submit, then I see the division-by-zero message, no result, and no crash.
- Given `0 ÷ 0`, when I submit, then I receive the same clear error rather than `NaN`.
- Given a division-by-zero error for `10 ÷ 0`, when I change the second operand to `2` and calculate, then I see `5` with no remaining error.
- Given an unexpected calculation failure, when it is handled, then no stale answer is displayed, entered values are preserved, and I see “Unable to calculate. Check your values and try again.”

### S-4 — Understand limits and rounded output

**Serves:** J-1, J-2 · **Role:** R-1 · **Status:** Implemented

“As an Everyday Calculator User, I want number limits and rounding to be visible, so that I can interpret the answer correctly.”

- Given `999999999999` and `1`, when I add, then I see `1e+12` without overflow or layout breakage.
- Given a field with 13 integer digits or 13 fractional digits, when I submit, then I see “Use at most 12 digits before and 12 after the decimal point” and no result.
- Given two operands of `0.000000000001`, when I multiply, then I see `1e-24`, not zero.
- Given `1 ÷ 3` or `2 ÷ 3`, when I calculate, then I see `0.333333333333` or `0.666666666667`, respectively, and the visible precision explanation.
- Given `999999999999.999999999999` and `0`, when I add, then the 12 integer and 12 fractional digits are accepted and I see the rounded result `1e+12` with no validation error. Inputs `1000000000000` and `0.0000000000001` exceed the respective limits and show the digit-limit error.
- Given `-999999999999` and `1`, when I subtract, then I see `-1e+12`.
- Given 63 spaces followed by `1` (64 raw characters) and a second operand of `2`, when I add, then I see `3` after surrounding whitespace is trimmed.
- Given a field already containing 64 characters, when I type another character, then the field remains unchanged. Given a programmatic input update containing 64 spaces followed by `1` (65 characters), when I submit, then that field shows “Use at most 64 characters.” and no result appears.

### S-5 — Continue or start over

**Serves:** J-3 · **Role:** R-1 · **Status:** Implemented

“As an Everyday Calculator User, I want to edit or clear a calculation, so that I can move to my next task without confusing old and new results.”

- Given `2 + 3 = 5`, when I change the second operand to `4`, then the old result disappears; calculating shows `6`.
- Given a result, when I change the operation, then the old result disappears until I calculate again.
- Given a result or an error, when I select Clear, then the initial state is restored and the first field receives focus.
- Given a populated calculation, when I reload, then I see the initial empty state.

### S-6 — Use the calculator across interaction needs

**Serves:** J-1, J-2 · **Role:** R-1 · **Status:** Implemented

“As an Everyday Calculator User, I want readable controls that work with keyboard and assistive technology, so that I can complete and correct calculations using my available device.”

- Given keyboard-only use, when I navigate using Tab (Option+Tab for full control navigation with macOS Safari/WebKit defaults), then every control is reachable in logical order with a visible focus indicator; Enter in a number field submits the calculation.
- Given a result or submission error, when it is rendered, then a persistent live region exposes its text programmatically; each input has a programmatic label and associated error text. Actual speech output with a screen reader has not been manually verified.
- Given a 320-pixel-wide viewport or a 640-pixel desktop reflow viewport, when I use the form, then controls and results remain readable and usable without horizontal page scrolling. Native browser 200% zoom is a separate manual check not performed here.
- Given an error, when I view it without color cues, then its text and association still identify the problem.


### S-7 — Review earlier calculations

**Serves:** J-3 · **Role:** R-1 · **Status:** Not implemented

“As an Everyday Calculator User, I want to review earlier calculations, so that I can compare outcomes between tasks.”

- Given multiple completed calculations, when I open history, then I can see their operands, operations, and results in order.
- Given saved history, when I clear history, then all entries are removed.

History is a possible future feature. The current application stores no calculation history.
