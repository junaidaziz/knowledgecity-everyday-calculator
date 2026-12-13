# Verification record

Updated and reverified on 13 December 2026 in the assignment workspace. These are observed results, not a claim that every device or assistive technology has been tested.

## Environment

- macOS; Node.js 22.24.0 and 24.18.0; npm 11.16.0. Node 22 was downloaded from the official release archive and its SHA-256 checked against the official checksum list.
- TypeScript 6.0.3; Vite 8.3.5; Vitest and coverage-v8 5.0.5.
- Playwright 1.65.1; Chromium 159.0.8154.6 (revision 1255), Firefox 159.0 (revision 1572), WebKit 27.2 (revision 2388).
- decimal.js 10.6.0; axe-core Playwright integration 4.14.0.

## Results

| Check | Result | Scope |
| --- | --- | --- |
| TypeScript strict check | PASS | Application source |
| Production build | PASS | Static HTML, CSS, JavaScript bundle |
| Unit tests | PASS — 77 tests | Input grammar, bounds, four operations, rounding, state transitions, defensive and unexpected failures |
| Core coverage | PASS — 100% statements, branches, functions, lines | Four core modules only; DOM entry point excluded and tested through browser journeys |
| Cross-engine acceptance suite | PASS — 30 tests | 10 each in Chromium, Firefox, and WebKit; S-1–S-6, privacy, screenshots and reflow |
| Node 22 compatibility | PASS | Type check, production build, and 77 unit tests with 100% core coverage on 22.24.0 |
| Public repository access | PASS | Unauthenticated HTTPS download of the published README returned HTTP 200 |
| Hosted GitHub Actions | PASS — Node 22 and 24 | Fresh installs, build, 77 unit tests/100% core coverage, and the 30-test browser suite in each matrix job |
| Automated accessibility | PASS — no violations in selected WCAG A/AA rules | Empty, success, error states at 320 CSS pixels; not accessibility certification |
| Dependency audit | PASS — zero known vulnerabilities reported | Runtime and development dependency graph at audit time |
| Visual review | PASS | Inspected desktop 1440 px and mobile 375 px full-page result screenshots |
| Privacy behavior | PASS | No requests triggered by calculation; localStorage/sessionStorage/cookies remain empty |
| Clean-copy rehearsal | PASS | Packaged source copied to a fresh temporary folder; Node 24 `npm ci` from the local npm cache, production build, 74 unit tests, and 9 Chromium tests passed |

## Traceability

| Story | Evidence |
| --- | --- |
| S-1 | Arithmetic table tests; all-operation browser journey; repeated-submit check |
| S-2 | Full-string grammar tests; empty/malformed/hostile input journey; error association and focus checks |
| S-3 | Signed-zero divisor tests; browser error/recovery journey; simulated unexpected library-error tests |
| S-4 | Operand boundary and formatting tie tests; very small/large result browser cases; precision notice |
| S-5 | Pure state tests; edit/operation/Clear/reload browser journey |
| S-6 | Keyboard traversal/Enter/Space journey; live-region text and semantics; axe scans and layout assertions |
| S-7 | Not implemented; no history UI or storage |

## Design checks and actual corrections

The app separates raw strings, validated decimal operands, internal results, and displayed output. Code inspection confirmed no binary-number conversion in arithmetic, executable-expression parsing, user-controlled HTML injection, or persistent calculation data. Arithmetic configuration is isolated instead of mutating the shared decimal.js constructor.

During implementation, initial npm network access failed. Installation recovered from cached packages and then a direct permitted npm install. A transitive Playwright-core range initially selected a different uncached release; an explicit override aligns it with Playwright 1.65.1. An initial sandboxed browser test could not bind its server port; the permitted standard `npm test` invocation successfully ran the tests. These were environment/tooling problems, not hidden application test passes.

An early visual-test draft applied a text-size style without asserting it. That ineffective step was removed. The final test makes an actual viewport-overflow assertion; native zoom remains unverified. The clean-copy shell initially selected a different installed Node version; the rehearsal was rerun using the documented Node 24 runtime. No application defect was discovered in the first numeric test run, and no artificial bug was introduced to create a correction narrative.

## Limits of verification

- Actual VoiceOver/NVDA speech output was not manually tested; programmatic labels, errors, live regions, and keyboard interactions were checked.
- Native 200% browser zoom and physical mobile-keyboard behavior were not tested. Viewport reflow at 320 and 640 CSS pixels was tested.
- Chromium, Firefox, and WebKit were tested through Playwright. Branded Chrome, Edge, and Safari were not separately tested, and a shared rendering engine is not treated as proof that they were.
- The source repository is public at https://github.com/junaidaziz/knowledgecity-everyday-calculator. This is a source-code link, not a deployed live app; app hosting headers and uptime are not verified.
- No sustained load benchmark or measured calculation-latency percentile is claimed. Bounded browser-local arithmetic and small static assets are architectural choices, not capacity measurements.
- Both public session records are included. Native exports or reviewer acceptance of these extractions remain pending; see [transcript provenance](../transcripts/README.md).

## Reproduce

Follow the root README. Run `npm run test:unit`, `npm run test:coverage`, `npm run build`, and, after `npx playwright install chromium`, `npm test`. `npm audit` checks currently reported dependency advisories. Browser tests use port 4173 and start their own local server if one is not already available.

## Feedback fixes — 13 December

- Replaced the shared browser input helper's label lookups with stable ID locators to avoid the reproduced Firefox/axe interaction. Accessible names still have independent assertions; the accessibility scans remain enabled in all engines.
- Used Option+Tab for full keyboard navigation on macOS WebKit; standard Tab remains the test key on other platforms. No application focus behavior was changed to accommodate the test.
- Added concrete checks for both fields invalid simultaneously, 64/65 raw-character boundaries, accepted 12+12-digit operands, and a large negative result.
- Made screenshot outputs unique per test/project to prevent parallel engines overwriting each other's screenshots.
- Expanded the Node engine range to match the installed Vitest dependency. Node 25 remains excluded because the dependency excludes it.
- Clarified J-3 and the reason for one role; made acceptance criteria self-contained.
- Added and enabled a read-only, commit-pinned GitHub Actions matrix for Node 22/24 and all three browser engines. The CLI credential could not upload workflows; the already-connected GitHub integration successfully created `.github/workflows/ci.yml` without any account-permission change. Hosted execution is checked separately from local passes.
- Refreshed Codex public records to include the previously omitted follow-up questions, and added Claude Code review records and model attribution. Raw internal reasoning records are excluded; an unchanged native export is not claimed.

## Hosted CI evidence

[Calculator checks — successful run](https://github.com/junaidaziz/knowledgecity-everyday-calculator/actions/runs/49076293368) completed on 13 December 2026 for commit `7fe67a3564a6b850cadf8e2f82cf3c5973d0cdad`. Both `verify (22)` and `verify (24)` succeeded on Ubuntu. The later delivery-document update does not change the tested application, test suite, dependencies, or workflow.
