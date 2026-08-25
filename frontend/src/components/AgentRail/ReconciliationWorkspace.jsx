import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { SOURCES } from '../../data/mockData.js';
import { findWorkflowTemplate } from '../../data/agentWorkflowCatalog.js';
import Button from '../shared/Button.jsx';
import EmptyState from '../shared/EmptyState.jsx';
import { BookIcon } from '../shared/icons.jsx';

// Representative placeholder for the Reconciliation agent. This is
// intentionally NOT a second complete application — it demonstrates that
// CloFast is a platform of agents and that Reconciliation's approved outputs
// already flow into Financial Intelligence (as Agent Outputs in Sources),
// without building out a full reconciliation workflow in this iteration.
export default function ReconciliationWorkspace() {
  const { state, dispatch } = useWorkspace();
  const selectedWorkflow = state.selectedTemplate ? findWorkflowTemplate(state.selectedTemplate.id) : null;
  const selectedTemplate = selectedWorkflow?.agent.id === 'reconciliation' ? state.selectedTemplate : null;

  return (
    <div className="fi-recon-workspace">
      <div className="fi-recon-workspace__head">
        <span className="fi-agent-orb">
          <BookIcon width={18} height={18} />
        </span>
        <div>
          <span className="fi-eyebrow">Reconciliation Agent · Prototype placeholder</span>
          <h1>Reconciliation</h1>
        </div>
      </div>
      <p className="fi-muted fi-recon-workspace__desc">
        In the full platform, the Reconciliation agent matches POS, third-party delivery and bank records and
        produces approved reconciliation outputs. This iteration represents that agent's workspace only at a
        prototype level — its outputs already exist and are available to Financial Intelligence below.
      </p>

      {selectedTemplate ? (
        <section className="cf-recon-selected-template" aria-label="Selected reconciliation template">
          <span className="fi-eyebrow">TEMPLATE READY · CONFIRMATION REQUIRED</span>
          <h2>{selectedTemplate.name}</h2>
          <p>{selectedTemplate.goal}</p>
          <div>{selectedTemplate.requiredSources.map((source) => <span key={source}>{source}</span>)}</div>
          <small>The template is selected, but no reconciliation workflow has started.</small>
        </section>
      ) : null}

      <section className="fi-workflow-card">
        <h3>Available Reconciliation outputs</h3>
        {SOURCES.agentOutputs.length ? (
          <ul className="fi-recon-output-list">
            {SOURCES.agentOutputs.map((output) => (
              <li key={output.id}>
                <strong>{output.title}</strong>
                <span className="fi-muted">{output.detail.description}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No Reconciliation outputs yet." />
        )}
        <p className="fi-source-note">
          These outputs are already selectable as Agent Outputs sources inside the Financial Intelligence workspace.
        </p>
      </section>

      <Button variant="primary" onClick={() => dispatch({ type: 'SET_ACTIVE_AGENT', agent: 'financial-intelligence' })}>
        Return to Financial Intelligence
      </Button>
    </div>
  );
}
