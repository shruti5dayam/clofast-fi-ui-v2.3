import { useEffect, useMemo, useState } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { EXECUTION_STEPS } from '../../data/mockData.js';

const FLOW_STEPS = [
  ...EXECUTION_STEPS,
  { id: 'flow-human-review', label: 'Finance review', type: 'Human Review' },
  { id: 'flow-final-output', label: 'Generate final approved outputs', type: 'Deterministic' },
];
import Button from '../shared/Button.jsx';
import TypeTag from '../shared/TypeTag.jsx';
import StatusChip from '../shared/StatusChip.jsx';
import { CheckIcon, ChevronRightIcon, CloseIcon } from '../shared/icons.jsx';

function labelForStatus(status) {
  if (status === 'needsReview') return 'Needs Review';
  if (status === 'paused') return 'Paused';
  if (status === 'complete') return 'Complete';
  return 'Running';
}

export default function FloatingAgentFlow() {
  const { state, dispatch } = useWorkspace();
  const [editMode, setEditMode] = useState(false);
  const visible = ['running', 'paused', 'needsReview'].includes(state.workflowStatus);

  useEffect(() => {
    if (!visible || state.workflowStatus !== 'running') return undefined;
    const timer = window.setTimeout(() => dispatch({ type: 'ADVANCE_WORK_STEP' }), 900);
    return () => window.clearTimeout(timer);
  }, [visible, state.workflowStatus, state.workStepIndex, dispatch]);

  const currentIndex = state.workflowStatus === 'needsReview'
    ? EXECUTION_STEPS.length
    : Math.max(0, Math.min(state.workStepIndex, EXECUTION_STEPS.length - 1));
  const currentStep = FLOW_STEPS[currentIndex];
  const progressLabel = `${Math.min(currentIndex + 1, FLOW_STEPS.length)} / ${FLOW_STEPS.length}`;
  const statusLabel = labelForStatus(state.workflowStatus);
  const agentLabel = state.activeAgent === 'reconciliation' ? 'Reconciliation' : 'Financial Intelligence';
  const needsReviewCount = useMemo(() => state.exceptions.filter((item) => item.status === 'Needs Review').length, [state.exceptions]);

  if (!visible) return null;

  if (!state.flowExpanded) {
    return (
      <div className="fi-flow-float fi-flow-float--collapsed" aria-label="Active agent flow">
        <div className="fi-flow-spine" aria-hidden="true">
          {FLOW_STEPS.slice(0, 5).map((step, index) => (
            <span key={step.id} className={`fi-flow-spine__dot ${index < currentIndex ? 'is-complete' : index === currentIndex ? 'is-current' : ''}`} />
          ))}
          <span className="fi-flow-spine__arrow">→</span>
        </div>
        <button type="button" className="fi-flow-float__summary" onClick={() => dispatch({ type: 'SET_FLOW_EXPANDED', expanded: true })}>
          <span className="fi-eyebrow">{agentLabel}</span>
          <strong>{state.proposedWorkflow?.goal || state.activeRun.name}</strong>
          <small>{statusLabel} · Step {progressLabel}</small>
        </button>
        {state.workflowStatus === 'needsReview' ? (
          <button type="button" className="fi-flow-float__control" title="Review required" onClick={() => dispatch({ type: 'SET_FLOW_EXPANDED', expanded: true })}>!</button>
        ) : (
          <button
            type="button"
            className="fi-flow-float__control"
            title={state.workflowStatus === 'paused' ? 'Resume flow' : 'Pause flow'}
            onClick={() => dispatch({ type: state.workflowStatus === 'paused' ? 'RESUME_FLOW' : 'PAUSE_FLOW' })}
          >
            {state.workflowStatus === 'paused' ? '▶' : 'Ⅱ'}
          </button>
        )}
        <button type="button" className="fi-icon-btn" title="Expand Agent Flow" onClick={() => dispatch({ type: 'SET_FLOW_EXPANDED', expanded: true })}>
          <ChevronRightIcon width={15} height={15} />
        </button>
      </div>
    );
  }

  return (
    <aside className="fi-flow-drawer" aria-label="Agent Flow detail">
      <div className="fi-flow-drawer__head">
        <div>
          <span className="fi-eyebrow">ACTIVE AGENT FLOW</span>
          <h3>{agentLabel}</h3>
          <p className="fi-muted">{state.activeRun.name}</p>
        </div>
        <button type="button" className="fi-icon-btn" aria-label="Collapse Agent Flow" onClick={() => dispatch({ type: 'SET_FLOW_EXPANDED', expanded: false })}>
          <CloseIcon width={15} height={15} />
        </button>
      </div>

      <div className="fi-flow-drawer__status">
        <StatusChip status={statusLabel} />
        <span>Step {progressLabel}</span>
        <strong>{currentStep?.label}</strong>
      </div>

      <div className="fi-flow-drawer__actions">
        {state.workflowStatus === 'paused' ? (
          <Button variant="primary" size="sm" onClick={() => dispatch({ type: 'RESUME_FLOW' })}>Resume</Button>
        ) : state.workflowStatus === 'running' ? (
          <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'PAUSE_FLOW' })}>Pause Flow</Button>
        ) : null}
        <Button variant="ghost" size="sm" onClick={() => setEditMode((value) => !value)} disabled={state.workflowStatus !== 'paused'}>
          {editMode ? 'Done editing' : 'Edit Flow'}
        </Button>
      </div>

      {state.workflowStatus === 'needsReview' ? (
        <div className="fi-flow-review-callout">
          <strong>Human review required</strong>
          <span>{needsReviewCount} exceptions require Finance review before final outputs are approved.</span>
          <Button variant="primary" size="sm" onClick={() => dispatch({ type: 'SET_MODE', mode: 'exceptions' })}>Review exceptions</Button>
        </div>
      ) : null}

      <ol className="fi-flow-timeline">
        {FLOW_STEPS.map((step, index) => {
          const override = state.flowStepOverrides[step.id];
          const disabled = Boolean(override?.disabled);
          const status = disabled
            ? 'Skipped'
            : index < currentIndex
              ? 'Complete'
              : index === currentIndex
                ? statusLabel
                : 'Waiting';
          const canEdit = editMode && index > currentIndex;
          return (
            <li key={step.id} className={`fi-flow-timeline__item ${index === currentIndex ? 'is-current' : ''} ${disabled ? 'is-disabled' : ''}`}>
              <span className="fi-flow-timeline__marker">{status === 'Complete' ? <CheckIcon width={12} height={12} /> : index + 1}</span>
              <span className="fi-flow-timeline__line" aria-hidden="true" />
              <div className="fi-flow-timeline__content">
                <div className="fi-flow-timeline__title">
                  <strong>{step.label}</strong>
                  <StatusChip status={status} />
                </div>
                <TypeTag type={step.type} />
                <p className="fi-muted">Input → controlled processing → evidence/output for the next step.</p>
                {canEdit ? (
                  <button type="button" className="fi-link-btn" onClick={() => dispatch({ type: 'TOGGLE_FLOW_STEP', stepId: step.id })}>
                    {disabled ? 'Enable future step' : 'Disable optional future step'}
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      {state.workflowStatus === 'needsReview' ? (
        <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'COMPLETE_FLOW' })}>Mark review complete (prototype)</Button>
      ) : null}
    </aside>
  );
}
