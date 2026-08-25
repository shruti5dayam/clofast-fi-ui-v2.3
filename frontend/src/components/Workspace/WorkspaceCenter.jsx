import { useEffect, useRef } from 'react';
import { ArrowLeft } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import AskView from './AskView.jsx';
import WorkflowPreviewView from './WorkflowPreviewView.jsx';
import WorkView from './WorkView.jsx';
import ResultView from './ResultView.jsx';
import OverviewView from './OverviewView.jsx';
import WorkbookView from './WorkbookView.jsx';
import TrialBalanceView from './TrialBalanceView.jsx';
import AnalyticsView from './AnalyticsView.jsx';
import CashFlowView from './CashFlowView.jsx';
import ForecastRiskView from './ForecastRiskView.jsx';
import ExceptionsView from './ExceptionsView.jsx';
import AuditTrailView from './AuditTrailView.jsx';
import TemplateRoadmapView from './TemplateRoadmapView.jsx';
import OutputPreviewView from './OutputPreviewView.jsx';
import PersistentAssistant from '../Assistant/PersistentAssistant.jsx';
import ContextualQuickActions from './ContextualQuickActions.jsx';

const VIEWS = {
  ask: AskView,
  workflowPreview: WorkflowPreviewView,
  templateRoadmap: TemplateRoadmapView,
  work: WorkView,
  result: ResultView,
  overview: OverviewView,
  workbook: WorkbookView,
  pnl: ResultView,
  trialBalance: TrialBalanceView,
  analytics: AnalyticsView,
  cashFlow: CashFlowView,
  forecastRisk: ForecastRiskView,
  exceptions: ExceptionsView,
  auditTrail: AuditTrailView,
  outputPreview: OutputPreviewView,
};

const BACK_ENABLED_MODES = new Set([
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
]);

const WIDE_MODES = new Set(['workbook', 'templateRoadmap']);

export default function WorkspaceCenter() {
  const { state, dispatch } = useWorkspace();
  const scrollRef = useRef(null);
  const View = VIEWS[state.currentWorkspaceMode] || AskView;
  const showBack = BACK_ENABLED_MODES.has(state.currentWorkspaceMode);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [state.currentWorkspaceMode]);

  useEffect(() => {
    if (state.workflowStatus !== 'running') return undefined;
    const timer = window.setTimeout(() => dispatch({ type: 'ADVANCE_WORK_STEP' }), state.flowPresentationDelay || 1500);
    return () => window.clearTimeout(timer);
  }, [state.workflowStatus, state.workStepIndex, state.flowPresentationDelay, dispatch]);

  return (
    <main className="fi-workspace-center" aria-label="Financial workspace">
      <div className="fi-workspace-center__scroll" ref={scrollRef}>
        {showBack ? (
          <div className={`cf-center-backbar ${WIDE_MODES.has(state.currentWorkspaceMode) ? 'is-wide' : ''}`}>
            <button type="button" className="cf-center-back" onClick={() => dispatch({ type: 'GO_BACK_CENTER' })}>
              <ArrowLeft size={16} weight="bold" />
              Back to Workspace
            </button>
          </div>
        ) : null}
        <ContextualQuickActions />
        <View />
      </div>
      <PersistentAssistant />
    </main>
  );
}
