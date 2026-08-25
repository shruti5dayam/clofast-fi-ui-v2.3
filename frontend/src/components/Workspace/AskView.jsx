import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bank,
  CaretDown,
  Check,
  CheckCircle,
  Database,
  Files,
  FlowArrow,
  PencilSimple,
  Play,
  Sparkle,
  WarningCircle,
} from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import {
  V2_PRIMARY_REQUEST,
  getContextualPrompts,
} from '../../data/v2DemoData.js';
import { V23_CONNECTED_DATA } from '../../data/v23DemoData.js';
import Button from '../shared/Button.jsx';
import Modal from '../shared/Modal.jsx';
import AdminContextPanel from './AdminContextPanel.jsx';

const DATA_ICONS = {
  bank: Bank,
  quickbooks: Database,
  reconciliation: FlowArrow,
  mapping: Files,
};

function ConnectedData({ expanded, dispatch }) {
  return (
    <section className={`cf-v2-connected ${expanded ? 'is-expanded' : ''}`} aria-label="Connected data">
      <button type="button" className="cf-v2-connected__toggle" aria-expanded={expanded} aria-controls="connected-data-details" onClick={() => dispatch({ type: 'TOGGLE_CONNECTED_DATA' })}>
        <span><Database size={18} weight="duotone" /><strong>Connected data</strong></span>
        <small>2 connected · 1 mocked · 1 available</small>
        <CaretDown size={17} weight="bold" aria-hidden="true" />
      </button>
      {expanded ? (
        <div id="connected-data-details" className="cf-v2-connected__details">
          <div className="cf-v2-connected__grid">
            {V23_CONNECTED_DATA.map((item) => {
              const Icon = DATA_ICONS[item.id] || Database;
              return (
                <button key={item.id} type="button" onClick={() => dispatch({ type: 'OPEN_CONNECTED_SOURCE', sourceId: item.id })}>
                  <span className="cf-v2-connected__icon"><Icon size={18} weight="duotone" /></span>
                  <span><strong>{item.label}</strong><small>{item.detail}</small><small>{item.status} · {item.dataThrough === 'Current configuration' ? item.dataThrough : `Data through ${item.dataThrough}`} · {item.lastRefresh}</small><small>{item.version} · {item.approval} · {item.classification}</small></span>
                  <em className={`is-${item.tone}`}>{item.status}</em>
                </button>
              );
            })}
          </div>
          <p className="cf-v2-demo-note">Connector availability is represented with demo states. QuickBooks data is simulated; no live financial connection is active.</p>
        </div>
      ) : null}
    </section>
  );
}

function ListField({ label, values, editing, onChange, className = '' }) {
  if (editing) {
    return (
      <label className={`cf-v21-plan-field ${className}`}>
        <span>{label}</span>
        <textarea rows="3" value={(values || []).join('\n')} onChange={(event) => onChange(event.target.value.split('\n').map((item) => item.trim()).filter(Boolean))} />
      </label>
    );
  }
  return <section className={`cf-v21-plan-list ${className}`}><h3>{label}</h3><ul>{(values || []).map((item) => <li key={item}>{item}</li>)}</ul></section>;
}

function missingSourceMeta(source) {
  const simulated = /mock|simulat/i.test(source);
  const [name] = source.split(/\s+—\s+/);
  let impact = 'Output confidence may be limited until this source is reviewed.';
  if (/QuickBooks/i.test(source)) impact = 'Transaction-level accounting evidence is limited in this frontend demonstration.';
  if (/POS/i.test(source)) impact = 'Sales comparisons are synthetic in this frontend demonstration.';
  return { name, status: simulated ? 'SIMULATED' : 'MISSING', simulated, impact };
}

