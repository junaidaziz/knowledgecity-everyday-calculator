# System design

## Boundaries

Everyday is a static TypeScript/Vite application. HTML and CSS define one accessible form and a result panel. The browser handles validation, decimal arithmetic, result formatting, and interaction state. A local server or optional static host only delivers assets. There is no application API, database, authentication system, or persisted calculation data.

```text
Input events → state transition → validation → decimal arithmetic → formatting
                    ↓                                   ↓
                 DOM rendering ← outcome (empty, success, error)
```

- `validation.ts`: full-string grammar and explicit bounds; raw strings stay strings until validation succeeds.
- `calculator.ts`: exhaustive operation dispatch, isolated 60-digit decimal configuration, division-by-zero and finite-result checks.
- `formatting.ts`: independent 12-significant-digit display policy and notation thresholds.
- `state.ts`: immutable state transitions; a discriminated outcome prevents contradictory answer/error states.
- `main.ts`: DOM events, safe text rendering, focus, field error associations, and live-region content.

No user input is interpreted as JavaScript. No parser accepts an arbitrary expression. Results are display-only; edits operate on the original operands.

## Security and privacy

Input length and digit limits bound parsing and computation. Values are rendered using text properties, not user-controlled HTML. No `eval`, `Function`, credentials, runtime CDN scripts, analytics, remote fonts, storage writes, or calculation requests are used. The production runtime has one dependency, decimal.js; a lockfile fixes the complete dependency graph.

Tests reject malformed strings, script-like input, unknown operations, and non-finite values. Browser tests check that calculations produce no network requests or local/session storage or cookie data. The dependency audit at verification time reported no known vulnerabilities; this does not guarantee the absence of undiscovered issues.

If deployed, configure HTTPS, a restrictive Content Security Policy, anti-framing headers, content-type protection, and a referrer policy at the selected host. No public deployment or verified hosting-header configuration is claimed in this submission. Server authentication, CSRF, database injection, and API rate limiting are outside the current architecture; add them when introducing relevant services.

## Scalability and reliability

Each client performs its own bounded calculation, so concurrent users do not create centralized compute or database contention. Static assets can be delivered through a CDN. Use hashed immutable assets and revalidated entry HTML, with atomic deployments and a prior version for rollback. No throughput claim is made without a hosting measurement.

The production JavaScript build is approximately 14.81 KB gzip in this environment. Calculation data is transient and requires no backup or migration. After assets load, arithmetic has no network dependency; offline reload is not implemented.

Validation failures preserve operands. Edits invalidate prior results immediately. Unexpected engine failures become an explicit error with no stale answer. Clear remains available in every state.

## Extensibility

Additional operations belong in the typed operation dispatch, selector, and matching tests. Expression mode would need a real bounded parser, not `eval`. History would need a separate storage adapter, retention/clearing policy, and storage-failure behavior. Localization needs an explicit decimal/grouping grammar. Result reuse needs a decision about displayed versus internal precision. Accounts or sync would justify a new service boundary and a fresh security review.

The code does not implement speculative extension frameworks. Product stories and acceptance criteria should precede each extension.

## Tradeoffs

A two-input form is easier to validate and explain than a keypad with implicit operator chaining. A native selector and buttons keep keyboard behavior predictable. Vanilla TypeScript keeps the architecture small for this one-screen app. decimal.js avoids common binary floating-point artifacts but finite precision and display rounding remain explicit.

The planning document proposed actual screen-reader and native 200% zoom checks. Those were not available in the automated environment; delivered accessibility criteria cover verified semantics, keyboard behavior, and viewport reflow, with the remaining manual checks disclosed in the verification record.
