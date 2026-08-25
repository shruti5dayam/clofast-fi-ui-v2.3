# Design QA — V2.3

## Reviewed in source and production build

- Recent Work is collapsed by default and expands in document flow; the disclosure row retains a readable title, count, helper, chevron and keyboard-visible focus state.
- Agent Hub does not render an inspector element when the inspector is closed. The workflow shell is one column at rest, adds a contextual inspector column on selection and uses a narrower column when details are hidden.
- Closing Workflow Properties preserves selected-path highlighting; Hide/Show details keeps the accordion DOM mounted so internal open states survive the compact view.
- At 900px and below, the Hub canvas becomes a non-scaled stacked map and the selected inspector becomes a sticky full-width bottom surface instead of covering nodes.
- The core Profit & Loss statement precedes Period Comparison & Evidence and contains only the seven approved finance rows.
- The comparison table is constrained to its own horizontal scroller; the result view itself remains `min-width: 0`.
- Analysis Plan uses two bounded columns on desktop and one column below 900px. Required-source copy, status icons, simulated chips, limitations, outputs and review points occupy separate wrapping containers.
- Plan action buttons use an explicit action group; Edit Plan retains the standard button hit target and remains disabled while running or paused.
- Ask CloFast remains the primary Workspace Home surface; no new Home dashboard or duplicate navigation card was added.
- Connected Data remains collapsed by default and expands in document flow without overlaying the assistant.
- Plan readiness is a compact strip inside the existing plan rather than a new large card.
- Comparative financial content uses a controlled table scroller and preserves financial semantics for income and expense rows.
- Exception review retains the approved table and inspector while adding compact review controls.
- Agent Hub still uses CloFast → main agent → template hierarchy; no specialist agents or builder controls were added.
- Inspector actions remain in the sticky footer and internal content is grouped with native keyboard-accessible accordions.
- Focus styling is a visible 2px purple treatment; motion is minimized when the operating system requests reduced motion.
- Desktop, tablet and mobile CSS rules avoid page-level overflow and stack dense review controls.

## Visual verification status

The production build and responsive source rules were verified, and the supplied V2.2 baseline captures were inspected. New rendered after-captures and application-console inspection are not marked as complete: the installed in-app browser-control runtime failed during initialization because this session rejected its `node:process` import before a local tab could be created. No screenshots were fabricated or substituted.

The Vite server reached its ready state at `http://127.0.0.1:5173/`; the blocker is the browser-control connection, not a Vite compile failure. To finish rendered QA locally:

1. `cd frontend && npm install && npm run dev`
2. Capture the requested states at 1440×900, 1280×800, 1024×768 and 390×844.
3. Check the browser console for errors originating from the CloFast application.
4. Save approved captures under `screenshots/after/`.

Required states remain: Recent Work collapsed/expanded; Hub full canvas, expanded inspector, compact inspector and closed inspector; core P&L, comparison, expanded driver and June scope; Analysis Plan source, missing/mock, outputs and Edit Plan states; laptop, tablet and mobile layouts.

## Known non-blocking note

Vite reports a bundle-size advisory for the main JavaScript chunk. This is not a build failure; code-splitting can be considered in a later performance release.
