import { useState } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import RunSelector from './RunSelector.jsx';
import DateFilterControl from './DateFilterControl.jsx';
import RoleSwitcher from './RoleSwitcher.jsx';
import FilterManager from './FilterManager.jsx';
import MoreMenu from './MoreMenu.jsx';
import StatusChip from '../shared/StatusChip.jsx';
import Modal from '../shared/Modal.jsx';

export default function TopBar() {
  const { state } = useWorkspace();
  const [showRunDetails, setShowRunDetails] = useState(false);
  const run = state.activeRun;
  const initials = 'FR';
  const isFinance = state.activeAgent === 'financial-intelligence';
  const agentLabel = isFinance ? 'Financial Intelligence' : 'Reconciliation';

  return (
    <header className="fi-topbar cf-workspace-topbar">
      <div className="fi-topbar__left">
        <div className="fi-topbar__eyebrow">
          <img src="/assets/clofast-logo.png" alt="" className="cf-brand-logo cf-brand-logo--small" />
          <span className="cf-topbar-brand">CLOFAST</span>
          <span className="fi-subtle">/</span>
          <span className="cf-topbar-agent">{agentLabel.toUpperCase()}</span>
        </div>
        {isFinance ? (
          <div className="fi-topbar__run-row">
            <RunSelector />
            <StatusChip status={run.status} />
            <span className="fi-topbar__meta">
              {run.period} · Owner: {run.owner} · Updated {run.updated}
            </span>
          </div>
        ) : <strong className="cf-recon-title">Reconciliation Workspace</strong>}
      </div>

      <div className="fi-topbar__right">
        {isFinance ? <DateFilterControl /> : null}
        <RoleSwitcher />
        {isFinance ? <FilterManager /> : null}
        {isFinance ? <MoreMenu onViewRunDetails={() => setShowRunDetails(true)} /> : null}
        <div className="fi-avatar" title="Finance Reviewer" aria-label="Finance Reviewer">
          {initials}
        </div>
      </div>

      {showRunDetails ? (
        <Modal title={run.name} subtitle="Run details" onClose={() => setShowRunDetails(false)} width={420}>
          <dl className="fi-detail-list">
            <div>
              <dt>Status</dt>
              <dd>
                <StatusChip status={run.status} />
              </dd>
            </div>
            <div>
              <dt>Reporting period</dt>
              <dd>{run.period}</dd>
            </div>
            <div>
              <dt>Owner</dt>
              <dd>{run.owner}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{run.updated}</dd>
            </div>
            <div>
              <dt>Selected sources</dt>
              <dd>{state.selectedSources.length} sources</dd>
            </div>
            <div>
              <dt>Open exceptions</dt>
              <dd>{state.exceptions.filter((e) => e.status === 'Needs Review').length}</dd>
            </div>
          </dl>
        </Modal>
      ) : null}
    </header>
  );
}
