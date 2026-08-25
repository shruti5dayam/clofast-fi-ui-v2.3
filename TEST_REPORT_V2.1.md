# Test Report — CloFast FI UI V2.1

## Environment

- React 19 / Vite 6 frontend
- Node/npm dependencies installed from the retained lockfile
- Source baseline: `clofast-fi-ui-2.0(3).zip`

## Commands and results

| Check | Result | Notes |
|---|---|---|
| `npm install` | Pass | 153 packages installed; lockfile updated for package metadata |
| `npm run test:v2` | Pass | Baseline continuity, V2.1 focused checks and navigation acceptance all passed |
| `npm run build` | Pass | 4,641 modules transformed; production bundle generated |
| Final focused script recheck | Pass | V2.1 flow/edit/output assertions passed after the final state-handling adjustment |
| Final navigation script recheck | Pass | Back history and state preservation assertions passed |
| Final direct Vite build | Pass | CSS 108.11 kB (18.55 kB gzip); JS 568.24 kB (153.03 kB gzip) |

The build emits Vite's non-blocking chunk-size warning because the main JavaScript bundle is above 500 kB. This existed as a scale consideration in the baseline and does not prevent the runnable build.

## Focused automated coverage

- Editable Analysis Plan and confirmation gate.
- Contextual prompt generation and non-running composer prefill.
- Eight template categories and template-to-plan behavior.
- Back history and restoration from module, template roadmap and output preview.
- Exception-aware completion messaging.
- Four/two/one-column Agent Hub CSS and disabled Coming Soon controls.
- 13-step paced flow, pause/edit/save/resume state and simulated audit event.
- Locked completed/required-step rules present in the editor.
- Output multi-selection, select-all, clear and count state.
- Excel disabled/enabled modal state and demo completion message.
- Workspace state preservation through reducer transitions.

## Browser/visual status

The browser-preview service was unavailable, so live clicking, final responsive screenshots and browser-console inspection were not run. No source defect was reported by the production build or focused checks. Final visual acceptance remains open and is documented in `screenshots/SCREENSHOT_STATUS.md`.
