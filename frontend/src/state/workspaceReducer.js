import {
  RUNS,
  DEMO_REQUEST,
  buildWorkflow,
  amendWorkflow,
  INITIAL_EXCEPTIONS,
  INITIAL_AUDIT_EVENTS,
  GL_CODE_TO_NAME,
  DEFAULT_SELECTED_SOURCE_IDS,
} from '../data/mockData.js';
import { buildAnalysisPlan, buildPlanFromTemplate, V2_EXECUTION_STEPS } from '../data/v2DemoData.js';
import { INITIAL_RUN_SCOPE, JUNE_STORE14_EXCEPTIONS, createScopedRunScope } from '../data/v23DemoData.js';

export const ASSISTANT_MODULE_LABEL = {
  overview: 'Overview',
  workbook: 'Workbook',
  pnl: 'P&L',
  result: 'P&L',
  trialBalance: 'Proposed Trial Balance',
  analytics: 'Analytics',
  cashFlow: 'Cash Flow',
  forecastRisk: 'Forecast & Risk',
  exceptions: 'Exceptions',
  auditTrail: 'Audit Trail',
  ask: 'Workspace Home',
  templateRoadmap: 'Template Roadmap',
  workflowPreview: 'Workflow Preview',
  work: 'Running Workflow',
  outputPreview: 'Output Preview',
};

let auditCounter = 1000;
function nextAuditId() {
  auditCounter += 1;
  return `audit-${auditCounter}`;
}

