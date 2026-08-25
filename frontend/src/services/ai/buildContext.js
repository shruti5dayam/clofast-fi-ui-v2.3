// Builds a compact, module-aware context object from existing React state.
// This is deliberately NOT a dump of the whole app state — only the slice
// relevant to the module the user is currently looking at, per the
// "structured context, not raw UI-state" requirement.
import { computePnl, GL_CODE_TO_NAME } from '../../data/mockData.js';
import { JUNE_PNL } from '../../data/v23DemoData.js';

function baseContext(state) {
  return {
    activeRun: state.activeRun.name,
    runScope: state.runScope,
    runStatus: state.activeRun.status,
    reportingPeriod: state.reportingPeriod,
    roleView: state.roleView,
    activeFilters: state.activeFilters.map((f) => `${f.fieldLabel}: ${f.value}`),
    activeStudioModule: state.currentWorkspaceMode,
    selectedSourceCount: state.selectedSources.length,
    selectedTemplate: state.selectedTemplate ? { name: state.selectedTemplate.name, goal: state.selectedTemplate.goal } : null,
    activeAgent: state.activeAgent,
    agentFlow: ['running', 'paused', 'needsReview'].includes(state.workflowStatus)
      ? { status: state.workflowStatus, currentStepIndex: state.workStepIndex, workflowGoal: state.proposedWorkflow?.goal || null }
      : null,
  };
}

function pnlContext(state) {
  const pnl = state.runScope?.runId?.startsWith('JUNE-STORE14') ? JUNE_PNL : computePnl(state.reportingPeriod);
  const topOpex = [...pnl.opex].sort((a, b) => b[1] - a[1]).slice(0, 3);
  return {
    pnl: {
      revenue: pnl.revenue,
      cogs: pnl.cogs,
      grossProfit: pnl.grossProfit,
      grossMarginPct: Number(pnl.grossMarginPct.toFixed(1)),
      priorGrossMarginPct: pnl.priorGrossMarginPct ?? null,
      marginDeltaPct: pnl.marginDeltaPct != null ? Number(pnl.marginDeltaPct.toFixed(1)) : null,
      operatingExpenseTotal: pnl.opexTotal,
      topOperatingExpenses: topOpex.map(([name, amount]) => ({ name, amount })),
      netProfit: pnl.netProfit,
      netMarginPct: Number(pnl.netMarginPct.toFixed(1)),
    },
  };
}

function exceptionsContext(state) {
  const counts = state.exceptions.reduce((acc, e) => {
    acc[e.status] = (acc[e.status] || 0) + 1;
    return acc;
  }, {});
  const selected = state.exceptions.find((e) => e.id === state.selectedExceptionId) || null;
  return {
    exceptionCounts: counts,
    selectedException: selected
      ? {
          vendor: selected.vendor,
          amount: selected.amount,
          memo: selected.memo,
          currentMapping: selected.currentMapping,
          aiSuggestion: selected.aiSuggestionCode
            ? `${selected.aiSuggestionCode} — ${GL_CODE_TO_NAME[selected.aiSuggestionCode]}`
            : null,
          confidence: selected.confidence,
          status: selected.status,
          evidence: selected.evidence,
        }
      : null,
  };
}

function workbookContext(state) {
  return {
    workbookSheet: state.workbookSheet,
    workbookPublishState: state.workbookPublishState,
    trackedChangeCount: Object.keys(state.workbookEdits).length,
    selectedWorkbookRow: state.selectedWorkbookRow,
  };
}

function auditContext(state) {
  const recent = [...state.auditEvents].slice(-5).reverse();
  return {
    recentAuditEvents: recent.map((e) => ({
      actor: e.actor,
      actorType: e.actorType,
      action: e.action,
      before: e.before,
      after: e.after,
      reason: e.reason,
      outcome: e.outcome,
      time: e.time,
    })),
  };
}

export function buildAssistantContext(state) {
  const base = baseContext(state);
  switch (state.currentWorkspaceMode) {
    case 'pnl':
    case 'result':
      return { ...base, ...pnlContext(state) };
    case 'exceptions':
      return { ...base, ...exceptionsContext(state) };
    case 'workbook':
      return { ...base, ...workbookContext(state) };
    case 'auditTrail':
      return { ...base, ...auditContext(state) };
    case 'trialBalance':
      return { ...base, ...pnlContext(state) };
    case 'analytics':
      return { ...base, ...pnlContext(state) };
    default:
      return base;
  }
}