function AnalysisPlan({ plan, editing, dispatch, onRun, workflowStatus }) {
  const locked = ['running', 'paused', 'rerunning'].includes(workflowStatus);
  const completed = ['complete', 'needsReview'].includes(workflowStatus);
  const connectedCount = plan.sources.filter((source) => source.tone === 'connected').length;
  const simulatedCount = plan.sources.filter((source) => source.tone === 'mocked').length + (plan.missingSources || []).filter((source) => /mock|simulat/i.test(source)).length;
  function update(changes) {
    dispatch({ type: 'UPDATE_ANALYSIS_PLAN', changes });
  }

  return (
    <section className="cf-v2-plan" aria-label={`${plan.title} analysis plan`}>
      <header className="cf-v2-plan__head">
        <div>
          <span className="fi-eyebrow"><Sparkle size={13} weight="fill" /> CLOFAST ANALYSIS PLAN</span>
          <h2>{plan.title}</h2>
          <p>CloFast resolved the requested scope and available demo evidence. Confirm before anything runs.</p>
        </div>
        {editing ? (
          <label className="cf-v21-inline-field"><span>Estimated duration</span><input value={plan.estimate} onChange={(event) => update({ estimate: event.target.value })} /></label>
        ) : <span className="cf-v2-plan__estimate">{plan.estimate}</span>}
      </header>

      <div className="cf-v23-readiness" role="status">
        <CheckCircle size={17} weight="fill" />
        <strong>{locked ? 'Confirmed plan locked' : completed ? 'Completed version preserved' : 'Ready to run'}</strong>
        <span>{connectedCount} connected · {simulatedCount} simulated · {(plan.reviewPoints || []).length} human-review points</span>
      </div>

      <div className="cf-v2-plan__body">
        <div className="cf-v23-plan-column is-scope">
          <section className="cf-v2-plan__scope">
            <h3>Entity and period</h3>
            {editing ? (
              <>
                <label><span>Entity</span><input value={plan.entity} onChange={(event) => update({ entity: event.target.value })} /></label>
                <label><span>Period</span><input value={plan.period} onChange={(event) => update({ period: event.target.value })} /></label>
              </>
            ) : plan.scope.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}
            <h3>User intent</h3>
            {editing ? <textarea rows="4" value={plan.intent} onChange={(event) => update({ intent: event.target.value, request: event.target.value })} /> : <p>{plan.intent}</p>}
          </section>
          <ListField className="cf-v23-plan-section is-workflow" label="Workflow" values={plan.workflow} editing={editing} onChange={(workflow) => update({ workflow })} />
        </div>

        <div className="cf-v23-plan-column is-impact">
          <section className="cf-v2-plan__sources cf-v23-plan-section">
            <h3>Required sources</h3>
            <ul className="cf-v23-required-sources">
              {plan.sources.map((source) => (
                <li key={source.name}><button type="button" className="cf-v23-plan-source" onClick={() => dispatch({ type: 'TOGGLE_CONTEXT_PANEL', panel: 'sources' })}><span className={`cf-v23-plan-source__status is-${source.tone}`}><Check size={12} weight="bold" /></span><span className="cf-v23-plan-source__copy"><strong>{source.name}</strong><small>{source.detail}</small></span></button></li>
              ))}
            </ul>
          </section>

          <section className="cf-v23-plan-section cf-v23-missing-sources">
            <h3>Missing or mocked sources</h3>
            {editing ? <textarea rows="3" value={(plan.missingSources || []).join('\n')} onChange={(event) => update({ missingSources: event.target.value.split('\n').map((item) => item.trim()).filter(Boolean) })} /> : <ul className="cf-v21-missing-list">{(plan.missingSources || []).map((source) => { const item = missingSourceMeta(source); return <li key={source}><WarningCircle size={16} weight="fill" aria-hidden="true" /><span className="cf-v23-missing-source__copy"><strong>{item.name}</strong><em className={item.simulated ? 'is-simulated' : 'is-missing'}>{item.status}</em><small>{item.impact}</small></span></li>; })}</ul>}
          </section>

          <ListField className="cf-v23-plan-section is-limitations" label="Source/output limitations" values={plan.assumptions} editing={editing} onChange={(assumptions) => update({ assumptions })} />
          <ListField className="cf-v23-plan-section is-outputs" label="Planned outputs" values={plan.outputs} editing={editing} onChange={(outputs) => update({ outputs })} />
          <ListField className="cf-v23-plan-section is-review" label="Human-review points" values={plan.reviewPoints} editing={editing} onChange={(reviewPoints) => update({ reviewPoints })} />
        </div>
      </div>

      <footer className="cf-v2-plan__actions">
        <div className="cf-v2-plan__action-buttons">
          {!completed ? <span title={locked ? 'The confirmed plan is read-only while the Agent Flow is active.' : ''}><Button variant="primary" icon={<Play size={16} weight="fill" />} onClick={onRun} disabled={editing || locked}>{locked ? 'Analysis running' : 'Run analysis'}</Button></span> : <Button variant="primary" icon={<Play size={16} weight="fill" />} onClick={() => dispatch({ type: 'OPEN_RERUN_MODAL' })}>Run again</Button>}
          {!completed ? <span title={locked ? 'Pause or cancel the active run before creating a revised plan.' : ''}><Button variant="secondary" icon={<PencilSimple size={16} />} disabled={locked} onClick={() => dispatch({ type: 'SET_ANALYSIS_PLAN_EDITING', editing: !editing })}>{editing ? 'Save plan' : 'Edit plan'}</Button></span> : <Button variant="secondary" icon={<PencilSimple size={16} />} onClick={() => dispatch({ type: 'CREATE_REVISED_PLAN' })}>Create revised plan</Button>}
        </div>
        <p>Nothing runs until you confirm. Sources remain available for manual review or replacement.</p>
      </footer>
    </section>
  );
}