function nowLabel() {
  const d = new Date();
  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${hours}:${minutes} ${suffix}`;
}

function reportingPeriodLabelForRun(run) {
  const match = String(run?.period || '').match(/^([A-Z][a-z]{2})\s+\d{1,2}[–-]\d{1,2},\s+(\d{4})$/);
  if (!match) return run?.period || 'August 2026';
  const month = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' }[match[1]] || match[1];
  return `${month} ${match[2]}`;
}

function comparisonPeriodLabel(selection, currentPeriodLabel) {
  const match = String(currentPeriodLabel || '').match(/^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})$/);
  if (selection === 'Budget') return `${currentPeriodLabel} budget`;
  if (selection === 'Custom comparison') return currentPeriodLabel === 'June 2026' ? 'Custom: April 2026' : 'Custom comparison';
  if (!match) return selection;
  const monthIndex = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(match[1]);
  const year = Number(match[2]);
  if (selection === 'Same month last year') return `${match[1]} ${year - 1}`;
  const previousMonth = monthIndex === 0 ? 11 : monthIndex - 1;
  const previousYear = monthIndex === 0 ? year - 1 : year;
  return `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][previousMonth]} ${previousYear}`;
}

export const initialWorkspaceState = {
  runs: RUNS,
  activeRun: RUNS[0],
  reportingPeriod: 'August 2026',
  runScope: INITIAL_RUN_SCOPE,
  comparisonPeriod: 'Previous month',
  roleView: 'Finance',
  activeFilters: [],
  selectedSources: DEFAULT_SELECTED_SOURCE_IDS.slice(0, 3),
  currentWorkspaceMode: 'ask',
  userRequest: '',
  composerPrefill: null,
  proposedWorkflow: null,
  workflowStatus: 'idle', // idle | running | paused | needsReview | complete | failed
  workStepIndex: -1,
  flowExpanded: false,
  flowStepOverrides: {},
  flowSteps: V2_EXECUTION_STEPS.map((step) => ({ ...step, enabled: true })),
  flowPresentationDelay: 1500,
  flowEditorOpen: false,
  flowEditorFocusStepId: null,
  editedFlowStepIds: [],
  flowFailure: null,
  rerunModalOpen: false,
  exceptions: INITIAL_EXCEPTIONS,
  selectedExceptionId: null,
  selectedExceptionIds: [],
  exceptionSearch: '',
  exceptionSort: 'priority',
  exceptionBatchModal: null,
  lastBatchUndo: null,
  approvals: [],
  auditEvents: INITIAL_AUDIT_EVENTS,
  evidencePanel: null, // { kind: 'insight' | 'exception', key }
  selectedAgentStep: null,
  chatMessages: [],
  sourceDetailId: null,
  addSourceMenuOpen: false,
  editInChatOpen: false,
  createRuleFor: null,
  toast: null,
  openMenu: null, // which top-bar popover is open

  // -- Agent Platform --------------------------------------------------
  activeAgent: null, // financial-intelligence | reconciliation
  selectedSpecialist: null,
  agentHubOpen: true,
  agentHubSelection: null,
  agentHubInspectorOpen: false,
  agentHubInspectorDetailsExpanded: true,
  agentHubZoom: 0.9,
  agentHubZoomManual: false,
  recentWorkExpanded: false,

  // -- Progressive workspace disclosure ---------------------------------
  activeContextPanel: null, // sources | templates | flow
  modulesLauncherOpen: false,
  outputsDrawerOpen: false,
  selectedOutput: null,
  selectedOutputIds: [],
  excelModalOpen: false,
  excelPreparationStatus: null,
  documentModalOpen: false,
  documentPreparationStatus: null,
  connectedDataExpanded: false,
  centerWorkspaceHistory: [],

  // -- Sources: New / Templates -----------------------------------------
  sourcePanelMode: 'library', // library | new | templates
  selectedTemplate: null,
  analysisPlan: null,
  analysisPlanEditing: false,

  // -- V5A real local uploads ---------------------------------------------
  realUploadedSources: [],
  backendStatus: 'checking', // checking | online | offline
  sourceUploadStatus: 'idle', // idle | uploading
  sourceUploadError: null,
  sourceManagerOpen: false,

  // -- V5B deterministic finance processing ------------------------------
  financeProcessingStatus: 'idle', // idle | running | complete | error
  financeProcessingError: null,
  realFinanceResult: null,

  // -- Workbook -----------------------------------------------------------
  workbookSheet: 'ledger', // ledger | pnl | trialBalance | exceptions | schedules | notes
  workbookEdits: {}, // key -> { field, label, previousValue, newValue, actor, timestamp, reason, status, linkedExceptionId }
  selectedWorkbookRow: null, // { sheet, rowId, label }
  workbookChangesOpen: false,
  workbookPublishState: 'Draft', // Draft | Published
  workbookLastSaved: null,
  workbookEditMode: false,

  // -- Persistent CloFast AI Assistant -------------------------------------
  assistantExpanded: false,
  assistantMessages: [], // { role: 'user' | 'assistant', text, actions?, kind? }
  assistantLoading: false,
  assistantError: null,
  assistantSessionId: 1,
};

function addAudit(events, entry) {
  return [
    ...events,
    {
      id: nextAuditId(),
      time: nowLabel(),
      before: null,
      after: null,
      reason: null,
      outcome: 'Success',
      ...entry,
    },
  ];
}

function centerHistoryEntry(state, restorePanels = false) {
  return {
    mode: state.currentWorkspaceMode,
    activeContextPanel: restorePanels ? state.activeContextPanel : null,
    outputsDrawerOpen: restorePanels ? state.outputsDrawerOpen : false,
  };
}

function centerHistoryMode(entry) {
  return typeof entry === 'string' ? entry : entry?.mode;
}

export function workspaceReducer(state, action) {
  switch (action.type) {
    case 'SET_RUN': {
      const run = state.runs.find((r) => r.id === action.runId) || state.activeRun;
      if (run.id === state.activeRun.id) return state;
      const reportingPeriodLabel = reportingPeriodLabelForRun(run);
      return {
        ...state,
        activeRun: run,
        reportingPeriod: reportingPeriodLabel,
        runScope: {
          ...INITIAL_RUN_SCOPE,
          runId: run.id,
          reportingPeriod: run.period || reportingPeriodLabel,
          reportingPeriodLabel,
          comparisonPeriod: 'Previous month',
          comparisonPeriodLabel: comparisonPeriodLabel('Previous month', reportingPeriodLabel),
        },
        comparisonPeriod: 'Previous month',
        currentWorkspaceMode: 'ask',
        centerWorkspaceHistory: [],
        userRequest: '',
        composerPrefill: null,
        selectedTemplate: null,
        proposedWorkflow: null,
        analysisPlan: null,
        analysisPlanEditing: false,
        workflowStatus: 'idle',
        workStepIndex: -1,
        flowExpanded: false,
        flowStepOverrides: {},
        chatMessages: [],
        selectedExceptionId: null,
        selectedWorkbookRow: null,
        workbookEdits: {},
        workbookPublishState: 'Draft',
        workbookEditMode: false,
        assistantMessages: [],
        assistantExpanded: false,
        assistantError: null,
        financeProcessingStatus: 'idle',
        financeProcessingError: null,
        realFinanceResult: null,
        toast: `Switched to ${run.name}`,
      };
    }

    case 'DUPLICATE_RUN': {
      const copy = {
        ...state.activeRun,
        id: `${state.activeRun.id}-copy-${state.runs.length}`,
        name: `${state.activeRun.name} (Copy)`,
        status: 'Draft',
        updated: nowLabel(),
      };
      return {
        ...state,
        runs: [copy, ...state.runs],
        toast: `Duplicated as "${copy.name}" (simulated)`,
      };
    }

    case 'SET_REPORTING_PERIOD':
      return {
        ...state,
        reportingPeriod: action.period,
        runScope: {
          ...state.runScope,
          reportingPeriodLabel: action.period,
          comparisonPeriodLabel: comparisonPeriodLabel(state.comparisonPeriod, action.period),
        },
      };

    case 'SET_COMPARISON_PERIOD':
      return {
        ...state,
        comparisonPeriod: action.period,
        runScope: {
          ...state.runScope,
          comparisonPeriod: action.period,
          comparisonPeriodLabel: comparisonPeriodLabel(action.period, state.runScope.reportingPeriodLabel),
        },
      };

    case 'SET_ROLE_VIEW':
      return { ...state, roleView: action.role };

    case 'ADD_FILTER': {
      const filter = {
        id: `filter-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        fieldId: action.fieldId,
        fieldLabel: action.fieldLabel,
        value: action.value,
      };
      return { ...state, activeFilters: [...state.activeFilters, filter] };
    }

    case 'EDIT_FILTER':
      return {
        ...state,
        activeFilters: state.activeFilters.map((f) =>
          f.id === action.id ? { ...f, value: action.value } : f
        ),
      };

    case 'REMOVE_FILTER':
      return { ...state, activeFilters: state.activeFilters.filter((f) => f.id !== action.id) };

    case 'CLEAR_FILTERS':
      return { ...state, activeFilters: [] };

    case 'SET_BACKEND_STATUS':
      return { ...state, backendStatus: action.status };

    case 'SET_REAL_SOURCES':
      return {
        ...state,
        realUploadedSources: action.sources || [],
        backendStatus: 'online',
      };

    case 'SOURCE_UPLOAD_STARTED':
      return {
        ...state,
        sourceUploadStatus: 'uploading',
        sourceUploadError: null,
        sourceManagerOpen: false,
        backendStatus: 'online',
        toast: `Uploading ${action.count || 1} source${(action.count || 1) === 1 ? '' : 's'}…`,
      };

    case 'ADD_REAL_SOURCE': {
      const alreadyExists = state.realUploadedSources.some((source) => source.id === action.source.id);
      const realUploadedSources = alreadyExists
        ? state.realUploadedSources.map((source) => (source.id === action.source.id ? action.source : source))
        : [action.source, ...state.realUploadedSources];
      const selectedSources = state.selectedSources.includes(action.source.id)
        ? state.selectedSources
        : [...state.selectedSources, action.source.id];
      return {
        ...state,
        realUploadedSources,
        selectedSources,
        sourceDetailId: action.source.id,
        addSourceMenuOpen: false,
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: `Uploaded real source — ${action.source.title}`,
          record: action.source.title,
          after: action.source.detail?.status || 'Uploaded',
        }),
      };
    }

    case 'SOURCE_UPLOAD_FILE_FAILED':
      return {
        ...state,
        sourceUploadError: action.error,
        backendStatus: action.error?.toLowerCase?.().includes('fetch') ? 'offline' : state.backendStatus,
        toast: `${action.filename}: ${action.error}`,
      };

    case 'SOURCE_UPLOAD_FINISHED':
      return {
        ...state,
        sourceUploadStatus: 'idle',
        toast:
          action.uploadedCount > 0
            ? `${action.uploadedCount} source${action.uploadedCount === 1 ? '' : 's'} uploaded and parsed.`
            : state.toast,
      };

    case 'TOGGLE_SOURCE': {
      const has = state.selectedSources.includes(action.sourceId);
      return {
        ...state,
        selectedSources: has
          ? state.selectedSources.filter((id) => id !== action.sourceId)
          : [...state.selectedSources, action.sourceId],
      };
    }

    case 'SET_SOURCE_DETAIL':
      return { ...state, sourceDetailId: action.sourceId };

    case 'TOGGLE_ADD_SOURCE_MENU':
      return { ...state, addSourceMenuOpen: !state.addSourceMenuOpen };

    case 'CLOSE_ADD_SOURCE_MENU':
      return { ...state, addSourceMenuOpen: false };

    case 'OPEN_SOURCE_MANAGER':
      return { ...state, sourceManagerOpen: true, addSourceMenuOpen: false };

    case 'CLOSE_SOURCE_MANAGER':
      return { ...state, sourceManagerOpen: false };

    case 'CLEAR_RUN_SOURCES':
      return { ...state, selectedSources: [], addSourceMenuOpen: false, toast: 'Current run sources cleared. Uploaded files were kept for reuse.' };

    case 'DELETE_REAL_SOURCE':
      return {
        ...state,
        realUploadedSources: state.realUploadedSources.filter((source) => source.id !== action.sourceId),
        selectedSources: state.selectedSources.filter((id) => id !== action.sourceId),
        sourceDetailId: state.sourceDetailId === action.sourceId ? null : state.sourceDetailId,
        toast: 'Uploaded source deleted from the source library.',
      };

    case 'ADD_MOCK_SOURCE': {
      return {
        ...state,
        toast: `${action.label} added (simulated — no real connection made)`,
        addSourceMenuOpen: false,
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: `Added source — ${action.label}`,
          record: action.label,
          after: 'Added',
        }),
      };
    }

    case 'FINANCE_PROCESS_STARTED':
      return {
        ...state,
        financeProcessingStatus: 'running',
        financeProcessingError: null,
        workflowStatus: 'idle',
        toast: 'Running the approved Bank → Rules → COA workflow…',
      };

    case 'FINANCE_PROCESS_SUCCEEDED':
      return {
        ...state,
        financeProcessingStatus: 'complete',
        financeProcessingError: null,
        realFinanceResult: action.result,
        exceptions: action.exceptions || [],
        currentWorkspaceMode: 'overview',
        centerWorkspaceHistory: [],
        workflowStatus: action.result?.status === 'needs_review' ? 'needsReview' : 'complete',
        auditEvents: addAudit(state.auditEvents, {
          actor: 'CloFast Deterministic Engine',
          actorType: 'System',
          action: 'Completed Bank → Rules → COA processing',
          record: action.result?.run_id || state.activeRun.name,
          after: action.result?.status === 'needs_review' ? 'Needs Review' : 'Complete',
        }),
        toast: `Processing complete — ${action.result?.mapping_summary?.mapped_transactions || 0} mapped, ${action.result?.exceptions?.length || 0} need review.`,
      };

    case 'FINANCE_PROCESS_FAILED':
      return {
        ...state,
        financeProcessingStatus: 'error',
        financeProcessingError: action.error,
        workflowStatus: 'idle',
        toast: action.error || 'Finance processing failed.',
      };

    case 'SET_MODE': {
      const centerWorkspaceHistory = action.mode === 'ask'
        ? []
        : action.mode === state.currentWorkspaceMode
          ? state.centerWorkspaceHistory
          : [...(state.centerWorkspaceHistory || []), centerHistoryEntry(state)].slice(-20);
      return {
        ...state,
        currentWorkspaceMode: action.mode,
        centerWorkspaceHistory,
        selectedAgentStep: null,
        activeContextPanel: null,
        modulesLauncherOpen: false,
        outputsDrawerOpen: false,
      };
    }

    case 'GO_BACK_CENTER': {
      const history = state.centerWorkspaceHistory || [];
      const previousEntry = history.at(-1);
      const previousMode = centerHistoryMode(previousEntry) || 'ask';
      return {
        ...state,
        currentWorkspaceMode: previousMode,
        centerWorkspaceHistory: history.slice(0, -1),
        selectedAgentStep: null,
        activeContextPanel: typeof previousEntry === 'object' ? previousEntry.activeContextPanel : null,
        modulesLauncherOpen: false,
        outputsDrawerOpen: typeof previousEntry === 'object' ? Boolean(previousEntry.outputsDrawerOpen) : false,
      };
    }

    case 'SET_USER_REQUEST':
      return { ...state, userRequest: action.text };

    case 'CREATE_ANALYSIS_PLAN': {
      const text = action.text || state.userRequest;
      if (!text?.trim()) return state;
      const plan = buildAnalysisPlan(text);
      const planRun = {
        ...state.activeRun,
        id: `intent-${plan.id}`,
        name: plan.title,
        period: plan.kind === 'forecast' ? 'Next 30 days' : 'Jun 1–30, 2026',
        status: 'Draft',
        updated: 'Just now',
        primary: true,
      };
      return {
        ...state,
        runs: [planRun, ...state.runs.filter((run) => run.id !== planRun.id)],
        activeRun: planRun,
        reportingPeriod: plan.kind === 'forecast' ? 'Next 30 days' : 'June 2026',
        runScope: createScopedRunScope(plan, state.runScope),
        comparisonPeriod: 'Previous month',
        exceptions: plan.kind === 'financial-review' ? JUNE_STORE14_EXCEPTIONS.map((item) => ({ ...item, evidence: [...item.evidence] })) : state.exceptions,
        selectedExceptionId: null,
        selectedExceptionIds: [],
        selectedSources: [...new Set([...state.selectedSources, 'src-recon-pos-3p'])],
        userRequest: text.trim(),
        analysisPlan: plan,
        analysisPlanEditing: false,
        proposedWorkflow: {
          id: plan.id,
          goal: plan.title,
          outputs: plan.outputs,
          requiredSources: plan.sources.map((source) => source.name),
        },
        currentWorkspaceMode: 'ask',
        centerWorkspaceHistory: [],
        workflowStatus: 'idle',
        workStepIndex: -1,
        activeContextPanel: null,
        modulesLauncherOpen: false,
        outputsDrawerOpen: false,
        assistantMessages: action.fromAssistant
          ? [
              ...state.assistantMessages,
              { role: 'user', text: text.trim() },
              { role: 'assistant', text: `I found the relevant demo sources and prepared the ${plan.title} plan. Review the scope, then run or edit it.`, kind: 'plan' },
            ]
          : state.assistantMessages,
      };
    }

    case 'SET_ANALYSIS_PLAN_EDITING':
      if (action.editing && ['running', 'paused', 'rerunning'].includes(state.workflowStatus)) return state;
      return { ...state, analysisPlanEditing: action.editing };

    case 'UPDATE_ANALYSIS_PLAN': {
      if (!state.analysisPlan || ['running', 'paused', 'rerunning'].includes(state.workflowStatus)) return state;
      const next = { ...state.analysisPlan, ...action.changes };
      next.scope = [
        ['Entity', next.entity],
        ['Period', next.period],
      ];
      return {
        ...state,
        analysisPlan: next,
        userRequest: next.intent || next.request || state.userRequest,
        runScope: { ...state.runScope, entity: next.entity, store: next.entity, reportingPeriod: next.period, reportingPeriodLabel: next.period },
      };
    }

    case 'RUN_ANALYSIS_PLAN':
      if (!state.analysisPlan || state.analysisPlanEditing || ['running', 'paused', 'rerunning'].includes(state.workflowStatus)) return state;
      return {
        ...state,
        currentWorkspaceMode: 'ask',
        centerWorkspaceHistory: [],
        workflowStatus: 'running',
        runScope: { ...state.runScope, workflowStatus: 'Running', approvalStatus: 'In review' },
        workStepIndex: 0,
        flowExpanded: true,
        flowEditorOpen: false,
        activeContextPanel: 'flow',
        sourcePanelMode: 'library',
        modulesLauncherOpen: false,
        outputsDrawerOpen: false,
        assistantExpanded: false,
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: `Started ${state.analysisPlan.title}`,
          record: state.activeRun.name,
          after: 'Running',
        }),
        toast: `${state.analysisPlan.title} started. Agent Flow is open on the left.`,
      };

    case 'CONSUME_COMPOSER_PREFILL':
      return { ...state, composerPrefill: null };

    case 'SUBMIT_REQUEST': {
      const text = action.text || state.userRequest || DEMO_REQUEST;
      const workflow = buildWorkflow(text);
      return {
        ...state,
        userRequest: text,
        proposedWorkflow: workflow,
        currentWorkspaceMode: 'workflowPreview',
        workflowStatus: 'idle',
        workStepIndex: -1,
        chatMessages: [
          ...state.chatMessages,
          { from: 'user', text },
          { from: 'agent', text: 'Here is the proposed workflow based on your request.' },
        ],
        assistantMessages: action.fromAssistant
          ? [
              ...state.assistantMessages,
              { role: 'user', text },
              { role: 'assistant', text: 'I prepared a workflow preview from your request. Review the steps, edit if needed, then confirm Run.', kind: 'navigation' },
            ]
          : state.assistantMessages,
        assistantExpanded: action.fromAssistant ? true : state.assistantExpanded,
      };
    }

    case 'OPEN_EDIT_IN_CHAT':
      return { ...state, editInChatOpen: true };

    case 'CLOSE_EDIT_IN_CHAT':
      return { ...state, editInChatOpen: false };

    case 'AMEND_WORKFLOW': {
      if (!state.proposedWorkflow) return state;
      const nextWorkflow = amendWorkflow(state.proposedWorkflow, action.text);
      return {
        ...state,
        proposedWorkflow: nextWorkflow,
        editInChatOpen: false,
        chatMessages: [
          ...state.chatMessages,
          { from: 'user', text: action.text },
          { from: 'agent', text: 'Updated the proposed workflow to reflect that.' },
        ],
      };
    }

    case 'CANCEL_WORKFLOW':
      return {
        ...state,
        currentWorkspaceMode: 'ask',
        centerWorkspaceHistory: [],
        proposedWorkflow: null,
        workflowStatus: 'idle',
        workStepIndex: -1,
      };

    case 'RUN_WORKFLOW':
      return {
        ...state,
        currentWorkspaceMode: 'ask',
        centerWorkspaceHistory: [],
        workflowStatus: 'running',
        workStepIndex: 0,
        flowExpanded: true,
        activeContextPanel: 'flow',
        modulesLauncherOpen: false,
        outputsDrawerOpen: false,
        assistantExpanded: false,
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: 'Started workflow run',
          record: state.activeRun.name,
          after: 'Running',
        }),
      };

    case 'ADVANCE_WORK_STEP': {
      if (state.workflowStatus !== 'running') return state;
      const flowLength = state.flowSteps.length;
      let nextIndex = state.workStepIndex + 1;
      while (nextIndex < flowLength && state.flowSteps[nextIndex]?.enabled === false) nextIndex += 1;
      if (nextIndex >= flowLength) {
        const needsReview = state.exceptions.some((e) => e.status === 'Needs Review');
        const completedRun = { ...state.activeRun, status: needsReview ? 'Needs Review' : 'Completed', updated: nowLabel() };
        return {
          ...state,
          activeRun: completedRun,
          runs: state.runs.map((run) => run.id === completedRun.id ? completedRun : run),
          workflowStatus: needsReview ? 'needsReview' : 'complete',
          runScope: { ...state.runScope, workflowStatus: needsReview ? 'Needs Review' : 'Complete', approvalStatus: needsReview ? 'Needs Review' : 'Approved' },
          workStepIndex: flowLength - 1,
          activeContextPanel: 'flow',
          auditEvents: addAudit(state.auditEvents, {
            actor: 'CloFast System',
            actorType: 'System',
            action: 'Completed financial analysis and prepared governed outputs',
            record: state.activeRun.name,
            after: needsReview ? 'Needs Review' : 'Complete',
          }),
        };
      }
      return { ...state, workStepIndex: nextIndex };
    }

    case 'SET_MODE_KEEP_FLOW': {
      const centerWorkspaceHistory = action.mode === state.currentWorkspaceMode
        ? state.centerWorkspaceHistory
        : [...(state.centerWorkspaceHistory || []), centerHistoryEntry(state)].slice(-20);
      return {
        ...state,
        currentWorkspaceMode: action.mode,
        centerWorkspaceHistory,
        activeContextPanel: 'flow',
        modulesLauncherOpen: false,
        outputsDrawerOpen: false,
      };
    }

    case 'ASK_CLOFAST_KEEP_FLOW':
      return {
        ...state,
        assistantExpanded: true,
        activeContextPanel: 'flow',
        assistantMessages: [
          ...state.assistantMessages,
          { role: 'user', text: action.question || 'Explain the findings from this run.' },
          { role: 'assistant', text: action.answer || 'The automated analysis is complete. The remaining exceptions need Finance review before final approval.', kind: 'deterministic' },
        ],
      };

    case 'SET_FLOW_EXPANDED':
      return { ...state, flowExpanded: action.expanded };

    case 'PAUSE_FLOW':
      if (state.workflowStatus !== 'running') return state;
      return {
        ...state,
        workflowStatus: 'paused',
        runScope: { ...state.runScope, workflowStatus: 'Paused' },
        flowExpanded: true,
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer', actorType: 'Human', action: 'Paused agent workflow', record: state.activeRun.name, after: 'Paused'
        }),
      };

    case 'RESUME_FLOW':
      if (state.workflowStatus !== 'paused') return state;
      return {
        ...state,
        workflowStatus: 'running',
        runScope: { ...state.runScope, workflowStatus: 'Running' },
        flowEditorOpen: false,
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer', actorType: 'Human', action: 'Resumed agent workflow', record: state.activeRun.name, after: 'Running'
        }),
      };

    case 'OPEN_FLOW_EDITOR':
      if (state.workflowStatus !== 'paused') return state;
      return { ...state, flowEditorOpen: true, flowEditorFocusStepId: action.stepId || state.flowSteps[state.workStepIndex]?.id || null };

    case 'CLOSE_FLOW_EDITOR':
      return { ...state, flowEditorOpen: false, flowEditorFocusStepId: null };

    case 'SAVE_FLOW_CHANGES': {
      const changed = action.changedStepIds || [];
      return {
        ...state,
        flowSteps: action.steps,
        editedFlowStepIds: [...new Set([...state.editedFlowStepIds, ...changed])],
        flowEditorOpen: false,
        flowEditorFocusStepId: null,
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer', actorType: 'Human', action: `Edited ${changed.length} paused workflow step${changed.length === 1 ? '' : 's'} (frontend simulation)`, record: state.activeRun.name, after: 'User Modified Workflow', outcome: 'Simulated'
        }),
        toast: `${changed.length} flow change${changed.length === 1 ? '' : 's'} saved — frontend simulation`,
      };
    }

    case 'TOGGLE_FLOW_STEP': {
      const stepId = action.stepId;
      const current = state.flowStepOverrides[stepId] || {};
      const nextDisabled = !current.disabled;
      return {
        ...state,
        flowStepOverrides: { ...state.flowStepOverrides, [stepId]: { ...current, disabled: nextDisabled } },
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer', actorType: 'Human', action: `${nextDisabled ? 'Disabled' : 'Enabled'} future workflow step`, record: stepId, after: nextDisabled ? 'Skipped' : 'Enabled', outcome: 'User Modified Workflow'
        }),
        toast: `Workflow step ${nextDisabled ? 'disabled' : 'enabled'} — User Modified Workflow`,
      };
    }

    case 'COMPLETE_FLOW':
      return { ...state, workflowStatus: 'complete', flowExpanded: false, currentWorkspaceMode: 'result', toast: 'Agent flow marked complete' };

    case 'OPEN_RERUN_MODAL':
      if (!['complete', 'needsReview'].includes(state.workflowStatus)) return state;
      return { ...state, rerunModalOpen: true };

    case 'CLOSE_RERUN_MODAL':
      return { ...state, rerunModalOpen: false };

    case 'CONFIRM_RERUN': {
      if (!['complete', 'needsReview'].includes(state.workflowStatus)) return state;
      const nextVersion = (state.runScope.outputVersion || 1) + 1;
      return {
        ...state,
        rerunModalOpen: false,
        workflowStatus: 'running',
        workStepIndex: 0,
        flowExpanded: true,
        activeContextPanel: 'flow',
        runScope: { ...state.runScope, workflowStatus: 'Rerunning', outputVersion: nextVersion, approvalStatus: 'Draft' },
        auditEvents: addAudit(state.auditEvents, { actor: 'Finance Reviewer', actorType: 'Human', action: `Confirmed frontend rerun version ${nextVersion}`, record: state.runScope.runId, after: 'Rerunning', outcome: 'Simulated' }),
        toast: `Run version ${nextVersion} started — frontend demonstration`,
      };
    }

    case 'CREATE_REVISED_PLAN':
      if (!state.analysisPlan || !['complete', 'needsReview'].includes(state.workflowStatus)) return state;
      return {
        ...state,
        analysisPlan: { ...state.analysisPlan, id: `${state.analysisPlan.id}-revision-${state.runScope.outputVersion || 1}`, title: `${state.analysisPlan.title} — Revised` },
        analysisPlanEditing: true,
        workflowStatus: 'idle',
        activeContextPanel: null,
        runScope: { ...state.runScope, workflowStatus: 'Draft', approvalStatus: 'Draft' },
        auditEvents: addAudit(state.auditEvents, { actor: 'Finance Reviewer', actorType: 'Human', action: 'Created revised Analysis Plan from completed version', record: state.runScope.runId, after: 'Draft revision', outcome: 'Simulated' }),
        toast: 'Editable plan copy created; the completed version remains in history.',
      };

    // Development/test fixture entry point. No production-facing control dispatches this action.
    case 'SET_FLOW_FAILURE_FIXTURE':
      if (!['running', 'paused'].includes(state.workflowStatus)) return state;
      return {
        ...state,
        workflowStatus: 'failed',
        flowExpanded: true,
        flowFailure: {
          stepId: action.stepId || state.flowSteps[Math.max(0, state.workStepIndex)]?.id,
          category: action.category || 'Source unavailable',
          explanation: action.explanation || 'The selected accounting source could not be read for the confirmed period.',
          source: action.source || 'QuickBooks Synthetic Connector',
        },
        runScope: { ...state.runScope, workflowStatus: 'Failed' },
      };

    case 'RETRY_FAILED_STEP':
      if (state.workflowStatus !== 'failed') return state;
      return {
        ...state,
        workflowStatus: 'running',
        flowFailure: null,
        runScope: { ...state.runScope, workflowStatus: 'Running' },
        auditEvents: addAudit(state.auditEvents, { actor: 'Finance Reviewer', actorType: 'Human', action: 'Retried failed workflow step (frontend simulation)', record: state.flowSteps[state.workStepIndex]?.label, after: 'Running', outcome: 'Simulated' }),
        toast: 'Retry started; completed eligible steps were preserved.',
      };

    case 'RETURN_TO_PLAN_FROM_FAILURE':
      if (state.workflowStatus !== 'failed') return state;
      return { ...state, workflowStatus: 'idle', flowFailure: null, activeContextPanel: null, currentWorkspaceMode: 'ask', runScope: { ...state.runScope, workflowStatus: 'Draft' }, toast: 'Returned to the Analysis Plan. Required deterministic steps remain enabled.' };

    case 'OPEN_EVIDENCE':
      return { ...state, evidencePanel: { kind: action.kind, key: action.key } };

    case 'CLOSE_EVIDENCE':
      return { ...state, evidencePanel: null };

    case 'APPROVE_EXCEPTION': {
      const exception = state.exceptions.find((e) => e.id === action.exceptionId);
      if (!exception) return state;
      const glName = GL_CODE_TO_NAME[exception.aiSuggestionCode] || 'Unmapped';
      const finalMapping = exception.aiSuggestionCode
        ? `${exception.aiSuggestionCode} — ${glName}`
        : 'Unmapped';
      const nextExceptions = state.exceptions.map((e) =>
        e.id === action.exceptionId ? { ...e, status: 'Approved', finalMapping, modifiedBy: null, reviewer: 'Finance Reviewer', reviewedAt: nowLabel() } : e
      );
      const resolved = !nextExceptions.some((item) => item.status === 'Needs Review');
      return {
        ...state,
        exceptions: nextExceptions,
        workflowStatus: resolved && state.workflowStatus === 'needsReview' ? 'complete' : state.workflowStatus,
        runScope: resolved && state.workflowStatus === 'needsReview' ? { ...state.runScope, workflowStatus: 'Complete', approvalStatus: 'Approved' } : state.runScope,
        approvals: [
          ...state.approvals,
          {
            id: `approval-${action.exceptionId}-${Date.now()}`,
            exceptionId: action.exceptionId,
            action: 'Approved',
            reviewer: 'Finance Reviewer',
            timestamp: nowLabel(),
            mapping: finalMapping,
          },
        ],
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: `Approved GL mapping for ${exception.vendor}`,
          record: exception.id,
          before: `${exception.aiSuggestionCode || '—'} (AI suggested)`,
          after: finalMapping,
          reason: 'Reviewed and confirmed AI suggestion',
          outcome: 'Approved',
        }),
        toast: `Approved ${exception.vendor} → ${finalMapping}`,
      };
    }

    case 'REMAP_EXCEPTION': {
      const exception = state.exceptions.find((e) => e.id === action.exceptionId);
      if (!exception) return state;
      const glName = GL_CODE_TO_NAME[action.code] || action.code;
      const finalMapping = `${action.code} — ${glName}`;
      const nextExceptions = state.exceptions.map((e) => e.id === action.exceptionId ? { ...e, status: 'Approved', finalMapping, modifiedBy: 'Finance Reviewer', reviewer: 'Finance Reviewer', reviewedAt: nowLabel() } : e);
      const resolved = !nextExceptions.some((item) => item.status === 'Needs Review');
      return {
        ...state,
        exceptions: nextExceptions,
        workflowStatus: resolved && state.workflowStatus === 'needsReview' ? 'complete' : state.workflowStatus,
        runScope: resolved && state.workflowStatus === 'needsReview' ? { ...state.runScope, workflowStatus: 'Complete', approvalStatus: 'Approved' } : state.runScope,
        approvals: [
          ...state.approvals,
          {
            id: `approval-${action.exceptionId}-${Date.now()}`,
            exceptionId: action.exceptionId,
            action: 'Remapped',
            reviewer: 'Finance Reviewer',
            timestamp: nowLabel(),
            mapping: finalMapping,
          },
        ],
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: `Remapped ${exception.vendor} to ${finalMapping}`,
          record: exception.id,
          before: `${exception.aiSuggestionCode ? exception.aiSuggestionCode + ' (AI suggested)' : 'Unmapped'}`,
          after: `${finalMapping} (User Modified)`,
          reason: 'Manual reclassification by Finance',
          outcome: 'User Modified',
        }),
        toast: `Remapped ${exception.vendor} → ${finalMapping} (User Modified)`,
      };
    }

    case 'REJECT_EXCEPTION': {
      const exception = state.exceptions.find((e) => e.id === action.exceptionId);
      if (!exception) return state;
      const nextExceptions = state.exceptions.map((e) => e.id === action.exceptionId ? { ...e, status: 'Rejected', rejectReason: action.reason, reviewer: 'Finance Reviewer', reviewedAt: nowLabel() } : e);
      const resolved = !nextExceptions.some((item) => item.status === 'Needs Review');
      return {
        ...state,
        exceptions: nextExceptions,
        workflowStatus: resolved && state.workflowStatus === 'needsReview' ? 'complete' : state.workflowStatus,
        runScope: resolved && state.workflowStatus === 'needsReview' ? { ...state.runScope, workflowStatus: 'Complete', approvalStatus: 'Approved' } : state.runScope,
        approvals: [
          ...state.approvals,
          {
            id: `approval-${action.exceptionId}-${Date.now()}`,
            exceptionId: action.exceptionId,
            action: 'Rejected',
            reviewer: 'Finance Reviewer',
            timestamp: nowLabel(),
            mapping: null,
          },
        ],
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: `Rejected AI suggestion for ${exception.vendor}`,
          record: exception.id,
          before: `${exception.aiSuggestionCode || '—'} (AI suggested)`,
          after: 'Rejected',
          reason: action.reason,
          outcome: 'Rejected',
        }),
        toast: `Rejected suggestion for ${exception.vendor}`,
      };
    }

    case 'OPEN_CREATE_RULE':
      return { ...state, createRuleFor: action.exceptionId };

    case 'CLOSE_CREATE_RULE':
      return { ...state, createRuleFor: null };

    case 'CREATE_RULE': {
      const exception = state.exceptions.find((e) => e.id === action.exceptionId);
      return {
        ...state,
        createRuleFor: null,
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: `Created draft rule "${action.ruleName}"`,
          record: exception ? exception.vendor : action.exceptionId,
          before: null,
          after: `Draft rule → ${action.glCode}`,
          reason: action.condition,
          outcome: 'Draft Rule (not published)',
        }),
        toast: `Draft rule "${action.ruleName}" created — not published to production`,
      };
    }

    case 'ASK_AI': {
      // Reused by every existing "Ask AI" / "Ask CloFast about this" trigger
      // (Evidence drawer, Exceptions, Result view). Per the persistent-assistant
      // requirement these now all activate the SAME assistant conversation, in
      // place, rather than navigating to a separate Ask page.
      return {
        ...state,
        toast: null,
        assistantExpanded: true,
        assistantError: null,
        assistantMessages: [
          ...state.assistantMessages,
          { role: 'user', text: action.question },
          { role: 'assistant', text: action.answer, actions: action.actions || null, kind: 'deterministic' },
        ],
      };
    }

    case 'SELECT_AGENT_STEP':
      return { ...state, selectedAgentStep: action.stepId === state.selectedAgentStep ? null : action.stepId };

    case 'SET_OPEN_MENU':
      return { ...state, openMenu: action.menu };

    case 'SET_TOAST':
      return { ...state, toast: action.message || null };

    case 'CLEAR_TOAST':
      return { ...state, toast: null };

    case 'RESET_WORKSPACE':
      return {
        ...initialWorkspaceState,
        runs: state.runs,
        toast: 'Workspace reset to defaults',
      };

    // ---------------------------------------------------------------------
    // Agent Platform
    // ---------------------------------------------------------------------
    case 'SET_ACTIVE_AGENT':
      if (action.agent === state.activeAgent) {
        return {
          ...state,
          agentHubOpen: false,
          activeContextPanel: null,
          modulesLauncherOpen: false,
          outputsDrawerOpen: false,
        };
      }
      return {
        ...state,
        activeAgent: action.agent,
        selectedSpecialist: action.specialist || null,
        agentHubOpen: false,
        centerWorkspaceHistory: [],
        activeContextPanel: null,
        modulesLauncherOpen: false,
        outputsDrawerOpen: false,
        toast:
          action.agent === 'financial-intelligence'
            ? 'Returned to Financial Intelligence'
            : `Entered ${action.agent === 'reconciliation' ? 'Reconciliation' : action.agent} agent workspace`,
      };

    case 'SET_SELECTED_SPECIALIST':
      return { ...state, selectedSpecialist: action.specialist };

    case 'OPEN_AGENT_HUB':
      return {
        ...state,
        agentHubOpen: true,
        activeContextPanel: null,
        modulesLauncherOpen: false,
        outputsDrawerOpen: false,
        assistantExpanded: false,
      };

    case 'CLOSE_AGENT_HUB':
      return { ...state, agentHubOpen: false };

    case 'SET_AGENT_HUB_SELECTION':
      return {
        ...state,
        agentHubSelection: action.selection,
        agentHubInspectorOpen: Boolean(action.selection),
        agentHubZoom: state.agentHubZoomManual ? state.agentHubZoom : action.selection ? 0.82 : 0.9,
      };

    case 'CLOSE_AGENT_HUB_INSPECTOR':
      return {
        ...state,
        agentHubInspectorOpen: false,
        agentHubZoom: state.agentHubZoomManual ? state.agentHubZoom : 0.9,
      };

    case 'TOGGLE_AGENT_HUB_INSPECTOR_DETAILS':
      return { ...state, agentHubInspectorDetailsExpanded: !state.agentHubInspectorDetailsExpanded };

    case 'SET_AGENT_HUB_ZOOM':
      return { ...state, agentHubZoom: action.zoom, agentHubZoomManual: Boolean(action.manual) };

    case 'TOGGLE_RECENT_WORK':
      return { ...state, recentWorkExpanded: !state.recentWorkExpanded };

    case 'TOGGLE_CONTEXT_PANEL': {
      const nextPanel = state.activeContextPanel === action.panel ? null : action.panel;
      return {
        ...state,
        activeContextPanel: nextPanel,
        modulesLauncherOpen: false,
        outputsDrawerOpen: false,
        assistantExpanded: false,
      };
    }

    case 'CLOSE_CONTEXT_PANEL':
      return { ...state, activeContextPanel: null };

    case 'TOGGLE_MODULES_LAUNCHER':
      return {
        ...state,
        modulesLauncherOpen: !state.modulesLauncherOpen,
        activeContextPanel: null,
        outputsDrawerOpen: false,
      };

    case 'CLOSE_MODULES_LAUNCHER':
      return { ...state, modulesLauncherOpen: false };

    case 'TOGGLE_OUTPUTS_DRAWER':
      return {
        ...state,
        outputsDrawerOpen: !state.outputsDrawerOpen,
        activeContextPanel: null,
        modulesLauncherOpen: false,
        assistantExpanded: false,
      };

    case 'CLOSE_OUTPUTS_DRAWER':
      return { ...state, outputsDrawerOpen: false };

    case 'TOGGLE_CONNECTED_DATA':
      return { ...state, connectedDataExpanded: !state.connectedDataExpanded };

    case 'OPEN_CONNECTED_SOURCE':
      return {
        ...state,
        sourceDetailId: action.sourceId,
        activeContextPanel: 'sources',
        modulesLauncherOpen: false,
        outputsDrawerOpen: false,
        assistantExpanded: false,
      };

    case 'TOGGLE_OUTPUT_SELECTION': {
      const selected = state.selectedOutputIds.includes(action.outputId);
      return { ...state, selectedOutputIds: selected ? state.selectedOutputIds.filter((id) => id !== action.outputId) : [...state.selectedOutputIds, action.outputId], excelPreparationStatus: null, documentPreparationStatus: null };
    }

    case 'SELECT_ALL_OUTPUTS':
      return { ...state, selectedOutputIds: action.outputIds, excelPreparationStatus: null, documentPreparationStatus: null };

    case 'CLEAR_OUTPUT_SELECTION':
      return { ...state, selectedOutputIds: [], excelPreparationStatus: null, documentPreparationStatus: null };

    case 'OPEN_EXCEL_MODAL':
      if (!(action.outputIds?.length || state.selectedOutputIds.length)) return state;
      return { ...state, excelModalOpen: true };

    case 'CLOSE_EXCEL_MODAL':
      return { ...state, excelModalOpen: false };

    case 'EXCEL_PREPARED':
      return { ...state, excelModalOpen: false, excelPreparationStatus: action.message, toast: action.message };

    case 'OPEN_DOCUMENT_MODAL':
      if (!(action.outputIds?.length || state.selectedOutputIds.length)) return state;
      return { ...state, documentModalOpen: true };

    case 'CLOSE_DOCUMENT_MODAL':
      return { ...state, documentModalOpen: false };

    case 'DOCUMENTS_PREPARED':
      return { ...state, documentModalOpen: false, documentPreparationStatus: action.message, toast: action.message };

    case 'OPEN_OUTPUT_PREVIEW':
      return {
        ...state,
        selectedOutput: action.output,
        currentWorkspaceMode: 'outputPreview',
        centerWorkspaceHistory: state.currentWorkspaceMode === 'outputPreview'
          ? state.centerWorkspaceHistory
          : [...(state.centerWorkspaceHistory || []), centerHistoryEntry(state, true)].slice(-20),
        activeContextPanel: null,
        modulesLauncherOpen: false,
        outputsDrawerOpen: false,
      };

    // ---------------------------------------------------------------------
    // Sources: New / Templates
    // ---------------------------------------------------------------------
    case 'SET_SOURCE_PANEL_MODE':
      return { ...state, sourcePanelMode: action.mode };

    case 'PREVIEW_TEMPLATE':
      return {
        ...state,
        selectedTemplate: action.template,
        composerPrefill: null,
        sourcePanelMode: 'templates',
        currentWorkspaceMode: 'templateRoadmap',
        centerWorkspaceHistory: state.currentWorkspaceMode === 'templateRoadmap'
          ? state.centerWorkspaceHistory
          : [...(state.centerWorkspaceHistory || []), centerHistoryEntry(state, true)].slice(-20),
        activeContextPanel: null,
        toast: `Opened ${action.template.name} workflow roadmap.`,
      };

    case 'USE_TEMPLATE': {
      const plan = buildPlanFromTemplate(action.template, state.analysisPlan);
      return {
        ...state,
        selectedTemplate: action.template,
        analysisPlan: plan,
        runScope: { ...createScopedRunScope(plan, state.runScope), selectedTemplate: action.template.name },
        userRequest: plan.request,
        proposedWorkflow: { id: plan.id, goal: plan.title, outputs: plan.outputs, requiredSources: plan.sources.map((source) => source.name) },
        sourcePanelMode: 'templates',
        currentWorkspaceMode: 'ask',
        activeContextPanel: null,
        composerPrefill: action.template.requestText,
        toast: `${action.template.name} added to the editable Analysis Plan.`,
      };
    }

    case 'PREFILL_ASSISTANT_COMPOSER':
      return { ...state, composerPrefill: action.text, assistantExpanded: action.expand ?? state.assistantExpanded };

    // ---------------------------------------------------------------------
    // Exceptions — global selection (used for Workbook ↔ Exceptions linking
    // and for Evidence/Assistant context)
    // ---------------------------------------------------------------------
    case 'SELECT_EXCEPTION':
      return { ...state, selectedExceptionId: action.exceptionId };

    case 'SET_EXCEPTION_SEARCH':
      return { ...state, exceptionSearch: action.value };

    case 'SET_EXCEPTION_SORT':
      return { ...state, exceptionSort: action.value };

    case 'TOGGLE_EXCEPTION_SELECTION': {
      const target = state.exceptions.find((item) => item.id === action.exceptionId);
      if (!target || target.status !== 'Needs Review') return state;
      const current = state.selectedExceptionIds.map((id) => state.exceptions.find((item) => item.id === id)).filter(Boolean);
      const compatible = current.length === 0 || current.every((item) => item.aiSuggestionCode === target.aiSuggestionCode && item.status === target.status);
      if (!compatible) return { ...state, toast: 'Selection blocked: batch items must share the same proposed mapping and review status.' };
      const selected = state.selectedExceptionIds.includes(action.exceptionId);
      return { ...state, selectedExceptionIds: selected ? state.selectedExceptionIds.filter((id) => id !== action.exceptionId) : [...state.selectedExceptionIds, action.exceptionId] };
    }

    case 'CLEAR_EXCEPTION_SELECTION':
      return { ...state, selectedExceptionIds: [] };

    case 'OPEN_EXCEPTION_BATCH':
      if (!state.selectedExceptionIds.length) return state;
      return { ...state, exceptionBatchModal: { action: action.action } };

    case 'CLOSE_EXCEPTION_BATCH':
      return { ...state, exceptionBatchModal: null };

    case 'CONFIRM_EXCEPTION_BATCH': {
      const selectedIds = state.selectedExceptionIds;
      if (!selectedIds.length) return state;
      const before = state.exceptions.filter((item) => selectedIds.includes(item.id)).map((item) => ({ ...item, evidence: [...item.evidence] }));
      const actionName = state.exceptionBatchModal?.action || 'assign';
      const exceptions = state.exceptions.map((item) => {
        if (!selectedIds.includes(item.id)) return item;
        if (actionName === 'approve') {
          const glName = GL_CODE_TO_NAME[item.aiSuggestionCode] || 'Unmapped';
          return { ...item, status: 'Approved', finalMapping: `${item.aiSuggestionCode} — ${glName}`, reviewer: 'Finance Reviewer', reviewedAt: nowLabel() };
        }
        if (actionName === 'reject') return { ...item, status: 'Rejected', rejectReason: 'Batch rejection after evidence review', reviewer: 'Finance Reviewer', reviewedAt: nowLabel() };
        return { ...item, assignedTo: 'Finance Reviewer' };
      });
      const resolved = !exceptions.some((item) => item.status === 'Needs Review');
      return {
        ...state,
        exceptions,
        workflowStatus: resolved && state.workflowStatus === 'needsReview' ? 'complete' : state.workflowStatus,
        runScope: resolved && state.workflowStatus === 'needsReview' ? { ...state.runScope, workflowStatus: 'Complete', approvalStatus: 'Approved' } : state.runScope,
        selectedExceptionIds: [],
        exceptionBatchModal: null,
        lastBatchUndo: { before, action: actionName },
        auditEvents: addAudit(state.auditEvents, { actor: 'Finance Reviewer', actorType: 'Human', action: `${actionName} ${selectedIds.length} compatible exceptions (frontend batch)`, record: state.runScope.runId, after: actionName, outcome: 'Simulated' }),
        toast: `${selectedIds.length} exceptions updated. Undo is available in this frontend session.`,
      };
    }

    case 'UNDO_EXCEPTION_BATCH': {
      if (!state.lastBatchUndo) return state;
      const restore = new Map(state.lastBatchUndo.before.map((item) => [item.id, item]));
      return {
        ...state,
        exceptions: state.exceptions.map((item) => restore.get(item.id) || item),
        lastBatchUndo: null,
        auditEvents: addAudit(state.auditEvents, { actor: 'Finance Reviewer', actorType: 'Human', action: 'Undid frontend batch exception decision', record: state.runScope.runId, after: 'Restored', outcome: 'Simulated' }),
        toast: 'Batch decision undone.',
      };
    }

    // ---------------------------------------------------------------------
    // Workbook
    // ---------------------------------------------------------------------
    case 'TOGGLE_WORKBOOK_EDIT_MODE':
      return { ...state, workbookEditMode: !state.workbookEditMode, toast: !state.workbookEditMode ? 'Workbook Edit Mode enabled' : 'Workbook returned to review mode' };

    case 'PROTOTYPE_ACTION':
      return { ...state, toast: `${action.label} — prototype interaction` };

    case 'SET_WORKBOOK_SHEET':
      return { ...state, workbookSheet: action.sheet };

    case 'SELECT_WORKBOOK_ROW':
      return { ...state, selectedWorkbookRow: { sheet: action.sheet, rowId: action.rowId, label: action.label || null } };

    case 'EDIT_WORKBOOK_CELL': {
      const key = `${action.sheet}:${action.rowId}:${action.field}`;
      const entry = {
        sheet: action.sheet,
        rowId: action.rowId,
        field: action.field,
        label: action.label,
        previousValue: action.previousValue,
        newValue: action.newValue,
        actor: 'Finance Reviewer',
        timestamp: nowLabel(),
        reason: action.reason || null,
        status: 'User Modified',
        linkedExceptionId: action.linkedExceptionId || null,
      };

      let exceptions = state.exceptions;
      let approvals = state.approvals;

      // If this cell is tied to an exception (e.g. the GL Mapping column on a
      // ledger row generated from an exception), a direct workbook edit
      // resolves that exception too — Path A and Path B write to the same
      // underlying financial state rather than diverging.
      if (action.linkedExceptionId) {
        const exception = state.exceptions.find((e) => e.id === action.linkedExceptionId);
        if (exception) {
          exceptions = state.exceptions.map((e) =>
            e.id === action.linkedExceptionId
              ? {
                  ...e,
                  status: 'Approved',
                  finalMapping: action.newValue,
                  modifiedBy: 'Finance Reviewer',
                  reviewer: 'Finance Reviewer',
                  reviewedAt: nowLabel(),
                }
              : e
          );
          approvals = [
            ...state.approvals,
            {
              id: `approval-${action.linkedExceptionId}-${Date.now()}`,
              exceptionId: action.linkedExceptionId,
              action: 'Remapped via Workbook',
              reviewer: 'Finance Reviewer',
              timestamp: nowLabel(),
              mapping: action.newValue,
            },
          ];
        }
      }

      return {
        ...state,
        exceptions,
        approvals,
        workbookEdits: { ...state.workbookEdits, [key]: entry },
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: `Modified workbook ${action.label}`,
          record: action.linkedExceptionId || action.rowId,
          before: action.previousValue ?? '—',
          after: action.newValue,
          reason: action.reason || 'Direct workbook edit',
          outcome: 'User Modified',
        }),
        toast: `Updated ${action.label} — marked User Modified`,
      };
    }

    case 'TOGGLE_WORKBOOK_CHANGES':
      return { ...state, workbookChangesOpen: !state.workbookChangesOpen };

    case 'SAVE_WORKBOOK_DRAFT':
      return {
        ...state,
        workbookLastSaved: nowLabel(),
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: 'Saved workbook draft',
          record: state.activeRun.name,
          after: `Draft saved (${Object.keys(state.workbookEdits).length} tracked change(s))`,
          outcome: 'Success',
        }),
        toast: 'Workbook draft saved',
      };

    case 'PUBLISH_WORKBOOK':
      return {
        ...state,
        workbookPublishState: 'Published',
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: 'Published workbook',
          record: state.activeRun.name,
          before: 'Draft',
          after: 'Published',
          reason: 'Finance approval of workbook contents',
          outcome: 'Approved',
        }),
        toast: 'Workbook published (simulated — prototype only)',
      };

    case 'EXPORT_WORKBOOK': {
      return {
        ...state,
        auditEvents: addAudit(state.auditEvents, {
          actor: 'Finance Reviewer',
          actorType: 'Human',
          action: `Exported workbook — ${action.format}`,
          record: `${state.workbookSheet} sheet`,
          after: action.format,
          outcome: 'Success',
        }),
        toast:
          action.format === 'Excel'
            ? 'Downloaded sample workbook export (.csv)'
            : 'PDF export simulated — prototype does not generate a real file',
      };
    }

    // ---------------------------------------------------------------------
    // Persistent CloFast AI Assistant
    // ---------------------------------------------------------------------
    case 'SET_ASSISTANT_EXPANDED':
      return {
        ...state,
        assistantExpanded: action.expanded,
        activeContextPanel: action.expanded && state.activeContextPanel !== 'flow' ? null : state.activeContextPanel,
        modulesLauncherOpen: action.expanded ? false : state.modulesLauncherOpen,
        outputsDrawerOpen: action.expanded ? false : state.outputsDrawerOpen,
      };

    case 'ASSISTANT_SEND_START':
      return {
        ...state,
        assistantExpanded: true,
        assistantLoading: true,
        assistantError: null,
        assistantMessages: [...state.assistantMessages, { role: 'user', text: action.text }],
      };

    case 'ASSISTANT_SEND_SUCCESS':
      return {
        ...state,
        assistantLoading: false,
        assistantMessages: [
          ...state.assistantMessages,
          { role: 'assistant', text: action.text, actions: action.actions || null, kind: 'ollama' },
        ],
      };

    case 'ASSISTANT_SEND_ERROR':
      return { ...state, assistantLoading: false, assistantError: action.error };

    case 'CLEAR_ASSISTANT_ERROR':
      return { ...state, assistantError: null };

    case 'ASSISTANT_NAV': {
      return {
        ...state,
        assistantExpanded: true,
        currentWorkspaceMode: action.mode,
        centerWorkspaceHistory: action.mode === 'ask'
          ? []
          : action.mode === state.currentWorkspaceMode
            ? state.centerWorkspaceHistory
            : [...(state.centerWorkspaceHistory || []), centerHistoryEntry(state)].slice(-20),
        selectedAgentStep: null,
        activeContextPanel: null,
        modulesLauncherOpen: false,
        outputsDrawerOpen: false,
        assistantMessages: [
          ...state.assistantMessages,
          { role: 'user', text: action.text },
          { role: 'assistant', text: `Opened ${action.label}.`, kind: 'navigation' },
        ],
      };
    }

    case 'START_NEW_ASSISTANT_CONVERSATION':
      return {
        ...state,
        assistantMessages: [],
        assistantError: null,
        assistantLoading: false,
        assistantSessionId: state.assistantSessionId + 1,
        toast: 'Started a new conversation — your workspace is unchanged',
      };

    default:
      return state;
  }
}
