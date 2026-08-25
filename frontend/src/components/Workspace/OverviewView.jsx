import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { computePnl, formatCurrency, formatPct } from '../../data/mockData.js';
import Button from '../shared/Button.jsx';
import StatusChip from '../shared/StatusChip.jsx';
import FinancialExplanation from './FinancialExplanation.jsx';
import { JUNE_PNL, scopeLineage } from '../../data/v23DemoData.js';

export default function OverviewView() {
  const { state, dispatch } = useWorkspace();
  const real = state.realFinanceResult;
  const mock = state.runScope?.runId?.startsWith('JUNE-STORE14') ? JUNE_PNL : computePnl(state.reportingPeriod);
  const pnl = real?.pnl
    ? { grossMarginPct: real.pnl.gross_margin_pct, netProfit: real.pnl.net_profit }
    : mock;
  const needsReview = state.exceptions.filter((e) => e.status === 'Needs Review').length;
  const approved = state.exceptions.filter((e) => e.status === 'Approved').length;
  const recentAudit = [...state.auditEvents].slice(-4).reverse();
  const status = real ? (real.status === 'needs_review' ? 'Needs Review' : 'Complete') : state.activeRun.status;

  return (
    <div className="fi-center-view fi-overview-view">
      <div className="fi-overview-view__head">
        <span className="fi-eyebrow">Overview · {state.activeRun.name} · {state.runScope.entity} · {state.runScope.reportingPeriod}</span>
        <h1>Run summary</h1>
        <p className="fi-muted">Representative frontend financials. Connected and model outputs are simulated for this V2 demo.</p>
        <p className="cf-v23-lineage-inline">{scopeLineage(state.runScope)}</p>
      </div>

      {real ? (
        <div className="fi-v5b-real-banner">
          <strong>Processed source run</strong>
          <span>
            {real.mapping_summary.total_transactions} transactions · {real.mapping_summary.mapping_rate_pct}% mapped · {real.exceptions.length} exceptions.
          </span>
        </div>
      ) : null}

      <div className="fi-overview-grid">
        <div className="fi-overview-tile"><span className="fi-eyebrow">Run status</span><StatusChip status={status} /></div>
        <div className="fi-overview-tile"><span className="fi-eyebrow">Gross margin</span><strong>{pnl.grossMarginPct == null ? '—' : formatPct(pnl.grossMarginPct)}</strong></div>
        <div className="fi-overview-tile"><span className="fi-eyebrow">Net profit</span><strong>{formatCurrency(pnl.netProfit)}</strong></div>
        <div className="fi-overview-tile"><span className="fi-eyebrow">Needs review</span><strong className={needsReview > 0 ? 'fi-text-amber' : 'fi-text-green'}>{needsReview}</strong></div>
      </div>

      <FinancialExplanation
        title="Financial review summary"
        metric="financial review"
        changed="The run shows stronger receipts but lower margin and a small decline in closing bank cash."
        impact="Net profit, bank movement and available cash answer different questions and are presented separately."
        reason="Synthetic food-cost pressure, payroll timing and supplier catch-up payments are the leading illustrated drivers."
        evidence="Validated output tables, Chase demo transactions, mapping-rule evidence and the June reconciliation output."
        recommendation={needsReview ? `Resolve the ${needsReview} remaining exceptions before user approval.` : 'No unresolved exceptions remain; review the final evidence package before publishing.'}
        confidence="Totals are deterministic within the demo dataset. Explanations are AI-assisted and connector data is mocked or synthetic."
        badges={needsReview ? ['deterministic', 'ai', 'mocked'] : ['deterministic', 'ai', 'approved']}
      />

      {real ? (
        <section className="fi-workflow-card">
          <h3>Mapping summary</h3>
          <div className="fi-v5b-summary-grid">
            <span><strong>{real.mapping_summary.mapped_transactions}</strong> Mapped</span>
            <span><strong>{real.mapping_summary.unmatched_transactions}</strong> Unmatched</span>
            <span><strong>{real.mapping_summary.missing_coa_transactions}</strong> Missing COA</span>
            <span><strong>{real.mapping_summary.multiple_rule_match_transactions}</strong> Rule conflicts</span>
          </div>
        </section>
      ) : null}

      <section className="fi-workflow-card">
        <h3>Quick actions</h3>
        <div className="fi-quick-actions">
          <Button variant="secondary" onClick={() => dispatch({ type: 'SET_MODE', mode: 'pnl' })}>View P&amp;L</Button>
          <Button variant="secondary" onClick={() => dispatch({ type: 'SET_MODE', mode: 'cashFlow' })}>View Cash Flow</Button>
          <Button variant="secondary" onClick={() => dispatch({ type: 'SET_MODE', mode: 'analytics' })}>Open Analytics</Button>
          <Button variant="secondary" onClick={() => dispatch({ type: 'SET_MODE', mode: 'forecastRisk' })}>Forecast &amp; Risk</Button>
          <Button variant="secondary" onClick={() => dispatch({ type: 'SET_MODE', mode: 'exceptions' })}>Review exceptions ({needsReview} open, {approved} approved)</Button>
          <Button variant="secondary" onClick={() => dispatch({ type: 'TOGGLE_CONTEXT_PANEL', panel: 'flow' })}>View Agent Flow</Button>
        </div>
      </section>

      <section className="fi-workflow-card">
        <h3>Recent activity</h3>
        <ul className="fi-mini-audit-list">
          {recentAudit.map((event) => <li key={event.id}><span className="fi-mini-audit-list__time">{event.time}</span><span>{event.action}</span><span className="fi-mini-audit-list__actor">{event.actor}</span></li>)}
        </ul>
        <button type="button" className="fi-link-btn" onClick={() => dispatch({ type: 'SET_MODE', mode: 'auditTrail' })}>View full Audit Trail →</button>
      </section>
    </div>
  );
}
