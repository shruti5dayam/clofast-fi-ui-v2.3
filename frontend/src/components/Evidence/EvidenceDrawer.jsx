import { useEffect } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { EVIDENCE_LIBRARY, formatCurrency, GL_CODE_TO_NAME } from '../../data/mockData.js';
import { scopeLineage } from '../../data/v23DemoData.js';
import { CloseIcon, SparkleIcon } from '../shared/icons.jsx';

function InsightEvidence({ evidenceKey }) {
  const { state } = useWorkspace();
  const base = EVIDENCE_LIBRARY[evidenceKey];
  const isJune = state.runScope?.runId?.startsWith('JUNE-STORE14');
  const data = base && isJune ? {
    ...base,
    contributingTransactions: base.contributingTransactions.map((row, index) => ({ ...row, date: `06/${String(3 + index * 5).padStart(2, '0')}/2026`, memo: row.memo.replace(/Aug/gi, 'Jun'), source: row.source.replace(/August/gi, 'June').replace(/Aug/gi, 'Jun') })),
  } : base;
  if (!data) return <p className="fi-muted">No evidence available for this item.</p>;

  return (
    <>
      {data.current != null ? (
        <div className="fi-evidence-compare">
          <div>
            <span className="fi-eyebrow">Current</span>
            <strong>{formatCurrency(data.current)}</strong>
          </div>
          <div>
            <span className="fi-eyebrow">Previous</span>
            <strong>{formatCurrency(data.previous)}</strong>
          </div>
          <div>
            <span className="fi-eyebrow">Change</span>
            <strong className="fi-text-amber">
              +{formatCurrency(data.change)} / +{data.changePct.toFixed(1)}%
            </strong>
          </div>
        </div>
      ) : null}

      {data.driverSummary ? (
        <table className="fi-table fi-table--compact">
          <thead>
            <tr>
              <th>Category</th>
              <th>{isJune ? 'Jun' : 'Aug'} % of Revenue</th>
              <th>{isJune ? 'May' : 'Jul'} % of Revenue</th>
              <th>Δ pts</th>
            </tr>
          </thead>
          <tbody>
            {data.driverSummary.map((row) => (
              <tr key={row.category}>
                <td>{row.category}</td>
                <td>{row.currentPct.toFixed(1)}%</td>
                <td>{row.previousPct.toFixed(1)}%</td>
                <td className="fi-text-amber">+{row.deltaPct.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}

      <h4 className="fi-evidence-subhead">Contributing transactions</h4>
      <table className="fi-table fi-table--compact">
        <thead>
          <tr>
            <th>Date</th>
            <th>Vendor</th>
            <th>Memo</th>
            <th>Amount</th>
            <th>Source</th>
            <th>GL Mapping</th>
          </tr>
        </thead>
        <tbody>
          {data.contributingTransactions.map((row, index) => (
            <tr key={index}>
              <td>{row.date}</td>
              <td>{row.vendor}</td>
              <td>{row.memo}</td>
              <td>{formatCurrency(row.amount)}</td>
              <td>{row.source}</td>
              <td>{row.gl}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function ExceptionEvidence({ exceptionId }) {
  const { state } = useWorkspace();
  const exception = state.exceptions.find((e) => e.id === exceptionId);
  if (!exception) return <p className="fi-muted">Exception not found.</p>;

  return (
    <>
      <div className="fi-evidence-compare">
        <div>
          <span className="fi-eyebrow">Vendor</span>
          <strong>{exception.vendor}</strong>
        </div>
        <div>
          <span className="fi-eyebrow">Amount</span>
          <strong>{formatCurrency(exception.amount)}</strong>
        </div>
        <div>
          <span className="fi-eyebrow">Status</span>
          <strong>{exception.status}</strong>
        </div>
      </div>
      <h4 className="fi-evidence-subhead">Evidence</h4>
      <ul className="fi-evidence-list">
        {exception.evidence.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ul>
      <h4 className="fi-evidence-subhead">Transaction</h4>
      <table className="fi-table fi-table--compact">
        <thead>
          <tr>
            <th>Date</th>
            <th>Vendor</th>
            <th>Memo</th>
            <th>Amount</th>
            <th>GL Mapping</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{exception.date}</td>
            <td>{exception.vendor}</td>
            <td>{exception.memo}</td>
            <td>{formatCurrency(exception.amount)}</td>
            <td>
              {exception.finalMapping ||
                (exception.aiSuggestionCode
                  ? `${exception.aiSuggestionCode} — ${GL_CODE_TO_NAME[exception.aiSuggestionCode]} (suggested)`
                  : 'Unmapped')}
            </td>
          </tr>
        </tbody>
      </table>
    </>
  );
}

export default function EvidenceDrawer() {
  const { state, dispatch } = useWorkspace();
  const { evidencePanel } = state;

  useEffect(() => {
    if (!evidencePanel) return undefined;
    function handleKey(event) {
      if (event.key === 'Escape') dispatch({ type: 'CLOSE_EVIDENCE' });
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [evidencePanel, dispatch]);

  if (!evidencePanel) return null;

  const title =
    evidencePanel.kind === 'exception'
      ? state.exceptions.find((e) => e.id === evidencePanel.key)?.vendor || 'Exception evidence'
      : EVIDENCE_LIBRARY[evidencePanel.key]?.title || 'Evidence';

  function askAboutThis() {
    dispatch({
      type: 'ASK_AI',
      question: `Ask CloFast about: ${title}`,
      answer:
        evidencePanel.kind === 'exception'
          ? `This item was flagged because the vendor's transaction history and memo pattern matched an existing rule. Approve to confirm the mapping, or remap if it belongs elsewhere.`
          : `The movement in "${title}" is driven by the contributing transactions shown in the evidence panel. Food cost and delivery commissions were the two largest contributors this period.`,
    });
    dispatch({ type: 'CLOSE_EVIDENCE' });
  }

  return (
    <div className="fi-drawer-overlay" role="presentation" onMouseDown={() => dispatch({ type: 'CLOSE_EVIDENCE' })}>
      <aside
        className="fi-drawer"
        role="dialog"
        aria-label={`Evidence: ${title}`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="fi-drawer__header">
          <div>
            <span className="fi-eyebrow">Evidence</span>
            <h3>{title}</h3>
          </div>
          <button
            type="button"
            className="fi-icon-btn"
            aria-label="Close evidence"
            onClick={() => dispatch({ type: 'CLOSE_EVIDENCE' })}
          >
            <CloseIcon />
          </button>
        </header>
        <div className="fi-drawer__body">
          <div className="cf-v23-lineage"><strong>{state.runScope.entity} · {state.runScope.reportingPeriod}</strong><span>{scopeLineage(state.runScope)}</span><small>Deterministic calculation · Rules-engine mapping · Synthetic source context</small></div>
          {evidencePanel.kind === 'exception' ? (
            <ExceptionEvidence exceptionId={evidencePanel.key} />
          ) : (
            <InsightEvidence evidenceKey={evidencePanel.key} />
          )}
        </div>
        <footer className="fi-drawer__footer">
          <button type="button" className="fi-btn fi-btn--secondary fi-btn--md" onClick={askAboutThis}>
            <SparkleIcon /> Ask CloFast about this
          </button>
        </footer>
      </aside>
    </div>
  );
}
