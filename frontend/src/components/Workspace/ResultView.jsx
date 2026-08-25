import { Fragment, useState } from 'react';
import { CaretDown, CaretRight, LinkSimple, Sparkle } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { computePnl, formatCurrency, formatPct } from '../../data/mockData.js';
import { JUNE_PNL, buildPnlComparison, scopeLineage } from '../../data/v23DemoData.js';
import Button from '../shared/Button.jsx';
import FinancialExplanation from './FinancialExplanation.jsx';

const OPTIONS = ['Previous month', 'Same month last year', 'Budget', 'Custom comparison'];
const CORE_METRICS = [
  { key: 'revenue', label: 'Revenue', format: 'currency' },
  { key: 'cogs', label: 'COGS', format: 'currency' },
  { key: 'grossProfit', label: 'Gross Profit', format: 'currency', subtotal: true },
  { key: 'grossMarginPct', label: 'Gross Margin', format: 'percent' },
  { key: 'opexTotal', label: 'Operating Expenses', format: 'currency' },
  { key: 'netProfit', label: 'Net Profit', format: 'currency', subtotal: true },
  { key: 'netMarginPct', label: 'Net Margin', format: 'percent' },
];
const formatValue = (value, format) => format === 'percent' ? formatPct(value) : formatCurrency(value);