function RunNotice({ state, reviewCount, dispatch }) {
  if (state.workflowStatus === 'running' || state.workflowStatus === 'paused') {
    return (
      <section className="cf-v2-run-notice is-running">
        <span><Sparkle size={20} weight="fill" /></span>
        <div><small>AGENT FLOW ACTIVE</small><strong>CloFast is running the confirmed plan</strong><p>Follow progress in the left Agent Flow. This workspace will not jump away when processing finishes.</p></div>
        <Button variant="secondary" onClick={() => dispatch({ type: 'TOGGLE_CONTEXT_PANEL', panel: 'flow' })}>View Agent Flow</Button>
      </section>
    );
  }
  if (state.workflowStatus === 'needsReview') {
    return (
      <section className="cf-v2-run-notice is-review">
        <span><WarningCircle size={20} weight="fill" /></span>
        <div><small>PROCESSED · REVIEW REQUIRED</small><strong>Your financial review is complete — {reviewCount} item{reviewCount === 1 ? '' : 's'} need review</strong><p>The outputs are ready for Finance review. Agent Flow remains available until you close it.</p></div>
        <Button variant="primary" onClick={() => dispatch({ type: 'SET_MODE_KEEP_FLOW', mode: 'exceptions' })}>Review {reviewCount} exception{reviewCount === 1 ? '' : 's'} <ArrowRight size={15} /></Button>
      </section>
    );
  }
  if (state.workflowStatus === 'complete') {
    return (
      <section className="cf-v2-run-notice is-complete">
        <span><CheckCircle size={20} weight="fill" /></span>
        <div><small>PROCESSED</small><strong>Your financial review is complete</strong><p>Open Overview to inspect the completed run and generated outputs.</p></div>
        <Button variant="primary" onClick={() => dispatch({ type: 'SET_MODE_KEEP_FLOW', mode: 'overview' })}>View overview <ArrowRight size={15} /></Button>
      </section>
    );
  }
  return null;
}

