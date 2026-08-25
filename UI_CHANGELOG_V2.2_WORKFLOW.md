# UI Changelog — CloFast FI UI V2.2 Workflow

## Baseline and scope

- Source of truth: `clofast-fi-ui-v2.1.zip`.
- Baseline SHA-256: `0dd3a669da94c13db00276e62646e37071826e21f99780e1f18b1c4dc900aaee`.
- Delivery: `clofast-fi-ui-v2.2-workflow.zip`.
- The baseline archive was not overwritten; no full-stack archive or backend finance logic was used or modified.
- Existing V2.1 routes, state, Assistant, Analysis Plan, Templates, financial explanations, Back navigation, Agent Flow editing and Excel behavior were preserved unless explicitly changed below.

## Workspace Home

- Kept the Ask CloFast console as the primary initial center content with the approved June/Store 14 example, contextual Suggested Prompts, composer and confirmation-before-running behavior.
- Removed the duplicate Workspace Home `Quick Actions` and `Manual Mode — Need direct control?` boxes. Sources, Templates and Outputs remain available through persistent workspace navigation.
- Replaced the permanently expanded Connected Data card with a compact, keyboard-accessible accordion.
- The accordion defaults to collapsed, shows `2 connected · 1 mocked · 1 available`, preserves its state through normal Workspace Home navigation and exposes `aria-expanded`.
- Expansion reveals Bank, QuickBooks, Reconciliation and Mapping Rules with retained status labels and simulation disclosure. Selecting a data item opens the existing Sources surface.

## Agent Hub workflow canvas

- Replaced the rejected parent/specialist card grid with a left-to-right navigation canvas: `CloFast → Main Agent → Available Templates`.
- Added configuration-driven mappings for exactly three primary agents and twelve templates:
  - Financial Intelligence: six templates.
  - Reconciliation: four templates.
  - Insurance: two Coming Soon templates.
- Removed specialist-agent and placeholder-agent nodes from the Hub. Bank-to-P&L, Unmatched Exception Review and Claims Review are templates under their primary agents.
- Added compact root, agent and template nodes, curved hierarchy connectors, selected-path emphasis, unrelated-branch dimming and Zoom/Fit/Reset presentation controls.
- Single click/tap selects a node and opens its details without navigating.
- Double-click opens an available agent or opens a template Workflow Preview; preview never starts a workflow.
- Insurance and its templates remain Coming Soon and do not navigate.
- Added a responsive right-side inspector on desktop and full-width details panel on smaller screens. Agent details retain descriptions, purpose, sources, outputs, connector states and templates.
- Added keyboard support: Tab between native buttons, Space to select, Enter to open an available target and Escape to close/clear.
- The running 13-step Agent Flow was not changed; the Hub remains a navigation map rather than a workflow builder or production orchestration surface.

## Output plugins

- Preserved output multi-selection, select all compatible, clear selection, counts, Preview, Download, Current Run, Approved and Previous Versions.
- Preview and Download remain independent and preserve selection.
- Retained Excel compatibility filtering, dynamic `Open N in Excel`, Demo integration modal and replaceable `excelIntegrationService` boundary.
- Added document-compatible Current Run outputs without renaming existing `.xlsx` artifacts.
- Added `Open in Docs`, dynamic compatible count, disabled guidance and a distinct document icon.
- Added a Demo integration modal with selected reports, run/version metadata, new-document choice, optional financial tables, disabled Future existing-document option, Cancel and Continue.
- Added replaceable `documentIntegrationService`; Continue reports `N outputs prepared for Docs — demo integration` without external authentication, API calls or a real transfer.

## Changed frontend files

- `frontend/package.json`
- `frontend/package-lock.json`
- `frontend/scripts/check-v21-ux.mjs`
- `frontend/scripts/check-v22-workflow.mjs` (new)
- `frontend/scripts/check-workspace-navigation.mjs`
- `frontend/src/components/AgentRail/AgentHub.jsx`
- `frontend/src/components/AgentRail/ReconciliationWorkspace.jsx`
- `frontend/src/components/Workspace/AskView.jsx`
- `frontend/src/components/Workspace/ContextualQuickActions.jsx`
- `frontend/src/components/WorkspaceShell/DocumentIntegrationModal.jsx` (new)
- `frontend/src/components/WorkspaceShell/ExcelIntegrationModal.jsx`
- `frontend/src/components/WorkspaceShell/OutputsDrawer.jsx`
- `frontend/src/data/agentWorkflowCatalog.js` (new)
- `frontend/src/data/v2DemoData.js`
- `frontend/src/services/documentIntegrationService.js` (new)
- `frontend/src/services/excelIntegrationService.js`
- `frontend/src/state/workspaceReducer.js`
- `frontend/src/styles/app.css`

## Behavior classification

| Area | Classification | Delivered behavior | Future production work |
|---|---|---|---|
| Workspace Home and Connected Data | Functional frontend behavior | Simplified Ask-first view; persistent navigation; stateful accordion and source-detail opening | Persist disclosure preference across devices if desired |
| Agent Hub selection and navigation | Functional frontend behavior | Config-driven map, selection, inspector, keyboard/touch behavior, available-target navigation and template preview | Load agent/template configuration and entitlements from platform APIs |
| Template use | Functional frontend behavior | Updates plan/workspace state and retains confirmation gate | Validate source readiness against live services |
| Output selection | Functional frontend behavior | Multi-select, select all compatible, clear, counts and selection-preserving Preview/Download | Bind to signed production artifacts |
| Excel preparation | Simulated integration | Demo modal prepares compatible selected outputs as proposed worksheets | Microsoft identity, Office/Graph transfer, progress, errors and workbook picker |
| Docs preparation | Simulated integration | Demo modal prepares compatible reports as proposed document sections | Word/Google Docs identity, document APIs, transfer, progress and document picker |
| File Upload and Reconciliation status | Mock connector | Displayed as Connected in the approved demo model | Credentialed health, authorization and data freshness |
| Bank Feed and POS | Mock connector | Explicitly displayed as Mocked | Production connectors and consent flows |
| QuickBooks | Mock connector | Explicitly displayed as Synthetic / Mock Connected | Production accounting connector and authorization |
| Accounting / ERP | Future production work | Explicitly displayed as Future | Build and certify accounting/ERP integrations |
| Insurance agent/templates | Future production work | Visible, disabled and labelled Coming Soon | Product capability, sources, permissions and workflows |
| Add to existing workbook/document | Future production work | Disabled and labelled Future | External picker, identity and permission handling |

## Verification status

The source checks, state/interaction assertions, lint error check and production build pass. The interactive cloud preview service was unavailable, so final browser clicking, console inspection and requested after screenshots remain open. No screenshots were fabricated; see `DESIGN_QA_V2.2_WORKFLOW.md` and `screenshots/SCREENSHOT_STATUS.md`.
