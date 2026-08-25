# Test Report — V2.3

Date: 2026-08-24

## Commands

From `frontend/`:

```bash
npm install
npm run test:v2
npm run test:navigation
node scripts/check-v23-trust-review.mjs
npm run build
npm run lint
```

## Results

| Check | Result |
|---|---|
| Dependency install | Pass — lockfile current; install completed with no changes required. |
| V2.1 baseline-continuity checks | Pass |
| V2.1 focused interaction checks | Pass |
| V2.2 workflow checks | Pass |
| Workspace navigation checks | Pass |
| V2.3 trust/scope/review checks | Pass |
| Production build | Pass — 4,645 modules transformed. |
| Clean ZIP extraction, dependency install, V2/V2.3 tests and build | Pass — 152 packages installed in the clean extraction. |
| ESLint | Pass with 0 errors; baseline JSX-unused warnings remain. |
| Rendered browser / console QA | Blocked by browser-control runtime initialization; not marked pass. |

## V2.3 focused coverage

- Recent Work default, expand/collapse reducer state and navigation preservation
- Recent Work historical-run scope switching
- inspector absent-at-rest state, selection opening, automatic fit, close/refit, independent details disclosure, selected-node preservation and manual-zoom preservation
- core P&L ordering, required seven rows, shared current-period values and isolated comparison scroller
- June/Store 14/run-ID propagation into headings, comparison explanation and assistant prefill context
- Analysis Plan source structure, missing/mock status separation, limitations/output ordering and Edit Plan action grouping
- reducer-level enforcement of running/paused Analysis Plan locks
- June/Store 14 scope creation and scoped exception fixtures
- absence of DD13 and non-June dates in the confirmed June exception set
- run guard, pause/resume, rerun version and revised-plan behavior
- comparison variance and income/expense assessment semantics
- Connected Data metadata completeness
- plan readiness, rerun and locked-control UI
- comparative P&L and evidence context
- exception prioritization, compatible batch confirmation and undo reducer paths
- failed-state recovery and live-status markup
- Agent Hub fit/zoom state
- output lineage and reduced-motion styles

## Browser verification

Attempted against the ready local Vite server. The installed browser-control runtime failed before tab creation because its `node:process` import was rejected by the session sandbox. Application-console and rendered breakpoint checks therefore remain unverified and are not represented as passing. The local verification checklist is in `DESIGN_QA_V2.3.md`.