export default function AskView() {
  const { state, dispatch } = useWorkspace();
  const [draft, setDraft] = useState(state.userRequest || V2_PRIMARY_REQUEST);
  const reviewCount = state.exceptions.filter((item) => item.status === 'Needs Review').length;
  const suggestedPrompts = getContextualPrompts(state);

  useEffect(() => {
    if (state.analysisPlanEditing) setDraft(state.analysisPlan?.request || state.userRequest || V2_PRIMARY_REQUEST);
  }, [state.analysisPlanEditing, state.analysisPlan, state.userRequest]);

  function preparePlan(event) {
    event?.preventDefault();
    if (!draft.trim()) return;
    dispatch({ type: 'CREATE_ANALYSIS_PLAN', text: draft.trim() });
  }

  function choosePrompt(prompt) {
    setDraft(prompt);
    dispatch({ type: 'PREFILL_ASSISTANT_COMPOSER', text: prompt, expand: true });
  }

  return (
    <div className="fi-center-view cf-workspace-home cf-v2-workspace-home">
      {state.roleView === 'Admin' ? <AdminContextPanel /> : null}

      <RunNotice state={state} reviewCount={reviewCount} dispatch={dispatch} />

      <section className="cf-v2-intent">
        <div className="cf-v2-intent__intro">
          <span className="cf-v2-intent__orb"><Sparkle size={22} weight="fill" /></span>
          <div><span className="fi-eyebrow">ASK CLOFAST</span><h1>What would you like CloFast to analyze?</h1><p>Describe the financial outcome. CloFast will resolve available evidence, propose a controlled workflow and ask for confirmation before running.</p></div>
        </div>
        <form className="cf-v2-intent__form" onSubmit={preparePlan}>
          <label htmlFor="v2-intent-request">Financial analysis request</label>
          <textarea id="v2-intent-request" rows="4" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <div className="cf-v2-intent__form-actions">
            <span>Use plain language. You can review or replace resolved sources before running.</span>
            <Button type="submit" variant="primary" icon={<Sparkle size={16} weight="fill" />}>{state.analysisPlanEditing ? 'Update plan' : 'Create analysis plan'}</Button>
          </div>
        </form>
        {!state.analysisPlan ? <p className="cf-v23-new-scope-note"><WarningCircle size={15} />This request will create a new June 2026 review for Store 14.</p> : null}
        <div className="cf-v2-suggestions" aria-label="Suggested requests">
          <span>Suggested prompts</span>
          <div>{suggestedPrompts.map((prompt) => <button type="button" key={prompt} onClick={() => choosePrompt(prompt)}><Sparkle size={13} />{prompt}</button>)}</div>
          <small>Choose a suggestion to place it in the assistant composer. It will not run until you review and send it.</small>
        </div>
      </section>

      <ConnectedData expanded={state.connectedDataExpanded} dispatch={dispatch} />

      {state.analysisPlan ? (
        <AnalysisPlan
          plan={state.analysisPlan}
          editing={state.analysisPlanEditing}
          dispatch={dispatch}
          onRun={() => dispatch({ type: 'RUN_ANALYSIS_PLAN' })}
          workflowStatus={state.workflowStatus}
        />
      ) : null}
      {state.rerunModalOpen ? (
        <Modal title="Run analysis again?" subtitle="Frontend demonstration · versioned rerun" onClose={() => dispatch({ type: 'CLOSE_RERUN_MODAL' })} footer={<><Button variant="ghost" onClick={() => dispatch({ type: 'CLOSE_RERUN_MODAL' })}>Cancel</Button><Button variant="primary" onClick={() => dispatch({ type: 'CONFIRM_RERUN' })}>Run again</Button></>}>
          <p>A new frontend run version will be created using the same confirmed plan and current sources.</p>
          <ul className="cf-v23-modal-list"><li>Current outputs and review decisions remain represented in version history.</li><li>New outputs will use version {(state.runScope.outputVersion || 1) + 1}.</li><li>Create a revised plan instead if the entity, period, sources or instructions must change.</li></ul>
        </Modal>
      ) : null}
    </div>
  );
}
