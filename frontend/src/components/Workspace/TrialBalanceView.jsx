import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { computePnl, formatCurrency } from '../../data/mockData.js';
import { JUNE_PNL } from '../../data/v23DemoData.js';

export default function TrialBalanceView() {
  const { state } = useWorkspace();
  const real = state.realFinanceResult?.proposed_trial_balance || null;
  const pnl = state.runScope?.runId?.startsWith('JUNE-STORE14') ? JUNE_PNL : computePnl(state.reportingPeriod);

  const prototypeRows = [
    ['1000 — Cash', pnl.revenue * 0.42, null, false],
    ['4000 — Sales', null, pnl.revenue, false],
    ['5000 — Food Cost', pnl.cogs, null, false],
    ['6100 — Utilities', 96450, null, false],
  ];
  const rows = real
    ? real.rows.map((row) => [`${row.gl_code} — ${row.account_name}`, row.debit || null, row.credit || null, row.system_generated])
    : prototypeRows;
  const totalDebit = real ? real.total_debit : rows.reduce((total, [, debit]) => total + (debit || 0), 0);
  const totalCredit = real ? real.total_credit : rows.reduce((total, [, , credit]) => total + (credit || 0), 0);

  return (
    <div className="fi-center-view fi-tb-view">
      <div className="fi-overview-view__head">
        <span className="fi-eyebrow">{real ? 'Generated Proposed Trial Balance' : 'Proposed Trial Balance'} · {state.runScope.entity} · {state.runScope.reportingPeriod}</span>
        <h1>Proposed Trial Balance</h1>
        <p className="fi-muted">
          {real ? real.note : 'Prototype — pending Finance approval of open exceptions.'}
        </p>
      </div>
      {real ? (
        <div className={`fi-v5b-balance-status ${real.balanced ? 'is-ready' : 'is-missing'}`}>
          <strong>{real.balanced ? 'Balanced movement view' : 'Not balanced'}</strong>
          <span>Total debit {formatCurrency(totalDebit)} · Total credit {formatCurrency(totalCredit)}</span>
        </div>
      ) : null}
      <table className="fi-table fi-table--finance">
        <thead><tr><th>Account</th><th>Debit</th><th>Credit</th></tr></thead>
        <tbody>
          {rows.map(([name, debit, credit, systemGenerated]) => (
            <tr key={name}>
              <td>{name}{systemGenerated ? <small className="fi-v5b-system-label">System balancing leg</small> : null}</td>
              <td>{debit != null ? formatCurrency(debit) : '—'}</td>
              <td>{credit != null ? formatCurrency(credit) : '—'}</td>
            </tr>
          ))}
          <tr className="fi-table__subtotal"><td>Total</td><td>{formatCurrency(totalDebit)}</td><td>{formatCurrency(totalCredit)}</td></tr>
        </tbody>
      </table>
    </div>
  );
}
