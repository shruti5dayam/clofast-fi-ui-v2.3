import { ArrowDown, ArrowUp, Bank, Info, TrendDown } from '@phosphor-icons/react';
import { CASH_FLOW_SERIES } from '../../data/v2DemoData.js';
import { formatCurrency } from '../../data/mockData.js';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Button from '../shared/Button.jsx';

export default function CashFlowView() {
  const { state, dispatch } = useWorkspace();
  const largest = Math.max(...CASH_FLOW_SERIES.map((item) => Math.abs(item.amount)));
  return (
    <div className="fi-center-view cf-v2-module-view">
      <header className="cf-v2-module-head">
        <div><span className="fi-eyebrow">CASH FLOW · {state.runScope.entity.toUpperCase()} · {state.runScope.reportingPeriodLabel.toUpperCase()}</span><h1>Cash movement</h1><p>How opening cash moved through customer receipts, operating payments and financing activity.</p></div>
        <span className="cf-v2-data-badge"><Info size={14} /> Synthetic demo data</span>
      </header>

      <section className="cf-v2-metric-row">
        <div><span>Opening cash</span><strong>$68,400</strong></div>
        <div className="is-positive"><span>Cash inflow</span><strong>$183,200</strong><small><ArrowUp size={13} /> 5.6% vs May</small></div>
        <div className="is-negative"><span>Cash outflow</span><strong>$189,600</strong><small><ArrowDown size={13} /> $6.4K net decrease</small></div>
        <div><span>Closing cash</span><strong>$62,000</strong><small>Above $25K threshold</small></div>
      </section>

      <section className="fi-workflow-card cf-v2-cash-card">
        <div className="cf-v2-section-head"><div><span className="fi-eyebrow">MOVEMENT BRIDGE</span><h2>June cash-flow bridge</h2></div><Bank size={22} weight="duotone" /></div>
        <div className="cf-v2-cash-bars">
          {CASH_FLOW_SERIES.map((item) => (
            <div key={item.period} className={`is-${item.kind}`}>
              <span>{item.period}</span>
              <div><i style={{ width: `${Math.max(8, Math.abs(item.amount) / largest * 100)}%` }} /></div>
              <strong>{item.amount > 0 && item.kind === 'inflow' ? '+' : ''}{formatCurrency(item.amount)}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="cf-v2-insight-card is-warning">
        <span className="cf-v2-insight-card__icon"><TrendDown size={20} /></span>
        <div>
          <span className="fi-eyebrow">INVESTIGATION</span>
          <h2>Cash declined $6.4K despite higher customer receipts</h2>
          <div className="cf-financial-explanation__badges"><span className="is-deterministic">Deterministic cash calculation</span><span className="is-ai">AI-assisted explanation</span><span className="is-mocked">Synthetic data</span></div>
          <dl>
            <div><dt>Driver</dt><dd>Payroll timing and two supplier catch-up payments increased operating outflow by $14.8K.</dd></div>
            <div><dt>Financial impact</dt><dd>Closing cash was $62.0K, 9.4% below the opening balance.</dd></div>
            <div><dt>Evidence</dt><dd>Chase Operating Account, payroll batch JN-0628 and June reconciliation run.</dd></div>
            <div><dt>Recommended investigation</dt><dd>Confirm whether the $11.2K supplier catch-up repeats in July before relying on the current operating buffer.</dd></div>
            <div><dt>Confidence / limitation</dt><dd>Cash totals are deterministic within the demo dataset. The likely-driver explanation is AI-assisted and the connector data is synthetic.</dd></div>
          </dl>
          <Button variant="ghost" onClick={() => dispatch({ type: 'PREFILL_ASSISTANT_COMPOSER', expand: true, text: 'Explain this June cash decline using the selected metric and supporting evidence. Keep profit, bank movement and available cash separate.' })}>Explain this</Button>
        </div>
      </section>
    </div>
  );
}
