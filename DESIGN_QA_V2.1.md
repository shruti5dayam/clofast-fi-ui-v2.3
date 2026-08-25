# Design QA — CloFast FI UI V2.1

## Direct assessment

V2.1 preserves the approved NotebookLM-style workspace and improves control, trust and progressive disclosure. The primary decision remains the natural-language request; configuration is revealed in the Analysis Plan, execution in Agent Flow, review in Exceptions/evidence, and delivery in Outputs.

## Keep / Change / Remove / Add

### Keep

- Persistent assistant dock and workspace context.
- Sources, Templates, Modules and Outputs as separate tools.
- Center-screen Back action distinct from persistent navigation.
- Existing finance modules, mock data, statuses, filenames, version history and evidence patterns.

### Change

- Template selection now separates Preview workflow from Use template.
- Suggested Prompts prefill rather than auto-run.
- Agent Hub now communicates platform peers and specialized capabilities without implying a compulsory sequence.
- Agent Flow reveals one step at a readable pace and exposes editing only while paused.
- Output selection uses checkboxes because the task supports multiple files.

### Remove

- No existing capability was removed.
- No decorative agent arrows or thick annotated borders were added.
- No real-integration claim was introduced for Excel, connectors or orchestration.

### Add

- Explicit plan assumptions, missing sources and human-review points.
- Evidence-led financial explanation anatomy and provenance badges.
- State-aware Quick Actions.
- Parent-to-specialist agent connections and optional hand-off descriptions.
- Dependency-aware paused flow editor.
- Multi-output Excel demo boundary.

## Navigation and state QA

- `Back to Workspace` remains visible for Overview, Workbook, P&L, Proposed Trial Balance, Analytics, Exceptions, Audit Trail, Workflow Roadmap and Output Preview; existing Cash Flow and Forecast screens also retain the consistent pattern.
- Output Preview restores the previous center screen and reopens the Outputs drawer.
- Workflow preview restores the prior workspace surface and panel context.
- Agent, specialist, sources, filters, templates, plan, assistant conversation, flow edits, output selection and center history remain in the shared workspace state.

## Accessibility QA

- Multi-selection uses labelled checkboxes; existing-workbook Future choice is disabled.
- Coming Soon agent controls use native `disabled` and `aria-disabled`.
- Flow order controls and output preview/download controls have accessible names.
- Modal structure uses dialog semantics; Escape and Cancel are supported, with an unsaved-change interception in the flow editor.
- New controls use existing visible focus rules and minimum button sizing; semantic colors are paired with labels.
- Responsive rules reduce Agent Hub from 4 → 2 → 1 columns and collapse dense plan/explanation/editor grids.

## Financial trust QA

- Profit, bank movement and available cash are explicitly described as separate concepts.
- Deterministic calculations, AI explanations, synthetic/mock data and user approval use distinct badges.
- Explanations include what changed, impact, reason, evidence, recommended action and confidence/limitation.
- Required deterministic steps cannot be disabled or reordered in the paused editor.

## Visual verification limitation

The production build and source/state tests passed, but the interactive browser-preview environment was unavailable during this delivery. Therefore the requested new-state after screenshots and browser-console pass could not be honestly captured or certified. Three approved baseline reference screenshots are included under `screenshots/before/`; `screenshots/SCREENSHOT_STATUS.md` lists the exact after-state capture checklist. This delivery should be treated as build-verified and interaction-test-verified, with final visual sign-off still required in a working browser.
