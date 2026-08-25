import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { AGENT_FLOW_STEPS } from '../../data/mockData.js';
import TypeTag from '../shared/TypeTag.jsx';
import StatusChip from '../shared/StatusChip.jsx';

function resolveStatus(step, needsReview) {
  if (step.status === 'dynamic-review') return needsReview > 0 ? 'Needs Review' : 'Complete';
  if (step.status === 'dynamic-outputs') return needsReview > 0 ? 'Waiting' : 'Complete';
  return step.status;
}

export default function AgentFlowView() {
  const { state, dispatch } = useWorkspace();
  const needsReview = state.exceptions.filter((e) => e.status === 'Needs Review').length;

  return (
    <div className="fi-center-view fi-agent-flow-view">
      <div className="fi-overview-view__head">
        <span className="fi-eyebrow">Agent Flow</span>
        <h1>How CloFast worked this run</h1>
        <p className="fi-muted">Select a step to see inputs, outputs and approval requirements.</p>
      </div>

      <ol className="fi-flow-list">
        {AGENT_FLOW_STEPS.map((step) => {
          const status = resolveStatus(step, needsReview);
          const isSelected = state.selectedAgentStep === step.id;
          return (
            <li key={step.id}>
              <button
                type="button"
                className={`fi-flow-row ${isSelected ? 'is-selected' : ''}`}
                onClick={() => dispatch({ type: 'SELECT_AGENT_STEP', stepId: step.id })}
                aria-expanded={isSelected}
              >
                <span className="fi-flow-row__label">{step.label}</span>
                <TypeTag type={step.type} />
                <StatusChip status={status} />
              </button>
              {isSelected ? (
                <div className="fi-flow-detail">
                  <dl className="fi-detail-list">
                    <div>
                      <dt>Input</dt>
                      <dd>{step.input}</dd>
                    </div>
                    <div>
                      <dt>Output</dt>
                      <dd>{step.output}</dd>
                    </div>
                    <div>
                      <dt>Records processed</dt>
                      <dd>{step.records}</dd>
                    </div>
                    <div>
                      <dt>Rule / tool</dt>
                      <dd>{step.rule}</dd>
                    </div>
                    <div>
                      <dt>AI involvement</dt>
                      <dd>{step.aiInvolvement}</dd>
                    </div>
                    <div>
                      <dt>Exceptions</dt>
                      <dd>{step.exceptions}</dd>
                    </div>
                    <div>
                      <dt>Approval required</dt>
                      <dd>{step.approvalRequired ? 'Yes — Finance review' : 'No'}</dd>
                    </div>
                    <div>
                      <dt>Status</dt>
                      <dd>
                        <StatusChip status={status} />
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
