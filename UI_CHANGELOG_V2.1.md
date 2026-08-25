# UI Changelog — CloFast FI UI V2.1

## Baseline

- Source: `clofast-fi-ui-2.0(3).zip`
- Delivery: `clofast-fi-ui-v2.1.zip`
- Baseline archive unchanged.
- No backend finance-calculation logic was changed or included as new implementation work.

## V2.1 changes

### Workspace Home and Analysis Plan

- Preserved the natural-language, chat-first Workspace Home and required confirmation before any run.
- Added editable entity, period, intent, found sources, missing/mocked sources, workflow, outputs, assumptions, duration and human-review points.
- `Run analysis` is disabled while plan editing is active; `Save plan` returns the plan to confirmed review state.
- Suggested Prompts now adapt to module, workflow status, sources, exceptions, entity, period and template context. Selecting a suggestion prefills the persistent assistant and does not run.

### Templates

- Added eight finance categories: P&L, Proposed Trial Balance, Cash Flow, Financial Review, Store Comparison, Exception Review, Forecast and Risk, Audit and Evidence.
- Each template exposes business purpose, required sources, expected outputs, availability, Preview workflow and Use template.
- `Use template` updates the Analysis Plan without clearing the current workspace context; `Preview workflow` opens the roadmap with correct Back history.

### Contextual actions and explanations

- Added state-aware Quick Actions for Workspace Home, completed reviews, Overview, P&L and Exceptions.
- Added structured explanations covering change, impact, likely reason, evidence, action and confidence/limitations.
- Added semantic labels for deterministic result, AI-assisted explanation, mocked/synthetic data and user approval.
- `Explain this` prefills the persistent assistant with metric and evidence context.

### Agent Hub

- Rearranged four peer agent columns with vertical parent-to-specialist connections.
- Added Financial Intelligence → Bank-to-P&L and Reconciliation → Exception Investigation as available capabilities.
- Added disabled Insurance → Claims Review and New Agent → Custom Workflow Agent Coming Soon states.
- Retained Financial Intelligence connector states: File Upload Connected, Bank Feed Mocked, POS Mocked, Accounting / ERP Future and Reconciliation Agent Connected.
- Added responsive four-column, two-column and stacked layouts without requiring horizontal page scrolling.

### Agent Flow

- Retained all 13 steps and method labels.
- Increased presentation pacing to a configurable 1,500 ms per visible step.
- Added Running, Paused, Complete, Pending, Failed, Needs Review and Disabled presentation states.
- Flow editing appears only when paused. Completed steps are locked; current and eligible future steps may be edited.
- Required finance steps cannot be disabled or reordered; optional future steps can be enabled/disabled and reordered within dependency constraints.
- Added Cancel, Reset changes, Save changes, change summary, unsaved-change warning, Edited badges, session preservation and simulated Audit Trail entry.
- Flow timing and editing are explicitly labelled frontend simulations, not backend streaming or production orchestration.

### Outputs and Excel demo

- Added accessible multi-select checkboxes for Excel-compatible Current Run outputs.
- Added select-all-compatible, clear and selected-count behavior.
- Preview and Download remain separate and preserve selection.
- Added disabled/enabled dynamic `Open in Excel` action and accessible disabled guidance.
- Added Demo integration modal with selected files, count, run/version details, new-workbook option, separate worksheets explanation, Future existing-workbook option, Cancel and Continue.
- Continue reports `N outputs prepared for Excel — demo integration`; it does not open Excel, request credentials or call Microsoft Graph.
- Added replaceable `excelIntegrationService` boundary for future production work.

## Changed frontend files

- `frontend/package.json`
- `frontend/package-lock.json`
- `frontend/scripts/check-v2-ux.mjs`
- `frontend/scripts/check-v21-ux.mjs` (new)
- `frontend/scripts/check-workspace-navigation.mjs`
- `frontend/src/components/AgentFlow/AgentFlowEditor.jsx` (new)
- `frontend/src/components/AgentFlow/AgentFlowPanel.jsx`
- `frontend/src/components/AgentRail/AgentHub.jsx`
- `frontend/src/components/Assistant/PersistentAssistant.jsx`
- `frontend/src/components/Sources/TemplateCard.jsx`
- `frontend/src/components/Workspace/AskView.jsx`
- `frontend/src/components/Workspace/CashFlowView.jsx`
- `frontend/src/components/Workspace/ContextualQuickActions.jsx` (new)
- `frontend/src/components/Workspace/FinancialExplanation.jsx` (new)
- `frontend/src/components/Workspace/OverviewView.jsx`
- `frontend/src/components/Workspace/ResultView.jsx`
- `frontend/src/components/Workspace/WorkspaceCenter.jsx`
- `frontend/src/components/WorkspaceShell/ExcelIntegrationModal.jsx` (new)
- `frontend/src/components/WorkspaceShell/OutputsDrawer.jsx`
- `frontend/src/data/templateCatalog.js`
- `frontend/src/data/v2DemoData.js`
- `frontend/src/services/excelIntegrationService.js` (new)
- `frontend/src/state/workspaceReducer.js`
- `frontend/src/styles/app.css`

## Behavior classification

| Area | Classification | Current V2.1 behavior | Production follow-up |
|---|---|---|---|
| Analysis Plan editing | Functional frontend behavior | Editable fields, save state, confirmation gate and template updates work in-session | Persist plan/version and validate against backend capabilities |
| Contextual prompts/actions | Functional frontend behavior | State-derived prompts prefill assistant; valid actions navigate/open evidence or prepare context | Connect explanations to production retrieval and permissions |
| Back navigation | Functional frontend behavior | History returns to Workspace or prior surface and preserves workspace state | Add router-backed deep links if required |
| Completion messaging | Functional frontend behavior | Exception-aware copy and working CTA | Bind count to production run state |
| Agent Hub | Functional frontend behavior | Available agents/capabilities clickable; Coming Soon disabled; responsive layout | Load configurable catalog from platform service |
| Agent Flow timing/editing | Simulated frontend behavior | Paced 13-step display, pause-only editor, constraints, save and audit simulation | Production orchestration APIs, dependency validation and real event streaming |
| File Upload / Reconciliation connectors | Mock connector | Displayed as Connected within the approved demo model | Credentialed connector health and source authorization |
| Bank Feed / POS | Mock connector | Explicitly displayed as Mocked | Production connectors and consent flow |
| Accounting / ERP | Future production work | Explicitly displayed as Future | Build and certify accounting integrations |
| Output selection | Functional frontend behavior | Multi-select, select all, clear, count and preview preservation | Bind to signed production artifacts |
| Open in Excel | Simulated frontend behavior | Prepares selected outputs as proposed worksheets and displays demo confirmation | Microsoft identity, Graph/Office integration, transfer status and error recovery |
| Add to existing workbook | Future production work | Disabled and labelled Future | Workbook picker and permission handling |
