import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initialWorkspaceState, workspaceReducer } from '../src/state/workspaceReducer.js';

const workspaceCenterSource = await readFile(
  new URL('../src/components/Workspace/WorkspaceCenter.jsx', import.meta.url),
  'utf8'
);
const agentHubSource = await readFile(
  new URL('../src/components/AgentRail/AgentHub.jsx', import.meta.url),
  'utf8'
);
const agentCatalogSource = await readFile(
  new URL('../src/data/agentWorkflowCatalog.js', import.meta.url),
  'utf8'
);
const askViewSource = await readFile(
  new URL('../src/components/Workspace/AskView.jsx', import.meta.url),
  'utf8'
);
const appCssSource = await readFile(
  new URL('../src/styles/app.css', import.meta.url),
  'utf8'
);
for (const mode of [
  'overview',
  'workbook',
  'pnl',
  'result',
  'trialBalance',
  'analytics',
  'cashFlow',
  'forecastRisk',
  'exceptions',
  'auditTrail',
  'templateRoadmap',
  'outputPreview',
]) {
  assert.match(workspaceCenterSource, new RegExp(`['"]${mode}['"]`));
}
assert.match(workspaceCenterSource, /Back to Workspace/);
assert.match(workspaceCenterSource, /GO_BACK_CENTER/);

for (const connector of ['File Upload', 'Bank Feed', 'POS', 'Accounting / ERP', 'Reconciliation Agent']) {
  assert.match(agentCatalogSource, new RegExp(connector.replace('/', '\\/')));
}
assert.match(agentHubSource, /Connectors &amp; plugins/);
assert.match(agentCatalogSource, /Connected/);
assert.match(agentCatalogSource, /Mocked/);
assert.match(agentCatalogSource, /Future/);
assert.match(appCssSource, /\.cf-agent-connectors__grid[\s\S]*grid-template-columns:\s*repeat\(2/);
assert.match(appCssSource, /strong\.is-connected[\s\S]*var\(--fi-green\)/);
assert.match(appCssSource, /strong\.is-mocked[\s\S]*var\(--fi-amber\)/);
assert.match(appCssSource, /strong\.is-future[\s\S]*var\(--fi-subtle\)/);
assert.match(askViewSource, /Your financial review is complete — \{reviewCount\}/);
assert.match(askViewSource, /Review \{reviewCount\} exception/);
assert.match(askViewSource, /SET_MODE_KEEP_FLOW', mode: 'exceptions'/);

const preservedContext = {
  ...initialWorkspaceState,
  activeAgent: 'financial-intelligence',
  agentHubOpen: false,
  selectedSources: ['square-pos', 'bank-feed'],
  activeFilters: [{ id: 'store', fieldId: 'store', fieldLabel: 'Store', value: 'DD14' }],
  assistantMessages: [{ role: 'user', text: 'Explain gross margin.' }],
  approvals: [{ id: 'approval-1', status: 'Pending' }],
  selectedTemplate: { id: 'existing-template', name: 'Existing template' },
};

function expectContextPreserved(state) {
  assert.equal(state.activeAgent, preservedContext.activeAgent);
  assert.deepEqual(state.selectedSources, preservedContext.selectedSources);
  assert.deepEqual(state.activeFilters, preservedContext.activeFilters);
  assert.deepEqual(state.assistantMessages, preservedContext.assistantMessages);
  assert.deepEqual(state.approvals, preservedContext.approvals);
  assert.deepEqual(state.selectedTemplate, preservedContext.selectedTemplate);
}

let state = workspaceReducer(preservedContext, { type: 'SET_MODE', mode: 'overview' });
assert.equal(state.currentWorkspaceMode, 'overview');
assert.deepEqual(state.centerWorkspaceHistory, [{ mode: 'ask', activeContextPanel: null, outputsDrawerOpen: false }]);
state = workspaceReducer(state, { type: 'GO_BACK_CENTER' });
assert.equal(state.currentWorkspaceMode, 'ask');
assert.deepEqual(state.centerWorkspaceHistory, []);
expectContextPreserved(state);

state = workspaceReducer(preservedContext, { type: 'SET_MODE', mode: 'exceptions' });
state = { ...state, outputsDrawerOpen: true };
const output = { id: 'pnl', name: 'Report_P&L.xlsx', rowsFrom: 'pnl' };
state = workspaceReducer(state, { type: 'OPEN_OUTPUT_PREVIEW', output });
assert.equal(state.currentWorkspaceMode, 'outputPreview');
assert.deepEqual(state.centerWorkspaceHistory, [
  { mode: 'ask', activeContextPanel: null, outputsDrawerOpen: false },
  { mode: 'exceptions', activeContextPanel: null, outputsDrawerOpen: true },
]);
state = workspaceReducer(state, { type: 'GO_BACK_CENTER' });
assert.equal(state.currentWorkspaceMode, 'exceptions');
assert.equal(state.outputsDrawerOpen, true);
assert.equal(state.selectedOutput, output);
expectContextPreserved(state);

state = workspaceReducer(preservedContext, { type: 'SET_MODE', mode: 'workbook' });
state = { ...state, activeContextPanel: 'templates' };
const template = { id: 'month-end', name: 'Month-End Review' };
state = workspaceReducer(state, { type: 'PREVIEW_TEMPLATE', template });
assert.equal(state.currentWorkspaceMode, 'templateRoadmap');
assert.deepEqual(state.centerWorkspaceHistory, [
  { mode: 'ask', activeContextPanel: null, outputsDrawerOpen: false },
  { mode: 'workbook', activeContextPanel: 'templates', outputsDrawerOpen: false },
]);
state = workspaceReducer(state, { type: 'GO_BACK_CENTER' });
assert.equal(state.currentWorkspaceMode, 'workbook');
assert.equal(state.activeContextPanel, 'templates');
assert.equal(state.selectedTemplate, template);
assert.deepEqual(state.approvals, preservedContext.approvals);
assert.deepEqual(state.assistantMessages, preservedContext.assistantMessages);

state = workspaceReducer(preservedContext, { type: 'SET_MODE', mode: 'pnl' });
state = workspaceReducer(state, { type: 'SET_MODE', mode: 'workbook' });
state = workspaceReducer(state, { type: 'GO_BACK_CENTER' });
assert.equal(state.currentWorkspaceMode, 'pnl');
assert.deepEqual(state.centerWorkspaceHistory, [{ mode: 'ask', activeContextPanel: null, outputsDrawerOpen: false }]);

state = workspaceReducer({ ...preservedContext, currentWorkspaceMode: 'overview' }, { type: 'GO_BACK_CENTER' });
assert.equal(state.currentWorkspaceMode, 'ask');
assert.deepEqual(state.centerWorkspaceHistory, []);

console.log('CloFast UI acceptance checks passed.');
