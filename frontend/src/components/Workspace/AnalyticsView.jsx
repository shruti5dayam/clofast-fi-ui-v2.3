import { ArrowUpRight, ChartLineUp, Info, Storefront, WarningCircle } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Button from '../shared/Button.jsx';

const REVENUE_TREND = [
  { month: 'Feb', value: 152 }, { month: 'Mar', value: 158 }, { month: 'Apr', value: 149 },
  { month: 'May', value: 166 }, { month: 'Jun', value: 184 },
];

const INSIGHTS = [
  {
    tone: 'positive',
    icon: ChartLineUp,
    label: 'PROFITABILITY',
    finding: 'Net profit increased 8.4% compared with May.',
    driver: 'Higher sales +$18.2K; lower food cost +$4.1K; higher delivery commissions −$6.3K.',
    impact: '+$16.0K net profit movement.',
    evidence: 'June P&L, May approved output and Store 14 transaction detail.',
    investigation: 'Validate the commission rate change before treating the margin improvement as recurring.',
  },
  {
    tone: 'warning',
    icon: WarningCircle,
    label: 'RECONCILIATION LEAKAGE',
    finding: 'Two marketplace settlements arrived later than their expected bank date.',
    driver: 'A three-day timing lag in the June 18 and June 25 settlement batches.',
    impact: '$12.6K temporarily understated operating cash at month-end.',
    evidence: 'June Reconciliation Run and Chase Operating Account statement.',
    investigation: 'Confirm the platform remittance calendar and whether delays repeated in July.',
  },
  {
    tone: 'neutral',
    icon: Storefront,
    label: 'STORE COMPARISON',
    finding: 'Store 14 revenue grew faster than the peer median, but margin remains 1.3 points lower.',
    driver: 'Stronger order volume offset higher delivery commission and repair spend.',
    impact: '$9.7K additional revenue with $3.1K less gross profit than a peer-rate scenario.',
    evidence: 'Store performance view, POS summary and mapped expense detail.',
    investigation: 'Compare channel mix and repair frequency with Stores 11–13.',
  },
];

export default function AnalyticsView() {
  const { state, dispatch } = useWorkspace();
  const max = Math.max(...REVENUE_TREND.map((point) => point.value));

  return (
    <div className="fi-center-view cf-v2-module-view cf-v2-analytics">
      <header className="cf-v2-module-head">
        <div><span className="fi-eyebrow">ANALYTICS · {state.runScope.entity.toUpperCase()} · {state.runScope.reportingPeriodLabel.toUpperCase()}</span><h1>What happened — and why</h1><p>Insights connect the financial finding to its drivers, quantified impact, evidence and recommended investigation.</p></div>
        <span className="cf-v2-data-badge"><Info size={14} /> Synthetic analytics</span>
      </header>

      <section className="cf-v2-analytics-hero">
        <div><span className="fi-eyebrow">REVENUE TREND</span><h2>$184.2K</h2><p><ArrowUpRight size={15} /> 11.0% month over month</p></div>
        <div className="cf-v2-revenue-bars" aria-label="Five month synthetic revenue trend">
          {REVENUE_TREND.map((point) => <div key={point.month}><strong>${point.value}K</strong><i style={{ height: `${point.value / max * 100}%` }} /><span>{point.month}</span></div>)}
        </div>
        <dl>
          <div><dt>Cash inflow</dt><dd>$183.2K</dd></div>
          <div><dt>Gross margin</dt><dd>78.2%</dd></div>
          <div><dt>Vendor concentration</dt><dd>31.4%</dd></div>
          <div><dt>Missing settlements</dt><dd>2</dd></div>
        </dl>
      </section>

      <div className="cf-v2-insights">
        {INSIGHTS.map((insight) => {
          const Icon = insight.icon;
          return (
            <section key={insight.label} className={`cf-v2-insight-card is-${insight.tone}`}>
              <span className="cf-v2-insight-card__icon"><Icon size={20} /></span>
              <div>
                <span className="fi-eyebrow">{insight.label}</span><h2>{insight.finding}</h2>
                <dl><div><dt>Driver</dt><dd>{insight.driver}</dd></div><div><dt>Financial impact</dt><dd>{insight.impact}</dd></div><div><dt>Evidence</dt><dd>{insight.evidence}</dd></div><div><dt>Recommended investigation</dt><dd>{insight.investigation}</dd></div></dl>
                <Button variant="ghost" onClick={() => dispatch({ type: 'ASK_AI', question: `Explain this finding: ${insight.finding}`, answer: `${insight.finding} The primary driver is ${insight.driver} Estimated impact: ${insight.impact} The evidence shown here is synthetic demo data.` })}>Ask CloFast to explain</Button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
