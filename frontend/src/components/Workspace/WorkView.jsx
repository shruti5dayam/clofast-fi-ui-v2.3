import { useEffect } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { EXECUTION_STEPS } from '../../data/mockData.js';
import TypeTag from '../shared/TypeTag.jsx';
import { CheckIcon } from '../shared/icons.jsx';

export default function WorkView() {
  const { state, dispatch } = useWorkspace();

  useEffect(() => {
    if (state.currentWorkspaceMode !== 'work' || state.workflowStatus !== 'running') return undefined;
    const timer = setTimeout(() => dispatch({ type: 'ADVANCE_WORK_STEP' }), 550);
    return () => clearTimeout(timer);
  }, [state.currentWorkspaceMode, state.workflowStatus, state.workStepIndex, dispatch]);

  return (
    <div className="fi-center-view fi-work-view">
      <div className="fi-work-view__head">
        <span className="fi-eyebrow">Work</span>
        <h1>Running the proposed workflow</h1>
        <p className="fi-muted">CloFast is processing {state.activeRun.name}. This is a simulated, prototype-level run.</p>
      </div>

      <ol className="fi-step-list">
        {EXECUTION_STEPS.map((step, index) => {
          const status =
            index < state.workStepIndex ? 'Complete' : index === state.workStepIndex ? 'Running' : 'Waiting';
          return (
            <li key={step.id} className={`fi-step-row fi-step-row--${status.toLowerCase()}`}>
              <span className="fi-step-row__marker" aria-hidden="true">
                {status === 'Complete' ? <CheckIcon width={13} height={13} /> : index + 1}
              </span>
              <span className="fi-step-row__label">{step.label}</span>
              <TypeTag type={step.type} />
              <span className={`fi-step-row__status fi-step-row__status--${status.toLowerCase()}`}>{status}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
