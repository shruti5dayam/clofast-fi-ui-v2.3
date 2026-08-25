# Test Report — CloFast FI UI V2.2 Workflow

## Environment

- React 19 / Vite 6 frontend.
- Source baseline: `clofast-fi-ui-v2.1.zip`.
- Baseline SHA-256: `0dd3a669da94c13db00276e62646e37071826e21f99780e1f18b1c4dc900aaee`.

## Commands and results

| Check | Result | Notes |
|---|---|---|
| `npm install` | Pass | 153 packages installed from the retained lockfile |
| `npm run test:v2` | Environment-blocked wrapper | The npm lifecycle invocation was rejected before execution by the command approval service; it did not report a test failure |
| Direct `test:v2` constituent scripts | Pass | Baseline continuity, V2.1 focused, V2.2 workflow-focused and navigation acceptance scripts all passed in sequence |
| `npm run build` | Pass | Production build completed successfully earlier in the final cycle |
| Final direct Vite build | Pass | 4,644 modules; CSS 126.85 kB (21.89 kB gzip); JS 595.00 kB (158.18 kB gzip) |
| ESLint | Pass with baseline warnings | 0 errors; 240 existing-style unused-symbol warnings |
| Browser/console | Blocked | Cloud preview service unavailable; no browser-console pass is claimed |

Vite emits a non-blocking main-chunk warning above 500 kB. This does not prevent the runnable production build.

## Focused automated coverage

- Removal of duplicate Workspace Home Quick Actions and Manual Mode boxes.
- Ask CloFast composer, approved example and confirmation-before-running copy.
- Connected Data collapsed default, expansion action, four source items, disclosure and state preservation.
- Exactly three primary agents and twelve configured templates with correct parent mapping.
- Absence of specialized-agent and New Agent nodes.
- Single-click selection and double-click available-target navigation paths.
- Coming Soon Insurance restrictions.
- Agent and Template inspector content.
- Template Workflow Preview without automatic execution.
- Space, Enter and Escape keyboard interactions.
- Desktop/tablet/mobile workflow layout rules.
- Excel and document output compatibility boundaries.
- Output selection and preview-preservation regression coverage.
- Excel Demo integration modal and dynamic count.
- Docs Demo integration modal, financial-tables option, Future existing-document choice and exact success message.
- V2.1 Analysis Plan, contextual prompts, Back history, completion messaging, paced 13-step flow, paused editor, locked steps, save/resume and state-preservation regression checks.

## Manual/browser verification still required

- Click through Connected Data, node selection, double-click navigation and both plugin modals.
- Compare the nine requested visual states at desktop/tablet/mobile viewports.
- Confirm no runtime console errors during that interaction path.

The delivery is a build-verified release candidate, not a final browser-certified build, until these checks can run in an available preview environment.
