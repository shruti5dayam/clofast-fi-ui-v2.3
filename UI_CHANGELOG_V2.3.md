# CloFast Financial Intelligence UI V2.3

Release theme: **Trust, Consistency and Review Flow**.

## What changed

### Screen-space refinement pass

- Made Agent Hub `Recent work` an accessible disclosure, collapsed by default, with its session state preserved during normal navigation.
- Removed the empty Workflow Properties column. The canvas now owns the full shell width until an agent or template is selected.
- Split Agent Hub node selection from inspector visibility, so closing the inspector releases its width without discarding the selected path.
- Added a separate `Hide details` / `Show details` control. The compact header retains the selected name and availability while preserving the mounted accordion state.
- Restored the V2.2-style seven-line core Profit & Loss statement as the first financial view and retained V2.3 Period Comparison & Evidence beneath it.
- Bound both P&L sections to the same resolved current-period object; comparison rows no longer own a second copy of current-period values.
- Removed hard-coded P&L explanation scope and made metric explanations and assistant prompts include entity, period and run ID.
- Rebuilt the Analysis Plan impact column into distinct Required sources, Missing or mocked sources, Source/output limitations, Planned outputs and Human-review sections.
- Strengthened the running/paused reducer guard so Analysis Plan editing cannot be enabled or mutated while execution is locked.
- Made Recent Work history entry navigation switch the corresponding historical run before entering its agent workspace.
- Added responsive rules for compact disclosures, full-width Hub canvas, mobile Workflow Properties sheet, isolated comparison-table scrolling and stacked plan source cards.

- Added a shared `runScope` model for run ID, agent, template, entity/store, reporting and comparison periods, source versions, workflow state, output version and approval state.
- Bound a confirmed June plan to June 2026 / Store 14 fixtures across the P&L, workbook, trial balance, analytics, cash flow, forecast, exceptions, evidence, outputs and assistant context.
- Added the pre-plan notice: “This request will create a new June 2026 review for Store 14.”
- Added Analysis Plan readiness, source drill-in, freshness context, missing-source impact and review-point counts.
- Locked Run and Edit Plan controls while running or paused.
- Added versioned `Run again` confirmation and `Create revised plan` behavior with simulated audit events.
- Refined Agent Hub fit/zoom persistence, compact empty inspector and accordion inspector sections.
- Added comparative P&L periods, deterministic variance amount/percentage, finance-aware assessment, expandable drivers and evidence-aware `Explain this` actions.
- Added source freshness, version, approval and live/mock/available classifications.
- Added evidence and output lineage using the confirmed Run ID and source versions.
- Added prioritized exception search, sorting, progress, next/previous review, compatible multi-selection, batch confirmation, undo and audit events.
- Added a test-only Failed Agent Flow fixture with retry, source inspection, return-to-plan and assistant explanation paths.
- Added live status announcements, stronger focus styles and reduced-motion support.
- Preserved V2.2 Excel and Docs demonstrations, output selection, Agent Flow editing, templates, navigation and persistent assistant.

## Behavior classification

| Classification | V2.3 behavior |
|---|---|
| Functional frontend behavior | Shared session scope, plan locking, comparison selector, variance calculations, evidence links, exception search/sort/navigation, compatible selection, confirmation, undo, Hub zoom and state preservation. |
| Simulated frontend behavior | Timed Agent Flow, paused-flow editing, rerun versioning, batch review decisions, failed-step retry, Excel preparation and Docs preparation. |
| Mock connector | QuickBooks Synthetic Connector, mocked POS and bank-feed states identified by amber labels and disclosures. |
| Future production work | Backend run/version service, durable audit storage, live connector freshness, production orchestration, calibrated comparison data and real Excel/Docs transfers. |

## Compatibility

V2.3 remains a React/Vite frontend. No backend finance logic, full-stack ZIP, real external connector or production integration was added.
