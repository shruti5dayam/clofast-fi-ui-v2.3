import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initialWorkspaceState, workspaceReducer } from '../src/state/workspaceReducer.js';
import { ALL_FINANCE_TEMPLATES } from '../src/data/templateCatalog.js';
import { buildAnalysisPlan, V2_EXECUTION_STEPS, V2_OUTPUTS } from '../src/data/v2DemoData.js';

const requiredTemplates = [
  'Profitability & Margin Review',
  'Proposed Trial Balance Preparation',
  'Cash & Liquidity Review',
  'Monthly Financial Review',
  'Store Performance Review',
  'Reconciliation Leakage Review',
  'Forecast & Risk Review',
  'Audit & Evidence Package',
];

assert.equal(initialWorkspaceState.workflowStatus, 'idle');
assert.equal(initialWorkspaceState.currentWorkspaceMode, 'ask');
assert.deepEqual(ALL_FINANCE_TEMPLATES.map((item) => item.name), requiredTemplates);
assert.equal(V2_EXECUTION_STEPS.length, 13);
assert.ok(V2_OUTPUTS.some((output) => output.rowsFrom === 'cashFlow'));
assert.ok(V2_OUTPUTS.some((output) => output.rowsFrom === 'forecastRisk'));

const reviewPlan = buildAnalysisPlan('Analyze June for Store 14 and explain what changed.');
assert.equal(reviewPlan.title, 'June Financial Review');
assert.equal(reviewPlan.destination, 'overview');
assert.ok(reviewPlan.sources.some((source) => source.name === 'June Reconciliation Run'));

const forecastPlan = buildAnalysisPlan('Forecast Store 14 cash for the next 30 days and tell me if there is liquidity risk.');
assert.equal(forecastPlan.title, '30-Day Cash & Liquidity Forecast');
assert.equal(forecastPlan.destination, 'forecastRisk');

let state = { ...initialWorkspaceState, activeAgent: 'financial-intelligence', agentHubOpen: false };
state = workspaceReducer(state, { type: 'CREATE_ANALYSIS_PLAN', text: reviewPlan.request });
assert.equal(state.analysisPlan.title, 'June Financial Review');
assert.equal(state.currentWorkspaceMode, 'ask');
state = workspaceReducer(state, { type: 'RUN_ANALYSIS_PLAN' });
assert.equal(state.workflowStatus, 'running');
assert.equal(state.activeContextPanel, 'flow');
assert.equal(state.currentWorkspaceMode, 'ask');

for (let index = 0; index < V2_EXECUTION_STEPS.length; index += 1) {
  state = workspaceReducer(state, { type: 'ADVANCE_WORK_STEP' });
}
assert.equal(state.workflowStatus, 'needsReview');
assert.equal(state.activeContextPanel, 'flow');
assert.equal(state.currentWorkspaceMode, 'ask');

const preservedPlan = state.analysisPlan;
state = workspaceReducer(state, { type: 'SET_MODE', mode: 'analytics' });
assert.equal(state.currentWorkspaceMode, 'analytics');
state = workspaceReducer(state, { type: 'GO_BACK_CENTER' });
assert.equal(state.currentWorkspaceMode, 'ask');
assert.equal(state.analysisPlan, preservedPlan);

state = workspaceReducer(state, { type: 'SET_MODE', mode: 'cashFlow' });
state = { ...state, outputsDrawerOpen: true };
state = workspaceReducer(state, { type: 'OPEN_OUTPUT_PREVIEW', output: V2_OUTPUTS[0] });
assert.equal(state.currentWorkspaceMode, 'outputPreview');
state = workspaceReducer(state, { type: 'GO_BACK_CENTER' });
assert.equal(state.currentWorkspaceMode, 'cashFlow');
assert.equal(state.outputsDrawerOpen, true);

const modulesSource = await readFile(new URL('../src/components/WorkspaceShell/ModulesLauncher.jsx', import.meta.url), 'utf8');
for (const label of ['Overview', 'Workbook / General Ledger', 'P&L', 'Proposed Trial Balance', 'Cash Flow', 'Analytics', 'Forecast & Risk', 'Exceptions', 'Audit']) {
  assert.ok(modulesSource.includes(label), `Missing module: ${label}`);
}

const centerSource = await readFile(new URL('../src/components/Workspace/WorkspaceCenter.jsx', import.meta.url), 'utf8');
for (const mode of ['overview', 'workbook', 'pnl', 'trialBalance', 'cashFlow', 'analytics', 'forecastRisk', 'exceptions', 'auditTrail', 'templateRoadmap', 'outputPreview']) {
  assert.ok(centerSource.includes(`'${mode}'`), `Back-enabled center mode missing: ${mode}`);
}

console.log('CloFast FI UI V2.1 baseline-continuity checks passed.');
