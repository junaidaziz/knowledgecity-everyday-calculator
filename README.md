# Everyday Calculator

A small, private arithmetic calculator for people checking numbers during ordinary work or study. Enter two numbers, choose an operation, and get a readable answer. Invalid input is explained without losing your entries.

I chose a focused arithmetic calculator because its core user need is easy to explain while precision, validation, accessibility, and recovery still require deliberate engineering. This project is a KnowledgeCity Product Engineer take-home assignment.

Source repository: [junaidaziz/knowledgecity-everyday-calculator](https://github.com/junaidaziz/knowledgecity-everyday-calculator).

## Run locally

Prerequisites: **Node.js 22.12+ within 22.x, Node.js 24.x, or Node.js 26+**, and npm. Type checks, build, and unit coverage pass on **22.24.0 and 24.18.0**; the local browser suite was run with Node 24.18.0 and npm 11.16.0 on macOS. The engine range follows Vitest's supported versions and intentionally excludes Node 23/25. `.nvmrc` records Node 24.18.0 if you use nvm. Internet access is needed to install dependencies; no paid account, API key, or cloud service is needed to run the app.

From the folder containing this README:

```sh
npm ci
npm start
```

Open **http://127.0.0.1:5173**. If that port is occupied, use the URL printed in the terminal. Stop the server with **Ctrl+C**. `npm run dev` also starts Vite for development.

To run the production build locally:

```sh
npm run build
npm run preview -- --host 127.0.0.1
```

Open the address printed by the preview server, normally http://127.0.0.1:4173. The application is not deployed to a public live URL.

## Product documents

Read these in order:

1. [App Roles](docs/app-roles.md)
2. [Jobs To Be Done](docs/jobs-to-be-done.md)
3. [User Stories and Acceptance Criteria](docs/user-stories.md)

[Verification results](docs/verification.md) distinguish measured results from checks not performed. [System design](docs/system-design.md) covers security, scalability, and extension points.

## Behavior and assumptions

- Supports addition, subtraction, multiplication, and division of two decimal numbers.
- Accepts negative numbers, an optional leading `+`, surrounding whitespace, `.5`, and `5.`. It rejects internal spaces, commas, exponents, expressions, hexadecimal, non-numbers, and trailing text.
- Each operand allows 12 digits before and 12 digits after the decimal point. Leading zeros count toward that limit. Raw input is limited to 64 characters before trimming.
- Decimal arithmetic uses an isolated decimal.js constructor with 60 significant digits and round-half-up. Inputs are passed as decimal strings, avoiding binary-number conversion.
- Display uses up to 12 significant digits, also round-half-up. Scientific notation is used for nonzero rounded magnitudes below `0.000001` or at least `1000000000000`. A visible note explains rounding. These are everyday calculations, not certified financial/scientific precision.
- `0.1 + 0.2` displays `0.3`; `1 ÷ 3` displays `0.333333333333`; the smallest permitted operands multiplied together display `1e-24`.
- Division by `0`, `-0`, or `0.000` gives a specific error. Errors never intentionally display `NaN` or `Infinity` as results.
- Editing a field or operation clears the previous result and errors. Repeated Calculate recomputes the same two operands. There is no implicit chaining or repeated-equals behavior.
- Clear empties both fields, restores addition, and focuses the first input. Reload also starts fresh.
- English labels and decimal-point input are intentional. There is no locale-specific comma parsing, history, result reuse, persistence, account system, analytics, or backend.
- Calculations stay in browser memory. No calculation requests are sent. Once assets have loaded, calculations work without a network; offline reload/install is not promised.

## Tests

Fast unit tests, coverage, and type checks:

```sh
npm run test:unit
npm run test:coverage
npm run typecheck
```

Install the Chromium test browser once, then run the standard unit + browser suite:

```sh
npx playwright install chromium
npm test
```

On Linux, Playwright may also require OS libraries; `npx playwright install --with-deps chromium` installs them and may need administrative permission. Browser downloads are test tooling, not app runtime requirements.

Optional cross-engine suite:

```sh
npx playwright install firefox webkit
npm run test:e2e
```

All **30 browser tests pass across Chromium, Firefox, and WebKit** (10 per engine). These are Playwright-managed browsers, not separate branded Chrome, Edge, or Safari checks. On macOS WebKit, the keyboard test uses Option+Tab to include buttons, following the platform's default keyboard navigation behavior.

Coverage gates apply to the four pure modules: validation, arithmetic, formatting, and state. DOM wiring is exercised by Playwright rather than included in that unit-coverage percentage. Browser tests generate screenshots in per-test folders under `test-results/`, avoiding cross-engine filename collisions; generated reports are excluded from the source package.

The [GitHub Actions template](.github/ci-template.yml) is configured to run build, coverage, and all three browser engines on Node 22 and 24, using read-only repository permissions and commit-pinned actions. It is not active: GitHub rejected the workflow upload because the current OAuth credential lacks `workflow` scope. To enable it, use GitHub’s web editor or an appropriately authorized credential to place this file at `.github/workflows/ci.yml`. No hosted CI pass is claimed.

## AI use and authorship

- **Tool:** OpenAI Codex, in the provided development workspace.
- **Model:** `gpt-6-astra`, as recorded in the session metadata.
- The applicant supplied the assignment, asked for a comprehensive plan before coding, then authorized implementation. Codex generated the application, tests, documentation, and packaging script.
- **Manual code edits by the applicant:** none recorded during this session. AI-written fixes and shell/file operations are not manual applicant edits.
- The session includes dependency-download recovery, tests, code review, and verification. Do not substitute this description for the transcript.
- **Review tool/model:** Claude Code — `claude-opus-5-5` (Opus 5.5), verified from the separate review session metadata. Claude reviewed the assignment and investigated browser failures. Codex applied the feedback fixes; they are not attributed to Claude.

Public conversation records for both Codex and Claude Code are included, with timestamps and checksums. The Codex record now includes the follow-up coverage, completion, and export questions, plus the feedback work through the manifest cutoff. See [transcript provenance and remaining export requirement](transcripts/README.md): these are public-record extractions, not unchanged native exports. Internal reasoning is excluded.

## Packaging

```sh
npm run package
```

This rebuilds `submission/junaid-aziz-calculator/` with current source, CI configuration, docs, and transcript materials. It excludes installed dependencies, build output, reports, the employer's assignment file, and local development artifacts. A prior source folder is renamed with a timestamp before the fresh folder is created. If distributing a ZIP, create it from this fresh folder rather than reusing an older archive.

See [delivery checklist and email draft](docs/delivery.md). No email has been sent by the assistant.
