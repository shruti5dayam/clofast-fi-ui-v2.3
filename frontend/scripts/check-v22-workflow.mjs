import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initialWorkspaceState, workspaceReducer } from '../src/state/workspaceReducer.js';
import { AGENT_WORKFLOW_CATALOG, findWorkflowTemplate } from '../src/data/agentWorkflowCatalog.js';
import { V2_OUTPUTS } from '../src/data/v2DemoData.js';
import { excelIntegrationService } from '../src/services/excelIntegrationService.js';
import { documentIntegrationService } from '../src/services/documentIntegrationService.js';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const [askSource, quickActionsSource, hubSource, outputsSource, excelModalSource, docsModalSource, cssSource] = await Promise.all([
  read('../src/components/Workspace/AskView.jsx'),
  read('../src/components/Workspace/ContextualQuickActions.jsx'),
  read('../src/components/AgentRail/AgentHub.jsx'),
  read('../src/components/WorkspaceShell/OutputsDrawer.jsx'),
  read('../src/components/WorkspaceShell/ExcelIntegrationModal.jsx'),
  read('../src/components/WorkspaceShell/DocumentIntegrationModal.jsx'),
  read('../src/styles/app.css'),
]);

assert.doesNotMatch(askSource, /MANUAL MODE|Need direct control\?|Open Sources|Browse Templates|Inspect Outputs/);
assert.match(quickActionsSource, /currentWorkspaceMode === 'ask'\) return null/);
assert.match(askSource, /What would you like CloFast to analyze\?/);
assert.match(askSource, /V2_PRIMARY_REQUEST/);
assert.match(askSource, /Create analysis plan/);
assert.match(askSource, /PREFILL_ASSISTANT_COMPOSER/);

assert.equal(initialWorkspaceState.connectedDataExpanded, false, 'Connected Data must be collapsed by default');
let state = workspaceReducer(initialWorkspaceState, { type: 'TOGGLE_CONNECTED_DATA' });
assert.equal(state.connectedDataExpanded, true);
state = workspaceReducer(state, { type: 'TOGGLE_CONNECTED_DATA' });
assert.equal(state.connectedDataExpanded, false);
state = workspaceReducer({ ...state, connectedDataExpanded: true, activeAgent: 'financial-intelligence', agentHubOpen: false }, { type: 'SET_MODE', mode: 'overview' });
state = workspaceReducer(state, { type: 'GO_BACK_CENTER' });
assert.equal(state.connectedDataExpanded, true, 'Connected Data disclosure state must survive normal center navigation');
assert.match(askSource, /aria-expanded=\{expanded\}/);
assert.match(askSource, /2 connected · 1 mocked · 1 available/);
for (const label of ['Chase Operating Account', 'Synthetic connector', 'June approved run', 'CloFast Mapping Rules v6']) assert.match(askSource + (await read('../src/data/v2DemoData.js')), new RegExp(label, 'i'));

assert.equal(AGENT_WORKFLOW_CATALOG.length, 3);
assert.deepEqual(AGENT_WORKFLOW_CATALOG.map((agent) => agent.name), ['Financial Intelligence Agent', 'Reconciliation Agent', 'Insurance Agent']);
assert.deepEqual(AGENT_WORKFLOW_CATALOG.map((agent) => agent.templates.length), [6, 4, 2]);
assert.equal(findWorkflowTemplate('bank-to-pnl').agent.id, 'financial-intelligence');
assert.equal(findWorkflowTemplate('unmatched-exception-review').agent.id, 'reconciliation');
assert.equal(findWorkflowTemplate('claims-review').agent.id, 'insurance');
assert.equal(AGENT_WORKFLOW_CATALOG.find((agent) => agent.id === 'insurance').available, false);
assert.match(hubSource, /cf-workflow-root-node/);
assert.match(hubSource, /onClick=\{onSelect\}/);
assert.match(hubSource, /onDoubleClick/);
assert.match(hubSource, /event\.key === ' '/);
assert.match(hubSource, /event\.key === 'Enter'/);
assert.doesNotMatch(hubSource, /cf-workflow-inspector__empty/);
assert.match(hubSource, /Select a node to view details/);
for (const inspectorLabel of ['Business purpose', 'Accepted sources', 'Connectors & plugins', 'Available templates', 'Required sources', 'Expected outputs', 'Estimated duration']) assert.match(hubSource, new RegExp(inspectorLabel.replace('&', '&amp;')));
assert.match(hubSource, /Workflow Preview —/);
assert.match(hubSource, /Nothing runs until you confirm/);
assert.match(hubSource, /Hide details/);
assert.match(hubSource, /Show details/);
assert.doesNotMatch(hubSource, /RUN_ANALYSIS_PLAN/);
for (const rejected of ['Bank-to-P&L Agent', 'Exception Investigation Agent', 'Claims Review Agent', 'Custom Workflow Agent', 'New Agent']) assert.doesNotMatch(hubSource, new RegExp(rejected));
assert.match(cssSource, /grid-template-columns:\s*minmax\(0, 1fr\) 350px/);
assert.match(cssSource, /@media \(max-width: 900px\)[\s\S]*cf-workflow-lane[\s\S]*grid-template-columns:\s*220px minmax\(0,1fr\)/);
assert.match(cssSource, /@media \(max-width: 620px\)[\s\S]*cf-workflow-template-list[\s\S]*grid-template-columns:\s*1fr/);

const excelOutput = V2_OUTPUTS.find((output) => output.name === 'Report_P&L.xlsx');
const docOutput = V2_OUTPUTS.find((output) => output.name === 'Financial_Review_Summary.docx');
assert.equal(excelIntegrationService.isCompatible(excelOutput), true);
assert.equal(documentIntegrationService.isCompatible(excelOutput), false);
assert.equal(documentIntegrationService.isCompatible(docOutput), true);
assert.equal(excelIntegrationService.isCompatible(docOutput), false);
assert.equal(documentIntegrationService.prepareOutputs({ outputs: [docOutput, V2_OUTPUTS.find((output) => output.id === 'out-financial-explanation-doc')], run: initialWorkspaceState.activeRun }).message, '2 outputs prepared for Docs — demo integration');
assert.match(outputsSource, /Open \$\{selectedExcelOutputs\.length\} in Excel/);
assert.match(outputsSource, /Open \$\{selectedDocumentOutputs\.length\} in Docs/);
assert.match(outputsSource, /Select all compatible Current Run files/);
assert.match(outputsSource, /Preview/);
assert.match(outputsSource, /Download sample/);
assert.match(excelModalSource, /Demo integration/);
assert.match(docsModalSource, /Demo integration/);
assert.match(docsModalSource, /Create new document/);
assert.match(docsModalSource, /Include financial tables/);
assert.match(docsModalSource, /Add to existing document/);
assert.match(docsModalSource, /Microsoft Word or Google Docs/);

state = { ...initialWorkspaceState, selectedOutputIds: [docOutput.id] };
state = workspaceReducer(state, { type: 'OPEN_DOCUMENT_MODAL', outputIds: [docOutput.id] });
assert.equal(state.documentModalOpen, true);
state = workspaceReducer(state, { type: 'DOCUMENTS_PREPARED', message: '1 output prepared for Docs — demo integration' });
assert.equal(state.documentModalOpen, false);
assert.match(state.documentPreparationStatus, /demo integration/);

console.log('CloFast FI UI V2.2 workflow-focused checks passed.');
