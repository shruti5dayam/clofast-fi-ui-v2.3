import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initialWorkspaceState, workspaceReducer } from '../src/state/workspaceReducer.js';
import { ALL_FINANCE_TEMPLATES, TEMPLATE_CATEGORIES } from '../src/data/templateCatalog.js';
import { buildAnalysisPlan, getContextualPrompts, V2_EXECUTION_STEPS, V2_OUTPUTS } from '../src/data/v2DemoData.js';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const [askSource, hubSource, flowSource, editorSource, outputsSource, excelSource, centerSource, cssSource] = await Promise.all([
  read('../src/components/Workspace/AskView.jsx'),
  read('../src/components/AgentRail/AgentHub.jsx'),
  read('../src/components/AgentFlow/AgentFlowPanel.jsx'),
  read('../src/components/AgentFlow/AgentFlowEditor.jsx'),
  read('../src/components/WorkspaceShell/OutputsDrawer.jsx'),
  read('../src/components/WorkspaceShell/ExcelIntegrationModal.jsx'),
  read('../src/components/Workspace/WorkspaceCenter.jsx'),
  read('../src/styles/app.css'),
]);

assert.equal(V2_EXECUTION_STEPS.length, 13, 'Agent Flow must retain 13 steps');
assert.equal(initialWorkspaceState.flowPresentationDelay, 1500, 'Paced presentation defaults to 1.5 seconds');
assert.match(centerSource, /flowPresentationDelay/);
assert.match(askSource, /Missing or mocked sources/);
assert.match(askSource, /Source\/output limitations/);
assert.match(askSource, /Human-review points/);
assert.match(askSource, /PREFILL_ASSISTANT_COMPOSER/);

const categoryLabels = TEMPLATE_CATEGORIES.map((item) => item.label);
for (const label of ['P&L', 'Proposed Trial Balance', 'Cash Flow', 'Financial Review', 'Store Comparison', 'Exception Review', 'Forecast and Risk', 'Audit and Evidence']) assert.ok(categoryLabels.includes(label), `Missing category ${label}`);
assert.equal(ALL_FINANCE_TEMPLATES.length, 8);

let state = { ...initialWorkspaceState, activeAgent: 'financial-intelligence', agentHubOpen: false };
state = workspaceReducer(state, { type: 'CREATE_ANALYSIS_PLAN', text: 'Analyze June for Store 14 and explain what changed.' });
assert.equal(state.workflowStatus, 'idle', 'Creating a plan must not run');
state = workspaceReducer(state, { type: 'UPDATE_ANALYSIS_PLAN', changes: { entity: 'Store 15', period: 'June 2026' } });
assert.equal(state.analysisPlan.entity, 'Store 15');
assert.deepEqual(state.analysisPlan.scope[0], ['Entity', 'Store 15']);
state = workspaceReducer(state, { type: 'RUN_ANALYSIS_PLAN' });
state = workspaceReducer(state, { type: 'PAUSE_FLOW' });
assert.equal(state.workflowStatus, 'paused');
state = workspaceReducer(state, { type: 'OPEN_FLOW_EDITOR', stepId: 'v2-flow-3' });
assert.equal(state.flowEditorOpen, true);
const edited = state.flowSteps.map((step) => step.id === 'v2-flow-3' ? { ...step, instructions: 'Use approved configuration only.' } : step);
state = workspaceReducer(state, { type: 'SAVE_FLOW_CHANGES', steps: edited, changedStepIds: ['v2-flow-3'] });
assert.ok(state.editedFlowStepIds.includes('v2-flow-3'));
assert.ok(state.auditEvents.at(-1).action.includes('frontend simulation'));
state = workspaceReducer(state, { type: 'RESUME_FLOW' });
assert.equal(state.workflowStatus, 'running');

const compatibleIds = V2_OUTPUTS.slice(0, -1).filter((output) => /\.xlsx$/i.test(output.name) && output.type !== 'document').map((output) => output.id);
state = workspaceReducer(state, { type: 'SELECT_ALL_OUTPUTS', outputIds: compatibleIds });
assert.equal(state.selectedOutputIds.length, compatibleIds.length);
state = workspaceReducer(state, { type: 'OPEN_EXCEL_MODAL' });
assert.equal(state.excelModalOpen, true);
state = workspaceReducer(state, { type: 'EXCEL_PREPARED', message: `${compatibleIds.length} outputs prepared for Excel — demo integration` });
assert.match(state.excelPreparationStatus, /demo integration/);

const plan = buildAnalysisPlan('Analyze June for Store 14.');
assert.ok(plan.workflow.length && plan.assumptions.length && plan.reviewPoints.length && plan.missingSources.length);
const prompts = getContextualPrompts({ ...state, currentWorkspaceMode: 'pnl' });
assert.ok(prompts.some((prompt) => /margin/i.test(prompt)));

assert.match(hubSource, /cf-workflow-root-node/);
assert.match(hubSource, /AgentInspector/);
assert.match(hubSource, /TemplateInspector/);
assert.match(hubSource, /Coming Soon/);
assert.match(cssSource, /\.cf-workflow-shell/);
assert.match(cssSource, /@media \(max-width: 900px\)/);
assert.match(cssSource, /@media \(max-width: 620px\)/);

assert.match(flowSource, /Edit flow/);
assert.match(flowSource, /OPEN_FLOW_EDITOR/);
assert.match(editorSource, /Completed steps are locked/);
assert.match(editorSource, /Required finance steps preserve calculation dependencies/);
assert.match(editorSource, /Unsaved changes/);
assert.match(outputsSource, /type="checkbox"/);
assert.match(outputsSource, /Select all compatible Current Run files/);
assert.match(outputsSource, /Open \$\{selectedExcelOutputs\.length\} in Excel/);
assert.match(excelSource, /Demo integration/);
assert.match(excelSource, /Add to existing workbook/);
assert.match(excelSource, /Microsoft Graph/);

console.log('CloFast FI UI V2.1 focused interaction checks passed.');