export default function ResultView() {
  const { state, dispatch } = useWorkspace();
  const [expanded, setExpanded] = useState('grossMarginPct');
  const real = state.realFinanceResult?.pnl || null;
  const scopedJune = state.runScope?.runId?.startsWith('JUNE-STORE14');
  const mock = scopedJune ? JUNE_PNL : computePnl(state.reportingPeriod);
  const pnl = real ? {
    period: state.runScope.reportingPeriodLabel, revenue: real.revenue, cogs: real.cogs,
    grossProfit: real.gross_profit, grossMarginPct: real.gross_margin_pct,
    opexTotal: real.operating_expenses, netProfit: real.net_profit,
    netMarginPct: real.net_margin_pct,
    opex: (real.operating_expense_detail || []).map((row) => [`${row.gl_code} — ${row.account_name}`, row.amount]),
  } : mock;
  const comparison = buildPnlComparison(state.comparisonPeriod, pnl);
  const grossMarginComparison = comparison.rows.find((row) => row.key === 'grossMarginPct');
  const reconciliationSource = state.runScope.sourceVersions?.find((source) => source.id === 'reconciliation');
  const evidenceContext = `${state.runScope.reportingPeriodLabel} P&L calculation, mapped ${state.runScope.entity} transactions, Chart of Accounts v6 and ${reconciliationSource?.label || 'the approved reconciliation output'} ${reconciliationSource?.version || ''}.`;

  function explain(row) {
    dispatch({
      type: 'ASK_AI',
      question: `Explain ${row.label} for ${state.runScope.entity}, ${state.runScope.reportingPeriodLabel}, Run ${state.runScope.runId}: current ${formatValue(row.current, row.format)}, ${comparison.label} ${formatValue(row.comparison, row.format)}, variance ${formatValue(row.variance, row.format)} (${row.variancePct == null ? 'not available' : formatPct(row.variancePct)}), ${row.status}.`,
      answer: `${row.label} is ${row.status.toLowerCase()} versus ${comparison.label} for ${state.runScope.entity}, ${state.runScope.reportingPeriodLabel}, Run ${state.runScope.runId}. The visible values are deterministic table values; the likely-driver interpretation is AI-assisted and uses synthetic comparison evidence. Review the mapped ledger, Chart of Accounts v6 and ${reconciliationSource?.label || 'the approved reconciliation output'} before approval.`,
    });
  }

  return (
    <div className="fi-center-view fi-result-view cf-v23-result-view">
      <header className="fi-result-view__head cf-v23-result-head cf-v23-core-result-head">
        <div><span className="fi-eyebrow">{real ? 'Generated Financial Result' : 'Financial Result'} · {state.runScope.reportingPeriodLabel}</span><h1>Profit &amp; Loss</h1><p>{state.runScope.entity} · Run {state.runScope.runId} · Output v{state.runScope.outputVersion}</p></div>
      </header>

      {real ? <div className="fi-v5b-real-banner"><strong>Generated from selected source files</strong><span>Bank Statement → approved Rules → uploaded Chart of Accounts.</span></div> : null}

      <section className="fi-pnl-card cf-v23-core-pnl" aria-labelledby="core-pnl-heading">
        <h2 id="core-pnl-heading" className="fi-visually-hidden">Core Profit and Loss statement</h2>
        <table className="fi-table fi-table--finance" data-testid="core-pnl-table">
          <tbody>{CORE_METRICS.map((metric) => <tr key={metric.key} className={metric.subtotal ? 'fi-table__subtotal' : ''}><th>{metric.label}</th><td data-current-metric={metric.key}>{formatValue(pnl[metric.key], metric.format)}</td></tr>)}</tbody>
        </table>
        <p className="fi-source-note">{real ? 'Calculated from the selected source files.' : `Representative finance data scoped to ${state.runScope.entity} and ${state.runScope.reportingPeriodLabel}.`} {scopeLineage(state.runScope)}.</p>
      </section>

      <section className="cf-v23-variance-analysis" aria-labelledby="variance-analysis-heading">
        <header className="cf-v23-variance-analysis__head">
          <div><span className="fi-eyebrow">DEEPER ANALYSIS</span><h2 id="variance-analysis-heading">Period Comparison &amp; Evidence</h2><p>Compare the same current-period statement with a selected reference period, then inspect drivers and supporting evidence.</p></div>
          <label className="cf-v23-comparison-select"><span>Compare with</span><select value={state.comparisonPeriod} onChange={(event) => dispatch({ type: 'SET_COMPARISON_PERIOD', period: event.target.value })}>{OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></label>
        </header>

        <div className="cf-v23-synthetic-banner" role="note"><Sparkle size={15} weight="fill" /><span><strong>Synthetic comparison</strong> · {comparison.label} is representative frontend data. Current values are the same scoped values shown in the core P&amp;L above.</span></div>

        <section className="fi-pnl-card cf-v23-comparison-card">
          <div className="fi-table-scroll cf-v23-comparison-scroll">
            <table className="fi-table fi-table--finance cf-v23-comparison-table" data-testid="comparison-pnl-table">
              <thead><tr><th>Metric</th><th>{state.runScope.reportingPeriodLabel}</th><th>{comparison.label}</th><th>Variance</th><th>Variance %</th><th>Assessment</th><th><span className="fi-visually-hidden">Actions</span></th></tr></thead>
              <tbody>{comparison.rows.map((row) => (
                <Fragment key={row.key}>
                  <tr className={expanded === row.key ? 'is-expanded' : ''}>
                    <th><button type="button" className="cf-v23-row-toggle" aria-expanded={expanded === row.key} onClick={() => setExpanded(expanded === row.key ? null : row.key)}>{expanded === row.key ? <CaretDown size={15} /> : <CaretRight size={15} />}{row.label}</button></th>
                    <td data-current-metric={row.key}>{formatValue(row.current, row.format)}</td><td>{formatValue(row.comparison, row.format)}</td><td>{formatValue(row.variance, row.format)}</td><td>{row.variancePct == null ? '—' : formatPct(row.variancePct)}</td><td><span className={`cf-v23-variance is-${row.status.toLowerCase()}`}>{row.status}</span></td><td><button type="button" className="fi-link-btn" onClick={() => explain(row)}>Explain this</button></td>
                  </tr>
                  {expanded === row.key ? <tr className="cf-v23-driver-row"><td colSpan="7"><div><section><span>Likely drivers</span><strong>{row.key.includes('Margin') || row.key === 'cogs' ? 'Food-cost pressure and catch-up supplier charges' : row.key === 'revenue' ? 'Higher customer receipts and transaction volume' : `Mapped operating activity in the ${state.runScope.reportingPeriodLabel} ledger`}</strong></section><section><span>Supporting accounts</span><strong>{row.kind === 'expense' ? '5000 COGS · 6100–6400 Opex' : '4000 Revenue · calculated subtotals'}</strong></section><section><span>Transactions</span><strong>{row.key === 'revenue' ? '286 source transactions' : '42 supporting transactions'}</strong></section><section><span>Data limitation</span><strong>Comparison is synthetic; QuickBooks transaction feed is mocked.</strong></section></div><button type="button" className="fi-link-btn" onClick={() => dispatch({ type: 'OPEN_EVIDENCE', kind: 'insight', key: 'gross-margin' })}><LinkSimple size={14} />Open supporting evidence</button><small>Deterministic calculation · AI-assisted drivers · Mocked comparison</small></td></tr> : null}
                </Fragment>
              ))}</tbody>
            </table>
          </div>
          <p className="fi-source-note">{scopeLineage(state.runScope)} · Comparison selection is preserved during this frontend session.</p>
        </section>

        <FinancialExplanation title="Gross margin movement" metric="gross margin" changed={`Gross margin changed by ${formatPct(grossMarginComparison.variance)} versus ${comparison.label}.`} impact="Lower gross margin reduces operating profit even when bank receipts increase. Profit is not the same as bank movement or available cash." reason="The demo attributes the movement mainly to food-cost pressure and catch-up supplier charges." evidence={evidenceContext} recommendation="Review the supporting food-cost and supplier transactions before approving the P&L." confidence="The P&L calculation is deterministic; the driver explanation is AI-assisted and limited by synthetic comparison and mocked QuickBooks data." badges={real ? ['deterministic'] : ['deterministic', 'ai', 'mocked']} />
        <section className="fi-opex-card"><h3>Operating expense detail</h3><div className="fi-table-scroll"><table className="fi-table fi-table--compact"><tbody>{pnl.opex.length ? pnl.opex.map(([name, amount]) => <tr key={name}><td>{name}</td><td>{formatCurrency(amount)}</td></tr>) : <tr><td>No mapped operating-expense accounts in this run.</td><td>—</td></tr>}</tbody></table></div></section>
        <Button variant="secondary" onClick={() => dispatch({ type: 'OPEN_EVIDENCE', kind: 'insight', key: 'gross-margin' })}>View evidence lineage</Button>
      </section>
    </div>
  );
}
