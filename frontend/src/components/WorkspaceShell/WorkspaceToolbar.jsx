import { useRef } from 'react';
import {
  CaretDown,
  ChartLineUp,
  Files,
  FlowArrow,
  FolderOpen,
  SquaresFour,
  WarningCircle,
} from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { V2_EXECUTION_STEPS, V2_OUTPUTS } from '../../data/v2DemoData.js';
import ModulesLauncher from './ModulesLauncher.jsx';

export default function WorkspaceToolbar() {
  const { state, dispatch } = useWorkspace();
  const moduleTriggerRef = useRef(null);
  const reviewCount = state.exceptions.filter((item) => item.status === 'Needs Review').length;
  const flowVisible = ['running', 'paused', 'needsReview'].includes(state.workflowStatus);
  const moduleLabel = state.currentWorkspaceMode === 'ask'
    ? 'Workspace Home'
    : state.currentWorkspaceMode === 'result'
      ? 'P&L'
      : state.currentWorkspaceMode === 'trialBalance'
        ? 'Proposed Trial Balance'
        : state.currentWorkspaceMode === 'cashFlow'
          ? 'Cash Flow'
          : state.currentWorkspaceMode === 'forecastRisk'
            ? 'Forecast & Risk'
        : state.currentWorkspaceMode === 'auditTrail'
          ? 'Audit Trail'
          : state.currentWorkspaceMode.replace(/([A-Z])/g, ' $1').replace(/^./, (value) => value.toUpperCase());

  function togglePanel(panel) {
    dispatch({ type: 'TOGGLE_CONTEXT_PANEL', panel });
  }

  return (
    <div className="cf-workspace-toolbar" aria-label="Financial Intelligence workspace tools">
      <div className="cf-workspace-toolbar__group">
        <button
          type="button"
          className={`cf-toolbar-trigger ${state.activeContextPanel === 'sources' ? 'is-active' : ''}`}
          onClick={() => togglePanel('sources')}
          aria-expanded={state.activeContextPanel === 'sources'}
        >
          <FolderOpen size={17} /><span>Sources</span><strong>{state.selectedSources.length}</strong><CaretDown size={13} />
        </button>
        <button
          type="button"
          className={`cf-toolbar-trigger ${state.activeContextPanel === 'templates' ? 'is-active' : ''}`}
          onClick={() => togglePanel('templates')}
          aria-expanded={state.activeContextPanel === 'templates'}
        >
          <Files size={17} /><span>Templates</span><CaretDown size={13} />
        </button>
        {flowVisible ? (
          <button
            type="button"
            className={`cf-toolbar-trigger cf-toolbar-trigger--flow ${state.activeContextPanel === 'flow' ? 'is-active' : ''} ${state.workflowStatus === 'needsReview' ? 'needs-review' : ''}`}
            onClick={() => togglePanel('flow')}
            aria-expanded={state.activeContextPanel === 'flow'}
          >
            {state.workflowStatus === 'needsReview' ? <WarningCircle size={17} weight="fill" /> : <FlowArrow size={17} />}
            <span>{state.workflowStatus === 'needsReview' ? 'Review required' : `Flow · ${state.workflowStatus}`}</span>
            <strong>{state.workflowStatus === 'needsReview' ? reviewCount : `${Math.max(1, state.workStepIndex + 1)}/${V2_EXECUTION_STEPS.length}`}</strong>
          </button>
        ) : null}
      </div>

      <div className="cf-workspace-toolbar__context">
        <ChartLineUp size={16} />
        <span>{state.activeRun.name}</span>
      </div>

      <div className="cf-workspace-toolbar__group cf-workspace-toolbar__group--right">
        <div className="cf-module-launcher-wrap">
          <button
            ref={moduleTriggerRef}
            type="button"
            className={`cf-toolbar-trigger ${state.modulesLauncherOpen ? 'is-active' : ''}`}
            onClick={() => dispatch({ type: 'TOGGLE_MODULES_LAUNCHER' })}
            aria-expanded={state.modulesLauncherOpen}
          >
            <SquaresFour size={17} /><span>Modules: {moduleLabel}</span><CaretDown size={13} />
          </button>
          <ModulesLauncher anchorRef={moduleTriggerRef} />
        </div>
        <button
          type="button"
          className={`cf-toolbar-trigger ${state.outputsDrawerOpen ? 'is-active' : ''}`}
          onClick={() => dispatch({ type: 'TOGGLE_OUTPUTS_DRAWER' })}
          aria-expanded={state.outputsDrawerOpen}
        >
          <Files size={17} /><span>Outputs</span><strong>{V2_OUTPUTS.length}</strong>
        </button>
      </div>
    </div>
  );
}
