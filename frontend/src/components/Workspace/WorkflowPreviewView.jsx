import { useMemo } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { flattenSources } from '../../data/mockData.js';
import { processFinanceSources, financeExceptionToUi } from '../../services/api/financeApi.js';
import Button from '../shared/Button.jsx';
import { ChevronRightIcon } from '../shared/icons.jsx';

export default function WorkflowPreviewView() {
  const { state, dispatch } = useWorkspace();
  const workflow = state.proposedWorkflow;
  const realInputs = useMemo(() => {
    const selected = state.realUploadedSources.filter((source) => state.selectedSources.includes(source.id));
    const byType = (type) => selected.find((source) => source.backendRecord?.source_type === type && source.backendRecord?.status === 'ready');
    return {
      bank: byType('bank_statement'),
      coa: byType('chart_of_accounts'),
      rules: byType('mapping_rules'),
    };
  }, [state.realUploadedSources, state.selectedSources]);

  if (!workflow) return null;

  const selectedSourceTitles = [...state.realUploadedSources, ...flattenSources()]
    .filter((s) => state.selectedSources.includes(s.id))
    .map((s) => s.title);

  const missing = [
    !realInputs.bank ? 'Bank Statement' : null,
    !realInputs.coa ? 'Chart of Accounts' : null,
    !realInputs.rules ? 'Mapping Rules' : null,
  ].filter(Boolean);
  const processing = state.financeProcessingStatus === 'running';

  async function runRealProcessing() {
    if (missing.length) return;
    dispatch({ type: 'FINANCE_PROCESS_STARTED' });
    try {
      const result = await processFinanceSources({
        bankStatementId: realInputs.bank.id,
        chartOfAccountsId: realInputs.coa.id,
        mappingRulesId: realInputs.rules.id,
      });
      dispatch({
        type: 'FINANCE_PROCESS_SUCCEEDED',
        result,
        exceptions: (result.exceptions || []).map(financeExceptionToUi),
      });
    } catch (error) {
      dispatch({
        type: 'FINANCE_PROCESS_FAILED',
        error: error instanceof Error ? error.message : 'Deterministic finance processing failed.',
      });
    }
  }

  return (
    <div className="fi-center-view fi-workflow-view">
      <div className="fi-workflow-view__head">
        <span className="fi-eyebrow">Workflow Preview · Controlled finance workflow</span>
        <h1>Analysis Request</h1>
        <p className="fi-user-request">“{state.userRequest}”</p>
      </div>

      <section className="fi-workflow-card">
        <h3>Goal</h3>
        <p>{workflow.goal}</p>
      </section>

      <section className="fi-workflow-card">
        <h3>Sources</h3>
        <ul className="fi-bullet-list">
          {selectedSourceTitles.map((title) => <li key={title}>{title}</li>)}
        </ul>
        <div className={`fi-v5b-readiness ${missing.length ? 'is-missing' : 'is-ready'}`}>
          <strong>{missing.length ? 'Required inputs are missing' : 'Required inputs are ready'}</strong>
          <span>
            {missing.length
              ? `Select one Ready real upload for: ${missing.join(', ')}.`
              : 'Bank Statement + Chart of Accounts + Mapping Rules are ready for the approved finance workflow.'}
          </span>
        </div>
      </section>

      <div className="fi-workflow-columns">
        <section className="fi-workflow-card">
          <h3>Human</h3>
          <p className="fi-muted fi-workflow-card__sub">What Finance controls</p>
          <ul className="fi-bullet-list">{workflow.human.map((line) => <li key={line}>{line}</li>)}</ul>
        </section>
        <section className="fi-workflow-card">
          <h3>CloFast</h3>
          <p className="fi-muted fi-workflow-card__sub">What CloFast handles</p>
          <ul className="fi-bullet-list">
            <li>Normalize uploaded bank transactions</li>
            <li>Apply approved mapping rules by priority</li>
            <li>Validate mapped accounts against the uploaded COA</li>
            <li>Generate real exceptions, P&amp;L and proposed bank-to-GL movements</li>
          </ul>
        </section>
      </div>

      <section className="fi-workflow-card">
        <h3>Workflow</h3>
        <ol className="fi-numbered-list">{workflow.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>

      <div className="fi-workflow-actions">
        <Button variant="primary" disabled={missing.length > 0 || processing} onClick={runRealProcessing}>
          {processing ? 'Processing…' : 'Run workflow'} {!processing ? <ChevronRightIcon width={14} height={14} /> : null}
        </Button>
        <Button variant="secondary" onClick={() => dispatch({ type: 'SET_ASSISTANT_EXPANDED', expanded: true })}>Edit in Chat</Button>
        <Button variant="ghost" onClick={() => dispatch({ type: 'CANCEL_WORKFLOW' })}>Cancel</Button>
      </div>
      {state.financeProcessingError ? <p className="fi-v5b-error">{state.financeProcessingError}</p> : null}
    </div>
  );
}
