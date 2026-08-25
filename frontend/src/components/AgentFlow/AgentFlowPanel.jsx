import { Check, Circle, Database, Pause, PencilSimple, Play, WarningCircle } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Button from '../shared/Button.jsx';
import TypeTag from '../shared/TypeTag.jsx';
import AgentFlowEditor from './AgentFlowEditor.jsx';

export default function AgentFlowPanel() {
  const { state, dispatch } = useWorkspace();
  const status = state.workflowStatus;
  const steps = state.flowSteps;
  const reviewCount = state.exceptions.filter((item) => item.status === 'Needs Review').length;
  const currentIndex = status === 'needsReview' || status === 'complete'
    ? steps.length
    : Math.max(0, state.workStepIndex);
  const runTitle = state.analysisPlan?.title || state.proposedWorkflow?.goal || state.activeRun.name;

  const statusLabel = status === 'needsReview'
    ? 'Processed — Review Required'
    : status === 'complete'
      ? 'Processed — Complete'
      : status === 'paused'
        ? 'Paused'
        : status === 'failed'
          ? 'Failed'
          : 'Running';

  return (
    <div className="cf-flow-panel cf-v2-flow-panel">
      <section className={`cf-flow-summary is-${status}`} role="status" aria-live="polite" aria-atomic="true">
        <div className="cf-flow-summary__status">
          {status === 'needsReview' ? <WarningCircle size={20} weight="fill" /> : <Circle size={14} weight="fill" />}
          <span>{statusLabel}</span>
        </div>
        <h3>{runTitle}</h3>
        <small className="cf-v23-flow-scope">{state.runScope.entity} · {state.runScope.reportingPeriod} · {state.runScope.runId}</small>
        <p>
          {status === 'needsReview'
            ? `${reviewCount} exception${reviewCount === 1 ? '' : 's'} require Finance review.`
            : status === 'complete'
              ? 'All automated steps completed with no unresolved exceptions.'
              : status === 'failed'
                ? `Step ${Math.min(steps.length, Math.max(1, currentIndex + 1))} failed. Completed steps are preserved.`
                : `Step ${Math.min(steps.length, Math.max(1, currentIndex + 1))} of ${steps.length}`}
        </p>
        <div className="cf-flow-summary__actions">
          {status === 'running' ? <Button size="sm" variant="secondary" icon={<Pause size={15} />} onClick={() => dispatch({ type: 'PAUSE_FLOW' })}>Pause</Button> : null}
          {status === 'paused' ? <><Button size="sm" variant="primary" icon={<Play size={15} />} onClick={() => dispatch({ type: 'RESUME_FLOW' })}>Resume</Button><Button size="sm" variant="secondary" icon={<PencilSimple size={15} />} onClick={() => dispatch({ type: 'OPEN_FLOW_EDITOR' })}>Edit flow</Button></> : null}
          {status === 'needsReview' ? (
            <>
              <Button size="sm" variant="primary" onClick={() => dispatch({ type: 'SET_MODE_KEEP_FLOW', mode: 'exceptions' })}>Review exceptions</Button>
              <Button size="sm" variant="secondary" onClick={() => dispatch({ type: 'SET_MODE_KEEP_FLOW', mode: 'overview' })}>View overview</Button>
              <Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'ASK_CLOFAST_KEEP_FLOW' })}>Ask CloFast</Button>
            </>
          ) : null}
          {status === 'complete' ? <Button size="sm" variant="primary" onClick={() => dispatch({ type: 'SET_MODE_KEEP_FLOW', mode: state.analysisPlan?.destination || 'overview' })}>View results</Button> : null}
        </div>
      </section>

      {status === 'failed' ? <section className="cf-v23-flow-failure" aria-label="Failed flow recovery"><header><WarningCircle size={20} weight="fill" /><div><span>FAILED STEP</span><h3>{steps[currentIndex]?.label}</h3></div></header><dl><div><dt>Failure category</dt><dd>{state.flowFailure?.category || 'Source unavailable'}</dd></div><div><dt>Explanation</dt><dd>{state.flowFailure?.explanation || 'The selected source could not be read for the confirmed scope.'}</dd></div><div><dt>Source involved</dt><dd>{state.flowFailure?.source || 'Accounting source'}</dd></div><div><dt>Preserved</dt><dd>{currentIndex} completed step{currentIndex === 1 ? '' : 's'}</dd></div><div><dt>Pending</dt><dd>{steps.length - currentIndex - 1} later step{steps.length - currentIndex - 1 === 1 ? '' : 's'}</dd></div></dl><div><Button size="sm" variant="primary" onClick={() => dispatch({ type: 'RETRY_FAILED_STEP' })}>Retry step</Button><Button size="sm" variant="secondary" icon={<Database size={15} />} onClick={() => dispatch({ type: 'TOGGLE_CONTEXT_PANEL', panel: 'sources' })}>Inspect or replace source</Button><Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'RETURN_TO_PLAN_FROM_FAILURE' })}>Return to Analysis Plan</Button><Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'ASK_CLOFAST_KEEP_FLOW', question: 'Explain this failed Agent Flow step and what I should review.', answer: 'The source could not be read for the confirmed scope. Completed deterministic steps are preserved; inspect the source or retry this step. Required finance steps cannot be skipped.' })}>Ask CloFast to explain</Button></div><p>Failure and retry behavior is a frontend simulation. Required deterministic finance steps cannot be skipped.</p></section> : null}

      <ol className="cf-flow-timeline" aria-label="Agent Flow progress" aria-live="polite">
        {steps.map((step, index) => {
          const disabled = step.enabled === false;
          const complete = index < currentIndex && !disabled;
          const current = !disabled && !['needsReview', 'complete'].includes(status) && index === currentIndex;
          const failed = status === 'failed' && current;
          const waiting = !complete && !current;
          const stateLabel = disabled ? 'Disabled' : complete ? 'Complete' : failed ? 'Failed' : current ? (status === 'paused' ? 'Paused' : 'Running') : 'Pending';
          return (
            <li key={step.id} className={`${complete ? 'is-complete' : ''} ${current ? 'is-current' : ''} ${failed ? 'is-failed' : ''} ${waiting ? 'is-waiting' : ''}`}>
              <div className="cf-flow-timeline__marker">{complete ? <Check size={13} weight="bold" /> : index + 1}</div>
              <div className="cf-flow-timeline__line" aria-hidden="true" />
              <div className="cf-flow-timeline__content">
                <div><strong>{step.label}{state.editedFlowStepIds.includes(step.id) ? <em className="cf-edited-badge">Edited</em> : null}</strong><span>{stateLabel}</span></div>
                <TypeTag type={step.type} />
                {status === 'paused' && index >= currentIndex ? <button type="button" onClick={() => dispatch({ type: 'OPEN_FLOW_EDITOR', stepId: step.id })}>{index === currentIndex ? 'Edit paused step' : 'Edit future step'}</button> : null}
              </div>
            </li>
          );
        })}
        <li className={status === 'needsReview' ? 'is-current needs-review' : status === 'complete' ? 'is-complete' : 'is-waiting'}>
          <div className="cf-flow-timeline__marker">{status === 'complete' ? <Check size={13} weight="bold" /> : 'H'}</div>
          <div className="cf-flow-timeline__content">
            <div><strong>Finance review</strong><span>{status === 'needsReview' ? 'Review required' : status === 'complete' ? 'Complete' : 'Pending'}</span></div>
            <TypeTag type="Human Review" />
          </div>
        </li>
      </ol>
      <p className="cf-prototype-note">Agent Flow timing and editing are frontend simulations. The paced display does not represent live backend streaming. Synthetic financial data and simulated connector states remain clearly labelled.</p>
      <AgentFlowEditor />
    </div>
  );
}
